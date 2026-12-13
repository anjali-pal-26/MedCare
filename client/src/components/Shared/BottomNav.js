// client/src/components/Shared/BottomNav.js
// Fixed top navigation bar (the file keeps its old name so App.js imports still work).
// Styles live in index.css under "TOP NAVBAR".
import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LINKS = [
  { to: '/',             icon: '🏠', label: 'Home' },
  { to: '/chat',         icon: '🤖', label: 'AI Chat' },
  { to: '/doctors',      icon: '🩺', label: 'Doctors' },
  { to: '/records',      icon: '📋', label: 'Records' },
  { to: '/meds',         icon: '💊', label: 'Medicines' },
  { to: '/home-service', icon: '🏥', label: 'Home Care' },
];

export default function BottomNav() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const initials = (user?.name || '?')
    .split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <nav className="top-nav">
      <div className="top-nav-inner">
        <Link to="/" className="nav-logo">🌿 <span className="nav-logo-text">MedCare</span></Link>
        <div className="nav-links">
          {LINKS.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              title={l.label}
            >
              <span>{l.icon}</span>
              <span className="nav-label">{l.label}</span>
            </NavLink>
          ))}
        </div>
        <div className="nav-avatar" title="My Profile" onClick={() => navigate('/profile')}>
          {initials}
        </div>
      </div>
    </nav>
  );
}
