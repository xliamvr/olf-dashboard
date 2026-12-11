(function () {
  const vHome = document.getElementById('v-home');
  const vChat = document.getElementById('v-chat');
  const cTitle = document.getElementById('c-title');
  const cBadge = document.getElementById('c-badge');
  const cCode = document.getElementById('c-code');
  const backBtn = document.getElementById('back');

  const ROOM_META = {
    square: {
      title: 'Main Square',
      badge: 'Athena • Olympus',
      code: 'OLF-00'
    },
    ares: {
      title: 'Ares Room',
      badge: 'Ares • Private Command',
      code: 'ARS-01'
    }
  };

  function openRoom(roomKey) {
    const meta = ROOM_META[roomKey];
    if (!meta) return;

    cTitle.textContent = meta.title;
    cBadge.textContent = meta.badge;
    cCode.textContent = meta.code;

    // Load room chat history & context
    if (window.OlympusChat) {
      window.OlympusChat.setRoom(roomKey);
    }

    vHome.classList.remove('on');
    vChat.classList.add('on');
  }

  function goHome() {
    vChat.classList.remove('on');
    vHome.classList.add('on');
  }

  document.querySelectorAll('[data-go]').forEach(el => {
    el.addEventListener('click', () => openRoom(el.dataset.go));
  });

  backBtn.addEventListener('click', goHome);

  window.OlympusNav = { openRoom, goHome };
})();
