import mongoose from 'mongoose';

const shopInventorySchema = new mongoose.Schema({
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sellerProductId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, // Link to global catalog
  name: { type: String, required: true },
  imageUrl: { type: String },
  category: { type: String },
  sellingPrice: { type: Number, required: true },
  costPrice: { type: Number, required: true },
  stockQuantity: { type: Number, required: true },
  expiryDate: { type: Date },
  lowStockThreshold: { type: Number, default: 10 },
  expectedRestockDate: { type: Date },
  daysSinceLastSale: { type: Number, default: 0 },
  discount_percent: { type: Number, default: 0 },
  isLocalOffer: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('ShopInventory', shopInventorySchema);
