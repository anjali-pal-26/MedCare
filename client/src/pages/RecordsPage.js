// client/src/pages/RecordsPage.js
import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { getRecords, saveRecord, deleteRecord, openRecordFile } from '../services/api';

const TYPE_TAG = { lab: 'tag-blue', rx: 'tag-amber', visit: 'tag-green', scan: 'tag-red' };
const TYPE_LBL = { lab: 'Lab Report', rx: 'Prescription', visit: 'Visit', scan: 'Scan' };
const TYPE_ICO = { lab: '🧪', rx: '💊', visit: '🏥', scan: '🔬' };

export default function RecordsPage() {
  const [records, setRecords] = useState([]);
  const [adding,  setAdding]  = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm]       = useState({ title: '', type: 'lab', note: '' });
  const fileRef = useRef(null);
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  useEffect(() => {
    getRecords().then(setRecords).catch(() => toast.error('Could not load records — is server running?'));
  }, []);

  async function handleFile(e) {
    const file = e.target.files?.[0]; e.target.value = ''; if (!file) return;
    if (file.size > 4 * 1024 * 1024) return toast.error('File too large — max 4 MB');
    const fd = new FormData();
    fd.append('file', file); fd.append('title', file.name);
    fd.append('type', 'lab'); fd.append('source', 'Uploaded by you');
    setLoading(true);
    try {
      const rec = await saveRecord(fd);
      setRecords(r => [rec, ...r]);
      toast.success('✅ Record uploaded to MongoDB!');
    } catch (err) { toast.error(err.response?.data?.error || 'Upload failed'); }
    finally { setLoading(false); }
  }

  async function handleManual(e) {
    e.preventDefault(); if (!form.title) return toast.error('Enter a title');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      const rec = await saveRecord(fd);
      setRecords(r => [rec, ...r]);
      setForm({ title: '', type: 'lab', note: '' }); setAdding(false);
      toast.success('✅ Record saved to MongoDB!');
    } catch (err) { toast.error(err.response?.data?.error || 'Save failed'); }
    finally { setLoading(false); }
  }

  async function handleDelete(id) {
    try {
      await deleteRecord(id);
      setRecords(r => r.filter(x => x._id !== id));
      toast.success('Record deleted');
    } catch { toast.error('Delete failed'); }
  }

  const grouped = {
    lab:   records.filter(r => r.type === 'lab'),
    rx:    records.filter(r => r.type === 'rx'),
    visit: records.filter(r => r.type === 'visit'),
    scan:  records.filter(r => r.type === 'scan'),
  };

  return (
    <div className="page" style={{ paddingTop: 64 }}>
      <div className="page-banner" style={{ paddingTop: 28, paddingBottom: 32 }}>
        <div className="page-banner-inner">
          <h1 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 30, fontWeight: 900, marginBottom: 6 }}>📋 My Health Records</h1>
          <p style={{ fontFamily: 'Lora,serif', fontSize: 15, opacity: .85 }}>All records encrypted and stored securely in MongoDB · {records.length} total records</p>
        </div>
      </div>

      <div className="page-wrap" style={{ paddingTop: 28 }}>
        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 28 }}>
          <button className="btn btn-green" style={{ width: 'auto', padding: '11px 24px' }} disabled={loading} onClick={() => fileRef.current?.click()}>
            {loading ? '⏳ Uploading...' : '📎 Upload File (PDF / Image)'}
          </button>
          <button className="btn btn-outline" style={{ width: 'auto', padding: '11px 24px' }} onClick={() => setAdding(a => !a)}>
            {adding ? '✕ Cancel' : '✏️ Add Record Manually'}
          </button>
          <input ref={fileRef} type="file" accept="image/*,.pdf" style={{ display: 'none' }} onChange={handleFile} />
        </div>

        {/* Manual add form */}
        {adding && (
          <div className="card" style={{ marginBottom: 28, border: '2px solid var(--gl2)' }}>
            <h3 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 17, fontWeight: 800, color: 'var(--g1)', marginBottom: 16 }}>➕ Add New Record</h3>
            <form onSubmit={handleManual}>
              <div className="grid-3" style={{ gap: 16, marginBottom: 16 }}>
                <div>
                  <label className="inp-label">Title *</label>
                  <input className="inp" placeholder="e.g. Blood Test, Thyroid Panel..." value={form.title} onChange={set('title')} />
                </div>
                <div>
                  <label className="inp-label">Type</label>
                  <select className="inp" value={form.type} onChange={set('type')}>
                    <option value="lab">Lab Report</option>
                    <option value="rx">Prescription</option>
                    <option value="visit">Doctor Visit</option>
                    <option value="scan">Scan / X-Ray</option>
                  </select>
                </div>
                <div>
                  <label className="inp-label">Notes / Key Values</label>
                  <input className="inp" placeholder="e.g. Hb: 13.2, BP: 120/80..." value={form.note} onChange={set('note')} />
                </div>
              </div>
              <button className="btn btn-green" type="submit" style={{ width: 'auto', padding: '10px 28px' }}>
                Save to MongoDB →
              </button>
            </form>
          </div>
        )}

        {/* Records by type */}
        {['lab', 'rx', 'visit', 'scan'].map(type => grouped[type].length > 0 && (
          <div key={type} style={{ marginBottom: 36 }}>
            <h2 className="sec-heading">{TYPE_ICO[type]} {type === 'lab' ? 'Lab Reports' : type === 'rx' ? 'Prescriptions' : type === 'scan' ? 'Scans & X-Rays' : 'Visit History'}</h2>
            <p className="sec-sub">{grouped[type].length} record{grouped[type].length > 1 ? 's' : ''}</p>
            <div className="grid-2">
              {grouped[type].map(r => (
                <div key={r._id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                    <div>
                      <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 16, fontWeight: 800 }}>{r.title}</div>
                      <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 12, color: 'var(--gray)', fontWeight: 600, marginTop: 3 }}>{r.date} · {r.source}</div>
                    </div>
                    <span className={`tag ${TYPE_TAG[r.type]}`}>{TYPE_LBL[r.type]}</span>
                  </div>
                  {r.note && <div style={{ fontFamily: 'Lora,serif', fontSize: 13, color: 'var(--gray)', lineHeight: 1.6, marginBottom: 12 }}>{r.note}</div>}
                  {r.aiAnalysis && (
                    <div style={{ background: '#f0fdf4', borderRadius: 8, padding: '8px 12px', marginBottom: 12, fontFamily: 'Nunito,sans-serif', fontSize: 12, fontWeight: 700, color: '#15803d' }}>
                      🤖 AI: {r.aiAnalysis}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 8 }}>
                    {r.fileName && (
                      <button className="btn btn-green btn-sm" onClick={() => openRecordFile(r._id).catch(() => toast.error('Could not open file'))}>
                        View File ↗
                      </button>
                    )}
                    <button className="btn btn-sm" style={{ background: '#fee2e2', color: '#991b1b', border: 'none' }} onClick={() => handleDelete(r._id)}>
                      🗑 Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {records.length === 0 && !adding && (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: 20, border: '2px dashed var(--border)' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📋</div>
            <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 20, fontWeight: 800, color: 'var(--g1)', marginBottom: 8 }}>No records yet</div>
            <div style={{ fontFamily: 'Lora,serif', fontSize: 15, color: 'var(--gray)', marginBottom: 24 }}>Upload your first lab report or prescription above</div>
            <button className="btn btn-green" style={{ width: 'auto', padding: '12px 28px' }} onClick={() => fileRef.current?.click()}>
              📎 Upload First Record
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
