import mongoose from 'mongoose';

const restockRequestSchema = new mongoose.Schema({
  supplier_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  store_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  products: [{
    product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true },
    price_at_request: { type: Number, required: true }
  }],
  total_amount: { type: Number, required: true },
  status: { type: String, enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'DELIVERED'], default: 'PENDING' },
  expectedDeliveryDate: { type: Date }
}, { timestamps: true });

export default mongoose.model('RestockRequest', restockRequestSchema);
