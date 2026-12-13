// client/src/pages/HomeServicePage.js
import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { bookService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const SERVICES = [
  { id: 'nurse',  icon: '👩‍⚕️', name: 'Home Nurse Visit',       desc: 'Certified RN for dressing, injections, post-op care, and daily monitoring at your home.',       price: '₹499/visit',   eta: '45 min',  count: 6 },
  { id: 'icu',    icon: '🏥',   name: 'Home ICU Setup',          desc: 'Full ICU-grade equipment + trained staff for critical patients who need care at home.',           price: '₹3,500/day',   eta: '3 hrs',   count: 2 },
  { id: 'doctor', icon: '🩺',   name: 'Doctor Home Visit',       desc: 'MBBS/MD doctor visits you at home for consultation, prescription, and minor procedures.',         price: '₹799/visit',   eta: '60 min',  count: 4 },
  { id: 'lab',    icon: '🧪',   name: 'Home Lab Test',           desc: 'Blood, urine & other samples collected at your doorstep. Reports in 6–12 hours.',                price: 'from ₹199',    eta: '30 min',  count: 8 },
  { id: 'physio', icon: '🤸',   name: 'Physiotherapy at Home',   desc: 'Trained physiotherapist for post-surgery rehab, stroke recovery, and injury management.',         price: '₹699/session', eta: '2 hrs',   count: 3 },
  { id: 'mental', icon: '🧠',   name: 'Mental Health Counselor', desc: 'Licensed counselor for anxiety, depression, stress management — private sessions at home.',      price: '₹899/session', eta: '2 hrs',   count: 2 },
];

export default function HomeServicePage() {
  const { user } = useAuth();
  const [modal,   setModal]   = useState(null);
  const [addr,    setAddr]    = useState('');
  const [contact, setContact] = useState(user?.phone || '');
  const [note,    setNote]    = useState('');
  const [saving,  setSaving]  = useState(false);

  async function handleBook() {
    if (!addr.trim()) return toast.error('Please enter your address');
    setSaving(true);
    try {
      await bookService({ serviceName: modal.name, address: addr, contact, note });
      toast.success(`✅ ${modal.name} booked! Provider will call you shortly 📞`);
      setModal(null); setAddr(''); setNote('');
    } catch (err) { toast.error(err.response?.data?.error || 'Booking failed'); }
    finally { setSaving(false); }
  }

  return (
    <div className="page" style={{ paddingTop: 64 }}>
      <div className="page-banner" style={{ paddingTop: 28, paddingBottom: 32 }}>
        <div className="page-banner-inner">
          <h1 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 30, fontWeight: 900, marginBottom: 6 }}>🏠 Med At Your Service</h1>
          <p style={{ fontFamily: 'Lora,serif', fontSize: 15, opacity: .85 }}>📍 Healthcare brought to your doorstep · Virar, Maharashtra · {SERVICES.length} services available</p>
        </div>
      </div>

      <div className="page-wrap" style={{ paddingTop: 28 }}>
        <div className="grid-2">
          {SERVICES.map(s => (
            <div key={s.id} className="card" style={{ cursor: 'pointer', transition: 'all .2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,.12)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = ''; }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 14 }}>
                <div style={{ width: 60, height: 60, borderRadius: 16, background: 'var(--gl)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, flexShrink: 0 }}>{s.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 17, fontWeight: 800, marginBottom: 5 }}>{s.name}</div>
                  <div style={{ fontFamily: 'Lora,serif', fontSize: 13, color: 'var(--gray)', lineHeight: 1.6 }}>{s.desc}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14 }}>
                <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: 20, fontWeight: 900, color: 'var(--g2)' }}>{s.price}</span>
                <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: 13, color: 'var(--gray)', fontWeight: 600 }}>⏱ In {s.eta}</span>
                <span className="tag tag-green" style={{ marginLeft: 'auto' }}>{s.count} available nearby</span>
              </div>
              <button className="btn btn-green btn-full" onClick={() => setModal(s)}>Book Now →</button>
            </div>
          ))}
        </div>
      </div>

      {modal && (
        <div className="modal-bg" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-title">
              {modal.icon} Book — {modal.name}
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <label className="inp-label">Your Home Address *</label>
            <input className="inp" style={{ marginBottom: 14 }} placeholder="House no, Street, Area, City" value={addr} onChange={e => setAddr(e.target.value)} />
            <label className="inp-label">Contact (Mobile / Email)</label>
            <input className="inp" style={{ marginBottom: 14 }} placeholder="+91 9876..." value={contact} onChange={e => setContact(e.target.value)} />
            <label className="inp-label">Special Notes (optional)</label>
            <textarea className="inp" style={{ marginBottom: 16, minHeight: 80, resize: 'none' }} placeholder="e.g. Patient is diabetic, prefer morning slot..." value={note} onChange={e => setNote(e.target.value)} />
            <div style={{ background: 'var(--gl)', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontFamily: 'Nunito,sans-serif', fontSize: 13, fontWeight: 700, color: 'var(--g1)' }}>
              💰 Pay directly to the provider on arrival · {modal.price}
            </div>
            <button className="btn btn-green btn-full" onClick={handleBook} disabled={saving}>
              {saving ? 'Booking...' : 'Confirm Booking — Provider will call you 📞'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
