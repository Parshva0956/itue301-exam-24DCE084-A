const mongoose = require('mongoose')
const { Schema } = mongoose
const requiredText = { type: String, required: true, trim: true }
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']
function model(name, fields, index) {
  const schema = new Schema(fields, { timestamps: true, collection: name })
  if (index) schema.index(index)
  return mongoose.model(name, schema)
}
const Customer = model('Customer', {
  name: requiredText, email: { ...requiredText, lowercase: true, unique: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { type: String, required: true, select: false }, phone: String,
  role: { type: String, enum: ['customer','agent','admin'], default: 'customer' }
})
const Hub = model('Hub', {
  name: requiredText, city: requiredText, pincode: { ...requiredText, match: /^\d{6}$/ },
  isOperational: { type: Boolean, default: true }
})
const Parcel = model('Parcel', {
  trackingId: { ...requiredText, unique: true },
  customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  originHubId: { type: Schema.Types.ObjectId, ref: 'Hub', required: true },
  destinationCity: requiredText, weightKg: { type: Number, required: true, min: 0.1, max: 30 },
  serviceType: { type: String, enum: ['standard','express'], default: 'standard' },
  charge: { type: Number, required: true, min: 0 },
  status: { type: String, enum: [...FLOW,'cancelled'], default: 'booked' }
}, {customerId: 1, createdAt: -1})
module.exports = { Customer, Hub, Parcel, FLOW }
