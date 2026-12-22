import { Schema, model } from 'mongoose'
export default model('Product', new Schema({ name: String, price: Number, stock: Number, description: String, emoji: String }))
