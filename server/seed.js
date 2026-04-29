import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Product from './models/Product.js';
import ShopInventory from './models/ShopInventory.js';

dotenv.config();

const supermarketCategories = [
  {
    name: 'Fresh Produce',
    items: [
      { name: 'Organic Apples (1kg)', cost: 2.50, price: 3.99, stock: 100 },
      { name: 'Bananas (Bunch)', cost: 1.00, price: 1.99, stock: 150 },
      { name: 'Fresh Tomatoes (500g)', cost: 1.20, price: 2.49, stock: 80 },
      { name: 'Baby Spinach', cost: 1.50, price: 2.99, stock: 60 },
      { name: 'Potatoes (2kg)', cost: 2.00, price: 3.50, stock: 200 }
    ]
  },
  {
    name: 'Dairy & Eggs',
    items: [
      { name: 'Whole Milk (1L)', cost: 1.10, price: 1.80, stock: 120 },
      { name: 'Cheddar Cheese (200g)', cost: 2.80, price: 4.50, stock: 90 },
      { name: 'Salted Butter', cost: 2.20, price: 3.80, stock: 75 },
      { name: 'Free Range Eggs (Dozen)', cost: 3.00, price: 4.99, stock: 110 },
      { name: 'Greek Yogurt (500g)', cost: 2.50, price: 3.99, stock: 85 }
    ]
  },
  {
    name: 'Beverages',
    items: [
      { name: 'Orange Juice (1L)', cost: 2.00, price: 3.50, stock: 150 },
      { name: 'Cola (6x330ml)', cost: 3.50, price: 5.50, stock: 200 },
      { name: 'Arabica Coffee Beans (250g)', cost: 5.00, price: 8.99, stock: 100 },
      { name: 'Green Tea Bags (50s)', cost: 2.20, price: 3.99, stock: 130 },
      { name: 'Spring Water (12x500ml)', cost: 2.50, price: 4.00, stock: 300 }
    ]
  },
  {
    name: 'Snacks',
    items: [
      { name: 'Sea Salt Potato Chips', cost: 1.20, price: 2.50, stock: 200 },
      { name: 'Dark Chocolate Bar', cost: 1.50, price: 3.00, stock: 150 },
      { name: 'Mixed Nuts (200g)', cost: 3.50, price: 5.99, stock: 100 },
      { name: 'Chocolate Chip Cookies', cost: 1.80, price: 3.20, stock: 180 },
      { name: 'Microwave Popcorn', cost: 1.00, price: 2.00, stock: 120 }
    ]
  },
  {
    name: 'Pantry',
    items: [
      { name: 'Basmati Rice (1kg)', cost: 2.50, price: 4.50, stock: 150 },
      { name: 'Spaghetti Pasta (500g)', cost: 0.80, price: 1.50, stock: 250 },
      { name: 'Extra Virgin Olive Oil (500ml)', cost: 4.50, price: 7.99, stock: 80 },
      { name: 'All-Purpose Flour (1kg)', cost: 0.90, price: 1.80, stock: 200 },
      { name: 'Canned Chopped Tomatoes', cost: 0.60, price: 1.20, stock: 300 }
    ]
  },
  {
    name: 'Personal Care',
    items: [
      { name: 'Daily Moisture Shampoo', cost: 3.00, price: 5.50, stock: 100 },
      { name: 'Antibacterial Soap (3-pack)', cost: 2.00, price: 3.99, stock: 150 },
      { name: 'Mint Toothpaste', cost: 1.50, price: 2.99, stock: 200 },
      { name: 'Body Wash (500ml)', cost: 3.50, price: 6.00, stock: 120 },
      { name: 'Deodorant Spray', cost: 2.50, price: 4.50, stock: 140 }
    ]
  }
];

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart-retail');
    console.log('Connected to MongoDB');

    // Find a seller and a buyer
    const seller = await User.findOne({ role: 'SELLER' });
    const buyer = await User.findOne({ role: 'BUYER_ADMIN' });

    if (!seller || !buyer) {
      console.log('Error: Please register at least one SELLER and one BUYER_ADMIN first.');
      process.exit(1);
    }

    // Clear existing inventory to prevent duplicates if run multiple times
    await Product.deleteMany({ sellerId: seller._id });
    await ShopInventory.deleteMany({ shopId: buyer._id });

    console.log('Cleared existing products for the test users.');

    const productsToInsert = [];
    const shopInventoryToInsert = [];

    // Current Date and Expiry Dates
    const today = new Date();
    const nextMonth = new Date();
    nextMonth.setMonth(today.getMonth() + 1);
    
    for (const category of supermarketCategories) {
      for (const item of category.items) {
        // 1. Add to Wholesale Product (Seller)
        const product = new Product({
          sellerId: seller._id,
          name: item.name,
          description: `High-quality ${item.name} sourced fresh.`,
          category: category.name,
          baseWholesalePrice: item.cost,
          stockQuantity: item.stock * 10, // Wholesale has 10x stock
          expiryDate: nextMonth,
          bulkDiscountTiers: [
            { minQuantity: 50, pricePerUnit: item.cost * 0.9 }
          ],
          isFeatured: Math.random() > 0.8,
          isHighStockDeal: item.stock > 150
        });
        productsToInsert.push(product);

        // 2. Add to Shop Inventory (Buyer/Customer)
        const shopItem = new ShopInventory({
          shopId: buyer._id,
          sellerProductId: product._id,
          name: item.name,
          category: category.name,
          sellingPrice: item.price,
          costPrice: item.cost,
          stockQuantity: item.stock,
          expiryDate: nextMonth,
          lowStockThreshold: 20
        });
        shopInventoryToInsert.push(shopItem);
      }
    }

    await Product.insertMany(productsToInsert);
    await ShopInventory.insertMany(shopInventoryToInsert);

    console.log(`Successfully seeded ${productsToInsert.length} wholesale products and ${shopInventoryToInsert.length} shop inventory items!`);
    process.exit(0);

  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
