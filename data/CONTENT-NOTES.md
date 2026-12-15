# HOLLOW CROWN — Content Notes (data baru rebuild v3)

Ditulis 2026-12-09. File baru: `data/chapters.json` dan `data/story.json`.
Tidak ada file lain yang disentuh — `main.js`, `index.html`, aset, `heroes.json`,
dan `tuning.json` tidak diubah. Semua teks dwibahasa EN + ID. Semua nama/cerita
orisinal Hollow Crown (Kael/Lyra/Mira/Ryn, Eldoria, Thorn Court, Elara);
tidak ada aset/nama Epic Seven/Smilegate.

## 1. `data/chapters.json` (23 KB)

| Key | Isi |
| --- | --- |
| `_meta` | Sumber (data baru rebuild v3, bukan ekstrak), tanggal, ringkas scaling |
| `chapters` | 3 chapter: `ch2` Ember Dunes (boss 2-B Cinder King, shard Dawn Shard II), `ch3` Frostmere (boss 3-B Frost Queen, shard Dawn Shard III), `final` The Hollow (boss F-B Hollow King, shard Crown of Dawn) |
| `enemies` | 12 musuh baru (lihat §3) |
| `stages` | 36 stage: 15 Ch2 (`2-P`, `2-1`..`2-13`, `2-B`), 15 Ch3 (`3-P`, `3-1`..`3-13`, `3-B`), 6 Final (`F-P`, `F-1`..`F-3`, `F-4` miniboss, `F-B`) |
| `relics` | 3 relik boss: Cinder Heart (2-B), Frost Veil (3-B), Hollow Crown (F-B) |

Pola stage mengikuti Chapter 1 persis: stage `P` tutorial + background `title`;
miniboss di stage `-6` dan `-11` (Final: `F-4`); boss hanya di stage `-B`;
`drop_tier` mengikuti posisi yang sama (early → mid → midboss → mid → midboss →
late → boss). Background hanya `title` dan `thornking` — tidak ada background baru.

### Relik baru

| Relik | Sumber | Stat | Efek |
| --- | --- | --- | --- |
| Cinder Heart / Jantung Bara | 2-B | ATK +8 | Skill damage +12% (naik satu tingkat dari Dawn Ember +10%) |
| Frost Veil / Tabir Beku | 3-B | HP +40 | Semua damage diterima −10% |
| Hollow Crown / Mahkota Hollow | F-B | ATK +10, HP +30 | Bangkit 1x per battle dengan 50% HP saat tumbang |

Hollow Crown kuat tapi seimbang: revive hanya 1x per battle (bukan per hero),
dan tidak memberi DEF — party tetap bisa kalah bila Hollow King memukul
beruntun. Efek ini sengaja memakai mekanik `revive` yang sudah ada di
tuning (skill Aurel Phoenix Vow), jadi builder tidak perlu sistem baru.

## 2. `data/story.json` (17 KB)

| Key | Isi |
| --- | --- |
| `prologue` | 12 baris cutscene (narr/Kael/Lyra/Mira/Ryn/Hollow King): malam sebelum stage P di tavern Thornwood — Hollow King merebut mahkota fajar Eldoria, Kael bersumpah membawa pulang Elara, Lyra membocorkan baris terakhir ramalan ("segel menuntut sebuah fajar"), party berkumpul. Bisa di-skip; durasi baca ~60–90 detik. Konsisten dengan backstory Kael di `heroes.json`. |
| `bond_scenes` | 4 scene × 7 baris: Kael "The Guard's Oath" (unlock `clear 1-B`, hadiah +50 gold), Lyra "The Last Page" (unlock `bondLv>=2`, +5 gems), Mira "A Small Light" (unlock `bondLv>=2`, +50 gold), Ryn "The Defector's Coin" (unlock `clear 1-B`, +5 gems). Tiap scene mengembangkan `bond_dialogue` yang sudah ada di `heroes.json` (baris aslinya dipertahankan, ditambah kelanjutan percakapan 2 hero + narasi). Hadiah HANYA gold/gems — tanpa stat permanen baru, karena `bond_stat` di `heroes.json` sudah memberi bonus di Bond Lv2. |
| `daily_rotation` | Aturan rotasi: 5 dari 17 quest aktif per hari. `seed = YYYYMMDD`; untuk `i` 0..4: `index = (seed + i*7) % 17`, quest di `quest_order[index]` aktif. Langkah 7 koprima dengan 17 sehingga 5 indeks selalu berbeda. Definisi quest di `tuning.json` TIDAK diubah. Contoh terverifikasi: 2026-12-09 → seed 20261209 → indeks [14, 4, 11, 1, 8] → quest [summon2, summon, crit, skills, win5]. |

## 3. Musuh baru (12) — scaling & image reuse

> **CATATAN HARDMODE 9 Des 2026:** tabel di bawah ini adalah angka **baseline pra-HARDMODE**
> (ditulis sebelum perintah Zulfan "bikin lebih sulit"). Angka final yang berlaku ada di §7
> (tabel lama → baru). Jangan pakai angka §3/§4 untuk menilai difficulty saat ini.

Stat diturunkan dari musuh Chapter 1 di `tuning.json` (normal Ch1: HP 26–55,
ATK 6–12, DEF 2–5; miniboss HP 120/180, ATK 13–14; boss Thorn King HP 320,
ATK 16, DEF 8):

| Musuh | Elemen | HP/ATK/DEF/SPD | Faktor vs Ch1 | `image_key` dipakai ulang | `art_note` singkat |
| --- | --- | --- | --- | --- | --- |
| dunewolf | wind | 72/16/5/14 | ~1,6x wolf | `wolf` | Serigala abu-abu jadi serigala bukit pasir |
| cinderspawn | fire | 70/17/5/13 | ~1,6x ember | `ember` | Sosok api hidup, memang bara hidup |
| sandscout (miniboss) | shadow | 190/21/9/15 | ~1,6x scout | `scout` | Sosok berkerudung jadi pengintai gurun |
| cinderking (boss 2-B) | fire | 500/25/12/9 | ~1,6x thornking | `ember` | Api hidup diperbesar jadi raja bara |
| frostwisp | water | 67/19/5/13 | ~2,4x wisp | `cursed` | Wisp pucat jadi wisp beku |
| glacierbone | water | 84/26/5/11 | ~2,4x skeleton | `skeleton` | Kerangka pemanah gletser |
| frostwarden (miniboss) | water | 430/34/24/7 | ~2,4x warden | `warden` | Penjaga raksasa jadi penjaga Frostmere |
| frostqueen (boss 3-B) | water | 770/38/19/10 | ~2,4x thornking | `thorn-king` | Sosok bermahkota jadi Ratu Beku |
| hollowwisp | void | 83/26/6/14 | ~3,2x shadowwisp | `shadow-wisp` | Wisp gelap jadi wisp Hollow |
| hollowshade | void | 110/32/7/13 | ~3,2x cursed | `cursed` | Wisp pucat menggelap jadi bayangan Hollow |
| hollowknight (miniboss) | void | 400/42/19/16 | ~3,2x scout | `scout` | Pedang berkerudung jadi ksatria Hollow |
| hollowking (boss F-B) | void | 1020/50/25/12 | ~3,2x thornking | `hollow-king` | SATU-SATUNYA art khusus (file sudah ada) |

Setiap musuh membawa field `art_note` lengkap di JSON yang menjelaskan gambar
apa yang dipakai ulang dan kenapa cocok. Stage juga memakai musuh Chapter 1
(goblin, ember, hound, skeleton, cursed, wisp, thornarcher, shadowwisp)
sebagai pengisi agar variasi lineup lebih kaya.

### Catatan ketidaksesuaian aset (temuan saat validasi)

- File di `assets/enemies/` hanya **14 file**. `image_key` **`wisp`** di
  `tuning.json` **tidak punya file** (`wisp.webp` tidak ada; README rebuild
  menyebut `assets/bg/wisp.webp` dipakai sebagai gantinya). Musuh baru di sini
  TIDAK memakai `image_key` `wisp`.
- File wisp bayangan bernama **`shadow-wisp.webp`**, sedangkan `tuning.json`
  menulis `image_key` **`shadowwisp`** (tanpa strip). Musuh baru `hollowwisp`
  memakai `image_key` **`shadow-wisp`** (nama file yang benar) dan mencatat
  ketidaksesuaian ini di `art_note`-nya. Builder perlu memutuskan apakah
  `shadowwisp` di `tuning.json` dipetakan ke file `shadow-wisp.webp` atau
  sebaliknya — di luar cakupan tugas data ini.

## 4. Asumsi scaling & hitung-hitungan kemenangan party Lv10

> **CATATAN HARDMODE 9 Des 2026:** §4 ini adalah hitungan baseline pra-HARDMODE dan
> **sudah tidak berlaku** (party Lv10 dulu menang 2–3 ronde, flawless 58/58 — lihat §7).
> Hitungan final ada di §7.7.

Level maks hero tetap 10 (`tuning.json`). Stat hero Lv10 (mentah, tanpa gear):

| Hero | HP | ATK | DEF | SPD | MP |
| --- | --- | --- | --- | --- | --- |
| Kael | 246 | 45 | 28 | 18 | 47 |
| Lyra | 175 | 58 | 15 | 20 | 85 |
| Mira | 194 | 28 | 26 | 17 | 80 |
| Ryn | 189 | 47 | 16 | 32 | 52 |

Dengan gear SSR (senjata +13 × 1,3 ≈ +17 ATK; armor +13 × 1,3 ≈ +17 DEF;
helm +6 × 1,3 ≈ +8 DEF): ATK efektif Kael ~62, Lyra ~75, Mira ~45, Ryn ~64;
DEF efektif ~40–53. Rumus damage tuning:
`dmg = max(1, round(atkEff × mult × elem × rand(0,9–1,1) × (crit?1,5:1) − defEff×0,5))`.

**Output damage party per ronde (estimasi kasar, tanpa buff/elemen):**

- Skill (mult 1,5–1,7, vs DEF musuh 5–12): Kael ~90, Lyra ~117, Ryn ~106,
  Mira serangan dasar ~40 → **~350/ronde** saat memakai skill.
- Serangan dasar saja: ~62+75+64+45 − DEF ≈ **~240/ronde**.

**Total HP musuh per stage (terverifikasi dari file):**

- Ch2: stage biasa 144–334, boss 2-B **500** → 2–3 ronde. ✅
- Ch3: stage biasa 134–336, miniboss 564–598, boss 3-B **770** → 3–4 ronde. ✅
- Final: stage biasa 166–337, miniboss F-4 **566**, boss F-B **1020** → 4–5 ronde
  dengan skill + Rallying Cry Kael (+30% ATK party). ✅

Batas yang ditargetkan tugas (total HP stage ≤ ~2,5x output party Lv10,
yakni ≤ ~600–875 untuk 3–4 ronde) terpenuhi untuk semua stage biasa dan
miniboss; hanya boss final 1020 yang sedikit di atas, dan itu disengaja —
boss final boleh memakan 4–5 ronde, apalagi party membawa Phoenix Feather
(revive 50%) dan relik Frost Veil (−10% damage) dari chapter sebelumnya.

**Damage masuk (apakah party bertahan):** boss final ATK 50 vs DEF hero
~40–53 → `50 − DEF×0,5` ≈ **25–30 damage per pukulan** (sebelum AoE/stun);
hero Lv10 punya HP 175–246, Mira menyembuhkan 40% HP maks per skill
(Healing Light) + Dawn Ward (shield 30). Musuh biasa Ch3 (ATK 19–26) hanya
memberi ~10–15 damage per pukulan. Party Lv10 dengan gear SR/SSR menang
dengan margin yang sehat; party tanpa gear SSR tetap bisa menang dengan
potion + guard, tapi boss final akan terasa berat — sesuai ekspektasi boss final.

**Reward:** XP/gold = reward Chapter 1 di posisi yang sama × faktor
(Ch2 ×1,5; Ch3 ×2,2; Final ×3,0; dibulatkan ke kelipatan 5). Contoh:
1-B 220 XP/150 gold → 2-B 330/225, 3-B 485/330, F-B 660/450. Gems 10/stage,
20 (2-B) / 30 (3-B, F-B) untuk boss. Total XP satu chapter penuh (Ch2)
≈ 2.925 — cukup untuk menaikkan party beberapa level selama chapter,
tanpa melampaui cap Lv10 sebelum Final.

## 5. Validasi yang dijalankan

```bash
python3 -m json.tool data/chapters.json   # valid
python3 -m json.tool data/story.json      # valid
```

Skrip cek tambahan (semua PASS):
- 36 stage, semua id unik (15 + 15 + 6).
- Semua id musuh di stage ada di `chapters.json` (baru) ATAU `tuning.json` (lama).
- Semua 12 `image_key` baru cocok dengan file di `assets/enemies/`
  (dicek terhadap `ls assets/enemies/` — 14 file).
- Tiap stage: 1–5 musuh, `xp_reward`/`gold_reward`/`gems_reward` angka positif.
- Miniboss hanya di 2-6, 2-11, 3-6, 3-11, F-4; boss hanya di 2-B, 3-B, F-B;
  tutorial hanya di 2-P, 3-P, F-P.
- Prolog 12 baris; tiap bond scene 7 baris (dalam rentang 6–8).
- Rumus rotasi harian diverifikasi dengan contoh 2026-12-09
  (indeks [14, 4, 11, 1, 8] → summon2, summon, crit, skills, win5).

## 6. Yang TIDAK diputuskan di sini (untuk Zulfan / builder)

- Rarity Kael/Lyra/Mira/Ryn tetap SSR — tidak diubah (open question, bukan
  keputusan worker data).
- Balance Chapter 1 tidak diubah.
- `image_key` `wisp` / `shadowwisp` di `tuning.json` yang tidak cocok dengan
  nama file aset — dicatat di §3, perbaikannya di tangan builder.
- Efek relik baru (khususnya revive Hollow Crown) ditulis sebagai deskripsi
  EN/ID seperti relik lama; implementasi efeknya mengikuti pola handler relik
  yang sudah ada di README ("Aproksimasi").

---

## 7. HARDMODE REBALANCE — 9 Des 2026

Perintah Zulfan 9 Des 21:06–21:07 WIB: "bikin lebih sulit aj, jgan gampang2, klo bisa lebih
sulit lagi lebih bagus" + "Biar pemain agak ada effort upgrade2" + "boss juga dibikin lebih
sulit lagi — Cinder King, Frost Queen, Hollow King, dan miniboss/boss tiap chapter harus
terasa jauh lebih keras dari musuh biasa, bukan cuma scaling umum. Boss harus jadi tembok
yang beneran butuh party ter-upgrade (level + gear + relik + strategi); pemain underlevel
harus kalah telak lawan boss."

Baseline yang diperbaiki: playthrough verifikasi v3 (`RESULTS-v3-full-game.md`, 9 Des ~14:30 WIB)
— Auto-Battle party standar menang **51/51 stage, FLAWLESS 58/58, 0 hero tumbang**, party
berakhir Lv8, boss tersulit 3-B 53 detik/6 ronde, F-B 50 detik/6 ronde.

### 7.1 Target difficulty (yang diukur, bukan dirasakan)

| Chapter | Party fresh/underlevel | Party menengah (MID8) | Party ter-upgrade penuh (UPG10) |
| --- | --- | --- | --- |
| Ch1 | Tamat dengan usaha: boleh kalah 1–2x di 1-B, lalu grind (Lv4–5) dan menang | 100% | 100% |
| Ch2 | Awal (2-P..2-5) masih bisa menang; **tengah-akhir (2-6..2-13, 2-B) win rate ≤ ~15%, boss 0%** | Tamat (2-B ~99%), miniboss terasa | 100% |
| Ch3 | Pembuka (3-P..3-2) masih bisa menang; **tengah-akhir win rate ≤ ~30%, boss/miniboss 0%** | Tamat dengan grind ke Lv9 (3-B 33% di Lv8 → 80% di Lv9) | 100% |
| Final | **Kalah telak: F-P ~50%, F-1 ~17%, F-2 ~6%, F-3/F-4/F-B 0%** | F-3/F-4 69–82%, F-B ~36% (butuh Lv9–10) | **100% (syarat keras)** |

### 7.2 Mekanisme yang benar-benar ada di `main.js` (dibaca, bukan dikarang)

Hanya ini yang dipakai sebagai dasar hitungan. `main.js` TIDAK diubah (worker lain mengeditnya
paralel); file data ini tidak menambah mekanisme apa pun.

- **Rumus damage** (`dealDamage`, ~l.2897): `dmg = max(1, round(atkEff × mult × elem ×
  rand(0,9–1,1) × (crit?1,5:1) − defEff×0,5))`; Guard membagi 2; Shield menyerap dulu;
  relik Frost Veil ×0,9 untuk damage yang diterima hero.
- **effAtk**: `atk × (atkUp? 1+buffPct : 1) × (atkDown? 0,8 : 1) × (howl? 1,2 : 1) ×
  (enraged? 1,5 : 1)`. **effDef**: `def × (defUp? 1,2 : 1) × (defDown? 0,8 : 1)`.
- **Giliran**: tiap ronde diurutkan SPD tertinggi dulu (`startRound`). Auto-Battle TIDAK
  pernah Guard dan TIDAK pernah memakai item/consumable (`autoAct` hanya skill/serangan).
- **Auto-Battle AI** (`autoAct`): 45% memakai satu skill acak yang bisa dipakai (MP cukup,
  CD 0), sisanya serangan dasar; target musuh acak; skill ally diarahkan ke hero HP% terendah.
  Target acak = tidak ada focus fire — musuh hidup lebih lama dan memukul lebih banyak.
- **Skill 4 hero utama**: Kael Ember Slash 1,5x api (MP 8) + Rallying Cry ATK party +30%
  2 giliran (MP 12, CD 3); Lyra Stormbolt 1,6x angin (MP 10) + Gale Burst AoE 1,0x ke SEMUA
  musuh (MP 14, CD 2); Mira Healing Light sembuh 40% HP maks satu sekutu (MP 10) + Dawn Ward
  perisai 30 + DEF +20% 2 giliran (MP 12, CD 3); Ryn Shadow Fang 1,7x bayangan +20% crit
  (MP 9) + Smoke Veil evasion party +25% ~1 ronde (MP 10, CD 3).
- **Bond Lv≥2** (otomatis setelah 5 battle): `bond_stat` (+5 HP Kael/Mira, +5 MP Lyra,
  +3 SPD Ryn) + skill pertama ×1,1. Berlaku untuk SEMUA party di §7.3 (bukan bonus upgrade).
- **AI musuh Ch2/3/Final = alias pola Ch1** (`ENEMY_AI_ALIAS`): dunewolf→wolf (Howl giliran 1,
  lalu serang), cinderspawn→ember (50% serang + burn 4/giliran 2 giliran), sandscout/
  hollowknight→scout, frostwisp/hollowwisp→wisp (50% Drain sembuh ½ damage, 50% Hex MP −5),
  glacierbone→skeleton (50% panah abaikan Guard, 50% Rattle DEF −20%), frostwarden→warden
  (AoE 0,7x ke SEMUA hero; tiap giliran ke-3 Bark Skin DEF +30%, tanpa serang), hollowshade→
  cursed (50% Drain, 50% Wail ATK party −20% — teks pattern menulis −10%, kode ×0,8),
  semua boss→thornking.
- **Siklus boss 4 giliran** (`thornking`): giliran %4==1 AoE ×1,0 ke SEMUA hero; ==2 stun 1 hero
  acak (tanpa damage); ==3 Regrow (sembuh **Thorn 40 / Cinder 60 / Frost 80 / Hollow 120**)
  bila HP <50%, kalau tidak AoE; ==0 serangan tunggal + cek enrage (HP <30% → ATK ×1,5).
  Enrage HANYA dicek di giliran %4==0. Akibatnya boss hanya mendaratkan ~1,75 pukulan
  party/ronde di awal fight (~1,25 setelah HP <50% karena giliran heal) — damage boss
  per ronde JAUH lebih kecil dari "ATK × 4 hero", dan inilah yang membuat boss lama terasa
  lembek walau ATK-nya terlihat besar.
- **Vanish scout cacat di kode**: `fx.evasion = 1` lalu `endTurn` langsung mengurangi ke 0 —
  sandscout/hollowknight praktis **membuang 1 dari 3 giliran** (tanpa serang, tanpa evasion).
  Sudah diperhitungkan dalam simulasi (miniboss scout hanya menyerang 2/3 giliran).
- **Relik yang diimplementasikan**: dawn-ember skill ×1,1; cinder-heart skill ×1,12;
  frost-veil damage diterima −10%; thorn-charm +6 DEF & +8 HP tiap bunuh musuh; grove-seed
  perisai 15 di awal battle; wisp-lantern +15% crit vs shadow; wolf-fang +2 MP/serangan dasar;
  hollow-coin skill −1 MP; hollow-crown bangkit 1x/battle dengan 50% HP.
- **Yang TIDAK bisa diubah dari data**: jumlah heal Regrow boss (40/60/80/120) di-hardcode di
  `main.js` — tembok boss di sini dibangun lewat HP/ATK/DEF, bukan lewat heal. Crown Burst
  kosmetik (tanpa damage — `fireBurst` hanya flash/shake). Tidak ada batas ronde; tidak ada
  scaling stage (stat musuh = angka di JSON apa adanya).
- **XP**: tiap hero dapat `round(stage XP / jumlah hero party)`; naik level butuh `100 × level`;
  maks Lv10 (total Lv1→Lv10 = 4.500 XP/hero).

### 7.3 Definisi PASTI party acuan (untuk verifier — jangan pakai definisi lain)

**UPG10 — "party ter-upgrade referensi" (kriteria lulus 51/51).** Hero Kael, Lyra, Mira, Ryn,
semua **Lv10, Bond Lv≥2**. Gear **semua +4, set Dawn 4-piece (HP +15%)**, sama untuk keempat
hero: weapon **dawnfang SSR +4**, armor **aegis-of-dawn SSR +4**, helm **crown-helm SSR +4**,
acc **dawn-charm SSR +4**. Relik: Kael **thorn-charm**, Lyra **cinder-heart**, Mira
**frost-veil**, Ryn **dawn-ember**. (Hollow Crown TIDAK dipakai — hadiah dari F-B, tidak bisa
dipakai untuk mengalahkan F-B itu sendiri.) Consumable tidak relevan untuk Auto-Battle
(auto tidak memakai item); bila verifier menguji manual, sediakan 10× Potion, 5× Ether,
2× Phoenix Feather. Stat efektif (sesuai `heroStats()`):

| Hero | HP | ATK | DEF | SPD | MP |
| --- | --- | --- | --- | --- | --- |
| Kael | 289 | 73 | 72 | 18 | 47 |
| Lyra | 201 | 94 | 53 | 20 | 90 |
| Mira | 275 | 56 | 64 | 17 | 80 |
| Ryn | 217 | 81 | 54 | 35 | 52 |
| **Total HP party** | **982** | | | | |

**FRESH4 — "party fresh/underlevel" (kriteria kalah).** Lv4, Bond Lv2, gear **R/N +0 tanpa
set 2-piece**: weapon thorn-dagger R+0, armor dawn-plate R+0, helm cloth-cap N+0, acc
ember-charm R+0 (set thorn/ward/gale/ember masing-masing 1). **Tanpa relik.** Stat: Kael
167/35/27/12/29; Lyra 115/42/20/14/60; Mira 133/24/25/11/50; Ryn 123/37/21/23/34;
total HP **538**.

**STARTER3 — party pemain benar-benar baru.** Lv3, gear **N +0**: rusty-sword, padded-armor,
cloth-cap, lucky-charm; tanpa relik. Stat: Kael 153/32/25/11/26; Lyra 105/38/19/13/55;
Mira 122/22/23/10/45; Ryn 112/34/20/21/31; total HP **492**.

**MID8 — party alami setelah tamat Ch1+Ch2 sekali (tanpa grind berat).** Lv8, gear **SR +2**
(dawnbrand, hollow-aegis, knight-helm, swift-charm; Dawn 2-piece HP +15%), relik Kael
thorn-charm, Lyra dawn-ember, Mira grove-seed, Ryn wisp-lantern. Stat: Kael 256/56/53/20/41;
Lyra 178/73/36/22/80; Mira 232/41/45/19/70; Ryn 192/58/37/39/46; total HP **858**.

**MID9 — satu tingkat grind di atas MID8.** Lv9, gear **SR +3** (sama), relik Kael thorn-charm,
Lyra cinder-heart, Mira grove-seed, Ryn dawn-ember. Stat: Kael 273/60/56/22/44; Lyra
190/80/38/24/85; Mira 245/44/48/21/75; Ryn 205/68/39/38/49; total HP **913**.

**FRESH5** (dipakai untuk uji Ch3/Final dari sisi underlevel): Lv5, gear sama dengan FRESH4,
tanpa relik. Stat: Kael 181/38/29/13/32; Lyra 125/46/21/15/65; Mira 144/26/27/12/55;
Ryn 134/40/22/25/37; total HP **584**.

**Kriteria lulus/gagal untuk verifier:** (1) UPG10 menang **51/51 stage via Auto-Battle**;
tiap boss ≥95% win rate dalam ≥100 ulangan (F-B 99,9% dalam 1.000 simulasi Monte Carlo —
lihat §7.7). GAGAL bila ada satu stage yang win rate UPG10-nya <90%. (2) FRESH4 win rate
≤15% di tiap stage tengah-akhir Ch2 (2-6..2-13, 2-B), Ch3 (3-3, 3-6..3-13, 3-B), Final
(F-1..F-B); **0% di semua boss dan miniboss Ch2/3/Final**. (3) Ch1: STARTER3 1-B ~44%,
FRESH4 1-B ~96% — fresh boleh kalah 1–2x di 1-B lalu menang setelah grind ke Lv4–5.

### 7.4 Tabel lama → baru (HP / ATK / DEF / SPD)

