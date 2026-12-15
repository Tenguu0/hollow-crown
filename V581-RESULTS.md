# Hollow Crown v5.8.1 — perbaikan loading live + font Hollow

## Akar masalah screenshot Zulfan 15 Des 2026 11:39 WIB
Bukan hanya cache HP. Loader HTML awal di `index.html` masih versi lama Kael/Lyra/Mira/Ryn cutout di atas cardbg terpisah, sedangkan `main.js` v5.8 sudah UR-only. QC v5.8 menunggu TitleScene sehingga loader HTML awal lolos dari gate. Selain itu `netlify.toml` memberi `Cache-Control: public, max-age=3600` ke `/*`, termasuk index/main.

## Perbaikan
- Loader HTML diganti 7 UR saja: Elara, Aldric, Aurel, Nyx, Vex, Seraphine, Morvain, memakai splash full-frame terbakar satu gambar portrait/landscape. Tidak ada cutout persegi/tempelan.
- Logo/judul baru: huruf Cinzel Bold lokal (SIL OFL) dimodifikasi berongga gelap, retak, chip, glow violet; mahkota tiga puncak menyatu tumbuh dari huruf H, permata violet di rongga H. File `brand/logo-hollow-crown-v581.png`, web `assets/bg/logo-lockup.webp`.
- Logo portrait 320px, landscape 360px; wajah bebas logo. Panel quote/progress diangkat 78px portrait / 64px landscape agar badge Powered by Netlify tidak menimpa teks. Teks slow-download utuh membungkus.
- Cache-busting unik `?v=581` untuk index preload, Phaser, main.js, font, logo, splash, data JSON, dan aset boot/title. Footer v5.8.1.
- Header Netlify spesifik dulu: `/`, `/index.html`, `/main.js` no-cache/no-store/must-revalidate; aset lain max-age 3600.

## QC GATE v5.8.1: LOLOS
Otomatis: Playwright HTML loader + Title, portrait 390x844 + landscape 907x510, 7 UR tiap orientasi, console error 0, request gagal 0, `QC V581 LOADING PASS`.
Manual visual: gate pertama GAGAL landscape (logo belum kiri, logo title menimpa tombol English, panel menutup wajah Seraphine/Morvain); diperbaiki dan gate ulang sampai LOLOS.

| Item | Putusan | Alasan |
|---|---|---|
| HTML loading portrait 7 UR | LOLOS | Splash blend penuh, logo tidak menimpa wajah, quote/lore/progress/slow text utuh, ruang badge bawah |
| HTML loading landscape 7 UR | LOLOS | Logo kiri, panel sempit tidak menutup wajah, teks utuh |
| Title portrait 7 UR | LOLOS | Font hollow + crown H terbaca, wajah bebas logo |
| Title landscape 7 UR | LOLOS | Logo di bawah tombol English, wajah bebas UI |
| Cache | LOLOS | `?v=581` + header no-cache index/main |

Bukti: `v581-evidence/contact-html-loading-390x844.png`, `contact-html-loading-907x510.png`, `contact-title-390x844.png`, `contact-title-907x510.png`, `logo-preview-dark.png`, `logo-preview-phone.png`.
