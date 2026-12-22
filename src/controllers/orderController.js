import Order from '../models/Order.js'
import Product from '../models/Product.js'
import { fullCart } from './cartController.js'

const restock = items => Promise.all(items.map(i => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })))

export async function placeOrder (req, res) {
  const lines = await fullCart(req.user)
  if (!lines.length) return res.status(400).json({ error: 'Your cart is empty' })
  const items = lines.map(c => ({ product: c.product._id, name: c.product.name, price: c.product.price, qty: c.qty }))
  const taken = []
  for (const i of items) {
    // check and decrement in one step, so two buyers cannot take the same stock
    const ok = await Product.findOneAndUpdate({ _id: i.product, stock: { $gte: i.qty } }, { $inc: { stock: -i.qty } })
    if (!ok) {
      await restock(taken)
      return res.status(400).json({ error: `Not enough stock of ${i.name}` })
    }
    taken.push(i)
  }
  const order = await Order.create({ user: req.user._id, items, total: items.reduce((s, i) => s + i.price * i.qty, 0) })
  req.user.cart = []
  await req.user.save()
  res.status(201).json(order)
}

export async function listOrders (req, res) {
  res.json(await Order.find({ user: req.user._id }).sort('-createdAt'))
}

export async function cancelOrder (req, res) {
  const order = await Order.findOneAndUpdate({ _id: req.params.id, user: req.user._id, status: 'placed' }, { status: 'cancelled' }, { new: true })
  if (!order) return res.status(400).json({ error: 'This order cannot be cancelled' })
  await restock(order.items)
  res.json(order)
}
