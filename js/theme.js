// Olympus Forge — theme switching (Olympus / Asgard / Tartarus).
// `q` is defined in js/navigation.js; theme() is only called after that
// script has loaded and the views have rendered.
function theme(t){q('#app').dataset.t=t;document.querySelectorAll('#rs button').forEach(b=>b.classList.toggle('on',b.dataset.t==t));q('#bg').style.opacity=.2;setTimeout(()=>q('#bg').style.opacity=1,30)}