**Musuh biasa + miniboss + boss Ch2/Ch3/Final (`chapters.json`):**

| Musuh | Lama | Baru | Keterangan |
| --- | --- | --- | --- |
| dunewolf | 72 / 16 / 5 / 14 | **210 / 52 / 9 / 14** | ~2,9x HP, ~3,3x ATK vs lama |
| cinderspawn | 70 / 17 / 5 / 13 | **205 / 54 / 9 / 13** | ~2,9x HP, ~3,2x ATK vs lama |
| sandscout (miniboss) | 190 / 21 / 9 / 15 | **900 / 74 / 16 / 16** | ~4,7x HP, ~3,5x ATK |
| cinderking (boss 2-B) | 500 / 25 / 12 / 9 | **1400 / 58 / 20 / 13** | ~2,8x HP, ~2,3x ATK |
| frostwisp | 67 / 19 / 5 / 13 | **300 / 60 / 10 / 13** | ~4,5x HP, ~3,2x ATK |
| glacierbone | 84 / 26 / 5 / 11 | **360 / 68 / 10 / 11** | ~4,3x HP, ~2,6x ATK |
| frostwarden (miniboss) | 430 / 34 / 24 / 7 | **1150 / 78 / 30 / 8** | ~2,7x HP, ~2,3x ATK |
| frostqueen (boss 3-B) | 770 / 38 / 19 / 10 | **1800 / 72 / 24 / 15** | ~2,3x HP, ~1,9x ATK |
| hollowwisp | 83 / 26 / 6 / 14 | **420 / 76 / 12 / 14** | ~5,1x HP, ~2,9x ATK |
| hollowshade | 110 / 32 / 7 / 13 | **500 / 84 / 13 / 13** | ~4,5x HP, ~2,6x ATK |
| hollowknight (miniboss) | 400 / 42 / 19 / 16 | **1250 / 95 / 26 / 18** | ~3,1x HP, ~2,3x ATK |
| hollowking (boss F-B) | 1020 / 50 / 25 / 12 | **1900 / 70 / 24 / 18** | ~1,9x HP, ~1,4x ATK |

**Miniboss + boss Ch1 (`tuning.json` — musuh biasa Ch1 TIDAK diubah):**

| Musuh | Lama | Baru |
| --- | --- | --- |
| scout (miniboss 1-6) | 120 / 13 / 6 / 13 | **200 / 20 / 9 / 14** |
| warden (miniboss 1-11) | 180 / 14 / 10 / 6 | **300 / 24 / 14 / 7** |
| thornking (boss 1-B) | 320 / 16 / 8 / 7 | **900 / 52 / 14 / 10** |

Kenapa angka ATK terlihat "ekstrem" dibanding Ch1 (ATK 6–12)? Karena rumus damage mengurangkan
`DEF/2`: musuh ATK 52 memberikan ~40/hit ke FRESH4 (DEF rata-rata ~23) tapi hanya ~22/hit ke
UPG10 (DEF rata-rata ~61). Selisih ~18/hit itulah yang membangun tembok — menaikkan ATK
menyakiti party fresh jauh lebih keras daripada party upgraded. Rasio "x kali Ch1" bukan
patokan yang benar; yang benar adalah **ATK musuh vs DEF/2 hero**.

Boss vs musuh biasa di chapter yang sama (pengali khusus boss): Cinder King HP 1400 vs total
HP stage biasa Ch2 ~600–850 (≈1,7–2,3x satu stage penuh, sendirian); Frost Queen 1800 vs
stage Ch3 ~900–1.400; Hollow King 1900 vs stage Final ~840–1.250. Ditambah pola boss (AoE ke
semua hero + stun + enrage ×1,5) yang tidak dimiliki musuh biasa.

### 7.5 Komposisi stage yang diubah (6 stage, `chapters.json`)

Filler musuh Ch1 (goblin/ember/hound/skeleton/cursed/thornarcher — HP 26–55, ATK 6–12) membuat
stage tengah-akhir tetap mudah walau musuh asli chapter-nya sudah diperkuat: satu goblin
hanya memberi ~1 damage/hit ke party fresh dan mati dalam 1 pukulan, tapi tetap memakan
satu "slot" musuh. Karena itu filler Ch1 diganti musuh asli chapter-nya HANYA di 6 stage
tengah-akhir; stage awal (2-P..2-5, 3-P..3-5, F-P..F-2) tetap memakai filler sebagai
tangga masuk:

| Stage | Lama | Baru |
| --- | --- | --- |
| 2-8 | dunewolf ×3, hound | **dunewolf ×3, cinderspawn** |
| 2-9 | goblin ×2, cinderspawn, ember | **dunewolf, cinderspawn ×2, dunewolf** |
| 2-12 | cinderspawn ×2, ember, thornarcher | **cinderspawn ×2, dunewolf ×2** |
| 3-8 | frostwisp ×2, cursed ×2 | **frostwisp ×2, glacierbone ×2** |
| 3-9 | glacierbone ×2, skeleton ×2 | **glacierbone ×2, frostwisp ×2** |
| 3-12 | frostwisp ×2, cursed, skeleton | **frostwisp ×2, glacierbone ×2** |

Tidak ada stage lain yang komposisinya berubah; jumlah musuh per stage tetap (3–5).

### 7.6 Ekonomi upgrade (reward ×1,3, `chapters.json` saja)

XP dan gold semua stage Ch2/3/Final dikali **1,3** (dibulatkan ke kelipatan 5); gems tidak
berubah (10/stage, 20 untuk 2-B, 30 untuk 3-B/F-B); reward Ch1 tidak berubah.

| Chapter | XP lama → baru | Gold lama → baru |
| --- | --- | --- |
| Ch2 | 3.045 → **3.955** | 2.070 → **2.690** |
| Ch3 | 4.465 → **5.815** | 3.035 → **3.945** |
| Final | 2.280 → **2.965** | 1.545 → **2.010** |
| **Total 51 stage** | 11.820 → **14.765** | 8.030 → **10.025** |

- Satu kali tamat 51 stage (tanpa replay) memberi **3.691 XP/hero → Lv9** (butuh 3.600).
  Lv10 butuh 4.500/hero — kurang 809 XP/hero ≈ **8 replay stage akhir** (~400 XP/stage).
  Ini grind yang dimaksud Zulfan ("effort upgrade terasa"), bukan tembok mustahil.
- Gold 10.025 vs biaya referensi: beli gear SSR 450×16 = 7.200 + upgrade ke +4
  (20+40+70+110) ×16 = 3.840 → **11.040 bila membeli SEMUA slot**. Selisih ~1.000
  ditutup gear drop (39 drop sepanjang 51 stage di playthrough baseline), peti quest
  harian (50–100 gold), dan gold replay saat grind Lv10. Party referensi UPG10 memakai
  +4 (bukan +5): +5 adalah target aspirasional, bukan syarat tamat.
- Potion 20g / Ether 25g / Phoenix Feather 80g tidak berubah — consumable tetap murah dan
  tidak relevan untuk Auto-Battle (auto tidak memakai item).

### 7.7 Hitungan: DPS & survivability, lalu hasil simulasi Monte Carlo

**Damage ekspektasi per pukulan (elemen 1,0; crit 10% → ×1,05; skill pertama ×1,1 bond):**

| Hero | FRESH4 basic vs DEF 10 / 25 | FRESH4 skill vs DEF 10 / 25 | UPG10 basic vs DEF 10 / 25 | UPG10 skill vs DEF 10 / 25 |
| --- | --- | --- | --- | --- |
| Kael | 32 / 24 | 56 / 48 | 72 / 64 | 121 / 114 |
| Lyra | 39 / 32 | 73 / 65 | 94 / 86 | 190 / 182 |
| Mira | 20 / 13 | (heal 44% HP maks) | 54 / 46 | (heal 44% HP maks) |
| Ryn | 34 / 26 | 75 / 67 | 80 / 73 | 187 / 179 |

DPS party per ronde (campuran auto: 45% skill, 55% dasar, sebelum elemen): FRESH4 ~140–160,
MID8 ~230–260, UPG10 ~330–360. Heal Mira: FRESH4 ~59 HP/cast, UPG10 ~121 HP/cast
(44% HP maks karena bond; MP membatasi ~5 cast/fight untuk FRESH4, ~8 untuk UPG10).

**Damage musuh per pukulan (ATK − DEF/2 rata-rata party):** dunewolf 52 → 40 vs FRESH4 /
31 vs MID8 / 22 vs UPG10; cinderspawn 54 → 42 / 33 / 24; glacierbone 68 → 56 / 47 / 38;
hollowshade 84 → 72 / 63 / 54; hollowknight 95 → 83 / 74 / 65; Cinder King 58 (AoE) →
46 / 37 / 28; Frost Queen 72 (AoE) → 60 / 51 / 42; Hollow King 70 (AoE) → 58 / 49 / 40,
dan saat enrage (×1,5) → ~93 / ~79 / ~75 per pukulan AoE.

**Metode simulasi:** simulator Monte Carlo Python yang mereplika `main.js` baris demi baris
(dealDamage + rand/crit, urutan SPD, autoAct 45%, semua pola AI musuh termasuk siklus boss
4 giliran + enrage + Regrow, burn/stun, decrement fx di endTurn, efek relik, Vanish yang
bongkok). BUKAN game-nya — alat hitung; verifikasi Playwright oleh worker lain tetap
menentukan. Seed tetap; n=300 per stage per party (boss n=1.000; 1-B n=500).

**Hasil — UPG10 (syarat keras: harus 51/51):** **100% di semua 51 stage (n=300)**; boss
(n=1.000): 2-B **100%** (5,8 ronde, 0,08 hero tumbang), 3-B **100%** (7,0 ronde),
F-B **99,9%** (999/1.000; 6,9 ronde, 0,29 hero tumbang), F-4 **99,9%**, 3-11 **100%**,
3-6 **100%**. Satu-satunya kegagalan F-B dalam 1.000 simulasi adalah rangkaian stun Mira +
enrage yang tidak beruntung — retry dalam game menyelesaikannya.

**Hasil — FRESH4 (harus kalah telak):** Ch1 100% (1-B 95,6%, n=500); Ch2 awal 86–100%
(2-P..2-5), tengah-akhir **2-6 12%, 2-7 10%, 2-8 14%, 2-9 2%, 2-10 1%, 2-11 1%,
2-12 2%, 2-13 1%, 2-B 0%**; Ch3 pembuka 96–97% (3-P..3-2), tengah-akhir **3-3 27%,
3-7 29%, 3-8/3-9/3-10/3-12/3-13 0–1%, 3-6 0%, 3-11 0%, 3-B 0%**; Final **F-P 53%,
F-1 17%, F-2 6%, F-3 0%, F-4 0%, F-B 0%**.

**Hasil — STARTER3 (1-B):** **43,8%** (n=500; 9,0 ronde, 1,07 hero tumbang). FRESH3 73,4%,
FRESH5 99,8% — persis bentuk yang diminta: kalah 1–2x di 1-B saat pertama kali, lalu menang
setelah grind/gear.

**Hasil — progresi MID8 → MID9 → UPG10 (bukti grind-nya bekerja):** 2-B: 99,6% → 100% →
100%. 3-6: 56% → 95% → 100%. 3-11: 38% → 82% → 100%. 3-B: 33% → 80–83% → 100%.
F-4: 69% → 89% → 100%. F-B: 34–36% → 82% → 99,9%. Tiap tingkat upgrade (level + gear
+ relik) menaikkan win rate secara nyata — tidak ada satu lompatan biner.

### 7.8 Risiko & keraguan (jujur — untuk verifier)

1. **Simulator ≠ game.** Yang disimulasikan hanya logika combat; animasi/timing (tween,
   hitStop, delayedCall) tidak dimodelkan, dan D7 (battle 2-2 macet 302 detik, 1× dari 5
   di verifikasi v3) berada di luar jangkauan simulasi. Bila Playwright menemukan win rate
   berbeda jauh dari §7.7, angka simulasi yang salah, bukan game-nya.
2. **Auto-Battle adalah batas bawah.** Pemain manual (focus fire, Guard, Potion, timing
   Crown Burst) akan LEBIH KUAT dari simulasi auto. Artinya: UPG10 99,9% auto ≈ 100%
   manual (aman), tapi FRESH4 yang 0–14% auto bisa naik beberapa persen secara manual —
   tembok boss (selisih HP + damage yang besar) tidak akan terbalik hanya karena manual.
3. **MID9 menang F-B 82%.** Ujung tembok efektif adalah "Lv9 + SR +3 + set + relik",
   bukan "Lv10 + SSR +4" — Lv10 adalah clear yang nyaman (99,9%), Lv9 adalah clear
   dengan retry. Bila Zulfan ingin F-B eksklusif Lv10, Hollow King perlu +~300 HP atau
   +5 ATK — tapi itu berisiko menurunkan UPG10 di bawah 99%. Keputusan ada di koordinator.
4. **Pembuka Ch3 masih 96–97% untuk FRESH4** (3-P/3-1/3-2, uji save-injeksi hipotetis).
   Tembok Ch3 mulai di 3-3. Ini pola tangga masuk yang sama seperti Ch2 — disengaja,
   bukan kelalaian. Fresh TIDAK BISA mencapai Ch3 tanpa mengalahkan 2-B (0%) dalam
   permainan normal.
5. **1-B untuk pemain tanpa drop R sama sekali: 43,8%.** Bila verifier menilai ini terlalu
   kejam untuk boss chapter pertama, turunkan Thorn King ke ~800/46 — tapi FRESH3 lalu
   naik ke ~85% dan "boleh kalah 1–2x" jadi hampir tidak pernah terjadi.
6. **SPD boss (13–18) masih di bawah Ryn (35) dan Lyra (20).** Boss jalan sebelum Mira
   (healer) tapi sesudah DPS party. "Boss jalan duluan" tidak tercapai harfiah — menaikkan
   SPD boss di atas 20 tidak mengubah damage/ronde secara material, jadi tidak dilakukan.
7. **Frostwarden adalah tembok paling curam untuk MID8** (3-6 56%, 3-11 38%): AoE 0,7x ke
   semua hero + DEF 30 + Bark Skin. Bila verifier menemukan MID8 tidak bisa lewat 3-6
   sama sekali dalam pengujian nyata (bukan simulasi), turunkan ATK warden 78 → 72.
8. **Angka §3–§4 sudah tidak berlaku** (baseline pra-HARDMODE) — lihat penanda di kepala
   kedua seksi itu.

---

## 8. COMBAT POWER (CP) — 9 Des 2026

### 8.1 Rumus

```
CP_hero  = round(HP×1 + ATK×6 + DEF×6 + SPD×4 + MP×1 + Lv×20)
CP_party = jumlah CP keempat hero party yang dibawa battle
```

HP/ATK/DEF/SPD/MP adalah **stat efektif** dari `heroStats()` — sudah termasuk gear
(flat + bonus set %) + relik + bond — jadi gear, relik, dan level masuk lewat stat
efektif; `+20×Lv` memberi bobot langsung pada level supaya naik level selalu
menaikkan CP walau gear belum berubah. Bobot ATK/DEF 6 mencerminkan rumus damage
(`ATK − DEF/2`): satu poin ATK/DEF mengubah damage per pukulan jauh lebih besar
daripada satu poin HP. SPD 4 (giliran duluan + evasion party Ryn), MP 1 (bahan
bakar skill, bukan damage langsung). Relik yang tidak memberi stat (mis.
grove-seed: shield 15) tidak menambah CP — diterima, karena efeknya situasional.
Rumus persis ini juga tertulis di `data/tuning.json` seksi `combat_power`
(beserta `weights`, `level_weight`, dan angka referensi di bawah).

### 8.2 Kalibrasi terhadap party referensi §7.3 (stat efektif dari tabel itu)

| Hero | UPG10 | FRESH4 | FRESH5 | STARTER3 | MID8 | MID9 |
| --- | --- | --- | --- | --- | --- | --- |
| Kael | 1.478 | 696 | 767 | 625 | 1.191 | 1.281 |
| Lyra | 1.453 | 683 | 752 | 614 | 1.160 | 1.259 |
| Mira | 1.343 | 601 | 665 | 537 | 1.054 | 1.136 |
| Ryn | 1.419 | 677 | 743 | 611 | 1.124 | 1.228 |
| **Total party** | **5.693** | **2.657** | **2.927** | **2.387** | **4.529** | **4.904** |

Rasio UPG10 : FRESH4 = **2,14×** — cukup lebar untuk menaruh tembok di antaranya.
Progresi monoton: tiap tingkat upgrade (level + gear + relik) menaikkan CP secara
nyata (STARTER3 2.387 → FRESH4 2.657 → FRESH5 2.927 → MID8 4.529 → MID9 4.904 →
UPG10 5.693), sejajar dengan kurva win rate §7.7.

### 8.3 Minimal CP boss/miniboss (label WAJIB "Minimal CP", bukan "disarankan")

Semua ambang berada DI ANTARA FRESH4 (2.657) dan UPG10 (5.693), dekat ke UPG10,
dan UPG10 (5.693) di atas semuanya. Dipilih dari win rate simulasi §7.7: ambang
duduk tepat di bawah party yang win rate-nya ≥ ~80–99% di boss itu, dan jauh di
atas party yang 0%.

| Stage | Boss/Miniboss | Minimal CP | FRESH4 (2.657) | MID8 (4.529) | MID9 (4.904) | UPG10 (5.693) |
| --- | --- | --- | --- | --- | --- | --- |
| 1-6 | Thornbound Scout | 3.000 | di bawah ❌ | di atas | di atas | di atas |
| 1-11 | Grove Warden | 3.200 | di bawah ❌ | di atas | di atas | di atas |
| 1-B | **Thorn King** | **3.600** | di bawah ❌ (win 96% tapi tetap diperingatkan — soft gate) | di atas | di atas | di atas |
| 2-6 | Sand Scout | 4.200 | di bawah ❌ (win 12%) | di atas | di atas | di atas |
| 2-11 | Sand Scout | 4.400 | di bawah ❌ (win 1%) | di atas | di atas | di atas |
| 2-B | **Cinder King** | **4.500** | di bawah ❌ (win 0%) | di atas tipis (win 99,6%) | di atas | di atas |
| 3-6 | Frostmere Warden | 4.600 | di bawah ❌ (win 0%) | di bawah ❌ (win 56%) | di atas (win 95%) | di atas |
| 3-11 | Frostmere Warden | 4.700 | di bawah ❌ (win 0%) | di bawah ❌ (win 38%) | di atas (win 82%) | di atas |
| 3-B | **Frost Queen** | **4.800** | di bawah ❌ (win 0%) | di bawah ❌ (win 33%) | di atas (win 80–83%) | di atas |
| F-4 | Hollow Knight | 4.900 | di bawah ❌ (win 0%) | di bawah ❌ (win 69%) | di atas tipis (win 89%) | di atas |
| F-B | **Hollow King** | **5.200** | di bawah ❌ (win 0%) | di bawah ❌ (win 34–36%) | di bawah ❌ (win 82%) | di atas (win 99,9%) |

Catatan jujur: 1-B adalah satu-satunya boss yang FRESH4 menangkan (96% simulasi)
walau CP-nya di bawah Minimal 3.600 — peringatan di sana adalah rekomendasi,
bukan prediksi kekalahan (soft gate: tombol tetap aktif). Sebaliknya F-B 5.200
sengaja di atas MID9 (4.904, win 82%) supaya boss final tetap terasa sebagai
tembok sampai party mendekati Lv10 + SSR +4.

### 8.4 Recommended level + CP stage biasa (label "Disarankan: Lv X · CP Y")

Tiap stage biasa di `tuning.json` (Ch1) dan `chapters.json` (Ch2/3/Final) membawa
`rec_level` + `rec_cp`; boss/miniboss membawa `min_cp` (+ `rec_level` sebagai
konteks). Patokan CP per level (dari tabel §8.2): Lv1 ~1.400, Lv2 ~1.900,
Lv3 ~2.400, Lv4 ~2.700, Lv5 ~3.000, Lv6 ~3.400, Lv7 ~3.800, Lv8 ~4.500,
Lv9 ~4.900, Lv10 ~5.700. Contoh penugasan: P Lv1/1.400 → 1-13 Lv6/3.400 →
2-P Lv5/3.000 → 2-13 Lv8/4.400 → 3-P Lv7/3.800 → 3-13 Lv9/4.700 → F-P Lv8/4.200
→ F-3 Lv9/4.800. Daftar lengkap per stage ada di file JSON-nya.

### 8.5 Tampilan & perilaku (main.js)

- Detail Hero: "CP: X" emas tebal di bawah elemen, di atas tab STAT/SKILL/GEAR.
- Roster: judul dua baris — "Party · 4/110" + "CP Party: X" di bawahnya;
  CP tiap hero di baris party mode susun dan di sel grid roster.
- Hub: "CP Party: X" (portrait di bawah bar energy; landscape kanan atas).
- Layar Chapter: "CP: X" kanan atas tiap halaman; tiap baris stage menampilkan
  targetnya; baris boss menampilkan persis "Minimal CP: X · CP kamu: Y".
- Intro boss di BattleScene: panel overlay di awal battle (nama boss +
  "Minimal CP: X · CP kamu: Y" persis + warning bila di bawah target +
  tombol MULAI; hilang sendiri setelah 4 detik atau diketuk).
