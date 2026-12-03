import mongoose from 'mongoose'

const vendorSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: 'vendor-profile',
    },
    vendorName: {
      type: String,
      default: 'Vendor',
      trim: true,
    },
    businessName: {
      type: String,
      default: '',
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    email: {
      type: String,
      default: '',
      trim: true,
    },
    address: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
)

const Vendor = mongoose.model('Vendor', vendorSchema)

export default Vendor
