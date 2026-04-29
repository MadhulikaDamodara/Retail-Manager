import mongoose from 'mongoose';

const shrinkageSchema = new mongoose.Schema({
  product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopInventory', required: true },
  store_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  wasted_quantity: { type: Number, required: true },
  reason: { type: String, enum: ['DAMAGE', 'EXPIRY', 'THEFT', 'OTHER'], required: true },
  notes: { type: String }
}, { timestamps: true });

export default mongoose.model('Shrinkage', shrinkageSchema);
