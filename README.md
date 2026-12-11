# olf-dashboard

Olympus Forge (OLF) Dashboard — frontend statis HTML/CSS/JS.

## Struktur

```text
olf-dashboard/
├── index.html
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
Saat pesan pertama dikirim, browser meminta Gemini API Key sekali, lalu
menyimpannya hanya di `localStorage` browser tersebut
(`OLF_GEMINI_API_KEY`). Tombol gear ⚙️ di pojok header menghapus key
tersimpan dan memuat ulang halaman agar pop-up API Key muncul lagi.
Untuk deployment publik, gunakan proxy server-side
yang membaca key dari environment variable server.
