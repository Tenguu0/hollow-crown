# V36-REFERENCE-NOTES — Riset Sistem RPG untuk Hollow Crown v3.6

> **Tanggal riset:** 10 Desember 2026
> **Tujuan:** riset mekanik RPG terkenal yang BISA diadaptasi ke Hollow Crown v3.6
> (party turn-based web, Phaser 4.1.0, data-driven JSON, 110 hero, 51 stage).
> **ATURAN KERAS (dipatuhi):** riset mekanik saja. TIDAK menjiplak aset/art/nama/karakter
> game lain, TIDAK menyalin 1:1. Semua nama/sistem di Hollow Crown harus orisinal.
> Nama-nama di bawah yang memakai istilah game asal hanya untuk keperluan riset —
> saat implementasi, semuanya diganti nama Hollow Crown (lihat §6).
>
> **Konteks Hollow Crown saat ini (yang sudah ada):** CP / Minimal CP, Energy,
> Crafting, Relic upgrade +1..+3, Skill Enhancement +1..+3, Talent Tree
> account-wide, Reforge, Pair Affinity, Hard Mode, Hollow Spire (endless tower),
> Hunt (boss harian), Expedition (dispatch berjangka), Labyrinth (roguelite),
> Summon pity, Bond scenes, daily quests, achievements.
>
> **Kendala desain yang dipakai menilai tiap sistem:**
> (K1) Web statis tanpa server — semua logika harus jalan di client, tidak ada
>      validasi server, tidak ada data pemain lain secara live.
> (K2) Save di localStorage — state harus kecil, serializable, tahan corrupt.
> (K3) Pemain phone-only, sinyal jelek — sesi pendek, UI ringan, tidak ada
>      dependensi online saat bermain.
> (K4) Art baru mahal — reuse art/data yang ada jauh lebih murah daripada
>      sprite/animasi/UI baru.
> (K5) Balance hardmode sudah ketat — sistem baru tidak boleh merusak kurva
>      kesulitan yang sudah dituning.
> (K6) Energy sudah ada — sistem baru sebaiknya memakai/menghormati economy
>      energy yang ada, bukan menambah mata uang baru tanpa alasan.

---

## Sumber riset

| Game | Sumber 1 | Sumber 2 |
|---|---|---|
| Genshin Impact | dotesports.com — "Genshin Impact Elements and Elemental Reactions Explained" | destructoid.com — "Genshin Impact Elemental Reactions explained" + gameguide.guide (resin/pity) + genshin-impact.fandom.com (Battle Pass) |
| Epic Seven | epic-seven.wiki — "Gear Reforge Guide" | epic7tools.dev — "Steel Workshop guide" + epic-seven.wiki "Expeditions Guide" + epic7tools.dev "daily routine" |
| Fire Emblem | vectree.io — "Fire Emblem: The Blazing Blade" | enkeisha-links.pages.dev — "The Binding Blade" deep guide + fireemblemarchives.com (support bonus tables) |
| Octopath Traveler | macmyths.com — "Beginner's Guide: Breaks, BP and Best Job Pairings" | octopathtraveler0.party — "Break and Boost Explained" + yomiqo.com |
| Persona 5 Royal | ntgame.com — "Confidants" guide | gamefaqs.gamespot.com — "Gameplay Mechanics" + gamers.wiki |
| AFK Journey | en.wikipedia.org — "AFK Journey" | mmodude.com — "AFK Journey Leveling Guide" + kupon.kr beginner guide |
| Hades | eneba.com — "16 Best Roguelite Games" | games.cobaltgraphics.eu + guidevault.online (boons/builds) |
| Slay the Spire | likethisgame.com — "Games Like Slay the Spire" | github.com/panguino — "Roguelike Genre Research" + games.cobaltgraphics.eu |

---

## 1. GENSHIN IMPACT

### 1.1 Elemental Reaction (aura + trigger)
- **Game asal + nama asli:** Genshin Impact — *Elemental Reactions*.
- **Cara kerja singkat:** Menyerang musuh dengan satu elemen menempelkan *aura*
  elemen itu pada musuh. Serangan elemen kedua yang cocok menjadi *trigger* dan
  memicu reaksi. Dua keluarga besar: **Amplifying** (Vaporize Pyro+Hydro dan
  Melt Pyro+Cryo — melipatgandakan damage hit pemicu, 1,5× arah lemah / 2,0×
  arah kuat) dan **Transformative** (Overloaded, Electro-Charged, Superconduct,
  Swirl, Crystallize, dsb. — damage terpisah yang skalanya dari level + stat
  Elemental Mastery pemicu, bukan dari ATK/crit). Hanya stat Mastery pemicu
  yang dihitung; urutan elemen penting (aura vs trigger).
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - COCOK secara konsep: Hollow Crown sudah punya hero berelemen (tersirat dari
    sistem affinity/party) dan party 4 hero — reaksi memberi alasan kuat
    menyusun party berdasarkan kombinasi elemen, bukan sekadar CP tertinggi.
    Ini memperdalam *party synergy* yang diminta koordinator, tanpa art baru:
    hanya butuh ikon/status aura di UI battle (reuse ikon elemen yang ada) dan
    satu tabel reaksi di JSON.
  - TIDAK COCOK bila diadopsi mentah: 7 elemen × ~15 reaksi terlalu kompleks
    untuk battle turn-based phone; aura-gauge (durasi aura) menambah state
    per-musuh yang harus disimpan di tengah battle; pemain phone-only butuh
    aturan yang bisa dihafal dalam 1 layar.
  - Adaptasi yang masuk akal: **versi mini, 4–6 reaksi saja**, trigger =
    "elemen A lalu elemen B pada musuh yang sama dalam 2 giliran" (tanpa gauge
    rumit), multiplier flat 1,5×/2,0×, dan 1–2 reaksi utilitas (mis. bekukan =
    skip giliran musuh, pecah = damage area). Semua data di JSON reaksi.
- **Effort:** SEDANG (logika battle + UI aura + tabel JSON + tuning; tanpa art baru).
- **Risiko balance:** TINGGI bila multiplier 2× diterapkan mentah — hardmode
  yang sudah ketat bisa pecah karena party reaksi mengalahkan DPS check tanpa
  gear. Mitigasi: reaksi hanya memberi bonus pada *hit pemicu* (bukan seluruh
  party), dan boss hardmode diberi resistensi reaksi parsial (mis. reaksi
  hanya 1,25× pada boss) atau aura boss yang "membersihkan" dirinya tiap
  beberapa giliran.

### 1.2 Artifact Sets (set bonus gear)
- **Game asal + nama asli:** Genshin Impact — *Artifacts* (5 slot, main stat +
  substat acak, bonus set 2-piece / 4-piece).
- **Cara kerja singkat:** Gear 5 slot dengan main stat dan substat acak; memakai
  2 atau 4 piece dari set yang sama memberi bonus set (mis. +18% ATK, +40%
  damage reaksi). Farming-nya RNG berlapis (set → main stat → substat) dan
  menjadi endgame grind utama; ada fitur daur ulang (strongbox) dan item
  penukar material.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - COCOK sebagian: Hollow Crown SUDAH punya Relic (+1..+3) dan Crafting —
    menambah **bonus set** (mis. 2 relic dari "keluarga" yang sama = bonus) adalah
    evolusi alami tanpa sistem baru yang besar. Data relic sudah ada di JSON;
    tinggal tambah field `set` + tabel bonus set.
  - TIDAK COCOK bila meniru RNG-nya: substat acak berlapis + farming domain
    tanpa henti adalah grind yang melelahkan dan butuh banyak konten (domain
    baru, currency baru). Pemain phone-only dengan sesi pendek akan frustrasi.
  - Adaptasi yang masuk akal: set bonus deterministik (2-piece/3-piece) pada
    relic yang sudah ada, tanpa substat acak baru. Crafting yang ada bisa
    dipakai untuk "menukar" relic ke set yang diinginkan (biaya material,
    bukan RNG).
- **Effort:** KECIL–SEDANG (field JSON + kalkulasi bonus di battle + sedikit UI).
- **Risiko balance:** SEDANG — bonus set menumpuk dengan Relic +3, Skill +3,
  Talent Tree, dan Reforge; total power creep bisa melewati tuning hardmode.
  Mitigasi: bonus set kecil dan situasional (mis. +8% damage saat HP penuh),
  bukan pengganda mentah.

### 1.3 Spiral Abyss (tower reset berkala, 2 party)
- **Game asal + nama asli:** Genshin Impact — *Spiral Abyss* (12 lantai, lantai
  9–12 reset 2 mingguan, butuh 2 party, bintang per lantai, reward primogem).
- **Cara kerja singkat:** Menara endgame 12 lantai; lantai atas butuh dua party
  penuh (8 karakter), dinilai bintang berdasarkan kecepatan clear; reset tiap
  2 minggu dengan reward mata uang gacha. Memaksa pemain membangun roster
  dalam, bukan 4 hero saja.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - COCOK secara struktur: Hollow Crown SUDAH punya Hollow Spire (endless
    tower) — varian "Abyss" adalah Spire dengan **reset musiman + butuh 2 party
    + skor bintang**. Reuse 100%: musuh, stage data, dan UI tower yang ada.
  - TIDAK COCOK bila meniru reset 2 mingguan dengan reward gacha: tanpa server,
    reset berbasis tanggal lokal bisa dimanipulasi (ubah jam HP); dan reward
    gacha tiap 2 minggu menggerus nilai pity Summon yang sudah ada.
  - Adaptasi yang masuk akal: **"Spire Musiman" bulanan** — lantai tetap (reuse
    data Spire), skor = lantai tertinggi + bintang kecepatan, reward sekali per
    musim berupa material (bukan summon). Syarat 2 party memaksa pemain memakai
    8 dari 110 hero — ini bagus untuk roster depth.
