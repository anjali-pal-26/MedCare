// server/models/ServiceBooking.js
const mongoose = require('mongoose');

const serviceBookingSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  serviceName: { type: String, required: true },
  address:     { type: String, required: true },
  contact:     { type: String, default: '' },
  note:        { type: String, default: '' },
  price:       { type: String, default: '' },
  status:      { type: String, enum: ['pending','confirmed','completed','cancelled'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('ServiceBooking', serviceBookingSchema);
