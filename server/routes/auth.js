// server/routes/auth.js
const express = require('express');
const jwt     = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User    = require('../models/User');
const auth    = require('../middleware/auth');
const router  = express.Router();

function makeToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

// Safe user object for the client (never send the password hash)
function publicUser(u) {
  const o = u.toObject ? u.toObject() : { ...u };
  delete o.password;
  o.id = o._id;
  return o;
}

// POST /api/auth/register
router.post('/register', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be 6+ characters'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

  try {
    const { name, password, phone } = req.body;
    const email  = String(req.body.email).toLowerCase().trim();
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: 'Email already registered — please log in' });

    const user  = await User.create({ name, email, password, phone: phone || '' });
    const token = makeToken(user._id);

    res.status(201).json({
      token,
      user: publicUser(user),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Invalid email or password format' });

  try {
    const { password } = req.body;
    const email = String(req.body.email).toLowerCase().trim();
    const user  = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'No account with that email' });

    const match = await user.comparePassword(password);
    if (!match) return res.status(401).json({ error: 'Wrong password' });

    const token = makeToken(user._id);
    res.json({
      token,
      user: publicUser(user),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// GET /api/auth/me  — get current user profile
router.get('/me', auth, async (req, res) => {
  res.json({ user: req.user });
});

// PUT /api/auth/profile  — update profile
router.put('/profile', auth, async (req, res) => {
  try {
    // Only update fields that were actually sent
    const update = {};
    for (const k of ['name', 'phone', 'bloodGroup', 'dob', 'address', 'allergies']) {
      if (req.body[k] !== undefined) update[k] = req.body[k];
    }
    if (typeof update.allergies === 'string') {
      update.allergies = update.allergies.split(',').map(a => a.trim()).filter(Boolean);
    }
    if (update.name !== undefined && !String(update.name).trim()) {
      return res.status(400).json({ error: 'Name cannot be empty' });
    }
    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true, runValidators: true });
    res.json({ user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Profile update failed' });
  }
});

module.exports = router;
