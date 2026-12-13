// client/src/services/api.js
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || '/api';

// ── Chat ─────────────────────────────────────────────────────
export const sendSymptomMessage = (message, history, image) =>
  axios.post(`${API}/chat/symptom`, { message, history, image }).then(r => r.data.reply);

// ── Appointments ─────────────────────────────────────────────
export const bookAppointment    = (data) => axios.post(`${API}/appointments/book`, data).then(r => r.data);
export const getAppointments    = ()     => axios.get(`${API}/appointments`).then(r => r.data.appointments);
export const cancelAppointment  = (id)   => axios.delete(`${API}/appointments/${id}`).then(r => r.data);

// ── Records ──────────────────────────────────────────────────
export const getRecords = () => axios.get(`${API}/records`).then(r => r.data.records);

export const saveRecord = (formData) =>
  axios.post(`${API}/records`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data.record);

export const saveRecordJSON = (data) =>
  axios.post(`${API}/records`, data).then(r => r.data.record);

export const deleteRecord = (id) => axios.delete(`${API}/records/${id}`).then(r => r.data);

// Files need the login token, so fetch as a blob and open it in a new tab
// (a plain <a href> link would not send the Authorization header → 401).
export async function openRecordFile(id) {
  const win = window.open('', '_blank'); // open now so popup blockers allow it
  try {
    const res = await axios.get(`${API}/records/${id}/file`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    if (win) win.location.href = url; else window.open(url, '_blank');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (err) {
    if (win) win.close();
    throw err;
  }
}

// ── Home Services ─────────────────────────────────────────────
export const bookService  = (data) => axios.post(`${API}/services/book`, data).then(r => r.data);
export const getBookings  = ()     => axios.get(`${API}/services`).then(r => r.data.bookings);
