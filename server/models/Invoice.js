import mongoose from 'mongoose';

const invoiceItemSchema = new mongoose.Schema({
  shopProductId: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopInventory', required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true }, // Selling price at that moment
});

const invoiceSchema = new mongoose.Schema({
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Optional, can be guest
  items: [invoiceItemSchema],
  subtotal: { type: Number, required: true },
  gstPercentage: { type: Number, default: 18 },
  gstAmount: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['CASH', 'CARD', 'UPI'], required: true },
  status: { type: String, enum: ['COMPLETED', 'REFUNDED'], default: 'COMPLETED' },
}, { timestamps: true });

export default mongoose.model('Invoice', invoiceSchema);
