// client/src/pages/LoginPage.js
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [f, setF]         = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }));

  async function handle(e) {
    e.preventDefault();
    if (!f.email || !f.password) return toast.error('Please fill both fields');
    setLoading(true);
    try {
      await login(f.email, f.password);
      toast.success('Welcome back! 👋');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed — check your details');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      {/* Left — branding */}
      <div className="auth-left">
        <div style={{ fontSize: 64, marginBottom: 20 }}>🌿</div>
        <h1 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 42, fontWeight: 900, marginBottom: 12 }}>MedCare</h1>
        <p style={{ fontFamily: 'Lora,serif', fontSize: 18, opacity: .85, maxWidth: 360, textAlign: 'center', lineHeight: 1.7 }}>
          Your personal health companion — AI-powered, doctor-connected, always with you.
        </p>
        <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {['🤖 AI Symptom Checker with TensorFlow', '🩺 Book doctors near you instantly', '📋 Store all your health records safely', '💊 Compare medicine prices nearby'].map(f => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Nunito,sans-serif', fontSize: 15, fontWeight: 700, opacity: .9 }}>
              <span style={{ fontSize: 18 }}>✓</span> {f}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 48, fontFamily: 'Lora,serif', fontStyle: 'italic', opacity: .6, fontSize: 13 }}>
          A student project — built with ❤️
        </div>
      </div>

      {/* Right — login form */}
      <div className="auth-right">
        <div style={{ width: '100%', maxWidth: 380 }}>
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 28, fontWeight: 900, color: 'var(--g1)', marginBottom: 6 }}>
              Sign in to MedCare
            </h2>
            <p style={{ fontFamily: 'Lora,serif', fontSize: 14, color: 'var(--gray)' }}>
              Don't have an account? <Link to="/signup" style={{ color: 'var(--g2)', fontWeight: 700, fontFamily: 'Nunito,sans-serif' }}>Sign up free →</Link>
            </p>
          </div>

          <form onSubmit={handle}>
            <div style={{ marginBottom: 18 }}>
              <label className="inp-label">Email address</label>
              <input className="inp" type="email" placeholder="you@email.com" value={f.email} onChange={set('email')} />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label className="inp-label">Password</label>
              <input className="inp" type="password" placeholder="••••••••" value={f.password} onChange={set('password')} />
            </div>
            <button className="btn btn-green btn-full" style={{ fontSize: 15, padding: '14px' }} type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>

          <div style={{ marginTop: 24, padding: '14px 16px', background: 'var(--gl)', borderRadius: 10, fontFamily: 'Nunito,sans-serif', fontSize: 12, fontWeight: 700, color: 'var(--g1)' }}>
            🔒 Your data is encrypted and stored securely in MongoDB
          </div>
        </div>
      </div>
    </div>
  );
}
