// server/app.js
// The Express app, shared by:
//   • server/index.js              → local development (node index.js, port 5000)
//   • netlify/functions/api.js     → live site on Netlify (serverless function)
require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express   = require('express');
const mongoose  = require('mongoose');
const cors      = require('cors');
const helmet    = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
app.set('trust proxy', 1); // Netlify / proxies send X-Forwarded-For

// On Netlify the function is reached as /.netlify/functions/api/... — map it back to /api/...
app.use((req, res, next) => {
  const prefix = '/.netlify/functions/api';
  if (req.url.startsWith(prefix)) req.url = '/api' + (req.url.slice(prefix.length) || '/');
  next();
});

// ── Middleware ───────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '6mb' }));  // chat images are resized in the browser first

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 1000, standardHeaders: true, legacyHeaders: false });
app.use('/api/', limiter);

// ── MongoDB Connection (re-used between requests) ────────────
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/medcare';
let connecting = null;
function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connecting) {
    connecting = mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      .catch(err => { connecting = null; throw err; });
  }
  return connecting;
}

// ── Routes ───────────────────────────────────────────────────
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/chat',         require('./routes/chat'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/records',      require('./routes/records'));
app.use('/api/services',     require('./routes/services'));

// ── Health check ─────────────────────────────────────────────
const health = (req, res) => res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
app.get('/health', health);
app.get('/api/health', health);

app.get('/', (req, res) => res.send('MedCare API is running. Open the app at ' + (process.env.CLIENT_URL || 'http://localhost:3000')));

// ── 404 for unknown API routes ───────────────────────────────
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// ── Global error handler ─────────────────────────────────────
app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'File too large — max 4 MB' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Upload too large — max 6 MB' });
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = { app, connectDB, MONGODB_URI };
