import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export default async function auth (req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '')
    req.user = await User.findById(jwt.verify(token, process.env.JWT_SECRET).id)
  } catch {}
  if (!req.user) return res.status(401).json({ error: 'Please log in' })
  next()
}
