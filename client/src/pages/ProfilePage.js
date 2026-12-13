// client/src/pages/ProfilePage.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getAppointments, getRecords } from '../services/api';

export default function ProfilePage() {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [f, setF] = useState({ bloodGroup: user?.bloodGroup || '', dob: user?.dob || '', address: user?.address || '' });
  const initials = (user?.name || '?').split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const [appts,   setAppts]   = useState([]);
  const [records, setRecords] = useState([]);

  useEffect(() => {
    getAppointments().then(setAppts).catch(() => {});
    getRecords().then(setRecords).catch(() => {});
  }, []);

  async function save() {
    try { await updateProfile(f); setEditing(false); toast.success('✅ Profile updated in MongoDB'); }
    catch { toast.error('Update failed'); }
  }

  function handleLogout() { logout(); navigate('/login'); }

  const STATS = [
    { icon: '📅', label: 'Appointments', val: appts.length },
    { icon: '📋', label: 'Records',      val: records.length },
    { icon: '💊', label: 'Medicines',    val: 8 },
    { icon: '🏥', label: 'Doctors Seen', val: new Set(appts.map(a => a.doctorName)).size },
  ];

  return (
    <div className="page" style={{ paddingTop: 64 }}>
      {/* Profile banner */}
      <div className="page-banner" style={{ paddingTop: 32, paddingBottom: 40 }}>
        <div className="page-banner-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Nunito,sans-serif', fontWeight: 900, fontSize: 28, color: 'white', border: '3px solid rgba(255,255,255,.4)', flexShrink: 0 }}>
              {initials}
            </div>
            <div>
              <h1 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 30, fontWeight: 900, marginBottom: 4 }}>{user?.name}</h1>
              <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 14, opacity: .85, fontWeight: 600 }}>{user?.email}</div>
              {user?.phone && <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 13, opacity: .75, fontWeight: 600 }}>📱 {user.phone}</div>}
            </div>
          </div>
        </div>
      </div>

      <div className="page-wrap" style={{ paddingTop: 28 }}>
        {/* Stats */}
        <div className="grid-4" style={{ marginBottom: 36 }}>
          {STATS.map(s => (
            <div key={s.label} className="stat-card">
              <div className="stat-icon">{s.icon}</div>
              <div>
                <div className="stat-num">{s.val}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Health Info */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 18, fontWeight: 800, color: 'var(--g1)' }}>🩺 Health Information</h2>
              <button className="btn btn-outline btn-sm" onClick={() => editing ? save() : setEditing(true)}>
                {editing ? '💾 Save Changes' : '✏️ Edit'}
              </button>
            </div>
            {editing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { k: 'bloodGroup', label: 'Blood Group',   ph: 'e.g. B+' },
                  { k: 'dob',        label: 'Date of Birth', ph: '15 Aug 1995' },
                  { k: 'address',    label: 'Address',       ph: 'Your home address' },
                ].map(fi => (
                  <div key={fi.k}>
                    <label className="inp-label">{fi.label}</label>
                    <input className="inp" value={f[fi.k]} onChange={e => setF(p => ({ ...p, [fi.k]: e.target.value }))} placeholder={fi.ph} />
                  </div>
                ))}
                <button className="btn btn-outline btn-sm" style={{ width: 'auto' }} onClick={() => setEditing(false)}>Cancel</button>
              </div>
            ) : (
              [
                { icon: '💉', label: 'Blood Group',   value: user?.bloodGroup || 'Not set' },
                { icon: '🎂', label: 'Date of Birth', value: user?.dob        || 'Not set' },
                { icon: '🏠', label: 'Address',       value: user?.address    || 'Not set' },
                { icon: '⚠️', label: 'Allergies',     value: user?.allergies?.length ? user.allergies.join(', ') : 'None recorded' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--gray)' }}>{item.icon} {item.label}</span>
                  <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text)', maxWidth: '55%', textAlign: 'right' }}>{item.value}</span>
                </div>
              ))
            )}
          </div>

          {/* Settings + DB Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="card">
              <h2 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 18, fontWeight: 800, color: 'var(--g1)', marginBottom: 16 }}>⚙️ Settings</h2>
              {[
                { icon: '🔔', label: 'Medicine Reminders',    value: 'On' },
                { icon: '📧', label: 'Email Notifications',   value: 'On' },
                { icon: '🔒', label: 'Privacy & Security',    value: '›' },
                { icon: '📖', label: 'About MedCare',         value: 'v2.0' },
              ].map(s => (
                <div key={s.label} onClick={() => toast(`⚙️ ${s.label} settings`)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}>
                  <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: 14, fontWeight: 700 }}>{s.icon} {s.label}</span>
                  <span style={{ fontFamily: 'Nunito,sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--g2)' }}>{s.value}</span>
                </div>
              ))}
            </div>

            <div className="card" style={{ background: 'var(--gl)', border: '1px solid var(--gl2)' }}>
              <h3 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 15, fontWeight: 800, color: 'var(--g1)', marginBottom: 12 }}>🗄️ Tech Stack</h3>
              <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 13, fontWeight: 700, color: 'var(--g1)', lineHeight: 2 }}>
                ✅ Database: MongoDB<br />
                ✅ Backend: Node.js + Express<br />
                ✅ Frontend: React 18<br />
                ✅ Auth: JWT Tokens<br />
                ✅ AI: Claude API + TensorFlow.js
              </div>
            </div>

            <button onClick={handleLogout} style={{ width: '100%', background: '#fee2e2', color: '#991b1b', border: '2px solid #fca5a5', borderRadius: 12, padding: 14, fontFamily: 'Nunito,sans-serif', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
              🚪 Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
