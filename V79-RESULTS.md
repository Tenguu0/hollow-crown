# Hollow Crown v7.9 — rebalance semua layar + APK update langsung (LOKAL, belum deploy)

Perintah Zulfan 16 Des 2026 07:57 WIB "Rebalance aj semua, numpuknya msih
banyak soalnya" + 07:59 "Buatkan APK update langsung di v7.9".
**JANGAN deploy/push/commit tanpa perintah Zulfan berikutnya.**
APK update langsung baru berguna penuh sesudah v7.9 dideploy ke web —
sekarang APK memuat v7.8 live dari Netlify.

## Akar masalah
Phaser `Scale.RESIZE` mengikuti viewport browser HP landscape pendek
(area game screenshot Zulfan ~1600x395 di dalam 1600x720 dengan chrome
browser). UI px tetap jadi raksasa relatif tinggi layar → panel/tombol/
resource saling menimpa, Start kepotong, Edit Name menimpa Level/CP.

## Perbaikan sistemik
- Resolusi virtual tetap: tinggi 540, lebar mengikuti aspek nyata
  di-clamp 960..1260, `Phaser.Scale.FIT` + center. Semua layar
  dirancang pada tinggi yang sama di browser HP/APK/fullscreen.
- Resize/orientasi: lebar virtual dihitung ulang, scene aktif dibangun
  ulang (Battle tidak di-restart supaya progres tidak hilang).
- Satu sistem navigasi lobby ala Epic Seven (referensi
  `~/workspace/epic-seven-reference-shots/01-lobby-1.webp`):
  panel kanan Summon/Arena+Guild/Party, CTA bawah Adventure (Stage),
  dock bawah Shop/Quests/Menu, ikon atas profil/mailbox/settings,
  Change Hero satu-satunya tombol tepi kanan.
  Figure Size/Backdrop/Diamond Shop pindah ke drawer Menu.
  Adventure di panel dan Stage/Summon/Party di dock dihapus (duplikat).
- Jumlah tombol lobby: **19 → 13**
  (sebelum: profil+mailbox+settings 3, panel 5, tepi kanan 4, CTA 1,
  dock 6; sesudah: 3 + panel 4 + tepi 1 + CTA 1 + dock 3).
- Bubble dialog digeser ke samping badan; nama+sub hero di atas kepala,
  tidak ketutup bubble/rambut.
- Player Profile: jarak baris dinamis mengikuti tinggi panel, semua
  baris Name/ID/Level/Team CP/Heroes owned/Stages/Guild/Arena +
  Edit Name di dalam panel; figur alpha elips panggang canvas
  (`bakeEllipseFig`, pola turnFig v7.8), tanpa potret kotak.
- Rail giliran battle: masker Phaser (tidak memotong) diganti
  `bakeEllipseFig` — tidak ada lagi kotak kecil di rail.
- Hero detail: frame kotak di belakang figur dihapus.
- Panel lobby/shell digeser di bawah bar download/resource.
- Pengaturan: versi v7.9, tombol Lobby Figure Size sekarang benar-benar
  membuka panel slider, tombol baru Transfer Save (Code).
- Save transfer antar origin: kode `HC79.<base64url>.<checksum>`
  export/import copy-paste di Pengaturan, bekerja di web + APK.
  Kode salah ditolak (checksum), save tidak diubah.

## APK update langsung v7.9
- `~/workspace/hollow-crown-apk/hollow-crown-v7.9-live.apk`
  **17.217 byte** vs APK lama 179.301.267 byte (~171 MB).
  sha256 `508ee76adca6b92c4c2de113c6e3bffd287decb1535afac119ac324b5091c514`
- Package sama `com.tenguu0.hollowcrown`, debug key sama, versionCode
  79 / versionName 7.9 → install timpa APK lama.
- WebView fullscreen imersif `sensorLandscape`, tanpa chrome browser,
  memuat `https://hollow-crown-v57.netlify.app/?apk=79&t=<jam>`.
  Deploy web berikutnya langsung terpakai tanpa reinstall.
- Cache `LOAD_DEFAULT` (revalidasi header HTTP) + penanda jam di URL
  awal: HTML dicek ulang maksimal sejam sekali, versi baru terdeteksi,
  aset besar tetap dari cache WebView.
- Offline/gagal muat: layar error dark fantasy native + tombol
  "Coba Lagi", bukan layar putih.
- Tautan luar (X/Facebook) dibuka browser sistem; origin game tetap
  di dalam APK. Cleartext dilarang, file access mati.
- Sumber: `~/workspace/hollow-crown-apk/app-live/`,
  build `~/workspace/hollow-crown-apk/build-v79-live.sh`,
  uji `~/workspace/hollow-crown-apk/test-v79-emulator.sh`.

