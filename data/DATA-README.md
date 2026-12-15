# HOLLOW CROWN — Data Rebuild (diektstrak dari v3.4)

Sumber: `hackathons/rpg/hollow-crown-v34-dist/index.html` (build v3.4, ~430 KB, satu file).
Tanggal ekstrak: **2026-12-09**. Metode: skrip Node (`/tmp/extract_hc.js`) yang
mem-parsing literal objek JS dari file sumber dengan pencocok kurung dan
mengevaluasinya — data diambil verbatim, bukan diketik ulang.

## File

| File | Ukuran | Isi |
| --- | --- | --- |
| `heroes.json` | 294.329 byte | Roster lengkap 110 hero |
| `tuning.json` | 44.447 byte | Summon, level, combat, stage, musuh, gear, relik, shop, quest, achievement |
| `idle.json` | ~1,3 KB | Upah Peristirahatan v3.6: cap 8 jam, min 15 mnt, laju 40% gold stage tertinggi/jam, material 0,5/jam + dawn-ore 0,25/jam |
| `weekly.json` | ~1,5 KB | Misi Mingguan v3.6: 5 misi/minggu dari pool 17 quest, target 5× harian, hadiah 150 gold + 10 gems/misi, reset Senin (minggu ISO, UTC) |
| `reactions.json` | ~4,2 KB | Resonansi Elemen v3.6: 6 reaksi (2 pengali, 1 beku, 1 area, 1 dispel, 1 drain) + aturan anti-stack + resistensi boss Hard |
| `bond.json` | ~8,1 KB | Ikatan (Bond Rank) v3.6 C: poin menang/kalah/Momen (10/4/15), threshold rank 1–10, tingkat C/B/A, hadiah rank 3/5/7/10, tabel bonus elemen 28 kombinasi, 4 jenis pasif rank 10 + pemetaan 13 pasangan, fallback dialog Momen (lihat CONTENT-NOTES.md §24) |
| `chapters.json`, `story.json`, `crafting.json`, `spire.json`, `hardmode.json`, `affinity.json`, `hunt.json`, `expedition.json`, `talent.json`, `reforge.json`, `labyrinth.json` | — | Data sistem v3 (lihat CONTENT-NOTES.md §1–§21) |

Kedua file lolos `python3 -m json.tool`, tidak ada string `undefined`, dan tiap
file punya field `_meta` (sumber + tanggal + catatan).

## heroes.json — 110/110 hero terekstrak (TARGET TERCAPAI, 0 kekosongan)

- Distribusi rarity persis sesuai desain: **N 40 · R 30 · SR 20 · SSR 15 · UR 5**.
- 4 hero utama: Kael (SSR/fire), Lyra (SSR/wind), Mira (SSR/light), Ryn (SSR/shadow) —
  lengkap dengan base stat, growth, 2 skill, backstory, bond scene, portrait
  (`assets/kael.webp` dst) + figure/live-figure (`assets/fig-*.webp`, blink/talk).
- Tiap hero: `id, name, rarity, rarity_label, element, class, role {en,id},
  base_stats {hp,atk,def,spd,mp}, growth_per_level, skills[]` (id, nama, mp_cost,
  cooldown, type, multiplier, element, icon, desc en/id, + field efek mentah apa pun
  di `effects`), `backstory {en,id}`, `bond_title/reward/stat`, `bond_dialogue[]`
  (adegan bond lengkap EN+ID), `portrait`, `starter_owned`, `main_character`.
- Semua 110 id dari `ROSTER110` ditemukan di `HEROES`; tidak ada id hilang,
  tidak ada hero di luar roster, semua portrait ada di peta `IMG`.
- Elemen yang dipakai: fire, wind, earth, water, light, shadow, void (7).
- 25 tipe skill muncul (`dmg, aoe, heal, healParty, shieldSelf, shieldAll, buffAtk,
  buffDefParty, buffDefSelf, buffSpd, evasion, evasionSelf, regenParty, regenOne,
  revive, cleanse, cleanseHeal, cleanseRegen, debuffAll, debuffSpdOne, drain,
  mpParty, multiRandom, healBuff, ward`) — nama tipe saja; lihat celah di bawah.
