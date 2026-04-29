import mongoose from 'mongoose';

const sourcingBidSchema = new mongoose.Schema({
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'SourcingRequest', required: true },
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  priceOffered: { type: Number, required: true },
  deliveryTimeDays: { type: Number, required: true },
  notes: { type: String },
  status: { type: String, enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'COUNTER_OFFER'], default: 'PENDING' },
  counterPrice: { type: Number } // If Buyer counters
}, { timestamps: true });

export default mongoose.model('SourcingBid', sourcingBidSchema);
