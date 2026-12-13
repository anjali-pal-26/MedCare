// server/routes/appointments.js
const express     = require('express');
const auth        = require('../middleware/auth');
const Appointment = require('../models/Appointment');
const { sendEmail, sendSMS, appointmentHTML } = require('../utils/notify');
const router      = express.Router();

// POST /api/appointments/book
router.post('/book', auth, async (req, res) => {
  try {
    const { doctorName, specialty, hospital, date, slot, fee, contact, notes } = req.body;
    if (!doctorName || !specialty || !hospital || !date || !slot) return res.status(400).json({ error: 'Missing required fields' });

    const appt = await Appointment.create({
      userId: req.user._id, doctorName, specialty, hospital, date, slot,
      fee: fee || 0, contact: contact || '', notes: notes || '',
    });

    // Send notifications (non-blocking)
    const patientName = req.user.name;
    const emailHtml   = appointmentHTML({ patientName, doctorName, specialty, hospital, date, slot });
    const smsText     = `MedCare: Appt confirmed!\nDr: ${doctorName}\n${date} at ${slot}\n${hospital}`;

    const isEmail = contact?.includes('@');
    const isPhone = /^\+?\d{10,15}$/.test(contact?.replace(/\s/g,'') || '');

    Promise.allSettled([
      isEmail && sendEmail({ to: contact, subject: `✅ Appointment — ${doctorName}`, html: emailHtml }),
      req.user.email && sendEmail({ to: req.user.email, subject: `✅ Appointment — ${doctorName}`, html: emailHtml }),
      isPhone && sendSMS({ to: contact, body: smsText }),
    ]);

    res.status(201).json({ message: 'Appointment booked!', appointment: appt });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Booking failed' });
  }
});

// GET /api/appointments  — list my appointments
router.get('/', auth, async (req, res) => {
  try {
    const appts = await Appointment.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ appointments: appts });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch appointments' });
  }
});

// DELETE /api/appointments/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const appt = await Appointment.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!appt) return res.status(404).json({ error: 'Appointment not found' });
    res.json({ message: 'Appointment cancelled' });
  } catch (err) {
    res.status(500).json({ error: 'Cancel failed' });
  }
});

module.exports = router;
