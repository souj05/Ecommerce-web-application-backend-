import Product from '../models/Product.js'
import User from '../models/User.js'

const items = [
  ['Mechanical keyboard', 2499, 'Tactile switches, USB-C', 'keyboard'], ['Wireless mouse', 799, 'Quiet clicks, 12-month battery', 'mouse'],
  ['Laptop stand', 999, 'Folds flat, aluminium', 'stand'], ['Desk lamp', 699, 'Dimmable warm light', 'lamp'],
  ['Notebook set', 349, 'Three dotted A5 notebooks', 'notebook'], ['Water bottle', 499, 'Steel, keeps cold 24 hours', 'bottle'],
  ['Headphones', 1799, 'Over-ear, wired and Bluetooth', 'headphones'], ['Backpack', 1299, 'Fits a 15-inch laptop', 'backpack']
]

export default async function seed () {
  // also updates products saved by the earlier version (rupee prices and images)
  await Product.bulkWrite(items.map(([name, price, description, file]) => ({
    updateOne: { filter: { name }, update: { $set: { price, description, image: `/images/${file}.svg` }, $setOnInsert: { stock: 20 } }, upsert: true }
  })))
  const email = process.env.ADMIN_EMAIL?.toLowerCase()
  if (email) await User.updateOne({ email }, { role: 'admin' })
}
