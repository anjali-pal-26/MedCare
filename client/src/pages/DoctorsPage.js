// client/src/pages/DoctorsPage.js
import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { bookAppointment } from '../services/api';
import { useAuth } from '../context/AuthContext';

const DOCTORS = [
  { id:1, name:'Dr. Priya Sharma',  spec:'Cardiologist',     rating:4.9, dist:'1.2 km', fee:300, avail:true,  icon:'👩‍⚕️', hospital:'Rainbow Hospital', exp:'12 yrs' },
  { id:2, name:'Dr. Arun Mehta',    spec:'General Physician', rating:4.7, dist:'0.8 km', fee:200, avail:true,  icon:'👨‍⚕️', hospital:'City Clinic', exp:'8 yrs' },
  { id:3, name:'Dr. Sneha Patil',   spec:'Dermatologist',     rating:4.8, dist:'2.1 km', fee:400, avail:true,  icon:'👩‍⚕️', hospital:'SkinCare Centre', exp:'10 yrs' },
  { id:4, name:'Dr. Rajesh Gupta',  spec:'Neurologist',       rating:4.6, dist:'3.5 km', fee:500, avail:false, icon:'👨‍⚕️', hospital:'Neuro Institute', exp:'15 yrs' },
  { id:5, name:'Dr. Anjali Rao',    spec:'Paediatrician',     rating:4.9, dist:'1.8 km', fee:350, avail:true,  icon:'👩‍⚕️', hospital:'Child Care Hospital', exp:'9 yrs' },
  { id:6, name:'Dr. Suresh Iyer',   spec:'Orthopedic',        rating:4.5, dist:'2.8 km', fee:450, avail:true,  icon:'👨‍⚕️', hospital:'Bone & Joint Clinic', exp:'14 yrs' },
];
const FILTERS = ['All', 'General Physician', 'Cardiologist', 'Dermatologist', 'Neurologist', 'Paediatrician', 'Orthopedic'];
const SLOTS   = ['9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'];
const DATES   = ['Today', 'Tomorrow', 'Day after tomorrow', 'In 3 days', 'In 4 days'];

export default function DoctorsPage() {
  const { user } = useAuth(); const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [modal, setModal]   = useState(null);
  const [slot, setSlot]     = useState('');
  const [date, setDate]     = useState(DATES[0]);
  const [contact, setContact] = useState(user?.phone || user?.email || '');
  const [saving, setSaving] = useState(false);
  const filtered = DOCTORS.filter(d => filter === 'All' || d.spec === filter);

  async function handleBook() {
    if (!slot) return toast.error('Please pick a time slot');
    setSaving(true);
    try {
      await bookAppointment({ doctorName: modal.name, specialty: modal.spec, hospital: modal.hospital, date, slot, fee: modal.fee, contact });
      toast.success(`✅ Booked with ${modal.name}! Confirmation sent 📧`);
      setModal(null); setSlot(''); navigate('/');
    } catch (err) { toast.error(err.response?.data?.error || 'Booking failed'); }
    finally { setSaving(false); }
  }

  return (
    <div className="page" style={{ paddingTop: 64 }}>
      <div className="page-banner" style={{ paddingTop: 28, paddingBottom: 32 }}>
        <div className="page-banner-inner">
          <h1 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 30, fontWeight: 900, marginBottom: 6 }}>🩺 Find Doctors Near You</h1>
          <p style={{ fontFamily: 'Lora,serif', fontSize: 15, opacity: .85 }}>📍 Showing doctors near Virar, Maharashtra · {filtered.length} available</p>
        </div>
      </div>

      <div className="page-wrap" style={{ paddingTop: 28 }}>
        {/* Filters */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{ background: filter === f ? 'var(--g1)' : 'white', color: filter === f ? 'white' : 'var(--gray)', border: `1.5px solid ${filter === f ? 'var(--g1)' : 'var(--border)'}`, borderRadius: 20, padding: '7px 16px', fontFamily: 'Nunito,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: '.15s' }}>
              {f}
            </button>
          ))}
        </div>

        {/* Doctor grid */}
        <div className="grid-2">
          {filtered.map(doc => (
            <div key={doc.id} className="doc-card">
              <div className="doc-avatar">{doc.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 17, fontWeight: 800 }}>{doc.name}</div>
                    <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 13, color: 'var(--g2)', fontWeight: 700 }}>{doc.spec} · {doc.exp} exp</div>
                    <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 12, color: 'var(--gray)', fontWeight: 600, marginTop: 2 }}>{doc.hospital}</div>
                  </div>
                  <span className={`tag ${doc.avail ? 'tag-green' : 'tag-amber'}`}>{doc.avail ? 'Available' : 'Busy'}</span>
                </div>
                <div style={{ display: 'flex', gap: 16, marginTop: 10, alignItems: 'center' }}>
                  <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: 13, fontWeight: 700, color: 'var(--amber)' }}>⭐ {doc.rating}</span>
                  <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: 12, fontWeight: 600, color: 'var(--gray)' }}>📍 {doc.dist}</span>
                  <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: 15, fontWeight: 800, color: 'var(--g1)', marginLeft: 'auto' }}>₹{doc.fee}</span>
                </div>
                <button className="btn btn-green btn-sm" style={{ marginTop: 12 }} onClick={() => { setModal(doc); setSlot(''); }}>
                  Book Appointment →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {modal && (
        <div className="modal-bg" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-title">
              📅 Book — {modal.name}
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <label className="inp-label">Your Name</label>
            <input className="inp" style={{ marginBottom: 14 }} defaultValue={user?.name || ''} placeholder="Full name" />
            <label className="inp-label">Email / Mobile (for confirmation)</label>
            <input className="inp" style={{ marginBottom: 14 }} value={contact} onChange={e => setContact(e.target.value)} placeholder="email or +91 9876..." />
            <label className="inp-label">Select Date</label>
            <select className="inp" style={{ marginBottom: 16 }} value={date} onChange={e => setDate(e.target.value)}>
              {DATES.map(d => <option key={d}>{d}</option>)}
            </select>
            <label className="inp-label">Pick a Time Slot</label>
            <div className="slot-grid">
              {SLOTS.map(s => <button key={s} className={`slot${slot === s ? ' picked' : ''}`} onClick={() => setSlot(s)}>{s}</button>)}
            </div>
            <div style={{ background: 'var(--gl)', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontFamily: 'Nunito,sans-serif', fontSize: 13, fontWeight: 700, color: 'var(--g1)' }}>
              📋 Saved to MongoDB · Email/SMS notification sent
            </div>
            <button className="btn btn-green btn-full" onClick={handleBook} disabled={saving}>
              {saving ? 'Booking...' : `Confirm Appointment · ₹${modal.fee} 📲`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
