# Integrasi logo + poster ke TitleScene (untuk builder v3.8)

Status 14 Des 2026 ~00:02 WIB: `main.js` sedang aktif diubah builder lain (mtime berubah menit ini),
jadi brand TIDAK mengedit `main.js`/`index.html` agar tidak bentrok. Aset sudah disalin ke
`assets/bg/` dengan nama baru, `title.webp` lama tidak ditimpa:

- `assets/bg/title-bg-portrait.webp` (1080×1920, judul baked, TANPA pill TAP TO START)
- `assets/bg/title-bg-landscape.webp` (1920×1080, judul baked, tanpa pill)
- `assets/bg/title-poster-portrait.webp` / `title-poster-landscape.webp` (dengan pill, buat promo/store)
- `assets/bg/logo-lockup.webp` (logo transparan 1200×850)

## Patch yang disarankan (3 titik)

1. Preload (dekat baris `this.load.image('bg/title', ...)`):
```js
this.load.image('bg/titleP', 'assets/bg/title-bg-portrait.webp');
this.load.image('bg/titleL', 'assets/bg/title-bg-landscape.webp');
```

2. Di `TitleScene.create()`, ganti:
```js
uiCover(this, 'bg/title');
uiDim(this, 0.35);
```
menjadi (judul sudah baked di poster, dim diturunkan):
```js
uiCover(this, LAND(this) ? 'bg/titleL' : 'bg/titleP');
uiDim(this, 0.12);
```
Catatan: cek helper `LAND(this)` sudah dipakai di scene yang sama untuk tombol bahasa/mute.
Bila `uiCover` crop-nya memotong judul di aspect ekstrem, pakai fit-height di portrait.

3. Hapus teks logo lama (sudah baked): ornamen `♛`, `uiText(... 'HOLLOW\nCROWN' ...)`,
dan tagline `Eldoria's Last Light`. Tombol MAIN/New Game/Prologue, partikel debu emas,
dan musik tidak berubah. Posisi tombol `by = H*0.62` tetap aman: di portrait poster,
hero di sepertiga bawah, tombol menimpa area rune lantai.

QC setelah patch: screenshot Title 390×844 + 907×510, judul terbaca penuh, tombol tidak
menutupi wajah hero, 0 console error.
