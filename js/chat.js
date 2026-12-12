// Olympus Forge — chat (Main Square / Athena & Ares Room) via Gemini API.
// Message rendering helpers (msg/own/av) and toast() live in js/navigation.js.
//
// Preferred mode: POST to the Olympus Forge backend (api/chat.js on Vercel),
// which keeps the Gemini API key in server Environment Variables.
// CHAT_API_URL points to the deployed Vercel backend. If it is emptied,
// chat falls back to calling Gemini directly with a key asked once from
// the user and kept only in localStorage.
const CHAT_API_URL = (window.OLF_CONFIG && window.OLF_CONFIG.chatApiUrl) || 'https://olf-dashboard-kappa.vercel.app/api/chat';
const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const GEMINI_KEY_STORAGE = 'OLF_GEMINI_API_KEY';

const CHAT_ROOMS = {
  sq: {
    agentKey: 'athena',
    agentName: 'Athena',
    logSelector: '#sq-log',
    systemPrompt: 'You are Athena, the strategic AI assistant and chief counsel to CEO Liam at Olympus Forge (Main Square). Speak professionally, sharply, and concisely like an executive AI advisor. Respond in the same language Liam uses.'
  },
  ar: {
    agentKey: 'ares',
    agentName: 'Ares',
    logSelector: '#ar-log',
    systemPrompt: 'You are Ares, the tactical execution and private command AI assistant for CEO Liam at Olympus Forge (Ares Room). Speak professionally, directly, and decisively like an elite operations commander assisting a CEO. Respond in the same language Liam uses.'
  }
};

// Gemini conversation history per room: [{role:'user'|'model', parts:[{text}]}]
const chatHistory = { sq: [], ar: [] };
const chatSending = { sq: false, ar: false };

// Backend accepts at most 24 history items. Trim to the newest ones so a
// long session never starts failing, and drop a leading model turn so the
// trimmed history still starts with a user turn as Gemini expects.
const MAX_HISTORY_ITEMS = 24;
function trimChatHistory(room) {
  const history = chatHistory[room];
  while (history.length > MAX_HISTORY_ITEMS) history.shift();
  while (history.length && history[0].role === 'model') history.shift();
}

function getGeminiApiKey() {
  const runtimeKey = window.OLF_CONFIG && window.OLF_CONFIG.geminiApiKey;
  if (runtimeKey) return runtimeKey;

  let key = '';
  try {
    key = window.localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  } catch (_) {}

  if (!key) {
    key = (window.prompt(
      'Masukkan Gemini API Key untuk OLF Dashboard.\n' +
      'Key hanya disimpan di browser ini (localStorage), tidak ditulis di kode dan tidak dikirim ke GitHub.'
    ) || '').trim();
    if (key) {
      try {
        window.localStorage.setItem(GEMINI_KEY_STORAGE, key);
      } catch (_) {}
    }
  }
  return key;
}

function clearStoredGeminiApiKey() {
  try {
    window.localStorage.removeItem(GEMINI_KEY_STORAGE);
  } catch (_) {}
}


async function fetchBackendReply(room) {
  const response = await fetch(CHAT_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ room, contents: chatHistory[room] })
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error((data && data.error) || `Backend API error (HTTP ${response.status}).`);
  }
  if (!data || !data.reply) {
    throw new Error('Respons kosong dari backend API.');
  }
  return data.reply;
}

function fetchChatReply(room) {
  return CHAT_API_URL ? fetchBackendReply(room) : fetchGeminiReply(room);
}

