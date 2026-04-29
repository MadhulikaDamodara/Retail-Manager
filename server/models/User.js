import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['SELLER', 'BUYER_ADMIN', 'BUYER_STAFF', 'CUSTOMER'], 
    required: true 
  },
  phone: { type: String },
  address: { type: String },
  city: { type: String },
  state: { type: String },
  pincode: { type: String },
  gst_number: { type: String },
  shopName: { type: String }, // For SELLER and BUYER
  store_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // for BUYER_STAFF
  loyaltyPoints: { type: Number, default: 0 }, // For CUSTOMER
  membership_type: { type: String, enum: ['BRONZE', 'SILVER', 'GOLD'], default: 'BRONZE' },
  total_spent: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
