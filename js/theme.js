(function () {
  const app = document.getElementById('app');
  const pills = document.querySelectorAll('.pill');

  function setTheme(theme) {
    if (theme === 'gold') {
      app.removeAttribute('data-t');
    } else {
      app.dataset.t = theme;
    }

    pills.forEach(p => {
      p.classList.toggle('on', p.dataset.t === theme);
    });
  }

  pills.forEach(p => {
    p.addEventListener('click', () => setTheme(p.dataset.t));
  });

  // Expose globally if needed
  window.OlympusTheme = { setTheme };
})();
