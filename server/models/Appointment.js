// server/models/Appointment.js
const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorName:  { type: String, required: true },
  specialty:   { type: String, required: true },
  hospital:    { type: String, required: true },
  date:        { type: String, required: true },
  slot:        { type: String, required: true },
  fee:         { type: Number, default: 0 },
  contact:     { type: String, default: '' },
  status:      { type: String, enum: ['confirmed','cancelled','completed'], default: 'confirmed' },
  notes:       { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
