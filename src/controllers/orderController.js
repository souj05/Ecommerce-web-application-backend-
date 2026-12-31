import Order from '../models/Order.js'
import Product from '../models/Product.js'
import { razorpay, validSignature } from '../config/razorpay.js'
import { fullCart } from './cartController.js'

const restock = items => Promise.all(items.map(i => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })))

export async function checkout (req, res) {
  const { name, phone, line, city, pincode } = req.body
  if (![name, line, city].every(v => typeof v === 'string' && v.trim()) || !/^\d{10}$/.test(phone) || !/^\d{6}$/.test(pincode)) {
    return res.status(400).json({ error: 'Enter your name, address, city, 10-digit phone and 6-digit PIN code' })
  }
  const lines = await fullCart(req.user)
  if (!lines.length) return res.status(400).json({ error: 'Your cart is empty' })
  const short = lines.find(c => c.qty > c.product.stock)
  if (short) return res.status(400).json({ error: `Not enough stock of ${short.product.name}` })
  // prices and total come from the database, not from the browser
  const items = lines.map(c => ({ product: c.product._id, name: c.product.name, price: c.product.price, qty: c.qty }))
  const total = items.reduce((s, i) => s + i.price * i.qty, 0)
  const pay = await razorpay('/orders', { amount: Math.round(total * 100), currency: 'INR',payment_capture: 1  })
  const order = await Order.create({ user: req.user._id, items, total, address: { name, phone, line, city, pincode }, razorpayOrderId: pay.id })
  res.status(201).json({ orderId: order._id, razorpayOrderId: pay.id, amount: pay.amount, key: process.env.RAZORPAY_KEY_ID })
}

export async function verifyPayment (req, res) {
  const { orderId, paymentId, signature } = req.body
  const pending = await Order.findOne({ _id: orderId, user: req.user._id, status: 'pending' })
  if (!pending || !validSignature(pending.razorpayOrderId, paymentId, signature)) {
    return res.status(400).json({ error: 'Payment could not be verified' })
  }
  const order = await Order.findOneAndUpdate({ _id: orderId, status: 'pending' }, { status: 'paid', paymentId }, { new: true })
  if (!order) return res.status(400).json({ error: 'This payment was already processed' })
  const taken = []
  for (const i of order.items) {
    const ok = await Product.findOneAndUpdate({ _id: i.product, stock: { $gte: i.qty } }, { $inc: { stock: -i.qty } })
    if (!ok) {
      await restock(taken)
      await razorpay(`/payments/${paymentId}/refund`, {})
      await order.updateOne({ status: 'refunded' })
      return res.status(409).json({ error: `${i.name} sold out, so your payment was refunded` })
    }
    taken.push(i)
  }
  req.user.cart = []
  await req.user.save()
  res.json(order)
}

export async function listOrders (req, res) {
  res.json(await Order.find({ user: req.user._id, status: { $ne: 'pending' } }).sort('-createdAt'))
}

export async function listAllOrders (req, res) {
  res.json(await Order.find({ status: { $ne: 'pending' } }).populate('user', 'name email').sort('-createdAt'))
}

export async function shipOrder (req, res) {
  const order = await Order.findOneAndUpdate({ _id: req.params.id, status: 'paid' }, { status: 'shipped' }, { new: true })
  if (!order) return res.status(400).json({ error: 'Only paid orders can be shipped' })
  res.json(order)
}

export async function cancelOrder (req, res) {
  const filter = { _id: req.params.id, user: req.user._id, status: 'paid' }
  const order = await Order.findOneAndUpdate(filter, { status: 'cancelled' }, { new: true })
  if (!order) return res.status(400).json({ error: 'This order cannot be cancelled' })
  try {
    // capture first (ignored if already captured), because only captured payments can be refunded
    await razorpay(`/payments/${order.paymentId}/capture`, { amount: Math.round(order.total * 100), currency: 'INR' }).catch(() => {})
    await razorpay(`/payments/${order.paymentId}/refund`, {})
  } catch (e) {
    await order.updateOne({ status: 'paid' })
    throw e
  }
  await restock(order.items)
  res.json(order)
}
