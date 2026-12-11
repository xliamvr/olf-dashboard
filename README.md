# olf-dashboard

Olympus Forge (OLF) Dashboard — frontend statis HTML/CSS/JS.

## Struktur

```text
olf-dashboard/
├── index.html
├── api/
│   └── chat.js          # Backend Vercel Serverless Function (POST /api/chat)
├── assets/
│   └── backgrounds/
│       ├── gold-kingdom.webp
│       └── purple-kingdom.webp
├── css/
│   └── style.css
└── js/
    ├── theme.js
    ├── navigation.js
    └── chat.js
```

Background tema Olympus dan Asgard memakai file WebP di `assets/backgrounds/`
dengan overlay gradien di `css/style.css`; background tema Tartarus tetap
memakai data-URI aslinya.

## Chat AI (Gemini)

`js/chat.js` memanggil Gemini API (`gemini-3.5-flash-lite`) dengan `fetch`
dan menampilkan indikator "sedang menulis" saat menunggu balasan.

API key **tidak** ditulis di kode dan **tidak** di-commit ke GitHub.

### Mode backend (disarankan)

`api/chat.js` adalah Vercel Serverless Function `POST /api/chat` yang
memanggil Gemini dengan key dari Environment Variable server
`GEMINI_API_KEY` (opsional: `GEMINI_MODEL`). Deploy repo ini ke Vercel,
atur Environment Variable tersebut, lalu isi `CHAT_API_URL` di
`js/chat.js` dengan URL backend, misalnya
`https://olf-dashboard-kappa.vercel.app/api/chat`. Setelah itu frontend/APK
tidak lagi meminta API Key ke user.

### Mode fallback (sebelum backend live)

Selama `CHAT_API_URL` kosong, browser meminta Gemini API Key sekali saat
pesan pertama dikirim, lalu menyimpannya hanya di `localStorage`
(`OLF_GEMINI_API_KEY`). Tombol gear ⚙️ di pojok header menghapus key
tersimpan dan memuat ulang halaman agar pop-up API Key muncul lagi.
