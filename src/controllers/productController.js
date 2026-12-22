import Product from '../models/Product.js'

export async function listProducts (req, res) {
  const q = String(req.query.q || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  res.json(await Product.find(q ? { name: new RegExp(q, 'i') } : {}))
}
