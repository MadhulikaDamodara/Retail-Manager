import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  shopProductId: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopInventory', required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
});

const customerOrderSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // The Buyer Shop
  items: [orderItemSchema],
  subtotal: { type: Number, required: true },
  status: { type: String, enum: ['PENDING', 'CONFIRMED', 'DELIVERED', 'CANCELLED'], default: 'PENDING' },
  paymentMethod: { type: String, enum: ['CASH_ON_DELIVERY', 'CARD', 'UPI'], default: 'CASH_ON_DELIVERY' }
}, { timestamps: true });

export default mongoose.model('CustomerOrder', customerOrderSchema);
