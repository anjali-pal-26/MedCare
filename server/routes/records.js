// server/routes/records.js
const express = require('express');
const auth    = require('../middleware/auth');
const Record  = require('../models/Record');
const multer  = require('multer');
const router  = express.Router();

// Store files in memory as buffer, then save base64 to MongoDB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // 4MB max (Netlify request limit is 6MB)
});

// GET /api/records
router.get('/', auth, async (req, res) => {
  try {
    const records = await Record.find({ userId: req.user._id })
      .select('-fileData') // don't return raw file data in list
      .sort({ createdAt: -1 });
    res.json({ records });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch records' });
  }
});

// GET /api/records/:id/file  — download actual file
router.get('/:id/file', auth, async (req, res) => {
  try {
    const record = await Record.findOne({ _id: req.params.id, userId: req.user._id });
    if (!record || !record.fileData) return res.status(404).json({ error: 'File not found' });

    const buffer = Buffer.from(record.fileData, 'base64');
    res.set('Content-Type', record.fileType || 'application/octet-stream');
    res.set('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(record.fileName || 'file')}`);
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ error: 'File retrieval failed' });
  }
});

// POST /api/records  — add record (with optional file upload)
router.post('/', auth, upload.single('file'), async (req, res) => {
  try {
    const { title, type, note, source, aiAnalysis } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });

    const recordData = {
      userId: req.user._id, title, type: ['lab', 'rx', 'visit', 'scan'].includes(type) ? type : 'lab',
      note: note || '', source: source || 'Added by user',
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      aiAnalysis: aiAnalysis || '',
    };

    if (req.file) {
      recordData.fileData = req.file.buffer.toString('base64');
      recordData.fileName = req.file.originalname;
      recordData.fileType = req.file.mimetype;
    }

    const record = await Record.create(recordData);
    res.status(201).json({ record: { ...record.toObject(), fileData: undefined } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Record save failed' });
  }
});

// DELETE /api/records/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const rec = await Record.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!rec) return res.status(404).json({ error: 'Record not found' });
    res.json({ message: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Delete failed' });
  }
});

module.exports = router;
