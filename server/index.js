// server/index.js — run the API locally: node index.js  (http://localhost:5000)
const { app, connectDB } = require('./app');

if (!process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET is missing. Copy server/.env.example to server/.env first.');
  process.exit(1);
}

connectDB()
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('   → Is MongoDB running? On Windows run FIX_MONGODB.bat, or put a MongoDB Atlas URI in server/.env');
    process.exit(1);
  });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 MedCare server running on port ${PORT}`));