- **Effort:** KECIL–SEDANG (varian mode dari Spire + skor bintang + reset
  berbasis tanggal + reward track JSON).
- **Risiko balance:** RENDAH–SEDANG — syarat 2 party bisa terasa menghukum
  pemain baru yang baru punya 4–5 hero kuat. Mitigasi: mode ini dibuka setelah
  stage tertentu / CP tertentu, dan lantai awal bisa dilewati 1 party.

### 1.4 Resin / Energy (stamina regenerasi + condensed)
- **Game asal + nama asli:** Genshin Impact — *Original Resin* (cap 160→200,
  regen 1 per 8 menit, ~180/hari) + *Condensed Resin* (craft dari 40 resin +
  1 core → klaim reward ganda dalam 1 run).
- **Cara kerja singkat:** Semua reward bermakna (boss, domain) dibayar dengan
  resin. Condensed resin membiarkan pemain "menyimpan" resin dan klaim ganda,
  sehingga sesi singkat tetap efisien.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - Hollow Crown SUDAH punya Energy — yang bisa diadopsi bukan sistemnya,
    melainkan **ide "condensed"-nya**: item/tombol "klaim ganda" untuk pemain
    yang hanya sempat login sebentar (sangat cocok untuk phone-only sinyal
    jelek). Mis. tombol "Sweep ×2" di Hunt/stage yang sudah clear: bayar 2×
    energy, dapat 2× reward, tanpa battle.
  - TIDAK COCOK: mengubah angka regen/cap energy yang sudah ada — pemain sudah
    terbiasa, dan perubahan economy berisiko merusak semua tuning.
- **Effort:** KECIL (tombol sweep ganda + perhitungan reward; reuse sistem
  reward yang ada).
- **Risiko balance:** RENDAH — sweep ganda tidak menambah reward per energy,
  hanya menghemat waktu. Risiko utama: pemain kehabisan konten lebih cepat
  (bukan risiko balance combat).

### 1.5 Pity Gacha (soft pity 74, hard pity 90, 50/50 → guaranteed)
- **Game asal + nama asli:** Genshin Impact — *Wish pity*: rate dasar 5★ 0,6%,
  soft pity mulai pull ke-74 (rate naik linear), hard pity 90 (dijamin 5★);
  kalah 50/50 (dapat karakter standar) → 5★ berikutnya dijamin banner.
- **Cara kerja singkat:** Jaminan deterministik di ujung RNG: semakin lama tidak
  dapat, semakin besar peluang; ada "garansi kalah sekali lalu menang".
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - Hollow Crown SUDAH punya Summon pity — yang bisa diadopsi adalah **lapisan
    fairness di atasnya**: (a) *soft pity* (rate naik bertahap sebelum hard
    pity, bukan lompatan tiba-tiba), (b) *garansi setelah kalah* — bila pity
    menghasilkan hero duplikat/rate rendah, pity berikutnya dijamin hero
    unggulan/banner. Ini membuat summon terasa adil tanpa mengubah economy.
  - TIDAK COCOK: sistem 50/50 dengan dua pool (standar vs banner) bila Summon
    kita hanya satu pool — tidak ada yang perlu di-"menangkan".
- **Effort:** KECIL (perubahan angka/aturan di logika summon + teks UI).
- **Risiko balance:** RENDAH — pity adalah soal persepsi keadilan, bukan power
  combat. Risiko: bila garansi terlalu murah, pemain mendapat hero unggulan
  terlalu cepat dan konten stage terasa mudah. Mitigasi: garansi hanya berlaku
  untuk 1 hero unggulan per periode, dan tetap butuh pull penuh.

---

## 2. EPIC SEVEN

### 2.1 Hunt (boss farming per-set gear)
- **Game asal + nama asli:** Epic Seven — *Hunt* (Wyvern/Golem/Banshee/
  Azimanak/Caides; tiap Hunt menjatuhkan material untuk set gear tertentu).
- **Cara kerja singkat:** Boss yang difarm berulang; tiap boss terikat pada
  set gear tertentu (Wyvern → Speed/Crit/Hit/Immunity; Golem → Attack/HP/
  Defense/Resist; dst.). Material Hunt dipakai crafting gear set itu di Steel
  Workshop.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - Hollow Crown SUDAH punya Hunt (boss harian) — yang bisa diadopsi adalah
    **pembedaan Hunt per-set**: tiap boss Hunt menjatuhkan material untuk
    keluarga relic tertentu, sehingga pemain memilih boss sesuai build yang
    dikejar (bukan sekadar boss yang paling mudah). Ini bersinergi langsung
    dengan ide set bonus relic (§1.2).
  - Effort kecil karena Hunt, boss, dan crafting sudah ada; yang baru hanya
    pemetaan boss→set dan drop table di JSON.
- **Effort:** KECIL.
- **Risiko balance:** RENDAH–SEDANG — bila satu set jelas terkuat, semua pemain
  farm boss yang sama dan boss lain mati kontennya. Mitigasi: rotasi harian
  (tiap hari 1–2 Hunt "bonus") dan set yang situasional, bukan universal.

### 2.2 Expedition (rantai 5 boss + morale/camp)
- **Game asal + nama asli:** Epic Seven — *Expeditions* (rantai 5 boss, sistem
  morale: setelah tiap boss pilih *camp* untuk buff dengan biaya morale, atau
  *skip* untuk hemat morale; morale habis = tim di bawah stat dasar di boss
  akhir).
- **Cara kerja singkat:** Bukan 1 boss, melainkan 5 boss berurutan dengan
  keputusan di antaranya: ambil buff sekarang atau simpan sumber daya untuk
  akhir. Boss akhir 3 fase (normal → kepompong invulnerable → enraged).
  Versi lama: konten guild kooperatif (Wanted Poster + undang teman/guild);
  versi baru: mode taktis solo dengan morale.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - COCOK: Hollow Crown SUDAH punya Expedition (dispatch berjangka) — nama
    sama, isi berbeda. Yang bisa diadopsi adalah **varian "rantai boss +
    keputusan camp"** sebagai mode baru ATAU sebagai evolusi Expedition yang
    ada: kirim party melewati 3–5 node, tiap node pilih buff/debuff, sumber
    daya (morale) terbatas. Ini memberi mode PvE yang butuh perencanaan,
    bukan sekadar CP check — dan reuse musuh/stage yang ada.
  - TIDAK COCOK: versi kooperatif guild (butuh pemain lain + server) — lihat
    §2.4. Juga jangan bentrok dengan Expedition dispatch yang sudah ada:
    beri nama mode berbeda di Hollow Crown (mis. "Rantai" — lihat §6).
  - Adaptasi yang masuk akal: 3 node (bukan 5, demi sesi pendek phone),
    tiap node pilih 1 dari 3 buff, morale = "stamina party" yang berkurang
    tiap node; boss akhir 2 fase.
- **Effort:** SEDANG (mode baru: peta node + pilihan buff + morale + boss
  multi-fase; reuse battle engine dan data musuh).
- **Risiko balance:** SEDANG — buff camp yang menumpuk bisa membuat boss akhir
  trivial bila pemain memilih buff yang "benar"; sebaliknya pemain yang salah
  pilih bisa stuck tanpa jalan keluar. Mitigasi: buff kecil dan defensif
  (heal, shield) lebih aman daripada pengganda damage; sediakan opsi "mundur
  dengan sebagian reward".

### 2.3 Gear Reforge (naik tier gear + reroll satu substat)
- **Game asal + nama asli:** Epic Seven — *Reforge* (gear Lv.85 +15 bisa
  di-reforge ke Lv.90: main stat + semua substat naik tetap) + *Modification
  Gems* (reroll SATU substat pilihan dalam rentang, tanpa mengganti gear).
- **Cara kerja singkat:** Dua lapis endgame gear: (1) reforge = naik tier
  dengan bonus tetap (deterministik), (2) modification = perbaiki satu substat
  yang jelek dengan reroll terbatas. Enhancement +3/+6/+9/+12/+15 membuka
  substat satu per satu (jadi pemain menilai gear di +3 dulu sebelum komit).
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - Hollow Crown SUDAH punya Reforge — yang bisa diadopsi adalah **lapisan
    "modification"**: reroll SATU substat relic (atau satu bonus) dengan biaya
    material, terbatas per relic. Ini memberi pemain jalan memperbaiki relic
    "hampir bagus" tanpa farming ulang dari nol, dan memakai material Hunt/
    crafting yang sudah ada sebagai sink.
  - TIDAK COCOK: meniru sistem +15 dengan reveal substat bertahap — Relic
    kita sudah +1..+3 dan pemain sudah paham; menambah 15 tingkat hanya
    menambah grind tanpa kedalaman baru.
- **Effort:** KECIL–SEDANG (UI reroll + logika RNG terbatas + biaya material).
- **Risiko balance:** SEDANG — reroll tanpa batas = pemain bisa memaksakan
  substat sempurna dan merusak tuning hardmode. Mitigasi: reroll dibatasi
  (mis. maks 3× per relic, biaya naik tiap kali, hasil tetap acak dalam
  rentang — tidak bisa memilih hasil).

### 2.4 Guild (aid harian, donasi, Guild War, World Boss)
- **Game asal + nama asli:** Epic Seven — *Guild*: aid harian (minta/bantu
  material, dibayar Brave Crests), donasi gold, misi mingguan + peti mingguan,
  Guild War 3×/minggu (Senin/Rabu/Jumat), World Boss 2×/minggu.
