import mongoose from 'mongoose';

const sourcingRequestSchema = new mongoose.Schema({
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  productName: { type: String, required: true },
  description: { type: String },
  quantityNeeded: { type: Number, required: true },
  targetBudget: { type: Number, required: true },
  deadline: { type: Date },
  status: { type: String, enum: ['OPEN', 'CLOSED'], default: 'OPEN' }
}, { timestamps: true });

export default mongoose.model('SourcingRequest', sourcingRequestSchema);
