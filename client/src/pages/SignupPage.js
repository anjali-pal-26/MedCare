// client/src/pages/SignupPage.js
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const { register } = useAuth();
  const [f, setF]    = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }));

  async function handle(e) {
    e.preventDefault();
    if (!f.name || !f.email || !f.password) return toast.error('Please fill all required fields');
    if (f.password !== f.confirm) return toast.error('Passwords do not match');
    if (f.password.length < 6) return toast.error('Password must be 6+ characters');
    setLoading(true);
    try {
      await register(f.name, f.email, f.password, f.phone);
      toast.success('Welcome to MedCare! 🌿');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Signup failed');
    } finally { setLoading(false); }
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div style={{ fontSize: 56, marginBottom: 16 }}>🌿</div>
        <h1 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 36, fontWeight: 900, marginBottom: 10 }}>Join MedCare</h1>
        <p style={{ fontFamily: 'Lora,serif', fontSize: 16, opacity: .85, maxWidth: 340, textAlign: 'center', lineHeight: 1.7 }}>
          Create your free account and start managing your health smarter — all in one place.
        </p>
        <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {['🔒 Your data stays private and encrypted', '🤖 AI-powered health assistant', '📋 Secure health record storage', '💊 Medicine price comparison'].map(f => (
            <div key={f} style={{ fontFamily: 'Nunito,sans-serif', fontSize: 14, fontWeight: 700, opacity: .9 }}>✓ {f}</div>
          ))}
        </div>
      </div>
      <div className="auth-right">
        <div style={{ width: '100%', maxWidth: 380 }}>
          <h2 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 26, fontWeight: 900, color: 'var(--g1)', marginBottom: 6 }}>Create Account</h2>
          <p style={{ fontFamily: 'Lora,serif', fontSize: 14, color: 'var(--gray)', marginBottom: 24 }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--g2)', fontWeight: 700, fontFamily: 'Nunito,sans-serif' }}>Sign in →</Link>
          </p>
          <form onSubmit={handle}>
            {[
              { k: 'name',     label: 'Full Name *',        type: 'text',     ph: 'Anjali Pal' },
              { k: 'email',    label: 'Email Address *',     type: 'email',    ph: 'you@email.com' },
              { k: 'phone',    label: 'Mobile Number',       type: 'tel',      ph: '+91 9876543210' },
              { k: 'password', label: 'Password *',          type: 'password', ph: 'Min 6 characters' },
              { k: 'confirm',  label: 'Confirm Password *',  type: 'password', ph: 'Repeat your password' },
            ].map(fl => (
              <div key={fl.k} style={{ marginBottom: 16 }}>
                <label className="inp-label">{fl.label}</label>
                <input className="inp" type={fl.type} placeholder={fl.ph} value={f[fl.k]} onChange={set(fl.k)} />
              </div>
            ))}
            <button className="btn btn-green btn-full" style={{ fontSize: 15, padding: '14px', marginTop: 6 }} type="submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
