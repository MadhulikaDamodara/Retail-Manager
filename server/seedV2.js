import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Product from './models/Product.js';
import ShopInventory from './models/ShopInventory.js';
import InventoryLog from './models/InventoryLog.js';
import Shrinkage from './models/Shrinkage.js';
import RestockRequest from './models/RestockRequest.js';
import SupplierLedger from './models/SupplierLedger.js';
import Notification from './models/Notification.js';

dotenv.config();

const supermarketCategories = [
  {
    name: 'Groceries',
    keyword: 'grocery',
    items: [
      { name: 'Basmati Rice (5kg)', cost: 400, price: 450, stock: 100 },
      { name: 'Sona Masoori Rice (10kg)', cost: 550, price: 620, stock: 80 },
      { name: 'Aashirvaad Atta (5kg)', cost: 220, price: 250, stock: 150 },
      { name: 'Pillsbury Chakki Fresh Atta (10kg)', cost: 400, price: 450, stock: 100 },
      { name: 'Toor Dal (1kg)', cost: 140, price: 165, stock: 120 },
      { name: 'Moong Dal (1kg)', cost: 130, price: 150, stock: 100 },
      { name: 'Urad Dal (1kg)', cost: 150, price: 180, stock: 80 },
      { name: 'Chana Dal (1kg)', cost: 90, price: 110, stock: 150 },
      { name: 'Sugar (1kg)', cost: 40, price: 45, stock: 200 },
      { name: 'Jaggery Powder (500g)', cost: 60, price: 75, stock: 100 },
      { name: 'Tata Salt (1kg)', cost: 22, price: 25, stock: 300 },
      { name: 'Rock Salt (500g)', cost: 45, price: 55, stock: 80 },
      { name: 'Fortune Sunflower Oil (1L)', cost: 130, price: 145, stock: 100 },
      { name: 'Saffola Gold Oil (5L)', cost: 850, price: 950, stock: 40 },
      { name: 'Olive Oil (500ml)', cost: 400, price: 480, stock: 30 },
      { name: 'Maggi Noodles (Pack of 4)', cost: 45, price: 56, stock: 250 },
      { name: 'Yippee Noodles (Pack of 6)', cost: 70, price: 84, stock: 150 },
      { name: 'Amul Butter (500g)', cost: 260, price: 275, stock: 80 },
      { name: 'Nandini Milk (1L)', cost: 42, price: 45, stock: 50 },
      { name: 'Paneer (200g)', cost: 75, price: 90, stock: 60 },
      { name: 'Everest Garam Masala (100g)', cost: 65, price: 78, stock: 200 },
      { name: 'Turmeric Powder (200g)', cost: 50, price: 65, stock: 150 },
      { name: 'Red Chilli Powder (200g)', cost: 80, price: 95, stock: 150 },
      { name: 'Coriander Powder (200g)', cost: 55, price: 70, stock: 120 },
      { name: 'Taj Mahal Tea (500g)', cost: 280, price: 320, stock: 90 },
      { name: 'Red Label Tea (1kg)', cost: 450, price: 500, stock: 100 },
      { name: 'Nescafe Coffee (50g)', cost: 140, price: 155, stock: 110 },
      { name: 'Bru Filter Coffee (200g)', cost: 120, price: 140, stock: 90 },
      { name: 'Kelloggs Corn Flakes (500g)', cost: 180, price: 210, stock: 80 },
      { name: 'Quaker Oats (1kg)', cost: 160, price: 190, stock: 100 },
      { name: 'Kissan Tomato Ketchup (1kg)', cost: 110, price: 130, stock: 150 }
    ]
  },
  {
    name: 'Kitchen Essentials',
    keyword: 'kitchenware',
    items: [
      { name: 'Non-Stick Frying Pan', cost: 450, price: 599, stock: 50 },
      { name: 'Non-Stick Dosa Tawa', cost: 550, price: 750, stock: 40 },
      { name: 'Stainless Steel Spoons (Set of 6)', cost: 120, price: 150, stock: 100 },
      { name: 'Stainless Steel Forks (Set of 6)', cost: 120, price: 150, stock: 100 },
      { name: 'Glass Water Bottles (Set of 3)', cost: 250, price: 349, stock: 80 },
      { name: 'Copper Water Bottle (1L)', cost: 400, price: 550, stock: 30 },
      { name: 'Milton Thermos Flask (1L)', cost: 750, price: 850, stock: 40 },
      { name: 'Casserole Set (3 pieces)', cost: 600, price: 800, stock: 25 },
      { name: 'Wooden Chopping Board', cost: 150, price: 199, stock: 60 },
      { name: 'Plastic Chopping Board', cost: 90, price: 120, stock: 80 },
      { name: 'Kitchen Towels (Pack of 4)', cost: 180, price: 220, stock: 120 },
      { name: 'Chef Knife', cost: 220, price: 299, stock: 45 },
      { name: 'Paring Knife', cost: 80, price: 120, stock: 70 },
      { name: 'Pressure Cooker (3L)', cost: 1200, price: 1450, stock: 20 },
      { name: 'Pressure Cooker (5L)', cost: 1600, price: 1850, stock: 15 },
      { name: 'Lighter for Gas Stove', cost: 50, price: 75, stock: 150 },
      { name: 'Dish Drainer Rack', cost: 300, price: 450, stock: 30 }
    ]
  },
  {
    name: 'Cleaning Supplies',
    keyword: 'cleaning',
    items: [
      { name: 'Surf Excel Matic (1kg)', cost: 190, price: 215, stock: 150 },
      { name: 'Ariel Matic Liquid (1L)', cost: 220, price: 250, stock: 100 },
      { name: 'Tide Plus Detergent (1kg)', cost: 110, price: 130, stock: 200 },
      { name: 'Vim Dishwash Liquid (500ml)', cost: 95, price: 110, stock: 120 },
      { name: 'Pril Dishwash Bar (Pack of 4)', cost: 60, price: 75, stock: 180 },
      { name: 'Harpic Toilet Cleaner (1L)', cost: 180, price: 205, stock: 100 },
      { name: 'Domex Toilet Cleaner (500ml)', cost: 90, price: 110, stock: 120 },
      { name: 'Colin Glass Cleaner (500ml)', cost: 85, price: 99, stock: 90 },
      { name: 'Floor Mop with Bucket', cost: 650, price: 799, stock: 30 },
      { name: 'Cotton Floor Mop Refill', cost: 120, price: 150, stock: 80 },
      { name: 'Garbage Bags (Pack of 30)', cost: 60, price: 75, stock: 200 },
      { name: 'Dustbin (10L)', cost: 150, price: 200, stock: 60 },
      { name: 'Lizol Floor Cleaner (1L)', cost: 175, price: 195, stock: 140 },
      { name: 'Scotch-Brite Sponge (Pack of 3)', cost: 45, price: 60, stock: 300 },
      { name: 'Steel Scrub Pad (Pack of 5)', cost: 50, price: 65, stock: 200 },
      { name: 'Odonil Room Freshener Block', cost: 40, price: 50, stock: 150 }
    ]
  },
  {
    name: 'Safety and Utility',
    keyword: 'tools',
    items: [
      { name: 'LED Bulb 9W (Pack of 2)', cost: 150, price: 180, stock: 150 },
      { name: 'LED Tube Light 20W', cost: 200, price: 250, stock: 80 },
      { name: 'Duracell AA Batteries (Pack of 4)', cost: 140, price: 160, stock: 200 },
      { name: 'Eveready AAA Batteries (Pack of 4)', cost: 60, price: 80, stock: 250 },
      { name: 'First Aid Kit', cost: 350, price: 450, stock: 50 },
      { name: 'Band-Aid (Pack of 20)', cost: 40, price: 50, stock: 300 },
      { name: 'Extension Board (4 Sockets)', cost: 280, price: 350, stock: 60 },
      { name: 'Surge Protector (6 Sockets)', cost: 550, price: 699, stock: 40 },
      { name: 'Padlock with Keys', cost: 180, price: 220, stock: 80 },
      { name: 'Number Combination Lock', cost: 250, price: 300, stock: 50 },
      { name: 'Super Glue (Pack of 5)', cost: 20, price: 25, stock: 300 },
      { name: 'Duct Tape (50m)', cost: 90, price: 120, stock: 100 },
      { name: 'Scissors (Multipurpose)', cost: 120, price: 160, stock: 90 },
      { name: 'Measuring Tape (3m)', cost: 80, price: 100, stock: 70 }
    ]
  },
  {
    name: 'Comfort and Furnishings',
    keyword: 'furnishing',
    items: [
      { name: 'Cotton Bedsheet with 2 Pillows', cost: 550, price: 699, stock: 70 },
      { name: 'Microfiber Comforter', cost: 1200, price: 1599, stock: 30 },
      { name: 'Orthopedic Memory Foam Pillow', cost: 850, price: 1099, stock: 40 },
      { name: 'Regular Cotton Pillow', cost: 250, price: 350, stock: 100 },
      { name: 'Door Mat (Anti-Slip)', cost: 120, price: 150, stock: 100 },
      { name: 'Bathroom Anti-Slip Mat', cost: 200, price: 280, stock: 60 },
      { name: 'Scented Candles (Set of 4)', cost: 200, price: 250, stock: 80 },
      { name: 'Living Room Curtains (Set of 2)', cost: 600, price: 799, stock: 50 },
      { name: 'Cushion Covers (Set of 5)', cost: 300, price: 450, stock: 90 },
      { name: 'Laundry Basket', cost: 350, price: 499, stock: 40 }
    ]
  },
  {
    name: 'Pooja Items',
    keyword: 'incense',
    items: [
      { name: 'Agarbatti / Incense Sticks (100 pcs)', cost: 45, price: 60, stock: 250 },
      { name: 'Dhoop Cones (Pack of 30)', cost: 50, price: 70, stock: 200 },
      { name: 'Cow Ghee for Pooja (200ml)', cost: 120, price: 150, stock: 100 },
      { name: 'Camphor / Kapur (50g)', cost: 60, price: 80, stock: 150 },
      { name: 'Cotton Wicks / Batti (Long)', cost: 20, price: 30, stock: 300 },
      { name: 'Round Cotton Wicks', cost: 15, price: 25, stock: 350 },
      { name: 'Brass Diya (Medium)', cost: 180, price: 250, stock: 60 },
      { name: 'Pooja Bell (Brass)', cost: 150, price: 200, stock: 40 },
      { name: 'Sandalwood Powder (Chandan)', cost: 80, price: 100, stock: 120 },
      { name: 'Kumkum / Roli Powder', cost: 30, price: 40, stock: 200 },
      { name: 'Haldi Powder for Pooja', cost: 30, price: 40, stock: 200 },
      { name: 'Moli / Kalawa Thread', cost: 20, price: 30, stock: 300 }
    ]
  },
  {
    name: 'Bathroom Essentials',
    keyword: 'bathroom',
    items: [
      { name: 'Dettol Bathing Soap (Pack of 4)', cost: 140, price: 160, stock: 180 },
      { name: 'Pears Pure & Gentle Soap (Pack of 3)', cost: 120, price: 145, stock: 150 },
      { name: 'Dove Shampoo (340ml)', cost: 220, price: 245, stock: 120 },
      { name: 'Head & Shoulders Shampoo (340ml)', cost: 250, price: 280, stock: 100 },
      { name: 'Colgate MaxFresh Toothpaste (150g)', cost: 95, price: 110, stock: 200 },
      { name: 'Sensodyne Toothpaste (100g)', cost: 160, price: 185, stock: 120 },
      { name: 'Oral-B Soft Toothbrushes (Pack of 4)', cost: 110, price: 130, stock: 150 },
      { name: 'Cotton Bath Towel (Large)', cost: 350, price: 450, stock: 90 },
      { name: 'Hand Towel (Set of 2)', cost: 180, price: 250, stock: 120 },
      { name: 'Gillette Mach3 Razor', cost: 250, price: 299, stock: 80 },
      { name: 'Shaving Cream (100g)', cost: 70, price: 90, stock: 100 },
      { name: 'Listerine Mouthwash (250ml)', cost: 110, price: 130, stock: 90 },
      { name: 'Hand Wash Liquid (750ml Refill)', cost: 130, price: 160, stock: 150 },
      { name: 'Toilet Paper Rolls (Pack of 4)', cost: 150, price: 190, stock: 110 }
    ]
  },
  {
    name: 'Fresh Produce',
    keyword: 'vegetables',
    items: [
      { name: 'Onion (1kg)', cost: 30, price: 40, stock: 500 },
      { name: 'Potato (1kg)', cost: 25, price: 35, stock: 400 },
      { name: 'Tomato (1kg)', cost: 20, price: 30, stock: 300 },
      { name: 'Carrot (500g)', cost: 35, price: 45, stock: 200 },
      { name: 'Apple (1kg)', cost: 120, price: 150, stock: 150 },
      { name: 'Banana (1 Dozen)', cost: 40, price: 60, stock: 200 },
      { name: 'Green Chilli (200g)', cost: 15, price: 25, stock: 150 },
      { name: 'Coriander Leaves (1 Bunch)', cost: 10, price: 15, stock: 100 }
    ]
  },
  {
    name: 'Dairy & Bakery',
    keyword: 'dairy',
    items: [
      { name: 'Whole Wheat Bread', cost: 35, price: 45, stock: 100 },
      { name: 'Eggs (Tray of 30)', cost: 150, price: 180, stock: 80 },
      { name: 'Amul Cheese Slices (200g)', cost: 110, price: 130, stock: 120 },
      { name: 'Curd / Dahi (500g)', cost: 25, price: 35, stock: 150 },
      { name: 'Britannia Rusk (300g)', cost: 50, price: 65, stock: 200 }
    ]
  },
  {
    name: 'Snacks & Beverages',
    keyword: 'snacks',
    items: [
      { name: 'Lays Magic Masala (90g)', cost: 35, price: 40, stock: 300 },
      { name: 'Kurkure Masala Munch (90g)', cost: 35, price: 40, stock: 300 },
      { name: 'Coca Cola (1.5L)', cost: 75, price: 90, stock: 200 },
      { name: 'Sprite (1.5L)', cost: 75, price: 90, stock: 200 },
      { name: 'Haldiram Bhujia (400g)', cost: 95, price: 110, stock: 150 },
      { name: 'Tropicana Orange Juice (1L)', cost: 105, price: 120, stock: 120 },
      { name: 'Oreo Biscuits (120g)', cost: 30, price: 40, stock: 250 }
    ]
  }
];

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart-retail');
    console.log('Connected to MongoDB');

    const seller = await User.findOne({ role: 'SELLER' });
    const buyer = await User.findOne({ role: 'BUYER_ADMIN' });
    const customer = await User.findOne({ role: 'CUSTOMER' });

    if (!seller || !buyer) {
      console.log('Error: Please register at least one SELLER and one BUYER_ADMIN first.');
      process.exit(1);
    }

    // Update User Profiles
    await User.updateOne({ _id: seller._id }, { 
      gst_number: '29ABCDE1234F2Z5', phone: '+91 9876543210', address: '123 Wholesale Market, Bangalore' 
    });
    await User.updateOne({ _id: buyer._id }, { 
      gst_number: '29ZYXWV9876A1Z5', phone: '+91 8765432109', address: '456 Retail Avenue, Bangalore' 
    });
    if (customer) {
      await User.updateOne({ _id: customer._id }, {
        phone: '+91 9998887776', address: '789 Customer Block, Bangalore', loyaltyPoints: 150, membership_type: 'SILVER'
      });
    }

    // Clear existing data
    await Product.deleteMany({ sellerId: seller._id });
    await ShopInventory.deleteMany({ shopId: buyer._id });
    await InventoryLog.deleteMany({ store_id: buyer._id });
    await Shrinkage.deleteMany({ store_id: buyer._id });
    await RestockRequest.deleteMany({ store_id: buyer._id });
    await SupplierLedger.deleteMany({ store_id: buyer._id });
    if(customer) await Notification.deleteMany({ customer_id: customer._id });

    console.log('Cleared existing products & ERP data for the test users.');

    const productsToInsert = [];
    const shopInventoryToInsert = [];
    const inventoryLogs = [];

    const today = new Date();
    const nextMonth = new Date();
    nextMonth.setMonth(today.getMonth() + 1);
    const nextYear = new Date();
    nextYear.setFullYear(today.getFullYear() + 1);
    
    let imageCounter = 1;

    for (const category of supermarketCategories) {
      for (const item of category.items) {
        
        const imageUrl = `https://loremflickr.com/400/400/${category.keyword}?lock=${imageCounter}`;
        imageCounter++;

        const product = new Product({
          sellerId: seller._id,
          name: item.name,
          description: `High-quality ${item.name}.`,
          imageUrl: imageUrl,
          category: category.name,
          baseWholesalePrice: item.cost,
          stockQuantity: item.stock * 10,
          expiryDate: nextYear
        });
        productsToInsert.push(product);

        const shopItem = new ShopInventory({
          shopId: buyer._id,
          sellerProductId: product._id,
          name: item.name,
          imageUrl: imageUrl,
          category: category.name,
          sellingPrice: item.price,
          costPrice: item.cost,
          stockQuantity: item.stock,
          expiryDate: nextYear,
          lowStockThreshold: 20
        });
        shopInventoryToInsert.push(shopItem);

        // Initial Stock Log
        inventoryLogs.push({
          product_id: shopItem._id,
          store_id: buyer._id,
          change_type: 'IN',
          quantity_changed: item.stock,
          previous_stock: 0,
          new_stock: item.stock,
          reason: 'Initial Restock / Seed',
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // 7 days ago
        });
      }
    }

    await Product.insertMany(productsToInsert);
    const insertedShopItems = await ShopInventory.insertMany(shopInventoryToInsert);
    await InventoryLog.insertMany(inventoryLogs);

    // Seed Supplier Ledger (BNPL)
    await SupplierLedger.create({
      supplier_id: seller._id,
      store_id: buyer._id,
      total_due: 50000,
      amount_paid: 20000,
      pending_amount: 30000,
      last_payment_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    });

    // Seed Shrinkage Log
    await Shrinkage.create({
      product_id: insertedShopItems[0]._id,
      store_id: buyer._id,
      wasted_quantity: 2,
      reason: 'DAMAGE',
      notes: 'Damaged during transport'
    });

    // Update the inventory to reflect shrinkage and create log
    await ShopInventory.updateOne({ _id: insertedShopItems[0]._id }, { $inc: { stockQuantity: -2 } });
    await InventoryLog.create({
      product_id: insertedShopItems[0]._id,
      store_id: buyer._id,
      change_type: 'DAMAGE',
      quantity_changed: 2,
      previous_stock: insertedShopItems[0].stockQuantity,
      new_stock: insertedShopItems[0].stockQuantity - 2,
      reason: 'Damaged during transport'
    });

    // Seed Restock Request
    await RestockRequest.create({
      supplier_id: seller._id,
      store_id: buyer._id,
      products: [
        { product_id: productsToInsert[0]._id, quantity: 50, price_at_request: productsToInsert[0].baseWholesalePrice }
      ],
      total_amount: 50 * productsToInsert[0].baseWholesalePrice,
      status: 'PENDING',
      expectedDeliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
    });

    if (customer) {
      await Notification.create({
        customer_id: customer._id,
        type: 'GENERAL',
        message: 'Welcome to the new and improved Smart Retail System!'
      });
    }

    console.log('Successfully seeded ERP Data (Logs, Shrinkage, Ledger, Requests)!');
    process.exit(0);

  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
