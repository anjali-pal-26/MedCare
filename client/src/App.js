// client/src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage       from './pages/LoginPage';
import SignupPage      from './pages/SignupPage';
import HomePage        from './pages/HomePage';
import ChatPage        from './pages/ChatPage';
import DoctorsPage     from './pages/DoctorsPage';
import RecordsPage     from './pages/RecordsPage';
import MedsPage        from './pages/MedsPage';
import HomeServicePage from './pages/HomeServicePage';
import ProfilePage     from './pages/ProfilePage';
import BottomNav       from './components/Shared/BottomNav';
import './index.css';

function Guard({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    // Full width — no max-width restriction
    <div className="shell">
      <Routes>
        <Route path="/login"       element={user ? <Navigate to="/" /> : <LoginPage />} />
        <Route path="/signup"      element={user ? <Navigate to="/" /> : <SignupPage />} />
        <Route path="/"            element={<Guard><HomePage /></Guard>} />
        <Route path="/chat"        element={<Guard><ChatPage /></Guard>} />
        <Route path="/doctors"     element={<Guard><DoctorsPage /></Guard>} />
        <Route path="/records"     element={<Guard><RecordsPage /></Guard>} />
        <Route path="/meds"        element={<Guard><MedsPage /></Guard>} />
        <Route path="/home-service"element={<Guard><HomeServicePage /></Guard>} />
        <Route path="/profile"     element={<Guard><ProfilePage /></Guard>} />
      </Routes>
      {user && <BottomNav />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              fontFamily: 'Nunito, sans-serif',
              fontWeight: 700,
              fontSize: 14,
              borderRadius: 12,
              boxShadow: '0 4px 20px rgba(0,0,0,.12)',
            },
          }}
        />
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
