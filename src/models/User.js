import { Schema, model } from 'mongoose'
export default model('User', new Schema({
  name: String,
  email: { type: String, unique: true, lowercase: true },
  password: String,
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  cart: [{ product: { type: Schema.Types.ObjectId, ref: 'Product' }, qty: Number }]
}))
