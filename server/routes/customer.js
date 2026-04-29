import express from 'express';
import ShopInventory from '../models/ShopInventory.js';
import CustomerOrder from '../models/CustomerOrder.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(authorize('CUSTOMER'));

// Get all products available in shops for discovery
router.get('/products', async (req, res) => {
  try {
    const { search, category } = req.query;
    
    let query = {};
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    if (category && category !== 'All') {
      query.category = category;
    }
    
    // We populate the shopId to know which shop has this product
    const products = await ShopInventory.find(query).populate('shopId', 'name shopName city pincode');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});



// Get personalized offers (mock)
router.get('/offers', async (req, res) => {
  try {
    // Return items that are near expiry or have high stock (simulated logic)
    const offers = await ShopInventory.find({
      $or: [
        { stockQuantity: { $gt: 50 } }, // Heavy stock deal
        { expiryDate: { $lte: new Date(new Date().setMonth(new Date().getMonth() + 1)) } } // Near expiry
      ]
    }).populate('shopId', 'name shopName').limit(10);
    
    res.json(offers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/notify', async (req, res) => {
  try {
    const { product_id } = req.body;
    
    // Check if a request already exists
    const existing = await Notification.findOne({ customer_id: req.user._id, product_id, isSent: false });
    if (existing) {
      return res.status(400).json({ message: 'You are already subscribed for this notification.' });
    }

    const notification = new Notification({
      customer_id: req.user._id,
      product_id,
      type: 'RESTOCK',
      message: 'You will be notified when this item is back in stock.'
    });

    await notification.save();
    res.status(201).json({ message: 'Notification alert set successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/checkout', async (req, res) => {
  try {
    const { cartItems, paymentMethod } = req.body;
    
    // Group cart items by storeId
    const storeGroups = {};
    for (const item of cartItems) {
      if (!storeGroups[item.storeId]) {
        storeGroups[item.storeId] = [];
      }
      storeGroups[item.storeId].push(item);
    }
    
    // Create an order for each store
    const orders = [];
    for (const storeId in storeGroups) {
      const items = storeGroups[storeId];
      const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      const order = new CustomerOrder({
        customerId: req.user._id,
        storeId,
        items: items.map(i => ({ shopProductId: i.shopProductId, name: i.name, quantity: i.quantity, price: i.price })),
        subtotal,
        paymentMethod
      });
      await order.save();
      orders.push(order);
      
      // Update ShopInventory (reduce stock)
      for (const item of items) {
        await ShopInventory.findByIdAndUpdate(item.shopProductId, {
          $inc: { stockQuantity: -item.quantity }
        });
      }
    }
    
    res.status(201).json({ message: 'Orders placed successfully', orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
