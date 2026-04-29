import mongoose from 'mongoose';

const tierSchema = new mongoose.Schema({
  minQuantity: { type: Number, required: true },
  pricePerUnit: { type: Number, required: true }
});

const productSchema = new mongoose.Schema({
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: { type: String },
  imageUrl: { type: String },
  category: { type: String },
  baseWholesalePrice: { type: Number, required: true },
  stockQuantity: { type: Number, required: true },
  expiryDate: { type: Date },
  bulkDiscountTiers: [tierSchema],
  isFeatured: { type: Boolean, default: false },
  isHighStockDeal: { type: Boolean, default: false },
  isGlobal: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
