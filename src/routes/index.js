import { Router } from 'express'
import auth from '../middleware/auth.js'
import { wrap } from '../middleware/error.js'
import { register, login } from '../controllers/authController.js'
import role from '../middleware/role.js'
import { listProducts, getProduct, createProduct, updateProduct, deleteProduct } from '../controllers/productController.js'
import { getCart, updateCart } from '../controllers/cartController.js'
import { checkout, verifyPayment, listOrders, listAllOrders, shipOrder, cancelOrder } from '../controllers/orderController.js'

const r = Router()
r.post('/auth/register', wrap(register))
r.post('/auth/login', wrap(login))
r.get('/products', wrap(listProducts))
r.get('/products/:id', wrap(getProduct))

const admin = [wrap(auth), role('admin')]
r.post('/products', admin, wrap(createProduct))
r.route('/products/:id').put(admin, wrap(updateProduct)).delete(admin, wrap(deleteProduct))
r.get('/admin/orders', admin, wrap(listAllOrders))
r.patch('/admin/orders/:id/ship', admin, wrap(shipOrder))
r.post('/checkout', wrap(auth), wrap(checkout))
r.post('/checkout/verify', wrap(auth), wrap(verifyPayment))
r.route('/cart').all(wrap(auth)).get(wrap(getCart)).post(wrap(updateCart))
r.route('/orders').all(wrap(auth)).get(wrap(listOrders))
r.patch('/orders/:id/cancel', wrap(auth), wrap(cancelOrder))
export default r
