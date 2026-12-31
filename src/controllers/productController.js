import Product from '../models/Product.js'

export async function getProduct (req, res) {
  const product = await Product.findById(req.params.id)
  if (!product) return res.status(404).json({ error: 'Product not found' })
  res.json(product)
}

const fields = ({ name, price, stock, description, image }) => ({ name, price, stock, description, image })

export async function createProduct (req, res) {
  const data = fields(req.body)
  if (!data.name || !(data.price > 0)) return res.status(400).json({ error: 'Name and a price above 0 are required' })
  res.status(201).json(await Product.create(data))
}

export async function updateProduct (req, res) {
  const data = JSON.parse(JSON.stringify(fields(req.body)))
  const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true })
  if (!product) return res.status(404).json({ error: 'Product not found' })
  res.json(product)
}

export async function deleteProduct (req, res) {
  if (!await Product.findByIdAndDelete(req.params.id)) return res.status(404).json({ error: 'Product not found' })
  res.json({ deleted: true })
}

export async function listProducts (req, res) {
  const q = String(req.query.q || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  res.json(await Product.find(q ? { name: new RegExp(q, 'i') } : {}))
}
