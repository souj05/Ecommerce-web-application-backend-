import 'dotenv/config'
import app from './src/app.js'
import connectDB from './src/config/db.js'
import seed from './src/config/seed.js'

await connectDB(process.env.MONGO_URI)
await seed()
const port = process.env.PORT || 5000
app.listen(port, () => console.log('API running on port ' + port))
