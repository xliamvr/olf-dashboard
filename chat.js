(function () {
  const GROQ_API_KEY = "MASUKKAN_API_KEY_KAMU_DISINI";
  const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
  const GROQ_MODEL = "llama3-8b-8192";

  const feed = document.getElementById('feed');
  const inp = document.getElementById('inp');
  const sendBtn = document.getElementById('send');
  const micBtn = document.getElementById('mic');

  const AVATARS = {
    athena: `<div class="av3d av-athena" title="Athena"><svg viewBox="0 0 64 64">
      <defs>
        <radialGradient id="skinA" cx="40%" cy="35%" r="60%"><stop offset="0%" stop-color="#ffe7d1"/><stop offset="70%" stop-color="#f3c29f"/><stop offset="100%" stop-color="#d49672"/></radialGradient>
        <linearGradient id="hairA" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff4b8"/><stop offset="50%" stop-color="#d8a848"/><stop offset="100%" stop-color="#7c5318"/></linearGradient>
        <linearGradient id="goldA" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff0a8"/><stop offset="50%" stop-color="#c99b42"/><stop offset="100%" stop-color="#6e4b14"/></linearGradient>
        <radialGradient id="eyeA" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="#8be9ff"/><stop offset="60%" stop-color="#2882b8"/><stop offset="100%" stop-color="#103654"/></radialGradient>
      </defs>
      <path d="M14 34c-2 10 2 20 8 23h20c6-3 10-13 8-23z" fill="url(#hairA)"/>
      <path d="M18 58c2-9 8-13 14-13s12 4 14 13z" fill="#f7f2e7"/>
      <path d="M21 47l11 7 11-7" fill="none" stroke="url(#goldA)" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="32" cy="34" rx="14" ry="13.5" fill="url(#skinA)"/>
      <ellipse cx="22.5" cy="38" rx="2.6" ry="1.4" fill="#f28b82" opacity=".45"/>
      <ellipse cx="41.5" cy="38" rx="2.6" ry="1.4" fill="#f28b82" opacity=".45"/>
      <ellipse cx="26.5" cy="34" rx="3.1" ry="3.4" fill="url(#eyeA)"/>
      <ellipse cx="37.5" cy="34" rx="3.1" ry="3.4" fill="url(#eyeA)"/>
      <circle cx="25.5" cy="32.8" r="1.2" fill="#fff"/>
      <circle cx="36.5" cy="32.8" r="1.2" fill="#fff"/>
      <path d="M29.8 40.2q2.2 1.8 4.4 0" fill="none" stroke="#9e5b44" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M17 31c1-9 8-14 15-14s14 5 15 14c-3-4-7-6-11-6-3 3-7 3-9 0-4 0-7 2-10 6z" fill="url(#hairA)"/>
      <path d="M17 22l5 4 5-6 5 6 5-6 5 6 5-4-2 6H19z" fill="url(#goldA)" stroke="#6e4b14" stroke-width=".7"/>
      <circle cx="32" cy="23.5" r="2" fill="#5ce1ff"/>
    </svg></div>`,
    ares: `<div class="av3d av-ares" title="Ares"><svg viewBox="0 0 64 64">
      <defs>
        <radialGradient id="skinR" cx="40%" cy="35%" r="60%"><stop offset="0%" stop-color="#f7d5bc"/><stop offset="70%" stop-color="#dfa682"/><stop offset="100%" stop-color="#a86d4c"/></radialGradient>
        <linearGradient id="helmR" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#5b606b"/><stop offset="45%" stop-color="#2b2e36"/><stop offset="100%" stop-color="#121317"/></linearGradient>
        <linearGradient id="plumeR" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff4d6a"/><stop offset="55%" stop-color="#a81830"/><stop offset="100%" stop-color="#4f0814"/></linearGradient>
        <linearGradient id="trimR" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f7d47c"/><stop offset="100%" stop-color="#9e7226"/></linearGradient>
      </defs>
      <path d="M26 14C24 6 38 4 42 12c3 5 1 9-3 10H26z" fill="url(#plumeR)"/>
      <path d="M15 58c2-10 8-14 17-14s15 4 17 14z" fill="url(#helmR)" stroke="url(#trimR)" stroke-width="1.4"/>
      <path d="M24 47l8 6 8-6" fill="none" stroke="#c9243f" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="32" cy="35" rx="13.5" ry="13" fill="url(#skinR)"/>
      <path d="M18 32c0-10 6-16 14-16s14 6 14 16v9l-5-3v-7l-9 4-9-4v7l-5 3z" fill="url(#helmR)" stroke="url(#trimR)" stroke-width="1.2"/>
      <path d="M32 23v11" stroke="url(#trimR)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M23 32l5 2M41 32l-5 2" stroke="#1b1c20" stroke-width="2" stroke-linecap="round"/>
      <circle cx="26.5" cy="35.2" r="2.7" fill="#d9233e"/>
      <circle cx="37.5" cy="35.2" r="2.7" fill="#d9233e"/>
      <circle cx="25.7" cy="34.3" r="1" fill="#fff"/>
      <circle cx="36.7" cy="34.3" r="1" fill="#fff"/>
      <path d="M29.5 42h5" stroke="#7d4732" stroke-width="1.7" stroke-linecap="round"/>
    </svg></div>`
  };

  const ROOM_CONFIG = {
    square: {
      aiName: 'Athena',
      avatarKey: 'athena',
      systemPrompt: 'You are Athena, the strategic AI assistant and chief counsel to CEO Liam at Olympus Forge (Main Square). Speak professionally, sharply, and concisely like an executive AI advisor. Respond in the same language Liam uses.',
      initialMessages: [
        {
          me: 0,
          name: 'Athena',
          av: 'athena',
          t: 'Selamat datang di Main Square, Liam. Semua sistem Olympus Forge berjalan optimal. Ada perintah?',
          time: '09:41'
        },
        {
          me: 1,
          t: 'Status domain hari ini?',
          time: '09:42'
        },
        {
          me: 0,
          name: 'Athena',
          av: 'athena',
          t: 'Tiga domain sinkron. Ares siaga di ruang komando privat.',
          time: '09:42'
        }
      ]
    },
    ares: {
      aiName: 'Ares',
      avatarKey: 'ares',
      systemPrompt: 'You are Ares, the tactical execution and private command AI assistant for CEO Liam at Olympus Forge (Ares Room). Speak professionally, directly, and decisively like an elite operations commander assisting a CEO. Respond in the same language Liam uses.',
      initialMessages: [
        {
          me: 0,
          name: 'Ares',
          av: 'ares',
          t: 'Ares Room aktif. Jalur komando terenkripsi. Apa target eksekusi kita, Liam?',
          time: '09:40'
        }
      ]
    }
  };

  // Store UI message history & Groq conversation arrays per room
  const state = {
    currentRoom: 'square',
    uiHistory: {
      square: [...ROOM_CONFIG.square.initialMessages],
      ares: [...ROOM_CONFIG.ares.initialMessages]
    },
    apiHistory: {
      square: [
        { role: 'system', content: ROOM_CONFIG.square.systemPrompt },
        { role: 'assistant', content: ROOM_CONFIG.square.initialMessages[0].t },
        { role: 'user', content: ROOM_CONFIG.square.initialMessages[1].t },
        { role: 'assistant', content: ROOM_CONFIG.square.initialMessages[2].t }
      ],
      ares: [
        { role: 'system', content: ROOM_CONFIG.ares.systemPrompt },
        { role: 'assistant', content: ROOM_CONFIG.ares.initialMessages[0].t }
      ]
    }
  };

  let isSending = false;

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
  }

  function getCurrentTime() {
    return new Date().toTimeString().slice(0, 5);
  }

  function renderFeed() {
    const messages = state.uiHistory[state.currentRoom];
    feed.innerHTML = messages.map(m => `
      <div class="msg ${m.me ? 'me' : ''}">
        ${m.me ? '' : AVATARS[m.av]}
        <div class="bcol">
          ${m.me ? '' : `<div class="sender">${m.name}</div>`}
          <div class="bub">${m.typing ? '<span class="dots"><i></i><i></i><i></i></span>' : escapeHtml(m.t)}</div>
          ${m.time ? `<div class="meta">${m.time}</div>` : ''}
        </div>
      </div>
    `).join('');
    feed.scrollTop = feed.scrollHeight;
  }

  function setRoom(roomKey) {
    if (!ROOM_CONFIG[roomKey]) return;
    state.currentRoom = roomKey;
    renderFeed();
  }

  async function fetchGroqReply(roomKey) {
    if (!GROQ_API_KEY || GROQ_API_KEY === "MASUKKAN_API_KEY_KAMU_DISINI") {
      throw new Error("API Key Groq belum diisi! Silakan masukkan GROQ_API_KEY di js/chat.js.");
    }

    const response = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: state.apiHistory[roomKey],
        temperature: 0.7,
        max_tokens: 1024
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

      if (response.status === 401) {
        throw new Error("API Key Groq tidak valid (401 Unauthorized). Periksa kembali GROQ_API_KEY kamu.");
      }
      throw new Error(`Groq API Error: ${errorMsg}`);
    }

    const data = await response.json();
    const replyText = data?.choices?.[0]?.message?.content?.trim();

    if (!replyText) {
      throw new Error("Respons kosong dari Groq API.");
    }

    return replyText;
  }

  async function sendMessage() {
    if (isSending) return;

    const text = inp.value.trim();
    if (!text) return;

    const roomKey = state.currentRoom;
    const cfg = ROOM_CONFIG[roomKey];

    inp.value = '';
    isSending = true;
    sendBtn.disabled = true;

    // 1. Add user message to UI & API history
    state.uiHistory[roomKey].push({
      me: 1,
      t: text,
      time: getCurrentTime()
    });
    state.apiHistory[roomKey].push({
      role: 'user',
      content: text
    });

    // 2. Add "Typing..." indicator
    const typingMsg = {
      me: 0,
      name: cfg.aiName,
      av: cfg.avatarKey,
      typing: 1
    };
    state.uiHistory[roomKey].push(typingMsg);
    renderFeed();

    try {
      // 3. Call Groq API
      const aiReply = await fetchGroqReply(roomKey);

      // 4. Replace typing indicator with real AI response
      const idx = state.uiHistory[roomKey].indexOf(typingMsg);
      if (idx !== -1) {
        state.uiHistory[roomKey][idx] = {
          me: 0,
          name: cfg.aiName,
          av: cfg.avatarKey,
          t: aiReply,
          time: getCurrentTime()
        };
      }

      state.apiHistory[roomKey].push({
        role: 'assistant',
        content: aiReply
      });
    } catch (err) {
      // Remove typing indicator & alert user gracefully
      const idx = state.uiHistory[roomKey].indexOf(typingMsg);
      if (idx !== -1) {
        state.uiHistory[roomKey].splice(idx, 1);
      }
      alert(err.message || "Terjadi kesalahan saat menghubungi Groq API.");
    } finally {
      isSending = false;
      sendBtn.disabled = false;
      renderFeed();
      inp.focus();
    }
  }

  sendBtn.addEventListener('click', sendMessage);
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') sendMessage();
  });

  micBtn.addEventListener('click', () => {
    inp.placeholder = 'Mendengarkan... (ketik perintah)';
    inp.focus();
    setTimeout(() => {
      inp.placeholder = 'Kirim perintah ke Olympus...';
    }, 2000);
  });

  // Initial render
  renderFeed();

  window.OlympusChat = { setRoom, sendMessage };
})();
