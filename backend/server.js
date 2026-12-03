import dns from 'node:dns'
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'

import productRoutes from './routes/productRoutes.js'
import wasteRoutes from './routes/wasteRoutes.js'
import vendorRoutes from './routes/vendorRoutes.js'

dns.setServers(['8.8.8.8'])

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/products', productRoutes)
app.use('/api/waste', wasteRoutes)
app.use('/api/vendor', vendorRoutes)

app.get('/', (req, res) => {
  res.send('FreshStock Backend is Running!')
})

const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: 'FreshStock',
    })

    console.log('MongoDB Connected Successfully!')

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('MongoDB Connection Failed:', error.message)
  }
}

startServer()