## Cara Zulfan install + pindah save (HP)
1. Di browser HP (game web sekarang): Pengaturan (ikon roda gigi) →
   Transfer Save (Code) → Salin Kode. (Fitur ini ada sesudah v7.9
   dideploy; sebelum deploy, save web dan APK sama-sama origin Netlify
   di perangkat berbeda — kode tetap jalan memindahkan.)
2. Install `hollow-crown-v7.9-live.apk` (timpa APK lama, izinkan
   install dari sumber ini bila diminta).
3. Buka APK (butuh internet pertama kali; aset ter-cache sesudahnya),
   Pengaturan → Transfer Save (Code), hapus isi kotak, tempel kode,
   tekan Impor Kode Ini. Game reload dengan save lama utuh.
4. Dari APK lama file://: fitur kode belum ada di v7.8, jadi jalur
   resminya export dari web. Save APK lama tidak terbaca APK baru
   karena origin beda — jangan hapus APK lama sebelum save web aman.

## QC per layar (Playwright swiftshader, save lama version 6)
Bukti: `v79-evidence/baseline-1600x450/` (sebelum),
`v79-evidence/1600x450/`, `v79-evidence/907x510/`,
`v79-evidence/qc/`, `v79-evidence/apk/`. 0 console error,
0 request gagal di semua run audit/QC. `qc_gate.py selftest` PASS.

| Layar | 1600x450 | 907x510 | Catatan |
|---|---|---|---|
| Lobby | LOLOS | LOLOS | 19→13 tombol, tanpa duplikat, nama utuh |
| Player Profile | LOLOS | LOLOS | semua baris+Edit Name di dalam panel |
| Summon + bar kiri | LOLOS | LOLOS | 10x face-down flip jalan |
| Roster hero | LOLOS | LOLOS | grid scroll, figur blend |
| Formasi/party | LOLOS | LOLOS | tanpa ENEMY/bench |
| Stage map + detail | LOLOS | LOLOS | node scroll, detail bawah utuh |
| Battle HUD/skill/rail | LOLOS | LOLOS | rail elips tanpa kotak |
| Shop | LOLOS | LOLOS | panel hitam, scroll |
| Arena | LOLOS | LOLOS | daftar lawan scroll |
| Guild | LOLOS | LOLOS | daftar scroll |
| Quests | LOLOS | LOLOS | baris utuh |
| Bag/inventory | LOLOS | LOLOS | tab + isi, tanpa overlap |
| Equipment | LOLOS | LOLOS | slot + Equip utuh |
| LiveOps/announcement | LOLOS | LOLOS | tab + klaim utuh |
| Hero detail | LOLOS | LOLOS | frame kotak dihapus |
| Mailbox | LOLOS | LOLOS | klaim di dalam panel |
| Pengaturan | LOLOS | LOLOS | v7.9 + Transfer Save tampil |
| Menu drawer | LOLOS | LOLOS | sekunder masuk sini, tanpa duplikat |
| Save transfer | LOLOS | LOLOS | origin bersih 4→24 hero, gems 7777, CP 5503 utuh; kode salah ditolak |
| Klik lobby | LOLOS | — | 7/7 panel/CTA/dock ke scene tujuan benar |

## Tool yang benar-benar kepakai
Phaser Scale FIT + canvas texture bake (alpha elips), Playwright
Chromium swiftshader (audit 18 layar x 2 viewport + klik + save
transfer), PIL contact sheet, aapt2/javac/d8/zipalign/apksigner
(APK live), qc_gate.py. Emulator AVD HollowCrown TIDAK bisa jalan: system image
android-34 hilang dari VM (folder kosong) — uji APK berhenti di
build+manifest+badging+verifikasi tanda tangan, bukan screenshot
emulator. Skrip uji siap di test-v79-emulator.sh bila image dipasang lagi.

## Kekurangan jujur
- Viewport sangat lebar-pendek (1600x450) menyisakan bar gelap kiri/
  kanan karena aspek virtual di-clamp 1260/540; tidak ada yang
  kepotong, tapi layar tidak penuh. Di APK fullscreen aspek HP
  (~2.2) bar jauh lebih kecil.
- `assetsReady` tidak pernah 100% di swiftshader selama audit
  (81-99%); screenshot tetap layar asli, tapi bukti bukan HP asli.
- Figur hero detail masih crop poster persegi (art kartu), frame
  kotaknya sudah dihapus; splash summon non-UR masih statis;
  nama hero duplikat ("Maren Maren") belum diperbaiki — di luar
  lingkup rebalance.
- APK live butuh internet untuk muat pertama dan cek versi; offline
  penuh seperti APK lama tidak ada lagi. Save APK lama file:// tidak
  ikut terbawa otomatis — wajib jalur kode dari web.
- Belum deploy/push/commit. APK saat ini memuat v7.8 live.
