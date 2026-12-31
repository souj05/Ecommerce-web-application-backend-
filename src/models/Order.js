import { Schema, model } from 'mongoose'
export default model('Order', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  items: [{ product: { type: Schema.Types.ObjectId, ref: 'Product' }, name: String, price: Number, qty: Number }],
  total: Number,
  status: { type: String, default: 'pending' },
  address: { name: String, phone: String, line: String, city: String, pincode: String },
  razorpayOrderId: String,
  paymentId: String
}, { timestamps: true }))
