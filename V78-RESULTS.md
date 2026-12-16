# Hollow Crown v7.8 — Hasil (lokal, TIDAK deploy/push)

Dibangun dari v7.7, 16 Des 2026 dini hari, mengikuti seluruh revisi
Zulfan 00:31–01:16 WIB. Tidak deploy, tidak push.

## Referensi yang benar-benar dipakai

Catatan lengkap: `REFERENSI-SUMMON-ENTRANCE-2026-12-16.md`.

- Epic Seven: summon/reveal figur selayar + nama, grid hasil 10x kecil,
  hero journal/formation scroll, adventure map node, skill cut-in
  ultimate besar vs skill biasa kecil, ikon item gambar asli.
- Arknights: gelap/jeda dulu, tell rarity ditahan sampai momen buka,
  reveal satu-satu, skip.
- Blue Archive: grid 10x 2 baris, pendaran di sekitar kartu rarity.
- Reverse: 1999: void gelap dulu, spotlight figur saat reveal.
- Limbus Company: objek gelap misterius pusat antisipasi.
- Brown Dust 2: cahaya rarity di latar/sekitar kartu, kontrol tap/skip.
- FGO + pack-opening: kartu face-down lalu flip satu-satu, SSR+ pause
  dan reveal selayar, Reveal All/Skip.
- Design Lounge gacha reveal (2,6 dtk charge→burst→reveal, kartu
  264x392 @390x844) + Game Design Lab (silence gap rarity puncak):
  dasar durasi entrance 3,25 dtk dan ukuran kartu.
- Behance subculture RPG dari Zulfan: menu hero landscape, grid kiri
  scroll, figur kanan blend tanpa kotak, nama/level kanan atas, CP bawah.
- Progressive download: Apple on-demand resources, Google Play Asset
  Delivery/Play As You Download, Unity/CrazyGames progressive loading:
  aset inti dulu, sisanya latar, menu terkunci berlabel sampai siap.

## Summon

- Entrance SSR/UR 1x: pusaran hitam shader Phaser (spiral logaritmik +
  noise, tanpa warna rarity) 0–2,55 dtk, partikel perak-violet tersedot,
  fase menggebu + shake kecil, silence gap, burst cahaya rarity
  (god-rays shader dibuat saat burst) 2,55–3,25 dtk, lalu splash figur
  selayar + nama font per spesies/keluarga (speciesFont), ditahan
  sampai tap. Skip kanan bawah langsung ke kartu.
- SR ke bawah 1x: tanpa entrance, kartu tampil 520 ms dengan halo
  shader + partikel warna rarity di sekitar kartu.
- 10x: semua kartu langsung muncul face-down, flip satu-satu; SR ke
  bawah cukup halo sekitar kartu; SSR/UR shake + halo besar + splash
  figur selayar lalu flip lanjut. Skip = reveal semua.
- Durasi entrance: sebelum ±4,2 dtk dengan warna rarity sejak awal →
  sesudah 3,25 dtk pusaran hitam sampai burst + splash ditahan tap
  (pola referensi, bukan angka tebakan).
- Ukuran kartu hero 1x: portrait 340x460 → 272x368; landscape
  340x330 → 252x341. Non-hero 1x: 340x420 → 264x326 portrait;
  340x350 → 244x301 landscape.
- Ukuran kartu 10x: sebelum sequential 340 px lebar → sesudah grid
  portrait 104x124 (2x5), landscape 132x158 (5x2).

## Download progresif

Lobby tampil cepat dengan aset inti; bar "Mengunduh aset… N%" kanan
atas; menu yang asetnya belum siap terkunci berlabel
"⬇ Mengunduh…/Download in progress", klik memberi toast, terbuka
sendiri saat siap. Simulasi jaringan lambat terbukti: shell lobby
tampil, menu terkunci, progres jalan, semua terbuka di 100%,
0 console error, 0 request gagal.

## Landscape, scroll, tanpa potret kotak, tombol sedikit

- Game landscape saja: prompt putar HP di portrait, manifest APK
  `sensorLandscape`.
- Semua daftar scroll vertikal; pagination ‹ › dihapus di roster, shop,
  quest, bestiary, spire, hunt, labyrinth, bag, craft, hero chapters;
  pemilih hero equipment jadi chip scroll. Satu-satunya scroll
  horizontal: peta stage (perintah Zulfan), tanpa tombol pagination.
- Potret kotak berbackground hanya di kartu hero dan kartu summon;
  entrance figur + nama; layar lain figur blend tanpa kotak (roster,
  splash, cut-in, figur giliran battle; hero utama dimasker elips).
- Tombol dikurangi: panel enemy + bench formasi dihapus, pagination
  dihapus di semua daftar, tombol kanan lobby 4 berlabel jelas
  (Ukuran Figur/Ganti Hero/Latar Lobby/Toko Diamond).

## Layar

- Lobby: panel kanan tidak tertutup tombol; slider ukuran figur
  1–100 halus, figur berubah live di layar, tersimpan (terbukti
  59→92, skala figur berubah). ID dihapus dari lobby.
- Profil: klik profil membuka halaman profil (figur, nama, ID, level,
  Team CP, hero dimiliki, stage selesai, guild, arena, ubah nama).
- Mailbox: ikon pesan membuka kotak pesan; klaim hadiah announcement/
  sistem berfungsi (terbukti gems +300, gold +5.000).
- Pengaturan: bahasa, suara, ukuran figur, versi "Hollow Crown v7.8"
  hanya di sini; teks versi di judul dihapus.