- **Cara kerja singkat:** Lapisan sosial + kompetitif: hadiah datang dari
  interaksi antar pemain (bantu, donasi, perang guild terjadwal) dan dari
  boss bersama.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - TIDAK LAYAK di v3.6 (lihat §5): **K1 — web statis tanpa server** membuat
    guild asli mustahil (tidak ada pemain lain, tidak ada jadwal bersama,
    tidak ada validasi). "Guild palsu" (NPC guild / guild bot) terasa hampa
    dan berisiko mengecewakan pemain saat ketahuan.
  - Yang BISA diadopsi tanpa server: **"guild-lite" satu arah** — (a) misi
    mingguan bersama "sekutu NPC" yang progresnya dihitung dari aktivitas
    pemain sendiri (bukan pemain lain), (b) World Boss mingguan solo dengan
    papan skor lokal (best damage pribadi, bukan ranking global), (c) sistem
    "pinjam hero" dari roster NPC/teman simulasi. Semua ini sebenarnya adalah
    konten solo berkulit sosial — jujur secara desain, tapi harus disajikan
    apa adanya (jangan berpura-pura ada pemain lain).
- **Effort:** SEDANG–BESAR bila dibuat "terasa" seperti guild (NPC, dialog,
  papan skor); KECIL bila hanya misi mingguan + boss mingguan.
- **Risiko balance:** RENDAH (konten solo) — risikonya reputasi, bukan angka:
  pemain yang merasa "ditipu" guild palsu akan kehilangan kepercayaan.

### 2.5 Arena (PvP ranking mingguan)
- **Game asal + nama asli:** Epic Seven — *Arena*: flag harian, lawan tim
  pemain lain (AI), reward liga mingguan + season points.
- **Cara kerja singkat:** PvP asinkron: menyerang tim pertahanan pemain lain
  yang dikendalikan AI; peringkat liga memberi reward mingguan.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - TIDAK LAYAK sebagai PvP asli (K1 — tanpa server tidak ada tim pemain lain).
  - Yang BISA diadopsi: **"Arena simulasi"** — lawan tim yang dibuat dari
    template roster (kombinasi hero + gear dari data yang ada, digerakkan AI
    battle yang sama), dengan liga mingguan berbasis tanggal lokal dan reward
    material. Ini pada dasarnya adalah mode PvE berkulit PvP: layak, tapi
    harus diakui sebagai simulasi (mis. "bayangan" lawan) agar tidak terasa
    menipu. Nilai tambahnya nyata: memaksa pemain berpikir soal pertahanan
    (tim yang diserang AI) dan memberi alasan membangun hero kedua/ketiga.
- **Effort:** SEDANG (generator tim lawan + AI pertahanan + liga mingguan +
  reward track).
- **Risiko balance:** SEDANG — AI pertahanan yang buruk membuat mode trivial;
  tim lawan yang terlalu kuat membuat frustrasi. Mitigasi: kesulitan naik
  bertahap per liga, dan tim lawan dibuat dari hero yang pemain sudah kenal.

### 2.6 Daily Routine / Diary (checklist harian + mingguan + pass)
- **Game asal + nama asli:** Epic Seven — *Three Sisters' Diary* + *Reputation*
  + *Pass*: checklist misi harian/mingguan (login, habiskan energy, arena,
  summon, enhance gear, dsb.) dengan reward; ada juga *Quick Battle* (10×/
  hari, auto-clear stage yang sudah lolos).
- **Cara kerja singkat:** Game memberi daftar tugas kecil yang menuntun pemain
  memakai semua sistem tiap hari; menyelesaikannya memberi mata uang pass.
  Quick Battle = sweep stage yang sudah clear tanpa bertarung.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - COCOK: Hollow Crown SUDAH punya daily quests — yang bisa diadopsi adalah
    **(a) misi mingguan** (lapisan di atas harian, reward lebih besar), dan
    **(b) Quick Battle / sweep** untuk stage yang sudah clear (sangat cocok
    untuk phone-only sinyal jelek: 1 tap, tanpa battle, bayar energy).
    Keduanya reuse sistem yang ada.
- **Effort:** KECIL (misi mingguan = tabel JSON baru + UI klaim; sweep = reuse
  kalkulasi reward stage).
- **Risiko balance:** RENDAH — sweep tidak menambah reward per energy (lihat
  §1.4); misi mingguan hanya mengarahkan pemain ke konten yang sudah ada.

---

## 3. FIRE EMBLEM

### 3.1 Support / Affinity Rank (C → B → A, bonus saat berdekatan)
- **Game asal + nama asli:** Fire Emblem (GBA: Binding Blade / Blazing Blade;
  Path of Radiance / Radiant Dawn) — *Support Conversations* + *Affinity*.
- **Cara kerja singkat:** Dua unit yang mengakhiri giliran berdekatan
  mengumpulkan support point; cukup poin → percakapan → naik rank C, B, A.
  Tiap rank memberi bonus stat (hit, avoid, crit, def, atk) saat kedua unit
  berada dalam 3 petak; besar bonus ditentukan kombinasi *affinity* elemen
  kedua unit (Fire, Thunder, Wind, Ice, Dark, Light, Anima — tiap pasangan
  punya tabel bonus berbeda). Batasan: satu unit hanya bisa A-rank dengan
  SATU partner (pilihan bermakna), dan poin per chapter dibatasi (tidak bisa
  di-grind dalam satu map).
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - SANGAT COCOK: Hollow Crown SUDAH punya **Pair Affinity** — sistem ini
    adalah pendalaman alaminya. Yang bisa diadopsi: (a) **rank C/B/A** dengan
    bonus bertingkat (saat ini affinity kemungkinan flat — rank memberi
    progresi), (b) **bonus ditentukan kombinasi elemen** kedua hero (tabel
    pasangan elemen — reuse elemen yang ada), (c) **batas 1 partner A-rank**
    per hero (pilihan bermakna: siapa partner "jiwa" tiap hero), (d) poin
    affinity didapat dari bertarung bersama (bukan dari menu) — ini membuat
    pemain membawa pasangan yang sama berulang kali.
  - Perhatian: jangan menambah percakapan/cutscene baru (K4 — art/tulisan
    mahal). Rank-up cukup lewat UI + teks singkat reuse Bond scenes yang ada.
- **Effort:** KECIL–SEDANG (field rank di save + tabel bonus pasangan elemen +
  akumulasi poin dari battle + UI rank).
- **Risiko balance:** SEDANG — bonus A-rank yang menumpuk dengan Talent Tree
  + Relic +3 bisa menggeser tuning hardmode. Mitigasi: bonus affinity kecil
  dan defensif/akurasi (hit/avoid/crit kecil), bukan pengganda ATK; dan batas
  1 A-rank mencegah semua pasangan max.

### 3.2 Weapon Triangle (pedang > kapak > tombak > pedang; sihir segitiga sendiri)
- **Game asal + nama asli:** Fire Emblem — *Weapon Triangle*: keunggulan
  memberi +1 Attack dan +10 Hit (kerugian sebaliknya); ada senjata *reaver*
  yang membalik segitiga, senjata efektif (busur vs terbang), dan rank senjata
  E–S yang membatasi pemakaian gear.
- **Cara kerja singkat:** Batu-gunting-kertas antar jenis senjata; menempatkan
  unit yang tepat melawan musuh yang tepat adalah skill inti.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - COCOK sebagai **lapisan kedua di atas elemen**: bila hero sudah punya
    elemen, weapon triangle bisa menjadi "tipe senjata" (pedang/kapak/tombak/
    busur/dll.) yang memberi ±damage kecil melawan tipe musuh tertentu. Ini
    memberi alasan membawa hero dengan senjata berbeda, bukan hanya elemen
    berbeda.
  - TIDAK COCOK bila diterapkan mentah sebagai segitiga 3-arah yang kaku:
    dengan 110 hero, memetakan tiap hero ke 1 senjata + menyeimbangkan
    segitiga di 51 stage + hardmode adalah pekerjaan tuning besar; dan
    segitiga bisa bertabrakan dengan sistem reaksi elemen (§1.1) — dua sistem
    "siapa kuat lawan siapa" sekaligus membingungkan pemain phone-only.
  - Rekomendasi: **pilih SATU** — reaksi elemen (§1.1) ATAU weapon triangle,
    jangan keduanya. Reaksi elemen lebih cocok karena party 4 hero dan
    berbasis urutan serangan (lebih interaktif di turn-based) daripada
    segitiga statis.
- **Effort:** SEDANG (field tipe senjata per hero + tabel keunggulan + UI
  indikator + tuning 51 stage).
- **Risiko balance:** TINGGI — segitiga mengubah nilai tiap hero (hero yang
  "kalah segitiga" jadi tidak terpakai di stage tertentu) dan bisa merusak
  tuning hardmode yang sudah ketat. Mitigasi: bonus kecil (±10% damage) dan
  hanya sebagai tiebreaker, bukan penentu.

### 3.3 Permadeath-lite / Roguelite (unit mati = hilang)
- **Game asal + nama asli:** Fire Emblem — *Permadeath* (unit yang gugur hilang
  selamanya; game modern menambahkan Casual Mode sebagai alternatif).
- **Cara kerja singkat:** Kekalahan punya konsekuensi permanen; pemain bermain
  hati-hati, merencanakan tiap langkah, dan menerima kehilangan.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - TIDAK LAYAK sebagai permadeath hero permanen: pemain mengumpulkan 110
    hero lewat Summon pity — menghapus hero yang sudah di-summon karena kalah
    sekali akan terasa menghukum dan merusak kepercayaan pada sistem summon.
  - Yang BISA diadopsi (dan sudah ada sebagian di Labyrinth): **permadeath
    DALAM SATU RUN** — hero yang gugur di Labyrinth/roguelite tidak bisa dipakai
    lagi sampai run selesai. Ini adalah konsekuensi yang tepat: berat di dalam
    run, nol di luar run.
