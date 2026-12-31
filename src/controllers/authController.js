import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const session = u => ({ token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' }), user: { name: u.name, email: u.email, role: u.role } })

export async function register (req, res) {
  const { name, email, password } = req.body
  if (!name || typeof email !== 'string' || !email || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Enter a name, an email and a password of 6+ characters' })
  }
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ error: 'That email is already registered' })
  res.status(201).json(session(await User.create({ name, email, password: await bcrypt.hash(password, 10) })))
}

export async function login (req, res) {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() })
  if (!user || !await bcrypt.compare(String(req.body.password || ''), user.password)) {
    return res.status(401).json({ error: 'Wrong email or password' })
  }
  res.json(session(user))
}
