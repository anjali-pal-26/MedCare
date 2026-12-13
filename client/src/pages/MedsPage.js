// client/src/pages/MedsPage.js
import React, { useState } from 'react';
import toast from 'react-hot-toast';

const ALL_MEDS = [
  { name: 'Metformin 500mg',   generic: 'Generic · 10 tablets/strip',  stock: true,  prices: [{ store: 'MedPlus',   price: 28, dist: '0.4 km', best: true }, { store: 'Apollo',    price: 34, dist: '1.1 km' }, { store: 'NetMeds',   price: 41, dist: 'Online', worst: true }] },
  { name: 'Paracetamol 500mg', generic: 'Analgesic · 15 tablets',       stock: true,  prices: [{ store: 'MedPlus',   price: 12, dist: '0.4 km', best: true }, { store: 'Apollo',    price: 15, dist: '1.1 km' }, { store: 'Pharmeasy', price: 18, dist: 'Online', worst: true }] },
  { name: 'Cetirizine 10mg',   generic: 'Antihistamine · 10 tablets',   stock: true,  prices: [{ store: '1mg',       price: 22, dist: 'Online', best: true }, { store: 'MedPlus',   price: 26, dist: '0.4 km' }, { store: 'Apollo',    price: 30, dist: '1.1 km', worst: true }] },
  { name: 'Atenolol 25mg',     generic: 'Beta Blocker · 14 tablets',    stock: true,  prices: [{ store: 'Apollo',    price: 45, dist: '1.1 km', best: true }, { store: 'MedPlus',   price: 52, dist: '0.4 km' }, { store: '1mg',       price: 58, dist: 'Online', worst: true }] },
  { name: 'Omeprazole 20mg',   generic: 'Antacid (PPI) · 10 tablets',   stock: true,  prices: [{ store: 'MedPlus',   price: 38, dist: '0.4 km', best: true }, { store: '1mg',       price: 44, dist: 'Online' }, { store: 'Apollo',    price: 52, dist: '1.1 km', worst: true }] },
  { name: 'Aspirin 75mg',      generic: 'Antiplatelet · 30 tablets',    stock: false, prices: [{ store: 'NetMeds',   price: 18, dist: 'Online', best: true }, { store: 'MedPlus',   price: 22, dist: '0.4 km' }, { store: 'Apollo',    price: 27, dist: '1.1 km', worst: true }] },
  { name: 'Amoxicillin 500mg', generic: 'Antibiotic · 10 capsules',     stock: true,  prices: [{ store: 'Apollo',    price: 85, dist: '1.1 km', best: true }, { store: 'MedPlus',   price: 92, dist: '0.4 km' }, { store: 'NetMeds',   price: 105, dist: 'Online', worst: true }] },
  { name: 'Montelukast 10mg',  generic: 'Anti-asthma · 10 tablets',     stock: true,  prices: [{ store: 'Pharmeasy', price: 65, dist: 'Online', best: true }, { store: 'Apollo',    price: 72, dist: '1.1 km' }, { store: 'MedPlus',   price: 80, dist: '0.4 km', worst: true }] },
];

export default function MedsPage() {
  const [search, setSearch] = useState('');
  const meds = search.trim() ? ALL_MEDS.filter(m => m.name.toLowerCase().includes(search.toLowerCase())) : ALL_MEDS;

  return (
    <div className="page" style={{ paddingTop: 64 }}>
      <div className="page-banner" style={{ paddingTop: 28, paddingBottom: 32 }}>
        <div className="page-banner-inner">
          <h1 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 30, fontWeight: 900, marginBottom: 6 }}>💊 Medicine Price Comparison</h1>
          <p style={{ fontFamily: 'Lora,serif', fontSize: 15, opacity: .85 }}>📍 Compare prices across MedPlus, Apollo, NetMeds, 1mg · Near Virar, Maharashtra</p>
        </div>
      </div>

      <div className="page-wrap" style={{ paddingTop: 28 }}>
        {/* Search */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 28, maxWidth: 600 }}>
          <input className="inp" style={{ flex: 1 }} placeholder="🔍 Search medicine name..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button className="btn btn-outline" style={{ width: 'auto', padding: '10px 20px' }} onClick={() => setSearch('')}>Clear</button>}
        </div>

        {/* Tip banner */}
        <div style={{ background: '#fffbeb', border: '2px solid #fde68a', borderRadius: 14, padding: '14px 20px', marginBottom: 28, fontFamily: 'Nunito,sans-serif', fontSize: 14, fontWeight: 700, color: '#92400e', display: 'flex', alignItems: 'center', gap: 10 }}>
          💡 <span>Generic medicines are <strong>60–80% cheaper</strong> than branded versions with the same active ingredients. Always ask your doctor!</span>
        </div>

        {meds.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px', fontFamily: 'Nunito,sans-serif', color: 'var(--gray)', fontWeight: 700 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
            No medicines found for "{search}"
          </div>
        )}

        {/* Medicine cards */}
        <div className="grid-2">
          {meds.map(med => {
            const best = med.prices.find(p => p.best);
            return (
              <div key={med.name} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {/* Card header */}
                <div style={{ padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 17, fontWeight: 800, marginBottom: 3 }}>{med.name}</div>
                    <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 12, color: 'var(--gray)', fontWeight: 600 }}>{med.generic}</div>
                  </div>
                  <span className={`tag ${med.stock ? 'tag-green' : 'tag-amber'}`}>
                    {med.stock ? '✓ In Stock' : 'Low Stock'}
                  </span>
                </div>

                {/* Price comparison */}
                <div className="price-row" style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
                  {med.prices.map(p => (
                    <div key={p.store} className="price-cell">
                      <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 12, fontWeight: 700, color: 'var(--gray)', marginBottom: 6 }}>{p.store}</div>
                      <div className={p.best ? 'price-best' : p.worst ? 'price-worst' : 'price-mid'}>₹{p.price}</div>
                      <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 11, color: 'var(--gray)', fontWeight: 600, marginTop: 3 }}>{p.dist}</div>
                      {p.best && <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 10, fontWeight: 700, color: '#15803d', marginTop: 3 }}>🏆 Cheapest</div>}
                    </div>
                  ))}
                </div>

                {/* Order button */}
                <div style={{ padding: '14px 20px' }}>
                  <button className="btn btn-green btn-full btn-sm" style={{ fontSize: 13, padding: '10px' }}
                    onClick={() => toast(`🛒 Added to cart — ${best?.store} at ₹${best?.price}`)}>
                    Order from {best?.store} · ₹{best?.price} — Save vs others!
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
