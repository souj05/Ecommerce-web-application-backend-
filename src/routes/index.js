import { Router } from 'express'
import auth from '../middleware/auth.js'
import { wrap } from '../middleware/error.js'
import { register, login } from '../controllers/authController.js'
import { listProducts } from '../controllers/productController.js'
import { getCart, updateCart } from '../controllers/cartController.js'
import { placeOrder, listOrders, cancelOrder } from '../controllers/orderController.js'

const r = Router()
r.post('/auth/register', wrap(register))
r.post('/auth/login', wrap(login))
r.get('/products', wrap(listProducts))
r.route('/cart').all(wrap(auth)).get(wrap(getCart)).post(wrap(updateCart))
r.route('/orders').all(wrap(auth)).get(wrap(listOrders)).post(wrap(placeOrder))
r.patch('/orders/:id/cancel', wrap(auth), wrap(cancelOrder))
export default r
