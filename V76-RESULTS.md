# Hollow Crown v7.6 — hasil build lokal (15 Des 2026 malam)

Status: **selesai lokal, TIDAK deploy** (menunggu kata deploy eksplisit Zulfan v7.6).
Basis v7.5. Kritik Zulfan 23:38–23:39 WIB + QC syarat 22 (efek wajib
tool/engine sungguhan tanpa disuruh) diterapkan.

## 1. Angel selayar di HP
- Portrait/HP: angel tinggi 0,85H memenuhi layar, sayap melebar keluar
  frame sinematik, wajah blindfold terlihat bebas tombol.
- Landscape/desktop: angel tinggi 0,96H, sayap utuh dalam frame.
- Bug ditemukan QC: rig Rigby2D angel tidak ter-render di canvas
  portrait (invisible semua skala, terbukti probe) dan atlas page
  belum termuat membuat rig invisible landscape. Perbaikan: guard
  tekstur atlas sebelum rig (fallback figur gambar utuh), portrait
  figur gambar utuh + entrance melayang badan utuh, landscape tetap
  Rigby2D skeletal idle/summon.

## 2. Tombol summon tidak kedekatan
- Desktop/landscape: tombol di **bawah** berjauhan (x 0,17W dan 0,55W,
  lebar 200).
- HP/portrait: tombol di **atas telapak tangan** angel kiri/kanan
  (telapak terukur x 93/296 pada 390px, tombol pas di atasnya,
  wajah bebas).
- Teks rate/pity dipindah dari atas sayap/dress ke area terbaca;
  teks voucher portrait dipendekkan + shadow.

## 3. Efek cahaya tool/engine sungguhan (QC 22)
- Riset dulu: Phaser 4.1 Shader GameObject API (initialUniforms +
  setupUniforms, outTexCoord; uniform Shadertoy lama tidak ada).
- Efek utama: **custom fragment shader WebGL god-rays** via Phaser
  Shader GO — sinar dari langit, noise awan, core putih, warna rarity
  uniform. Bukan overlay warna polos (rectangle flash v7.5 dibuang).
- **Particle emitter engine** Phaser: percikan cahaya jatuh tint
  rarity, blend ADD.
- Urutan: entrance angel → sinar shader turun + partikel → cahaya
  rarity menutupi semua layar tahan 1,5 dtk → kartu keluar.
  Warna: **UR merah, SSR kuning, SR ungu, R biru, N abu-abu**.
- Bukti: `summon-light-{UR,SSR,SR,R,N}-*.png` kedua orientasi,
  contact sheet `summon-lights-contact-*.png`, video
  `v76-evidence/summon-v76.mp4` (portrait, dipercepat 2x).

## QC (syarat 1–22)
- Playwright 907×510 + 390×844 (`tools-v76/qc-v76.js` lobby tap 10/10
  + summon, `qc-summon*.js` summon final): shaderOK true semua
  rarity/orientasi, **0 console error, 0 request gagal**, save lama
  (v6) terbaca.
- `tools-qc/qc_gate.py selftest` PASS. Default hijau grep 0.
  Teks sisa summon: tidak ada nama hero sebelum hasil.
- Screenshot dilihat mata: angel portrait/landscape, contact sheet
  cahaya 5 rarity, hasil summon.

## APK
- `~/workspace/hollow-crown-apk/hollow-crown-v7.6.apk`,
  versionCode **76**, versionName 7.6, 179.243.833 byte,
  sha256 `e50da2e4f568991e7ad19a8d09235fceea50c973ddeb97cccdb207e8eaf713cd`,
  apksigner v1/v2/v3 true, zipalign OK. Build `build-v76.sh`.

## Tool/skill kepakai
- Skill: `hollow-crown-visual-qc` syarat 1–22 (22 ditambah ronde ini),
  `epic-seven-reference`. Catatan AGENTS.md/MEMORY.md "apa-apa pakai
  tool" dibaca+diterapkan.
- Tool/engine: **Phaser 4.1 Shader GameObject (fragment shader
  god-rays)**, **Phaser particle emitter**, Rigby2D skeletal
  (landscape), Playwright Chromium QC+video, ffmpeg, PIL contact
  sheet, aapt2/d8/zipalign/apksigner.
- Scan referensi web: Phaser 4 shader guide + postFX/bloom.

## Kekurangan jujur
- Portrait angel figur gambar utuh + tween melayang, bukan skeletal
  (rig tidak ter-render di canvas portrait; belum ketemu akar di
  renderer Rigby). Landscape skeletal penuh.
- Video bukti dipercepat 2x, rekaman swiftshader.
- Teks voucher landscape masih di atas sayap (shadow, terbaca).
- Skin bikini UR art masih belum ada (bawaan v7.3).