async function fetchGeminiReply(room) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('Gemini API Key belum dimasukkan. Kirim pesan lagi untuk memasukkan key.');
  }

  const response = await fetch(GEMINI_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: CHAT_ROOMS[room].systemPrompt }]
      },
      contents: chatHistory[room],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024
      }
    })
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error ${response.status}`;
    try {
      const errData = await response.json();
      if (errData?.error?.message) {
        errorMsg = errData.error.message;
      }
    } catch (_) {}

    if (response.status === 400 || response.status === 401 || response.status === 403) {
      clearStoredGeminiApiKey();
      throw new Error(`Gemini API Key ditolak (${response.status}). Key tersimpan di browser ini sudah dihapus; kirim pesan lagi untuk memasukkan key yang benar. Detail: ${errorMsg}`);
    }
    throw new Error(`Gemini API Error: ${errorMsg}`);
  }

  const data = await response.json();
  const replyText = (data?.candidates?.[0]?.content?.parts || [])
    .map(part => part.text || '')
    .join('')
    .trim();

  if (!replyText) {
    const blockReason = data?.promptFeedback?.blockReason;
    throw new Error(blockReason
      ? `Respons Gemini diblokir: ${blockReason}.`
      : 'Respons kosong dari Gemini API.');
  }

  return replyText;
}

function scrollChatToBottom(logEl) {
  const scroller = logEl.closest('.sc');
  if (scroller) scroller.scrollTop = scroller.scrollHeight;
}

async function send(w) {
  const room = CHAT_ROOMS[w];
  if (!room || chatSending[w]) return;

  const input = q('#' + w + '-in');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';

  const log = q(room.logSelector);
  log.insertAdjacentHTML('beforeend', own(text, '🕐 Mengirim'));
  const receipt = log.lastElementChild.querySelector('.rc');
  setTimeout(() => { receipt.textContent = '✓ Terkirim'; }, 500);
  setTimeout(() => { receipt.textContent = '✓✓ Diterima agen'; }, 900);
  scrollChatToBottom(log);

  // Typing indicator while waiting for the reply.
  const typingId = 'ty-' + w + '-' + Date.now();
  log.insertAdjacentHTML('beforeend',
    `<div class="ty" id="${typingId}">${av(room.agentKey, 28)}<div class="d3"><i></i><i></i><i></i></div><span>${room.agentName} sedang menulis…</span></div>`);
  scrollChatToBottom(log);
  const removeTyping = () => {
    const el = document.getElementById(typingId);
    if (el) el.remove();
  };
  const markRead = () => {
    receipt.textContent = '✓✓ Dibaca ' + room.agentName + ' • ' + new Date().toTimeString().slice(0, 5);
    receipt.className = 'rc rd';
  };

  // Action commands keep the Safe Action Flow instead of going to Gemini.
  const action = /play|kill|approve|pause/i.test(text);
  if (action) {
    const flow = /kill/i.test(text) ? 'kill'
      : /approve/i.test(text) ? 'approve'
      : /pause/i.test(text) ? 'pause' : 'play';
    setTimeout(() => {
      markRead();
      removeTyping();
      log.insertAdjacentHTML('beforeend', msg(room.agentKey,
        'Perintah teks hanya menyiapkan Safe Action Flow.',
        `<span class="chip" style="cursor:pointer" onclick="sheet('${flow}')">Mulai Safe Action Flow ›</span>`));
      scrollChatToBottom(log);
    }, 900);
    return;
  }

  chatSending[w] = true;
  chatHistory[w].push({ role: 'user', parts: [{ text }] });
  trimChatHistory(w);
  try {
    const reply = await fetchChatReply(w);
    chatHistory[w].push({ role: 'model', parts: [{ text: reply }] });
    trimChatHistory(w);
    markRead();
    removeTyping();
    log.insertAdjacentHTML('beforeend', msg(room.agentKey, reply));
  } catch (err) {
    // Roll back the unanswered user turn so history stays consistent.
    chatHistory[w].pop();
    removeTyping();
    log.insertAdjacentHTML('beforeend', msg(room.agentKey,
      'Maaf, Liam — ' + (err.message || 'terjadi kesalahan saat menghubungi API.')));
  } finally {
    chatSending[w] = false;
    scrollChatToBottom(log);
    input.focus();
  }
}

['sq-in', 'ar-in'].forEach(id => {
  q('#' + id).addEventListener('keydown', e => {
    if (e.key === 'Enter') send(id.slice(0, 2));
  });
});

// Gear button (page header): clear the stored Gemini API key and reload.
// A sessionStorage flag makes the "enter API key" pop-up appear right after
// the reload instead of waiting for the next chat message.
function resetApiKey() {
  if (CHAT_API_URL) {
    window.alert('Mode backend aktif: API Key tersimpan aman di server, tidak ada key lokal yang perlu di-reset.');
    return;
  }
  if (!window.confirm('Hapus Gemini API Key yang tersimpan di browser ini?\nSetelah halaman dimuat ulang, Anda akan diminta memasukkan API Key baru.')) {
    return;
  }
  clearStoredGeminiApiKey();
  try {
    window.sessionStorage.setItem('OLF_PROMPT_API_KEY', '1');
  } catch (_) {}
  window.location.reload();
}

try {
  if (!CHAT_API_URL && window.sessionStorage.getItem('OLF_PROMPT_API_KEY')) {
    window.sessionStorage.removeItem('OLF_PROMPT_API_KEY');
    setTimeout(() => getGeminiApiKey(), 350);
  }
} catch (_) {}
