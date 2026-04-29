import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true },
  priceAtPurchase: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema({
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'SHIPPED', 'DELIVERED'], 
    default: 'PENDING' 
  },
  deliveryDate: { type: Date },
  batchAreaCode: { type: String }, // For logistics batching
  // BNPL Tracking
  amountPaid: { type: Number, default: 0 },
  amountPending: { type: Number, required: true },
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
