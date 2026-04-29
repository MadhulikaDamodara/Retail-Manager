import express from 'express';
import ShopInventory from '../models/ShopInventory.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Invoice from '../models/Invoice.js';
import InventoryLog from '../models/InventoryLog.js';
import Shrinkage from '../models/Shrinkage.js';
import RestockRequest from '../models/RestockRequest.js';
import SupplierLedger from '../models/SupplierLedger.js';
import SourcingRequest from '../models/SourcingRequest.js';
import SourcingBid from '../models/SourcingBid.js';
import Product from '../models/Product.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(authorize('BUYER_ADMIN', 'BUYER_STAFF'));

// Strict Store Partitioning Middleware
router.use((req, res, next) => {
  // BUYER_ADMIN is the store owner, BUYER_STAFF has a store_id reference
  req.storeId = req.user.role === 'BUYER_STAFF' ? req.user.store_id : req.user._id;
  next();
});

// --- DASHBOARD STATS ---
router.get('/stats', async (req, res) => {
  try {
    const inventory = await ShopInventory.find({ shopId: req.user._id });
    const lowStock = inventory.filter(i => i.stockQuantity <= (i.lowStockThreshold || 10)).length;
    
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const expiring = inventory.filter(i => i.expiryDate && new Date(i.expiryDate) <= nextMonth).length;

    const ledgers = await SupplierLedger.find({ store_id: req.user._id });
    const pendingPayments = ledgers.reduce((acc, l) => acc + l.pending_amount, 0);

    res.json({ lowStock, expiring, pendingPayments, totalItems: inventory.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- SHOP INVENTORY ---
// Get shop inventory (with low stock alerts logic on frontend, or filter here)
router.get('/inventory', async (req, res) => {
  try {
    const inventory = await ShopInventory.find({ shopId: req.user._id });
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update or add to shop inventory
router.post('/inventory', async (req, res) => {
  try {
    const { sellerProductId, name, category, sellingPrice, costPrice, stockQuantity, expiryDate, discount_percent, isLocalOffer } = req.body;
    
    // Check if it already exists in the shop
    let item = await ShopInventory.findOne({ shopId: req.storeId, name });
    
    if (item) {
      item.stockQuantity += Number(stockQuantity || 0);
      item.sellingPrice = sellingPrice || item.sellingPrice;
      if (discount_percent !== undefined) item.discount_percent = discount_percent;
      if (isLocalOffer !== undefined) item.isLocalOffer = isLocalOffer;
      await item.save();
    } else {
      item = new ShopInventory({
        shopId: req.storeId,
        sellerProductId,
        name,
        category,
        sellingPrice,
        costPrice,
        stockQuantity,
        expiryDate,
        discount_percent: discount_percent || 0,
        isLocalOffer: isLocalOffer || false
      });
      await item.save();
    }
    
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- RESTOCK SYSTEM (B2B) ---
// Get global seller catalog
router.get('/catalog', async (req, res) => {
  try {
    const products = await Product.find().populate('sellerId', 'name shopName');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Submit a Restock Request
router.post('/restock-requests', async (req, res) => {
  try {
    const { supplier_id, products, total_amount } = req.body; 
    
    const request = new RestockRequest({
      store_id: req.user._id,
      supplier_id,
      products,
      total_amount
    });

    await request.save();
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get my restock requests
router.get('/restock-requests', async (req, res) => {
  try {
    const requests = await RestockRequest.find({ store_id: req.user._id })
      .populate('supplier_id', 'name shopName')
      .populate('products.product_id', 'name');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- POS BILLING SYSTEM ---
// Generate a bill
router.post('/invoices', async (req, res) => {
  try {
    const { items, paymentMethod } = req.body;
    
    let subtotal = 0;
    
    // Auto-deduct stock and calculate totals
    for (let item of items) {
      const inventoryItem = await ShopInventory.findOne({ _id: item.shopProductId, shopId: req.user._id });
      if (!inventoryItem || inventoryItem.stockQuantity < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${item.name}` });
      }
      
      const previousStock = inventoryItem.stockQuantity;
      inventoryItem.stockQuantity -= item.quantity;
      await inventoryItem.save();
      
      subtotal += (item.quantity * item.price);

      // Create Audit Log for the sale
      const log = new InventoryLog({
        product_id: inventoryItem._id,
        store_id: req.user._id,
        change_type: 'OUT',
        quantity_changed: item.quantity,
        previous_stock: previousStock,
        new_stock: inventoryItem.stockQuantity,
        reason: 'POS Sale'
      });
      await log.save();
    }
    
    const gstAmount = subtotal * 0.18; // 18% GST hardcoded for simplicity
    const totalAmount = subtotal + gstAmount;

    const invoice = new Invoice({
      shopId: req.user._id,
      items,
      subtotal,
      gstPercentage: 18,
      gstAmount,
      totalAmount,
      paymentMethod
    });

    await invoice.save();
    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- AUDIT LOGS ---
router.get('/audit', async (req, res) => {
  try {
    // Using partitioned req.storeId enforced by middleware
    const logs = await InventoryLog.find({ store_id: req.storeId })
      .populate('product_id', 'name category')
      .sort({ createdAt: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- SHRINKAGE TRACKING ---
router.get('/shrinkage', async (req, res) => {
  try {
    const shrinkageLogs = await Shrinkage.find({ store_id: req.user._id })
      .populate('product_id', 'name category')
      .sort({ createdAt: -1 });
    res.json(shrinkageLogs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/shrinkage', async (req, res) => {
  try {
    const { product_id, wasted_quantity, reason, notes } = req.body;
    
    const inventoryItem = await ShopInventory.findOne({ _id: product_id, shopId: req.user._id });
    if (!inventoryItem || inventoryItem.stockQuantity < wasted_quantity) {
      return res.status(400).json({ message: 'Invalid quantity or product not found' });
    }

    // Record Shrinkage
    const shrinkage = new Shrinkage({
      product_id,
      store_id: req.user._id,
      wasted_quantity,
      reason,
      notes
    });
    await shrinkage.save();

    // Create Audit Log
    const log = new InventoryLog({
      product_id,
      store_id: req.user._id,
      change_type: reason === 'EXPIRY' ? 'EXPIRY' : 'DAMAGE',
      quantity_changed: wasted_quantity,
      previous_stock: inventoryItem.stockQuantity,
      new_stock: inventoryItem.stockQuantity - wasted_quantity,
      reason: notes || reason
    });
    await log.save();

    // Deduct stock
    inventoryItem.stockQuantity -= wasted_quantity;
    await inventoryItem.save();

    res.status(201).json(shrinkage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- SUPPLIER LEDGER (BNPL) ---
router.get('/ledger', async (req, res) => {
  try {
    const ledgers = await SupplierLedger.find({ store_id: req.user._id })
      .populate('supplier_id', 'name shopName');
    res.json(ledgers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/ledger/pay', async (req, res) => {
  try {
    const { supplier_id, amount } = req.body;
    const ledger = await SupplierLedger.findOne({ supplier_id, store_id: req.user._id });
    
    if (!ledger) {
      return res.status(404).json({ message: 'Ledger not found' });
    }

    ledger.amount_paid += amount;
    ledger.pending_amount -= amount;
    ledger.last_payment_date = new Date();
    
    await ledger.save();
    res.json(ledger);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- SOURCING REQUESTS (BIDDING ENGINE) ---
router.post('/sourcing-requests', async (req, res) => {
  try {
    const { productName, description, quantityNeeded, targetBudget, deadline } = req.body;
    const request = new SourcingRequest({
      buyerId: req.user._id,
      productName,
      description,
      quantityNeeded,
      targetBudget,
      deadline
    });
    await request.save();
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/sourcing-requests', async (req, res) => {
  try {
    const requests = await SourcingRequest.find({ buyerId: req.user._id }).sort('-createdAt');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/sourcing-requests/:id/bids', async (req, res) => {
  try {
    const bids = await SourcingBid.find({ requestId: req.params.id })
      .populate('sellerId', 'name shopName address rating');
    res.json(bids);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/sourcing-requests/bids/:id/action', async (req, res) => {
  try {
    const { action, counterPrice } = req.body; // action can be ACCEPTED, REJECTED, COUNTER_OFFER
    const bid = await SourcingBid.findById(req.params.id).populate('requestId');
    
    if (!bid || bid.requestId.buyerId.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: 'Bid not found' });
    }

    bid.status = action;
    if (action === 'COUNTER_OFFER' && counterPrice) {
      bid.counterPrice = counterPrice;
    }

    await bid.save();

    // If accepted, auto-generate RestockRequest and update SupplierLedger
    if (action === 'ACCEPTED') {
      // Create Restock Request (B2B Order)
      // Note: We need a product reference. Since sourcing requests are text-based initially, 
      // the seller should ideally link an actual product ID in their bid, but for now we'll 
      // just pass a dummy or search for an existing product to keep the flow intact.
      let linkedProduct = await Product.findOne({ sellerId: bid.sellerId, name: new RegExp(bid.requestId.productName, 'i') });
      if (!linkedProduct) {
        // Create a temporary wholesale product if it doesn't exist
        linkedProduct = new Product({
          sellerId: bid.sellerId,
          name: bid.requestId.productName,
          baseWholesalePrice: bid.priceOffered / bid.requestId.quantityNeeded,
          stockQuantity: 9999, // infinite for sourcing
          isGlobal: false
        });
        await linkedProduct.save();
      }

      const restockReq = new RestockRequest({
        supplier_id: bid.sellerId,
        store_id: req.user._id,
        products: [{
          product_id: linkedProduct._id,
          quantity: bid.requestId.quantityNeeded,
          price_at_request: bid.priceOffered / bid.requestId.quantityNeeded
        }],
        total_amount: bid.priceOffered,
        status: 'ACCEPTED',
        expectedDeliveryDate: new Date(Date.now() + bid.deliveryTimeDays * 24 * 60 * 60 * 1000)
      });
      await restockReq.save();

      // Update Ledger
      let ledger = await SupplierLedger.findOne({ supplier_id: bid.sellerId, store_id: req.user._id });
      if (!ledger) {
        ledger = new SupplierLedger({
          supplier_id: bid.sellerId,
          store_id: req.user._id,
          total_due: 0,
          amount_paid: 0,
          pending_amount: 0
        });
      }
      ledger.total_due += bid.priceOffered;
      ledger.pending_amount += bid.priceOffered;
      await ledger.save();

      // Close the sourcing request
      bid.requestId.status = 'CLOSED';
      await bid.requestId.save();
    }

    res.json(bid);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
