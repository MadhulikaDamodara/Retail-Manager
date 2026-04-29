import mongoose from 'mongoose';

const inventoryLogSchema = new mongoose.Schema({
  product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopInventory', required: true },
  store_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  change_type: { type: String, enum: ['IN', 'OUT', 'RETURN', 'DAMAGE', 'EXPIRY'], required: true },
  quantity_changed: { type: Number, required: true },
  previous_stock: { type: Number, required: true },
  new_stock: { type: Number, required: true },
  reason: { type: String },
}, { timestamps: true });

export default mongoose.model('InventoryLog', inventoryLogSchema);
