import express from 'express'
import Vendor from '../models/Vendor.js'

const router = express.Router()

// GET: Fetch vendor profile
router.get('/', async (req, res) => {
  try {
    let vendor = await Vendor.findById('vendor-profile')

    if (!vendor) {
      vendor = await Vendor.create({
        _id: 'vendor-profile',
      })
    }

    res.status(200).json(vendor)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// PUT: Update vendor profile
router.put('/', async (req, res) => {
  try {
    const { vendorName, businessName, phone, email, address } = req.body

    const vendor = await Vendor.findByIdAndUpdate(
      'vendor-profile',
      {
        $set: {
          vendorName,
          businessName,
          phone,
          email,
          address,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    )

    res.status(200).json(vendor)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

export default router
