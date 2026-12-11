/* Tema: Gold / Purple / Tartarus. Dimuat PERTAMA (mendefinisikan helper q). */
const q=s=>document.querySelector(s);
function theme(t){q('#app').dataset.t=t;document.querySelectorAll('#rs button').forEach(b=>b.classList.toggle('on',b.dataset.t==t));q('#bg').style.opacity=.2;setTimeout(()=>q('#bg').style.opacity=1,30)}
// delegasi klik: tombol #rs dirender oleh navigation.js
document.addEventListener('click',e=>{const b=e.target.closest('#rs button');b&&theme(b.dataset.t)});