- **Effort:** KECIL (aturan run: hero gugur = dikunci sampai run berakhir;
  Labyrinth sudah punya struktur run).
- **Risiko balance:** RENDAH — hanya memengaruhi mode roguelite, bukan progres
  utama. Risiko: pemain frustrasi bila run panjang dan hero kunci gugur di
  awal. Mitigasi: sediakan item/altar revive terbatas di dalam run (lihat
  §7.2).

---

## 4. OCTOPATH TRAVELER

### 4.1 Break System (Shield Points + weakness → Break → musuh kehilangan giliran + crit)
- **Game asal + nama asli:** Octopath Traveler — *Break*: tiap musuh punya
  Shield Points dan sejumlah weakness tersembunyi (jenis senjata / elemen).
  Serangan yang cocok mengurangi 1 shield; shield 0 → musuh **Break**: kehilangan
  giliran saat ini + giliran berikut, dan semua serangan ke musuh itu menjadi
  critical. Weakness terungkap saat dieksploitasi (atau lewat skill Analyze).
  Hit weakness juga memberi +~30% damage.
- **Cara kerja singkat:** Pertarungan punya ritme dua fase: *persiapan*
  (kupas shield dengan serangan murah yang cocok) lalu *payoff* (hajar habis
  saat musuh Break). Timing Break sebelum serangan besar boss (charge-up)
  membatalkan serangan itu.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - SANGAT COCOK — ini kandidat terkuat untuk v3.6 (lihat §6): (a) memberi
    **kedalaman taktis** tanpa menambah stat/gear baru — yang penting adalah
    *pilihan serangan*, bukan CP; (b) reuse data yang ada: weakness = elemen/
    tipe serangan hero (dari data hero), shield = angka per musuh di JSON
    (mis. 3–8); (c) membuat hero "lemah" tetap berguna bila senjatanya cocok
    (membantu roster depth 110 hero); (d) boss hardmode bisa diberi shield
    lebih besar + pola charge-up yang bisa dibatalkan Break — ini menambah
    skill expression di konten tersulit tanpa mengubah angka damage dasar.
  - Perhatian: weakness tersembunyi yang harus ditebak bisa membuat frustrasi
    di phone; mitigasi: weakness musuh biasa ditampilkan setelah pertama kali
    ditemukan (disimpan di bestiary lokal), dan boss menampilkan 1 weakness
    awal. Turn-based Hollow Crown sudah punya giliran — Break tinggal
    memodifikasi urutan giliran + multiplier crit.
- **Effort:** SEDANG (field shield + weakness per musuh di JSON + logika Break
  di battle engine + UI shield/weakness + bestiary lokal + tuning shield
  per stage/boss).
- **Risiko balance:** TINGGI bila multiplier crit saat Break terlalu besar
  (2× di Octopath) — DPS check hardmode bisa runtuh karena pemain "menabung"
  damage untuk jendela Break. Mitigasi: multiplier Break moderat (1,5×) dan
  shield boss hardmode cukup besar sehingga Break terjadi 1–2× per
  pertarungan boss, bukan tiap giliran; dan boss mendapat "Break resist"
  (shield pulih sebagian setelah Break).

### 4.2 Boost Points (bank 1 BP/giliran, belanjakan untuk aksi ×2–×4)
- **Game asal + nama asli:** Octopath Traveler — *Boost Points (BP)*: tiap
  karakter mendapat +1 BP per giliran (maks 3–5 disimpan); membelanjakan BP
  membuat serangan biasa menghantam berkali-kali (×2/×3/×4) atau memperkuat
  sihir/heal; karakter yang memakai BP TIDAK mendapat BP di giliran berikut.
- **Cara kerja singkat:** Sumber daya timing: simpan BP untuk jendela Break,
  atau belanjakan untuk kupas shield lebih cepat. Aturan "tidak dapat BP
  setelah boost" menghukum pemakaian sembarangan.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - COCOK sebagai pasangan Break (§4.1): BP memberi pemain keputusan tiap
    giliran ("simpan atau belanjakan?") dan membuat jendela Break terasa
    seperti payoff. Implementasi ringan: satu angka per hero di battle state,
    tanpa save permanen (BP reset tiap battle).
  - TIDAK COCOK bila BP juga dipakai untuk skill (biaya skill sudah ada
    lewat sistem yang ada — jangan dobel sumber daya). Batasi BP hanya untuk
    *serangan dasar* (multi-hit) agar tidak bertabrakan dengan Skill
    Enhancement +1..+3.
  - Alternatif yang lebih murah: tanpa BP terpisah — serangan dasar yang
    mengenai weakness otomatis "mengisi" meter burst party. Tapi BP asli
    lebih mudah dipahami pemain (angka 0–3 yang terlihat).
- **Effort:** KECIL–SEDANG (state BP per hero di battle + UI + aturan
  multi-hit; tanpa save, tanpa art baru).
- **Risiko balance:** SEDANG — multi-hit ×4 pada serangan dasar bisa
  mengalahkan skill yang sudah di-enhance. Mitigasi: BP hanya melipatgandakan
  *jumlah hit serangan dasar* (bukan skill), dan tiap hit tambahan damage-nya
  lebih kecil (mis. 100% / 70% / 50% / 40%).

### 4.3 Job / Sub-job (job kedua, skill silang, 1 pemegang per job)
- **Game asal + nama asli:** Octopath Traveler — *Jobs*: tiap traveler punya
  job utama; shrine memberi *secondary job* (satu job kedua per karakter, dan
  tiap job kedua hanya bisa dipegang 1 karakter dalam satu waktu). Skill job
  kedua bisa dipelajari dengan JP; support skill yang sudah dipelajari tetap
  bisa dipakai meski job diganti.
- **Cara kerja singkat:** Kustomisasi peran: Scholar bisa jadi Cleric sampingan,
  Warrior bisa belajar skill Hunter. Keterbatasan "1 pemegang per job" memaksa
  pilihan.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - COCOK sebagian: 110 hero dengan peran tetap bisa diberi **"peran kedua"
    terbatas** — mis. hero DPS bisa memakai 1 skill support dari hero lain
    yang sudah max Bond/affinity dengannya. Ini reuse skill yang ada (tanpa
    skill baru) dan memberi alasan menaikkan Bond.
  - TIDAK COCOK bila meniru sistem job penuh (8 job × shrine × JP): butuh
    konten (shrine, JP currency, skill tree per job) dan menambah lapisan
    progresi yang bersaing dengan Talent Tree account-wide yang sudah ada.
  - Adaptasi yang masuk akal: **"Warisan Skill"** — hero yang mencapai Affinity
    A-rank dengan partner bisa memakai 1 skill partner itu (sekali per
    battle, atau dengan cooldown). Kecil, bermakna, dan terikat pada sistem
    yang sudah ada.
- **Effort:** SEDANG (aturan warisan skill + UI pilih skill + batasan; reuse
  data skill yang ada).
- **Risiko balance:** SEDANG–TINGGI — skill silang bisa menciptakan kombo
  yang tidak pernah diuji (mis. healer memakai skill burst DPS). Mitigasi:
  batasi ke skill *support/utility* saja (bukan skill damage utama), dan
  sekali per battle.

---

## 5. PERSONA 5 ROYAL

### 5.1 Fusion (gabung 2+ Persona → Persona baru, warisan skill, alarm)
- **Game asal + nama asli:** Persona 5 Royal — *Fusion* (Velvet Room):
  gabungkan 2 (atau 3+ untuk special fusion) Persona menjadi Persona baru
  yang lebih kuat mengikuti tabel arcana; skill bisa diwariskan ke hasil
  fusion; Confidant rank memberi bonus EXP fusion; *Fusion Alarm* (Royal)
  bisa menghasilkan Persona overpowered dengan stat/skill unik.
- **Cara kerja singkat:** Koleksi menjadi bahan: duplikat/Persona lemah
  "dikorbankan" untuk membuat yang lebih kuat, dengan hasil yang bisa
  diprediksi dari tabel (bukan murni acak).
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - COCOK dengan catatan: Hollow Crown punya 110 hero + Summon yang
    menghasilkan duplikat. **Fusion hero** memberi guna bagi duplikat: 2–3
    duplikat hero yang sama (atau hero se-elemen) → hero itu naik tier /
    membuka skill pasif baru / menaikkan level cap. Ini memecahkan masalah
    klasik gacha: "duplikat tidak berguna".
  - TIDAK COCOK bila meniru tabel fusion Persona (kombinasi A+B = C yang
    berbeda): Hollow Crown tidak punya "Persona" yang bisa berubah identitas;
    hero adalah karakter tetap. Fusion harus berupa **evolusi/ascension**,
    bukan transformasi identitas.
  - Adaptasi yang masuk akal: **"Ascension"** — 2 duplikat hero yang sama +
    material → hero naik 1 bintang/tier (stat naik, buka 1 pasif baru dari
    daftar pasif yang sudah ada di JSON). Deterministik, bukan RNG.
- **Effort:** SEDANG (UI fusion + aturan resep di JSON + pasif baru per tier
  + tuning stat).
- **Risiko balance:** TINGGI — pemain yang banyak summon (whale/beruntung)
  mendapat hero berbintang tinggi yang merusak tuning stage/hardmode.
  Mitigasi: ascension dibatasi (maks +1 atau +2 tier), bonus stat moderat
  (mis. +5% per tier), dan konten hardmode di-tuning dengan asumsi pemain
  punya beberapa hero ter-ascend (bukan nol).

