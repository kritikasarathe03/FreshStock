import mongoose from 'mongoose'

const wasteSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.01,
    },
    unit: {
      type: String,
      required: true,
    },
    reason: {
      type: String,
      required: true,
      enum: ['Spoiled', 'Expired', 'Damaged', 'Other'],
    },
    expiryDate: {
      type: String,
      default: '',
    },
    wasteDate: {
      type: String,
      required: true,
    },
    recordedDate: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
)

const Waste = mongoose.model('Waste', wasteSchema)

export default Waste
