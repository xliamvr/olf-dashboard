/* Chat • Groq AI untuk Main Square (Athena) dan Ares Room (Ares). */
const GROQ_API_KEY = "MASUKKAN_API_KEY_KAMU_DISINI";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
// llama3-8b-8192 sudah dimatikan Groq (30 Agu 2025), dan penggantinya llama-3.1-8b-instant juga (16 Agu 2026).
// Ganti string ini jika model berikut pensiun.
const GROQ_MODEL = "openai/gpt-oss-20b";

const RULES = `Kamu adalah asisten AI profesional untuk seorang CEO bernama Liam (OLF-00), pemilik Olympus Forge Autonomous Systems. Panggil dia "Liam" atau "Owner". Balas dalam bahasa yang dipakai Liam (default Bahasa Indonesia), formal, tenang, maksimal 3 kalimat, tanpa markdown. Semua angka di aplikasi ini adalah data Demo; jangan mengarang data pasar nyata. Kamu tidak pernah mengeksekusi Play, Pause, Kill, Approve, Set Limit, atau Publish. Jika Liam meminta aksi itu, jelaskan bahwa aksi harus lewat Safe Action Flow (review, konfirmasi izin dan dampak, konfirmasi + receipt).`;
const PERSONAS = {
  sq:{k:'athena',name:'Athena',sys:RULES+` Peranmu: Athena, COO yang mengoordinasi strategi lintas divisi di Main Square (Ares trading, Apollo konten, Odin task, Plutus kas, Heimdall audit).`},
  ar:{k:'ares',name:'Ares',sys:RULES+` Peranmu: Ares, manajer trading di Trading Room (OLF-TRD). Bicara tegas dan ringkas; ingatkan risk gate dan News Gate bila relevan.`}
};
const hist = {sq:[],ar:[]};
let busy = false;
const esc = s => s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const msg=(k,t,x='')=>`<div class="m">${av(k,28)}<div><span class="nmm">${nm(k,11)}</span><div class="bb">${t}${x}</div></div></div>`;
const own=(t,r)=>`<div class="m o"><div class="bb">${t}</div><div class="rc ${r.includes('Dibaca')?'rd':''}">${r}</div></div>`;

function errText(e){
  if(e.noKey) return 'API key Groq belum diisi. Isi GROQ_API_KEY di js/chat.js.';
  if(e.status===401||e.status===403) return 'API key Groq salah atau tidak valid. Periksa GROQ_API_KEY di js/chat.js.';
  if(e.status===404||e.code==='model_not_found') return 'Model "'+GROQ_MODEL+'" tidak tersedia di Groq. Ganti GROQ_MODEL di js/chat.js.';
  if(e.status===429) return 'Batas penggunaan Groq tercapai. Tunggu sebentar lalu coba lagi.';
  if(e.net) return 'Tidak bisa terhubung ke Groq. Periksa koneksi internet.';
  return 'Gagal mendapat balasan'+(e.msg?': '+e.msg:'.');
}
function fail(w,v,rc,e){
  rc.className='rc';rc.innerHTML='<span style="color:#e5484d">❗ Gagal</span> • <a style="text-decoration:underline;cursor:pointer">Coba lagi</a>';
  rc.querySelector('a').onclick=()=>{rc.closest('.m').remove();send(w,v)};
  alert(errText(e));
}
async function send(w, retryText){
  const i=q('#'+w+'-in'),v=(retryText||i.value).trim();
  if(!v||busy)return;
  if(!retryText)i.value='';
  const P=PERSONAS[w],lg=q(w=='sq'?'#sq-log':'#ar-log'),sc=lg.closest('.sc'),bottom=()=>{sc.scrollTop=sc.scrollHeight};
  lg.insertAdjacentHTML('beforeend',own(esc(v),'🕐 Mengirim'));
  const rc=lg.lastElementChild.querySelector('.rc');bottom();
  if(!GROQ_API_KEY||GROQ_API_KEY==='MASUKKAN_API_KEY_KAMU_DISINI'){return fail(w,v,rc,{noKey:true})}
  busy=true;
  setTimeout(()=>{if(busy)rc.textContent='✓ Terkirim'},350);
  const ty=document.createElement('div');ty.className='ty';
  ty.innerHTML=av(P.k,28)+'<div class="d3"><i></i><i></i><i></i></div><span>'+P.name+' sedang menulis…</span>';
  lg.appendChild(ty);bottom();
  hist[w].push({role:'user',content:v});
  try{
    const body={model:GROQ_MODEL,messages:[{role:'system',content:P.sys},...hist[w].slice(-12)],temperature:.6,max_completion_tokens:700};
    if(/gpt-oss/.test(GROQ_MODEL))body.reasoning_effort='low';
    let r;
    try{r=await fetch(GROQ_URL,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+GROQ_API_KEY},body:JSON.stringify(body)})}
    catch(_){throw{net:true}}
    const d=await r.json().catch(()=>({}));
    if(!r.ok)throw{status:r.status,code:d.error&&d.error.code,msg:d.error&&d.error.message};
    const t=((d.choices&&d.choices[0]&&d.choices[0].message.content)||'').trim();
    if(!t)throw{msg:'respons kosong dari model.'};
    hist[w].push({role:'assistant',content:t});
    ty.remove();
    rc.textContent='✓✓ Dibaca '+P.name+' • '+new Date().toTimeString().slice(0,5);rc.className='rc rd';
    const m=v.match(/kill|approve|pause|play/i),k=m&&m[0].toLowerCase();
    lg.insertAdjacentHTML('beforeend',msg(P.k,esc(t),k?'<span class="chip" style="cursor:pointer" onclick="sheet(\''+k+'\')">Mulai Safe Action Flow ›</span>':''));
  }catch(e){
    ty.remove();hist[w].pop();fail(w,v,rc,e);
  }finally{busy=false;bottom()}
}
// Enter = kirim (delegasi: input dirender oleh navigation.js)
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.target.id==='sq-in'||e.target.id==='ar-in'))send(e.target.id.slice(0,2))});