### 5.2 Social Link / Confidant Rank (10 rank, unlock kemampuan, terikat kalender)
- **Game asal + nama asli:** Persona 5 Royal — *Confidants*: 22–23 karakter,
  masing-masing 10 rank; naik rank dengan menghabiskan slot waktu (siang/
  malam) + memilih dialog yang disukai; tiap rank membuka kemampuan baru
  (bantuan battle, layanan, bonus fusion, slot waktu ekstra). Kalender
  membatasi: tiap hari hanya 1–2 slot, dan tiap Confidant hanya tersedia di
  hari tertentu.
- **Cara kerja singkat:** Hubungan = progresi. Waktu adalah sumber daya
  langka; pemain memilih siapa yang diprioritaskan, dan pilihan itu membuka
  kemampuan yang mengubah cara bermain (mis. Temperance rank 10 = bisa
  keluar malam setelah dungeon — praktis menggandakan waktu luang).
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - COCOK sebagian: Hollow Crown SUDAH punya **Bond scenes** dan **Pair
    Affinity** — Confidant adalah versi yang lebih dalam dari keduanya.
    Yang bisa diadopsi: (a) **rank Bond 1–10** (bukan sekadar scene sekali),
    (b) tiap rank membuka hadiah *fungsional* (bukan hanya cerita): mis.
    rank 3 = +5% EXP bersama, rank 5 = buka skill warisan (§4.3), rank 10 =
    pasif unik pasangan; (c) **jadwal harian**: tiap hari hanya bisa menaikkan
    Bond sejumlah pasangan (mis. 2 "momen" per hari) — ini memberi alasan
    login harian tanpa memaksa.
  - TIDAK COCOK: kalender Persona yang ketat (deadline cerita, hari tertentu,
    cuaca) — Hollow Crown tidak punya kalender cerita; memaksakan deadline
    akan membuat pemain phone-only stres ketinggalan. Juga jangan tambah
    dialog bercabang (K4 — tulisan mahal).
  - Perhatian tumpang tindih: Bond rank 1–10 + Pair Affinity C/B/A (§3.1)
    adalah DUA nama untuk hal yang sama. **Pilih satu kerangka**: sarankan
    gabungkan — Affinity rank C/B/A sebagai "tingkat", Bond rank 1–10 sebagai
    "poin di dalamnya" — atau sederhanakan jadi satu saja (Bond 1–10, dengan
    hadiah di rank 3/5/7/10).
- **Effort:** SEDANG (sistem rank + tabel hadiah + batas harian + UI; reuse
  Bond scenes yang ada sebagai konten rank-up).
- **Risiko balance:** SEDANG — hadiah fungsional Bond (terutama yang
    menggandakan waktu/energy) bisa merusak economy. Mitigasi: hadiah Bond
    berupa bonus kecil dan situasional (EXP, drop rate, bukan energy gratis);
    jangan pernah memberi "slot waktu ekstra" yang melipatgandakan progres.

### 5.3 Calendar / Daily Life (slot waktu, deadline palace, social stats)
- **Game asal + nama asli:** Persona 5 Royal — *Calendar*: tahun ajaran
  April–Maret; tiap hari punya slot (pagi/siang/malam); aktivitas (dungeon,
  Confidant, kerja paruh waktu, naik social stat Knowledge/Guts/Proficiency/
  Kindness/Charm) memakai slot; dungeon punya deadline 2–3 minggu.
- **Cara kerja singkat:** Manajemen waktu sebagai inti permainan: segala hal
  bersaing untuk slot yang sama.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - TIDAK LAYAK sebagai sistem kalender penuh: Hollow Crown adalah game
    stage-based tanpa cerita kalender; pemain phone-only butuh "main kapan
    sempat", bukan "main sebelum deadline". Deadline menciptakan FOMO yang
    tidak sesuai dengan ritme pemain kita.
  - Yang BISA diadopsi (dan sudah ada sebagian): **social stats ringan** —
    mis. 3–5 stat akun (Keberanian, Wawasan, dsb.) yang naik dari aktivitas
    (bukan dari battle) dan membuka syarat Bond/quest tertentu. Tapi ini
    menambah mata uang progres baru — hanya layak bila ada konten yang
    membutuhkannya (mis. syarat membuka Bond rank tinggi). Tanpa kebutuhan
    itu, ini hanya angka pajangan.
- **Effort:** SEDANG–BESAR (kalender penuh) / KECIL (social stats ringan).
- **Risiko balance:** RENDAH (social stats) sampai TINGGI (deadline — bisa
  membuat pemain kehilangan konten permanen karena telat, sangat buruk untuk
  game tanpa server yang tanggalnya bisa diubah).

### 5.4 Baton Pass (serang weakness → knock down → oper ke teman dengan bonus damage)
- **Game asal + nama asli:** Persona 5 Royal — *Baton Pass*: mengenai weakness
  musuh atau crit membuat musuh jatuh; pemain bisa mengoper giliran ke
  rekan, yang mendapat +25%/50%/75% damage per operan beruntun (bisa
  di-upgrade lewat mini-game darts).
- **Cara kerja singkat:** Weakness bukan hanya damage — ia memberi *giliran
  ekstra yang bisa dioper*, sehingga party yang kompak bisa merangkai kombo.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - COCOK sebagai pasangan Break (§4.1): **"Oper Giliran"** — saat hero
    mengenai weakness (atau saat musuh Break), hero itu bisa mengoper
    gilirannya ke rekan dengan bonus damage kecil (+15%/25%). Ini membuat
    urutan party bermakna dan memberi payoff langsung untuk menyerang
    weakness, tanpa menambah sumber daya baru.
  - Lebih murah daripada BP (§4.2) bila harus memilih satu: Baton Pass tidak
    butuh state baru (hanya flag "bisa oper" di giliran itu), sedangkan BP
    butuh angka per hero + aturan freeze.
- **Effort:** KECIL (flag oper + bonus damage + UI tombol oper; reuse sistem
  giliran yang ada).
- **Risiko balance:** SEDANG — rantai oper yang panjang bisa melipatgandakan
  damage di luar perkiraan. Mitigasi: oper hanya 1× per giliran, bonus
  dibatasi (+25% maks), dan tidak bisa oper ke hero yang sudah bertindak.

---

## 6. AFK JOURNEY

### 6.1 AFK / Idle Rewards (progres saat offline, berdasarkan stage tertinggi)
- **Game asal + nama asli:** AFK Journey (dan AFK Arena) — *AFK Rewards*:
  sumber daya terakumulasi otomatis berdasarkan stage AFK tertinggi yang
  dicapai; pemain mengklaim saat login; ada "instant skip" (klaim ~2 jam
  progres instan, 2×/hari).
- **Cara kerja singkat:** Game menghargai ketidakhadiran: progres berjalan
  walau aplikasi tutup; yang menentukan adalah seberapa jauh stage yang
  sudah dicapai, bukan berapa lama grinding.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - SANGAT COCOK untuk phone-only sinyal jelek: pemain yang hanya sempat
    login 5 menit tetap mendapat sesuatu. Implementasi di web statis:
    simpan timestamp terakhir di localStorage, hitung selisih saat login
    (cap maks, mis. 8–12 jam agar tidak bisa "menabung" seminggu), beri
    reward berdasarkan stage tertinggi yang sudah clear (reuse data stage).
  - Perhatian: reward idle HARUS lebih kecil dari reward aktif per jam
    (kalau tidak, pemain berhenti bermain aktif). Dan cap harus jelas agar
    tidak dieksploitasi dengan mengubah jam HP (cap + validasi sederhana:
    bila selisih tidak wajar, beri reward cap saja, jangan hukum pemain).
- **Effort:** KECIL (timestamp + kalkulasi reward + UI klaim; reuse tabel
  reward stage).
- **Risiko balance:** RENDAH–SEDANG — idle reward yang terlalu besar
  mempercepat progres dan membuat stage terasa mudah; yang terlalu kecil
  terasa tidak berguna. Mitigasi: idle = ~30–50% dari hasil farming aktif
  per jam, cap 8 jam, dan tidak memberi material langka (hanya EXP/gold/
  material umum).

### 6.2 Resonance Level (5 hero teratas menentukan level seluruh roster)
- **Game asal + nama asli:** AFK Journey — *Resonating Hall / Hands of
  Resonance*: pemain hanya menaikkan level 5 hero ("Hands"); Resonance Level
  = level TERENDAH dari kelima hero itu; SEMUA hero lain otomatis disetarakan
  ke Resonance Level tanpa biaya. Menukar hero masuk/keluar tidak membakar
  material.
