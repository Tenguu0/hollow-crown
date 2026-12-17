# CREDITS — HOLLOW CROWN (rebuild)

Semua aset di `assets/` adalah milik proyek sendiri atau berlisensi gratis yang aman
untuk penggunaan komersial. Tidak ada aset Epic Seven / Smilegate, tidak ada aset
berbayar/trial, tidak ada musik Suno/Udio/Mixkit, tidak ada suara ElevenLabs.

Diunduh/dikumpulkan: 9 Desember 2026.

## 1. Aset orisinal proyek Hollow Crown (milik sendiri, dipakai ulang)

- **Sumber:** `~/workspace/hackathons/rpg/hollow-crown-v34-dist/assets/` (dist v3.4, read-only, hanya di-copy)
- **Isi:** figur full-body 4 hero utama, potret 4 hero utama, 8 lapisan live
  (blink/talk), 5 background, 14 musuh, 106 potret roster, 40 ikon SVG, font Cinzel.
- **Lisensi:** milik proyek sendiri (aset hasil generate untuk game ini).
- **Catatan font:** `assets/fonts/Cinzel-Latin.woff2` TIDAK ada sebagai file terpisah di
  dist v3.4 — font Cinzel di v3.4 ter-embed sebagai base64 data URI di `index.html`.
  File woff2 di sini diekstrak dari data URI tersebut (16.508 byte, magic `wOF2`
  terverifikasi). Cinzel sendiri berlisensi OFL (SIL Open Font License) oleh
  Natanael Gama — https://fonts.google.com/specimen/Cinzel

## 2. Kenney — UI Pack 2.0 (CC0)

- **File:** `assets/ui/kenney/` — 82 PNG (varian Blue/Default: tombol, panah,
  checkbox, ikon, slider, bintang) + `LICENSE-Kenney.txt`
