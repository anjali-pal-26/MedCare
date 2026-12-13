// netlify/functions/api.js
// Runs the whole Express API (server/app.js) as one Netlify Function.
// netlify.toml sends every /api/* request here.
const serverless = require('serverless-http');
const { app, connectDB } = require('../../server/app');

const handler = serverless(app, { binary: ['application/pdf', 'image/*', 'application/octet-stream'] });

exports.handler = async (event, context) => {
  // Keep the MongoDB connection open between requests
  context.callbackWaitsForEmptyEventLoop = false;

  const json = (statusCode, body) => ({ statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

  if (!process.env.JWT_SECRET) {
    return json(500, { error: 'Server not configured: add JWT_SECRET in Netlify → Site configuration → Environment variables' });
  }
  if (!process.env.MONGODB_URI) {
    return json(500, { error: 'Server not configured: add MONGODB_URI (MongoDB Atlas) in Netlify environment variables' });
  }
  try {
    await connectDB();
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    return json(503, { error: 'Database unavailable — check MONGODB_URI and Atlas Network Access (allow 0.0.0.0/0)' });
  }
  return handler(event, context);
};
