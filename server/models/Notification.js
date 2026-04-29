import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  customer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopInventory' },
  type: { type: String, enum: ['RESTOCK', 'OFFER', 'GENERAL'], required: true },
  message: { type: String, required: true },
  isSent: { type: Boolean, default: false },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Notification', notificationSchema);