- Roster: grid scroll vertikal berjarak, label PARTY/bintang di dalam
  kartu, figur kanan blend tanpa kotak, CP tidak menimpa badan.
- Formasi: tanpa ENEMY, tanpa bench; klik hero → daftar pengganti
  scroll kanan → ganti berhasil (terbukti Lyra→Vex, Team CP berubah).
- Shop: panel hitam dark fantasy (panel biru default diganti
  hitam/charcoal di semua layar), scroll vertikal, paket diamond/gold
  bergambar tumpukan sesuai jumlah, ikon item gambar asli.
- Guild/Arena: ikon donasi/buff/boss gambar asli; lawan arena figur
  hero per nama.
- Stage map: peta scroll kanan-kiri mulai 1-1, node tersambung jalur,
  mini boss/boss ditandai, terkunci/selesai jelas, tap node membuka
  detail (musuh, target, reward, energy, Main/Serbu/refill, Hard).
- Battle: cut-in nama skill besar hanya ultimate; skill biasa nama
  kecil sekilas di kanan; figur giliran bawah kiri tanpa kotak.

## Tool/engine yang benar-benar kepakai

Phaser fragment shader (pusaran hitam, god-rays rarity, halo kartu),
Phaser particle emitter, Rigby2D skeletal angel landscape, font lokal
per spesies, Playwright Chromium swiftshader untuk QC + video,
ffmpeg untuk MP4 bukti, PIL contact sheet, rembg u2netp dicoba untuk
cutout hero utama tetapi hasilnya jelek sehingga dibuang (masker elips
dipakai), qc_gate.py selftest PASS.

## QC per item

| Item | Hasil | Bukti |
|---|---|---|
| Pusaran hitam tanpa warna rarity | LOLOS | black-vortex-SSR-907x510.png |
| Burst + splash SSR/UR figur+nama font karakter | LOLOS | splash-SSR/UR, qc2/qc8 json |
| SR ke bawah cahaya sekitar kartu saja | LOLOS | qc-390x844/qc-907x510.json |
| 10x face-down flip satu-satu, entrance hanya SSR/UR | LOLOS | ten-facedown, ten entrances [3,8] |
| Skip entrance/10x kanan bawah | LOLOS | qc json |
| Kartu 1x/10x balance, teks utuh | LOLOS | card-light-*, ten-* |
| Download progresif + menu terkunci→terbuka | LOLOS | lobby-shell/progress/unlocked, qc-slow json |
| Landscape + rotate prompt portrait | LOLOS | rotate-prompt-390x844.png |
| Roster scroll + figur tanpa kotak | LOLOS | roster-landscape/scrolled |
| Formasi tanpa enemy/bench, ganti hero | LOLOS | formation-after-replace (Vex masuk) |
| Shop scroll, panel hitam, paket bergambar | LOLOS | shop-landscape/scrolled/material |
| Ikon premium guild/arena/shop | LOLOS | guild/arena/shop screenshot |
| Stage map scroll + tap node detail | LOLOS | stage-map/scrolled/tap, scroll 0→340 |
| Lobby tombol berlabel + slider 1–100 live | LOLOS | lobby, lobby-size-slider/live |
| Profil/mailbox klaim/pengaturan+versi | LOLOS | profile/mailbox/settings-page |
| Battle cut-in ult besar, skill kecil kanan | LOLOS sebagian | battle-skill1 (ult); skill kecil dari kode, belum screenshot khusus |
| 0 console error / 0 request gagal | LOLOS | semua qc json ERRORS [] FAILED [] |
| Save lama terbaca (version 6) | LOLOS | qc json |
| qc_gate selftest | PASS | tools-qc/SELFTEST-REPORT.md |

Video: `v78-evidence/qc-v78-landscape.mp4` (233,7 dtk, tidak
dipercepat; direkam swiftshader sehingga timing visual lebih lambat
dari HP asli) + video raw Playwright di `v78-evidence/video-raw/`.
Screenshot 66 file + contact sheet di `v78-evidence/`.

## APK

`~/workspace/hollow-crown-apk/hollow-crown-v7.8.apk`
versionCode 78, versionName 7.8, sensorLandscape, 179.297.171 byte,
sha256 5d08addda3ad4e39fcc687b1fa022ec6aecd4bde42bb3b3d3c572e72996a72e4,
apksigner v1/v2/v3 true.

## Kekurangan jujur

- Halo grid 10x pada screenshot sebelum perbaikan terakhir masih
  terlihat band persegi; falloff radial diperkuat sesudahnya tetapi
  belum terbukti screenshot grid final (flip 10x di swiftshader sangat
  lambat, run terakhir belum tuntas saat screenshot).
- Splash figur non-UR gambar statis + tween melayang, bukan skeletal;
  angel portrait bukan skeletal (landscape Rigby2D).
- Nama hero bisa duplikat (contoh "Maren Maren") dari data nama.
- Drawer menu Hub belum dikunci per item berdasarkan aset; panel/dock
  utama sudah.
- Title dibypass demi lobby progresif; New Game dari Title bukan jalur
  utama lagi (profil/prolog ditangani Hub).
- Lobby shell saat aset inti belum tiba berupa ruangan kosong tanpa hero.
- Arena lawan figur hero generik per nama, bukan art lawan khusus.
- Bintang rarity masih teks ★; glyph kecil masih ada di beberapa label.
- Video bukti swiftshader, bukan HP asli; durasi entrance di HP asli
  mengikuti timer 3,25 dtk.
- Belum deploy/push sesuai perintah; menunggu kata deploy eksplisit.
