// client/src/pages/HomePage.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getAppointments } from '../services/api';

export default function HomePage() {
  const { user }   = useAuth();
  const navigate   = useNavigate();
  const [appts, setAppts] = useState([]);
  const firstName  = (user?.name || 'Friend').split(' ')[0];
  const hour       = new Date().getHours();
  const greet      = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  useEffect(() => {
    getAppointments().then(setAppts).catch(() => {});
  }, []);

  const FEATURES = [
    { icon: '🤖', title: 'AI Symptom Checker', desc: 'Describe your symptoms and get instant analysis with home remedies', path: '/chat', color: '#e8f5ee', border: '#bbf7d0' },
    { icon: '🩺', title: 'Book a Doctor', desc: 'Find and book appointments with doctors near you instantly', path: '/doctors', color: '#eff6ff', border: '#bfdbfe' },
    { icon: '📋', title: 'Health Records', desc: 'Store all your lab reports, prescriptions and visit history', path: '/records', color: '#fef3c7', border: '#fde68a' },
    { icon: '💊', title: 'Medicine Prices', desc: 'Compare medicine prices across pharmacies near you', path: '/meds', color: '#fce7f3', border: '#fbcfe8' },
    { icon: '🏠', title: 'Home Care', desc: 'Book nurses, doctors and ICU setup at your doorstep', path: '/home-service', color: '#f3e8ff', border: '#d8b4fe' },
    { icon: '📊', title: 'My Profile', desc: 'View your health info, appointments and account settings', path: '/profile', color: '#e8f5ee', border: '#bbf7d0' },
  ];

  return (
    <div className="page" style={{ paddingTop: 64 }}>
      {/* Hero banner */}
      <div className="page-banner">
        <div className="page-banner-inner">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
            <div>
              <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 14, opacity: .8, fontWeight: 600, marginBottom: 6 }}>
                {greet}, welcome back 👋
              </div>
              <h1 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 38, fontWeight: 900, lineHeight: 1.2, marginBottom: 10 }}>
                Hello, <span style={{ textDecoration: 'underline', textDecorationColor: 'rgba(255,255,255,.4)', textUnderlineOffset: 6 }}>{firstName}!</span>
              </h1>
              <p style={{ fontFamily: 'Lora,serif', fontSize: 16, opacity: .85, maxWidth: 480, lineHeight: 1.7 }}>
                Your personal health companion — AI-powered symptom analysis, doctor bookings, and health records all in one place.
              </p>
              <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap' }}>
                <button className="btn btn-lg" style={{ background: 'white', color: 'var(--g1)', fontFamily: 'Nunito,sans-serif' }} onClick={() => navigate('/chat')}>
                  🤖 Check Symptoms
                </button>
                <button className="btn btn-lg" style={{ background: 'rgba(255,255,255,.2)', color: 'white', border: '2px solid rgba(255,255,255,.4)', fontFamily: 'Nunito,sans-serif' }} onClick={() => navigate('/doctors')}>
                  🩺 Book Doctor
                </button>
              </div>
            </div>

            {/* Stats panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 200 }}>
              {[
                { icon: '📅', label: 'Appointments', val: appts.length },
                { icon: '🏥', label: 'Doctors Available', val: 23 },
                { icon: '💊', label: 'Medicine Listings', val: 8 },
              ].map(s => (
                <div key={s.label} style={{ background: 'rgba(255,255,255,.15)', borderRadius: 12, padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12, backdropFilter: 'blur(8px)' }}>
                  <span style={{ fontSize: 24 }}>{s.icon}</span>
                  <div>
                    <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 22, fontWeight: 900 }}>{s.val}</div>
                    <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 12, opacity: .8, fontWeight: 600 }}>{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="page-wrap" style={{ paddingTop: 40 }}>

        {/* Medicine reminder */}
        <div onClick={() => toast('⏰ Snoozed for 30 min')} style={{ background: '#fffbeb', border: '2px solid #fde68a', borderRadius: 14, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer', marginBottom: 36, boxShadow: '2px 2px 8px rgba(0,0,0,.06)' }}>
          <span style={{ fontSize: 28 }}>💊</span>
          <div>
            <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 15, fontWeight: 800, color: '#92400e' }}>Medicine Reminder — 2:00 PM today</div>
            <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 13, fontWeight: 600, color: '#b45309' }}>Metformin 500mg · Click to snooze</div>
          </div>
          <div style={{ marginLeft: 'auto', fontFamily: 'Nunito,sans-serif', fontSize: 12, fontWeight: 700, color: '#b45309', background: '#fef3c7', padding: '4px 12px', borderRadius: 20 }}>Snooze</div>
        </div>

        {/* Features grid */}
        <div style={{ marginBottom: 12 }}>
          <h2 className="sec-heading">What can MedCare do for you?</h2>
          <p className="sec-sub">Everything you need for your health — built with ❤️ by a student</p>
        </div>

        <div className="grid-3" style={{ marginBottom: 48 }}>
          {FEATURES.map(f => (
            <div
              key={f.path}
              onClick={() => navigate(f.path)}
              style={{ background: f.color, borderRadius: 16, border: `2px solid ${f.border}`, padding: '24px', cursor: 'pointer', transition: 'all .2s', position: 'relative', overflow: 'hidden' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,.1)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div style={{ fontSize: 36, marginBottom: 12 }}>{f.icon}</div>
              <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 17, fontWeight: 800, color: 'var(--g1)', marginBottom: 6 }}>{f.title}</div>
              <div style={{ fontFamily: 'Lora,serif', fontSize: 13, color: 'var(--gray)', lineHeight: 1.6 }}>{f.desc}</div>
              <div style={{ marginTop: 16, fontFamily: 'Nunito,sans-serif', fontSize: 13, fontWeight: 700, color: 'var(--g2)' }}>
                Open →
              </div>
            </div>
          ))}
        </div>

        {/* Upcoming appointment */}
        <div style={{ marginBottom: 12 }}>
          <h2 className="sec-heading">📅 Upcoming Appointment</h2>
        </div>

        {appts[0] ? (
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 40 }}>
            <div style={{ fontSize: 48 }}>👨‍⚕️</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 18, fontWeight: 800 }}>{appts[0].doctorName}</div>
              <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 14, color: 'var(--g2)', fontWeight: 700 }}>{appts[0].specialty}</div>
              <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 13, color: 'var(--gray)', fontWeight: 600, marginTop: 4 }}>
                🕐 {appts[0].slot} · 📅 {appts[0].date} · 🏥 {appts[0].hospital}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-outline btn-sm" onClick={() => navigate('/doctors')}>Reschedule</button>
              <button className="btn btn-green btn-sm" onClick={() => navigate('/records')}>View Records</button>
            </div>
          </div>
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '40px 20px', marginBottom: 40 }}>
            <div style={{ fontSize: 52, marginBottom: 12 }}>🩺</div>
            <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 18, fontWeight: 800, color: 'var(--g1)', marginBottom: 6 }}>
              No appointments booked yet
            </div>
            <div style={{ fontFamily: 'Lora,serif', fontSize: 14, color: 'var(--gray)', marginBottom: 20 }}>
              Find a doctor near you and book your first appointment
            </div>
            <button className="btn btn-green" style={{ width: 'auto', padding: '12px 32px' }} onClick={() => navigate('/doctors')}>
              🩺 Find Doctors Near Me
            </button>
          </div>
        )}

        {/* Footer */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 24, textAlign: 'center' }}>
          <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 13, color: 'var(--gray)', fontWeight: 600 }}>
            🌿 MedCare · Built with React, Node.js, MongoDB & TensorFlow.js
          </div>
          <div style={{ fontFamily: 'Lora,serif', fontStyle: 'italic', fontSize: 12, color: '#9ca3af', marginTop: 4 }}>
            A student project — for educational purposes only
          </div>
        </div>
      </div>
    </div>
  );
}
