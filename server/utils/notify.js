// server/utils/notify.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

// ── SMS via Twilio ───────────────────────────────────────────
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  try { twilioClient = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN); }
  catch { console.warn('Twilio not available'); }
}

const emailConfigured = !!process.env.EMAIL_USER && !!process.env.EMAIL_PASS
  && !process.env.EMAIL_USER.startsWith('your_') && !process.env.EMAIL_PASS.startsWith('your_');

async function sendEmail({ to, subject, html }) {
  if (!emailConfigured) return; // email optional — skip quietly until configured
  try {
    await transporter.sendMail({ from: process.env.EMAIL_FROM || process.env.EMAIL_USER, to, subject, html });
    console.log(`✉️  Email sent → ${to}`);
  } catch (e) { console.error('Email error:', e.message); }
}

async function sendSMS({ to, body }) {
  if (!twilioClient || !to) return;
  to = String(to).replace(/[\s-]/g, "");
  const phone = to.startsWith('+') ? to : `+91${to}`;
  try {
    await twilioClient.messages.create({ body, from: process.env.TWILIO_PHONE_NUMBER, to: phone });
    console.log(`📱 SMS sent → ${phone}`);
  } catch (e) { console.error('SMS error:', e.message); }
}

function appointmentHTML({ patientName, doctorName, specialty, hospital, date, slot }) {
  return `<div style="font-family:Arial;max-width:520px;margin:0 auto;">
    <div style="background:linear-gradient(135deg,#1a5235,#2d7a4f);padding:24px;text-align:center;border-radius:16px 16px 0 0;">
      <h1 style="color:white;margin:0;">🌿 MedCare — Appointment Confirmed ✅</h1>
    </div>
    <div style="background:#fafdf7;padding:24px;border-radius:0 0 16px 16px;border:1px solid #e5e7eb;">
      <p>Hi <strong>${patientName}</strong>,</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        <tr><td style="padding:8px;background:#e8f5ee;font-weight:700;border-radius:6px;">Doctor</td><td style="padding:8px;font-weight:700;">${doctorName}</td></tr>
        <tr><td style="padding:8px;color:#6b7280;font-weight:700;">Specialty</td><td style="padding:8px;">${specialty}</td></tr>
        <tr><td style="padding:8px;background:#e8f5ee;font-weight:700;border-radius:6px;">Hospital</td><td style="padding:8px;">${hospital}</td></tr>
        <tr><td style="padding:8px;color:#6b7280;font-weight:700;">Date</td><td style="padding:8px;">${date}</td></tr>
        <tr><td style="padding:8px;background:#e8f5ee;font-weight:700;border-radius:6px;">Time</td><td style="padding:8px;color:#2d7a4f;font-weight:800;">${slot}</td></tr>
      </table>
      <p style="color:#6b7280;font-size:13px;">Please carry a valid ID and previous records. Arrive 10 mins early.</p>
      <p>Stay healthy! 🌿<br><strong>Team MedCare</strong></p>
    </div>
  </div>`;
}

module.exports = { sendEmail, sendSMS, appointmentHTML };
