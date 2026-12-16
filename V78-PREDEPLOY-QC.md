# Hollow Crown v7.8 — QC Predeploy (16 Des 2026 pagi)

Perbaikan 4 gagal QC reviewer dari screenshot final v78-evidence.
Tidak deploy/push/commit. Versi tetap v7.8. Backup sebelum patch:
`tools-v78/main-predeploy-backup.js`, `tools-v78/index-predeploy-backup.html`
(index.html tidak diubah). Skrip QC: `tools-v78/qc-predeploy.js`
(Playwright Chromium swiftshader, landscape 907x510, save lama version 6).

## Hasil per item

| Item | Putusan | Bukti |
|---|---|---|
| 1. Grid summon 10x halo rarity band persegi | LOLOS | `v78-evidence/predeploy-ten-flipped-all-907x510.png` — 10 kartu ter-flip semua (Skip, flipped 0–9, done true), pendaran rarity lembut menyatu di sekitar kartu, tidak ada tepi persegi/band besar, tanpa bulet kuning |
| 2. Battle figur giliran potret kotak | LOLOS | `v78-evidence/predeploy-battle-907x510.png` — figur Ryn bawah-kiri elips fade menyatu latar tanpa kotak, nama/Lv20·Shadow·Rogue/HP 284/284 terbaca di kanan figur, wajah bebas UI |
| 3. Stage map teks/tombol tumpang tindih | LOLOS | `v78-evidence/predeploy-stage-map-907x510.png` — judul CHAPTER bebas dari bar energy, Normal/Hard mengapit judul (tidak menimpa Kembali), Isi Energy di bawah CP tanpa menimpa, semua terbaca |
| 4. Roster tombol Family/Alignment menimpa kartu | LOLOS | `v78-evidence/predeploy-roster-907x510.png` — tombol Keluarga/Alignment di strip bawah opak tersendiri, nama baris kartu terbaca penuh, baris berikutnya terpotong rapi di tepi strip (scroll) bukan tertutup tombol |
| Lobby landscape (regresi) | LOLOS | `v78-evidence/predeploy-lobby-907x510.png` — bersih, sama seperti lobby-907x510.png sebelumnya |
| Console error / request gagal | LOLOS | `v78-evidence/qc-predeploy-907x510.json` — errs [], failed [] (0/0) di run final |
| Save lama terbaca | LOLOS | saveVersion 6 termuat, assetsReady true, party/owned utuh di semua layar |
| qc_gate.py selftest | PASS | exit 0, 6/6 kasus sesuai harapan (tools-qc/SELFTEST-REPORT.md) |

Screenshot tambahan: `predeploy-ten-facedown-907x510.png`.

## Perubahan kode (main.js saja, patch kecil)

1. Halo summon (`summonCardLight`): falloff shader diganti jarak
   superellipse (nol di tepi quad) + warna dipremultiply falloff dan
   blend ADD — alpha fragment shader saja terbukti tidak cukup
   (band persegi tetap muncul di screenshot iterasi pertama).
   Grid 10x memakai halo compact (1,38x/1,24x kartu, intensitas 0,8)
   supaya tidak menimpa kartu tetangga. Halo 1x ikut lebih lembut.
2. Figur giliran battle: alpha elips dipanggang ke canvas texture
   per hero (`turnfig-<id>`, destination-in gradien radial elips)
   + fade gradien tepi; berlaku semua hero (dulu masker hanya
   MAIN_HEROES/elara). Nama/level/HP digeser ke kanan figur.
   Temuan: masker Phaser (geometry/bitmap, di Image maupun
   container bersarang/langsung) tidak memotong di renderer ini —
   terbukti rail giliran, profil, dan iterasi masker turnFig tetap
   kotak di screenshot; panggang canvas yang bekerja.
3. Header Chapters landscape: judul y108, Normal/Hard di x196/W-196
   mengapit judul, energy y58, CP y60, Isi Energy y92. Portrait
   tidak diubah.
4. Roster: viewport scroll berhenti 60px dari bawah + strip bawah
   opak (depth 8) khusus tombol Keluarga/Alignment (depth 10, y H-28).

Catatan reproduksi: `tools-v78/patch_predeploy.py` adalah patch awal;
perbaikan lanjutan (halo ADD, panggang canvas figur) diterapkan
langsung ke main.js sesudah iterasi screenshot, jadi skrip itu tidak
persis mereproduksi kode final. Backup predeploy adalah titik awal
yang akurat.

## APK

Rebuild `~/workspace/hollow-crown-apk/build-v78.sh` (menyalin
index.html/main.js/data/assets rebuild terbaru, versionCode 78,
versionName 7.8, sensorLandscape, apksigner v1/v2/v3 true):
`hollow-crown-v7.8.apk` 179.301.267 byte,
sha256 d5b81f42222b899f9a87c357124409ad45b05ca10912b59016afaefe4c7b4bb3.

## Kekurangan jujur

- Rail giliran kiri battle, figur profil, dan cut-in ultimate masih
  memakai masker elips lama yang terbukti tidak memotong — potret
  kecilnya masih kotak. Di luar 4 item reviewer, belum diperbaiki;
  pola panggang canvas yang sama bisa diterapkan menyusul.
- Figur giliran battle adalah potret elips fade, bukan figur utuh
  transparan; latar portrait masih terlihat sebagai pendaran elips.
- Stage map masih menampilkan label "CHAPTER P" dan "CHAPTER I"
  berdampingan di peta (prologue + chapter 1).
- Roster: baris kartu kedua terpotong di tepi strip filter pada
  posisi awal — disengaja (scroll), nama tidak tertutup tombol
  tetapi perlu scroll untuk melihatnya utuh.
- Halo kartu 1x berubah (additive, lebih lembut) tetapi tidak
  di-screenshot khusus di run predeploy ini; grid 10x yang terbukti.
- Semua bukti swiftshader, bukan HP asli.
- Belum deploy/push/commit sesuai perintah; menunggu deployer.
