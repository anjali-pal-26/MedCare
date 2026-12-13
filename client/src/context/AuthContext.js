// client/src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const API   = process.env.REACT_APP_API_URL || '/api';
const AuthCtx = createContext();
export const useAuth = () => useContext(AuthCtx);

// Attach JWT token to every axios request automatically
axios.interceptors.request.use(cfg => {
  const token = localStorage.getItem('mc_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount — restore user from saved token
  useEffect(() => {
    const token = localStorage.getItem('mc_token');
    if (token) {
      axios.get(`${API}/auth/me`)
        .then(r => setUser(r.data.user))
        .catch(err => {
          // Only forget the token if the server rejected it (not if the server is just down)
          if (err.response?.status === 401) localStorage.removeItem('mc_token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function register(name, email, password, phone) {
    const { data } = await axios.post(`${API}/auth/register`, { name, email, password, phone });
    localStorage.setItem('mc_token', data.token);
    setUser(data.user);
    return data;
  }

  async function login(email, password) {
    const { data } = await axios.post(`${API}/auth/login`, { email, password });
    localStorage.setItem('mc_token', data.token);
    setUser(data.user);
    return data;
  }

  async function updateProfile(profileData) {
    const { data } = await axios.put(`${API}/auth/profile`, profileData);
    setUser(data.user);
    return data;
  }

  function logout() {
    localStorage.removeItem('mc_token');
    setUser(null);
  }

  return (
    <AuthCtx.Provider value={{ user, loading, register, login, logout, updateProfile }}>
      {!loading && children}
    </AuthCtx.Provider>
  );
}