- **Cara kerja singkat:** Leveling dipusatkan: tidak ada investasi yang
  terbuang karena hero baru langsung ikut level roster. Aturan "level =
  yang terendah" memaksa menaikkan kelima hero secara merata.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - COCOK sebagai solusi masalah 110 hero: pemain takut menaikkan hero
    "yang salah" karena material terbatas. **"Resonansi" versi Hollow Crown**:
    5 hero "inti" menentukan *level dasar* seluruh roster (hero lain
    otomatis minimal level dasar itu, tanpa biaya). Ini membuat pemain berani
    mencoba hero baru di stage/Spire/Labyrinth, dan membuat konten "bawa
    8 hero" (§1.3) tidak menghukum.
  - TIDAK COCOK bila diterapkan mentah: Hollow Crown sudah punya sistem
    level/CP per hero + Talent Tree account-wide — resonansi bisa membuat
    leveling individu terasa tidak berguna ("kenapa naikkan hero kalau
    otomatis ikut?"). Harus dibatasi: resonansi hanya menyetarakan *level*,
    bukan gear/relic/skill — hero yang dinaikkan manual tetap lebih kuat
    lewat gear dan skill.
- **Effort:** SEDANG (aturan resonansi + UI 5 slot + kalkulasi level efektif
  + penyesuaian semua tempat yang membaca level hero).
- **Risiko balance:** SEDANG–TINGGI — menyetarakan level roster mengubah
  asumsi CP stage (stage di-tuning dengan asumsi hero cadangan lebih lemah).
  Mitigasi: resonansi hanya berlaku sampai level tertentu (mis. 80% dari
  level hero inti), dan CP stage tetap menghitung gear/skill yang tidak
  ikut resonansi.

### 6.3 Season (musim ~4 bulan, reset progres musiman, konten baru per musim)
- **Game asal + nama asli:** AFK Journey — *Seasons*: musim baru tiap ~4
  bulan (Song of Strife, Waves of Intrigue, … Veil of Memories); tiap musim
  ada cerita, peta, skill musiman, dan *Season Resonance Level* (progres
  musiman terpisah); syarat masuk musim (server 42+ hari, Resonance 240,
  stage selesai).
- **Cara kerja singkat:** Reset lunak berkala: progres musiman dimulai dari
  nol (atau dari gate), konten baru memberi alasan kembali, pemain lama dan
  baru bertemu di garis start yang sama.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - COCOK sebagai kerangka jangka panjang: **"Musim" Hollow Crown** — tiap
    1–2 bulan, satu mode (mis. Spire Musiman §1.3 atau Labyrinth musiman)
    reset dengan modifier baru (mis. "musim ini: musuh api lebih kuat,
    hero air +10%") dan reward track baru. Tanpa server, musim = tanggal
    lokal + data JSON per musim (bisa dikirim lewat update game).
  - TIDAK COCOK: reset progres UTAMA (level hero, stage) — pemain akan
    kehilangan semua yang sudah dibangun; AFK Journey saja tidak mereset
    hero, hanya progres musiman.
- **Effort:** SEDANG (sistem musim + modifier + reward track + reset berbasis
  tanggal).
- **Risiko balance:** RENDAH (bila hanya mode musiman) — risikonya adalah
  *konten*: tiap musim butuh modifier/reward baru; tanpa tim konten, musim
  kedua bisa terasa seperti pengulangan.

### 6.4 Guild (Battle Drills, guild events) + Legend Trial (tower per-faksi)
- **Game asal + nama asli:** AFK Journey — *Guild* (Battle Drills: rute
  bersama anggota guild menuju boss akhir; event guild) dan *Legend Trial*
  (menara dengan hero dari satu faksi, kesulitan naik per lantai).
- **Cara kerja singkat:** Guild = kerja sama (rute bersama, boss bersama);
  Legend Trial = menara yang memaksa pemain memakai hero dari faksi tertentu.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - Guild: sama seperti §2.4 — TIDAK LAYAK tanpa server; versi lite NPC
    mungkin, tapi prioritas rendah.
  - Legend Trial: COCOK dan murah — **"Spire Faksi/Elemen"**: menara yang
    hanya bisa dimasuki hero dari satu elemen/faksi (reuse Spire + filter
    elemen). Ini memaksa pemain membangun hero dari semua elemen dan memberi
    guna bagi hero yang jarang dipakai. Effort kecil (filter + lantai reuse).
- **Effort:** KECIL (Legend Trial) / BESAR (guild asli).
- **Risiko balance:** RENDAH–SEDANG — pemain yang hanya membangun 1 elemen
  akan terkunci dari sebagian menara; mitigasi: hadiahnya material umum
  (bukan eksklusif), dan elemen yang dibutuhkan dirotasi mingguan.

---

## 7. REFERENSI TAMBAHAN

### 7.1 Hades — Boons (draft acak per run) + Mirror of Night (meta-progres permanen) + Heat (difficulty toggle granular)
- **Game asal + nama asli:** Hades — *Boons*: tiap ruangan menawarkan pilihan
  1 dari 3 boon dewa (acak) yang mengubah serangan/skill; *Duo Boons* bila
  dua dewa tertentu digabung; *Mirror of Night*: upgrade permanen antar-run
  (Death Defiance = nyawa ekstra, dsb.); *Pact of Punishment / Heat*:
  toggle kesulitan granular (musuh lebih banyak, harga naik, dsb.) dengan
  reward lebih besar.
- **Cara kerja singkat:** Tiap run adalah draft build yang berbeda; kematian
  bukan akhir (cerita dan progres permanen tetap jalan); pemain menaikkan
  Heat sendiri untuk tantangan + reward.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - SANGAT COCOK untuk Labyrinth (§7.2 di bawah): **draft boon per node**
    (pilih 1 dari 3 buff acak tiap lantai) adalah persis yang kurang dari
    Labyrinth saat ini; **Heat** adalah cara elegan menambah kesulitan
    Hard Mode tanpa menambah stage baru (toggle: musuh +HP, hadiah +drop).
  - Mirror sudah ada padanannya: Talent Tree account-wide. Jangan dobel.
- **Effort:** KECIL–SEDANG (draft boon = tabel buff JSON + UI pilih 1 dari 3;
  Heat = toggle modifier + reward multiplier).
- **Risiko balance:** SEDANG — boon acak yang kuat (mis. +50% damage) bisa
  membuat run terasa "menang karena hoki". Mitigasi: boon kecil dan
  situasional (bukan pengganda besar), dan Heat menaikkan reward seiring
  kesulitan agar pemain memilih sendiri risikonya.

### 7.2 Slay the Spire — Draft kartu/relic per run + peta rute bercabang + Ascension
- **Game asal + nama asli:** Slay the Spire — *Deckbuilding roguelite*:
  tiap run: pilih rute di peta bercabang (musuh / elite / istirahat / toko /
  event / boss), tiap kemenangan memberi pilihan kartu baru, relic memberi
  efek pasif permanen selama run, emas untuk toko; *Ascension* 1–20:
  tiap level menambah 1 penalti permanen (musuh lebih kuat, heal lebih
  sedikit, dsb.) sebagai kesulitan pasca-tamat.
- **Cara kerja singkat:** Keputusan berlapis: rute mana, kartu mana, relic
  mana, kapan istirahat vs kapan melawan elite. Tidak ada progres permanen
  antar-run kecuali unlock kartu/karakter — kesulitan datang dari Ascension.
- **Kenapa cocok / tidak untuk Hollow Crown:**
  - SANGAT COCOK sebagai **pendalaman Labyrinth**: Labyrinth saat ini
    (roguelite) bisa ditambah (a) **peta rute bercabang** (pilih jalan:
    musuh biasa / elite / altar heal / toko / event acak) — reuse node dan
    musuh yang ada; (b) **relic run** (efek pasif selama run, mis. "serangan
    pertama tiap battle +20%") — reuse data relic/pasif; (c) **Ascension
    Labyrinth** (level 1–10, tiap level 1 penalti + reward lebih besar) —
    ini memberi endgame tak berujung tanpa stage baru.
  - TIDAK COCOK: deckbuilding kartu — Hollow Crown bukan game kartu; hero
    adalah "kartu"-nya, dan draft hero per run sudah tercakup oleh pilihan
    party.
- **Effort:** SEDANG (peta rute + event node + relic run + ascension; reuse
  battle engine, musuh, dan data pasif).
- **Risiko balance:** SEDANG — relic run + ascension harus di-tuning agar
  run tidak menjadi mustahil di Ascension tinggi atau trivial di rendah.
  Mitigasi: Ascension bersifat opsional dan reward-nya material (bukan
  power permanen), jadi pemain memilih sendiri tingkatannya.

### 7.3 Darkest Dungeon (disebut singkat — tidak diriset mendalam)
- **Catatan:** Sistem stress/affliction dan posisi party (rank 1–4 menentukan
  skill yang bisa dipakai) sebenarnya relevan — posisi party Hollow Crown
  (depan/belakang) bisa memengaruhi skill — tapi riset ini tidak mendalami
  sumbernya, jadi TIDAK dimasukkan ke rekomendasi. Bila koordinator
  tertarik, riset lanjutan diperlukan. Disebut di sini hanya sebagai
  jejak, bukan rekomendasi.

---

## 8. RINGKASAN PER SISTEM (tabel)

| # | Sistem kandidat | Asal | Effort | Risiko balance | Cocok? |
|---|---|---|---|---|---|
| 1.1 | Reaksi elemen (aura+trigger, mini) | Genshin | Sedang | Tinggi | ✅ Layak (versi mini) |
| 1.2 | Bonus set relic | Genshin | Kecil–Sedang | Sedang | ✅ Layak |
| 1.3 | Spire Musiman (2 party + bintang) | Genshin | Kecil–Sedang | Rendah–Sedang | ✅ Layak |
| 1.4 | Sweep/klaim ganda (condensed) | Genshin | Kecil | Rendah | ✅ Layak |
| 1.5 | Soft pity + garansi setelah kalah | Genshin | Kecil | Rendah | ✅ Layak |
| 2.1 | Hunt per-set (boss→set relic) | Epic Seven | Kecil | Rendah–Sedang | ✅ Layak |
| 2.2 | Rantai boss + morale/camp | Epic Seven | Sedang | Sedang | ✅ Layak (3 node) |
| 2.3 | Reroll satu substat relic | Epic Seven | Kecil–Sedang | Sedang | ✅ Layak (terbatas) |
| 2.4 | Guild (asli) | Epic Seven | Besar | — | ❌ Tidak layak (tanpa server) |
| 2.5 | Arena PvP (asli) | Epic Seven | Besar | — | ❌ Tidak layak (tanpa server) |
| 2.5b | Arena simulasi (tim bayangan) | Epic Seven | Sedang | Sedang | ⚠️ Mungkin, prioritas rendah |
| 2.6 | Misi mingguan + Quick Battle | Epic Seven | Kecil | Rendah | ✅ Layak |
| 3.1 | Affinity rank C/B/A + bonus pasangan elemen | Fire Emblem | Kecil–Sedang | Sedang | ✅ Layak |
| 3.2 | Weapon triangle | Fire Emblem | Sedang | Tinggi | ❌ Tidak layak (bentrok §1.1) |
| 3.3 | Permadeath hero permanen | Fire Emblem | — | — | ❌ Tidak layak |
| 3.3b | Hero gugur terkunci selama run | Fire Emblem | Kecil | Rendah | ✅ Layak (di Labyrinth) |
| 4.1 | Break (shield + weakness → crit) | Octopath | Sedang | Tinggi | ✅ Layak (prioritas 1) |
| 4.2 | Boost Points | Octopath | Kecil–Sedang | Sedang | ✅ Layak (pasangan §4.1) |
| 4.3 | Warisan skill (sub-job mini) | Octopath | Sedang | Sedang–Tinggi | ⚠️ Mungkin, prioritas rendah |
| 5.1 | Fusion → Ascension duplikat | Persona | Sedang | Tinggi | ✅ Layak (deterministik) |
| 5.2 | Bond rank 1–10 + hadiah fungsional | Persona | Sedang | Sedang | ✅ Layak (gabung §3.1) |
| 5.3 | Kalender + deadline | Persona | Besar | Tinggi | ❌ Tidak layak |
| 5.4 | Baton Pass / oper giliran | Persona | Kecil | Sedang | ✅ Layak (alternatif §4.2) |
| 6.1 | Idle/AFK rewards | AFK Journey | Kecil | Rendah–Sedang | ✅ Layak |
| 6.2 | Resonance Level (5 hero inti) | AFK Journey | Sedang | Sedang–Tinggi | ⚠️ Mungkin, hati-hati |
| 6.3 | Season / musim | AFK Journey | Sedang | Rendah | ✅ Layak (mode musiman saja) |
| 6.4 | Spire per-elemen (Legend Trial) | AFK Journey | Kecil | Rendah–Sedang | ✅ Layak |
| 7.1 | Draft boon per node + Heat | Hades | Kecil–Sedang | Sedang | ✅ Layak (di Labyrinth) |
| 7.2 | Labyrinth: peta bercabang + relic run + Ascension | Slay the Spire | Sedang | Sedang | ✅ Layak |

---

## 9. SISTEM YANG LAYAK DIADOPSI (dengan alasan)

1. **Break + weakness (§4.1)** — Kedalaman taktis terbesar per effort: mengubah
   *cara* bertarung tanpa menambah stat/gear; reuse data hero & musuh; membuat
   hero lemah tetap berguna; memberi skill expression di hardmode.
2. **Reaksi elemen mini (§1.1)** — Memperdalam party synergy (tujuan utama
   koordinator); hanya tabel JSON + UI aura; membuat penyusunan party 4 hero
   bermakna.
3. **Affinity rank C/B/A + Bond rank (§3.1 + §5.2, digabung)** — Pendalaman
   alami dari Pair Affinity + Bond scenes yang SUDAH ADA; memberi progresi
   jangka panjang tanpa konten baru; batas 1 partner A-rank = pilihan bermakna.
4. **Idle/AFK rewards (§6.1)** — Paling ramah untuk pemain phone-only sinyal
   jelek; effort kecil; memberi alasan login harian; risiko balance rendah.
5. **Misi mingguan + Quick Battle/sweep (§2.6 + §1.4)** — Effort kecil,
   reuse semua sistem yang ada, menghemat waktu pemain; retention harian/
   mingguan naik tanpa konten baru.
6. **Bonus set relic + Hunt per-set (§1.2 + §2.1)** — Evolusi alami Relic +
   Crafting + Hunt yang sudah ada; memberi target farming yang jelas.
7. **Soft pity + garansi (§1.5)** — Perubahan angka kecil, dampak persepsi
   keadilan besar; tanpa risiko power.
8. **Labyrinth lebih dalam (§7.1 + §7.2 + §3.3b)** — Draft boon, peta
   bercabang, relic run, Ascension, hero gugur terkunci per run: mode
   roguelite yang sudah ada menjadi jauh lebih replayable tanpa stage baru.
9. **Spire Musiman + Spire per-elemen (§1.3 + §6.4)** — Reuse Spire 100%;
   memberi alasan memakai 8+ hero dan semua elemen; reset musiman memberi
   ritme jangka panjang.
10. **Rantai boss + morale (§2.2)** — Mode PvE perencanaan (bukan CP check);
    reuse musuh; 3 node agar sesi tetap pendek.
11. **Ascension duplikat (§5.1)** — Memecahkan masalah duplikat Summon;
    deterministik (bukan RNG); memberi nilai pada pull yang "gagal".
12. **Reroll satu substat relic (§2.3)** — Sink material yang sehat; memberi
    jalan memperbaiki relic hampir-bagus; harus dibatasi ketat.
13. **Season/musim untuk mode (§6.3)** — Kerangka jangka panjang yang murah
    (modifier + reward track per musim), tanpa mereset progres utama.

**Mungkin, prioritas rendah (bukan untuk v3.6):** Arena simulasi (§2.5b),
Warisan skill (§4.3), Resonance Level (§6.2 — hati-hati, bisa merusak asumsi
CP stage).

---

## 10. SISTEM YANG TIDAK LAYAK (dengan alasan)

1. **Guild asli / Guild War / World Boss kooperatif (§2.4, §6.4-guild)** —
   Mustahil tanpa server (K1). "Guild palsu" berisiko merusak kepercayaan
   pemain. Versi lite satu arah (misi mingguan + boss mingguan solo) boleh
   dipertimbangkan, tapi jangan disebut guild dan jangan berpura-pura ada
   pemain lain.
2. **Arena PvP asli (§2.5)** — Sama: tanpa server tidak ada lawan manusia.
   Arena simulasi mungkin, tapi prioritas rendah dan harus jujur sebagai
   simulasi.
3. **Weapon triangle mentah (§3.2)** — Bertabrakan dengan reaksi elemen
   (§1.1): dua sistem "siapa kuat lawan siapa" sekaligus membingungkan.
   Pilih satu. Reaksi elemen menang karena lebih interaktif di turn-based.
4. **Permadeath hero permanen (§3.3)** — Menghapus hero hasil Summon karena
   kalah sekali menghancurkan kepercayaan pada sistem gacha/pity.
5. **Kalender + deadline ala Persona (§5.3)** — FOMO dan risiko kehilangan
   konten permanen tidak cocok untuk pemain phone-only yang main "kapan
   sempat"; tanggal lokal tanpa server juga mudah dimanipulasi.
6. **Job/sub-job penuh ala Octopath (§4.3 mentah)** — Butuh shrine, JP,
   dan skill tree per job; bersaing dengan Talent Tree yang sudah ada.
   (Versi mininya — warisan 1 skill — masuk daftar "mungkin".)
7. **Artifact RNG berlapis ala Genshin (§1.2 mentah)** — Substat acak
   berlapis + farming tanpa henti melelahkan untuk sesi pendek phone-only.
   (Versi deterministiknya — bonus set — layak.)
8. **Fusion identitas (A+B=C berbeda) ala Persona (§5.1 mentah)** — Hero
   Hollow Crown adalah karakter tetap; mengubah identitas merusak ikatan
   pemain dengan hero. (Versi evolusi/ascension-nya layak.)
9. **Reset progres utama per musim (§6.3 mentah)** — Mereset level/stage
   pemain adalah pengkhianatan progres; yang layak hanya reset mode
   musiman, bukan progres utama.
10. **Deckbuilding kartu (§7.2 mentah)** — Hollow Crown bukan game kartu;
    hero adalah "kartu"-nya dan draft hero sudah tercakup oleh pilihan party.

---

## 11. REKOMENDASI AKHIR — 4 SISTEM UNTUK v3.6 (urut prioritas)

### Prioritas 1 — Break + Weakness ("Guncang" — nama sementara, wajib diganti orisinal)
- **Asal:** Octopath Traveler §4.1 (+ Baton Pass §5.4 sebagai pelengkap murah).
- **Isi:** Tiap musuh punya Shield (angka di JSON, 3–8) + 1–3 weakness
  (elemen/tipe serangan hero). Serangan yang cocok mengurangi 1 shield;
  shield 0 → musuh Break: kehilangan giliran berikutnya + serangan ke
  musuh itu crit 1,5×. Weakness yang sudah ditemukan tersimpan di bestiary
  lokal. Saat musuh Break (atau saat mengenai weakness), hero boleh
  **mengoper giliran** ke rekan dengan +25% damage (1× per giliran).
- **Kenapa pertama:** Dampak ke *kesenangan* terbesar — pertarungan berubah
  dari "spam skill terkuat" menjadi "kupas shield → timing Break → burst".
  Membuat 110 hero berguna (hero lemah tapi senjatanya cocok tetap
  dibutuhkan). Tanpa art baru, tanpa mata uang baru, tanpa merusak progres
  pemain. Memberi hardmode skill expression (batalkan charge-up boss dengan
  Break yang tepat waktu).
- **Effort:** SEDANG (battle engine + JSON shield/weakness + UI + bestiary +
  tuning).
- **Dampak ke kompleksitas:** Sedang — satu konsep baru yang mudah dijelaskan
  dalam 1 layar tutorial ("serang weakness → pecahkan shield → hajar").
- **Dampak ke kesenangan:** Tinggi — ritme persiapan→payoff di tiap battle.
- **Risiko utama:** Multiplier Break meruntuhkan DPS check hardmode.
  Mitigasi: crit Break 1,5× (bukan 2×), shield boss besar, Break resist
  (shield pulih sebagian setelah Break).

### Prioritas 2 — Reaksi Elemen Mini ("Resonansi Elemen" — nama sementara)
- **Asal:** Genshin Impact §1.1 (versi mini, 4–6 reaksi).
- **Isi:** Serangan elemen menempelkan aura 2 giliran pada musuh; serangan
  elemen kedua yang cocok memicu reaksi: 2 reaksi pengali (1,5×/2,0×
  tergantung arah), 1 reaksi beku (musuh skip 1 giliran), 1 reaksi area
  (damage kecil ke semua musuh). Tabel reaksi di JSON; ikon aura reuse
  ikon elemen yang ada.
- **Kenapa kedua:** Memperdalam *party synergy* — alasan menyusun party
  berdasarkan kombinasi elemen, bukan CP tertinggi. Bersinergi dengan
  Prioritas 1: weakness Break + reaksi memberi dua lapis keputusan taktis
  yang saling melengkapi (Break = kapan menyerang, reaksi = dengan apa).
  Effort sedang, tanpa art baru.
- **Effort:** SEDANG (logika aura/trigger + tabel JSON + UI aura + tuning).
- **Dampak ke kompleksitas:** Sedang — 4–6 reaksi yang bisa dihafal; tabel
  reaksi ditampilkan di game (jangan sembunyikan).
- **Dampak ke kesenangan:** Tinggi — kombo elemen terasa memuaskan dan
  membuat pemain bereksperimen dengan party.
- **Risiko utama:** Multiplier 2× merusak hardmode; tumpang tindih dengan
  Break (dua sistem "bonus damage" sekaligus). Mitigasi: reaksi hanya
  1,5×/2,0× pada *hit pemicu saja*; boss hardmode punya resistensi reaksi
  parsial (1,25×) atau membersihkan aura tiap beberapa giliran; dan
  pastikan reaksi + Break tidak bisa ditumpuk secara eksponensial
  (mis. reaksi tidak mendapat crit Break, atau sebaliknya).

### Prioritas 3 — Affinity Rank + Bond Rank (gabungan Fire Emblem §3.1 + Persona §5.2)
- **Asal:** Fire Emblem (rank C/B/A + bonus pasangan elemen + batas 1
  partner A-rank) + Persona 5 Royal (rank 1–10 + hadiah fungsional per rank).
- **Isi:** Gabungkan Pair Affinity + Bond scenes yang sudah ada menjadi
  satu kerangka: tiap pasangan hero punya **Bond rank 1–10** (poin didapat
  dari bertarung bersama); hadiah fungsional di rank 3/5/7/10 (bonus EXP
  bersama, bonus drop, buka 1 skill warisan pasangan di rank 5 — lihat
  §4.3 versi mini, pasif unik pasangan di rank 10). Di dalam rank itu,
  **tingkat C/B/A** menandai seberapa dalam ikatan (A hanya untuk 1 partner
  per hero). Bonus stat saat bertarung bersama ditentukan **kombinasi
  elemen** kedua hero (tabel pasangan elemen). Batas harian: 2 momen Bond
  per hari (alasan login harian, tanpa paksaan).
- **Kenapa ketiga:** Progresi jangka panjang termurah — memakai sistem yang
  SUDAH ADA (Affinity + Bond scenes) dan konten yang sudah ada (scene
  reuse sebagai konten rank-up). Memberi pemain alasan memakai pasangan
  yang sama berulang kali dan alasan login harian. Pilihan "1 partner A"
  memberi identitas pada party pemain.
- **Effort:** SEDANG (rank + tabel hadiah + tabel bonus pasangan elemen +
  akumulasi poin + batas harian + UI; tanpa art/tulisan baru).
- **Dampak ke kompleksitas:** Rendah–Sedang — satu angka rank + tabel
  hadiah yang terlihat jelas.
- **Dampak ke kesenangan:** Sedang–Tinggi — progresi hubungan yang terasa
  personal; hadiah fungsional membuat Bond bukan sekadar cerita.
- **Risiko utama:** Bonus menumpuk dengan Talent Tree + Relic +3 dan
  menggeser tuning hardmode. Mitigasi: bonus kecil dan situasional
  (EXP/drop/akurasi), bukan pengganda ATK; dan hadiah rank 10 yang kuat
  (pasif unik) dibatasi 1 pasangan per hero.

### Prioritas 4 — Idle Rewards + Misi Mingguan + Sweep ("Hadiah Istirahat" — nama sementara)
- **Asal:** AFK Journey §6.1 + Epic Seven §2.6 + Genshin §1.4.
- **Isi (satu paket retention, tiga bagian kecil):** (a) **Idle rewards** —
  saat login, klaim reward berdasarkan stage tertinggi + waktu offline
  (cap 8 jam, ~30–50% hasil farming aktif per jam, hanya material umum);
  (b) **Misi mingguan** — lapisan di atas daily quests yang sudah ada
  (reward lebih besar, reset Senin); (c) **Sweep / klaim ganda** — stage
  yang sudah clear bisa di-clear instan 1× atau 2× dengan bayar energy
  (tanpa battle).
- **Kenapa keempat:** Paket ini bukan soal *kedalaman*, melainkan soal
  *ritme harian pemain phone-only sinyal jelek*: login 5 menit tetap
  bermakna (idle + misi + sweep), dan pemain tidak dihukum karena tidak
  sempat grinding. Effort total kecil, risiko balance paling rendah dari
  keempat rekomendasi, dan semuanya reuse sistem yang ada. Ini adalah
  "kemenangan mudah" yang membuat v3.6 terasa lebih baik sejak hari pertama
  tanpa mengubah satu pun angka combat.
- **Effort:** KECIL (timestamp + kalkulasi idle + tabel misi mingguan +
  tombol sweep; semua reuse sistem reward yang ada).
- **Dampak ke kompleksitas:** Rendah — tiga fitur yang sudah dikenal pemain
  dari game lain, dijelaskan dalam 1–2 baris masing-masing.
- **Dampak ke kesenangan:** Sedang — bukan momen "wow", tapi mengurangi
  gesekan harian dan menaikkan retention; pemain yang sibuk tetap merasa
  dihargai.
- **Risiko utama:** Idle reward terlalu besar mempercepat progres; sweep
  membuat pemain kehabisan konten lebih cepat. Mitigasi: idle dibatasi
  material umum + cap 8 jam; sweep tidak menambah reward per energy.

---

## 12. CATATAN IMPLEMENTASI UNTUK KOORDINATOR

1. **Urutan bangun yang disarankan:** Prioritas 4 dulu (kecil, aman, langsung
   terasa) → Prioritas 1 (Break — fondasi combat baru) → Prioritas 2
   (reaksi — di atas fondasi Break, dengan tuning gabungan) → Prioritas 3
   (Bond — progresi jangka panjang, bisa dikerjakan paralel karena
   menyentuh sistem yang berbeda).
2. **Jangan bangun Prioritas 1 dan 2 tanpa tuning gabungan:** Break (crit
   1,5×) + reaksi (2,0×) yang bisa ditumpuk = 3,0× damage — DPS check
   hardmode runtuh. Tentukan sejak awal apakah keduanya bisa menumpuk,
   dan uji boss hardmode dengan party reaksi + Break sebelum rilis.
3. **Satu sistem "siapa kuat lawan siapa" saja:** Reaksi elemen (Prioritas 2)
   adalah pilihannya. Weapon triangle (§3.2) DITOLAK — jangan ditambahkan
   nanti sebagai "lapisan ketiga".
4. **Penamaan orisinal (wajib sebelum implementasi):** Semua istilah di
   dokumen ini yang meminjam nama game lain ("Break", "Baton Pass",
   "Resonance", "Ascension", "Heat", "Boon", "Confidant", "Spiral Abyss",
   "Pity", "Season") HARUS diganti dengan istilah Hollow Crown (mis.
   Break → "Guncang"/"Retak Mahkota"; reaksi → "Resonansi Elemen" dengan
   nama reaksi orisinal; dsb.). Jangan ada satu pun nama/istilah game lain
   yang lolos ke UI game.
5. **Yang sengaja TIDAK direkomendasikan untuk v3.6 tapi layak nanti:**
   Labyrinth lebih dalam (§7.1+§7.2), Spire Musiman + Spire per-elemen
   (§1.3+§6.4), Ascension duplikat (§5.1), bonus set relic (§1.2+§2.1),
   rantai boss (§2.2), reroll substat (§2.3). Semuanya layak — hanya kalah
   prioritas dari 4 di atas untuk satu versi.
6. **Yang tidak boleh dibangun (tanpa server):** guild asli, PvP asli,
   ranking global. Bila suatu hari ada server, tinjau ulang §2.4/§2.5.
7. **Validasi sebelum rilis tiap prioritas:** (a) mainkan 1 stage normal +
   1 boss hardmode dengan party "reaksi + Break" dan party "tanpa keduanya"
   — selisih waktu clear harus terasa tapi tidak lebih dari ~30%;
   (b) cek save localStorage tetap kecil setelah 100 battle (bestiary +
   Bond rank + idle timestamp tidak boleh membengkak); (c) uji di HP
   dengan sinyal jelek: semua fitur baru harus jalan offline penuh
   (tanpa fetch tambahan saat battle).