- Bahasa: semua teks dwibahasa EN + ID, dipertahankan apa adanya.

## tuning.json — semua diekstrak, tidak ada yang di-generate

- **Summon**: 1x = 30 gems, 10x = 300 gems. Rate UR 2% / SSR 6% / SR 12% /
  R 30% / N 50% (per tier, lalu sama rata di dalam tier). Pity: SR ≤10 pull,
  SSR ≤30 pull, UR ≤90 pull; aturan reset counter lengkap di file.
- **Mata uang awal**: 100 gold, 30 gems. Party maks 4; starter Kael/Lyra/Mira.
- **Level**: maks Lv 10; XP ke level berikut = `100 * level`; stat =
  `base + growth * (level - 1)`. Bond level = `1 + floor(battles/5) + bondBonus`;
  `bondStat` aktif bila bondLv ≥ 2.
- **Combat**: rumus damage lengkap dari `dealDamage()` (ATK efektif, pengali
  elemen, varians 0,9–1,1, crit dasar 10% ×1,5, mitigasi `DEF*0,5`, guard ÷2,
  shield serap dulu). Chart elemen lengkap: siklus fire>wind>earth>water>fire
  (kuat ×1,5 / lemah ×0,75); light↔shadow ×1,5; light>void ×1,5; void vs light
  ×0,75, void vs lainnya ×1,25.
- **Stage Chapter 1**: 15 stage (P/prolog + 1-1 s.d. 1-13 + 1-B boss) — tiap stage:
  lineup musuh, XP, gold, gems, flag tutorial/miniboss/boss, drop tier.
- **Musuh**: 14 musuh lengkap (nama EN/ID, elemen, HP/ATK/DEF/SPD, pola serangan
  deskriptif, flag miniboss/boss). Thorn King: HP 320, ATK 16, DEF 8, SPD 7.
- **Relik**: 6 relik lengkap + stage sumbernya (1-6, 1-7, 1-8, 1-10, 1-11, 1-B).
- **Equipment**: 42 gear (weapon/armor/helm/acc) + harga per rarity
  (N 30 / R 80 / SR 200 / SSR 450 gold, UR 40 gems), biaya upgrade
  `[0,20,40,70,110,160]` gold, pengali rarity gear (N 1, R 1,1, SR 1,2,
  SSR 1,3, UR 1,45), faktor upgrade `1,08^level`, 5 set bonus (Dawn/Ember/Gale/
  Ward/Thorn, aktif ≥2 piece).
- **Shop**: 3 consumable (Potion 20g, Ether 25g, Phoenix Feather 80g).
- **Quest harian**: 17 definisi + 5 chest hadiah + nama misi (EN).
- **Achievement**: 40 achievement (nama, kondisi EN/ID, hadiah gems, target).
  Catatan: fungsi `prog` (pengecek progres live) tidak bisa di-JSON-kan dan
  dihapus — builder harus mengimplementasikan pengecekannya sendiri.

## v3.6 — retention (lihat CONTENT-NOTES.md §22)

- `idle.json` + `weekly.json` baru; rumus + contoh angka ada di file JSON
  itu sendiri (`examples` di idle.json) dan di CONTENT-NOTES.md §22.
- Serbuan Kilat tidak punya file data sendiri: memakai hadiah ulangi stage
  yang sudah ada (tuning.json / hardmode.json) — tanpa tabel baru.
- Save v4: field `idle`, `weekly`, counter `idleClaims / idleGoldEarned /
  sweeps / weeklyClaims` (migrasi + guard di main.js; save key tidak berubah).

## v3.6 B — Retak Mahkota + Resonansi Elemen (lihat CONTENT-NOTES.md §23)

- `reactions.json` baru: 6 reaksi + aturan anti-stack + resistensi boss Hard
  (lihat file itu sendiri + CONTENT-NOTES.md §23).
- `tuning.json` musuh Ch1 + `chapters.json` musuh Ch2/3/Final mendapat field
  baru `shield` (Perisai, 3–12) + `weaknesses[]` (1–3 elemen). Musuh
  Spire/Hunt/Labyrinth memakai definisi musuh yang sama (reuse — tidak ada
  data duplikat; Perisai Hard +2 biasa / +3 boss-miniboss dihitung di kode,
  bukan di JSON).