- Peringatan: merah + ⚠ bila CP/level di bawah target; boss/miniboss mendapat
  baris peringatan sendiri ("⚠ CP di bawah minimal — boss ini berat, upgrade
  dulu!"). **Soft gate**: tombol Main tetap aktif, pemain boleh mencoba.

---

## 9. ENERGY — 9 Des 2026

### 9.1 Angka final (juga di `data/tuning.json` seksi `energy`)

| Parameter | Nilai |
| --- | --- |
| Cap maksimal | **100** |
| Biaya stage biasa | **5** |
| Biaya boss / miniboss | **10** |
| Regen | **1 per 5 menit** (12/jam, 288/hari), termasuk offline |
| Isi ulang | **30 Dawn Gems = isi penuh**, dialog konfirmasi Ya/Tidak |

### 9.2 Cara kerja

- Save menyimpan `energy` + `energyUpdatedAt` (timestamp ms terakhir). Saat game
  dibuka (dan tiap detik selagi di Hub/Chapter), energy dihitung ulang dari waktu
  berlalu: `+1` per 5 menit penuh, cap 100; sisa waktu disimpan lewat timestamp
  (maju sejumlah interval yang terpakai, bukan ke `now`) sehingga tidak ada
  energy yang hilang. Jam perangkat yang dimundurkan tidak memberi energy gratis.
- Potong **saat battle dimulai** (satu-satunya jalur masuk adalah `tryEnterStage`
  — dipakai tombol Main di Chapter, Lanjut dan Ulangi di layar victory, dan
  Retry di layar defeat). **Retry dari layar defeat GRATIS** (`free: true`) —
  percobaan itu sudah dibayar saat masuk pertama, tidak dipotong dua kali.
  Ulangi dari victory dan Lanjut ke stage berikut adalah percobaan baru → bayar
  lagi. Kabur lalu masuk ulang juga bayar lagi.
- Bila energy kurang: tombol Main nonaktif (abu-abu, label "⚡ <biaya>") +
  lencana ⚡ merah; ketuk baris stage / bar energy / tombol "⚡ Isi Energy" di
  layar Chapter membuka dialog konfirmasi isi ulang (30 gems, potong hanya bila
  Ya dan gems cukup; bila gems < 30, toast "Gems tidak cukup!"). Setelah isi,
  percobaan masuk yang tertunda otomatis dilanjutkan.
- Tampilan: bar energy + angka + countdown ke +1 berikutnya ("⚡ 87/100 · +1
  03:12", atau "⚡ 100/100 · Penuh") di Hub, layar Chapter, dan bar atas battle
  ("⚡ 87/100"); biaya tiap stage tertulis di baris stage ("· ⚡5" / "· ⚡10").
- Migrasi: save lama (v2, tanpa field energy) → v3: `energy = 100`,
  `energyUpdatedAt = sekarang` (tanpa regen retroaktif), progres utuh.

### 9.3 Perhitungan balance — 51 stage TIDAK BISA tamat sekali jalan

| Hitungan | Angka |
| --- | --- |
| Stage biasa 40 × 5 | 200 |
| Boss/miniboss 11 × 10 | 110 |
| **Total biaya 1× tamat 51 stage (tanpa retry)** | **310** |
| Stok awal (penuh) | 100 → hanya **~32%** dari 310 (≈ 20 stage biasa, atau 10 boss) |
| Kekurangan setelah stok awal | 210 → **17,5 jam regen** tanpa refill |
| Dengan 1 refill (+100) | sisa 110 → **~9,2 jam regen** |
| Dengan 2 refill (+200) | sisa 10 → ~50 menit regen |
| Regen | 12/jam, 288/hari |
| Gems dari hadiah stage (570 total: Ch1 160, Ch2 160, Ch3 170, Final 80) | cukup untuk ~19 refill seumur game — tapi 1 refill (30 gems) = harga 1 summon ×1, jadi ada trade-off nyata |

Retry karena kalah menambah biaya lagi (tiap masuk ulang stage biasa 5, boss 10)
— dengan hardmode §7.7 (FRESH4 kalah berulang di tengah Ch2 dan seterusnya),
pemain praktis **harus jeda, loot, dan upgrade antar sesi**: energy habis jauh
sebelum 51 stage selesai, dan satu hari penuh regen (288) pun hanya menutup
~93% biaya satu kali tamat tanpa retry. Kekalahan tidak didenda dua kali
(retry dari layar defeat gratis), jadi temboknya adalah jeda antar sesi, bukan
hukuman kalah.

---

## 10. CRAFTING — Steel Workshop — 9 Des 2026

Data: `data/crafting.json` (5 material, 12 resep, tabel drop). Kode:
`main.js` — helper `craftDropForStage()`/`doCraft()`/`craftMissing()`,
`CraftScene`, tombol "⚒ Tempa" di Hub, material di `BagScene` (filter
Material), grant material di `BattleScene.victory()`.

### 10.1 Material (5)

| Material | Ikon | Sumber chapter | Keterangan |
| --- | --- | --- | --- |
| Kayu Duri / Thornwood (`thornwood`) | 🌿 | Chapter 1 | Kayu duri keras dari Chapter 1 |
| Bara Ember / Ember Coal (`ember-coal`) | 🔥 | Chapter 2 | Bara menyala dari Chapter 2 |
| Kristal Beku / Frost Crystal (`frost-crystal`) | ❄️ | Chapter 3 | Kristal es dari Chapter 3 |
| Pecahan Void / Void Shard (`void-shard`) | 🌑 | Final | Pecahan Hollow, Chapter Final |
| Bijih Fajar / Dawn Ore (`dawn-ore`) | ⛏️ | Semua chapter | Bijih umum, semua chapter |

### 10.2 Tabel drop material per kemenangan stage (tambahan di atas gear drop)

Gear drop lama TIDAK berubah (60% stage biasa / 100% boss, pool per
`drop_tier`). Material bersifat deterministik (tanpa RNG), jenis material
chapter mengikuti chapter stage-nya.

| `drop_tier` | Material chapter | Dawn Ore | Contoh stage |
| --- | --- | --- | --- |
| early | 2 | 1 | 1-1, 2-P, 3-P, F-P |
| mid | 3 | 1 | 1-4, 2-7, 3-7, F-3 |
| late | 3 | 2 | 1-12, 2-12, 3-12 |
| midboss | 5 | 2 | 1-6, 2-6, 3-6, F-4 |
| boss | 8 | 3 | 1-B, 2-B, 3-B, F-B |

### 10.3 Resep (12) — semua gear sudah ada di `tuning.json` (42 item)

Tidak ada gear baru: art/nama/stat dipakai ulang. Helm diprioritaskan
karena paling langka dari drop (helm R 1/14 pool R, helm SR 1/8 pool SR,
helm SSR 1/6 pool SSR; baseline v3: 0 helm dari 39 drop).

| Resep | Gear hasil | Slot | Rarity | Biaya material | Gold |
| --- | --- | --- | --- | --- | --- |
| craft-iron-helm | Iron Helm | helm | R | 6 Kayu Duri + 4 Bijih Fajar | 60 |
| craft-thorn-dagger | Thorn Dagger | weapon | R | 6 Kayu Duri + 4 Bijih Fajar | 60 |
| craft-dawn-plate | Dawn Plate | armor | R | 6 Kayu Duri + 4 Bijih Fajar | 60 |
| craft-knight-helm | Knight Helm | helm | SR | 10 Bara Ember + 6 Bijih Fajar | 150 |
| craft-dawnbrand | Dawnbrand | weapon | SR | 10 Bara Ember + 6 Bijih Fajar | 150 |
| craft-hollow-aegis | Hollow Aegis | armor | SR | 10 Kristal Beku + 6 Bijih Fajar | 150 |
| craft-swift-charm | Swift Charm | acc | SR | 10 Kristal Beku + 6 Bijih Fajar | 150 |
| craft-crown-helm | Crown Helm | helm | SSR | 14 Kristal Beku + 8 Bijih Fajar | 300 |
| craft-dawnfang | Dawnfang | weapon | SSR | 14 Bara Ember + 8 Bijih Fajar | 300 |
| craft-aegis-of-dawn | Aegis of Dawn | armor | SSR | 14 Kristal Beku + 8 Bijih Fajar | 300 |
| craft-dawn-charm | Dawn Charm | acc | SSR | 14 Pecahan Void + 8 Bijih Fajar | 300 |
| craft-halo-circlet | Halo Circlet | helm | UR | 18 Pecahan Void + 10 Bijih Fajar | 500 |

### 10.4 Hitungan grind (replay yang dibutuhkan)

- R (6 material chapter): stage early Ch1 memberi 2 → **3 kemenangan** (+4 Bijih Fajar dari 4 kemenangan early, pas).
- SR (10 material chapter): stage mid Ch2/Ch3 memberi 3 → **4 kemenangan** (20 energy).
- SSR (14 material chapter): stage mid memberi 3 → **5 kemenangan** (25 energy).
- UR helm (18 Pecahan Void): stage Final early memberi 2 → **9 kemenangan**, stage mid Final memberi 3 → **6 kemenangan** (30–45 energy).
- Perbandingan harga: gear SSR di shop 450 gold; craft SSR 300 gold + material (~5 replay). Craft lebih murah dari shop tapi butuh waktu/energy — shop tetap relevan untuk yang tidak mau farming. Gear UR di shop 40 gems; craft UR 500 gold + material Final — jalur gold untuk UR helm tanpa gems.
- Gear hasil craft masuk `gearInv` lvl +0 (seperti drop/shop) dan bisa langsung dipasang di Equipment; upgrade +1..+5 tetap lewat Equipment dengan biaya gold yang sama.

### 10.5 Save & migrasi

Save v3: `save.materials{}` (sparse — kunci tak ada = 0) + `save.stats.crafts`
(counter). Save lama (v2/v3 tanpa field) → `materials = {}`, `crafts = 0`,
progres lain utuh. Material tampil di layar Tas (filter "Material") dengan
sumber chapter-nya.

---

## 11. RELIC UPGRADE +1..+3 — 9 Des 2026

Model artifact E7 (audit #18, antrean b). Tiap dari 9 relik bisa
ditingkatkan ke +1, +2, +3 dengan material crafting (§10) + gold.
Data: field baru per relik di `data/tuning.json` (6 relik Ch1) dan
`data/chapters.json` (3 relik Ch2/3/Final): `effect_kind`,
`effect_value` (level +0), `max_level: 3`, `upgrades[3]` berisi
`{level, stat_bonus, effect_value, effect_en/id, cost{gold, materials}}`.
Kode: `main.js` helper `relicLevel()`/`relicStatBonusAt()`/
`relicEffectValueAt()`/`doRelicUpgrade()` + modal `showRelicUpgradeModal()`
(lihat INTEGRATION-NOTES.md § "Relic Upgrade +1..+3").

### 11.1 Skala (sama untuk semua relik)

- **Stat:** `stat_bonus(level) = base × (1 + 0,5 × level)`, dibulatkan.
  Contoh: ATK 6 → 9 → 12 → 15; HP 25 → 38 → 50 → 63.
- **Efek numerik:** naik ~+50% per level, dibulatkan ke angka yang masuk
  akal per jenis efek (persen skill/crit/reduksi, HP heal/shield, MP).
- **Hollow Crown — PANTANGAN KERAS:** revive **TETAP 1× per battle dengan
  50% HP di semua level** (audit §2 #18). Yang naik hanya stat_bonus-nya
  (ATK 10→15→20→25, HP 30→45→60→75). Kode revive tidak disentuh.

### 11.2 Tabel upgrade per relik (stat + efek +0 → +1 → +2 → +3)

| Relik | `effect_kind` | Stat +0 → +1 → +2 → +3 | Efek +0 → +1 → +2 → +3 |
|---|---|---|---|
| Dawn Ember | `skill_pct` | ATK 6 → 9 → 12 → 15 | Skill +10% → +15% → +20% → +25% |
| Thorn Charm | `heal_on_kill` | DEF 6 → 9 → 12 → 15 | Heal saat bunuh 8 → 12 → 16 → 20 HP |
| Grove Seed | `shield_start` | HP 25 → 38 → 50 → 63 | Shield awal battle 15 → 23 → 30 → 38 |
| Wisp Lantern | `crit_vs_shadow` | SPD 4 → 6 → 8 → 10 | Crit vs Shadow +15% → +20% → +25% → +30% |
| Wolf Fang | `mp_on_basic` | ATK 4 → 6 → 8 → 10 | MP per serangan dasar +2 → +3 → +4 → +5 |
| Hollow Coin | `mp_discount` | MP 10 → 15 → 20 → 25 | Diskon MP skill 1 → 1 → 2 → 2 (min 1) |
| Cinder Heart | `skill_pct` | ATK 8 → 12 → 16 → 20 | Skill +12% → +18% → +24% → +30% |
| Frost Veil | `dmg_taken_pct` | HP 40 → 60 → 80 → 100 | Damage diterima −10% → −15% → −20% → −25% |
| Hollow Crown | `revive` | ATK 10 → 15 → 20 → 25, HP 30 → 45 → 60 → 75 | Revive 1× / 50% HP — TETAP di semua level |

Catatan: Hollow Coin naik diskon hanya di +2 (1→1→2→2) — diskon 3 MP
di +3 dinilai terlalu murah untuk skill murah (MP 8–10); sebagai ganti
stat MP-nya naik penuh tiap level. Dawn Ember +25% vs Cinder Heart +30%
di +3 menjaga jarak keduanya (Cinder tetap satu tingkat di atas Dawn,
seperti di +0: +12% vs +10%).

### 11.3 Tabel biaya per level (material chapter sumber + gold)

Material mengikuti chapter sumber relik: Ch1 = Thornwood, Ch2 = Ember
Coal, Ch3 = Frost Crystal, Final = Void Shard; semua level juga memakai
Dawn Ore (umum). Biaya naik per level; +3 paling mahal dan butuh material
chapter akhir untuk relik chapter akhir.

| Relik | Ke +1 | Ke +2 | Ke +3 | Total ke +3 |
|---|---|---|---|---|
| Dawn Ember / Thorn Charm / Grove Seed / Wisp Lantern / Wolf Fang / Hollow Coin (Ch1) | 100g + 4🌿 + 2⛏️ | 200g + 8🌿 + 4⛏️ | 350g + 12🌿 + 6⛏️ | 650g + 24🌿 + 12⛏️ |
| Cinder Heart (Ch2) | 150g + 4🔥 + 2⛏️ | 300g + 8🔥 + 4⛏️ | 500g + 12🔥 + 6⛏️ | 950g + 24🔥 + 12⛏️ |
| Frost Veil (Ch3) | 150g + 4❄️ + 2⛏️ | 300g + 8❄️ + 4⛏️ | 500g + 12❄️ + 6⛏️ | 950g + 24❄️ + 12⛏️ |
| Hollow Crown (Final) | 200g + 4🌑 + 2⛏️ | 400g + 8🌑 + 4⛏️ | 650g + 12🌑 + 6⛏️ | 1.250g + 24🌑 + 12⛏️ |

### 11.4 Hitungan grind (replay yang dibutuhkan)

Drop material per kemenangan (§10.2): early 2 chapter + 1 ore, mid 3 + 1,
late 3 + 2, midboss 5 + 2, boss 8 + 3 (tiap kemenangan 5 energy biasa /
10 boss — energy tidak dipakai upgrade itu sendiri).

- **+1 relik Ch1** (4🌿+2⛏️): 2 kemenangan stage early Ch1 (10 energy).
- **+3 penuh satu relik Ch1** (24🌿+12⛏️): ~12 kemenangan early Ch1
  (60 energy) atau ~8 kemenangan mid (40 energy).
- **+3 Cinder Heart** (24🔥+12⛏️): ~12 kemenangan early Ch2 / ~8 mid Ch2.
- **+3 Frost Veil**: sama, di Ch3.
- **+3 Hollow Crown** (24🌑+12⛏️): ~12 kemenangan early Final / ~8 mid
  Final (40–60 energy) — grind endgame yang pantas untuk relik final.
- **+3 semua 9 relik** (bila pemain mau): 8.050g + 144 material chapter +
  108 Dawn Ore ≈ 72 kemenangan early (360 energy ≈ 30 jam regen) atau
  ~48 kemenangan mid — target jangka panjang, bukan syarat tamat.
- **Tidak menggerus crafting:** satu resep SSR butuh 14 material chapter +
  300g; satu relik +3 butuh 24 material chapter + 650–1.250g. Total gold
  51 stage 10.025g (§7.6) menutup beberapa upgrade + beberapa craft
  sekaligus; pemain memilih prioritas, bukan kehabisan segalanya. Dawn Ore
  adalah satu-satunya material yang dipakai bersama (12 per relik +3,
  4–10 per resep) — drop 1–3 per kemenangan di semua chapter membuatnya
  mengalir terus tanpa menjadi bottleneck tunggal.

### 11.5 Dampak ke CP & balance

- Stat relik masuk `heroStats()` (stat efektif) → **CP naik otomatis**
  lewat rumus §8 tanpa perubahan rumus CP. Contoh: Thorn Charm +3 vs +0
  menambah DEF +9 → CP hero +54; satu set penuh 4 relik +3 vs +0
  menambah CP party ~+150–250 (tergantung stat) — cukup terasa sebagai
  progresi endgame, tidak cukup untuk menembus tembok §7 sendirian
  (F-B Minimal CP 5.200 vs UPG10 5.693 — relik +3 bukan jalan pintas).
- Efek battle (heal/shield/crit/reduksi/diskon) diskalakan proporsional
  dan semuanya sudah ada mekaniknya di +0 — tidak ada mekanik baru, tidak
  ada perubahan rumus damage; boss/miniboss §7 tidak diubah.
- Frost Veil +3 (−25% damage diterima) adalah reduksi terbesar; diimbangi
  biaya Ch3 + syaratnya (relik baru didapat setelah mengalahkan Frost
  Queen) — dipakai untuk Final, bukan untuk men-trivial-kan Ch3.

### 11.6 Save & migrasi

Save v3: `save.relicLevels{}` (sparse — kunci tak ada = +0) +
`save.stats.relicUpgrades` (counter). Save lama (v2/v3 tanpa field) →
`relicLevels = {}`, `relicUpgrades = 0`, level semua relik +0, progres
lain utuh. Level relik tampil di Equipment (`Nama +N`), Detail Hero
(`Relik: <Nama> +N`), dan Tas (filter Relik).

## 12. HOLLOW SPIRE — ENDLESS TOWER — 9 Des 2026

Model King's Tower (AFK Arena), audit E7 #19, antrean (c). Data:
`data/spire.json` (band, rotasi miniboss/boss, scaling, hadiah, rekomendasi).
Kode: `main.js` — helper `spireEnemiesFor()`/`spireStageDef()`/
`spireRewardFor()`/`tryEnterSpire()`, `SpireScene`, cabang Spire di
`BattleScene` (`create`/`buildUnits`/`victory`/`showEndOverlay`), tombol
"♜ Menara Hollow" di Hub (nav jadi 9 tombol: portrait 3×3, landscape 9×1).

### 12.1 Rumus scale per lantai

```
hpMul(f)  = 1.015^(f-1)      atkMul(f) = 1.018^(f-1)
defMul(f) = 1.01^(f-1)       SPD tidak di-scale
HP  = round(base_hp  × hpMul)   (+ bonus boss, lihat bawah)
ATK = round(base_atk × atkMul)  (+ bonus boss)
DEF = round(base_def × defMul)
```

Lantai boss (kelipatan 10) mendapat bonus tambahan **HP ×1,15, ATK ×1,15**;
lantai miniboss (kelipatan 5, bukan 10) tidak mendapat bonus — stat dasar
miniboss sudah besar. Komposisi **deterministik** (bukan RNG): musuh ke-i
lantai f = `pool[(f*5 + i*3) % pool.length]`; pengiring miniboss =
`pool[(f*5+3) % len]` dan `pool[(f*5+6) % len]` — lantai yang sama selalu
punya komposisi yang sama (adil untuk retry, bisa diverifikasi).

### 12.2 Komposisi lantai (musuh dipakai ulang — tidak ada musuh/art baru)

| Lantai | Jenis | Komposisi |
|---|---|---|
| 1–9 | Biasa (3 musuh) | Pool Ch2: dunewolf, cinderspawn, ember, hound |
| 10–14 | Biasa | Pool: frostwisp, glacierbone, cinderspawn, dunewolf |
| 15–19 | Biasa | Pool: frostwisp, glacierbone, hollowwisp |
| 20–29 | Biasa | Pool: hollowwisp, hollowshade, glacierbone |
| 30+ | Biasa | Pool: hollowshade, hollowwisp, frostwisp, glacierbone |
| kelipatan 5 (bukan 10) | Miniboss + 2 pengiring | Lantai 5: sandscout; lantai 15+: hollowknight |
| kelipatan 10 | Boss sendirian | Lantai 10: cinderking; 20: frostqueen; 30+: hollowking |

Jumlah musuh biasa **tetap 3** di semua lantai (bukan 3–5 seperti stage):
tiap musuh tambahan menaikkan damage masuk/ronde secara linear, dan di
lantai 20+ lima musuh berarti damage masuk ~430/ronde — tidak ada party
yang bertahan cukup lama untuk menghabisi total HP-nya.

**Yang sengaja TIDAK dipakai — dan kenapa:**
- Musuh biasa Ch1 (goblin/ember ATK 6–12) untuk lantai 1–4: memberi damage
  1/hit ke party DEF ~25 — lantai 1–4 akan jadi formalitas. Lantai 1–9
  memakai musuh Ch2 supaya lantai 1 winnable tapi tidak gratis.
- Frostwarden sebagai miniboss Spire: AoE 0,7x ke SEMUA hero tiap giliran —
  lantai miniboss jadi lebih sulit dari lantai boss. Scout Ch1 (200/20)
  sebaliknya terlalu lemah. Rotasi miniboss: sandscout (awal) → hollowknight.
- Thorn King sebagai boss lantai 10: base 900/52 terlalu lemah — dengan
  bonus boss pun fight-nya 5 ronde untuk UPG10. Boss mulai dari Cinder King.

### 12.3 Hitungan difficulty (model analitik, replikasi rumus damage §7.7)

Model: `dmg = max(1, ATK − DEF/2)` per hit; DPS party auto (FRESH5 165,
MID8 245, MID9 290, UPG10 345, UPG10+ 380); heal Mira ~22% giliran × 44%
HP maks; musuh biasa 1 hit/ronde, scout-family ×2/3 (Vanish buang 1/3
giliran), boss ~1,5 hit/ronde ×1,15 enrage + 2× Regrow. Margin =
(HP party + heal) / (damage masuk total). ≥1,15 menang nyaman, 1,0–1,15
marginal, <1,0 kalah. Dikalibrasi ke simulasi §7.7 (3-6 MID8: margin 0,95
≈ sim 56%). **Model ≠ game** — Auto-Battle adalah batas bawah; pemain
manual (focus fire, Guard, Potion) lebih kuat, jadi margin ~1,0–1,1
berarti "bisa menang dengan retry/strategi", bukan "mustahil".

| Lantai | Party | Margin | Artinya |
|---|---|---|---|
| 1 | FRESH5 (Lv5, baru tamat Ch1) | 2,71 | Menang nyaman — pintu masuk |
| 5 (miniboss) | MID8 | 2,63 | Menang; FRESH5 ~1,05 (tembok pertama untuk fresh) |
| 10 (boss) | MID8 / UPG10 | 1,16 / 1,92 | Butuh party ter-upgrade |
| 15 (miniboss) | UPG10 / MID9 | 1,09 / 0,79 | Butuh UPG10 (Lv10 + SSR +4) |
| 20 (boss) | UPG10+ / UPG10 | 1,06 / 0,88 | Butuh gear +5 / relik +3 |
| 22 (biasa) | UPG10+ | 1,51 | Lantai biasa lebih ringan dari lantai boss |
| 25 (miniboss) | UPG10+ | 0,75 | Tembok untuk semua party |
| 30 (boss) | UPG10+ | 0,72 | Tembok — lantai boss adalah dinding |
| 40 (boss) | UPG10+ | 0,50 | Praktis tidak bisa dimenangkan |

Praktis: party maksimal (Lv10 + gear +5 + relik +3) menembus sampai
~lantai 28, dengan lantai boss 20/30 sebagai dinding retry. Lantai 30+
adalah aspirasi prosedural, bukan target tamat.

### 12.4 Hadiah — sekali per lantai, tidak mengalahkan farming stage

| Hadiah pertama lantai f | Rumus | Contoh |
|---|---|---|
| Gold | `min(300, 30 + 12×(f−1))` | lt1 30g, lt10 138g, lt20 258g, lt23+ 300g |
| Gems | biasa 2 · miniboss 5 · boss 10 | lt1 2◆, lt5 5◆, lt10 10◆ |
| XP | `min(600, 60 + 25×(f−1))` | lt1 60, lt10 285, lt20 535 |
| Material | drop tier (biasa: early lt<10 / mid lt≥10; miniboss midboss; boss boss) + material band (lt1–9 ember-coal, lt10–19 frost-crystal, lt20+ void-shard) | lt1: 2🔥 + 1⛏️; lt10 (boss): 8❄️ + 3⛏️ |

**Ulangi lantai yang sudah diklaim:** gold 20% (min 5g), **gems 0**, XP
penuh, material drop penuh (seperti replay stage). Gear drop tetap berlaku
(60% biasa / 100% boss, tier dari `drop_tier`).

**Ekonomi — Spire tidak mengalahkan farming stage:** lantai 1–20 (hadiah
pertama) total gold 2.880 + gems 62 untuk 120 energy = **24 gold/energy**,
vs replay stage akhir (F-3: 350 gold / 5 energy = **70/energy**). Total
gems lantai 1–50 (hadiah pertama) = 155, vs 570 gems dari 51 stage.
Total XP lantai 1–20 = 5.950 (≈1.488 XP/hero) vs 14.765 XP dari 51 stage.

### 12.5 Rekomendasi CP/level per lantai (label, soft gate — bukan hard lock)

```
rec_cp(f)    = 2900 + 160×(f−1)     (lt1 2.900, lt10 4.340, lt20 5.940, lt25 6.740)
rec_level(f) = min(10, 5 + floor((f−1)/2))   (lt1 Lv5, lt11+ Lv10)
```

Kalibrasi: FRESH5 2.927 (lt1), MID8 4.529 (~lt10), MID9 4.904 (~lt13),
UPG10 5.693 (~lt18), UPG10+ ~6.050 (~lt20). Di atas lantai 20 rec_cp
melampaui CP maksimal realistis — label tetap tampil sebagai peringatan
jujur. Lantai boss/miniboss memakai label **"Minimal CP"** (seperti boss
stage); lantai biasa **"Disarankan: Lv X · CP Y"**. Tombol Main tetap
aktif di bawah target (soft gate).

### 12.6 Aturan main

- Lantai f bisa dimainkan bila `f ≤ highest+1`; sisanya terkunci (layar
  menampilkan 9 lantai terkunci ke depan). Tidak ada jalan pintas masuk —
  `tryEnterSpire` menolak lantai terkunci.
- Biaya masuk: lantai biasa 5 energy, miniboss/boss 10 (sama seperti
  stage). Retry dari layar defeat **GRATIS** (sudah dibayar saat masuk).
- Menang: `highest = max(highest, f)`; hadiah pertama diklaim sekali
  (`claimed[f] = true`). Kalah: tidak ada yang terbuka, tidak ada hadiah.
- Spire TIDAK masuk `cleared` (bukan stage chapter — tidak membuka chapter
  apa pun) dan TIDAK memberi relik/shard. `stats.wins`/`bossWins`/
  `flawlessWins` tetap naik seperti kemenangan stage.

### 12.7 Save & migrasi

Save v3: `save.spire = { highest: 0, claimed: {} }` (sparse — kunci tak
ada = belum diklaim). Save lama (v2/v3 tanpa field) → `highest 0`,
`claimed {}`, progres lain utuh (`migrateSave` + guard di `loadSave`
seperti `relicLevels`).

## 13. HARD MODE — 9–10 Des 2026

Model GDD §12 v3 + E7 audit #20. Data: `data/hardmode.json` (pengali,
hadiah, biaya energy, target rekomendasi). Kode: `main.js` — helper
`hardCfg()`/`hardEnemiesFor()`/`hardStageDef()`/`hardRewardFor()`/
`tryEnterStage(..., {hard})`, toggle di `ChaptersScene`, cabang Hard di
`BattleScene` (`create`/`buildUnits`/`victory`/`showEndOverlay`).

### 13.1 Definisi (ditetapkan worker Hard Mode, 9 Des 2026)

**Hard Mode = mode kesulitan kedua untuk 51 stage yang sudah ada.**
Toggle Normal/Hard di layar Chapter; stage Hard memakai musuh yang SAMA
dengan stat di-scale naik + hadiah lebih besar; progres Normal dan Hard
dicatat terpisah (`save.cleared` vs `save.clearedHard`); membuka Hard
sebuah stage mensyaratkan stage itu sudah selesai di Normal; syarat buka
chapter TIDAK berubah (Ch2 tetap butuh 1-B Normal, dst.). Tidak ada
stage/musuh/art baru. Mode aktif disimpan di `save.hardMode` (persist
setelah reload). Soft gate: tombol Main tetap aktif di bawah target CP.

### 13.2 Pengali stat (final v3 — lihat §13.6 untuk riwayat kalibrasi)

| Jenis musuh | HP | ATK | DEF | SPD |
|---|---|---|---|---|
| Biasa | ×1,7 | ×1,35 | ×1,25 | ×1,0 |
| Miniboss (bonus ×1,1 / ×1,0) | ×1,87 | ×1,35 | ×1,25 | ×1,0 |
| Boss (bonus ×1,0 / ×0,95) | ×1,7 | ×1,28 | ×1,25 | ×1,0 |

Contoh (Normal → Hard): dunewolf 210/52/9 → 357/70/11; Thorn King
900/52/14 → 1530/67/18; Cinder King 1400/58/20 → 2380/74/25; Frost
Queen 1800/72/24 → 3060/92/30; Hollow King 1900/70/24 → 3230/90/30;
Frostwarden 1150/78/30 → 2151/105/38; Hollow Knight 1250/95/26 →
2338/128/33. SPD tidak di-scale (urutan giliran stabil). Jumlah heal
Regrow boss (40/60/80/120, hardcode `main.js`) TIDAK berubah — tembok
boss dibangun lewat HP/ATK/DEF, bukan lewat heal.

### 13.3 Hadiah & biaya energy

| | Normal | Hard first-clear | Hard ulangi |
|---|---|---|---|
| Gold | 1× | **×2** | 20% dari gold Hard (min 5) |
| XP | 1× | **×2** | penuh (XP Hard) |
| Gems | 1× | **×2** (stage 10→20◆, boss 1-B/2-B 20→40◆, 3-B/F-B 30→60◆) | **0** |
| Material crafting | 1× | **×2** | ×1 (jumlah Normal) |
| Gear drop | 60% biasa / 100% boss | **sama** (tier sama — ekonomi SSR/UR tidak banjir) | sama |

Biaya masuk: stage biasa **8** (Normal 5), boss/miniboss **15**
(Normal 10). Retry dari layar defeat GRATIS (seperti Normal/Spire).
Total biaya 51 stage Hard sekali jalan = 40×8 + 11×15 = **485 energy**
(vs 310 Normal). Total hadiah first-clear Hard 51 stage: gold ~20.050,
gems ~1.140, XP ~29.530 — besar, tapi semuanya terkunci di balik
kemenangan Hard. Farming: replay Hard F-3 first-clear 700g/8 energy =
87,5/energy vs replay Normal F-3 350/5 = 70/energy; ulangi Hard turun
ke 20% gold, jadi replay Normal tetap jalur farming yang stabil.

### 13.4 Target CP/level Hard (label, soft gate)

Stage biasa: `rec_cp = round(rec_cp Normal × 1,3)`,
`rec_level = min(10, rec_level Normal + 2)`. Boss/miniboss:
`min_cp = round(min_cp Normal × 1,15)` (label WAJIB "Minimal CP"),
`rec_level = min(10, rec_level + 2)`. Contoh: F-B min_cp 5200 → 5980
(UPG10 5.693 di bawah, UPG10+ 6.062 di atas tipis — peringatan jujur);
1-B 3600 → 4140; 2-P rec_cp 3000 → 3900, rec_level 5 → 7.

### 13.5 Tampilan & aturan main

- Toggle Normal/Hard mengapit judul "CHAPTER" (tombol aktif emas,
  nonaktif gelap); baris stage menampilkan "· HARD" + angka Hard
  (target/reward/biaya); baris chapter menampilkan progres
  "✓ n/total · ★ h/total" (Normal + Hard); tiap baris stage menampilkan
  ✓ hijau (Normal selesai) dan ★ emas (Hard selesai) di kedua mode.
- Stage Hard terkunci menampilkan "🔒 Selesaikan di Normal dulu" +
  ikon gembok (tanpa tombol Main); `tryEnterStage` menolak masuk Hard
  yang terkunci dengan toast (tanpa potong energy).
- Battle Hard: judul bar atas "Stage X · HARD"; intro boss memakai
  target Minimal CP Hard; overlay victory menandai "✦ Hadiah pertama
  Hard!" atau "↻ Ulangi Hard — tanpa hadiah pertama". Tombol Lanjut /
  Ulangi / Coba Lagi tetap di mode yang sama (Hard → Hard; bila Hard
  stage berikut terkunci, toast syarat muncul).
- Menang Hard: `clearedHard[id] = true`, `stats.hardFirstClears +1`
  (hanya first-clear), `stats.hardWins +1`. `cleared`/`clearedCount`
  TIDAK disentuh, shard TIDAK diberikan ulang, relik TIDAK diberikan
  ulang (guard `includes` sudah ada). Kalah Hard: tidak ada yang
  terbuka, tidak ada hadiah.

### 13.6 Kalibrasi — tiga putaran uji Playwright (party UPG10+)

Party acuan: Kael/Lyra/Mira/Ryn Lv10, gear SSR +5 set Dawn 4-piece,
relik +3 (Kael thorn-charm, Lyra cinder-heart, Mira frost-veil,
Ryn dawn-ember), CP **6.062**, Auto-Battle (batas bawah — pemain manual
dengan Guard/Potion/Phoenix Feather/focus fire lebih kuat).

| Versi | Boss bonus | Miniboss bonus | Hasil auto UPG10+ |
|---|---|---|---|
| v1 | HP ×1,2 / ATK ×1,1 (HK 3876/104/30) | HP ×1,2 / ATK ×1,1 | F-B **0/3** (kalah 16/37/48 ronde) — GAGAL |
| v2 | HP ×1,1 / ATK ×1,0 (HK 3553/95/30) | sama | F-B **1/5** (menang 14rd; kalah 32/29/41/20rd), 3-B **0/2** (13/17rd), 3-6 **0/2** (19/20rd), 2-B 1/1 (12rd), F-4 1/1 (12rd) |
| **v3 (final)** | **HP ×1,0 / ATK ×0,95 (HK 3230/90/30)** | **HP ×1,1 / ATK ×1,0 (Warden 2151/105/38)** | **F-B 1/5 (menang 12rd; kalah 28/29/24/41rd), 3-B 0/2 (12/13rd), 3-6 2/2 (10rd flawless, 11rd), 2-B 1/1 (8rd), F-4 1/1 (24rd). Dengan relik Hollow Crown +3 di Lyra (revive 1×/battle — relik yang dimiliki semua pemain yang mencoba Hard F-B, karena didapat dari Normal F-B): F-B 1/3 (menang 13rd; kalah 33/21rd), 3-B 2/2 (9rd, 9rd flawless). Smoke final run4 (party + Hollow Crown, 5 ulangan F-B): F-B 4/5 (kalah 25rd; menang 13/12/8rd flawless/10rd). Total auto F-B: tanpa crown 2/10, dengan crown 5/8 (~63%).** |

Pelajaran v1→v2: fight boss Hard yang kalah berlarut 29–48 ronde —
party kehabisan daya dobrak sementara Regrow boss (120/4 giliran) +
stun menahan HP-nya; menurunkan ATK boss lebih efektif daripada
menurunkan HP (damage masuk/hero sepanjang fight adalah pembatas,
bukan panjang fight semata). v2→v3: Frostwarden AoE 0,7×116 juga
terlalu panas (3-6 0/2), jadi bonus miniboss ikut diturunkan.
**Catatan jujur:** angka ini dikalibrasi dari sedikit ulangan auto
(n=5 F-B, n=2 boss/miniboss lain) — win rate sebenarnya punya rentang
lebar; yang dibuktikan adalah "bisa ditamatkan party ter-upgrade penuh
dengan retry", bukan win rate pasti.

### 13.7 Save & migrasi

Save v3: `save.clearedHard{}` (sparse — kunci tak ada = belum selesai),
`save.hardMode` (bool, default false), `save.stats.hardWins` +
`save.stats.hardFirstClears` (counter, default 0). Save lama (v2/v3
tanpa field) → `clearedHard = {}`, `hardMode = false`, counter 0,
progres Normal utuh (`migrateSave` + guard di `loadSave` seperti
`spire`/`relicLevels`).

## 14. SKILL ENHANCEMENT +1..+3 — 9 Des 2026

Model E7 standar (audit #23, antrean d — sistem kelima setelah Crafting,
Relic upgrade, Hollow Spire, Hard Mode). Tiap skill tiap hero (110 hero ×
2 skill) bisa ditingkatkan ke +1, +2, +3 dengan material crafting (§10) +
gold. Data: `data/tuning.json` seksi `skill_enhance` (generik, tanpa data
per hero — `heroes.json` tidak disentuh). Kode: `main.js` helper
`skillLevel()`/`skillPotency()`/`skillEffMpCost()`/`skillEffCooldown()`/
`skillDuration()`/`skillEffectAt()`/`doSkillUpgrade()` + modal
`showSkillUpgradeModal()` (pola modal relik), tab SKILL Detail Hero,
`BattleScene.effMpCost()`/`executeSkill()`/`applySkill()` (lihat
INTEGRATION-NOTES.md § "Skill Enhancement +1..+3").

### 14.1 Efek per level (sama untuk semua skill)

| Level | Potency | MP cost | Cooldown | Durasi |
|---|---|---|---|---|
| Lv0 (dasar) | ×1,00 | base | base | base (2 giliran) |
| Lv1 | ×1,10 (+10%) | base | base | base |
| Lv2 | ×1,20 (+20%) | **−1** | base | **+1 giliran** (skill durasi) |
| Lv3 (maks) | ×1,30 (+30%) | **−1** (total −2 bila base CD 0) | **−1** (bila base CD > 0) | +1 giliran |

Potency = pengali semua angka skill: multiplier damage (dmg/aoe/drain),
`mult2` multiRandom, multiplier heal (heal/healBuff/cleanseHeal/healParty),
shield (ward/shieldSelf/shieldAll), `buffPct` (buffAtk/buffSpd),
`evasionPct` (evasion/evasionSelf), `regenPct` (regenParty/regenOne/
cleanseRegen), `revivePct` (revive). `mpGain` (mpParty/buffSpd/regen)
naik +1/level (5 → 6 → 7 → 8). Durasi +1 mulai Lv2 hanya untuk skill
durasi: buffDefParty/buffDefSelf, debuffAll, debuffSpdOne (2 → 3 giliran;
defUp ward/shield tetap 2 giliran — yang naik hanya shield-nya).
`cleanse` murni tidak punya angka — yang naik hanya MP/CD-nya.
Contoh: Ember Slash (Kael) 150% → 165% → 180% → 195%, 8 MP → 8 → 7 →
6 MP (CD 0); Rallying Cry 12 MP/CD 3 → ATK +30% → +33% → +36% → +39%,
12 MP → 12 → 11 MP, CD 3 → 3 → 2; Healing Light (Mira) 40% → 44% →
48% → 52% HP maks; Phoenix Vow (Aurel, revive) 60% → 66% → 72% → 78% HP.

### 14.2 Tabel biaya per level (material chapter sesuai rarity + gold)

Material mengikuti rarity hero (bukan chapter): N/R = Thornwood (Ch1),
SR = Ember Coal (Ch2), SSR = Frost Crystal (Ch3), UR = Void Shard
(Final); semua level juga memakai Dawn Ore (umum). Biaya naik per level.

| Rarity | Ke +1 | Ke +2 | Ke +3 | Total ke +3 |
|---|---|---|---|---|
| N (40 hero) | 40g + 2🌿 + 1⛏️ | 80g + 4🌿 + 2⛏️ | 150g + 6🌿 + 3⛏️ | 270g + 12🌿 + 6⛏️ |
| R (30 hero) | 60g + 3🌿 + 2⛏️ | 120g + 5🌿 + 3⛏️ | 220g + 8🌿 + 4⛏️ | 400g + 16🌿 + 9⛏️ |
| SR (20 hero) | 100g + 3🔥 + 2⛏️ | 200g + 6🔥 + 3⛏️ | 350g + 9🔥 + 5⛏️ | 650g + 18🔥 + 10⛏️ |
| SSR (15 hero) | 150g + 4❄️ + 2⛏️ | 300g + 8❄️ + 4⛏️ | 500g + 12❄️ + 6⛏️ | 950g + 24❄️ + 12⛏️ |
| UR (5 hero) | 200g + 4🌑 + 2⛏️ | 400g + 8🌑 + 4⛏️ | 650g + 12🌑 + 6⛏️ | 1.250g + 24🌑 + 12⛏️ |

### 14.3 Hitungan grind (replay yang dibutuhkan)

Drop material per kemenangan (§10.2): early 2 chapter + 1 ore, mid 3 + 1,
late 3 + 2, midboss 5 + 2, boss 8 + 3 (tiap kemenangan 5 energy biasa /
10 boss — energy tidak dipakai upgrade itu sendiri).

- **+1 satu skill SSR** (4❄️ + 2⛏️): 2 kemenangan mid Ch3 (10 energy).
- **+3 satu skill SSR** (24❄️ + 12⛏️): 8 kemenangan mid Ch3 (24❄️ +
  8⛏️) + 2 kemenangan late Ch3 (4⛏️) = **~10 kemenangan Ch3
  (~50 energy)**.
- **+3 satu skill SR** (18🔥 + 10⛏️): ~6 kemenangan mid Ch2 + ~2 late
  Ch2 (~40 energy). **+3 satu skill N/R**: ~6 kemenangan early/mid Ch1
  (~30 energy). **+3 satu skill UR** (24🌑 + 12⛏️): ~10 kemenangan
  Final (~50 energy).
- **Party utama penuh (4 SSR × 2 skill) ke +3**: 192❄️ + 96⛏️ + 7.600g
  ≈ 64 kemenangan mid Ch3 (frost) + ~32 kemenangan tambahan untuk ore
  ≈ **80–96 kemenangan Ch3, ~400–480 energy ≈ 33–40 jam regen** —
  target endgame jangka panjang, bukan syarat tamat. Lv1 keempat skill
  utama hanya 600g + 16❄️ + 8⛏️ (~8 kemenangan Ch3).
- **Tidak menggerus crafting/relic:** total satu skill SSR +3 (950g +
  24❄️ + 12⛏️) SAMA PERSIS dengan satu relik Frost Veil +3 (§11.3);
  satu resep SSR butuh 14 material chapter + 300g. Total gold 51 stage
  10.025g (§7.6) menutup beberapa upgrade + beberapa craft + beberapa
  relik sekaligus; pemain memilih prioritas. Dawn Ore satu-satunya
  material bersama (12 per skill +3, 12 per relik +3, 4–10 per resep)
  — drop 1–3 per kemenangan di semua chapter membuatnya mengalir terus
  tanpa menjadi bottleneck tunggal. Total bila pemain memaksimalkan
  SEMUA skill (110 hero × 2 skill): ~140.000g + ribuan material —
  sengaja mustahil dalam waktu singkat; cap +3 per skill yang
  membatasi, bukan total grind.

### 14.4 Dampak ke balance & CP

- **CP TIDAK naik dari skill upgrade** — rumus CP §8 hanya memakai stat
  efektif (HP/ATK/DEF/SPD/MP/Lv); potency skill tidak masuk stat, jadi
  Minimal CP boss (§8.3/§13.4) tidak berubah dan skill +3 bukan jalan
  pintas melewati gate CP. Yang naik adalah damage/heal efektif di
  battle.
- **Damage:** +30% damage skill di Lv3. Skill dipakai ~45% aksi di
  Auto (sisanya serangan dasar) → total DPS party naik ~+13,5% bila
  semua skill +3. F-B (6 ronde baseline §7.7) diperkirakan ~5 ronde —
  terasa, tidak men-trivial-kan boss. Angka musuh/boss §7 TIDAK diubah.
- **Heal:** Mira 40% → 52% HP maks di Lv3 membantu survivability di
  Hard Mode; bukan jalan pintas (boss Hard tetap memukul lebih keras,
  §13.6).
- **MP/CD:** skill murah (MP 6–8, CD 0) jadi 2 MP lebih murah di Lv3;
  skill CD 3 jadi CD 2 — rotasi buff/debuff lebih rapat, bukan spam
  tanpa jeda (cooldown tetap ada).
- Tidak ada mekanik baru: semua efek memakai jalur `applySkill` yang
  sudah ada; tidak ada perubahan rumus damage (`dealDamage` tidak
  disentuh), tidak ada musuh/stage/art baru, rarity hero tidak berubah.

### 14.5 Tampilan & aturan main

- Tab SKILL Detail Hero: tiap skill 2 baris — nama + "LvN", lalu efek
  ringkas "Dmg 150%→165% · 8 MP · ⬆Lv1 ❄4 · ⛏2 · 150g" (satu baris di
  390px; CD tidak ditulis di baris — ada di modal + tombol battle).
  Ketuk baris → modal detail + upgrade (pola modal relik): deskripsi,
  efek sekarang → berikut, MP/CD sekarang → berikut, biaya have/need
  (merah bila kurang + baris "KURANG: …"), tombol Upgrade (nonaktif
  bila bahan kurang / sudah +3), dialog konfirmasi (YA/TIDAK) sebelum
  upgrade. Setelah upgrade, tab di-restart: level + efek baru langsung
  terlihat dan berlaku di battle berikutnya.
- Battle: tombol skill menampilkan "Nama LvN" + MP efektif; cut-in
  skill menampilkan "Nama LvN"; MP cost + cooldown efektif dipakai
  `effMpCost()`/`executeSkill()` (termasuk diskon relik Hollow Coin
  yang tetap dihitung di atas MP efektif skill).

### 14.6 Save & migrasi

Save v3: `save.skillLevels{}` (sparse — `skillLevels[heroId] =
[lvSkill0, lvSkill1]`, kunci tak ada = Lv0) + `save.stats.skillUpgrades`
(counter). Save lama (v2/v3 tanpa field) → `skillLevels = {}`,
`skillUpgrades = 0`, semua skill Lv0, progres lain utuh (`migrateSave`
+ guard di `loadSave` + clamp 0..3, seperti `relicLevels`).

## 15. PAIR AFFINITY — 9–10 Des 2026

Model Fire Emblem (audit E7 #22, antrean d — sistem keenam setelah
Crafting, Relic upgrade, Hollow Spire, Hard Mode, Skill Enhancement).
Data: `data/affinity.json` (13 pasangan). Kode: `main.js` — helper
`affinityPairs()`/`affinityActivePairs()`/`affinityActiveFor()`/
`affinityStats()`/`affinityBonusText()`, `BattleScene.buildUnits()`
(stat efektif + penanda ♥), tab ♥ Affinity + one-liner di Detail Hero,
baris affinity + badge ♥ di Roster (lihat INTEGRATION-NOTES.md
§ "Pair Affinity").

### 15.1 Definisi (ditetapkan worker ini)

**Pair Affinity = pasangan hero tertentu memberi bonus saat keduanya ada
di party battle yang sama.** Audit §2 #22 mengusulkan rank C/B/A (syarat
battle bersama + bonus per rank + dialog per rank + `save.affinity`);
tugas worker ini mengizinkan versi komposisional — yang dibangun adalah
versi itu: **TIDAK ada rank, TIDAK ada progres/level affinity, TIDAK ada
field save baru.** Bonus murni diturunkan dari komposisi party, jadi
save lama tidak butuh migrasi apa pun (tidak ada yang bisa hilang).
Bila Zulfan kelak meminta rank/progres, data ini tinggal ditambah field
rank — helper `affinityActivePairs()` adalah satu-satunya tempat yang
perlu tahu soal rank.

### 15.2 Tabel pasangan (13) — nama + bonus + alasan cerita

Bonus: **+5% satu stat** (ATK/DEF/HP) atau **SPD +2 flat**. SPD memakai
flat, bukan %, karena +5% pada SPD 9–14 membulat ke +0 (9×1,05 = 9,45
→ 9) — bonusnya tidak terlihat sama sekali. Semua pasangan memakai hero
yang sudah ada di `heroes.json`; tidak ada hero/art baru.

**Hero utama (6 — semua kombinasi 4 hero utama):**

| Pasangan | Nama | Bonus | Alasan cerita (dari `heroes.json` / `story.json` bond scenes) |
|---|---|---|---|
| Kael + Lyra | Sumpah & Ramalan / Oath & Prophecy | ATK +5% | Bond scene Lyra "The Last Page": Lyra memikul baris terakhir ramalan sendirian sampai Kael berkata "kita putuskan bersama" |
| Kael + Mira | Lilin & Pedang / Candle & Sword | HP +5% | Bond scene Kael "The Guard's Oath" (Mira menjaga sumpah Kael) + Mira "A Small Light" (Kael melindungi sumbu lilin Mira dengan tangan) |
| Kael + Ryn | Penjaga & Pembelot / Guard & Defector | DEF +5% | Mantan penjaga kota + mantan pencuri Thorn Court — dua penjaga dari sisi berlawanan |
| Lyra + Mira | Halaman & Cahaya / Page & Light | SPD +2 | Cendekiawan terakhir Dawn Archive + penyembuh berlilin kecil — ramalan dibaca dalam cahaya yang tak pernah padam |
| Lyra + Ryn | Badai & Bayangan / Storm & Shadow | ATK +5% | Dua hero tercepat party (SPD 20/32): Gale Burst + Smoke Veil |
| Mira + Ryn | Lilin & Bayangan / Candle & Shadow | HP +5% | Ryn tak percaya siapa pun tapi selalu muncul; Mira menjaga satu lilin menyala untuknya |

**Roster (7 — tautan eksplisit di backstory):**

| Pasangan | Nama | Bonus | Alasan cerita |
|---|---|---|---|
| Kael + Elara | Darah & Duri / Blood & Thorn | ATK +5% | Adik-beradik: Kael bertarung membawa Elara pulang, bukan balas dendam; Elara melawan Hollow dari dalam kegelapan |
| Aldric + Kael | Dua Sumpah / Two Oaths | DEF +5% | Aldric komandan terakhir pengawal First Knight yang menjaga sumpahnya 1.000 tahun; Kael penjaga kota yang bersumpah membawa pulang adiknya |
| Aurel + Lyra | Bara Terakhir / Last Ember | ATK +5% | Aurel membawa bara terakhir Dawn Crystal di dadanya; Lyra tahu di mana Dawn Shard jatuh |
| Mira + Brigid | Dua Lilin / Two Candles | HP +5% | Keduanya menjaga satu lilin tetap menyala (Mira: "seseorang harus menjaga lilin tetap menyala"; Brigid: satu lilin sepanjang Kehancuran) |
| Mira + Seren | Dua Penyembuh / Two Healers | HP +5% | Pendeta cahaya desa + pendeta pasang kuil tenggelam — laut mengembalikan Seren agar ia bisa mengembalikan orang lain, seperti Mira |
| Ryn + Nia | Dua Pencuri / Two Thieves | SPD +2 | Keduanya hanya mencuri dari Thorn Court (Nia mengembalikan separuh pada yang miskin) |
| Bram + Ansel | Bengkel & Murid / Forge & Apprentice | DEF +5% | Pande desa + muridnya yang menyelesaikan pedang terakhir gurunya di bengkel yang terbakar |

### 15.3 Aturan penumpukan — greedy matching (maks 1 pasangan per hero)

Pasangan diproses **urut prioritas (urutan array `pairs` di JSON:
6 pasangan utama dulu, lalu 7 roster)**. Satu pasangan AKTIF hanya bila
kedua heronya ada di party battle DAN keduanya belum terikat pasangan
berprioritas lebih tinggi di party itu. **Tiap hero mendapat bonus dari
MAKSIMAL SATU pasangan per battle** — tidak ada penumpukan tak terbatas.

Contoh terverifikasi (smoke test, Lv1 tanpa gear):

| Party | Pasangan aktif | Yang TIDAK aktif (dan kenapa) |
|---|---|---|
| Kael+Lyra+Mira+Ryn | Kael+Lyra (ATK +5%), Mira+Ryn (HP +5%) | Kael+Mira, Kael+Ryn, Lyra+Mira, Lyra+Ryn — Kael/Lyra sudah terikat |
| Kael+Lyra+Mira+Elara | Kael+Lyra saja | Kael+Mira, Kael+Elara — Kael sudah terikat; Mira & Elara tanpa bonus |
| Kael+Elara+Bram+Ansel | Kael+Elara (ATK +5%), Bram+Ansel (DEF +5%) | Aldric+Kael — Kael sudah terikat (di party ini Aldric tidak ada) |
| Kael+Bram+Ansel+Dain | Bram+Ansel saja | Kael tanpa bonus (ATK kembali 18) |

### 15.4 Dampak ke balance & CP

- **CP TIDAK naik dari affinity** (keputusan eksplisit, bukan kelalaian).
  Alasan: (1) rumus CP §8 memakai stat efektif `heroStats()` yang
  per-hero, sedangkan affinity bergantung pada komposisi party — CP hero
  tidak bisa mewakili bonus yang ada-tidak-ada tergantung pasangannya;
  (2) Minimal CP boss §8.3/§13.4 dikalibrasi tanpa affinity — menaikkan
  CP diam-diam akan menggeser gate; (3) preseden Skill Enhancement
  §14.4: potency skill juga tidak masuk CP. Implementasi: `heroCP()`
  memakai `heroStats()` tanpa affinity; hanya `BattleScene.buildUnits()`
  (lewat `affinityStats()`) dan tampilan Detail Hero yang memakai stat
  ber-affinity.
- **Setara CP bila dihitung (untuk ukuran, bukan yang berlaku):**
  party UPG10 (§7.3) — Kael ATK 73→77 (+24 CP), Lyra ATK 94→99
  (+30 CP), Mira HP 275→289 (+14 CP), Ryn HP 217→228 (+11 CP) =
  **+79 CP party** (5.693 → 5.772). MID9 4.904 → 4.983 — tetap di bawah
  Minimal CP F-B 5.200. Jadi kalaupun dihitung pun tidak menembus
  tembok; tidak dihitung supaya gate tidak bergerak diam-diam.
- **Dampak battle:** hanya 2 dari 4 hero menaikkan ATK (+5%),
  2 menaikkan HP (+5%) — DPS party naik ~+2–3%, survivability naik
  sedikit. Jauh di bawah bonus gear (senjata SSR +4 ≈ +38% ATK;
  set Dawn 4-piece HP +15%) dan relik +3. Angka musuh/boss §7 dan
  Hard Mode §13 TIDAK diubah; kalibrasi Hard F-B (§13.6, auto ~63%
  dengan Hollow Crown) tidak terbalik oleh +2–3% DPS.
- **Bonus terlihat:** stat efektif naik di battle (unit `atk`/`maxHp`
  di `buildUnits`) dan di Detail Hero tab STAT (angka sudah termasuk
  bonus saat aktif) + penanda ♥ di nama hero battle.

### 15.5 Tampilan & aturan main

- Roster: baris emas satu baris di bawah CP Party —
  "♥ Kael+Lyra ATK +5% · Mira+Ryn HP +5%" (maks 2 pasangan aktif
  untuk party 4 hero, jadi satu baris 12px cukup di 390); badge ♥ emas
  di bawah ★ pada sel grid hero yang pasangannya aktif; di mode Susun
  Party, "♥" menempel di nama baris party ("1. Kael ♥").
- Detail Hero: tab STAT menampilkan angka sudah termasuk bonus +
  one-liner emas "♥ Sumpah & Ramalan — ATK +5% · AKTIF" (atau
  "♥ … — butuh <partner> di party · +N" bila tidak aktif); tab ke-4
  "♥ Affinity" menampilkan semua pasangan hero itu (nama + bonus +
  ✓ AKTIF / butuh partner + deskripsi pasangan aktif).
- Battle: nama hero yang pasangannya aktif mendapat "♥" ("KAEL ♥");
  stat efektif (ATK/HP) sudah termasuk bonus. Tidak ada penanda
  khusus di layar victory/defeat (bonus sudah tercermin di stat).
- Tidak ada biaya, tidak ada energy, tidak ada material — affinity
  murni komposisi party; ganti party → bonus berubah seketika.

### 15.6 Save & migrasi

**Tidak ada field save baru.** Affinity murni diturunkan dari
`save.party` + `save.owned` — save lama (v1/v2/v3) langsung mendapat
fitur ini tanpa migrasi, tanpa kehilangan progres (save tetap v3).
`migrateSave`/`loadSave` tidak disentuh.

## 16. HUNT — PERBURUAN BOSS — 10 Des 2026

Model Epic Seven Hunt (Wyvern/Golem/Banshee), audit E7 #27, antrean d —
sistem ketujuh setelah Crafting, Relic upgrade, Hollow Spire, Hard Mode,
Skill Enhancement, Pair Affinity. Data: `data/hunt.json` (4 Hunt).
Kode: `main.js` — helper `huntList()`/`huntDef()`/`huntUnlocked()`/
`huntClearsToday()`/`huntCapReached()`/`huntStageDef()`/`tryEnterHunt()`,
`HuntScene`, cabang Hunt di `BattleScene` (`create`/`victory`/
`showEndOverlay`), tombol "🎯 Berburu" di Hub (nav jadi 10 tombol:
portrait 3×4, landscape 10×1).

### 16.1 Definisi (ditetapkan worker ini)

**Hunt = pertarungan boss berulang yang memberi material crafting +
gear.** Audit §2 #27 mengusulkan "stage khusus berotasi per hari" —
yang dibangun adalah versi tanpa rotasi harian (keempat Hunt selalu
tersedia bila syarat bukanya terpenuhi; rotasi akan membuat satu Hunt
tidak bisa dimainkan berhari-hari dan mempersulit farming material
chapter tertentu). Pembatas ekonomi adalah **energy (10/masuk) +
batas harian 3 kemenangan per Hunt per hari** — bukan rotasi. Bila
Zulfan kelak meminta rotasi, `data/hunt.json` tinggal ditambah field
hari aktif; helper `huntUnlocked()` adalah satu-satunya tempat yang
perlu tahu soal rotasi.

### 16.2 Tabel Hunt (4) — boss dipakai ulang apa adanya + 2 pengiring

Boss memakai **stat normal boss itu, TANPA scaling** (angka di
`tuning.json` / `chapters.json` — bukan angka baru); pengiring adalah
musuh biasa chapter yang sama (stat dasar juga). Tidak ada musuh/art/
stage baru. Jumlah heal Regrow boss (40/60/80/120, hardcode `main.js`)
tidak berubah. Fight Hunt sedikit lebih berat dari stage boss-nya
(total HP + pengiring) dengan label Minimal CP yang sama.

| Hunt | Boss + pengiring | Total HP | Syarat buka | Minimal CP | Gold / XP per menang |
|---|---|---|---|---|---|
| Perburuan Duri (`thorn`, earth/Ch1) | Thorn King 900/52/14/10 + 2× Thornarcher 38/12/3/9 | 976 | clear 1-B | 3.600 | 150g / 220 XP |
| Perburuan Bara (`ember`, fire/Ch2) | Cinder King 1400/58/20/13 + 2× Cinderspawn 205/54/9/13 | 1.810 | clear 2-B | 4.500 | 290g / 430 XP |
| Perburuan Beku (`frost`, water/Ch3) | Frost Queen 1800/72/24/15 + 2× Frostwisp 300/60/10/13 | 2.400 | clear 3-B | 4.800 | 430g / 630 XP |
| Perburuan Hollow (`void`, void/Final) | Hollow King 1900/70/24/18 + 2× Hollowshade 500/84/13/13 | 2.900 | clear F-B | 5.200 | 585g / 860 XP |

Gold/XP = gold/XP stage boss itu (1-B 150/220, 2-B 290/430, 3-B
430/630, F-B 585/860 — angka aktual di `tuning.json`/`chapters.json`).
Minimal CP = Minimal CP stage boss itu (§8.3). Label WAJIB
"Minimal CP" (soft gate — tombol tetap aktif di bawah target, seperti
boss stage). Syarat buka mengikuti progres Normal (bukan Hard):
Hunt terbuka bila stage boss chapter itu sudah selesai di Normal.

### 16.3 Hadiah per kemenangan

| Hadiah | Jumlah | Keterangan |
|---|---|---|
| Material crafting | **8 material chapter + 3 Dawn Ore** | Tier `boss` (`crafting.json` drop_table) — sama seperti menang stage boss; deterministik, tanpa RNG |
| Gear | **100% drop, pool SSR** | Aturan drop yang sudah ada (`dropChance` boss = 1, tier `boss` → SSR); gear masuk `gearInv` Lv +0 seperti drop biasa |
| Gold / XP | lihat tabel §16.2 | Sama seperti stage boss itu |
| Gems | **10◆ HANYA kemenangan pertama per Hunt** (sekali selamanya); ulangi = **0** | Dibekukan di `huntStageDef` saat masuk (seperti Spire); total gems Hunt selamanya = 40◆ |

Yang TIDAK diberikan Hunt: relik (tidak ada `relicSourceForStage`
untuk id `H-*`), shard (`shardForStage('H-*')` = null), progres
`cleared`/`clearedCount` (Hunt bukan stage chapter — tidak membuka
chapter apa pun). `stats.wins`/`bossWins`/`flawlessWins` tetap naik
seperti kemenangan stage/boss biasa.

### 16.4 Aturan main

- Biaya masuk **10 energy** (biaya boss — `stageEnergyCost` membaca
  `boss: true` pada stage sintetis Hunt). Retry dari layar defeat
  **GRATIS** (`free: true` — percobaan itu sudah dibayar saat masuk).
- **Batas harian: 3 kemenangan per Hunt per hari** (tanggal UTC,
  konvensi yang sama dengan quest harian — `questDayKey()`).
  Cap menghitung KEMENANGAN, bukan percobaan: kalah tidak memakai
  jatah; retry gratis setelah kalah juga tidak memakai jatah. Saat
  3/3, tombol Main diganti teks `3/3` (tidak ada tombol) dan percobaan
  masuk ditolak dengan toast — tanpa potong energy.
- Masuk dari layar Hunt → battle boss seperti battle biasa (Auto/
  Manual, overlay intro boss dengan "Minimal CP: X · CP kamu: Y").
  Judul bar atas battle: "Buru · <nama boss>" (pendek — label energy
  di tengah layar 390 tidak boleh tertabrak).
- Layar Hunt menampilkan per Hunt: nama + boss, musuh (boss +
  pengiring ×N), total HP + ATK maks + biaya ⚡10 + ⬡ SSR, hadiah
  (★ = kemenangan pertama +10◆, ↻ = ulangi +XP), "Minimal CP: X ·
  Hari ini n/3" (+ ⚠ merah bila CP di bawah minimal), syarat buka
  bila terkunci ("🔒 Kalahkan Stage X-B dulu"), dan ringkasan
  "Hari ini: n/12 kemenangan" di atas daftar.
- Layar victory Hunt: tombol ULANGI (masuk lagi — bayar 10 energy,
  bila cap belum tercapai) + TAVERN; tidak ada tombol LANJUT (bukan
  stage chapter). Layar defeat: COBA LAGI (gratis) + TAVERN.

### 16.5 Perbandingan ekonomi — Hunt vs replay stage (angka per energy)

Pembatas Hunt adalah cap harian + energy; per-menang Hunt disetel
**setara replay stage boss** (bukan lebih baik), supaya Hunt menjadi
rutinitas harian yang efisien — bukan mesin farm tanpa batas:

| Sumber (per kemenangan) | Material chapter / energy | Dawn Ore / energy | Gold / energy | Gems |
|---|---|---|---|---|
| Hunt (10 energy) | **8/10 = 0,80** | **3/10 = 0,30** | 15–58,5 (36,4 rata-rata 4 Hunt) | 0 (10◆ sekali selamanya) |
| Replay stage boss (10 energy) | 8/10 = 0,80 | 3/10 = 0,30 | 15–58,5 (sama) | **20–30◆ tiap menang** |
| Replay stage mid (5 energy) | 3/5 = 0,60 | 1/5 = 0,20 | ~40–70 | 10◆ tiap menang |
| Replay stage early (5 energy) | 2/5 = 0,40 | 1/5 = 0,20 | ~8–20 | 10◆ tiap menang |
| Replay stage akhir F-3 (5 energy) | 3/5 = 0,60 | 2/5 = 0,40 | **70** | 10◆ tiap menang |

- **Material:** Hunt = replay boss (0,80/energy — laju terbaik yang
  sudah ada), tapi **dibatasi 12 kemenangan/hari** (maks 96 material
  chapter + 36 Dawn Ore untuk 120 energy). Di atas 12 kemenangan/hari,
  pemain yang farming material HARUS memakai replay stage — Hunt tidak
  pernah menggantikan replay stage sebagai bulk farm. Regen harian 288
  energy: Hunt penuh hanya memakai 120 (42%).
- **Gold:** Hunt maks 4.365g/hari (3×(150+290+430+585)) = 36,4/energy
  — JAUH di bawah replay F-3 (70/energy). Hunt bukan mesin gold.
- **XP:** Hunt = XP stage boss itu (53,5 XP/energy rata-rata 4 Hunt)
  — sama seperti replay boss, dibatasi cap.
- **Gems:** Hunt memberi 40◆ SELAMANYA (10×4 kemenangan pertama),
  0 pada ulangi — sementara replay boss memberi 20–30◆ tiap menang
  tanpa batas. Hunt bukan sumber gems.
- **Gear:** Hunt = replay boss (100% SSR per menang). Bedanya hanya
  cap: maks 12 gear SSR/hari dari Hunt (120 energy) vs replay boss
  tanpa batas. Gear SSR dari Hunt tidak membanjiri ekonomi melebihi
  yang sudah bisa didapat dari replay boss hari ini.
- **Dampak ke crafting/relic/skill:** satu hari penuh Hunt (96
  chapter + 36 ore) ≈ 6 resep SSR (14 chapter + 8 ore — ore yang
  membatasi: 36 ore ≈ 4 resep) atau ≈ 3 relik/skill +3 (24 chapter +
  12 ore). Total +3 semua 9 relik butuh 144 chapter + 108 ore
  (§11.4) — ore-nya saja butuh 3 hari Hunt penuh, sama seperti
  ~540 energy replay mid (45 jam regen). Hunt mempercepat rutinitas
  harian, tidak memangkas grind jangka panjang: pemain tetap memilih
  prioritas (craft vs relik vs skill), karena ketiganya memakai
  material yang sama dan Dawn Ore tetap menjadi satu-satunya material
  bersama.

### 16.6 Hitungan difficulty (kualitatif — bukan simulasi Monte Carlo)

Fight Hunt = boss stage + 2 pengiring: total HP +8% (Thorn) sampai
+53% (Void) dari boss sendirian, dan pengiring menambah damage masuk
~2×(ATK pengiring − DEF/2) per ronde (Thornarcher ~1–2/hit ke party
DEF ~60; Cinderspawn ~24–33/hit ke MID8; Frostwisp ~30–40/hit;
Hollowshade ~54–63/hit ke MID8). Party yang baru saja mengalahkan
boss itu (CP di atas Minimal CP) memenangkan Hunt-nya dengan 1–3
ronde lebih lama dari stage boss; party di bawah Minimal CP
diperingatkan dan kemungkinan besar kalah (pengiring mempercepat
kekalahan itu). Terverifikasi Playwright: party UPG10+ menang Thorn
Hunt 3–4 ronde via Auto (3/3); party Lv1 (fresh, tanpa gear/relik)
kalah Thorn Hunt 7 ronde via Auto. Tidak ada simulasi Monte Carlo
khusus Hunt — kalibrasi boss-nya sendiri sudah ada di §7.7, dan
pengiringnya memakai musuh biasa yang sama (tanpa scaling).

### 16.7 Save & migrasi

Save v3: `save.hunt = { date: '', clears: {}, firstClears: {} }`
(`clears` = kemenangan hari ini per Hunt, direset tiap ganti tanggal
UTC; `firstClears` = kemenangan pertama per Hunt, sekali selamanya)
+ `save.stats.huntWins` + `save.stats.huntFirstClears` (counter).
Save lama (v2/v3 tanpa field) → `hunt = { date: '', clears: {},
firstClears: {} }`, counter 0, progres lain utuh (`migrateSave` +
guard di `loadSave` seperti `spire`/`clearedHard`).

## 17. EXPEDITION — PENGIRIMAN HERO BERJANGKA — 10 Des 2026

Model Epic Seven Expedition (dispatch), audit E7 #28, antrean d —
sistem kedelapan setelah Crafting, Relic upgrade, Hollow Spire, Hard
Mode, Skill Enhancement, Pair Affinity, Hunt. Data:
`data/expedition.json` (4 ekspedisi, maks 2 slot). Kode: `main.js` —
helper `expeditionList()`/`expeditionDef()`/`expeditionUnlocked()`/
`expeditionHeroBusy()`/`expeditionCanDispatch()`/`expeditionStart()`/
`expeditionClaim()`/`fmtExpDuration()`/`fmtHMS()`, `ExpeditionScene`,
tombol "🧭 Ekspedisi" di Hub (nav jadi 11 tombol: portrait 3×4,
landscape 11×1), kunci party di `HeroDetailScene` (tab GEAR) + badge
🧭 di `RosterScene` (lihat INTEGRATION-NOTES.md § "Expedition").

### 17.1 Definisi (ditetapkan worker ini)

**Expedition = kirim hero roster yang TIDAK dipakai di party battle
untuk misi berjangka (timer nyata, jalan walau game ditutup), lalu
ambil hadiah saat mereka kembali.** Audit §2 #28 mengusulkan "tabel
misi (durasi + hadiah + syarat hero)" + "hero yang ekspedisi harus
dikunci dari party" — yang dibangun adalah versi itu, dengan satu
aturan hero yang ditetapkan dan konsisten di semua tempat:

- **Hero party battle TIDAK BOLEH dikirim.** Alasan: party battle
  adalah party yang dipakai bertarung; mengirim salah satunya akan
  melubangi party (atau memaksa party berubah diam-diam saat battle).
  Ekspedisi memakai hero roster yang menganggur — inilah gunanya
  roster 110 hero yang selama ini hanya dikoleksi. Bila pemain mencoba
  mengirim hero party, validasi menolak dengan alasan
  "Hero party battle tidak bisa dikirim ekspedisi." — dan di modal
  pilih hero, hero party ditandai "PARTY" dan tidak bisa dipilih.
- **Hero yang sedang ekspedisi TIDAK bisa masuk party battle** sampai
  kembali (tombol Masuk Party di Detail Hero diganti
  "🧭 Sedang ekspedisi", diklik → toast penjelas; party tidak berubah)
  **dan TIDAK bisa dikirim ekspedisi lagi** (ditandai 🧭 di modal dan
  Roster, tidak bisa dipilih). Kunci ini ditegakkan di
  `expeditionCanDispatch()` (satu-satunya gerbang kirim) + tampilan
  HeroDetail/Roster — BattleScene tidak perlu diubah karena party
  tidak pernah berisi hero ekspedisi (kecuali save hasil edit manual;
  itu di luar cakupan).
- **Maks 2 ekspedisi berjalan sekaligus** (`max_slots: 2` di JSON).
  Ekspedisi ke-3 ditolak (helper + tombol Pilih → toast "Semua slot
  ekspedisi sedang dipakai.", modal tidak terbuka) — tanpa potong apa
  pun, karena ekspedisi tidak memakai energy.
- **Timer nyata via timestamp save** (`startedAt`/`endsAt` di slot,
  pola yang sama dengan regen Energy §9): countdown tampil per detik
  di kartu slot; saat `endsAt` lewat, scene me-restart sekali dan
  tombol "Ambil Hadiah" muncul. Menutup game tidak menghentikan timer
  (tidak ada tick yang perlu jalan — yang dicek hanya `endsAt <= now`
  saat load/tampil). Mengubah jam perangkat memajukan/mundurkan timer
  seperti halnya regen Energy — diterima (risiko yang sama, tanpa
  sistem anti-cheat di game statis ini).
- **Hero TIDAK mendapat XP dari ekspedisi.** Level tetap jalur battle
  (XP stage) — ekspedisi memberi gold/gems/material, bukan level
  gratis. Keputusan eksplisit: bila ekspedisi memberi XP, pemain bisa
  menaikkan 110 hero tanpa pernah bertarung.
- **Tidak ada biaya energy** untuk mengirim ekspedisi (E7: dispatch
  gratis, dibatasi waktu + slot). Pembatas ekonominya adalah durasi +
  2 slot, bukan energy.

### 17.2 Tabel ekspedisi (4) — satu per chapter + satu sulit Final

| Ekspedisi | Durasi | Hero | Min Lv | Syarat buka | Hadiah |
|---|---|---|---|---|---|
| Patroli Thornwood (`thorn-patrol`, earth/Ch1) | 30 mnt | 1 | 1 | — (selalu terbuka) | 40g + 2🌿 + 1⛏️ |
| Pengintai Ember Dunes (`ember-scout`, fire/Ch2) | 2 jam | 2 | 3 | clear 1-B | 120g + 4🔥 + 2⛏️ |
| Survei Frostmere (`frost-survey`, water/Ch3) | 4 jam | 2 | 5 | clear 2-B | 200g + 6❄️ + 3⛏️ |
| Pengintaian Hollow (`hollow-recon`, void/Final) | 8 jam | 3 | 7 | clear 3-B | 320g + 5◆ + 8🌑 + 4⛏️ |

Syarat buka mengikuti progres Normal (seperti Hunt §16.2) — ekspedisi
chapter akhir hanya untuk pemain yang sudah menamatkan chapter
sebelumnya. Min level per hero (tiap hero yang dikirim harus ≥ min
level) — bukan rata-rata, supaya pemain tidak "menggendong" hero Lv1
di ekspedisi sulit. Gems HANYA di ekspedisi 8 jam (5◆) — ekspedisi
pendek memberi gold + material saja, supaya gems tidak menjadi
pendapatan pasif tanpa batas.

### 17.3 Perbandingan ekonomi — Expedition vs farming aktif (per jam)

Pembatas Expedition adalah waktu + 2 slot (tanpa energy); karena itu
yang dibandingkan adalah **laju per jam**, bukan per energy:

| Sumber | Gold/jam | Material chapter/jam | Dawn Ore/jam | Gems/jam |
|---|---|---|---|---|
| Patroli Thornwood (30 mnt) | **80** | 4,0 🌿 | 2,0 | 0 |
| Pengintai Ember Dunes (2 jam) | **60** | 2,0 🔥 | 1,0 | 0 |
| Survei Frostmere (4 jam) | **50** | 1,5 ❄️ | 0,75 | 0 |
| Pengintaian Hollow (8 jam) | **40** | 1,0 🌑 | 0,5 | 0,625 |
| **Farming aktif — replay stage mid (5 energy)** | ~470* | **7,2** (3 mat / 5 energy × 12 energy/jam regen) | 2,4 | 24† |
| **Farming aktif — replay F-3 (5 energy)** | **~840** (350g / 5 energy × 12/jam) | 7,2 | 4,8 | 24† |
| **Hunt penuh (12 menang/hari, 120 energy)** | ~364/hari‡ | 96/hari (8/hari per jam main) | 36/hari | 0 (40◆ selamanya) |

\* Replay stage mid: gold rata-rata ~197/stage (§7.6) / 5 energy ≈
39,4/energy × 12 energy/jam (regen) ≈ 470g/jam — dan itu pun butuh
pemain AKTIF menekan tombol tiap ~5 menit.
† Replay stage memberi 10◆ per menang tanpa batas (§7.6: 570◆ dari
51 stage) — 2,4 menang/jam × 10◆ = **24◆/jam** dari regen 12/jam.
‡ Hunt: maks 4.365g/hari (3×(150+290+430+585)) — bila diratakan ke
24 jam ≈ 182g/jam, tapi butuh 120 energy + 12 kemenangan aktif.

- **Gold:** ekspedisi terbaik (80g/jam) = **~10× lebih lambat** dari
  replay F-3 aktif (840g/jam) dan ~6× lebih lambat dari replay mid
  (470g/jam). Dua slot penuh 24 jam: maks ~1.920g/hari (2× 30-mnt
  tanpa henti — tidak realistis; realistis 2× 8 jam + 2× 2 jam ≈
  880g/hari) vs satu hari regen farming aktif ≈ 11.280g (470×24).
  Expedition bukan mesin gold.
- **Material:** ekspedisi terbaik (4,0/jam) = **~55% laju farming
  aktif** (7,2/jam) — dan itu hanya untuk material Ch1 yang paling
  murah; material akhir (void 1,0/jam) = 14% laju aktif. Satu hari
  penuh 2 slot Hollow (3× 8 jam, 3 hero Lv7+) = 24🌑 + 12⛏️ — sama
  dengan ~8 kemenangan mid Final (40 energy). Expedition mempercepat
  rutinitas pasif, tidak memangkas grind jangka panjang: satu relik
  +3 butuh 24 material chapter + 12 ore (§11.4) — dari Expedition
  saja butuh ~2 hari penuh 2 slot, sama seperti ~40–60 energy replay.
- **Gems:** HANYA Hollow Recon (5◆/8 jam = 0,625/jam, maks 2 slot =
  15◆/hari bila tanpa henti). Replay stage memberi 10◆ per menang
  (24◆/jam dari regen) — Expedition bukan sumber gems.
- **Dampak ke crafting/relic/skill:** Expedition memakai material
  yang SAMA dengan crafting (§10), relic upgrade (§11), dan skill
  enhancement (§14) — Dawn Ore tetap satu-satunya material bersama.
  Pemain tetap memilih prioritas; Expedition hanya menambah aliran
  kecil yang tidak mengubah total grind (§11.4: +3 semua 9 relik =
  144 material + 108 ore ≈ 72 kemenangan early — Expedition 2 slot
  penuh 30 hari pun tidak menutupnya sendirian).

### 17.4 Tampilan & aturan main

- Layar Expedition (tombol 🧭 di Hub): 2 kartu slot di atas (kosong /
  berjalan: nama ekspedisi + hero + Lv + countdown "Sisa 29:59" /
  selesai: "✓ Siap diambil!" + tombol Ambil Hadiah), lalu daftar 4
  ekspedisi (nama + durasi + jumlah hero + deskripsi 1 baris + hadiah
  + "Min Lv X · CP: Y" / "🔒 Kalahkan Stage X-B dulu" bila terkunci),
  tombol Pilih → modal pilih hero.
- Modal pilih hero: daftar hero yang dimiliki (non-party dulu, urut
  Lv turun; paginasi 8/halaman) — hero party ("PARTY") / hero
  ekspedisi ("🧭") / di bawah min Lv ("Lv!") tidak bisa dipilih;
  tombol Kirim aktif hanya bila jumlah yang dipilih = syarat.
  Setelah kirim: toast "Ekspedisi dimulai!", slot terisi, countdown
  berjalan (update tiap detik; saat selesai scene restart sekali).
- Ambil hadiah: gold/gems/material masuk inventory (angka tepat,
  dicek Playwright), slot kosong, hero kembali tersedia (bisa dikirim
  lagi / masuk party), counter `done` +1.
- Klaim sebelum selesai ditolak (`expeditionClaim` → `{ok:false}` —
  tidak ada tombol Ambil sebelum waktunya).
- Tidak ada tombol LANJUT/ULANGI otomatis — setelah klaim, pemain
  memilih ekspedisi baru secara manual (E7: dispatch ulang manual).

### 17.5 Save & migrasi

Save v3: `save.expeditions = { slots: [null, null], done: 0, sent: 0 }`
(tiap slot null atau `{id, heroes:[...], startedAt, endsAt}`) +
`save.stats.expeditionsSent` + `save.stats.expeditionsDone`
(counter). Save lama (v2/v3 tanpa field) → slot kosong, counter 0,
progres lain utuh (`migrateSave` + guard di `loadSave` seperti
`spire`/`clearedHard`/`hunt`; slot dipadatkan/dipotong ke panjang
`max_slots`, entri rusak dibuang). Ekspedisi yang sedang berjalan
PERSIST setelah reload (endsAt adalah timestamp absolut — tidak ada
yang perlu dihitung ulang saat load).

## 18. TALENT TREE — POHON BAKAT PERMANEN — 10 Des 2026

Model E7 talent/skill tree (audit #21, antrean d — sistem kesembilan
setelah Crafting, Relic upgrade, Hollow Spire, Hard Mode, Skill
Enhancement, Pair Affinity, Hunt, Expedition). Data: `data/talent.json`
(4 cabang × 4 node = 16 node). Kode: `main.js` — helper
`talentBranches()`/`talentNodes()`/`talentEarned()`/`talentSpent()`/
`talentPoints()`/`talentCanBuy()`/`talentBuy()`/`talentBonus()`/
`talentStats()`, `TalentScene`, tombol "✧ Talent" di Hub (nav jadi 12
tombol: portrait 3×4, landscape 12×1), `BattleScene.buildUnits()`
(lewat `talentStats()`), baris bonus di Detail Hero tab STAT (lihat
INTEGRATION-NOTES.md § "Talent Tree").

### 18.1 Definisi (ditetapkan worker ini)

**Talent Tree = satu pohon bakat permanen ACCOUNT-WIDE untuk semua
hero.** Audit §2 #21 mengusulkan 1 tree per hero (3 cabang × 3 node,
unlock dengan Bond Shards) — yang dibangun adalah versi yang paling
wajar untuk game ini: satu pohon untuk semua hero (bukan per hero —
110 hero × 9 node = data masif + balance menumpuk; audit sendiri
menyarankan mulai generik). Pemain mendapat Talent Point dari progres,
lalu membelanjakannya di node pohon untuk bonus stat permanen yang
berlaku ke SEMUA hero di battle. Tidak ada mata uang baru, tidak ada
gold/gems yang dipakai, tidak ada hero/art/stage baru, rarity hero
tidak berubah.

### 18.2 Tabel node (16) — cabang, bonus, biaya, prasyarat

Bonus FLAT per node, berlaku ke semua hero. Prasyarat: rantai dalam
cabang — node N butuh node N-1 (kolom "Butuh"). Biaya per cabang
1+1+2+2 = 6; total pohon 24 poin.

| Cabang | Node | Bonus | Biaya | Butuh |
|---|---|---|---|---|
| Serangan (⚔ Attack) | Tajam Terasah (atk-1) | ATK +3 | 1 | — |
| | Pukulan Berat (atk-2) | ATK +3 | 1 | atk-1 |
| | Jurus Pemecah Fajar (atk-3) | ATK +3 | 2 | atk-2 |
| | Mahkota Pedang (atk-4) | ATK +3 | 2 | atk-3 |
| Pertahanan (🛡 Defense) | Kulit Besi (def-1) | DEF +3 | 1 | — |
| | Garda Teguh (def-2) | DEF +3 | 1 | def-1 |
| | Sikap Dinding Duri (def-3) | DEF +3 | 2 | def-2 |
| | Aegis Fajar (def-4) | DEF +3 | 2 | def-3 |
| Ketahanan (❤ Vitality) | Napas Dalam (hp-1) | HP +12 | 1 | — |
| | Angin Kedua (hp-2) | HP +12 | 1 | hp-1 |
| | Jantung Rumpun (hp-3) | HP +12 | 2 | hp-2 |
| | Cahaya Tak Padam (hp-4) | HP +12 | 2 | hp-3 |
| Ketangkasan (💨 Swiftness) | Langkah Ringan (spd-1) | SPD +1 | 1 | — |
| | Pelari Badai (spd-2) | SPD +1 | 1 | spd-1 |
| | Mata Tajam (crit-1) | Crit +2% | 2 | spd-2 |
| | Naluri Pembunuh (crit-2) | Crit +3% | 2 | crit-1 |

**Total bonus maksimal seluruh pohon: ATK +12 · DEF +12 · HP +48 ·
SPD +2 · Crit +5%.**

### 18.3 Sumber Talent Point (hanya dari progres — total maks 21)

| Sumber | Aturan | Maks |
|---|---|---|
| Boss chapter Normal | +2 per boss yang dikalahkan (1-B, 2-B, 3-B, F-B) | 8 |
| Achievement | +1 per 5 achievement selesai (40 achievement) | 8 |
| Stage Normal selesai | +1 per 10 stage selesai (51 stage) | 5 |
| **Total** | | **21** |

Total biaya pohon 24 vs total poin maksimal 21 — pemain TIDAK bisa
membeli seluruh pohon bahkan di akhir game (maks ~87%); di awal game
(tamat Ch1: 2 boss + ~1 achievement + 1 stage = ~4 poin) hanya 4 node
termurah. Hard Mode TIDAK memberi poin lagi (boss yang sama). Poin
dihitung dari progres saat ini (`talentEarned()` − `talentSpent()`),
bukan disimpan terpisah — lihat §18.6.

### 18.4 Dampak ke balance & CP

- **CP TIDAK naik dari talent** (keputusan eksplisit, bukan kelalaian).
  Alasan: (1) rumus CP §8 memakai stat efektif per-hero, sedangkan
  talent account-wide — CP hero tidak bisa mewakili bonus yang sama
  untuk semua hero; (2) Minimal CP boss §8.3/§13.4 dikalibrasi tanpa
  talent — menaikkan CP diam-diam akan menggeser gate; (3) preseden:
  potency skill §14.4 dan affinity §15.4 juga tidak masuk CP.
  Implementasi: `heroCP()` memakai `heroStats()` tanpa talent; hanya
  `BattleScene.buildUnits()` (lewat `talentStats()`) dan tampilan
  Detail Hero tab STAT yang memakai stat ber-talent.
- **Setara CP bila dihitung (untuk ukuran, bukan yang berlaku):**
  party UPG10 (§7.3) — Kael ATK 73→85 (+72 CP), Lyra 94→106 (+72),
  Mira HP 275→323 (+48) + DEF 64→76 (+72), Ryn 81→93 (+72) ≈ **+340
  CP party** (5.693 → 6.033). MID9 4.904 → ~5.244 — di atas Minimal
  CP F-B 5.200 bila dihitung; karena TIDAK dihitung, gate tidak
  bergerak. Pohon penuh TIDAK membuat gate Minimal CP jadi trivial —
  gate-nya tidak berubah sama sekali.
- **Dampak battle (pohon penuh):** DPS party naik ~+13% (ATK +12
  pada ATK efektif ~73–94 — setara skill +3, §14.4), damage diterima
  turun ~6/pukulan (DEF +12), HP +48/hero (~+20%), SPD +2 (Ryn 35→37
  — urutan giliran vs boss tidak berubah), Crit +5% (10%→15%).
  Perbandingan dengan gear: satu senjata SSR +3 memberi +21 ATK pada
  SATU hero; talent penuh memberi +12 ATK pada SEMUA hero — total
  pohon setara ~satu gear +2..+3 per hero, BUKAN +5 (senjata SSR +5
  ≈ +26 ATK; armor SSR +5 ≈ +26 DEF). Angka musuh/boss §7 dan Hard
  Mode §13 TIDAK diubah; kalibrasi Hard F-B (§13.6, auto ~63%
  dengan Hollow Crown) tidak terbalik oleh +13% DPS — boss Hard
  tetap fight retry.
- **Bonus terlihat:** stat efektif naik di battle (unit `atk`/`maxHp`/
  `def`/`spd`/`crit` di `buildUnits`) dan di Detail Hero tab STAT
  (angka sudah termasuk bonus + baris "✧ Talent: ATK +6 · DEF +3").

### 18.5 Tampilan & aturan main

- Layar Talent (tombol ✧ di Hub): 4 tab cabang (tanpa ikon — label
  "PERTAHANAN" tidak muat di tombol 83px portrait bila pakai ikon);
  tiap cabang 4 baris node (nama + deskripsi + bonus + biaya ✧ +
  tombol Beli / ✓ Terbeli). Tombol Beli nonaktif bila sudah dibeli /
  prasyarat belum terpenuhi ("Butuh: <node sebelumnya>", di baris
  sendiri di portrait, digabung ke deskripsi di landscape) / poin
  kurang; klik tombol nonaktif → toast alasan. Beli selalu lewat
  dialog konfirmasi (Ya/Tidak). Header menampilkan poin tersedia,
  terbeli n/16, didapat vs dipakai, total bonus, dan sumber poin
  ("Boss n/4 · Achievement n/40 · Stage n/51").
- Layout: portrait 1 kolom × 4 baris; landscape 2 kolom × 2 baris
  (H=510 tidak muat 4 baris + header). Judul di y=110 supaya tidak
  menabrak tombol Kembali di top bar (pola HuntScene).
- Tidak ada biaya energy, tidak ada material, tidak ada gold/gems —
  talent murni progres; ganti node tidak bisa (tidak ada refund —
  pembelian permanen, seperti pohon bakat E7).

### 18.6 Save & migrasi

Save v3: `save.talents = { bought: [] }` (array id node, urut beli) +
`save.stats.talentBuys` (counter). **Poin TIDAK disimpan** — poin =
`talentEarned()` (dihitung dari `save.cleared` + achievement yang
selesai + `save.clearedCount`) − `talentSpent()` (biaya node di
`bought`). Save lama (v2/v3 tanpa field) → `bought = []`, counter 0,
progres lain utuh — DAN poin langsung tersedia secara retroaktif dari
stage/boss/achievement yang sudah selesai (contoh terverifikasi: save
dengan 51 stage selesai mendapat 14 poin saat pertama kali dibuka:
8 boss + 5 stage + 1 achievement). Entri `bought` yang rusak (id node
tidak dikenal / duplikat) dibuang saat load (`migrateSave` + guard di
`loadSave` seperti `relicLevels`/`skillLevels`).

## 19. REFORGING — SUBSTAT GEAR — 10 Des 2026

Model E7 reforging (audit §2 #24, antrean — sistem kesepuluh setelah
Crafting, Relic upgrade, Hollow Spire, Hard Mode, Skill Enhancement,
Pair Affinity, Hunt, Expedition, Talent Tree). Data: `data/reforge.json`
(pool, rentang nilai per rarity, biaya per rarity). Kode: `main.js` —
helper `reforgePool()`/`reforgeRange()`/`reforgeRoll()`/
`reforgeCostFor()`/`reforgeCostMissing()`/`reforgeCan()`/
`doReforge()`/`reforgeStats()`/`reforgeSubstatText()`/`heroReforgeText()`,
modal `showReforgeModal()` (pola `showRelicUpgradeModal`), `HC.reforge`
(dimuat BootScene dari `data/reforge.json`, ada fallback
`REFORGE_FALLBACK`), `BattleScene.buildUnits()` (lewat
`reforgeStats()`), baris substat di Detail Hero tab STAT + baris gear
di Equipment/Bag (lihat INTEGRATION-NOTES.md § "Reforging").

### 19.1 Definisi (ditetapkan worker ini)

**Reforging = gear yang sudah dimiliki di-reforge untuk mendapat /
mengganti tepat 1 substat.** Aturan yang ditetapkan (audit hanya
menyebut "reroll substat gear" tanpa detail): reforge **mengganti**
substat yang ada, TIDAK menumpuk — satu gear instance tidak pernah
punya lebih dari satu substat (`inst.sub = {id, value}` atau null).
Slot, rarity, set, dan level +N gear TIDAK pernah berubah oleh
reforge — gear yang sama, hanya substatnya yang berubah. Gear tanpa
substat (semua gear lama) boleh di-reforge untuk mendapat substat
pertama; gear terpasang maupun di tas sama-sama bisa di-reforge, dan
bila terpasang, substat baru langsung berlaku di battle berikutnya.

### 19.2 Pool substat (6) + rentang nilai per rarity

Pemilihan substat: weighted random (bobot total 14); nilai: bilangan
bulat uniform dalam rentang rarity gear. Substat % dihitung dari stat
efektif hero (pola affinity — setelah gear/set/relic/bond/affinity/
talent, lihat §19.4); HP/SPD flat ditambah langsung; crit ditambah
sebagai poin (0,02 = +2%).

| Substat | Arti | Bobot | Peluang |
|---|---|---|---|
| ATK +x% (`atk_pct`) | ATK +% | 3 | ~21% |
| DEF +x% (`def_pct`) | DEF +% | 3 | ~21% |
| HP +x% (`hp_pct`) | HP +% | 3 | ~21% |
| HP +x (`hp_flat`) | HP flat | 2 | ~14% |
| SPD +x (`spd_flat`) | SPD flat | 2 | ~14% |
| Crit +x% (`crit_pct`) | Crit +% | 1 | ~7% |

Rentang nilai per rarity (min–maks; % = persen, flat = angka):

| Rarity | ATK/DEF/HP % | HP flat | SPD flat | Crit % |
|---|---|---|---|---|
| N | 2–3 | 8–12 | 1 | 1–2 |
| R | 3–4 | 10–18 | 1 | 2 |
| SR | 3–5 | 12–22 | 1–2 | 2 |
| SSR | 4–5 | 15–25 | 1–2 | 2–3 |
| UR | 4–6 | 18–30 | 2 | 3 |

Perbandingan dengan stat utama gear: satu substat ATK maks +6% pada
hero ATK ~70 ≈ +4 ATK — jauh di bawah senjata SSR +5 (≈ +25 ATK)
dan di bawah talent penuh (+12 ATK semua hero, §18.4). Empat gear
terpasang yang semuanya roll ATK% maks memberi +20% ATK pada satu
hero (kasus terburuk yang terukur §19.4) — besar untuk satu hero,
tapi butuh 4 roll ATK% berturut-turut (peluang ~0,2% per gear bila
sudah SSR, dan tiap percobaan berharga material + gold §19.3).

### 19.3 Biaya reforge per percobaan (material crafting + gold)

Material mengikuti rarity gear (pola skill enhancement: material
naik dengan rarity + gold). Satu material per rarity (material
crafting yang sama dipakai craft gear rarity itu):

| Rarity | Gold | Material |
|---|---|---|
| N | 30 | 2 thornwood + 1 dawn-ore |
| R | 60 | 3 thornwood + 2 dawn-ore |
| SR | 120 | 4 ember-coal + 2 dawn-ore |
| SSR | 200 | 5 frost-crystal + 3 dawn-ore |
| UR | 350 | 6 void-shard + 4 dawn-ore |

Perbandingan dengan craft/upgrade (supaya biaya "terasa tapi tidak
mustahil"): reforge R (60g + 3+2) = harga craft R tapi setengah
materialnya; reforge SSR (200g + 5+3) vs craft SSR (300g + 14+8) vs
upgrade gear ke +5 (total ~410g). Satu reforge SSR ≈ setengah harga
satu senjata SSR baru — mahal bila di-spam untuk satu roll ATK% yang
diinginkan (peluang ~21% per percobaan), murah bila dipakai sekali
untuk gear yang sudah dipakai lama. Tidak ada pity/lock — tiap
percobaan independen, hasil lama hilang bila diganti.

### 19.4 Dampak ke balance & CP

- **CP TIDAK naik dari substat** (keputusan eksplisit, bukan
  kelalaian). Alasan: (1) rumus CP §8 dikalibrasi tanpa substat;
  (2) Minimal CP boss §8.3/§13.4 tidak boleh bergerak karena RNG
  gear — pemain dengan roll jelek tidak boleh terkunci dari boss
  yang seharusnya bisa dilawan; (3) preseden: potency skill §14.4,
  affinity §15.4, talent §18.4 juga tidak masuk CP. Implementasi:
  `heroStats()` (sumber CP) TIDAK disentuh; lapisan baru
  `reforgeStats(heroId)` = `talentStats()` + substat gear terpasang,
  dipakai hanya oleh `BattleScene.buildUnits()` dan tampilan Detail
  Hero tab STAT. Substat % dihitung sekali dari stat efektif
  (bukan per gear berantai — 4× ATK +5% = +20% dari stat yang sama,
  bukan 1,05⁴).
- **Bukti battle (terukur, Thorn King 1-B, Kael Lv1 + 4× gear SSR
  Dawn +0, 8 serangan dasar manual per sisi):** ATK di battle 41 →
  49 (+8, +20%) — deterministik, terbaca langsung dari unit battle.
  Damage: tanpa substat [33,32,60,36,31,37,35,37] (mean 37,6,
  median 36; 60 = crit) vs dengan 4× ATK +5% [39,64,42,41,38,41,
  44,42] (mean 43,9, median 42; 64 = crit) — delta mean +6,3, delta
  median +6 (teori +8; selisih karena variansi roll damage ±10%
  dan satu crit di tiap sisi). Ukuran utama adalah median: mean 5
  sampel terbukti menipu (run3: satu crit di sisi tanpa substat
  membuat mean 40,2 vs 40,0 — delta −0,2 — padahal ATK naik +8;
  median run3 38 vs 40 tetap menunjukkan +2). CP Kael tetap 676
  dengan 4× ATK +5% (heroStats ATK 39 tidak berubah).
- **Dampak battle per gear (bukan kasus terburuk):** satu substat
  ATK +5% pada satu gear ≈ +5% ATK hero itu (~+2 ATK pada ATK 40)
  — setara setengah node talent atk (+3). Empat gear terpasang
  dengan substat acak memberi rata-rata ~+3–4% ATK total (campuran
  ATK/DEF/HP/SPD/crit). Angka musuh/boss §7 dan Hard Mode §13 TIDAK
  diubah; gate Minimal CP tidak bergerak sama sekali.
- **Bonus terlihat:** stat efektif naik di battle dan di Detail Hero
  tab STAT (angka sudah termasuk substat + baris "✦ Reforge: ATK
  +5% · ATK +5% · ATK +5% · ATK +5%"), serta di baris gear
  Equipment/Tas ("ATK +17 · DAWN SET · ✦ ATK +5%").

### 19.5 Tampilan & aturan main

- Layar Equipment: ketuk gear terpasang (zona kiri panel slot) atau
  gear di daftar kandidat (zona nama) → modal Reforge. Modal
  menampilkan: nama gear + pemakai, substat saat ini ("Belum ada
  substat" bila null), catatan "Reforge mengganti substat yang ada
  (bukan menambah)", daftar kemungkinan per rarity (substat +
  rentang + peluang), biaya (punya/butuh — merah bila kurang + baris
  "Kurang: …"), tombol ✦ Reforge (konfirmasi Ya/Tidak dulu) dan
  Tutup. Bila bahan kurang, tombol Reforge menolak dengan toast
  alasan dan TIDAK ada yang berkurang. Setelah reforge, modal
  menutup dan layar kembali ke Equipment dengan substat baru.
- Header daftar gear: "GEAR · WEAPON — KETUK GEAR UNTUK REFORGE"
  (dipendekkan 10 Des 2026 — teks lama "Ketuk gear: pasang · ✦ untuk
  reforge" terpotong di portrait 390). Baris "+N lagi di tas" dan
  header relik diberi jarak ekstra bila baris itu tampil (sebelumnya
  bertabrakan di landscape 907×510).
- Tas: baris gear menampilkan substat di baris kedua ("✦ ATK +5%").

### 19.6 Save & migrasi

Save v3: `inst.sub` per gear instance (`{id, value}` atau absen =
tanpa substat) + `save.stats.reforges` (counter). **Tidak ada field
baru per gear selain `sub`** — ketiadaan `sub` = tanpa substat.
Save lama (gear tanpa `sub`, tanpa counter) → counter 0, gear tetap
tanpa substat, progres lain utuh. `loadSave` memvalidasi tiap
`inst.sub` (id dikenal + nilai dalam rentang rarity gear) dan
membuang yang rusak; `migrateSave` membuat counter bila hilang.
Reforge gear yang sama dua kali → `sub` lama diganti objek baru
(1 substat, tidak menumpuk) — terverifikasi (T08/T09).

## 20. LABYRINTH — RUN PENJELAJAHAN BERCABANG — 10 Des 2026

Sistem kesebelas dan TERAKHIR dari antrean E7 (setelah Crafting,
Relic upgrade, Hollow Spire, Hard Mode, Skill Enhancement, Pair
Affinity, Hunt, Expedition, Talent Tree, Reforging). Model: ala
Labyrinth Epic Seven — pemain memilih jalur dari node ke node
(battle / harta / istirahat / toko / event), makin dalam makin
sulit, di ujung ada boss; satu run selesai (menang boss akhir
atau kalah) lalu bisa mulai run baru. Definisi di bawah ditetapkan
worker ini (audit E7 hanya memberi arah + ruang lingkup minimal);
file definisi: `data/labyrinth.json` (angka yang sama juga ada
sebagai fallback di kode, jadi game tetap jalan bila JSON gagal
dimuat).

### 20.1 Struktur run

- 3 lantai × 3 langkah = 9 pilihan node + boss akhir (langkah 9).
  Tiap langkah menawarkan 3 kartu node: SELALU 1 Battle + 2
  non-battle berbeda (Harta / Istirahat / Toko / Event). Toko
  maksimal 1× per run, Event maksimal 2× per run. Peta baru
  diacak tiap run (mulberry32, seed disimpan di save).
- Lantai: langkah 0–2 = lantai 1, 3–5 = lantai 2, 6–8 = lantai 3.
- Syarat masuk: clear stage 1-B. Biaya: 15 energy SEKALI di awal
  run (battle di dalam run gratis). Batas harian: 3 run/hari
  (tanggal UTC, pola Hunt/quest). Rekomendasi: CP 3400, Lv 6
  (boss: Minimal CP 4200, rec Lv 9).

### 20.2 Jenis node + efek

| Node | Efek / hadiah |
|---|---|
| ⚔ Battle | 3 musuh band lantai, stat di-scale per langkah: HP ×(1+0,04s), ATK ×(1+0,03s), DEF ×(1+0,02s), s = langkah 0–8. Hadiah: gold 50+15×langkah (50–170), XP 80+20×langkah (80–240), 1 material lantai, gear 60% tier lantai. |
| 💰 Harta | Gold 40+15×lantai + 1 material lantai (gratis, tanpa battle). |
| 💤 Istirahat | Heal 50% HP maks SELURUH party (dari HP maks efektif `reforgeStats` — termasuk affinity/talent/substat). |
| 🏪 Toko | Beli consumable dengan gold, harga SAMA dengan Shop: Ramuan 20g, Ether 25g, Phoenix Feather 80g. |
| ❓ Event | Hanya "Peti Misterius": Buka = 60% +80g / 40% +2 material lantai (keduanya positif — tidak ada hasil negatif, adil); Tinggalkan = tidak ada. |

### 20.3 Musuh per lantai (dipakai ulang, bukan stat baru)

| Lantai | Pool musuh | Material lantai | Gear tier (60%) |
|---|---|---|---|
| 1 | dunewolf, cinderspawn, ember, hound | ember-coal | early |
| 2 | frostwisp, glacierbone, cinderspawn, dunewolf | frost-crystal | mid |
| 3 | hollowwisp, hollowshade, glacierbone | void-shard | late |

Langkah 0 sengaja bisa dimenangkan party yang baru clear 1-B
(pintu masuk, seperti lantai 1 Spire) — pool lantai 1 masih
mengandung musuh Ch1 (ember, hound) sehingga kesulitan langkah 0
bervariasi antar run; langkah 6–8 (lantai 3, scale hingga
HP ×1,32 / ATK ×1,24) adalah tembok sesungguhnya — tapi pemain
BOLEH memilih node non-battle bila HP menipis, jadi run tetap
bisa diselesaikan tanpa memenangi semua battle.

### 20.4 Boss akhir

Hollow King SOLO, stat dasar ×0,8 HP / ×0,9 ATK = 1520 HP / 63
ATK / 24 DEF / 18 SPD (vs F-B 1900/70/24 — lebih lemah dari boss
stage terakhir, karena party tiba di boss dengan HP sisa run).
Hadiah boss: 300g + 20 gems + 400 XP + 5 void-shard + 2 dawn-ore
+ gear SSR 100%. Minimal CP 4200, rec Lv 9.

### 20.5 Aturan run (HP persisten — pertama di game ini)

- HP PARTY PERSISTEN antar battle dalam satu run (disimpan di
  `run.hp`, HP absolut per hero, clamp ke HP maks). MP refill
  tiap battle. Hero yang gugur bangkit 30% HP maks setelah battle
  yang dimenangkan, lalu ikut heal pasca-battle (jadi 55%).
- HEAL PASCA-BATTLE: menang battle node = party pulih +25% HP
  maks (tidak berlaku untuk boss — run berakhir). Ini penopang
  utama lawan atrisi HP: smoke test run 2 (sebelum aturan ini,
  scaling lama 0,05/0,04/0,02 + istirahat 40%, tanpa heal
  pasca-battle) — party CP 6062 (1,8× rec CP 3400) KALAH di
  langkah 6 jalur battle-terus; setelah heal +25% + istirahat
  50% + scaling dilandaikan (0,04/0,03/0,015), jalur yang sama
  dimenangkan (lihat INTEGRATION-NOTES.md, cacat #6).
- Hadiah diberikan LANGSUNG saat node selesai / battle menang →
  hadiah yang sudah didapat TETAP dibawa pulang bila kalah
  (atau bila run diakhiri manual).
- Run berakhir saat: boss menang, kalah di battle mana pun, atau
  "Akhiri Run" manual (dialog konfirmasi). Run baru = peta baru
  (acak ulang).
- Game ditutup di tengah run → run DILANJUTKAN (peta + HP +
  hadiah yang sudah didapat tersimpan di save; verifikasi:
  reload di tengah run lalu lanjut dari langkah yang sama).

### 20.6 Ekonomi — perbandingan per energy

Tiga run terverifikasi penuh (jalur battle-terus, save uji CP
6.062): run 1: 1120g + 20◆ + 13 material; run 3: 1150g + 20◆ +
16 material; run 4: 1040g + 20◆ + 15 material — per 15 energy →
69–77g / 1,33◆ / 0,87–1,07 mat per energy (XP run 1: 1380 →
~92/energy). Varians antar run berasal dari pilihan node +
hasil event (60% +80g / 40% +2 material).

| Sumber | Gold/energy | Gems/energy | Material/energy | Catatan |
|---|---|---|---|---|
| Labyrinth (campuran) | ~69–77 | 1,33 | ~0,87–1,07 | max 3 run/hari |
| Replay F-3 | 70 | 2 | 0,6–0,8 | tanpa cap |
| Hunt (per hari) | — | — | 96 material/hari | cap harian |
| Spire | — | — | — | sekali per lantai |

Labyrinth TIDAK menggerus ekonomi: gold per energy setara replay
F-3 (69–77 vs 70, varians dari pilihan node + hasil event),
gems per energy DI BAWAH F-3 (1,33 vs 2), XP per energy di bawah
F-3 (92 vs ~100). Material per energy sedikit di atas replay
stage (0,87–1,07 vs 0,6–0,8) TAPI dibatasi 3 run/hari → maks
~39–48 material/hari, jauh di bawah Hunt (96/hari), dan
materialnya tersebar di 3 tier (bukan dawn-ore murni). Keunggulan
Labyrinth adalah gear tier lantai (60% per battle) + gear SSR
jaminan dari boss + gems 20/run — bukan gold/material massal.

### 20.7 Kalibrasi kesulitan (jujur: analitis, BUKAN simulasi)

Boss 1520/63/24 TIDAK dikalibrasi Monte Carlo (tidak ada simulasi
battle massal di repo ini); kalibrasi bersifat analitis: stat
boss = 80%/90% dari Hollow King F-B (1900/70/24) karena party
tiba di boss dengan HP sisa run, dan Minimal CP 4200 ≈ CP party
Lv9–10 dengan gear SR/SSR +5 (CP ~6.062 pada save uji — boss
menang dalam 5 ronde auto). Margin nyata vs party Lv6–9 belum
diukur dengan simulasi; bila boss terasa terlalu mudah/sulit,
angka yang disetel adalah pengali 0,8/0,9 di `labBossDef()` /
`data/labyrinth.json`, bukan stat dasar F-B (jangan ubah tuning
rebalance).

### 20.8 Save & migrasi

Save v3: `save.labyrinth = { date, runsToday, run, history }`;
`run = { seed, map[9 langkah × 3 opsi], step, picked[],
buffs, hp{kael,lyra,mira,ryn}, collected{gold,gems,
materials} }`; `history[]` = {date, result win/lose/abandoned,
depth, gold, gems, materials} (maks 10). Counter
`save.stats.labyrinthRuns / labyrinthWins / labyrinthBossWins`.
Save lama (tanpa field) → migrasi membuat field (run null,
history [], runsToday 0), progres lain utuh. `loadSave`
membuang run yang tidak valid (step/map/hp rusak) — hadiah yang
sudah dikoleksi tetap di save. Run aktif bertahan melewati
reload game (resume), bukan berakhir.

## 21. POLISH — 10 Des 2026 (layout/tampilan saja, bukan tuning)

Tidak ada angka tuning/ekonomi/sistem yang berubah. Yang
berubah hanya ukuran/posisi/teks tampilan (detail lengkap di
`INTEGRATION-NOTES.md` § Polish):

- Roster: chip filter 76px, baris grid landscape 2 / portrait
  3, potret adaptif `clamp(ch-56, 30, 96)` — nama/rarity/CP
  tidak lagi tertutup potret. Pagination berubah (portrait
  7→10 halaman). Mode susun landscape: strip rowH 40, filter
  disembunyikan, grid 1 baris; hint drag y 140→136.
- Equipment: faktor truncasi stat gear 5,2px/karakter (6,3
  terlalu konservatif); offset konten slot landscape
  +16/+38/+56; panel relik landscape 38px (efek di y+26).
- Battle: label tombol skill — nama di baris 1, "MP · LvN" di
  baris 2; nama panjang membungkus di dalam tombol.
- Bag: baris relik 72px (efek 2 baris muat di panel).
- Hub: subtitle lebih terang + bayangan; figur landscape 88px;
  nav landscape 2 baris (label ~15,6px, dulu ~8px).
- Victory: baris "♛ Dawn Shard I didapat!" hanya di first-clear
  Normal 1-B (dulu di setiap kemenangan 1-B).
- Equipment: tombol Upgrade/Lepas tidak lagi tumpang tindih;
  baris stat gear menampilkan substat (menggantikan nama set)
  bila ada substat; kandidat gear portrait 3 / landscape 1;
  seluruh konten muat di 390×844 dan 907×510.
- Expedition: hint dipendekkan + di-anchor atas; judul tidak
  lagi ditabrak hint. STR `expeditionHint` baru (ID/EN).
- Detail Hero tab SKILL: tombol KISAH/BOND/ADEGAN BOND lebar
  28/22/50 — "ADEGAN BOND" tidak lagi meluber melewati panel.

## 22. RETENTION v3.6 — UPAH PERISTIRAHATAN + MISI MINGGUAN + SERBUAN KILAT — 10 Des 2026

Paket retention Prioritas 4 (V36-REFERENCE-NOTES.md §11). Nama orisinal
Eldoria — tanpa istilah pinjaman game lain: idle = "Upah Peristirahatan",
weekly = "Misi Mingguan", sweep = "Serbuan Kilat". TIDAK ADA angka balance
lama yang berubah (hardmode, boss, CP, energy, drop, pity tetap).

### 22.1 Upah Peristirahatan (idle rewards) — data/idle.json

- Jam: `lastSeenAt` di save (diperbarui tiap 60 dtk selagi game terbuka +
  saat tab ditutup/disingkirkan — `pagehide` + `visibilitychange` di
  BootScene.create). Klaim menghitung `now - lastSeenAt`.
- Cap 8 jam, minimal pergi 15 menit (di bawah itu belum ada upah).
- Laju: gold/jam = `round(0,4 × gold_reward stage tertinggi yang sudah
  clear)`; material/jam = 0,5 × material chapter stage itu + 0,25 ×
  dawn-ore; jumlah material dibulatkan ke bawah (floor).
- Hanya gold + material umum — BUKAN gems besar, bukan relik/shard/gear.
  Contoh (stage tertinggi 1-1, gold_reward 55, 8 jam): gold/jam 22 →
  176 gold + 4 thornwood + 2 dawn-ore. Contoh 2 jam: 44 gold + 1
  thornwood + 0 dawn-ore.
- Klaim lewat tombol "Upah Istirahat" (☾) di Hub — titik ● di label
  menandakan ada upah menunggu. Modal menampilkan durasi, stage acuan,
  gold, material. Klaim mengeset `lastSeenAt = lastClaimAt = now`
  (tidak bisa diklaim dua kali). Counter: `stats.idleClaims`,
  `stats.idleGoldEarned`.
- Migrasi: save lama mendapat `lastSeenAt = now` — TANPA hadiah
  retroaktif (tidak ada windfall 8 jam dari waktu sebelum v4 ada).

### 22.2 Misi Mingguan — data/weekly.json

- 5 misi/minggu dari pool 17 quest yang sama dengan harian (progres dari
  `QUEST_PROGRESS` yang sama — konsisten dengan cara quest harian dihitung).
- Rotasi: seed = tahun×100 + nomor minggu ISO (mis. 202650 untuk
  2026-W50); index = (seed + i×7) % 17, i = 0..4 — pola yang sama seperti
  rotasi harian (seed YYYYMMDD, step 7), hanya seed-nya mingguan.
- Reset: Senin mengikuti minggu ISO (UTC) — konvensi tanggal UTC yang
  sama seperti `questDayKey` untuk quest harian. Minggu 2026-W50 dimulai
  Senin 2026-12-07 00:00 UTC, berakhir Senin 2026-12-14 00:00 UTC.
  Dipilih ISO karena Senin adalah awal minggu yang tidak ambigu lintas
  zona waktu; pemain di Pontianak (UTC+7) melihat minggu yang sama dengan
  pemain di zona lain.
- Target: 5× target harian per quest (lihat weekly.json `targets`).
- Hadiah: SAMA tiap misi yang diklaim — 150 gold + 10 gems; total 5/5 =
  750 gold + 50 gems/minggu. Klaim per misi, sekali per minggu.
- Tampil di layar Quests sebagai tab ketiga (Harian / Mingguan /
  Pencapaian). Save: `weekly: {week, claimed:{}}` (direset tiap ganti
  minggu). Counter: `stats.weeklyClaims`.

### 22.3 Serbuan Kilat (sweep)

- Stage yang sudah clear bisa di-clear instan 1×/2× dari layar Chapters
  (tombol "⚡ Serbu" di bawah tombol Main, hanya pada baris yang sudah
  clear — Normal: `cleared`, Hard: `clearedHard`; stage belum clear
  tidak punya tombol Serbu).
- Biaya: energy normal stage itu × jumlah serbuan (biasa 5 / boss 10;
  Hard 8 / 15 — sama seperti masuk battle). Tanpa battle.
- Hadiah per serbuan = hadiah ULANGI biasa: Normal = gold_reward +
  gems_reward + xp_reward + material tier; Hard = hadiah ulangi Hard
  (gold 20% min 5, gems 0, XP penuh — `hardRewardFor`). Tanpa bonus
  first-clear, tanpa relik, tanpa shard, tanpa gear drop RNG.
- XP dibagi ke hero party seperti victory (`xpEach`, `grantXp`, bisa
  naik level). BUKAN battle: `stats.wins` / `battles` / `bossWins`
  TIDAK naik. Counter: `stats.sweeps`.
- Pratinjau hadiah + biaya tampil di modal sebelum konfirmasi.

### 22.4 Save v3 → v4

- Field baru: `idle {lastSeenAt, lastClaimAt}`, `weekly {week,
  claimed}`, counter `stats.idleClaims / idleGoldEarned / sweeps /
  weeklyClaims`. Default aman di `migrateSave` + guard `loadSave`
  (progres lama utuh, tanpa reset). Save key TIDAK berubah
  (`hollow-crown-rebuild-save-v1`).

## 23. RETAK MAHKOTA + RESONANSI ELEMEN + ESTAFET FAJAR — v3.6 B, 10 Des 2026

Dua sistem combat baru (Prioritas 1 + 2 dari V36-REFERENCE-NOTES §11–§12)
+ oper giliran sebagai pelengkap. Semua nama orisinal Hollow Crown — tidak
ada istilah pinjaman game lain di UI ("Retak Mahkota", "Perisai", "Retak",
"Estafet Fajar", "Resonansi Elemen" + nama reaksi orisinal). Angka balance
sistem lama TIDAK diubah (hardmode, boss HP/ATK, CP, energy, drop, pity).

### 23.0 Gate loading dipersempit (Tugas 0, keputusan koordinator)

Gate `goPlay` Build A menunggu `HC.assetsReady` = SELURUH antrean deferred
(termasuk 5 mp3 musik) — di Slow 3G ~8 menit. Build B mendefinisikan
`HC.hubReady`: true begitu tekstur kritis Hub tiba (bg/hub, bg/lobby, fig-*
4 hero utama, portrait-* party, ikon 7 elemen, ui-star; total ~3,7 MB).
`goPlay` menunggu `hubReady` saja; fallback bila >90 dtk belum siap:
tombol jadi MAIN/LANJUTKAN dan bisa ditekan — lanjut dengan toast +
self-heal Hub sebagai backstop. Musik/SFX/potret roster tetap lanjut di
background. Target: Hub utuh <3 menit di 400 kbps (diukur §23.6).

### 23.1 Retak Mahkota — rumus

- Tiap musuh punya **Perisai** (`shield` di JSON) + 1–3 **Kelemahan**
  (`weaknesses[]`, elemen). Serangan hero yang elemennya cocok dengan salah
  satu Kelemahan mengikis **1 Perisai** (per hit; percikan area Letusan
  Tanah TIDAK mengikis). Serangan non-Kelemahan tidak mengikis.
- Perisai 0 → musuh **RETAK**: kehilangan giliran berikutnya (skip) +
  semua serangan ke musuh itu **kritikal 1,5×** sampai giliran itu tiba.
  Setelah giliran yang hilang itu, Perisai pulih **50% dibulatkan ke atas**
  (min 1) — boss bisa di-Retak berulang tapi tidak trivial.
- Kelemahan yang sudah ditemukan tersimpan di **bestiari lokal** (save):
  `bestiary: { [enemyId]: { seen: true, weak: [elemen...] } }`. Di battle,
  ikon Kelemahan yang sudah diketahui tampil di baris nama musuh; yang
  belum ditemukan tampil "?". Layar Bestiari (tombol 📖 di Hub) menampilkan
  daftar musuh + Perisai + Kelemahan yang sudah ditemukan.

**Nilai Perisai per musuh:**

| Musuh | Perisai | Kelemahan |
| --- | --- | --- |
| slime, wolf, goblin, skeleton, wisp, shadowwisp, ember | 3 | lihat JSON |
| moss, hound, cursed, thornarcher, dunewolf, cinderspawn, frostwisp, glacierbone | 4 | lihat JSON |
| hollowwisp, hollowshade | 5 | light, shadow |
| scout, warden, sandscout, frostwarden, hollowknight | 6 | lihat JSON |
| thornking | 8 | wind, fire, water |
| cinderking, frostqueen | 10 | lihat JSON |
| hollowking | 12 | light, shadow, fire |

Kelemahan dipilih dari chart elemen yang sudah ada (elemen yang kuat
melawan elemen musuh di `combat.element_chart` + satu elemen tematik
kedua; boss 3 Kelemahan). Party utama (Kael api, Lyra angin, Mira cahaya,
Ryn bayangan) bisa mengikis hampir semua musuh Ch1 — tiap musuh Ch1 punya
minimal 1 Kelemahan di antara keempat elemen itu.

- **Hard Mode:** Perisai +2 (musuh biasa) / +3 (boss-miniboss), dihitung di
  kode (`buildUnits`), bukan di JSON — angka JSON tetap angka Normal.
- **Spire/Hunt/Labyrinth:** memakai definisi musuh yang sama (reuse
  `enemyDef`) — tidak ada data Perisai/Kelemahan duplikat. Skala HP/ATK/
  DEF mode itu tidak mengubah Perisai (kecuali bonus Hard di atas).

### 23.2 Resonansi Elemen — tabel reaksi

Serangan berelemen hero menempelkan **Aura** elemen itu pada musuh selama
**2 giliran musuh** (berkurang tiap akhir giliran musuh). Serangan berelemen
kedua yang pasangannya cocok memicu **Resonansi** (data/reactions.json):

| # | Reaksi | Pasangan | Efek |
| --- | --- | --- | --- |
| 1 | Pusaran Bara | Api + Angin | Pengali: pemicu Api pada aura Angin 2,0×; pemicu Angin pada aura Api 1,5× |
| 2 | Uap Membara | Air + Api | Pengali: pemicu Air pada aura Api 2,0×; pemicu Api pada aura Air 1,5× |
| 3 | Badai Beku | Air + Angin | Musuh kehilangan giliran berikutnya (beku) |
| 4 | Letusan Tanah | Tanah + Api | Percikan 0,5× ke semua musuh lain |
| 5 | Gerhana Senja | Cahaya + Bayangan | Hapus semua penguat musuh + DEF musuh −20% 2 giliran |
| 6 | Telan Gelap | Void + Bayangan | Hit pemicu 1,5× + sembuhkan penyerang 25% damage |

- Aura yang sama ditempel ulang = durasi diperbarui ke 2 giliran (tanpa
  reaksi). Setelah reaksi terpicu, aura lama habis dan aura baru = elemen
  pemicu (2 giliran) — reaksi bisa berantai dengan elemen ketiga.
- Tabel reaksi DITAMPILKAN di game (layar Bestiari, tab Resonansi) +
  penjelasan Retak (tab Estafet). Tidak disembunyikan.
- Ikon aura reuse ikon elemen yang ada (teks emoji di UI battle: ikon
  elemen + sisa giliran di bawah bar HP musuh).

**ANTI-STACK (aturan keras, diimplementasikan di `dealDamage`):**

1. Serangan ke musuh yang sedang **Retak** TIDAK memicu resonansi apa pun
   (aura tetap menempel — boleh ditempel/di-perbarui, tapi tidak meledak).
2. Hit pemicu reaksi TIDAK mendapat kritikal Retak — pengali reaksi
   MENGGANTIKAN kritikal 1,5×, bukan menumpuk di atasnya.
3. Percikan area Letusan Tanah tidak memicu resonansi berantai dan tidak
   mengikis Perisai (`noReaction/noAura/noShield/noCrit`).

**Resistensi boss Hard Mode (dipilih: resistensi parsial — bukan
pembersihan aura berkala):** boss/miniboss Hard: pengali penguat dibatasi
**1,25×** (Pusaran Bara / Uap Membara / Telan Gelap); Badai Beku hanya
menurunkan SPD 2 giliran (tidak melewatkan giliran); percikan Letusan
Tanah jadi **0,25×**; penyembuhan Telan Gelap jadi **12,5%**. Gerhana
Senja (dispel) tidak dilemahkan — utilitas, bukan pengali.

### 23.3 Estafet Fajar — oper giliran

- Saat serangan hero mengenai Kelemahan ATAU me-Retak musuh, hero itu
  boleh **mengoper giliran** ke rekan yang belum bertindak ronde ini
  (tombol "⇄ Nama" di command bar, + tombol Lewati). Rekan langsung
  bertindak dengan **+25% damage pada serangan pertamanya**
  (dikonsumsi di `dealDamage`, hit pertama saja; hangus bila rekan memakai
  buff/heal dulu — lalu hilang di ronde berikutnya).
- **1× per ronde** (direset di `startRound`). Rekan yang sudah bertindak
  lewat Estafet tidak mendapat giliran normal lagi di ronde itu
  (`actedThisRound` — slot antreannya dilewati `advance()`).
- Auto-Battle memilih rekan sendiri (acak) — sistem yang sama, tanpa
  jalur khusus. Item/buff/heal tanpa damage tidak membuka Estafet.

### 23.4 Dampak balance (kalibrasi)

Sistem ini membuat party lebih kuat — kalibrasi menjaga DPS check hardmode
(lihat angka ukur §23.6; kriteria NOTES §12 butir 7a: selisih clear
≤ ~30% vs baseline v3.5, boss tetap butuh retry kadang):

- Kritikal Retak 1,5× (bukan 2× seperti referensi Octopath).
- Perisai boss besar (8–12, +3 di Hard) — Retak terjadi 1–2× per fight
  boss, bukan tiap giliran.
- Pengali reaksi dibatasi di boss Hard (1,25×) + anti-stack keras (§23.2).
- Estafet +25% hanya 1×/ronde, hanya serangan pertama penerima.
- Angka lama (HP/ATK/DEF boss, CP, energy, drop, pity) TIDAK diubah.

### 23.5 Save v4 → v5 + `__HC`

- Field baru: `bestiary: {}` + counter `stats.retaks / reactions /
  estafets`. `migrateSave` + guard `loadSave` (save lama utuh, bestiari
  kosong; entri bestiari rusak dibersihkan, elemen tak dikenal dibuang).
  Save key TIDAK berubah. Version 5 di `newSave` + `migrateSave` +
  `loadSave`.
- `__HC` baru: `reactions()`, `reactionFor(a, b)`, `enemyShield(id)`,
  `bestiary()`, `combatFlags()`, `setCombatFlags(f)` (debug/A-B: matikan
  sebagian sistem untuk mengukur baseline dalam build yang sama),
  `breakState()`, `auraState()`, `estafetState()`; `battle()` kini
  menyertakan Perisai/Retak/aura per musuh + `estafetUsed`.
- Ukuran save: bestiari hanya tumbuh per musuh yang ditemui (maks 26
  entri, tiap entri ≤ 3 elemen) — jauh di bawah batas localStorage.

### 23.6 Angka verifikasi (Playwright, lihat V36-BUILD-B-RESULTS.md)

**Boot cepat (0 console error, 0 failed request):** 390×844 — Title 6.973 ms, hubReady 16.993 ms, Hub 23.124 ms (Build A: Hub 60,5 dtk). 907×510 — Title 3.908 ms, hubReady 10.620 ms, Hub 13.795 ms (Build A: 41,7 dtk).

**Mekanik (save uji v4 → migrasi v5, party Lv1):** chip kelemahan Perisai 3→2 + bestiary mencatat elemen; chip non-kelemahan Perisai tetap + aura menempel; reaksi penguat lemah rasio 0,97–1,03 vs ekspektasi analitik 1,5× (8 trial); reaksi penguat kuat rasio 0,99 vs 2,0×; anti-stack: musuh Retak + pemicu reaksi = 1,5× crit saja (rasio 0,99 vs ekspektasi crit, `reactions` +0); Retak 3→2→1→0 + skip giliran + Perisai pulih ke 2 (`ceil(3/2)`); Estafet +25% bersih rasio 1,28 (mean 7,83 vs 10,0; ekspektasi 8 vs 11); Badai Beku `skipTurn='beku'`; Letusan Tanah percikan ke semua musuh lain tanpa kikis Perisai; Gerhana Senja hapus penguat + DEF↓ 2 giliran; Telan Gelap heal 25% (7 dari damage 28). Auto-battle 1-1 menang.

**Balance (UPG10+: Lv10, gear Dawn SSR +5, relik +3, Bond Lv≥2, auto, timeScale 4; boss Hard F-B HP 3230/ATK 90/DEF 30/Perisai 15; 3-B HP 3060/ATK 92/DEF 30/Perisai 13):**
- F-B Hard n=6/sel — OFF: ronde 16K, 33M, 25K, 17M, 28M, 25K (menang 3/6, mean 24,0; wins-only 26,0). ON: ronde 26K, 40M, 9M, 8M, 14M, 23M (menang 5/6, mean 20,0; wins-only 18,8). Selisih: mean semua-run 16,7% lebih cepat; wins-only 27,7% lebih cepat — keduanya ≤30% (kriteria §12 butir 7a LOLOS; margin wins-only tipis, lihat laporan). Per-run ON: retaks 1–2, reaksi 7–11, estafet 7–10; OFF semua 0. Boss tetap butuh retry (ON kalah 1/6); kemenangan ON tercepat 8 ronde (bukan 3).
- 3-B Hard n=3/sel — OFF mean 12,3 ronde (10/13/14, menang 3/3); ON mean 10,7 ronde (10/12/10, menang 3/3); 13,0% lebih cepat.
- Catatan: baseline brief "F-B ~12–14 ronde (v3.5)" tidak tereproduksi (OFF mean 24,0) — kontrol yang valid adalah ON-vs-OFF dalam build yang sama.

**Slow 3G (400 kbps, RTT 400 ms, 390×844):** Title 58 dtk, MAIN 58 dtk, hubReady 141 dtk, Hub utuh 145 dtk (<180 dtk; Build A ~482 dtk). 18/18 tekstur kritis Hub ada; 0 console error, 0 failed request.

**Regresi:** 1-1 auto menang ronde 1; Spire 1 menang ronde 2; Hunt thorn masuk (Raja Duri + 2 Pemanah Duri); Labyrinth entry tampil ("Mulai Run (⚡15)"); Summon ×1 gems −30, owned 4→5; save/load utuh setelah reload (gems/wins/spire/owned sama persis). 0 console error, 0 failed request, watchdog 0 trip.

## 24. IKATAN (BOND RANK) — AFFINITY RANK + BOND RANK — v3.6 C, 10 Des 2026

Gabungan Prioritas 3 dari V36-REFERENCE-NOTES §11 (Fire Emblem support
rank §3.1 + Persona Confidant §5.2). Pair Affinity yang sudah ada (§15,
13 pasangan, greedy matching, bonus +5% stat/SPD+2, tanpa rank) TIDAK
diganti — DIPERDALAM: tiap pasangan kini punya **Ikatan rank 1–10**
dengan poin, hadiah fungsional, tingkat C/B/A, dan Momen Ikatan harian.
Bond scenes 4 hero utama (§2, `heroes.json > bond_dialogue`) dipakai
ulang sebagai konten dialog rank-up + Momen — tidak ada scene baru yang
ditulis. Semua nama orisinal Hollow Crown; tidak ada istilah pinjaman
("Confidant", "Social Link", "Support Rank" dsb.). Data: `data/bond.json`
baru. Kode: `main.js` — helper `bond*` + `affinityStats()` (bonus elemen)
+ `BattleScene.buildUnits()`/`applySkill`/`dealDamage`/`victory()`/
`defeat()` + `showBondRankUpModal`/`showBondPairModal` + tab ♥ Affinity
di Detail Hero + baris affinity Roster. Angka balance sistem lama TIDAK
diubah (hardmode, boss, CP, energy, drop).

### 24.0 Keputusan desain (ditetapkan worker ini, 10 Des 2026)

- **Nama:** rank = **"Ikatan" Lv 1–10**; tingkat C = **"Kenal"**,
  B = **"Akrab"**, A = **"Sumpah"**; interaksi harian = **"Momen
  Ikatan"**; skill pinjaman = **"Skill Warisan"**; hadiah rank 7 =
  **"Panen Ikatan"**.
- **Poin:** menang bersama **+10**, kalah bersama **+4** (menang
  berbobot lebih besar). Poin HANYA dari battle yang dimainkan (bukan
  sweep — `bondAwardBattle` hanya dipanggil `victory()`/`defeat()`),
  dan HANYA bila kedua hero ada di party battle yang sama.
- **Aturan "keduanya di party" (bukan greedy):** poin + hadiah rank
  memakai `bondPairsInParty` (semua pasangan yang keduanya di party).
  Greedy matching (§15.3) tetap mengatur HANYA bonus stat — tidak
  disentuh.
- **Rank diturunkan dari poin** (`bondRank()`), bukan disimpan terpisah
  — satu sumber kebenaran; threshold kumulatif di `bond.json`.
- **Hadiah kecil dan situasional** (EXP/drop/shield situasional),
  BUKAN pengganda ATK — supaya tidak menggeser tuning hardmode
  (mitigasi risiko dari NOTES §11).

### 24.1 Poin & threshold rank

Threshold kumulatif (`data/bond.json > thresholds`):

| Rank | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Poin | 0 | 20 | 50 | 90 | 140 | 200 | 270 | 350 | 440 | 540 |

Tanpa Momen: rank 3 setelah 5 menang, rank 5 setelah 14 menang,
rank 7 setelah 27 menang, rank 10 setelah 54 menang (kalah
memperlambat: +4). Dengan 2 Momen/hari (+30 poin/hari) rank 10
tercapai setelah ~24 menang + ~10 hari Momen. Rank naik otomatis
saat poin cukup; naik rank diantrekan ke `HC.pendingBondRankUps`
dan dirayakan di Hub (lihat §24.6).

### 24.2 Hadiah fungsional per rank

| Rank | Hadiah | Efek |
|---|---|---|
| 3 | **EXP Bersama +5%** | Bila keduanya di party battle, masing-masing +5% XP kemenangan (`bondExpPairFor`; dibulatkan per hero, 20 → 21). |
| 5 | **Skill Warisan** | Hero boleh memakai skill PERTAMA pasangannya di battle — tombol skill ketiga di command bar (ditandai ♥), memakai MP + cooldown skill itu, TANPA bonus Skill Enhancement (potency) dan TANPA bonus Bond Lv2 +10%. **SEKALI per battle per hero** (penyetelan balance 10 Des 2026 — lihat §24.9): setelah terpakai tombol nonaktif + label "Terpakai (1×/battle)", dan `executeSkill` menolak pemakaian ke-2 lewat jalur mana pun. |
| 7 | **Panen Ikatan +10% / +1 Material** | Menang bersama: peluang gear drop +10% (0,6 → 0,7; boss tetap 1,0) dan +1 material chapter stage itu (bukan dawn-ore; Labyrinth tidak ditambah — memakai material kustom). |
| 10 | **Pasif Pasangan** | Sekali per battle **secara keseluruhan** (hanya SATU pasangan yang membantu per battle — penyetelan balance 10 Des 2026, §24.9): saat salah satu HP <25% (masih hidup), pasangannya memberi bantuan (lihat tabel pasif). |

**Aturan bentrok Skill Warisan (sederhana, `bondInheritedMap`):**
tiap hero mewarisi MAKSIMAL 1 skill per battle — skill pertama
pasangan prioritas tertinggi (urutan array `pairs`, §15.3) yang ada
di party dan sudah rank ≥5. Bila dua hero mewarisi skill yang SAMA
(dua pasangan berbagi partner yang sama), hanya hero yang lebih dulu
di urutan party yang mendapatkannya (`claimed` set). Saling mewarisi
(Kael⇄Lyra) BOLEH — skill-nya beda. Skill warisan masuk `u.skills`
sebagai indeks ke-2 (`u.inherited = {fromId, idx}`); `cd` memanjang
jadi 3; command bar jadi 5 tombol (Serang + 3 skill + Bertahan).
**Batas pakai:** skill warisan hanya 1× per battle per hero
(`u.inheritedUsed`, ditandai di `executeSkill`; tombol nonaktif +
label "Terpakai (1×/battle)" sesudahnya; auto tidak memilihnya lagi;
`__HC.battle()` menampilkan `inherited.used`). Penyetelan balance
10 Des 2026 — lihat §24.9.

**Pasif rank 10 — hanya 4 jenis untuk 13 pasangan** (reuse mekanik
yang sudah ada: shield, heal, buff ATK, evasion — bukan 13 mekanik
berbeda). Pemetaan (`bond.json > pairPassive`):

| Pasif | Efek | Pasangan |
|---|---|---|
| **Perisai Fajar** (Dawn Shield) | pasangan mendapat perisai 30 | Lilin & Pedang (Kael+Mira), Lilin & Bayangan (Mira+Ryn), Dua Sumpah (Aldric+Kael) |
| **Pulih Embun** (Dew Mend) | pasangan pulih 15% HP maks | Halaman & Cahaya (Lyra+Mira), Dua Lilin (Mira+Brigid), Dua Penyembuh (Mira+Seren) |
| **Nyala Balas** (Vengeful Flame) | pasangan ATK +20% 2 giliran | Sumpah & Ramalan (Kael+Lyra), Darah & Duri (Kael+Elara), Bara Terakhir (Aurel+Lyra), Bengkel & Murid (Bram+Ansel) |
| **Langkah Bayang** (Shadow Step) | pasangan evasion +25% 2 giliran | Penjaga & Pembelot (Kael+Ryn), Badai & Bayangan (Lyra+Ryn), Dua Pencuri (Ryn+Nia) |

Pemicu (`bondPassiveCheck`, hook di `dealDamage` setelah HP
diperbarui): `def.side === 'hero'`, `def.hp > 0`, `def.hp < 25%`
`maxHp`, `dmg > 0`, partner masih hidup, rank pasangan ≥10, dan
**belum ada pasif yang menyala battle ini** (`this.bondPassiveUsed.size
> 0` → langsung return — penyetelan balance 10 Des 2026, §24.9).
TIDAK picu saat hero tumbang (itu tugas Hollow Crown revive) atau
saat damage 0 — mis. semua damage diserap perisai, `def.hp` tidak
berubah (sengaja: pasif merespons hero yang benar-benar kehilangan
HP). Konsekuensi yang didokumentasikan: pasif Perisai Fajar yang
sudah aktif menahan picu pasangan lain pada hero yang sama selama
perisainya menyerap semua damage (teramati di verifikasi §24.9:
hit ke-3 Kael diserap perisai 30→29, HP tetap, tidak ada picu baru
— sesuai desain, bukan bug). Bila beberapa pasangan bisa picu pada
satu hit, yang pertama dalam urutan array yang picu; pasangan lain
TIDAK picu lagi battle ini (sekali per battle total).

### 24.3 Tingkat C/B/A + aturan 1 partner A

| Tingkat | Rank | Nama |
|---|---|---|
| C | 1–3 | Kenal / Acquainted |
| B | 4–7 | Akrab / Close |
| A | 8–10 | Sumpah / Oathbound |

**A hanya untuk 1 partner per hero — keputusan yang dipakai:**
pasangan PERTAMA yang mencapai rank 8 menjadi partner Sumpah hero
itu (`save.bondA[heroId] = pairId`, tidak pernah berubah).
Pasangan lain dengan hero itu **rank tetap naik sampai 10 dan SEMUA
hadiah rank tetap didapat — tapi tingkatnya mentok di B (Akrab)**.
Dipilih supaya tidak ada progres yang hilang/terkunci (alternatif
yang ditolak: mengunci rank 10 sampai jadi partner A — akan
membuang poin dan hadiah yang sudah diperjuangkan). Implementasi:
`bondApplyPoints` mencatat Sumpah saat melewati rank 8
(`after >= 8 && before < 8`); `bondTierFor` menampilkan A hanya
bila pasangan itu tercatat di `bondA` hero yang bersangkutan.
UI menampilkan catatan "partner Sumpah sudah ada" + tingkat B pada
pasangan yang mentok (lihat §24.6).

### 24.4 Bonus stat elemen (Ikatan, bukan chart damage baru)

Bonus stat saat bertarung bersama ditentukan KOMBINASI ELEMEN kedua
hero (28 entri di `bond.json > elementBonus`, kunci = dua elemen
diurutkan alfabetis, mis. `fire+wind` → atk). Ini BUKAN chart damage
baru: `elemMult` (damage) dan tabel reaksi Resonansi (§23) TIDAK
disentuh. Besarnya menurut tingkat (`elementBonusPct` /
`elementBonusSpd`): **B +2% stat itu (SPD +1 flat), A +4% (SPD +2
flat); C +0** (hanya bonus affinity dasar §15). Diterapkan di
`affinityStats()` DI ATAS bonus affinity, hanya bila pasangan itu
AKTIF (greedy matching §15.3). TIDAK masuk CP (alasan yang sama
seperti affinity §15.4). Contoh terverifikasi: Kael ATK 45 → 47
(affinity +5%) → 49 (Ikatan A +4%); Mira DEF 26 → 27 (Ikatan B
+2%), HP 199 → 209 (affinity +5%).

Ringkasan pemetaan (lengkap di `bond.json`): ATK bila kombinasi
mengandung fire/light/void dominan (fire+fire, fire+wind,
fire+light, fire+void, light+void, void+void, void+wind);
DEF bila mengandung earth (earth+earth, earth+fire, earth+light,
earth+shadow, earth+wind) atau light+shadow; HP bila mengandung
water/void/earth+water (earth+void, earth+water, fire+water,
light+light, light+water, void+water, water+water);
SPD bila mengandung shadow/wind (fire+shadow, light+wind,
shadow+shadow, shadow+void, shadow+water, shadow+wind, water+wind,
wind+wind).

### 24.5 Momen Ikatan (batas harian)

- **2 Momen Ikatan per hari**, tanggal UTC (konvensi yang sama
  seperti `questDayKey` quest harian). Setelah 2 momen, tombol
  nonaktif dengan penjelasan.
- Momen = interaksi singkat di Detail Hero (tab ♥ Affinity → ketuk
  pasangan → modal pasangan → tombol Momen). Dialog 1–2 baris reuse
  `bond_dialogue` kedua hero (satu baris per hero bila ada; bila
  tidak ada, fallback generik dari `bond.json > momentFallback`).
  Semua 110 hero punya `bond_dialogue` di `heroes.json`.
- Hadiah **+15 poin** Ikatan pasangan itu (lewat `bondApplyPoints`
  yang sama — bisa memicu naik rank + antrean perayaan).
- Syarat: kedua hero dimiliki (`owned`); pasangan tidak dikenal
  → alasan `unknown`/`not-owned`/`daily-cap` (lihat `doBondMoment`).
- Reset: `bondMomentResetIfNeeded()` membandingkan
  `save.bondMoments.date` dengan `questDayKey()` saat dibaca.

### 24.6 UI

- **Detail Hero, tab ♥ Affinity** (ditulis ulang): header "Momen
  hari ini: n/2 · Ketuk pasangan untuk detail + Momen."; satu baris
  kompak per pasangan (`♥ Nama · LvN Tingkat · poin/poin-berikut`
  + ` ✓` bila aktif; `MAKS` di rank 10). Panel muat portrait
  (5 pasangan Kael × 18px + header ≈ 122px dari 153px) — tanpa
  paginasi. Tab STAT: one-liner affinity kini juga menampilkan
  `· LvN Tingkat`.
- **Modal pasangan** (`showBondPairModal`): deskripsi, rank/tingkat/
  progres poin, bonus elemen (bila B/A), daftar 4 hadiah (✓ terbuka /
  🔒 terkunci), catatan partner Sumpah bila mentok B, tombol
  `♥ Momen Ikatan · +15 poin (n/2)` (nonaktif + alasan bila belum
  dimiliki atau cap habis). Setelah Momen berhasil, isi berganti jadi
  dialog + `+15 poin` (+ baris naik rank bila ada); tutup → scene
  restart di tab affinity.
- **Modal perayaan naik rank** (`showBondRankUpModal`, gaya modal
  yang sudah ada): judul `♥ Ikatan Naik!`, per pasangan: nama →
  Ikatan LvN · Tingkat, baris `★ Hadiah rank N: …` bila melewati
  rank hadiah (rank 10 menampilkan nama pasif), + 1 baris dialog
  reuse `bond_dialogue`. Muncul saat kembali ke Hub (HubScene.create,
  `delayedCall` 400 ms) dari antrean `HC.pendingBondRankUps`.
  **Perbaikan overflow (ditemukan di screenshot v36c-rankup-modal):**
  12 entri sekaligus (6 pasangan × naik 2 rank) meluber keluar panel
  dan teks tertutup tombol TUTUP — panel mengasumsikan 26px/baris
  padahal dialog yang membungkus ~36–40px. Perbaikan: kenaikan
  dikelompokkan per pasangan (satu baris per pasangan, rank
  tertinggi; semua hadiah yang dilewati tetap disebut), dibatasi
  5 grup (portrait) / 3 grup (landscape), sisanya dikembalikan ke
  antrean + baris "… dan N pasangan lagi (dirayakan setelah ini)",
  dan penutup modal merantai modal berikut-nya setelah 500 ms bila
  antrean masih ada (aman bila pemain sudah pergi: jam scene mati,
  antrean tampil saat kembali ke Tavern).
- **Roster:** baris affinity kini menampilkan rank —
  `♥ Kael+Lyra Lv10 ATK +5% · Mira+Ryn Lv3 HP +5%` (nama mixed-case
  di data, tampil huruf besar karena font Cinzel).
- **Overlay victory:** baris bonus Ikatan (hero yang dapat EXP +5%,
  bonus drop, daftar naik rank) + ringkasan tersimpan di
  `HC.lastBondVictory` (untuk `__HC`).
- Semua teks UI baru dwibahasa ID/EN (STR `bond*` di `main.js`).

### 24.7 Save v6 + migrasi + `__HC`

- Save **v5 → v6**: tambah `bondPoints: {}` (poin per pasangan),
  `bondA: {}` (partner Sumpah per hero), `bondMoments: {date, count}`
  + counter `stats.bondRankUps / bondMoments / bondPassives`.
  `migrateSave` (v1→…→v6) + `loadSave` (cek `!== 6`) + guard
  `bondPoints` (clamp ≥0 int) + `bondA` (id pasangan tak dikenal
  dibuang) + `bondMoments` (bentuk diperbaiki).
- **TANPA poin retroaktif** — keputusan eksplisit. Alasan:
  `stats.wins` hanya menghitung total kemenangan — riwayat battle
  per pasangan tidak pernah dicatat, jadi tidak ada dasar jujur
  untuk mengatribusikan poin ke pasangan tertentu; pemberian
  retroaktif akan melewatkan perayaan naik rank dan langsung
  memberikan hadiah rank 5/7/10 untuk pasangan yang mungkin tidak
  pernah dipakai bersama. Save lama utuh, rank mulai 1, poin 0.
- `__HC` baru: `bondCfg()`, `bondRanks()` (id/a/b/nama/poin/rank/
  tierA/tierB/aPartner/bPartner/hadiah/pasif/bonus-elemen),
  `bondPoints(pair)`, `bondRank(pair)`, `bondTier(pair)`,
  `bondA(hero)`, `bondPairsInParty()`, `bondInherited()`,
  `bondMomentLeft/Used()`, `bondMoment(pairId)`,
  `bondLastVictory()`, `bondRankUpPending()`,
  `bondRankUpModalOpen()`; debug-only `bondSetPoints()`,
  `bondSetRank()`, `bondSetMomentDate()` (simulasi reset harian);
  `state()` menyertakan ringkasan `bond`; `battle()` menyertakan
  `inherited: {from, skill}` per hero + `bondPassivesUsed` /
  `bondPassiveLast`.

### 24.8 Dampak balance

- Hadiah dirancang kecil/situasional: EXP +5% (bukan ATK), 1 skill
  warisan (MP/cooldown skill itu sendiri; tanpa potency; 1 per hero;
  **1× pakai per battle** — penyetelan 10 Des 2026, §24.9), drop
  +10% poin-peluang + 1 material chapter, pasif sekali per battle
  **total** (hanya satu pasangan membantu; shield 30 / heal 15% /
  ATK +20% 2 giliran / evasion +25% 2 giliran).
- Bonus stat Ikatan: maks +4% satu stat (atau SPD +2 flat) per hero
  aktif — seorde dengan bonus affinity +5% yang sudah ada (§15.4:
  DPS party +2–3%) dan jauh di bawah gear SSR +4 (≈ +38% ATK).
- Elemen bonus TIDAK masuk CP (seperti affinity); gate Minimal CP
  boss tidak bergerak.
- Kriteria spot-check (§24.9): boss Hard F-B party UPG10+ dengan
  semua rank pasangan utama di 10 vs rank 1 — selisih clear time
  HARUS <10% lebih cepat. (Hasil di §24.9.)

### 24.9 Verifikasi (10 Des 2026, Playwright Chromium, server :8124)

Semua probe di `.v36c-probes/` (bukti screenshot di `v36-evidence/`
`v36c-*.png`). **0 console error dan 0 failed request di SEMUA probe
Build C.** Peringatan yang muncul hanya artefak headless (WebGL
ReadPixels) + preload (phaser.min.js, title.webp — sudah ada
sebelumnya). Watchdog D7 total 7 trip (bond.js 2, passive.js 1,
passive2.js 2, balance run1 1, balance run2 1) — semuanya pulih
sendiri, semua battle selesai; flakiness D7 yang sudah dikenal
(Build B), bukan cacat Build C.

- **Boot (`boot.js`, 390×844 + 907×510):** Title ~5–6 dtk, Hub
  ~6–23 dtk (variansi beban VM; satu run 47,8 dtk); save v5
  termigrasi ke v6 (`bondPoints {}`, `bondA {}`, `bondMoments
  {date:'',count:0}`); `bondCfg().thresholds` =
  `[0,20,50,90,140,200,270,350,440,540]`; 13 pasangan.
- **Poin + rank (`bond.js`):** 5 kemenangan → 6 pasangan utama
  50 poin / Lv3; modal rank-up tampil lalu tertutup (`open:true`
  → `pending:0`). Kekalahan +4 poin, kemenangan +10 (deterministik
  via `loss-inherited.js`, 4× lolos: oath 50→54, rank 3,
  `lastVictory {won:false, stage:'1-1', points:4}`).
- **EXP rank 3 (`bond.js`):** tanpa rank 3: 20/20/20/20; dengan
  oath-prophecy rank 3: 21/21/20/20, `lastVictory.xpHeroes
  [Kael, Lyra]` — tepat +5% per hero (20 → 21).
- **Skill Warisan (`loss-inherited.js`, klik UI asli):** Kael
  skills `[ember, rally, storm]`, `inherited {fromId:'lyra',
  idx:2}`; 5 tombol command incl. "Stormbolt ♥ | 10 MP"; klik
  tombol → klik target slime: Kael MP 47→37 (−10 = biaya
  Stormbolt), slime HP 5000→4887 (−113 dmg; ekspektasi ~115:
  ATK eff 48 ×1,6 ×1,5 wind-vs-earth × variansi 0,9–1,1),
  `skillsUsed` 1→2, log "Kael: Stormbolt!"; slime lain utuh
  (5000), single-target. CD dasar Stormbolt 0 → CD pasca-pakai
  tetap 0 (benar untuk skill itu); warisan ber-CD >0 belum
  diuji langsung (lihat "Belum terverifikasi").
- **Skill Warisan 1×/battle — penyetelan (§24.2):**
  `loss-inherited.js` run5/run6: ronde 2 Kael `inheritedUsed:
  true`, `__HC.battle()` kael `inherited.used: true`, label
  "Stormbolt ♥ | 10 MP · Terpakai (1×/battle)", klik tombol
  nonaktif → MP tetap 37 (terblokir). `executeSkill` juga menolak
  pemakaian ke-2 (jaring pengaman), auto tidak memilihnya lagi.
- **Aturan 1 partner A + bonus elemen (`bond.js`):**
  `bondA[kael]=oath-prophecy`, tier Oath Kael=A, tier Candle
  Kael=B rank 8 (mentok Akrab, rank tetap naik), tier Oath
  Lyra=A. Kael ATK 45→49 (45×1,05 affinity → ×1,04 A=49); Mira
  DEF 26→27 (+2% B), HP 199→209 (+5% affinity).
- **Drop rank 7 (`bond.js`):** thornwood 16→19 (2 dasar + 1
  bonus), dawn-ore 8→9 (tanpa bonus), `dropBonus:true`,
  `extraMaterial {thornwood,1}`. Gear +10% hanya indikatif
  (5/6 vs 4/6, n kecil).
- **Pasif rank 10 — verifikasi awal (`passive.js`):** 4 jenis
  menyala via `dealDamage` asli (nyala-balas atkUp 2/atkPct 0,2;
  perisai-fajar shield 30; pulih-embun HP 35→60 = heal 26 = 15%
  dari 175; langkah-bayang evasion 2/0,25); partner-mati tidak
  picu, hidup-lagi picu. Hit ke-3 Kael diserap perisai 30→29, HP
  tetap, tidak ada picu baru — sesuai desain (§24.2).
- **Pasif rank 10 — verifikasi ulang pasca-penyetelan
  (`passive2.js`, 4 battle terpisah):** Battle A (oath +
  candle-sword rank 10): nyala-balas menyala, hit ke-2
  TERBLOKIR total-once (candle-sword rank 10 tidak menyala,
  `used` tetap `[oath-prophecy]`, passives 1), hit ke-3 Lyra
  tidak menyala. Battle B (hanya candle-sword): perisai-fajar
  tepat (shield 30, passives 2). Battle C (hanya page-light):
  pulih-embun tepat (HP 35→60). Battle D (hanya
  guard-defector): partner-mati tidak picu (`used []`),
  hidup-lagi langkah-bayang tepat (evasion 2/0,25, passives 4).
  Semua battle menang, 0 gugur.
- **Momen Ikatan (`bond.js` + `pair-modal-fix.js`):** mulai 2
  tersisa; momen ke-1 dan ke-2 berhasil (+15 poin, dialog
  `bond_dialogue` kedua hero), ke-3 ditolak `{ok:false,
  reason:'daily-cap'}`, tersisa 0; reset hari berikut via
  `bondSetMomentDate('2026-12-09')` → tersisa 2, momen berhasil.
  `pair-modal-fix.js`: tombol Momen sepenuhnya di layar portrait
  390 (momentLeft 24, momentRight 224, closeLeft 236,
  closeRight 366, `onScreen:true`; sebelumnya tepi kiri −13,
  terpotong — sudah diperbaiki, terverifikasi di screenshot
  `v36c-pair-modal-fixed.png`); klik Momen 100→115 (+15).
- **Roster + tab Affinity:** baris Roster "♥ Kael+Lyra Lv3 ATK
  +5% · Mira+Ryn Lv3 HP +5%" (Lv1 saat rank 1); tab ♥ Affinity
  menampilkan rank/tingkat/progress per pasangan
  ("♥ Sumpah & Ramalan · Lv10 Sumpah · MAKS ✓").
- **Modal rank-up (`rankup-modal.js` + `rankup-focus.js`):**
  landscape sempurna (3 grup/modal, `contentBottom 328 <
  tutupY 448`, `overflow:false`, rantai modal2, `pending:0`).
  Portrait: 1× anomali modal1 terbaca tertutup di +1500 ms
  (tidak tereproduksi di run fokus 250 ms: modal1 terbuka 5
  grup `pending:1`, tetap terbuka sampai TUTUP, modal2 terantai
  `pending:0`) — dicatat sebagai anomali yang belum terjelaskan,
  bukan klaim lolos.
- **Balance spot-check — run 1 (sebelum penyetelan, GAGAL):**
  F-B Hard party UPG10+ (save `hardmode-test/save-upg10plus.json`,
  Lv10, gear Dawn SSR +5, relik +3, clearedCount 51), n=5/sel,
  `timeScale` 4. Rank 1: ronde [35K, 34K, 15M, 22M, 9M],
  menang 3/5, rata-rata menang 15,33. Rank 10 (tanpa batas):
  [12M, 8M, 10M, 9M, 9M], menang 5/5, rata-rata menang 9,6 →
  **37,4% lebih cepat** (kriteria <10%) — **GAGAL**, pasif
  menyala 2–3×/battle (oath di 5/5 battle).
  **Penyetelan 10 Des 2026 (sesuai brief "kecilkan bonus dan uji
  ulang"):** Skill Warisan hanya 1× per battle per hero;
  pasif rank 10 hanya SEKALI per battle secara keseluruhan
  (bukan sekali per pasangan — sesuai "sekali per battle" di
  brief). Bonus elemen (+4%/+2%) tidak diubah.
- **Balance spot-check — run 2 (sesudah penyetelan):** Rank 1:
  [34K, 10M, 39K, 8M, 10M], menang 3/5, rata-rata menang 9,33.
  Rank 10: [31M, 35M, 9M, 11M, 23M], menang 5/5, rata-rata
  menang 21,8 → **−133,6% (rank 10 LEBIH LAMBAT)** — lolos
  huruf kriteria (<10% lebih cepat). **Catatan jujur:** angka
  ini didominasi noise — sel kontrol rank 1 sendiri berayun
  15,33 (run 1) → 9,33 (run 2), alias 39% antar-run; n=5 tidak
  bisa mengukur efek <10% pada boss ini dengan percaya diri.
  Gabungan kedua run: rata-rata menang rank 1 = 12,3 (6 menang),
  rank 10 = 15,7 (10 menang). **Sinyal yang konsisten di kedua
  run: win rate** — rank 10 menang 10/10, rank 1 menang 6/10;
  penyetelan menghilangkan keunggulan clear-time yang terukur,
  tetapi keunggulan keandalan (reliabilitas) tetap ada. Bila
  keandalan 100%-vs-60% dinilai terlalu kuat, langkah berikut
  adalah mengecilkan magnitudo pasif (mis. perisai 30→20, heal
  15%→10%) atau bonus elemen — butuh keputusan eksplisit, bukan
  penyetelan sepihak lagi.
- **Regresi (`regression.js`):** 1-1 auto menang ronde 2, 0
  gugur; Resonansi terpicu (reactions 0→2 selama sesi, di
  pertarungan F-B; battle 1-1 sendiri 0 reaksi — butuh kombinasi
  elemen yang tidak muncul di 2 ronde itu); Retak Mahkota jalan
  (retaks 0→1, boss F-B `shieldCur` 2→5, `shieldMax` 12, HP
  5000→4728); Estafet Fajar jalan (estafets 0→2); summon ×1
  (gems 5010→4980, −30, summons 1); save/load utuh setelah reload
  (gems, wins, cleared 1-1, owned 5, v6, `bondPoints` 6 pasangan
  utama +10 dari kemenangan 1-1 — sama persis sebelum/sesudah).
- **Insiden saat verifikasi (bukan bug kode):** (a) server :8124
  mati saat restart runtime (10 Des ~19:5x WIB) — server
  dinyalakan ulang (`python3 -m http.server 8124`, pid tercatat)
  dan probe yang mati di tengah jalan (`loss-inherited` run3)
  diulang penuh (run5/run6 lolos). (b) `loss-inherited` run2/run4
  macet di giliran Lyra — diagnosis (`inh-diag.js`): serangan
  wind Lyra vs slime earth = weakness → tawaran Estafet Fajar
  Build B muncul (cmdBar 3 tombol = 2 sekutu + Lewati) dan
  menunggu input manual karena probe mengemudi dengan `sc.auto`
  false; run1 lolos karena RNG (aksi Lyra tidak memicu Estafet).
  Bukan bug Build C. Perbaikan probe: tolak tawaran Estafet
  (Lewati) di loop pengemudi — run5/run6 lolos penuh.
