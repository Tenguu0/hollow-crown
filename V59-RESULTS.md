# Hollow Crown v5.9 — Background lore semua hero, patokan Elara

Tanggal: 15 Desember 2026. Status: **lokal, belum deploy**. Menunggu Zulfan eksplisit bilang deploy untuk v5.9.

Perintah Zulfan 11:49–11:50 WIB: background UR masih jelek, beri background asal/jati diri/tempat yang blend; poles semua hero terutama UR/SSR/SR; QC wajib benar-benar dipakai; background bagus hanya Elara Thornvale, jadikan Elara referensi.

## Yang berubah

- 200 kartu hero dirender ulang 480×640 dengan scene tempat dari lore/keluarga/elemen/class: desa duri Eldoria, gerbang katedral First Knight, biara Dawn Crystal, jurang Hollow, istana Thorn Court, aula takhta Demon Court, kuil Kultus Senja, arsip akademi, kuil air terjun, danau es, tambang gunung, bengkel api, sarang langit, istana kerajaan, desa. Peta scene per hero: `tools-v59/scene-map.json`.
- Distribusi scene: water_temple 25, thorn_court 22, crystal_monastery 21, sky_roost 18, cult_temple 17, mountain_mine 16, forge_fire 16, hollow_void 15, ice_lake 14, royal_court 12, village 8, archive 7, dawn_gate 5, demon_throne 3, thorn_village 1.
- Empat plate lukisan baru digenerate khusus UR: gerbang Aldric, biara Aurel, aula takhta Seraphine, kuil Morvain (`tools-v59/plates/`). Plate lain dari art lukisan internal terbaik (intro Elara, cardbg lukisan lama terpilih), bukan lingkaran konsentris generik.
- Blend satu cahaya: color-match figur ke plate+elemen, cahaya arah scene, rim light lembut dari tepi alpha, bayangan kontak, mist melintasi figur, partikel, grain, vignette. Halo cincin dan slash stiker v5.8 dihapus. Massa alpha dipusatkan agar senjata/rantai panjang tidak menggeser badan.
- Splash 7 UR portrait 900×1600 + landscape 1440×810 satu gambar penuh:
  - Elara Thornvale — desa penjaga Eldoria yang dimakan duri Hollow, Hollow King di belakang (patokan kualitas).
  - Aldric Firstknight — gerbang katedral putih-emas First Knight, banner lusuh, cahaya pagi berkabut.
  - Aurel Dawncrystal — interior biara Dawn Crystal, kristal amber retak menyala, jendela matahari, bara.
  - Nyx Hollowborn — reruntuhan duri jurang Hollow, gerhana kesunyian, kabut violet.
  - Vex Thorncourt — aula Thorn Court berantai, jendela gerhana retak, kutukan pertama.
  - Seraphine Vayne — aula takhta Demon Court House Vayne runtuh, takhta hitam bertanduk, segel kontrak fajar emas.
  - Morvain Corvath — kuil Kultus Senja House Corvath, jendela gerhana mahkota retak, rantai, duri, lilin violet.
- Loading awal + title tetap hanya 7 UR. Detail semua 7 UR memakai splash (portrait/landscape sesuai orientasi). Poster summon hero memakai splash Elara landscape/portrait. Cache/footer v5.9 (`?v=59`).

## QC gate hollow-crown-visual-qc (benar-benar dipakai)

Skill dibaca dan dipakai: `hollow-crown-visual-qc`, `epic-seven-reference`, `reference_first_game_rebuild`. Tool yang benar-benar jalan dengan bukti output: Playwright Chromium (`tools-v59/qc-v59.js`), Pillow renderer (`tools-v59/make-art.py`, output `cards 200 splash UR 14`), scikit-image SSIM + pixel diff + sharpness (`v59-evidence/qc-metrics.json`). piq/pyiqa tidak dipakai dan tidak diklaim.

Ronde gagal yang diperbaiki sebelum lolos:
1. Empat hero utama pucat seperti hantu + rim ungu stiker terlalu keras + lingkaran gerhana kasar + Nyx/Vex generik → tint diturunkan, rim dilembutkan, gerhana jadi glow+arc retak, plate Nyx/Vex diganti reruntuhan duri/kuil Thorn Court.
2. Splash landscape figur terpotong kanan/kiri kosong → massa alpha dipusatkan, centroid landscape diperbaiki.
3. Detail UR landscape wajah raksasa terpotong → detail landscape memakai splash landscape.

Contact sheet (`v59-evidence/`, Elara berlabel PATOKAN di posisi pertama tiap rarity):
- `contact-splash-portrait.png`, `contact-splash-landscape.png`
- `contact-cards-UR-1.png`, `contact-cards-SSR-1.png`, `contact-cards-SR-1.png`, `contact-cards-SR-2.png`, `contact-cards-R-1..3.png`, `contact-cards-N-1..3.png`
- `contact-comparison.png` (Epic Seven summon ref + patokan Elara + v5.8.1 vs v5.9)
- `contact-screens-portrait.png`, `contact-screens-landscape.png`
- Screenshot Playwright 390×844 + 907×510: loading 7 UR, title, lobby, roster, detail 7 UR + SSR/SR/R/N, formation, summon + hasil, shop, bag, equipment, quests/mail, chapters, hero chapters, dialogue, battle, boss, arena, guild.

Metrik vs v5.8.1 (median pixel diff kartu): UR 68,49%, SSR 76,01%, SR 75,75%, R 77,26%, N 77,41% — background benar-benar berubah, bukan poles tipis. Sharpness median relatif patokan Elara: UR 0,984, SSR 0,566, SR 0,577, R 0,482, N 0,510 (figur sumber R/N memang lebih sederhana; background scene tetap lukisan penuh).

| Kelompok | Jumlah | Hasil | Catatan |
|---|---:|---|---|
| UR splash+detail+loading | 7 | LOLOS | scene lore khusus, wajah bebas logo, blend penuh |
| SSR kartu/detail | 25 | LOLOS | scene tempat per lore/elemen, 4 utama tidak lagi pucat |
| SR kartu/detail | 40 | LOLOS | scene tempat, figur terbaca HP |
| R kartu | 60 | LOLOS | scene tempat, tidak ada lingkaran generik |
| N kartu | 68 | LOLOS | scene tempat, figur sederhana sesuai rarity |
| Layar core portrait+landscape | 2 orientasi | LOLOS | console/request error 0, save lama terbaca, CP Elara 680 > Ansel 493 > Ada 462 |

Playwright: `QC V59 PASS`, errors `[]`, failed `[]` kedua orientasi. Poster slides terverifikasi persis 7 UR.

## APK

`~/workspace/hollow-crown-apk/hollow-crown-v5.9.apk` — 69.792.363 byte, versionCode 59, versionName 5.9, sha256 `1fea276a53f09e58d5503da54d5d8d2af482443bd35916507b2b6e5576458049`, apksigner v1/v2/v3 verified.

## Kekurangan jujur

- Bukan 200 splash lukisan unik: 200 kartu memakai 15 keluarga scene tempat dari plate lukisan + motif arsitektur lore per hero; hero sekeluarga/selemen berbagi keluarga tempat dengan variasi crop/motif/grade. UR mendapat scene paling khusus.
- Seraphine/Morvain sumber figur 360×480, lebih lembut di layar besar.
- Belum dites di realme C53 asli; QC Playwright 390×844 + 907×510.
- Belum deploy. Link live masih v5.8.1 https://hollow-crown-v57.netlify.app/ sampai Zulfan bilang deploy v5.9.
