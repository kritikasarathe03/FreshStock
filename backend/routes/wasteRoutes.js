import express from 'express'
import mongoose from 'mongoose'
import Product from '../models/product.js'
import Waste from '../models/waste.js'

const router = express.Router()

// GET: Fetch all waste records
router.get('/', async (req, res) => {
  try {
    const records = await Waste.find().sort({ createdAt: -1 })
    res.status(200).json(records)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// POST: Record waste and reduce product quantity
router.post('/', async (req, res) => {
  const { productId, quantity, reason } = req.body

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return res.status(400).json({ message: 'Invalid product ID' })
  }

  const wasteQuantity = Number(quantity)

  if (!Number.isFinite(wasteQuantity) || wasteQuantity <= 0) {
    return res.status(400).json({ message: 'Enter a valid waste quantity' })
  }

  if (!['Spoiled', 'Expired', 'Damaged', 'Other'].includes(reason)) {
    return res.status(400).json({ message: 'Invalid waste reason' })
  }

  const session = await mongoose.startSession()

  try {
    let savedWaste
    let updatedProduct

    await session.withTransaction(async () => {
      const product = await Product.findOneAndUpdate(
        {
          _id: productId,
          quantity: { $gte: wasteQuantity },
        },
        {
          $inc: { quantity: -wasteQuantity },
        },
        {
          new: true,
          session,
        }
      )

      if (!product) {
        const existingProduct = await Product.findById(productId).session(session)

        if (!existingProduct) {
          throw new Error('Product not found')
        }

        throw new Error('Waste quantity cannot be greater than available stock')
      }

      const today = new Date().toISOString().split('T')[0]

      const wasteData = {
        productId: product._id,
        productName: product.name,
        category: product.category,
        quantity: wasteQuantity,
        unit: product.unit,
        reason,
        expiryDate: req.body.expiryDate || '',
        wasteDate: req.body.wasteDate || today,
        recordedDate: today,
        price: product.price,
      }

      const createdRecords = await Waste.create([wasteData], { session })

      savedWaste = createdRecords[0]
      updatedProduct = product
    })

    res.status(201).json({
      waste: savedWaste,
      product: updatedProduct,
    })
  } catch (error) {
    res.status(400).json({ message: error.message })
  } finally {
    await session.endSession()
  }
})

export default router