- Save v5: field `bestiary` (kelemahan yang sudah ditemukan) + counter
  `stats.retaks / reactions / estafets` (migrasi + guard di main.js; save
  key tidak berubah).

## v3.6 C — Ikatan (Bond Rank) (lihat CONTENT-NOTES.md §24)

- `bond.json` baru: poin menang/kalah/Momen (10/4/15), threshold rank
  1–10 (`[0, 20, 50, 90, 140, 200, 270, 350, 440, 540]`), tingkat
  C/B/A (Kenal/Akrab/Sumpah), hadiah rank 3/5/7/10, tabel bonus elemen
  28 kombinasi (bukan chart damage baru — `elemMult` tidak disentuh),
  4 jenis pasif rank 10 + pemetaan 13 pasangan, fallback dialog Momen.
  Fallback `BOND_FALLBACK` di main.js memakai angka yang sama.
- Save v6: field `bondPoints` (poin per pasangan), `bondA` (partner
  Sumpah per hero), `bondMoments` (tanggal UTC + counter harian) +
  counter `stats.bondRankUps / bondMoments / bondPassives` (migrasi +
  guard di main.js; save key tidak berubah). Tanpa poin retroaktif —
  riwayat battle per pasangan tidak pernah dicatat (lihat §24.7).

## Yang di-generate: TIDAK ADA

Tidak ada satu pun bagian yang memakai placeholder/generated. Semua angka dan
teks di kedua JSON berasal dari literal/kode di `index.html` v3.4. Bila builder
menemukan nilai yang terasa aneh (mis. banyak hero N/R/SR memakai pola
backstory/bond yang berulang), itu memang isi asli v3.4 — hero tier rendah
dibangkitkan dari template di build lama, bukan kesalahan ekstrak.

## Celah data yang builder harus tahu

1. **Semantik skill tidak terstruktur penuh.** Tipe skill (`ward`, `cleanseHeal`,
   `multiRandom`, dst) hanya nama + parameter mentah (`mult`, `buffPct`,
   `regenPct`, `shield`, `evasionPct`, ...). Implementasi efek tiap tipe ada di
   logika battle v3.4 (`dealDamage`, handler skill), bukan di data — builder
   harus membaca kode battle lama untuk memetakan tiap tipe ke perilaku, atau
   mendefinisikan ulang semantiknya dan mencatat perbedaannya.
2. **Pola musuh deskriptif, bukan behavior tree.** `pattern` musuh hanya string
   ("Tackle; every 3rd turn Sticky Goo…") — AI musuh harus diimplementasikan
   dari deskripsi itu.
3. **Chapter 2/3/Final terkunci** — tidak ada data stage/musuh/boss untuk
   Ember Dunes, Frostmere, dan The Hollow. Hanya nama + deskripsi singkat
   (ada di `tuning.json > chapters.locked_chapters`).
4. **Tidak ada data audio/musik** di JSON ini (track lagu & SFX ada di kode v3.4
   sebagai `TRACKS` — tidak diekstrak karena di luar cakupan data game ini).
5. **Aset gambar tidak ikut disalin** — `portrait`/`figure`/`image` hanya
   berupa path relatif ke `assets/` di build lama (`assets/heroes/*.webp`,
   `assets/fig-*.webp`, `assets/gear/*.webp`). Builder memakai path itu sebagai
   referensi; file asetnya tetap di folder dist lama.
6. **Tidak ada data cutscene/prolog** di JSON ini (dialog prolog & scene ada di
   kode v3.4 sebagai array `lines` — tidak diekstrak; bond dialogue tiap hero
   SUDAH termasuk di `heroes.json`).
7. **Save-format bukan data game** — struktur save (`SAVE_KEY`, migrasi v1→v2)
   sengaja tidak diekstrak; rebuild bebas mendesain format simpannya sendiri.
8. **Harga/angka ekonomi hanya yang di atas** — tidak ada harga beli gems
   dengan uang asli / IAP di v3.4; semua mata uang diperoleh di dalam game.
