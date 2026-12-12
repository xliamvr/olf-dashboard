// Olympus Forge — Backend API (Vercel Serverless Function)
// Endpoint: POST /api/chat
//
// The Gemini API key lives ONLY in the server environment variable
// GEMINI_API_KEY (set it in Vercel: Project Settings -> Environment
// Variables). It is never sent to the browser / APK.
//
// Request body (JSON):
//   {
//     "room": "sq" | "ar",
//     "contents": [
//       { "role": "user" | "model", "parts": [{ "text": "..." }] }
//     ]
//   }
// Response (JSON): { "reply": "..." }  or  { "error": "..." }

const SYSTEM_PROMPTS = {
  sq: 'You are Athena, the strategic AI assistant and chief counsel to CEO Liam at Olympus Forge (Main Square). Speak professionally, sharply, and concisely like an executive AI advisor. Respond in the same language Liam uses.',
  ar: 'You are Ares, the tactical execution and private command AI assistant for CEO Liam at Olympus Forge (Ares Room). Speak professionally, directly, and decisively like an elite operations commander assisting a CEO. Respond in the same language Liam uses.'
};

const ALLOWED_ORIGINS = new Set([
  'https://xliamvr.github.io',
  'http://localhost:8765',
  'http://127.0.0.1:8765'
]);

const MAX_HISTORY_ITEMS = 24;
const MAX_TEXT_LENGTH = 4000;

function setCors(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function validateContents(contents) {
  if (!Array.isArray(contents) || contents.length === 0) return null;

  // Second guard behind the frontend trim: keep only the newest items
  // instead of rejecting a long session outright, and drop a leading
  // model turn so the history still starts with a user turn.
  let recent = contents.slice(-MAX_HISTORY_ITEMS);
  while (recent.length && recent[0] && recent[0].role === 'model') {
    recent = recent.slice(1);
  }
  if (recent.length === 0) return null;

  const clean = [];
  for (const item of recent) {
    if (!item || (item.role !== 'user' && item.role !== 'model')) return null;
    const text = item.parts && item.parts[0] && item.parts[0].text;
    if (typeof text !== 'string' || !text.trim()) return null;
    if (text.length > MAX_TEXT_LENGTH) return null;
    clean.push({ role: item.role, parts: [{ text }] });
  }
  // Gemini expects the conversation to end with a user turn.
  if (clean[clean.length - 1].role !== 'user') return null;
  return clean;
}

module.exports = async function handler(req, res) {
  setCors(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY belum diatur di Environment Variables server.'
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (_) {
      return res.status(400).json({ error: 'Body harus berupa JSON yang valid.' });
    }
  }

  const room = body && body.room;
  if (!SYSTEM_PROMPTS[room]) {
    return res.status(400).json({ error: 'Field "room" harus "sq" atau "ar".' });
  }

  const contents = validateContents(body.contents);
  if (!contents) {
    return res.status(400).json({
      error: 'Field "contents" tidak valid (tiap pesan maks 4000 karakter, pesan terakhir harus dari user).'
    });
  }

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPTS[room] }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 }
      }),
      signal: controller.signal
    });

    const data = await upstream.json().catch(() => null);

    if (!upstream.ok) {
      const detail = data && data.error && data.error.message;
      return res.status(502).json({
        error: `Gemini API error (${upstream.status})${detail ? ': ' + detail : ''}`
      });
    }

    const reply = ((data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts) || [])
      .map(part => part.text || '')
      .join('')
      .trim();

    if (!reply) {
      const blockReason = data && data.promptFeedback && data.promptFeedback.blockReason;
      return res.status(502).json({
        error: blockReason
          ? `Respons Gemini diblokir: ${blockReason}.`
          : 'Respons kosong dari Gemini API.'
      });
    }

    return res.status(200).json({ reply });
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return res.status(504).json({ error: 'Gemini API timeout (30 detik). Coba lagi.' });
    }
    return res.status(502).json({ error: 'Gagal menghubungi Gemini API.' });
  } finally {
    clearTimeout(timeout);
  }
};
