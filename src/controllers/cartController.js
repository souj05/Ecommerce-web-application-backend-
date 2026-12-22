import Product from '../models/Product.js'

export async function fullCart (user) {
  await user.populate('cart.product')
  return user.cart.filter(c => c.product)
}

export async function getCart (req, res) {
  res.json(await fullCart(req.user))
}

export async function updateCart (req, res) {
  const { productId } = req.body
  const qty = Number(req.body.qty ?? 1)
  if (!Number.isInteger(qty)) return res.status(400).json({ error: 'Quantity must be a whole number' })
  if (!await Product.findById(productId)) return res.status(404).json({ error: 'Product not found' })
  const { cart } = req.user
  const line = cart.find(c => String(c.product) === productId)
  if (line) line.qty += qty
  else cart.push({ product: productId, qty })
  req.user.cart = req.user.cart.filter(c => c.qty > 0)
  await req.user.save()
  res.json(await fullCart(req.user))
}
