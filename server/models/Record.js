// server/models/Record.js
const mongoose = require('mongoose');

const recordSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:    { type: String, required: true },
  type:     { type: String, enum: ['lab', 'rx', 'visit', 'scan'], default: 'lab' },
  date:     { type: String, default: '' },
  source:   { type: String, default: '' },
  note:     { type: String, default: '' },
  fileData: { type: String, default: '' },   // base64 string for small files
  fileName: { type: String, default: '' },
  fileType: { type: String, default: '' },
  aiAnalysis: { type: String, default: '' }, // TF/Claude image analysis result
}, { timestamps: true });

module.exports = mongoose.model('Record', recordSchema);
