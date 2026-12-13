// server/routes/services.js
const express        = require('express');
const auth           = require('../middleware/auth');
const ServiceBooking = require('../models/ServiceBooking');
const { sendEmail, sendSMS } = require('../utils/notify');
const router         = express.Router();

const PRICES = { 'Home Nurse Visit':'₹499/visit','Home ICU Setup':'₹3,500/day','Doctor Home Visit':'₹799/visit','Home Lab Test':'from ₹199','Physiotherapy at Home':'₹699/session','Mental Health Counselor':'₹899/session' };

router.post('/book', auth, async (req, res) => {
  try {
    const { serviceName, address, contact, note } = req.body;
    if (!serviceName || !address) return res.status(400).json({ error: 'Service and address required' });

    const price   = PRICES[serviceName] || 'As quoted';
    const booking = await ServiceBooking.create({ userId: req.user._id, serviceName, address, contact: contact||'', note: note||'', price });

    const html = `<div style="font-family:Arial;padding:20px;"><h2>🏠 ${serviceName} — Booked!</h2><p>Hi ${req.user.name},</p><p>Your service is confirmed.<br>Address: ${address}<br>Price: ${price}</p><p>Our provider will call you shortly. Team MedCare 🌿</p></div>`;
    const sms  = `MedCare: ${serviceName} booked!\nAddress: ${address}\nPrice: ${price}\nWe'll call soon.`;
    const isEmail = contact?.includes('@');
    const isPhone = /^\+?\d{10,15}$/.test(contact?.replace(/\s/g,'') || '');
    Promise.allSettled([
      req.user.email && sendEmail({ to: req.user.email, subject: `🏠 ${serviceName} Confirmed`, html }),
      isEmail && sendEmail({ to: contact, subject: `🏠 ${serviceName} Confirmed`, html }),
      isPhone && sendSMS({ to: contact, body: sms }),
    ]);

    res.status(201).json({ message: 'Service booked!', booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Booking failed' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const bookings = await ServiceBooking.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch bookings' });
  }
});

module.exports = router;
