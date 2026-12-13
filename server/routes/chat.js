// server/routes/chat.js
const express   = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const auth      = require('../middleware/auth');
const router    = express.Router();

const API_KEY = (process.env.ANTHROPIC_API_KEY || '').trim();
const MODEL   = (process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5').trim();
// Treat the placeholder from .env.example as "not configured"
const aiConfigured = API_KEY.startsWith('sk-ant-') && !API_KEY.includes('your_key');
const onServerless = !!process.env.AWS_LAMBDA_FUNCTION_NAME; // true on Netlify Functions
const client = aiConfigured
  ? new Anthropic({ apiKey: API_KEY, timeout: onServerless ? 9000 : 60000, maxRetries: onServerless ? 0 : 2 })
  : null;

if (!aiConfigured) {
  console.warn('⚠️  ANTHROPIC_API_KEY not set in server/.env — AI chat will use built-in offline replies.');
}

const SYSTEM = `You are MedCare AI — a compassionate, knowledgeable health assistant for Indian users.

Your job:
1. Analyse symptoms → suggest possible conditions (NOT a diagnosis)
2. Give practical home remedies using Indian household ingredients (ginger, tulsi, haldi, jeera, etc.)
3. Suggest OTC medicines available in India
4. When given a prescription/lab report image → extract medicine names, dosages, doctor notes, test values
5. When given a skin/wound/rash image → describe what you see and suggest basic care
6. Always recommend seeing a real doctor for serious issues
7. Use emojis for readability. Keep answers under 220 words unless analysing an image.
8. For serious symptoms (chest pain spreading to arm, difficulty breathing, stroke signs) → add 🚨 EMERGENCY alert

NEVER claim to replace a doctor. Be warm and supportive.`;

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

/**
 * Claude's API requires: first message from "user", roles alternating,
 * and non-empty text. The client sends its whole chat log (which starts with
 * an assistant greeting), so clean it up here.
 */
function cleanHistory(history) {
  const out = [];
  for (const m of Array.isArray(history) ? history : []) {
    const role = m?.role === 'assistant' ? 'assistant' : 'user';
    const text = typeof m?.content === 'string' ? m.content.trim() : '';
    if (!text) continue;
    if (out.length === 0 && role === 'assistant') continue;          // must start with user
    const last = out[out.length - 1];
    if (last && last.role === role) last.content += `\n\n${text}`;   // merge same-role turns
    else out.push({ role, content: text });
  }
  // Keep the last few turns, still starting with a user message
  let recent = out.slice(-6);
  while (recent.length && recent[0].role !== 'user') recent = recent.slice(1);
  // The new user message is appended after this, so history must end with assistant
  if (recent.length && recent[recent.length - 1].role === 'user') recent.pop();
  return recent;
}

// POST /api/chat/symptom
router.post('/symptom', auth, async (req, res) => {
  const { message = '', history = [], image } = req.body || {};

  if (!client) {
    return res.status(503).json({ error: 'AI not configured', reply: null });
  }

  try {
    const userContent = [];
    if (image?.base64) {
      if (!IMAGE_TYPES.includes(image.mediaType)) {
        return res.json({ reply: '📄 I can only read images (JPG, PNG, GIF, WEBP). For PDFs, please upload a screenshot or photo of the page.' });
      }
      userContent.push({ type: 'image', source: { type: 'base64', media_type: image.mediaType, data: image.base64 } });
    }
    const text = String(message).trim() || (image ? 'Please analyse this image.' : '');
    if (!text) return res.status(400).json({ error: 'Message is empty' });
    userContent.push({ type: 'text', text });

    const messages = [...cleanHistory(history), { role: 'user', content: userContent }];

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: SYSTEM,
      messages,
    });

    const reply = (response.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n');
    res.json({ reply: reply || 'Sorry, try again.' });
  } catch (err) {
    console.error('Chat error:', err.status || '', err.message);
    res.status(502).json({ error: 'AI request failed', reply: null });
  }
});

module.exports = router;
