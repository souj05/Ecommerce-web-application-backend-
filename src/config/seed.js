import Product from '../models/Product.js'

const items = [
  ['Mechanical keyboard', 89, 'Tactile switches, USB-C', '⌨️'], ['Wireless mouse', 29, 'Quiet clicks, 12-month battery', '🖱️'],
  ['Laptop stand', 35, 'Folds flat, aluminium', '💻'], ['Desk lamp', 24, 'Dimmable warm light', '💡'],
  ['Notebook set', 12, 'Three dotted A5 notebooks', '📓'], ['Water bottle', 18, 'Steel, keeps cold 24 hours', '🧴'],
  ['Headphones', 59, 'Over-ear, wired and Bluetooth', '🎧'], ['Backpack', 45, 'Fits a 15-inch laptop', '🎒']
]

export default async function seed () {
  if (await Product.countDocuments()) return
  await Product.insertMany(items.map(([name, price, description, emoji]) => ({ name, price, description, emoji, stock: 20 })))
}
