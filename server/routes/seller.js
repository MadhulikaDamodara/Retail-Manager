import express from 'express';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import RestockRequest from '../models/RestockRequest.js';
import SourcingRequest from '../models/SourcingRequest.js';
import SourcingBid from '../models/SourcingBid.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Apply protection and SELLER role authorization to all routes in this file
router.use(protect);
router.use(authorize('SELLER'));

// --- DASHBOARD STATS ---
router.get('/stats', async (req, res) => {
  try {
    const products = await Product.find({ sellerId: req.user._id });
    const requests = await RestockRequest.find({ supplier_id: req.user._id, status: 'PENDING' });
    
    res.json({ totalProducts: products.length, pendingRequests: requests.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- PRODUCTS ---
// Get all products for this seller
router.get('/products', async (req, res) => {
  try {
    const products = await Product.find({ sellerId: req.user._id });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add new product
router.post('/products', async (req, res) => {
  try {
    const { name, description, category, baseWholesalePrice, stockQuantity, expiryDate, bulkDiscountTiers } = req.body;
    
    const product = new Product({
      sellerId: req.user._id,
      name,
      description,
      category,
      baseWholesalePrice,
      stockQuantity,
      expiryDate,
      bulkDiscountTiers
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- RESTOCK REQUESTS ---
// Get all requests for this seller
router.get('/restock-requests', async (req, res) => {
  try {
    const requests = await RestockRequest.find({ supplier_id: req.user._id })
      .populate('store_id', 'name shopName address phone')
      .populate('products.product_id', 'name');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update request status (Accept/Reject)
router.put('/restock-requests/:id/status', async (req, res) => {
  try {
    const { status, expectedDeliveryDate } = req.body;
    const request = await RestockRequest.findOneAndUpdate(
      { _id: req.params.id, supplier_id: req.user._id },
      { status, expectedDeliveryDate },
      { new: true }
    );
    
    // Auto-update ShopInventory with expected dates if accepted
    if (status === 'ACCEPTED' && expectedDeliveryDate) {
      import('../models/ShopInventory.js').then(async ({ default: ShopInventory }) => {
        for (const item of request.products) {
          await ShopInventory.updateOne(
            { shopId: request.store_id, sellerProductId: item.product_id },
            { expectedRestockDate: expectedDeliveryDate }
          );
        }
      });
    }

    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- MARKETPLACE LEADS (SOURCING) ---
router.get('/sourcing-requests', async (req, res) => {
  try {
    // Sellers see all OPEN requests
    const requests = await SourcingRequest.find({ status: 'OPEN' }).populate('buyerId', 'shopName city state');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/sourcing-requests/:id/bid', async (req, res) => {
  try {
    const { priceOffered, deliveryTimeDays, notes } = req.body;
    
    // Check if bid already exists
    const existing = await SourcingBid.findOne({ requestId: req.params.id, sellerId: req.user._id });
    if (existing) {
      return res.status(400).json({ message: 'You have already placed a bid on this request.' });
    }

    const bid = new SourcingBid({
      requestId: req.params.id,
      sellerId: req.user._id,
      priceOffered,
      deliveryTimeDays,
      notes
    });

    await bid.save();
    res.status(201).json(bid);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
