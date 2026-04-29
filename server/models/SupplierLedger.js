import mongoose from 'mongoose';

const supplierLedgerSchema = new mongoose.Schema({
  supplier_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  store_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  total_due: { type: Number, default: 0 },
  amount_paid: { type: Number, default: 0 },
  pending_amount: { type: Number, default: 0 },
  last_payment_date: { type: Date }
}, { timestamps: true });

export default mongoose.model('SupplierLedger', supplierLedgerSchema);
