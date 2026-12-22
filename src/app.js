import express from 'express'
import cors from 'cors'
import routes from './routes/index.js'
import { notFound, errorHandler } from './middleware/error.js'

const app = express()
app.use(cors(), express.json())
app.use('/api', routes)
app.use(notFound, errorHandler)
export default app