- **Author:** Kenney (https://kenney.nl)
- **Lisensi:** CC0 1.0 Universal (public domain) — https://creativecommons.org/publicdomain/zero/1.0/
- **Sumber:** https://kenney.nl/assets/ui-pack (rilis 24 Feb 2014, update 2.0 pada 12 Jun 2024)
- **Download:** ZIP via signed link `kenney.nl/download-link/<id>` (endpoint resmi situs),
  9 Des 2026. Tidak perlu login/akun.
- **Catatan:** UI Pack Blue/Default tidak berisi file panel khusus (`panel_*.png`);
  tombol `button_rectangle_*` (192×64) dipakai sebagai panel/tombol 9-slice.

## 3. Musik — FreePD (CC0)

Semua track dari FreePD Public Domain Archive (https://en.freepd.cn/), lisensi
**CC0 1.0** — bebas dipakai komersial tanpa atribusi. Tidak perlu login/akun.
Diunduh via endpoint resmi `https://en.freepd.cn/api/music/<hex-nama-file>`, 9 Des 2026.
Track title & hub di-re-encode 320 kbps → 128 kbps (ffmpeg, libmp3lame) agar
≤3 MB; durasi penuh dipertahankan (77–89 detik, cocok untuk loop).

| File | Track asli (FreePD) | Kategori | Durasi | Ukuran |
| --- | --- | --- | --- | --- |
| `assets/audio/music-title.mp3` | "Landra's Dream" | Romance | 88,9 dtk | 1.485.694 byte |
| `assets/audio/music-hub.mp3` | "Adventure" | Epic | 84,8 dtk | 1.873.691 byte |
| `assets/audio/music-battle.mp3` | "Battle Ready" | Epic | 77,7 dtk | 1.556.365 byte |
| `assets/audio/music-boss.mp3` | "Behind Enemy Lines" | Epic | 114,9 dtk | 1.839.482 byte |
| `assets/audio/music-explore.mp3` | "Ancient Rite" | Epic | 113,2 dtk | 1.812.315 byte |

- Halaman kategori: https://en.freepd.cn/music/romance dan https://en.freepd.cn/music/epic
- Lisensi: https://creativecommons.org/publicdomain/zero/1.0/ (dinyatakan di halaman FreePD:
  "Every track is cleared for commercial use with no royalties and no attribution required.")
- Trek tambahan (9 Des 2026, pola sama — unduh via endpoint resmi
  `https://en.freepd.cn/api/music/<hex-nama-file>`, re-encode 320 kbps → 128 kbps,
  durasi penuh dipertahankan):
  - `music-boss.mp3` — "Behind Enemy Lines" (Epic, intens, untuk stage boss/miniboss;
    Integrated −11,6 LUFS — paling keras dari kandidat yang diuji, vs "Ancient Rite"
    −16,1 LUFS). Sumber: https://en.freepd.cn/music/epic
  - `music-explore.mp3` — "Ancient Rite" (Epic, nuansa penjelajahan mistis/tenang,
    berbeda dari "Adventure" yang dipakai hub; untuk Chapters/Shop/Quests atau
    Chapter 2/3). Sumber: https://en.freepd.cn/music/epic
  - Kandidat yang DITOLAK: "Black Knight" (142,1 dtk — di atas batas 120 dtk),
    "Epic Blockbuster 2" (159,5 dtk — di atas batas 120 dtk), "Horizon Flare"
    (file sumber rusak: hanya 130 KB / ~10 kbps untuk 102 dtk — tidak dipakai),
    "Dreams of Vain" (96,8 dtk, Scoring — cadangan, tidak dipakai).

## 4. SFX — dibuat sendiri (public domain, tanpa lisensi pihak ketiga)

- **File:** `assets/audio/sfx-*.wav` (8 file)
- **Cara buat:** skrip Python stdlib saja (`wave` + `math` + `random`, tanpa library luar),
  9 Des 2026. Format: 16-bit PCM mono 22050 Hz, terverifikasi dengan ffprobe.
- **Isi:** click (blip 880 Hz), hit (noise burst + thump 90→55 Hz), skill (sweep
  300→1400 Hz), heal (arpeggio mayor C–E–G–C), coin (ding dua nada B5→E6),
  summon (arpeggio shimmer), victory (fanfare 4 nada), defeat (turun minor).

## 5. Phaser 4.1.0 (MIT)

- **File:** `assets/lib/phaser.min.js` (1.351.849 byte)
- **Author:** Richard Davey / Phaser Studio (https://www.phaser.io)
- **Lisensi:** MIT
- **Sumber:** https://cdn.jsdelivr.net/npm/phaser@4.1.0/dist/phaser.min.js
- **Verifikasi:** metadata jsDelivr mengonfirmasi `phaser@4.1.0`, license MIT;
  string `4.1.0` ditemukan di dalam file. Diunduh 9 Des 2026.

## Yang TIDAK dipakai (sesuai aturan)

- Tidak ada aset Epic Seven / Smilegate.
- Tidak ada musik Suno / Udio (free non-komersial) atau Mixkit (lisensi melarang game).
- Tidak ada suara ElevenLabs free, tidak ada aset berbayar/trial, tidak ada login ke layanan apa pun.
- Fallback Pixabay Music TIDAK diperlukan — FreePD berhasil untuk ketiga track.
- Fallback game-icons.net TIDAK diperlukan — Kenney berhasil diunduh.

## v3.7 (14 Des 2026)
- Figur 3D: KayKit Adventurers 2.0, KayKit Skeletons 1.1, KayKit Character
  Animations 1.1 oleh Kay Lousberg — CC0 (lisensi penuh:
  assets/3d/LICENSE-KayKit.txt). Diunduh resmi dari itch.io Kay Lousberg.
  Mesh digabung per material + klip dipilih/dikuantisasi oleh
  tools-v37/build-3d-assets.py; senjata prosedural dibuat sendiri di battle3d.js.
- Three.js r180 (MIT) dibundle lokal: assets/lib/three-bundle.min.js.
- GSAP 3.13.0 (lisensi GSAP standar, gratis) lokal: assets/lib/gsap.min.js.
- Alegreya Sans (SIL OFL 1.1) subset latin lokal: assets/fonts/AlegreyaSans-*.woff2.

## v3.8 (14 Des 2026) — Quaternius CC0, menggantikan KayKit chibi
- Figur 3D dewasa: Quaternius **Universal Base Characters [Standard]**,
  **Modular Character Outfits - Fantasy [Standard]** (outfit Ranger + Peasant
  pria/wanita, 3 varian tekstur), dan **Universal Animation Library
  [Standard]** (UAL1) — semua **CC0 1.0** (lisensi penuh:
  assets/3d/LICENSE-Quaternius.txt). Diunduh resmi dari itch.io Quaternius
  14 Des 2026: https://quaternius.itch.io/universal-base-characters ·
  https://quaternius.itch.io/modular-character-outfits-fantasy ·
  https://quaternius.itch.io/universal-animation-library
  (situs: https://quaternius.com). Catatan jujur: tier Standard gratis
  adalah subset — 2 badan base + outfit Ranger/Peasant + subset klip UAL;
  outfit lain (Knight/Wizard/dll) ada di versi Source berbayar, tidak dipakai.
- Pipeline: tools-v38/build-3d-assets-v38.py (kepala base + outfit + rambut,
  weld/simplifikasi, tekstur 512, subset klip). Senjata, perisai, arena, dan
  lobby akademi sihir dibuat prosedural sendiri di battle3d.js.
- KayKit v3.7 tidak lagi dipakai di build (backup di backups/v37-final/).


## v3.9 (15 Des 2026) — figur anime Broadside2037 CC0 + formasi

- **Sumber:** https://broadside2037.com/free-vrchat-avatars — karakter
  anime VRM CC0 1.0 (public domain, komersial boleh, tanpa signup),
  karya Vector Meldrew / Matt Mason. Uji 8 figur: Yamamoto #251 (Kael),
  Massi #1589 (Lyra), Mattie #2691 (Mira), Torm #223 (Ryn),
  Grimm #46, Spider #14, Cranberry #2271, Berlin #18 (musuh).
- **File:** `assets/3d/anime-*.glb` + `anims-anime.glb` +
  `anime-manifest.json`, hasil `tools-v39/build-anime-assets.py`
  (tekstur maks 512, morph ekspresi dibuang, ~9-10rb segitiga/figur).
- **Animasi:** klip Universal Animation Library (Quaternius, CC0)
  di-retarget offline ke tulang humanoid VRM.
- Quaternius v3.8 tidak lagi dipakai di battle (arsip di backups/).

## Musik soundtrack dark fantasy orisinal (16 Des 2026)

13 track `assets/audio/music-*.ogg` (lobby 1-3, chapter 1-3, hunt,
expedition, labyrinth, arena, summon, battle, boss) adalah komposisi
orisinal proyek, digenerate lokal dengan engine sintesis
`tools-music/compose_soundtrack.py` (numpy/scipy: harpa Karplus-Strong,
pad choir/strings aditif, lonceng FM, drum perang sintesis) dan
dimaster ffmpeg loudnorm -16 LUFS ke Ogg Vorbis. Tanpa sample, tanpa
layanan AI-music, tanpa rekaman pihak ketiga — milik proyek sendiri.
Track FreePD lama (`music-title/hub/explore.mp3`) tidak lagi dimuat.

## Musik CC0 OpenGameArt (17 Des 2026, revisi Zulfan default sound)

- Default lobby `music-lobby-1.ogg`: "Medieval: The Old Tower Inn" — RandomMind, CC0 — https://opengameart.org/content/medieval-the-old-tower-inn
- `music-lobby-2.ogg`: "Contemplation" — Joth, CC0 — https://opengameart.org/content/contemplation-0
- `music-lobby-3.ogg` + `music-summon.ogg`: "Fantasy Orchestral Theme" — Joth, CC0 — https://opengameart.org/content/fantasy-orchestral-theme
- `music-chapter-1/2/3.ogg`, expedition, labyrinth: "Fantasy Choir 1/2/3" — cesisco, CC0 — https://opengameart.org/content/fantasy-choir-3-orchestral-pieces
- `music-battle.ogg` + `music-arena.ogg`: "Battle Theme A" — cynicmusic, CC0 — https://opengameart.org/content/battle-theme-a
- `music-boss.ogg` + `music-hunt.ogg`: "Epic Boss Battle" — Juhani Junkala (SubspaceAudio), CC0 — https://opengameart.org/content/boss-battle-music
- Semua di-trim loop + loudnorm -16 LUFS TP -2 (ffmpeg) anti-ngeprek. Lisensi CC0: https://creativecommons.org/publicdomain/zero/1.0/
