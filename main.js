/* ============================================================================
   HOLLOW CROWN — rebuild (Phaser v4.3.0)
   RPG party turn-based · Eldoria · ungu senja + emas mahkota + duri.
   Data: data/heroes.json (110 hero) + data/tuning.json (ekstrak verbatim v3.4).
   Semua teks dwibahasa ID/EN. Save: localStorage "hollow-crown-rebuild-save-v1".
   ============================================================================ */
'use strict';

/* ------------------------------- Konstanta ------------------------------- */
const SAVE_KEY = 'hollow-crown-rebuild-save-v1';
const PREF_KEY = 'hollow-crown-rebuild-prefs-v1';
const MAX_LEVEL = 10, MAX_GEAR_LVL = 5, MAX_RELIC_LVL = 3, MAX_SKILL_LVL = 3, PARTY_MAX = 4;
const COLORS = {
  bg: 0x0b1026, bg2: 0x141b36, panel: 0x182040, panel2: 0x1f2a52,
  gold: 0xd4af37, goldLight: '#f0c75e', goldDark: '#9a7b1e',
  text: '#f2f0ff', textDim: '#c3cdea', textDark: '#8fa0cc',
  hp: 0x4caf50, hpBg: 0x3a0d1e, mp: 0x42a5f5, danger: '#ff6b6b',
  rarity: { N:'#b0bec5', R:'#4fc3f7', SR:'#ba68c8', SSR:'#ffb300', UR:'#ff5252' },
  rarityInt:{ N:0xb0bec5, R:0x4fc3f7, SR:0xba68c8, SSR:0xffb300, UR:0xff5252 },
  element: { fire:'#ff7043', wind:'#66bb6a', earth:'#a1887f', water:'#4fc3f5',
             light:'#ffd54f', shadow:'#9575cd', void:'#b39ddb' },
  elementInt:{ fire:0xff7043, wind:0x66bb6a, earth:0x7d8fc4, water:0x4fc3f5,
             light:0xffd54f, shadow:0x9575cd, void:0xb39ddb },
};
const RARITY_ORDER = ['N','R','SR','SSR','UR'];
const MAIN_HEROES = ['kael','lyra','mira','ryn'];
// v4.8 quote/cerita hero untuk loading poster berganti tiap 5 detik
const HERO_QUOTES = {
  kael:{name:'KAEL THORNVALE · SSR', id:'\u201CBukan balas dendam. Pulang. Aku akan membawa Elara pulang.\u201D', en:'\u201CNot revenge. Home. I will bring Elara home.\u201D'},
  lyra:{name:'LYRA DAWNARCHIVE · SSR', id:'\u201CSegel itu menuntut sebuah fajar. Aku belum tahu siapa yang harus membayarnya.\u201D', en:'\u201CThe seal demands a dawn. I do not yet know who must pay it.\u201D'},
  mira:{name:'MIRA CANDLEKEEP · SSR', id:'\u201CSeseorang harus menjaga lilin tetap menyala.\u201D', en:'\u201CSomeone has to keep the candles lit.\u201D'},
  ryn:{name:'RYN THORNCOURT · SSR', id:'\u201CKoinnya tidak pernah jatuh. Kutangkap. Angka — aku tinggal.\u201D', en:'\u201CThe coin never landed. I caught it. Heads — I stay.\u201D'},
  elara:{name:'ELARA THORNVALE · UR', id:'\u201CDuri Hollow King memanggil namaku. Aku masih mendengar suara kakakku.\u201D', en:'\u201CThe Hollow King\u2019s thorns call my name. I still hear my brother.\u201D'},
  aldric:{name:'ALDRIC FIRSTKNIGHT · UR', id:'\u201CSeribu tahun aku menjaga gerbang ini. Mahkota belum menemukan pewarisnya.\u201D', en:'\u201CA thousand years I have kept this gate. The crown has not found its heir.\u201D'},
  aurel:{name:'AUREL DAWNCRYSTAL · UR', id:'\u201CBara terakhir Dawn Crystal berdetak di dadaku. Aku akan menyalakannya lagi.\u201D', en:'\u201CThe Dawn Crystal\u2019s last ember beats in my chest. I will rekindle it.\u201D'},
  nyx:{name:'NYX HOLLOWBORN · UR', id:'\u201CAku berjalan keluar dari Hollow membawa kesunyiannya. Kini aku kembali mengajarinya berakhir.\u201D', en:'\u201CI walked out of the Hollow carrying its silence. Now I return to teach it to end.\u201D'},
  vex:{name:'VEX THORNCOURT · UR', id:'\u201CAku mengutuk Thorn King pertama. Kutukan terakhir kusimpan untuk Hollow King.\u201D', en:'\u201CI cursed the first Thorn King. I keep the last curse for the Hollow King.\u201D'},
  seraphine:{name:'SERAPHINE VAYNE · UR', id:'\u201CPutri Raja Iblis, terikat kontrak fajar. Pihakku kupilih sendiri.\u201D', en:'\u201CDaughter of the Demon King, bound by a dawn contract. I choose my own side.\u201D'},
  morvain:{name:'MORVAIN CORVATH · UR', id:'\u201CAku menjual bayanganku ke Hollow King. Mahkota Fajar akan kuambil lebih dulu.\u201D', en:'\u201CI sold my shadow to the Hollow King. I will take the Dawn Crown first.\u201D'},
};
// v5.0 lore ringkas poster loading (asal + ambisi, tampil di bawah quote)
const HERO_LORE_SHORT = {
  kael:{id:'Asal: Desa penjaga Eldoria · Ambisi: membawa Elara pulang',en:'Origin: Guard village of Eldoria · Ambition: bring Elara home'},
  lyra:{id:'Asal: Dawn Archive · Ambisi: menulis ulang akhir ramalan',en:'Origin: Dawn Archive · Ambition: rewrite the prophecy\u2019s ending'},
  mira:{id:'Asal: Dusun yang hilang dari peta · Ambisi: menjaga lilin Eldoria',en:'Origin: A hamlet erased from maps · Ambition: keep Eldoria\u2019s candles lit'},
  ryn:{id:'Asal: Gang Thorn Court · Ambisi: mencuri mahkota Hollow King lagi',en:'Origin: Thorn Court alleys · Ambition: steal the Hollow King\u2019s crown again'},
  elara:{id:'Asal: Desa penjaga Eldoria · Ambisi: memutus duri dari dalam',en:'Origin: Guard village of Eldoria · Ambition: break the thorns from within'},
  aldric:{id:'Asal: Pengawal First Knight · Ambisi: menepati sumpah seribu tahun',en:'Origin: First Knight\u2019s guard · Ambition: keep the thousand-year oath'},
  aurel:{id:'Asal: Biara Dawn Crystal · Ambisi: menyalakan kembali Dawn Crystal',en:'Origin: Dawn Crystal monastery · Ambition: rekindle the Dawn Crystal'},
  nyx:{id:'Asal: Di dalam Hollow · Ambisi: mengajari kesunyian cara berakhir',en:'Origin: Inside the Hollow · Ambition: teach silence how to end'},
  vex:{id:'Asal: Thorn Court lama · Ambisi: mengutuk Hollow King terakhir',en:'Origin: The old Thorn Court · Ambition: curse the last Hollow King'},
  seraphine:{id:'Asal: Keluarga Vayne · Ambisi: menentukan sendiri pihaknya',en:'Origin: House Vayne · Ambition: choose her own side'},
  morvain:{id:'Asal: Keluarga Corvath · Ambisi: mencuri Mahkota Fajar lebih dulu',en:'Origin: House Corvath · Ambition: steal the Dawn Crown first'},
};
function loreOf(id){ return (HC.lore && HC.lore[id]) || null; }
function heroFullName(id){ const L=loreOf(id), h=heroDef(id); return (L && L.full_name) || (h ? h.name : id); }
function loreText(id){
  const L = loreOf(id); if (!L) return '';
  const idn = HC.lang === 'id';
  const orgDesc = (HC.world && L.org && HC.world.factions[L.org]) ? '\n' + HC.world.factions[L.org] : '';
  return (L.full_name || '') + (L.org ? ' · ' + L.org : '') + orgDesc + '\n\n'
    + (idn ? 'ASAL\n' : 'ORIGIN\n') + (idn ? L.origin_id : L.origin_en)
    + (idn ? '\n\nMASA LALU\n' : '\n\nPAST\n') + (idn ? L.past_id : L.past_en)
    + (idn ? '\n\nAMBISI\n' : '\n\nAMBITION\n') + (idn ? L.ambition_id : L.ambition_en);
}
function cardBgKey(id){ return 'cardbg-' + id; }
// v5.8 kartu anime blend penuh semua hero (assets/cards, tools-v58/make-cards.py)
function cardKey(id){ return 'card-' + id; }
function addCardImage(scene, x, y, id, w, h){
  // v7.8 jangan pernah tekstur kosong (garis hijau): kartu -> potret
  // -> splash UR -> latar judul, mana yang sudah tiba.
  const key = [cardKey(id), portraitKey(id), 'splash-' + id + '-portrait', 'bg/titleBg']
    .find(k => scene.textures.exists(k)) || '__DEFAULT';
  const img = scene.add.image(x, y, key);
  const sc = Math.max(w / img.width, h / img.height);
  img.setScale(sc);
  img.setCrop((img.width - w / sc) / 2, Math.max(0, (img.height - h / sc) * 0.18), w / sc, h / sc);
  return img;
}
const LANGS = [['en','English'],['id','Indonesia'],['zh','中文'],['ja','日本語'],['ru','Русский'],['ko','한국어'],['es','Español']];
function cycleLang(){ const i=LANGS.findIndex(x=>x[0]===HC.lang); HC.lang=LANGS[(i+1)%LANGS.length][0];
  if (HC.save){ HC.save.lang=HC.lang; persist(); } savePrefs(); }
function langLabel(){ const f=LANGS.find(x=>x[0]===HC.lang); return '🌐 '+(f?f[1]:'English'); }
const STR_I18N = {
 zh:{play:'开始',continue:'继续',newGame:'新游戏',party:'队伍',summon:'召唤',shop:'商店',equipment:'装备',quests:'任务',chapters:'章节',back:'返回',gems:'宝石',gold:'金币',attack:'攻击',guard:'防御',item:'道具',skill:'技能',victory:'胜利',defeat:'败北',next:'下一步',retry:'重试',hub:'学院',replay:'重玩',rewards:'奖励',locked:'已锁定',equip:'装备',unequip:'卸下',upgrade:'强化',all:'全部',backstory:'故事',bond:'羁绊',skills:'技能',relic:'圣物',claim:'领取',claimed:'已领取',dailyQuests:'每日任务',stage:'关卡',boss:'首领',skip:'跳过',bag:'背包',formation:'阵型',inventory:'背包',consumables:'消耗品',gearTab:'装备',empty:'空',use:'使用',close:'关闭',yes:'是',no:'否',energy:'体力',materials:'材料',craft:'制作',arena:'竞技场',guild:'公会'},
 ja:{play:'プレイ',continue:'つづける',newGame:'ニューゲーム',party:'パーティ',summon:'召喚',shop:'ショップ',equipment:'装備',quests:'クエスト',chapters:'章',back:'戻る',gems:'ジェム',gold:'ゴールド',attack:'攻撃',guard:'防御',item:'アイテム',skill:'スキル',victory:'勝利',defeat:'敗北',next:'次へ',retry:'再挑戦',hub:'学園',replay:'リプレイ',rewards:'報酬',locked:'ロック中',equip:'装備',unequip:'外す',upgrade:'強化',all:'すべて',backstory:'物語',bond:'絆',skills:'スキル',relic:'遺物',claim:'受け取る',claimed:'受取済み',dailyQuests:'デイリー',stage:'ステージ',boss:'ボス',skip:'スキップ',bag:'バッグ',formation:'陣形',inventory:'所持品',consumables:'消耗品',gearTab:'装備',empty:'空',use:'使う',close:'閉じる',yes:'はい',no:'いいえ',energy:'スタミナ',materials:'素材',craft:'作成',arena:'アリーナ',guild:'ギルド'},
 ru:{play:'ИГРАТЬ',continue:'ПРОДОЛЖИТЬ',newGame:'Новая игра',party:'Отряд',summon:'Призыв',shop:'Магазин',equipment:'Снаряжение',quests:'Задания',chapters:'Главы',back:'Назад',gems:'Самоцветы',gold:'Золото',attack:'Атака',guard:'Защита',item:'Предмет',skill:'Навык',victory:'ПОБЕДА',defeat:'ПОРАЖЕНИЕ',next:'Далее',retry:'Ещё раз',hub:'Академия',replay:'Повтор',rewards:'Награды',locked:'Закрыто',equip:'Надеть',unequip:'Снять',upgrade:'Усилить',all:'Все',backstory:'История',bond:'Связь',skills:'Навыки',relic:'Реликвия',claim:'Забрать',claimed:'Получено',dailyQuests:'Ежедневные',stage:'Этап',boss:'БОСС',skip:'Пропустить',bag:'Сумка',formation:'Построение',inventory:'Инвентарь',consumables:'Расходники',gearTab:'Снаряжение',empty:'Пусто',use:'Использовать',close:'Закрыть',yes:'Да',no:'Нет',energy:'Энергия',materials:'Материалы',craft:'Создать',arena:'Арена',guild:'Гильдия'},
 ko:{play:'플레이',continue:'계속',newGame:'새 게임',party:'파티',summon:'소환',shop:'상점',equipment:'장비',quests:'퀘스트',chapters:'챕터',back:'뒤로',gems:'젬',gold:'골드',attack:'공격',guard:'방어',item:'아이템',skill:'스킬',victory:'승리',defeat:'패배',next:'다음',retry:'재시도',hub:'학원',locked:'잠김',upgrade:'강화',all:'전체',backstory:'이야기',bond:'인연',claim:'받기',stage:'스테이지',boss:'보스',skip:'건너뛰기',bag:'가방',formation:'진형',close:'닫기',energy:'에너지',arena:'아레나',guild:'길드'},
 es:{play:'JUGAR',continue:'CONTINUAR',newGame:'Nuevo juego',party:'Equipo',summon:'Invocar',shop:'Tienda',equipment:'Equipo',quests:'Misiones',chapters:'Capítulos',back:'Atrás',gems:'Gemas',gold:'Oro',attack:'Atacar',guard:'Defender',item:'Objeto',skill:'Habilidad',victory:'VICTORIA',defeat:'DERROTA',next:'Siguiente',retry:'Reintentar',hub:'Academia',locked:'Bloqueado',upgrade:'Mejorar',all:'Todo',backstory:'Historia',bond:'Vínculo',claim:'Reclamar',stage:'Nivel',boss:'JEFE',skip:'Saltar',bag:'Mochila',formation:'Formación',close:'Cerrar',energy:'Energía',arena:'Arena',guild:'Gremio'},
};
// quote + lore ringkas zh/ja/ru untuk poster loading
const QUOTE_I18N = {
 kael:{zh:'“不是复仇。是回家。我会带艾拉拉回家。”',ja:'「復讐じゃない。帰郷だ。エララを連れて帰る。」',ru:'«Не месть. Домой. Я приведу Элару домой.»'},
 lyra:{zh:'“封印索要一个黎明。我还不知道谁来偿付。”',ja:'「封印は夜明けを要求する。誰が払うのか、まだ知らない。」',ru:'«Печать требует рассвета. Я ещё не знаю, кто заплатит.»'},
 mira:{zh:'“总要有人让烛火不灭。”',ja:'「誰かがろうそくを灯し続けなければならない。」',ru:'«Кто-то должен держать свечи зажжёнными.»'},
 ryn:{zh:'“硬币从未落下。我接住了。正面——我留下。”',ja:'「コインは落ちなかった。掴んだ。表——残る。」',ru:'«Монета не упала. Я поймал. Орёл — я остаюсь.»'},
 elara:{zh:'“空心王的荆棘呼唤我的名字。我仍听见哥哥的声音。”',ja:'「ホロウキングの茨が私の名を呼ぶ。兄の声がまだ聞こえる。」',ru:'«Тернии Полого Короля зовут меня. Я всё ещё слышу брата.»'},
};
const ENEMY_IMG = { wisp:'bg/wisp', shadowwisp:'en/shadow-wisp', thornking:'en/thorn-king' };

/* ------------------------------- i18n ----------------------------------- */
const STR = {
  play:{id:'MAIN',en:'PLAY'}, continue:{id:'LANJUTKAN',en:'CONTINUE'},
  newGame:{id:'Game Baru',en:'New Game'}, tapStart:{id:'Ketuk untuk memulai',en:'Tap to start'},
  party:{id:'Party',en:'Party'}, summon:{id:'Summon',en:'Summon'}, shop:{id:'Toko',en:'Shop'},
  equipment:{id:'Equipment',en:'Equipment'}, quests:{id:'Misi',en:'Quests'},
  chapters:{id:'Chapter',en:'Chapters'}, back:{id:'Kembali',en:'Back'},
  gems:{id:'Gems',en:'Gems'}, gold:{id:'Emas',en:'Gold'},
  level:{id:'Lv',en:'Lv'}, hp:{id:'HP',en:'HP'}, atk:{id:'ATK',en:'ATK'},
  def:{id:'DEF',en:'DEF'}, spd:{id:'SPD',en:'SPD'}, mp:{id:'MP',en:'MP'},
  crit:{id:'Crit',en:'Crit'}, critDmg:{id:'Crit DMG',en:'Crit DMG'},
  eff:{id:'Effectiveness',en:'Effectiveness'}, effRes:{id:'Effect Resist',en:'Effect Resist'},
  attack:{id:'Serang',en:'Attack'}, guard:{id:'Bertahan',en:'Guard'},
  item:{id:'Item',en:'Item'}, auto:{id:'Auto',en:'Auto'},
  skill:{id:'Skill',en:'Skill'}, victory:{id:'KEMENANGAN',en:'VICTORY'},
  defeat:{id:'KEKALAHAN',en:'DEFEAT'}, next:{id:'Lanjut',en:'Next'},
  retry:{id:'Coba Lagi',en:'Retry'}, hub:{id:'Akademi',en:'Academy'},
  replay:{id:'Ulangi',en:'Replay'}, rewards:{id:'Hadiah',en:'Rewards'},
  chooseTarget:{id:'Pilih target…',en:'Choose a target…'},
  chooseAlly:{id:'Pilih sekutu…',en:'Choose an ally…'},
  yourTurn:{id:'Giliranmu',en:'Your turn'}, enemyTurn:{id:'Giliran musuh',en:'Enemy turn'},
  locked:{id:'Terkunci',en:'Locked'}, comingSoon:{id:'Segera Hadir',en:'Coming Soon'},
  notEnoughGems:{id:'Gems tidak cukup!',en:'Not enough gems!'},
  notEnoughGold:{id:'Emas tidak cukup!',en:'Not enough gold!'},
  bought:{id:'Terbeli!',en:'Purchased!'}, owned:{id:'Dimiliki',en:'Owned'},
  new:{id:'BARU!',en:'NEW!'}, bondUp:{id:'Bond +1',en:'Bond +1'},
  summon1:{id:'Summon ×1',en:'Summon ×1'}, summon10:{id:'Summon ×10',en:'Summon ×10'},
  tapContinue:{id:'Ketuk untuk lanjut',en:'Tap to continue'},
  pity:{id:'Pity',en:'Pity'}, pulls:{id:'pull',en:'pulls'},
  equip:{id:'Pasang',en:'Equip'}, unequip:{id:'Lepas',en:'Unequip'},
  upgrade:{id:'Upgrade',en:'Upgrade'}, maxed:{id:'MAKS',en:'MAX'},
  inParty:{id:'Di Party',en:'In Party'}, addParty:{id:'Masuk Party',en:'Add to Party'},
  removeParty:{id:'Keluar Party',en:'Remove from Party'},
  all:{id:'Semua',en:'All'}, ownedFilter:{id:'Dimiliki',en:'Owned'},
  lockedFilter:{id:'Terkunci',en:'Locked'},
  backstory:{id:'Kisah',en:'Backstory'}, bond:{id:'Bond',en:'Bond'},
  skills:{id:'Skill',en:'Skills'}, relic:{id:'Relik',en:'Relic'},
  relics:{id:'Relik',en:'Relics'}, noRelic:{id:'Belum ada relik',en:'No relics yet'},
  questPts:{id:'Poin Misi',en:'Quest Points'},
  claim:{id:'Klaim',en:'Claim'}, claimed:{id:'Diklaim',en:'Claimed'},
  achievements:{id:'Pencapaian',en:'Achievements'},
  dailyQuests:{id:'Misi Harian',en:'Daily Quests'},
  chapter1:{id:'Chapter 1 · Thornwood',en:'Chapter 1 · Thornwood'},
  stage:{id:'Stage',en:'Stage'}, boss:{id:'BOSS',en:'BOSS'},
  miniboss:{id:'MINI-BOSS',en:'MINI-BOSS'}, tutorial:{id:'Prolog',en:'Prologue'},
  crownBurst:{id:'CROWN BURST',en:'CROWN BURST'},
  burstReady:{id:'Crown Burst Siap!',en:'Crown Burst Ready!'},
  burstCosmetic:{id:'(kosmetik — cahaya mahkota menyala)',en:'(cosmetic — the crown flares)'},
  miss:{id:'MISS',en:'MISS'}, weak:{id:'Lemah!',en:'Weak!'},
  resisted:{id:'Tahan!',en:'Resisted!'}, critTxt:{id:'KRITIKAL!',en:'CRITICAL!'},
  levelUp:{id:'Naik Level!',en:'Level Up!'},
  relicFound:{id:'Relik ditemukan!',en:'Relic found!'},
  gearDrop:{id:'Gear didapat!',en:'Gear obtained!'},
  confirmNew:{id:'Mulai game baru? Save lama akan dihapus.',en:'Start a new game? The old save will be erased.'},
  yes:{id:'Ya',en:'Yes'}, no:{id:'Tidak',en:'No'},
  close:{id:'Tutup',en:'Close'}, ok:{id:'OK',en:'OK'},
  empty:{id:'Kosong',en:'Empty'}, use:{id:'Pakai',en:'Use'},
  inventory:{id:'Tas',en:'Inventory'}, consumables:{id:'Consumable',en:'Consumables'},
  gearTab:{id:'Gear',en:'Gear'}, none:{id:'—',en:'—'},
  setBonus:{id:'Bonus Set',en:'Set Bonus'}, active:{id:'AKTIF',en:'ACTIVE'},
  need2:{id:'(butuh 2 piece)',en:'(needs 2 pieces)'},
  heroFell:{id:'tumbang!',en:'has fallen!'},
  guardUp:{id:'bertahan.',en:'is guarding.'},
  round:{id:'Ronde',en:'Round'}, turn:{id:'Giliran',en:'Turn'},
  xp:{id:'XP',en:'XP'}, clearFirst:{id:'Selesaikan stage sebelumnya dulu.',en:'Clear the previous stage first.'},
  partyFull:{id:'Party sudah penuh (4).',en:'Party is full (4).'},
  partyMin:{id:'Party minimal 1 hero.',en:'Party needs at least 1 hero.'},
  noTarget:{id:'Tidak ada target valid.',en:'No valid target.'},
  noMp:{id:'MP tidak cukup!',en:'Not enough MP!'},
  onCooldown:{id:'Skill masih cooldown!',en:'Skill is on cooldown!'},
  noItem:{id:'Item habis!',en:'Out of items!'},
  summonAgain:{id:'Summon Lagi',en:'Summon Again'},
  results:{id:'Hasil Summon',en:'Summon Results'},
  greeting:{id:'Sapaan',en:'Greeting'},
  prologue:{id:'Prolog',en:'Prologue'}, skip:{id:'Lewati',en:'Skip'},
  bag:{id:'Tas',en:'Bag'}, bondScene:{id:'Adegan Bond',en:'Bond Scene'},
  todayQuests:{id:'Misi hari ini',en:"Today's quests"},
  viewAll:{id:'Lihat semua',en:'View all'},
  showToday:{id:'Misi hari ini saja',en:"Today's quests only"},
  arrange:{id:'Susun Party',en:'Arrange Party'},
  arrangeDone:{id:'Selesai',en:'Done'},
  formation:{id:'Formasi',en:'Formation'},
  formationHint:{id:'Ketuk dua hero untuk tukar posisi, atau seret hero ke slot lain.',en:'Tap two heroes to swap, or drag a hero to another slot.'},
  frontRow:{id:'DEPAN',en:'FRONT'}, backRow:{id:'BELAKANG',en:'BACK'},
  frontBonus:{id:'DEF +10% · musuh lebih sering menyerang barisan depan',en:'DEF +10% · enemies target the front row more often'},
  backBonus:{id:'ATK +10% · lebih aman di belakang',en:'ATK +10% · safer in the back'},
  enemyFormation:{id:'Formasi Musuh',en:'Enemy Formation'},
  presetBalanced:{id:'Seimbang',en:'Balanced'}, presetAggressive:{id:'Agresif',en:'Aggressive'},
  presetDefensive:{id:'Bertahan',en:'Defensive'},
  formationSaved:{id:'Formasi tersimpan!',en:'Formation saved!'},
  dragHint:{id:'Seret baris untuk menyusun · ▲▼ untuk geser',en:'Drag a row to arrange · ▲▼ to move'},
  useInBattle:{id:'Dipakai di dalam battle.',en:'Used inside battle.'},
  fullHp:{id:'HP/MP sudah penuh — pakai di battle.',en:'HP/MP is full — use in battle.'},
  wornBy:{id:'Dipakai',en:'Worn by'}, notEquipped:{id:'Belum dipasang',en:'Not equipped'},
  narrator:{id:'Narator',en:'Narrator'},
  clearToUnlock:{id:'Selesaikan stage',en:'Clear stage'},
  noGear:{id:'Belum ada gear',en:'No gear yet'},
  bondReward:{id:'Hadiah Bond',en:'Bond reward'},
  bondClaimedNote:{id:'(sudah diklaim — bisa ditonton lagi)',en:'(already claimed — rewatch anytime)'},
  tapToEquip:{id:'Ketuk gear untuk memasang',en:'Tap gear to equip'},
  // CP + Energy (9 Des 2026)
  energy:{id:'Energy',en:'Energy'},
  refillEnergy:{id:'Isi Energy',en:'Refill'},
  refillFull:{id:'Energy sudah penuh!',en:'Energy is already full!'},
  energyFull:{id:'Penuh',en:'Full'},
  notEnoughEnergy:{id:'Energy tidak cukup — tunggu regen atau isi pakai Dawn Gems',en:'Not enough energy — wait for regen or refill with Dawn Gems'},
  belowMinCp:{id:'CP kamu di bawah minimal — boss ini berat, upgrade dulu!',en:'Your CP is below the minimum — this boss is tough, upgrade first!'},
  belowRec:{id:'CP kamu di bawah rekomendasi — pertarungan akan berat, upgrade dulu!',en:'Your CP is below the recommendation — this fight will be tough, upgrade first!'},
  partyCp:{id:'CP Party',en:'Party CP'},
  minCp:{id:'Minimal CP',en:'Min CP'},
  recommended:{id:'Disarankan',en:'Recommended'},
  // Crafting ala Steel Workshop (9 Des 2026)
  craft:{id:'Tempa',en:'Craft'},
  craftTitle:{id:'Tempa',en:'Forge'},
  materials:{id:'Material',en:'Materials'},
  recipes:{id:'Resep',en:'Recipes'},
  craftBtn:{id:'Tempa',en:'Craft'},
  crafted:{id:'Berhasil ditempa!',en:'Forged!'},
  craftLackMat:{id:'Material kurang!',en:'Not enough materials!'},
  craftNeed:{id:'Kurang',en:'Missing'},
  craftCost:{id:'Biaya',en:'Cost'},
  craftHint:{id:'Menangkan stage untuk mendapat material.',en:'Win stages to earn materials.'},
  // Relic upgrade +1..+3 (9 Des 2026)
  relicUpgrade:{id:'Upgrade Relik',en:'Upgrade Relic'},
  relicUpgraded:{id:'Relik naik ke',en:'Relic upgraded to'},
  relicMaxed:{id:'Sudah maksimal (+3)',en:'Already maxed (+3)'},
  relicTapHint:{id:'Ketuk relik untuk upgrade',en:'Tap a relic to upgrade'},
  relicCostTo:{id:'Biaya ke',en:'Cost to'},
  relicStatNow:{id:'Sekarang',en:'Now'},
  relicStatNext:{id:'Berikutnya',en:'Next'},
  // Skill Enhancement +1..+3 (9 Des 2026)
  skillUpgrade:{id:'Upgrade Skill',en:'Upgrade Skill'},
  skillUpgraded:{id:'Skill naik ke',en:'Skill upgraded to'},
  skillMaxed:{id:'Sudah maksimal (+3)',en:'Already maxed (+3)'},
  skillCostTo:{id:'Biaya ke',en:'Cost to'},
  skillTapHint:{id:'Ketuk skill untuk upgrade',en:'Tap a skill to upgrade'},
  // Pair Affinity (9-10 Des 2026) — bonus pasangan hero di party battle.
  affinity:{id:'Affinity',en:'Affinity'},
  affinityActive:{id:'Affinity aktif',en:'Affinity active'},
  affinityNeed:{id:'butuh',en:'needs'},
  affinityInParty:{id:'di party',en:'in party'},
  // Hollow Spire — endless tower (9 Des 2026)
  spire:{id:'Menara',en:'Spire'},
  spireTitle:{id:'HOLLOW SPIRE',en:'HOLLOW SPIRE'},
  spireHighest:{id:'Lantai tertinggi',en:'Highest floor'},
  spireNextFloor:{id:'Lantai berikutnya',en:'Next floor'},
  spireFloor:{id:'Lantai',en:'Floor'},
  spireHint:{id:'Menara tanpa akhir — tiap lantai memberi hadiah pertama satu kali.',en:'An endless tower — each floor grants its first-clear reward once.'},
  spireFirstReward:{id:'Hadiah pertama',en:'First-clear reward'},
  spireRepeatNote:{id:'Ulangi (tanpa hadiah pertama)',en:'Repeat (no first-clear reward)'},
  spireClaimed:{id:'Sudah diklaim',en:'Already claimed'},
  spireLocked:{id:'Selesaikan lantai sebelumnya dulu.',en:'Clear the previous floor first.'},
  spireNoData:{id:'Data Spire tidak termuat — coba muat ulang game.',en:'Spire data failed to load — please reload the game.'},
  spireTotalHp:{id:'Total HP',en:'Total HP'},
  spireMaxAtk:{id:'ATK maks',en:'Max ATK'},
  spireFirstClear:{id:'Hadiah pertama Lantai',en:'First-clear reward — Floor'},
  spireRepeatWin:{id:'Ulangi — tanpa hadiah pertama',en:'Repeat — no first-clear reward'},
  // Hunt — perburuan boss berulang (10 Des 2026)
  hunt:{id:'Berburu',en:'Hunt'},
  huntTitle:{id:'PERBURUAN',en:'HUNT'},
  huntShort:{id:'Buru',en:'Hunt'},
  huntHint:{id:'Boss berulang — hadiah material + gear. Maks 3 kemenangan per Perburuan per hari.',en:'Repeatable boss fights — material + gear rewards. Max 3 wins per Hunt per day.'},
  huntNoData:{id:'Data Hunt tidak termuat — coba muat ulang game.',en:'Hunt data failed to load — please reload the game.'},
  huntLocked:{id:'Kalahkan Stage',en:'Clear Stage'},
  huntCapReached:{id:'Batas harian tercapai (3/3) — kembali besok.',en:'Daily limit reached (3/3) — come back tomorrow.'},
  huntToday:{id:'Hari ini',en:'Today'},
  huntFirstClear:{id:'Perburuan pertama!',en:'First hunt clear!'},
  huntRepeatWin:{id:'Perburuan selesai',en:'Hunt complete'},
  huntGear:{id:'Gear SSR (100%)',en:'SSR gear (100%)'},
  // Expedition — pengiriman hero berjangka (10 Des 2026)
  expedition:{id:'Ekspedisi',en:'Expedition'},
  expeditionTitle:{id:'EKSPEDISI',en:'EXPEDITION'},
  expeditionHint:{id:'Kirim hero non-party untuk misi berjangka — hadiah diambil saat mereka kembali.',en:'Send heroes not in your party on timed missions — claim rewards when they return.'},
  expeditionNoData:{id:'Data Ekspedisi tidak termuat — coba muat ulang game.',en:'Expedition data failed to load — please reload the game.'},
  expeditionSlots:{id:'Slot Ekspedisi',en:'Expedition Slots'},
  expeditionEmpty:{id:'Slot kosong',en:'Empty slot'},
  expeditionReady:{id:'Siap diambil!',en:'Ready to collect!'},
  expeditionRemaining:{id:'Sisa',en:'Remaining'},
  expeditionClaim:{id:'Ambil Hadiah',en:'Collect'},
  expeditionClaimed:{id:'Hadiah diambil!',en:'Rewards collected!'},
  expeditionSent:{id:'Ekspedisi dimulai!',en:'Expedition started!'},
  expeditionDispatch:{id:'Kirim Ekspedisi',en:'Send Expedition'},
  expeditionPickHeroes:{id:'Pilih hero untuk dikirim',en:'Choose heroes to send'},
  expeditionNeedHeroes:{id:'Pilih hero sebanyak yang disyaratkan.',en:'Pick as many heroes as required.'},
  expeditionPartyLocked:{id:'Hero party battle tidak bisa dikirim ekspedisi.',en:'Battle party heroes cannot be sent on expeditions.'},
  expeditionBusy:{id:'Sedang ekspedisi',en:'On expedition'},
  expeditionBusyParty:{id:'Hero ini sedang ekspedisi — tidak bisa masuk party sampai kembali.',en:'This hero is on an expedition — they cannot join the party until they return.'},
  expeditionNoSlot:{id:'Semua slot ekspedisi sedang dipakai.',en:'All expedition slots are in use.'},
  expeditionLocked:{id:'Kalahkan Stage',en:'Clear Stage'},
  expeditionMinLevel:{id:'Min Lv',en:'Min Lv'},
  expeditionHeroes:{id:'hero',en:'heroes'},
  expeditionDone:{id:'Ekspedisi selesai',en:'Expeditions completed'},
  // Talent Tree — pohon bakat permanen account-wide (10 Des 2026)
  talent:{id:'Talent',en:'Talent'},
  talentTitle:{id:'POHON TALENT',en:'TALENT TREE'},
  talentHint:{id:'Pohon bakat permanen — bonus untuk SEMUA hero di battle. Poin dari boss, achievement, dan stage.',en:'A permanent talent tree — bonuses for ALL heroes in battle. Points come from bosses, achievements, and stages.'},
  talentNoData:{id:'Data Talent tidak termuat — coba muat ulang game.',en:'Talent data failed to load — please reload the game.'},
  talentPoints:{id:'Poin Talent',en:'Talent Points'},
  talentBought:{id:'Terbeli',en:'Bought'},
  talentBuy:{id:'Beli',en:'Buy'},
  talentBoughtToast:{id:'Talent dibeli!',en:'Talent bought!'},
  talentNeedPoints:{id:'Poin Talent tidak cukup!',en:'Not enough Talent Points!'},
  talentNeedPrereq:{id:'Beli node sebelumnya dulu.',en:'Buy the previous node first.'},
  talentConfirmBuy:{id:'Beli talent ini?',en:'Buy this talent?'},
  talentBonus:{id:'Bonus Talent',en:'Talent Bonus'},
  talentSources:{id:'Sumber poin',en:'Point sources'},
  talentMaxed:{id:'Semua node dibeli!',en:'All nodes bought!'},
  talentNeedNode:{id:'Butuh',en:'Needs'},
  // Reforging — reroll substat gear (10 Des 2026)
  reforge:{id:'Reforge',en:'Reforge'},
  reforgeTitle:{id:'REFORGE',en:'REFORGE'},
  reforgeHint:{id:'Ketuk gear untuk Reforge',en:'Tap gear to Reforge'},
  reforgeSubstat:{id:'Substat',en:'Substat'},
  reforgeNoSub:{id:'Belum ada substat — reforge untuk mendapat 1 substat acak.',en:'No substat yet — reforge to gain 1 random substat.'},
  reforgePool:{id:'Kemungkinan substat',en:'Possible substats'},
  reforgeCostTo:{id:'Biaya reforge',en:'Reforge cost'},
  reforgeNew:{id:'Substat baru',en:'New substat'},
  reforgeDone:{id:'Reforge berhasil!',en:'Reforged!'},
  reforgeLack:{id:'Material atau emas kurang!',en:'Not enough materials or gold!'},
  reforgeReplace:{id:'Reforge mengganti substat yang ada (bukan menambah).',en:'Reforging replaces the current substat (it does not stack).'},
  // Labyrinth — penjelajahan labirin bercabang (10 Des 2026)
  labyrinth:{id:'Labirin',en:'Labyrinth'},
  labyrinthTitle:{id:'LABIRIN HOLLOW',en:'HOLLOW LABYRINTH'},
  labyrinthHint:{id:'Jelajahi labirin bercabang — pilih jalurmu di tiap langkah. HP party bertahan antar battle.',en:'Explore a branching labyrinth — choose your path at each step. Party HP carries over between battles.'},
  labyrinthNoData:{id:'Data Labirin tidak termuat — coba muat ulang game.',en:'Labyrinth data failed to load — please reload the game.'},
  labyrinthLocked:{id:'Kalahkan Stage',en:'Clear Stage'},
  labyrinthStart:{id:'Mulai Run',en:'Start Run'},
  labyrinthResume:{id:'Lanjutkan Run',en:'Continue Run'},
  labyrinthEnd:{id:'Akhiri Run',en:'End Run'},
  labyrinthEndConfirm:{id:'Akhiri run ini? Hadiah yang sudah didapat tetap dibawa pulang.',en:'End this run? Rewards already earned stay with you.'},
  labyrinthRunEnded:{id:'Run berakhir',en:'Run ended'},
  labyrinthFloor:{id:'Lantai',en:'Floor'},
  labyrinthStep:{id:'Langkah',en:'Step'},
  labyrinthBoss:{id:'BOSS LABIRIN',en:'LABYRINTH BOSS'},
  labyrinthBossWin:{id:'Boss Labirin dikalahkan!',en:'Labyrinth boss defeated!'},
  labyrinthStepDone:{id:'Labirin selesai — lanjut ke langkah berikut.',en:'Labyrinth step cleared — on to the next step.'},
  labyrinthRunsToday:{id:'Run hari ini',en:'Runs today'},
  labyrinthCapReached:{id:'Batas run harian tercapai (3/3) — kembali besok.',en:'Daily run limit reached (3/3) — come back tomorrow.'},
  labyrinthCollected:{id:'Didapat run ini',en:'Earned this run'},
  labyrinthHistory:{id:'Riwayat run',en:'Run history'},
  labyrinthNoHistory:{id:'Belum ada run yang selesai.',en:'No finished runs yet.'},
  labyrinthPath:{id:'Jalur',en:'Path'},
  labyrinthPartyHp:{id:'HP Party',en:'Party HP'},
  labyrinthChoose:{id:'Pilih jalur',en:'Choose a path'},
  labyrinthBattle:{id:'Battle',en:'Battle'},
  labyrinthTreasure:{id:'Harta Karun',en:'Treasure'},
  labyrinthRest:{id:'Istirahat',en:'Rest'},
  labyrinthShop:{id:'Toko Keliling',en:'Wandering Shop'},
  labyrinthEvent:{id:'Peti Misterius',en:'Mysterious Chest'},
  labyrinthTreasureDesc:{id:'Peti berisi emas + material lantai ini.',en:'A chest of gold + this floor\u2019s material.'},
  labyrinthRestDesc:{id:'Pulihkan 50% HP maks seluruh party.',en:'Restore 50% max HP to the whole party.'},
  labyrinthShopDesc:{id:'Beli Ramuan / Ether / Bulu Phoenix.',en:'Buy Potions / Ethers / Phoenix Feathers.'},
  labyrinthEventDesc:{id:'Buka peti: 60% +80 emas, 40% +2 material — atau tinggalkan.',en:'Open the chest: 60% +80 gold, 40% +2 material — or leave it.'},
  labyrinthRested:{id:'Party beristirahat — HP +50%!',en:'The party rests — HP +50%!'},
  labyrinthVictoryHeal:{id:'Party pulih +25% HP maks',en:'Party recovers +25% max HP'},
  labyrinthTreasureGot:{id:'Harta didapat!',en:'Treasure found!'},
  labyrinthEventGold:{id:'Peti berisi emas!',en:'The chest held gold!'},
  labyrinthEventMat:{id:'Peti berisi material!',en:'The chest held materials!'},
  labyrinthEventLeft:{id:'Peti ditinggalkan.',en:'The chest is left behind.'},
  labyrinthContinue:{id:'Lanjutkan Perjalanan',en:'Continue Onward'},
  labyrinthBossIntro:{id:'Di ujung labirin, Raja Hollow menunggu.',en:'At the end of the labyrinth, the Hollow King waits.'},
  labyrinthFightBoss:{id:'Lawan Boss Akhir',en:'Fight the Final Boss'},
  labyrinthWin:{id:'MENANG',en:'WIN'},
  labyrinthLose:{id:'KALAH',en:'LOSS'},
  labyrinthAbandoned:{id:'DIAKHIRI',en:'ENDED'},
  labyrinthNoRun:{id:'Tidak ada run aktif.',en:'No active run.'},
  labyrinthBossLocked:{id:'Selesaikan 9 langkah dulu untuk membuka boss akhir.',en:'Finish all 9 steps to unlock the final boss.'},
  labyrinthShopBought:{id:'Terbeli!',en:'Purchased!'},
  // Hard Mode (9 Des 2026)
  hard:{id:'HARD',en:'HARD'},
  normal:{id:'Normal',en:'Normal'},
  hardMode:{id:'Mode Hard',en:'Hard Mode'},
  hardLocked:{id:'Selesaikan stage ini di Normal dulu untuk membuka Hard.',en:'Clear this stage on Normal first to unlock Hard.'},
  hardLockedShort:{id:'Selesaikan di Normal dulu',en:'Clear on Normal first'},
  hardFirstClear:{id:'Hadiah pertama Hard!',en:'Hard first-clear reward!'},
  hardRepeatWin:{id:'Ulangi Hard — tanpa hadiah pertama',en:'Hard repeat — no first-clear reward'},
  hardHint:{id:'Mode Hard — musuh lebih kuat, hadiah lebih besar.',en:'Hard Mode — stronger enemies, bigger rewards.'},
  hardProgress:{id:'Hard',en:'Hard'},
  // v3.6 — Upah Peristirahatan (idle rewards) + Misi Mingguan + Serbuan Kilat (sweep)
  idle:{id:'Upah Istirahat',en:'Rest Wages'},
  idleShort:{id:'Istirahat',en:'Rest'},
  idleTitle:{id:'UPAH PERISTIRAHATAN',en:'REST WAGES'},
  idleHint:{id:'Saat kamu tidak bermain, para penjaga Tavern mengumpulkan upah untukmu — maksimal 8 jam.',en:'While you are away, the Tavern keepers gather wages for you — up to 8 hours.'},
  idleClaim:{id:'Klaim Upah',en:'Claim Wages'},
  idleNone:{id:'Belum ada upah — main dulu, lalu kembali lagi nanti.',en:'No wages yet — play a while, then come back later.'},
  idleNoStage:{id:'Selesaikan 1 stage dulu untuk mendapat upah.',en:'Clear 1 stage first to earn wages.'},
  idleAway:{id:'Waktu pergi',en:'Time away'},
  idleHours:{id:'jam',en:'hours'},
  idleClaimed:{id:'Upah diklaim!',en:'Wages claimed!'},
  idleStageBased:{id:'Berdasarkan stage tertinggi',en:'Based on your highest stage'},
  loadingTavern:{id:'Memuat Tavern…',en:'Loading Tavern…'},
  loadingHub:{id:'Memuat…',en:'Loading…'},
  loadingAssetsSlow:{id:'Aset belum tiba — periksa sinyalmu, game akan lanjut sendiri begitu siap.',en:'Assets have not arrived yet — check your signal; the game will continue on its own once ready.'},
  weekly:{id:'Mingguan',en:'Weekly'},
  weeklyQuests:{id:'Misi Mingguan',en:'Weekly Quests'},
  weeklyReset:{id:'Reset Senin',en:'Resets Monday'},
  weeklyHint:{id:'5 misi seminggu — hadiah lebih besar dari misi harian.',en:'5 quests a week — bigger rewards than daily quests.'},
  weeklyClaimedToast:{id:'Hadiah mingguan diklaim!',en:'Weekly reward claimed!'},
  sweep:{id:'Serbu',en:'Raid'},
  sweepTitle:{id:'SERBUAN KILAT',en:'SWIFT RAID'},
  sweepDesc:{id:'Clear instan tanpa battle — bayar energy normal, dapat hadiah ulangi biasa (tanpa relik, tanpa shard, tanpa gear).',en:'Instant clear, no battle — pay normal energy, get the usual repeat rewards (no relic, no shard, no gear).'},
  sweepDone:{id:'Serbuan selesai!',en:'Raid complete!'},
  sweepLocked:{id:'Selesaikan stage ini dulu untuk membuka Serbuan Kilat.',en:'Clear this stage first to unlock Swift Raid.'},
  sweepNoEnergy:{id:'Energy tidak cukup untuk serbuan.',en:'Not enough energy for a raid.'},
  sweepTimes:{id:'kali',en:'×'},
  // v3.6 — Retak Mahkota + Resonansi Elemen + Estafet Fajar + Bestiari
  bestiary:{id:'Bestiari',en:'Bestiary'},
  bestiaryTitle:{id:'BESTIARI',en:'BESTIARY'},
  bestiaryTab:{id:'Bestiari',en:'Bestiary'},
  resonanceTab:{id:'Resonansi',en:'Resonance'},
  resonanceTitle:{id:'RESONANSI ELEMEN',en:'ELEMENTAL RESONANCE'},
  resonanceHow:{id:'Serang musuh dengan satu elemen untuk menempelkan Aura (2 giliran), lalu serang dengan elemen pasangannya untuk memicu Resonansi. Tabel di bawah ini selalu bisa dilihat di sini.',en:'Hit an enemy with one element to stick an Aura (2 turns), then hit it with the paired element to trigger a Resonance. This table is always available here.'},
  crackHow:{id:'RETAK MAHKOTA — Serang Kelemahan musuh untuk mengikis Perisainya (1 per serangan). Perisai 0 = RETAK: musuh kehilangan giliran berikutnya dan semua serangan ke musuh itu KRITIKAL (1,5x). Setelah Retak, Perisai pulih setengah (dibulatkan ke atas). Kelemahan yang sudah ditemukan tersimpan di Bestiari.',en:'CROWN CRACK — Hit an enemy Weakness to chip its Shield (1 per attack). Shield 0 = CRACKED: the enemy loses its next turn and all attacks on it are CRITICAL (1.5x). After a Crack, the Shield recovers by half (rounded up). Weaknesses you find are saved in the Bestiary.'},
  antiStackNote:{id:'Aturan keras: serangan ke musuh Retak tidak memicu Resonansi, dan hit pemicu Resonansi tidak mendapat kritikal Retak — keduanya tidak pernah menumpuk.',en:'Hard rule: attacks on a Cracked enemy trigger no Resonance, and a Resonance trigger hit gets no Crack critical — the two never stack.'},
  shieldLabel:{id:'Perisai',en:'Shield'},
  crackedTxt:{id:'RETAK!',en:'CRACKED!'},
  frozenTxt:{id:'BEKU!',en:'FROZEN!'},
  auraTurns:{id:'giliran',en:'turns'},
  estafet:{id:'Estafet Fajar',en:'Dawn Relay'},
  estafetPrompt:{id:'Estafet Fajar — oper giliran ke siapa? (+25% damage)',en:'Dawn Relay — pass the turn to whom? (+25% damage)'},
  estafetSkip:{id:'Lewati',en:'Skip'},
  estafetUsed:{id:'Estafet sudah dipakai ronde ini.',en:'Relay already used this round.'},
  estafetToast:{id:'Estafet Fajar! Giliran dioper',en:'Dawn Relay! Turn passed'},
  // Ikatan (v3.6 C) — rank 1-10 + tingkat C/B/A + Momen Ikatan + hadiah rank.
  bondRank:{id:'Ikatan Lv',en:'Bond Lv'},
  bondTierC:{id:'Kenal',en:'Acquainted'},
  bondTierB:{id:'Akrab',en:'Close'},
  bondTierA:{id:'Sumpah',en:'Oathbound'},
  bondPoints:{id:'poin',en:'pts'},
  bondToNext:{id:'poin lagi ke Lv',en:'pts to Lv'},
  bondMoment:{id:'Momen Ikatan',en:'Bond Moment'},
  bondMomentLeft:{id:'Momen hari ini',en:'Moments today'},
  bondMomentCap:{id:'Momen Ikatan hari ini sudah habis (2/2) — kembali besok.',en:'Today\u2019s Bond Moments are spent (2/2) — come back tomorrow.'},
  bondMomentDone:{id:'Momen Ikatan selesai',en:'Bond Moment done'},
  bondMomentNeedOwned:{id:'Kedua hero harus sudah dimiliki.',en:'Both heroes must be owned first.'},
  bondRankUp:{id:'Ikatan Naik!',en:'Bond Rank Up!'},
  bondExpBonus:{id:'Bonus Ikatan +5% XP',en:'Bond bonus +5% XP'},
  bondDropBonus:{id:'Bonus Ikatan: +1 material',en:'Bond bonus: +1 material'},
  bondRankUpLine:{id:'Ikatan naik',en:'Bond rank up'},
  bondPassive:{id:'Ikatan',en:'Bond'},
  bondInherited:{id:'Skill Warisan',en:'Inherited Skill'},
  bondInheritedFrom:{id:'warisan dari',en:'inherited from'},
  bondInheritedUsed:{id:'Terpakai (1×/battle)',en:'Used (1×/battle)'},
  bondNoPair:{id:'Hero ini belum punya pasangan Ikatan.',en:'This hero has no Bond pair yet.'},
  bondAOnly:{id:'Hanya 1 partner Sumpah per hero.',en:'Only 1 Oathbound partner per hero.'},
  bondCappedB:{id:'Mentok Akrab — partner Sumpah hero ini sudah ada.',en:'Capped at Close — this hero already has an Oathbound partner.'},
  bondRewardAt:{id:'Hadiah rank',en:'Rank reward'},
  bondUnlocked:{id:'Terbuka',en:'Unlocked'},
  bondLocked:{id:'Terkunci',en:'Locked'},
  unknownWeak:{id:'Belum ditemukan',en:'Not yet found'},
  neverSeen:{id:'Belum ditemui',en:'Not met yet'},
  hubFallback:{id:'Aset Hub belum lengkap — melanjutkan dengan yang sudah tiba. Bila ada yang hilang, game akan memuatnya sendiri.',en:'Hub assets are not fully here yet — continuing with what arrived. Anything missing will load on its own.'},
  hubWait:{id:'Menunggu aset Tavern…',en:'Waiting for Tavern assets…'},
};
for (const [lg,dict] of Object.entries(STR_I18N)) for (const [k,v] of Object.entries(dict)) if (STR[k]) STR[k][lg]=v;
function T(k){ const l = HC.lang || 'en'; const e = STR[k]; return e ? (e[l] || e.en) : k; }

/* ------------------------------- HC core -------------------------------- */
const HC = {
  lang: 'en', muted: false,
  heroes: null, tuning: null, heroesById: {}, enemiesById: {},
  chaptersData: null, storyData: null, chapterEnemiesById: {},
  crafting: null, spire: null, hardmode: null, affinity: null, hunt: null, expedition: null, talent: null, reforge: null, labyrinth: null,
  idle: null, weekly: null, bond: null,
  save: null, scene: null, game: null,
  musicKey: null, musicObj: null,
  // v3.6 B — gate Hub (Tugas 0): true begitu tekstur kritis Hub tiba
  // (bg/hub, bg/lobby, fig-* 4 hero utama, portrait-* party, ikon elemen,
  // ui-star) — goPlay menunggu ini, BUKAN seluruh antrean deferred.
  hubReady: false, hubDeadline: 0,
  // v3.6 B — saklar sistem combat baru (debug/A-B saja; default semua ON).
  // breaks = Retak Mahkota, reactions = Resonansi Elemen, estafet = Estafet Fajar.
  combatFlags: { breaks: true, reactions: true, estafet: true },
  reactions: null,
  // v3.6 C — Ikatan: antrean naik rank yang menunggu dirayakan di Hub
  // (diisi bondAwardBattle/doBondMoment, dikosongkan saat modal tampil).
  pendingBondRankUps: [],
  // v3.6 C — ringkasan Ikatan dari battle terakhir (untuk __HC + overlay).
  lastBondVictory: null,
  // D7: status watchdog anti-macet battle (live object — diekspos di __HC).
  watchdog: { trips: 0, lastTripAt: null, lastProgressAt: null },
};

function loadPrefs(){
  try { const p = JSON.parse(localStorage.getItem(PREF_KEY) || '{}');
    if (p.lang) HC.lang = p.lang; if (typeof p.muted === 'boolean') HC.muted = p.muted;
    HC.prefs = { lobbyHero: p.lobbyHero || null, lobbyScale: Math.min(1.25, Math.max(0.65, p.lobbyScale || 1)) };
  } catch(e){}
}
function savePrefs(){
  try { localStorage.setItem(PREF_KEY, JSON.stringify({ lang: HC.lang, muted: HC.muted, lobbyHero: HC.prefs && HC.prefs.lobbyHero, lobbyScale: HC.prefs && HC.prefs.lobbyScale })); } catch(e){}
}
loadPrefs();

function newSave(){
  const owned = {};
  for (const id of MAIN_HEROES) owned[id] = { lvl: 1, xp: 0, bond: 0, battles: 0 };
  return {
    v: 1, version: 6, lang: HC.lang, muted: HC.muted,
    gems: 300, gold: 100,
    // Upah Peristirahatan (v4): lastSeenAt = terakhir kali game terlihat
    // (diperbarui tiap 60 dtk selagi terbuka + saat tab ditutup); klaim
    // menghitung selisihnya. Save baru → sekarang (tanpa hadiah awal).
    idle: { lastSeenAt: Date.now(), lastClaimAt: 0 },
    // Misi Mingguan (v4): week = kunci minggu ISO saat ini ('' = belum
    // pernah dibuka); claimed = misi mingguan yang sudah diklaim minggu
    // ini (direset tiap ganti minggu, Senin UTC). Save lama → '' / {}.
    weekly: { week: '', claimed: {} },
    // Bestiari (v5): kelemahan musuh yang sudah ditemukan
    // { [enemyId]: { seen: true, weak: [elemen...] } }. Save lama → {}.
    bestiary: {},
    // Ikatan (v6): poin Ikatan per pasangan { [pairId]: poin kumulatif }
    // — rank DITURUNKAN dari poin (bondRank), bukan disimpan terpisah
    // (satu sumber kebenaran, tidak bisa drift). bondA = partner Sumpah
    // tiap hero { [heroId]: pairId } — pasangan pertama yang mencapai
    // rank 8; tidak pernah berubah. bondMoments = Momen Ikatan hari ini
    // { date (UTC, seperti questDayKey), count }. Save lama → poin 0
    // (rank 1 semua), tanpa poin retroaktif (lihat CONTENT-NOTES §24).
    bondPoints: {},
    bondA: {},
    bondMoments: { date: '', count: 0 },
    // Energy (v3): penuh saat game baru; energyUpdatedAt = "jam" terakhir regen.
    energy: 150, energyUpdatedAt: Date.now(),
    prologueSeen: false, bondClaimed: {}, bagSort: 'all',
    owned, party: [...MAIN_HEROES], formation: ['kael', 'ryn', 'lyra', 'mira'],
    inv: { potion: 1, ether: 1, feather: 0 },
    gearInv: [
      { uid: 1, id: 'rusty-sword', lvl: 0 },
      { uid: 2, id: 'worn-blade', lvl: 0 },
      { uid: 3, id: 'cracked-bow', lvl: 0 },
    ],
    gearUidSeq: 4,
    // Crafting (v3): material per jenis; save lama → {} (migrasi).
    materials: {},
    // Relic upgrade (v3): level per relik yang dimiliki, 0..3; save lama → {} (+0 semua).
    relicLevels: {},
    // Skill Enhancement (v3): level per skill per hero, 0..3; sparse —
    // skillLevels[heroId] = [lvSkill0, lvSkill1]; kunci tak ada = Lv0.
    // Save lama → {} (semua skill Lv0, progres lain utuh).
    skillLevels: {},
    // Hollow Spire (v3): lantai tertinggi yang selesai + hadiah pertama per
    // lantai yang sudah diklaim (kunci = nomor lantai). Save lama → 0 / {}.
    spire: { highest: 0, claimed: {} },
    // Hard Mode (v3): progres Hard terpisah dari Normal — clearedHard[id]
    // hanya terisi bila stage itu dimenangkan di Hard; hardMode = mode yang
    // aktif di layar Chapter (toggle Normal/Hard). Save lama → {} / false.
    clearedHard: {}, hardMode: false,
    // Hunt (v3): kemenangan per Hunt hari ini + kemenangan pertama per Hunt
    // (sekali selamanya, untuk gems pertama). date = tanggal UTC (sama
    // seperti quest harian); clears direset tiap ganti hari, firstClears
    // TIDAK pernah direset. Save lama → '' / {} / {}.
    hunt: { date: '', clears: {}, firstClears: {} },
    // Expedition (v3): 2 slot berjalan; tiap slot null (kosong) atau
    // {id, heroes:[heroId], startedAt, endsAt}. done/sent = counter.
    // Save lama → slot kosong, progres lain utuh.
    expeditions: { slots: [null, null], done: 0, sent: 0 },
    // Labyrinth (v3): run aktif + jatah harian + riwayat run selesai.
    // run = null (tidak ada run) atau {seed, startedAt, step (0..9),
    // map (9 langkah x 3 node), picked (riwayat pilihan), hp (HP party
    // yang persist antar battle), collected (hadiah run ini)}.
    // Save lama → tanpa run aktif, progres lain utuh.
    labyrinth: { date: '', runsToday: 0, run: null, history: [] },
    // Poin TIDAK disimpan terpisah — dihitung dari progres (earned - spent,
    // lihat talentPoints()), jadi save lama mendapat poin retroaktif dari
    // stage/boss/achievement yang sudah selesai. Save lama → [] (0 dibeli).
    talents: { bought: [] },
    equipped: {}, relics: [], relicEquipped: {},
    pity: { sr: 0, ssr: 0, ur: 0 }, pulls: 0,
    // v4.9 sistem lengkap: item upgrade, exclusive, roh, awakening, arena, guild
    items: { 'xp-tome-s': 2, 'gear-stone': 2, 'spirit-essence': 1 },
    exclusiveInv: [], exclusiveEquipped: {}, spiritsInv: [], spiritEquipped: {},
    awakening: {}, pity2: {},
    // v5.5 fragmen duplikat summon + imprint eksplisit (save lama: imprint
    // diturunkan dari bond duplikat lama, fragmen mulai 0)
    heroFragments: {}, imprint: {}, skins: {}, skinEquipped: {},
    arena: { rating: 1000, wins: 0, losses: 0, tickets: 5, date: '' },
    guild: { lvl: 1, exp: 0, donated: 0, buffs: [], bossDate: '' },
    cleared: {}, clearedCount: 0,
    stats: { wins: 0, skillsUsed: 0, crits: 0, healTotal: 0, guards: 0,
      itemsUsed: 0, summons: 0, upgrades: 0, goldEarned: 0, relicsEquipped: 0,
      goldSpent: 0, shopBuys: 0, shopUrBuys: 0, autoWins: 0, flawlessWins: 0,
      bossWins: 0, fullPartyWins: 0, srSummoned: 0, ssrSummoned: 0, urSummoned: 0,
      crafts: 0, relicUpgrades: 0, skillUpgrades: 0,
      hardWins: 0, hardFirstClears: 0,
      huntWins: 0, huntFirstClears: 0,
      expeditionsSent: 0, expeditionsDone: 0,
      talentBuys: 0,
      reforges: 0,
      labyrinthRuns: 0, labyrinthWins: 0, labyrinthBossWins: 0,
      idleClaims: 0, idleGoldEarned: 0, sweeps: 0, weeklyClaims: 0,
      retaks: 0, reactions: 0, estafets: 0,
      bondRankUps: 0, bondMoments: 0, bondPassives: 0,
      duplicateFragments: 0, fragmentExchanges: 0,
      maxGoldHeld: 100, maxGemsHeld: 300 },
    quests: { date: '', pts: 0, done: {}, claimed: {} },
    questDays: {},
    achievements: { claimed: {} },
    shard: false,
  };
}
/* Migrasi save v1 → v2 → v3 → v4 → v5 → v6: tambah field baru dengan default, JANGAN sentuh
   progres lama (party, owned, cleared, gear, gems/gold, pity, stats). */
function migrateSave(s){
  // v4.9: field sistem lengkap, progres lama utuh
  if (!s.items || typeof s.items !== 'object') s.items = {};
  if (!Array.isArray(s.exclusiveInv)) s.exclusiveInv = [];
  if (!s.exclusiveEquipped || typeof s.exclusiveEquipped !== 'object') s.exclusiveEquipped = {};
  if (!Array.isArray(s.spiritsInv)) s.spiritsInv = [];
  if (!s.spiritEquipped || typeof s.spiritEquipped !== 'object') s.spiritEquipped = {};
  if (!s.awakening || typeof s.awakening !== 'object') s.awakening = {};
  if (!s.heroFragments || typeof s.heroFragments !== 'object') s.heroFragments = {};
  if (!s.imprint || typeof s.imprint !== 'object') s.imprint = {};
  if (!s.pity2 || typeof s.pity2 !== 'object') s.pity2 = {};
  if (!s.arena || typeof s.arena !== 'object') s.arena = { rating: 1000, wins: 0, losses: 0, tickets: 5, date: '' };
  if (!s.guild || typeof s.guild !== 'object') s.guild = { lvl: 1, exp: 0, donated: 0, buffs: [], bossDate: '' };
  if (s.prologueSeen == null) s.prologueSeen = false;
  if (!s.bondClaimed || typeof s.bondClaimed !== 'object') s.bondClaimed = {};
  if (!s.bagSort) s.bagSort = 'all';
  // CP+Energy (v3): save lama tanpa field energy → energy penuh saat pertama
  // kali dimuat, timestamp = sekarang (tanpa regen retroaktif raksasa).
  if (s.energy == null) s.energy = 100;
  if (!s.energyUpdatedAt) s.energyUpdatedAt = Date.now();
  // Crafting (v3): save lama tanpa material → 0 (sparse: kunci tak ada = 0),
  // tanpa kehilangan progres lain.
  if (!s.materials || typeof s.materials !== 'object') s.materials = {};
  if (s.stats && s.stats.crafts == null) s.stats.crafts = 0;
  // Relic upgrade (v3): save lama tanpa level relik → +0 semua (progres utuh).
  if (!s.relicLevels || typeof s.relicLevels !== 'object') s.relicLevels = {};
  if (s.stats && s.stats.relicUpgrades == null) s.stats.relicUpgrades = 0;
  // Skill Enhancement (v3): save lama tanpa level skill → {} (semua skill
  // Lv0), counter 0; progres lain utuh.
  if (!s.skillLevels || typeof s.skillLevels !== 'object') s.skillLevels = {};
  if (s.stats && s.stats.skillUpgrades == null) s.stats.skillUpgrades = 0;
  // Hollow Spire (v3): save lama tanpa progres Spire → lantai 0, tanpa
  // hadiah yang diklaim, progres lain utuh.
  if (!s.spire || typeof s.spire !== 'object') s.spire = { highest: 0, claimed: {} };
  if (s.spire.highest == null) s.spire.highest = 0;
  if (!s.spire.claimed || typeof s.spire.claimed !== 'object') s.spire.claimed = {};
  // Hard Mode (v3): save lama tanpa progres Hard → semua Hard belum
  // selesai / terkunci, mode Normal, progres Normal utuh.
  if (!s.clearedHard || typeof s.clearedHard !== 'object') s.clearedHard = {};
  if (typeof s.hardMode !== 'boolean') s.hardMode = false;
  if (s.stats && s.stats.hardWins == null) s.stats.hardWins = 0;
  if (s.stats && s.stats.hardFirstClears == null) s.stats.hardFirstClears = 0;
  // Hunt (v3): save lama tanpa progres Hunt → 0 kemenangan hari ini, tanpa
  // kemenangan pertama, progres lain utuh.
  if (!s.hunt || typeof s.hunt !== 'object') s.hunt = { date: '', clears: {}, firstClears: {} };
  if (!s.hunt.clears || typeof s.hunt.clears !== 'object') s.hunt.clears = {};
  if (!s.hunt.firstClears || typeof s.hunt.firstClears !== 'object') s.hunt.firstClears = {};
  if (s.stats && s.stats.huntWins == null) s.stats.huntWins = 0;
  if (s.stats && s.stats.huntFirstClears == null) s.stats.huntFirstClears = 0;
  // Expedition (v3): save lama tanpa progres Expedition → slot kosong,
  // counter 0, progres lain utuh.
  if (!s.expeditions || typeof s.expeditions !== 'object')
    s.expeditions = { slots: [null, null], done: 0, sent: 0 };
  if (!Array.isArray(s.expeditions.slots)) s.expeditions.slots = [null, null];
  if (s.expeditions.done == null) s.expeditions.done = 0;
  if (s.expeditions.sent == null) s.expeditions.sent = 0;
  if (s.stats && s.stats.expeditionsSent == null) s.stats.expeditionsSent = 0;
  if (s.stats && s.stats.expeditionsDone == null) s.stats.expeditionsDone = 0;
  // Talent Tree (v3): save lama tanpa node talent → [] (0 dibeli, progres
  // lain utuh). Poin dihitung dari progres (talentPoints) — retroaktif.
  if (!s.talents || typeof s.talents !== 'object') s.talents = { bought: [] };
  if (!Array.isArray(s.talents.bought)) s.talents.bought = [];
  if (s.stats && s.stats.talentBuys == null) s.stats.talentBuys = 0;
  // Reforging (v3): substat tinggal di tiap instance gear (inst.sub) —
  // gear lama tanpa sub = tanpa substat, tanpa field baru di save. Yang
  // dimigrasi hanya counter reforges (save lama → 0).
  if (s.stats && s.stats.reforges == null) s.stats.reforges = 0;
  // Labyrinth (v3): save lama tanpa progres Labyrinth → tanpa run aktif,
  // jatah harian 0, riwayat kosong, counter 0, progres lain utuh. Run yang
  // tersimpan di save v3 yang dibuat sebelum field ini ada tetap harus
  // lolos validasi (lihat guard di loadSave) — di sini hanya dibuatkan
  // wadahnya bila hilang.
  if (!s.labyrinth || typeof s.labyrinth !== 'object')
    s.labyrinth = { date: '', runsToday: 0, run: null, history: [] };
  if (s.labyrinth.runsToday == null) s.labyrinth.runsToday = 0;
  if (!Array.isArray(s.labyrinth.history)) s.labyrinth.history = [];
  if (s.stats && s.stats.labyrinthRuns == null) s.stats.labyrinthRuns = 0;
  if (s.stats && s.stats.labyrinthWins == null) s.stats.labyrinthWins = 0;
  if (s.stats && s.stats.labyrinthBossWins == null) s.stats.labyrinthBossWins = 0;
  // Upah Peristirahatan + Misi Mingguan + Serbuan Kilat (v4): save lama
  // tanpa field ini → idle dimulai SEKARANG (lastSeenAt = now, TANPA
  // hadiah retroaktif — pemain lama tidak mendapat windfall 8 jam dari
  // waktu sebelum v4 ada), minggu kosong, counter 0; progres lain utuh.
  if (!s.idle || typeof s.idle !== 'object') s.idle = { lastSeenAt: Date.now(), lastClaimAt: 0 };
  if (!s.idle.lastSeenAt) s.idle.lastSeenAt = Date.now();
  if (s.idle.lastClaimAt == null) s.idle.lastClaimAt = 0;
  if (!s.weekly || typeof s.weekly !== 'object') s.weekly = { week: '', claimed: {} };
  if (!s.weekly.claimed || typeof s.weekly.claimed !== 'object') s.weekly.claimed = {};
  if (s.stats && s.stats.idleClaims == null) s.stats.idleClaims = 0;
  if (s.stats && s.stats.idleGoldEarned == null) s.stats.idleGoldEarned = 0;
  if (s.stats && s.stats.sweeps == null) s.stats.sweeps = 0;
  if (s.stats && s.stats.weeklyClaims == null) s.stats.weeklyClaims = 0;
  // Retak Mahkota + Resonansi Elemen + Estafet Fajar (v5): save lama tanpa
  // bestiari → {} (belum ada kelemahan yang ditemukan), counter 0; progres
  // lain utuh. Weakness musuh di JSON tidak ikut disimpan — bestiari hanya
  // mencatat apa yang sudah ditemukan pemain.
  if (!s.bestiary || typeof s.bestiary !== 'object') s.bestiary = {};
  if (s.stats && s.stats.retaks == null) s.stats.retaks = 0;
  if (s.stats && s.stats.reactions == null) s.stats.reactions = 0;
  if (s.stats && s.stats.estafets == null) s.stats.estafets = 0;
  // Ikatan (v6): save lama tanpa poin Ikatan → {} (semua pasangan rank 1,
  // poin 0). TANPA poin retroaktif: stats.wins hanya menghitung total
  // kemenangan, bukan battle per pasangan — komposisi party tiap battle
  // lama tidak tercatat, jadi tidak ada dasar yang jujur untuk membagi
  // poin ke pasangan mana pun; memberi poin retroaktif juga akan
  // melewati perayaan naik rank + memberi hadiah rank 5/7/10 untuk
  // pasangan yang mungkin tidak pernah dipakai bersama (lihat §24).
  // bondA kosong (belum ada partner Sumpah), momen hari ini 0.
  if (!s.bondPoints || typeof s.bondPoints !== 'object') s.bondPoints = {};
  if (!s.bondA || typeof s.bondA !== 'object') s.bondA = {};
  if (!s.bondMoments || typeof s.bondMoments !== 'object') s.bondMoments = { date: '', count: 0 };
  if (s.bondMoments.count == null) s.bondMoments.count = 0;
  if (s.stats && s.stats.bondRankUps == null) s.stats.bondRankUps = 0;
  if (s.stats && s.stats.bondMoments == null) s.stats.bondMoments = 0;
  if (s.stats && s.stats.bondPassives == null) s.stats.bondPassives = 0;
  normalizeFormation(s);
  s.version = 6;
  return s;
}
/* D6: satu relik hanya boleh dipakai satu hero — saat load, bila satu relik
   tercatat di banyak hero, pertahankan pemakai pertama (urutan party dulu,
   lalu urutan kunci save) dan bersihkan sisanya. Hanya menyentuh
   relicEquipped, progres lain tidak disentuh. Mengembalikan true bila ada
   yang dibersihkan. */
function dedupeRelicEquipped(s){
  if (!s || !s.relicEquipped || typeof s.relicEquipped !== 'object') return false;
  const order = [...new Set([...(s.party || []), ...Object.keys(s.relicEquipped)])];
  const seen = new Set(); let changed = false;
  for (const hid of order){
    const rid = s.relicEquipped[hid];
    if (!rid) continue;
    if (seen.has(rid)){ delete s.relicEquipped[hid]; changed = true; }
    else seen.add(rid);
  }
  return changed;
}
function loadSave(){
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || s.v !== 1 || !s.owned) return null;
    if (s.version !== 6){ migrateSave(s); try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch(e){} }
    // Relic upgrade: save v3 yang dibuat sebelum field ini ada tetap harus
    // dapat relicLevels (migrateSave hanya jalan bila version !== 3).
    if (!s.relicLevels || typeof s.relicLevels !== 'object'){
      s.relicLevels = {};
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch(e){}
    } else {
      // clamp level 0..3 (save hasil edit manual / data lama yang rusak).
      let fixed = false;
      for (const k of Object.keys(s.relicLevels)){
        const v = Math.max(0, Math.min(MAX_RELIC_LVL, s.relicLevels[k] | 0));
        if (v !== s.relicLevels[k]){ s.relicLevels[k] = v; fixed = true; }
      }
      if (fixed){ try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch(e){} }
    }
    if (s.stats && s.stats.relicUpgrades == null) s.stats.relicUpgrades = 0;
    // Skill Enhancement: save v3 yang dibuat sebelum field ini ada tetap
    // harus dapat skillLevels (migrateSave hanya jalan bila version !== 3).
    // Clamp tiap level 0..3; entri rusak (bukan array / bukan angka) dibuang.
    if (!s.skillLevels || typeof s.skillLevels !== 'object') s.skillLevels = {};
    else {
      let fixed = false;
      for (const k of Object.keys(s.skillLevels)){
        const arr = s.skillLevels[k];
        if (!Array.isArray(arr)){ delete s.skillLevels[k]; fixed = true; continue; }
        for (let i = 0; i < arr.length; i++){
          const v = Math.max(0, Math.min(MAX_SKILL_LVL, arr[i] | 0));
          if (v !== arr[i]){ arr[i] = v; fixed = true; }
        }
      }
      if (fixed){ try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch(e){} }
    }
    if (s.stats && s.stats.skillUpgrades == null) s.stats.skillUpgrades = 0;
    // Hollow Spire: save v3 yang dibuat sebelum field ini ada tetap harus
    // dapat spire (migrateSave hanya jalan bila version !== 3).
    if (!s.spire || typeof s.spire !== 'object') s.spire = { highest: 0, claimed: {} };
    if (s.spire.highest == null) s.spire.highest = 0;
    if (!s.spire.claimed || typeof s.spire.claimed !== 'object') s.spire.claimed = {};
    // Hard Mode: save v3 yang dibuat sebelum field ini ada tetap harus
    // dapat clearedHard/hardMode (migrateSave hanya jalan bila version !== 3).
    if (!s.clearedHard || typeof s.clearedHard !== 'object') s.clearedHard = {};
    if (typeof s.hardMode !== 'boolean') s.hardMode = false;
    if (s.stats && s.stats.hardWins == null) s.stats.hardWins = 0;
    if (s.stats && s.stats.hardFirstClears == null) s.stats.hardFirstClears = 0;
    // Hunt: save v3 yang dibuat sebelum field ini ada tetap harus dapat
    // hunt (migrateSave hanya jalan bila version !== 3).
    if (!s.hunt || typeof s.hunt !== 'object') s.hunt = { date: '', clears: {}, firstClears: {} };
    if (!s.hunt.clears || typeof s.hunt.clears !== 'object') s.hunt.clears = {};
    if (!s.hunt.firstClears || typeof s.hunt.firstClears !== 'object') s.hunt.firstClears = {};
    if (s.stats && s.stats.huntWins == null) s.stats.huntWins = 0;
    if (s.stats && s.stats.huntFirstClears == null) s.stats.huntFirstClears = 0;
    // Expedition: save v3 yang dibuat sebelum field ini ada tetap harus
    // dapat expeditions (migrateSave hanya jalan bila version !== 3).
    // Slot dipadatkan ke panjang max_slots; entri rusak dibuang.
    if (!s.expeditions || typeof s.expeditions !== 'object')
      s.expeditions = { slots: [null, null], done: 0, sent: 0 };
    if (!Array.isArray(s.expeditions.slots)) s.expeditions.slots = [null, null];
    s.expeditions.slots = s.expeditions.slots.filter(x => !x || (x.id && Array.isArray(x.heroes) && x.endsAt));
    while (s.expeditions.slots.length < expeditionMaxSlots()) s.expeditions.slots.push(null);
    s.expeditions.slots = s.expeditions.slots.slice(0, expeditionMaxSlots());
    if (s.expeditions.done == null) s.expeditions.done = 0;
    if (s.expeditions.sent == null) s.expeditions.sent = 0;
    if (s.stats && s.stats.expeditionsSent == null) s.stats.expeditionsSent = 0;
    if (s.stats && s.stats.expeditionsDone == null) s.stats.expeditionsDone = 0;
    // Talent Tree: save v3 yang dibuat sebelum field ini ada tetap harus
    // dapat talents (migrateSave hanya jalan bila version !== 3). Entri
    // rusak (id node tidak dikenal / duplikat) dibuang — tidak ada progres
    // lain yang disentuh.
    if (!s.talents || typeof s.talents !== 'object') s.talents = { bought: [] };
    if (!Array.isArray(s.talents.bought)) s.talents.bought = [];
    else {
      const known = new Set(talentNodes().map(n => n.id));
      const clean = [...new Set(s.talents.bought.filter(id => known.has(id)))];
      if (clean.length !== s.talents.bought.length) s.talents.bought = clean;
    }
    if (s.stats && s.stats.talentBuys == null) s.stats.talentBuys = 0;
    // Reforging: save v3 yang dibuat sebelum field ini ada tetap harus
    // dapat counter reforges. Substat gear lama divalidasi: inst.sub
    // harus {id pool yang dikenal, value angka dalam rentang rarity gear}
    // — entri rusak dibuang (gear-nya tetap ada, tanpa substat), gear
    // tanpa sub dibiarkan apa adanya (migrasi tanpa kehilangan progres).
    if (s.stats && s.stats.reforges == null) s.stats.reforges = 0;
    if (Array.isArray(s.gearInv)){
      let fixedGear = false;
      for (const inst of s.gearInv){
        if (!inst || !inst.sub) continue;
        const d = inst.id ? gearDef(inst.id) : null;
        const ok = d && reforgePoolEntry(inst.sub.id)
          && typeof inst.sub.value === 'number' && isFinite(inst.sub.value)
          && reforgeValueInRange(d.rarity, inst.sub.id, inst.sub.value);
        if (!ok){ delete inst.sub; fixedGear = true; }
      }
      if (fixedGear){ try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch(e){} }
    }
    // Labyrinth: save v3 yang dibuat sebelum field ini ada tetap harus
    // dapat labyrinth (migrateSave hanya jalan bila version !== 3).
    // Run aktif divalidasi: step 0..9, map 9 langkah x 3 node (tiap node
    // punya type yang dikenal), hp angka >= 0 — run yang rusak dibuang
    // (run = null, hadiah yang sudah masuk save tetap), bukan crash.
    // Riwayat dipotong ke 10 entri terakhir.
    if (!s.labyrinth || typeof s.labyrinth !== 'object')
      s.labyrinth = { date: '', runsToday: 0, run: null, history: [] };
    if (s.labyrinth.runsToday == null) s.labyrinth.runsToday = 0;
    if (!Array.isArray(s.labyrinth.history)) s.labyrinth.history = [];
    else s.labyrinth.history = s.labyrinth.history.slice(-10);
    if (s.labyrinth.run && !labRunValid(s.labyrinth.run)) s.labyrinth.run = null;
    if (s.stats && s.stats.labyrinthRuns == null) s.stats.labyrinthRuns = 0;
    if (s.stats && s.stats.labyrinthWins == null) s.stats.labyrinthWins = 0;
    if (s.stats && s.stats.labyrinthBossWins == null) s.stats.labyrinthBossWins = 0;
    // Upah Peristirahatan + Misi Mingguan (v4): save v3/v4 yang dibuat
    // sebelum field ini ada tetap harus mendapatkannya (migrateSave hanya
    // jalan bila version !== 5). lastSeenAt yang rusak/hilang = sekarang
    // (tanpa hadiah retroaktif); week yang rusak = '' (direset saat dibuka).
    if (!s.idle || typeof s.idle !== 'object') s.idle = { lastSeenAt: Date.now(), lastClaimAt: 0 };
    if (!s.idle.lastSeenAt || typeof s.idle.lastSeenAt !== 'number') s.idle.lastSeenAt = Date.now();
    if (s.idle.lastClaimAt == null) s.idle.lastClaimAt = 0;
    if (!s.weekly || typeof s.weekly !== 'object') s.weekly = { week: '', claimed: {} };
    if (typeof s.weekly.week !== 'string') s.weekly.week = '';
    if (!s.weekly.claimed || typeof s.weekly.claimed !== 'object') s.weekly.claimed = {};
    if (s.stats && s.stats.idleClaims == null) s.stats.idleClaims = 0;
    if (s.stats && s.stats.idleGoldEarned == null) s.stats.idleGoldEarned = 0;
    if (s.stats && s.stats.sweeps == null) s.stats.sweeps = 0;
    if (s.stats && s.stats.weeklyClaims == null) s.stats.weeklyClaims = 0;
    // Bestiari (v5): save v4/v5 yang dibuat sebelum field ini ada tetap
    // harus mendapatkannya (migrateSave hanya jalan bila version !== 6).
    // Entri rusak (bukan objek / weak bukan array / elemen tidak dikenal)
    // dibersihkan — progres lain tidak disentuh.
    if (!s.bestiary || typeof s.bestiary !== 'object') s.bestiary = {};
    else {
      const knownEls = new Set(['fire', 'wind', 'earth', 'water', 'light', 'shadow', 'void']);
      for (const k of Object.keys(s.bestiary)){
        const e = s.bestiary[k];
        if (!e || typeof e !== 'object' || !Array.isArray(e.weak)){ s.bestiary[k] = { seen: true, weak: [] }; continue; }
        e.weak = [...new Set(e.weak.filter(el => knownEls.has(el)))];
      }
    }
    if (s.stats && s.stats.retaks == null) s.stats.retaks = 0;
    if (s.stats && s.stats.reactions == null) s.stats.reactions = 0;
    if (s.stats && s.stats.estafets == null) s.stats.estafets = 0;
    // Ikatan (v6): save v5 yang dibuat sebelum field ini ada tetap harus
    // mendapatkannya (migrateSave hanya jalan bila version !== 6).
    // Poin rusak (bukan angka / negatif) dibersihkan ke 0; bondA yang
    // menunjuk pasangan tak dikenal dibuang; momen yang rusak = hari ini 0.
    if (!s.bondPoints || typeof s.bondPoints !== 'object') s.bondPoints = {};
    else for (const k of Object.keys(s.bondPoints)){
      const v = s.bondPoints[k];
      if (typeof v !== 'number' || !isFinite(v) || v < 0) s.bondPoints[k] = 0;
      else s.bondPoints[k] = Math.floor(v);
    }
    if (!s.bondA || typeof s.bondA !== 'object') s.bondA = {};
    else for (const k of Object.keys(s.bondA)){
      if (!affinityPairById(s.bondA[k])) delete s.bondA[k];
    }
    if (!s.bondMoments || typeof s.bondMoments !== 'object') s.bondMoments = { date: '', count: 0 };
    if (typeof s.bondMoments.date !== 'string') s.bondMoments.date = '';
    if (typeof s.bondMoments.count !== 'number' || s.bondMoments.count < 0) s.bondMoments.count = 0;
    if (s.stats && s.stats.bondRankUps == null) s.stats.bondRankUps = 0;
    if (s.stats && s.stats.bondMoments == null) s.stats.bondMoments = 0;
    if (s.stats && s.stats.bondPassives == null) s.stats.bondPassives = 0;
    // v5.3: save lama (mis. v4.7 Zulfan) yang kehilangan field sistem baru
    // diisi default newSave secara rekursif — progres lama utuh, layar
    // Quests/Arena/Guild/Bag tidak crash membaca field undefined.
    (function fillDefaults(dst, src){
      for (const k of Object.keys(src)){
        if (dst[k] === undefined) dst[k] = src[k];
        else if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k])
                 && dst[k] && typeof dst[k] === 'object' && !Array.isArray(dst[k]))
          fillDefaults(dst[k], src[k]);
      }
    })(s, newSave());
    // v5.5 fragmen/imprint: bersihkan nilai rusak, clamp imprint 0..5.
    if (!s.heroFragments || typeof s.heroFragments !== 'object') s.heroFragments = {};
    for (const k of Object.keys(s.heroFragments)){
      const v = s.heroFragments[k];
      s.heroFragments[k] = (typeof v === 'number' && isFinite(v) && v > 0) ? Math.floor(v) : 0;
    }
    if (!s.imprint || typeof s.imprint !== 'object') s.imprint = {};
    for (const k of Object.keys(s.imprint)){
      const v = s.imprint[k];
      s.imprint[k] = (typeof v === 'number' && isFinite(v)) ? Math.max(0, Math.min(5, Math.floor(v))) : 0;
    }
    if (s.stats && s.stats.duplicateFragments == null) s.stats.duplicateFragments = 0;
    if (s.stats && s.stats.fragmentExchanges == null) s.stats.fragmentExchanges = 0;
    // D6: bersihkan duplikat relik dari save lama (sekali jalan per load).
    if (dedupeRelicEquipped(s)){ try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch(e){} }
    return s;
  } catch(e){ return null; }
}
function persist(){
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(HC.save)); } catch(e){}
}
/* Formasi (v3.9): grid 2x2 — slot 0/1 = barisan DEPAN (atas/bawah,
   dekat musuh), slot 2/3 = BELAKANG. save.formation = [heroId|null x4].
   Depan: DEF +10% dan musuh menarget lebih sering (bobot 3:1).
   Belakang: ATK +10%. Musuh punya formasi sendiri (enemyFormation). */
const FORMATION_FRONT = [0, 1];
function formationRow(slot){ return FORMATION_FRONT.includes(slot) ? 'front' : 'back'; }
function normalizeFormation(s){
  if (!s) return [null, null, null, null];
  const party = (s.party || []).filter(id => s.owned && s.owned[id]);
  let f = Array.isArray(s.formation) ? s.formation.slice(0, 4) : [];
  while (f.length < 4) f.push(null);
  const seen = new Set();
  f = f.map(id => (id && party.includes(id) && !seen.has(id)) ? (seen.add(id), id) : null);
  for (const id of party){
    if (seen.has(id)) continue;
    const empty = f.indexOf(null);
    if (empty < 0) break;
    f[empty] = id; seen.add(id);
  }
  s.formation = f;
  return f;
}
function formationSlots(){ return normalizeFormation(HC.save); }
function heroSlot(id){ return formationSlots().indexOf(id); }
/* Formasi musuh: boss/miniboss di depan tengah (slot 0), sisanya mengisi
   depan-bawah lalu belakang. 1 musuh = depan; 2 = dua depan;
   3 = 2 depan + 1 belakang; 4+ = penuh, ekstra di belakang. */
function enemyFormation(enemies){
  const order = [0, 1, 2, 3];
  const idx = enemies.map((e, i) => i).sort((a, b) =>
    ((enemies[b].boss || enemies[b].miniboss) ? 1 : 0) - ((enemies[a].boss || enemies[a].miniboss) ? 1 : 0) || a - b);
  const slots = new Array(enemies.length).fill(3);
  idx.forEach((ei, k) => { slots[ei] = order[Math.min(k, 3)]; });
  return slots;
}
function ensureSave(){
  if (!HC.save) HC.save = loadSave() || newSave();
  HC.lang = HC.save.lang || HC.lang;
  HC.muted = !!HC.save.muted;
  // Energy: hitung regen (termasuk offline) setiap kali save dipastikan ada.
  applyEnergyRegen();
  return HC.save;
}

/* ------------------- CP (Combat Power) + Energy ------------------- */
/* Rumus CP v5.6 (lihat data/tuning.json combat_power):
   CP_hero = round((HP*1 + ATK*6 + DEF*6 + SPD*4 + MP*1) * utility_class),
   CP_party = jumlah CP keempat hero party. Stat EFEKTIF heroStats() sudah
   termasuk level (growth), gear/set/relic/bond/star/imprint/exclusive/
   spirit/family — level TIDAK ditambah lagi (dulu +20*Lv dobel, membuat
   N Lv9 CP830 > UR Lv1 CP529). Utility class menilai heal/buff/debuff/tank:
   Healer/Support/Debuffer x1.10, Guardian/Cleric x1.06. Budget innata Lv1
   UR600 SSR465 SR365 R285 N220, growth CP/level UR52 SSR42 SR33 R26 N20,
   sehingga pada level/star sama urutan selalu UR>SSR>SR>R>N. */
function heroCP(heroId){
  const st = heroStats(heroId);
  const cfg = (HC.tuning && HC.tuning.combat_power) || {};
  const w = cfg.weights || { hp: 1, atk: 6, def: 6, spd: 4, mp: 1 };
  const util = (cfg.utility_by_class || {})[(heroDef(heroId) || {}).class] || 1;
  return Math.round((st.hp * w.hp + st.atk * w.atk + st.def * w.def + st.spd * w.spd + st.mp * w.mp) * util);
}
function partyCP(){
  if (!HC.save) return 0;
  return HC.save.party.filter(id => HC.save.owned[id]).reduce((a, id) => a + heroCP(id), 0);
}
function partyAvgLevel(){
  if (!HC.save) return 1;
  const p = HC.save.party.filter(id => HC.save.owned[id]);
  if (!p.length) return 1;
  return p.reduce((a, id) => a + (HC.save.owned[id].lvl || 1), 0) / p.length;
}
/* Target stage: boss/miniboss → {kind:'min', cp: min_cp} (label WAJIB
   "Minimal CP"); stage biasa → {kind:'rec', level: rec_level, cp: rec_cp}. */
function stageTarget(st){
  if (!st) return null;
  if (st.boss || st.miniboss) return { kind: 'min', level: st.rec_level || null, cp: st.min_cp || 0 };
  return { kind: 'rec', level: st.rec_level || 1, cp: st.rec_cp || 0 };
}
function stageTargetLabel(st){
  const t = stageTarget(st); const mine = partyCP();
  if (!t) return '';
  if (t.kind === 'min') return HC.lang === 'id'
    ? 'Minimal CP: ' + fmt(t.cp) + ' · CP kamu: ' + fmt(mine)
    : 'Min CP: ' + fmt(t.cp) + ' · Your CP: ' + fmt(mine);
  return HC.lang === 'id'
    ? 'Disarankan: Lv ' + t.level + ' · CP ' + fmt(t.cp) + ' · CP kamu: ' + fmt(mine)
    : 'Recommended: Lv ' + t.level + ' · CP ' + fmt(t.cp) + ' · Your CP: ' + fmt(mine);
}
/* Di bawah target? Boss/miniboss: hanya CP yang dinilai. Stage biasa: CP
   ATAU rata-rata level party di bawah rekomendasi. */
function stageBelowTarget(st){
  const t = stageTarget(st); if (!t) return false;
  const mine = partyCP();
  if (t.kind === 'min') return mine < t.cp;
  return mine < t.cp || partyAvgLevel() < t.level;
}
/* ------------------------------ Energy ------------------------------ */
/* Angka final di data/tuning.json energy (cap 100, biasa 5, boss/miniboss 10,
   regen 1 per 5 menit, refill 30 gems = penuh). Fallback di sini hanya bila
   tuning.json gagal dimuat — nilainya sama dengan JSON. */
function energyCfg(){
  const e = (HC.tuning && HC.tuning.energy) || {};
  return { max: e.max || 100, normal_cost: e.normal_cost != null ? e.normal_cost : 5,
    boss_cost: e.boss_cost != null ? e.boss_cost : 10,
    regen_minutes: e.regen_minutes != null ? e.regen_minutes : 5,
    refill_gems: e.refill_gems != null ? e.refill_gems : 30 };
}
function stageEnergyCost(st){
  const cfg = energyCfg();
  // Hard Mode: biaya masuk lebih besar (biasa 8, boss/miniboss 15 — lihat
  // data/hardmode.json energy). Stage sintetis Spire tidak punya flag hard.
  if (st && st.hard){
    const h = hardEnergyCfg();
    return (st.boss || st.miniboss) ? h.boss_cost : h.normal_cost;
  }
  return (st.boss || st.miniboss) ? cfg.boss_cost : cfg.normal_cost;
}
/* Regen termasuk OFFLINE: selisih waktu sejak energyUpdatedAt dikonversi jadi
   +1 energy per 5 menit (cap 100); sisa waktu disimpan lewat timestamp
   (energyUpdatedAt maju sejumlah interval yang terpakai, bukan ke now).
   Jam perangkat yang dimundurkan tidak memberi energy gratis (elapsed < 0 → 0).
   Bila energy sudah penuh, timestamp di-reset ke now supaya tidak menumpuk. */
function applyEnergyRegen(nowMs){
  if (!HC.save) return;
  const cfg = energyCfg();
  if (HC.save.energy == null) HC.save.energy = cfg.max;
  const now = nowMs || Date.now();
  if (!HC.save.energyUpdatedAt) HC.save.energyUpdatedAt = now;
  if (HC.save.energy >= cfg.max){ HC.save.energyUpdatedAt = now; return; }
  const interval = cfg.regen_minutes * 60000;
  let elapsed = now - HC.save.energyUpdatedAt;
  if (elapsed < 0) elapsed = 0;
  if (elapsed < interval) return;
  const gained = Math.floor(elapsed / interval);
  HC.save.energy = Math.min(cfg.max, HC.save.energy + gained);
  HC.save.energyUpdatedAt = HC.save.energy >= cfg.max ? now : HC.save.energyUpdatedAt + gained * interval;
  persist();
}
function energyMsToNext(){
  if (!HC.save) return 0;
  const cfg = energyCfg();
  if (HC.save.energy >= cfg.max) return 0;
  const interval = cfg.regen_minutes * 60000;
  const elapsed = Math.max(0, Date.now() - (HC.save.energyUpdatedAt || Date.now()));
  return interval - (elapsed % interval);
}
function fmtCountdown(ms){
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60), ss = s % 60;
  return (m < 10 ? '0' + m : '' + m) + ':' + (ss < 10 ? '0' + ss : '' + ss);
}
/* v6.6 satu bahasa visual semua bar: ujung mengalir meruncing menyatu,
   gradasi + gloss halus, tanpa kotak tempelan, tanpa bulet kuning. */
function uiSoftBar(g, x, y, w, h, frac, top, bot, alpha){
  const a = alpha == null ? 1 : alpha;
  g.fillStyle(0x0a0d18, 0.72 * a);
  g.fillEllipse(x + h * 0.4, y + h / 2, h * 1.5, h + 4);
  g.fillEllipse(x + w - h * 0.4, y + h / 2, h * 1.5, h + 4);
  g.fillRoundedRect(x, y - 2, w, h + 4, (h + 4) / 2);
  g.fillStyle(0x1d1838, 0.92 * a);
  g.fillRoundedRect(x + 1, y, w - 2, h, h / 2);
  g.lineStyle(1, 0xc9a24d, 0.55 * a); g.strokeRoundedRect(x + 0.5, y - 1.5, w - 1, h + 3, (h + 3) / 2);
  const fw = Math.max(0, Math.min(1, frac)) * (w - 4);
  if (fw > 2){
    g.fillGradientStyle(top, top, bot, bot, a);
    g.fillRoundedRect(x + 2, y + 1, Math.max(h - 2, fw), h - 2, (h - 2) / 2);
    g.fillStyle(0xffffff, 0.16 * a);
    g.fillRoundedRect(x + 3, y + 1.5, Math.max(2, fw - 3), Math.max(2, h * 0.3), 2);
    g.fillStyle(0xffffff, 0.35 * a);
    g.fillEllipse(x + 2 + fw - 1, y + h / 2, 4, h - 4);
  }
}
function energyLabel(){
  const cfg = energyCfg();
  const cur = HC.save ? HC.save.energy : cfg.max;
  if (cur >= cfg.max) return cur + '/' + cfg.max + ' · ' + T('energyFull');
  return cur + '/' + cfg.max + ' · +1 ' + fmtCountdown(energyMsToNext());
}
/* Bar energy + label + countdown. Argumen posisional: (scene, x, y, w,
   align 'center'|'left', onRefillDone). Ketuk bar → dialog isi ulang
   (bila belum penuh). refresh() menghitung regen dulu, lalu menggambar ulang. */
function energyBarUI(s, x, y, w, align, onRefillDone){
  align = align || 'center';
  const barX = align === 'left' ? x : x - w / 2;
  const barY = y + 16, barH = 10;
  const txt = align === 'left'
    ? uiText(s, x, y, '', 13, COLORS.text).setOrigin(0, 0.5)
    : uiText(s, x, y, '', 13, COLORS.text, { origin: 0.5 });
  const gfx = s.add.graphics();
  // v6.6 kuda mahkota duri di sebelah bar energy (ala kuda stamina E7)
  let horse = null;
  if (s.textures.exists('icon2-energy')){
    horse = s.add.image(barX - 20, y + 12, 'icon2-energy').setOrigin(0.5, 0.5);
    horse.setScale(46 / horse.height);
  }
  const draw = () => {
    const cfg = energyCfg();
    const frac = Math.max(0, Math.min(1, (HC.save ? HC.save.energy : cfg.max) / cfg.max));
    gfx.clear();
    uiSoftBar(gfx, barX, barY, w, barH, frac, 0x9fc4a8, 0x5a8a6a);
  };
  const refresh = () => { applyEnergyRegen(); txt.setText(energyLabel()); draw(); };
  refresh();
  // zona ketuk: bar + label → dialog refill (bukan tombol masuk stage).
  const zone = s.add.zone(barX, y - 9, w, 44).setOrigin(0, 0).setInteractive();
  zone.input.cursor = 'pointer';
  zone.on('pointerdown', () => {
    applyEnergyRegen();
    if (HC.save.energy >= energyCfg().max){ uiToast(s, T('refillFull')); return; }
    showRefillDialog(s, onRefillDone);
  });
  return { txt, gfx, draw, refresh, zone, horse };
}
/* Dialog konfirmasi isi ulang: 30 Dawn Gems = energy penuh. Gems HANYA
   dipotong bila pemain menekan Ya (dan gems cukup). */
function showRefillDialog(s, onDone){
  applyEnergyRegen();
  const cfg = energyCfg();
  if (HC.save.energy >= cfg.max){ uiToast(s, T('refillFull')); return; }
  const msg = HC.lang === 'id'
    ? 'Energy ' + HC.save.energy + '/' + cfg.max + ' — isi penuh dengan ' + cfg.refill_gems + ' Dawn Gems? (Gems kamu: ' + HC.save.gems + ')'
    : 'Energy ' + HC.save.energy + '/' + cfg.max + ' — refill to full for ' + cfg.refill_gems + ' Dawn Gems? (Your gems: ' + HC.save.gems + ')';
  uiConfirm(s, msg, () => {
    if (HC.save.gems < cfg.refill_gems){ uiToast(s, T('notEnoughGems')); return; }
    HC.save.gems -= cfg.refill_gems;
    HC.save.energy = cfg.max;
    HC.save.energyUpdatedAt = Date.now();
    persist();
    if (onDone) onDone();
  }, null);
}
/* Satu-satunya jalur masuk battle. Potong energy SAAT battle dimulai (bukan
   saat menang/kalah). opts.free=true HANYA untuk Retry dari layar defeat —
   percobaan itu sudah dibayar saat masuk pertama, jangan potong dua kali.
   opts.hard=true masuk versi Hard stage itu (harus sudah selesai di Normal —
   bila belum, toast syarat + tolak, tanpa potong energy).
   Bila energy kurang → dialog refill (setelah isi, otomatis masuk stage). */
function tryEnterStage(s, stageId, opts){
  opts = opts || {};
  const st = stageDef(stageId);
  if (!st) return false;
  // Hard Mode: kunci — stage Hard hanya terbuka bila stage itu sudah
  // selesai di Normal. Syarat buka chapter TIDAK berubah.
  if (opts.hard && !hardUnlocked(stageId)){ uiToast(s, T('hardLocked')); return false; }
  const enterDef = opts.hard ? hardStageDef(st) : st;
  applyEnergyRegen();
  if (!opts.free){
    const cost = stageEnergyCost(enterDef);
    if (HC.save.energy < cost){
      showRefillDialog(s, () => tryEnterStage(s, stageId, opts));
      return false;
    }
    HC.save.energy -= cost;
    persist();
  }
  // v3.8: cerita (Prolog) baru mulai saat pemain KLIK stage pertama —
  // masuk lobby akademi tidak lagi memutar cerita otomatis.
  ensureSave();
  if (!HC.save.prologueSeen){
    s.scene.start('Prologue', { nextStage: stageId, hard: !!opts.hard });
    return true;
  }
  // v5.7 dialogue cerita: intro chapter di stage prolog, dialogue pendek
  // sebelum mini-boss/boss, dialogue personal hero chapter. Skip tersedia.
  if (st.pre_dialogue && st.pre_dialogue.length && !opts.skipStory){
    s.scene.start('Prologue', { nextStage: stageId, hard: !!opts.hard,
      storyOnly: true, lines: st.pre_dialogue,
      title: '♛ ' + (st.story_title || ('Stage ' + stageId)),
      bg: stageBgKey(st) || 'bg/lobby' });
    return true;
  }
  s.scene.start('Battle', { stageId, hard: !!opts.hard });
  return true;
}

/* --------------------------- Crafting (Steel Workshop) ------------------ */
/* Data di data/crafting.json (5 material, 12 resep, tabel drop per tier).
   Material adalah TAMBAHAN di atas gear drop yang sudah ada — victory()
   memberi material + gear drop seperti biasa; ekonomi lama tidak disentuh.
   Fallback: bila crafting.json gagal dimuat, semua helper mengembalikan
   kosong/tidak bisa (game tetap jalan, layar Craft menampilkan pesan). */
function craftMaterials(){ return (HC.crafting && HC.crafting.materials) || []; }
function craftRecipes(){ return (HC.crafting && HC.crafting.recipes) || []; }
function materialDef(id){ return craftMaterials().find(m => m.id === id); }
function materialName(m){ return HC.lang === 'id' ? (m.name_id || m.name_en) : m.name_en; }
function materialCount(id){
  if (!HC.save) return 0;
  return (HC.save.materials && HC.save.materials[id]) || 0;
}
/* Material chapter dari id stage: '2-*' → ember-coal, '3-*' → frost-crystal,
   'F-*' → void-shard, sisanya (P, 1-*) → thornwood. */
function chapterMaterialForStage(stageId){
  if (!stageId) return 'thornwood';
  if (stageId.indexOf('2-') === 0) return 'ember-coal';
  if (stageId.indexOf('3-') === 0) return 'frost-crystal';
  if (stageId.indexOf('F-') === 0) return 'void-shard';
  return 'thornwood';
}
/* Drop material per kemenangan stage (deterministik, tanpa RNG):
   tabel drop_table.by_tier di crafting.json — {chapter: n, 'dawn-ore': n}.
   Boss/miniboss memberi lebih. Mengembalikan [{id, qty}] (qty > 0 saja). */
function craftDropForStage(st){
  if (!st || !HC.crafting) return [];
  const table = (HC.crafting.drop_table && HC.crafting.drop_table.by_tier) || {};
  const row = table[st.drop_tier] || table.early || {};
  const out = [];
  // Spire: stage sintetis membawa field material sendiri (band lantai),
  // bukan dari prefix id stage.
  const chap = st.material || chapterMaterialForStage(st.id);
  // Hard Mode: material first-clear x2 (lihat hardmode.json rewards).
  // Ulangi Hard memanggil dengan salinan {hard:false} dari victory() —
  // material ulangi kembali ke jumlah Normal.
  const mul = st.hard ? hardMaterialMul() : 1;
  if (row.chapter) out.push({ id: chap, qty: row.chapter * mul });
  if (row['dawn-ore']) out.push({ id: 'dawn-ore', qty: row['dawn-ore'] * mul });
  return out;
}
function craftRecipe(id){ return craftRecipes().find(r => r.id === id); }
/* Daftar kekurangan resep: [{id, need, have}] + kekurangan gold (atau null).
   Kosong = bisa ditempa. */
function craftMissing(recipe){
  const miss = [];
  if (!recipe) return [{ id: '?', need: 1, have: 0 }];
  for (const [mid, need] of Object.entries(recipe.cost || {})){
    const have = materialCount(mid);
    if (have < need) miss.push({ id: mid, need, have });
  }
  if (HC.save && HC.save.gold < (recipe.gold || 0))
    miss.push({ id: 'gold', need: recipe.gold || 0, have: HC.save.gold });
  return miss;
}
function craftCanAfford(recipe){ return craftMissing(recipe).length === 0; }
/* Tempa 1 gear. Validasi dulu, potong sesudahnya — bila bahan/gold kurang,
   TIDAK ADA yang berkurang (return {ok:false, missing}). Berhasil: gear
   masuk gearInv (lvl 0, seperti drop/shop), material + gold berkurang,
   stats.crafts +1, persist. */
function doCraft(recipeId){
  const recipe = craftRecipe(recipeId);
  if (!recipe) return { ok: false, missing: [{ id: '?', need: 1, have: 0 }] };
  const missing = craftMissing(recipe);
  if (missing.length) return { ok: false, missing };
  for (const [mid, need] of Object.entries(recipe.cost || {}))
    HC.save.materials[mid] = materialCount(mid) - need;
  HC.save.gold -= (recipe.gold || 0);
  HC.save.stats.goldSpent += (recipe.gold || 0);
  HC.save.gearInv.push({ uid: HC.save.gearUidSeq++, id: recipe.gear_id, lvl: 0 });
  HC.save.stats.crafts = (HC.save.stats.crafts || 0) + 1;
  persist();
  return { ok: true, gear: gearDef(recipe.gear_id) };
}

/* --------------------------- Hollow Spire (endless tower) ------------------ */
/* Data di data/spire.json (lantai 1, 2, 3, ... tanpa batas atas; musuh memakai
   ulang id musuh tuning.json/chapters.json — tidak ada musuh/art baru).
   Fallback di sini sama dengan JSON, supaya game tetap jalan bila spire.json
   gagal dimuat (layar Spire menampilkan pesan, tapi helper tetap bekerja).
   Rumus scale: HP = base * 1.015^(f-1), ATK = base * 1.018^(f-1),
   DEF = base * 1.01^(f-1); SPD tidak di-scale. Lantai boss (kelipatan 10)
   mendapat bonus tambahan HP/ATK x1.15; lantai miniboss (kelipatan 5, bukan
   10) tidak. Komposisi deterministik (bukan RNG) — lihat spire.json. */
function spireBands(){
  return (HC.spire && HC.spire.bands) || [
    { from: 1, to: 9, pool: ['dunewolf', 'cinderspawn', 'ember', 'hound'], material: 'ember-coal', drop_tier: 'early' },
    { from: 10, to: 14, pool: ['frostwisp', 'glacierbone', 'cinderspawn', 'dunewolf'], material: 'frost-crystal', drop_tier: 'mid' },
    { from: 15, to: 19, pool: ['frostwisp', 'glacierbone', 'hollowwisp'], material: 'frost-crystal', drop_tier: 'mid' },
    { from: 20, to: 29, pool: ['hollowwisp', 'hollowshade', 'glacierbone'], material: 'void-shard', drop_tier: 'mid' },
    { from: 30, to: null, pool: ['hollowshade', 'hollowwisp', 'frostwisp', 'glacierbone'], material: 'void-shard', drop_tier: 'mid' },
  ];
}
function spireBossRot(){
  return (HC.spire && HC.spire.boss_rotation) || [
    { from: 1, to: 19, id: 'cinderking' },
    { from: 20, to: 29, id: 'frostqueen' },
    { from: 30, to: null, id: 'hollowking' },
  ];
}
function spireMinibossRot(){
  return (HC.spire && HC.spire.miniboss_rotation) || [
    { from: 1, to: 14, id: 'sandscout' },
    { from: 15, to: null, id: 'hollowknight' },
  ];
}
function spireBandFor(f){
  const bands = spireBands();
  for (const b of bands) if (f >= b.from && (b.to == null || f <= b.to)) return b;
  return bands[bands.length - 1];
}
function spireRotFor(rot, f){
  for (const r of rot) if (f >= r.from && (r.to == null || f <= r.to)) return r.id;
  return rot[rot.length - 1].id;
}
function spireIsBossFloor(f){ return f > 0 && f % 10 === 0; }
function spireIsMinibossFloor(f){ return f > 0 && f % 5 === 0 && f % 10 !== 0; }
function spireScale(f){
  const sc = (HC.spire && HC.spire.scaling) || {};
  const hp = sc.hp_per_floor != null ? sc.hp_per_floor : 0.015;
  const atk = sc.atk_per_floor != null ? sc.atk_per_floor : 0.018;
  const def = sc.def_per_floor != null ? sc.def_per_floor : 0.01;
  return { hp: Math.pow(1 + hp, f - 1), atk: Math.pow(1 + atk, f - 1), def: Math.pow(1 + def, f - 1) };
}
function spireBossBonus(){
  const b = (HC.spire && HC.spire.boss_bonus) || {};
  return { hp: b.hp != null ? b.hp : 1.15, atk: b.atk != null ? b.atk : 1.15 };
}
/* Komposisi lantai f (deterministik): [{id, hp, atk, def, spd, boss, miniboss}].
   Lantai biasa = 3 musuh band (jumlah TETAP — lihat catatan spire.json);
   miniboss = miniboss + 2 pengiring band; boss = boss sendirian. */
function spireEnemiesFor(f){
  const sc = spireScale(f);
  const band = spireBandFor(f);
  const pool = (band.pool && band.pool.length) ? band.pool : ['dunewolf'];
  const scaleOne = (eid, isBoss) => {
    const e = enemyDef(eid);
    if (!e) return null;
    const bb = isBoss ? spireBossBonus() : { hp: 1, atk: 1 };
    return { id: eid, hp: Math.max(1, Math.round(e.hp * sc.hp * bb.hp)),
      atk: Math.max(1, Math.round(e.atk * sc.atk * bb.atk)),
      def: Math.max(0, Math.round(e.def * sc.def)),
      spd: e.spd, boss: !!e.boss, miniboss: !!e.miniboss };
  };
  if (spireIsBossFloor(f)){
    const b = scaleOne(spireRotFor(spireBossRot(), f), true);
    return b ? [b] : [];
  }
  if (spireIsMinibossFloor(f)){
    const out = [];
    const m = scaleOne(spireRotFor(spireMinibossRot(), f), false);
    if (m) out.push(m);
    const a1 = scaleOne(pool[(f * 5 + 3) % pool.length], false);
    const a2 = scaleOne(pool[(f * 5 + 6) % pool.length], false);
    if (a1) out.push(a1);
    if (a2) out.push(a2);
    return out;
  }
  const out = [];
  for (let i = 0; i < 3; i++){
    const e = scaleOne(pool[(f * 5 + i * 3) % pool.length], false);
    if (e) out.push(e);
  }
  return out;
}
function spireRewardsCfg(){
  const r = (HC.spire && HC.spire.rewards) || {};
  return { goldBase: r.gold_base != null ? r.gold_base : 30,
    goldPer: r.gold_per_floor != null ? r.gold_per_floor : 12,
    goldCap: r.gold_cap != null ? r.gold_cap : 300,
    gemsNormal: r.gems_normal != null ? r.gems_normal : 2,
    gemsMiniboss: r.gems_miniboss != null ? r.gems_miniboss : 5,
    gemsBoss: r.gems_boss != null ? r.gems_boss : 10,
    xpBase: r.xp_base != null ? r.xp_base : 60,
    xpPer: r.xp_per_floor != null ? r.xp_per_floor : 25,
    xpCap: r.xp_cap != null ? r.xp_cap : 600,
    repeatFrac: r.repeat_gold_frac != null ? r.repeat_gold_frac : 0.2,
    repeatMin: r.repeat_gold_min != null ? r.repeat_gold_min : 5 };
}
/* Hadiah lantai f — {gold, gems, xp, first}; first = hadiah pertama belum
   diklaim. Ulangi: gold 20% (min 5), gems 0, XP penuh, material penuh. */
function spireRewardFor(f){
  const rc = spireRewardsCfg();
  const first = !spireClaimed(f);
  const goldFirst = Math.min(rc.goldCap, rc.goldBase + rc.goldPer * (f - 1));
  const gems = spireIsBossFloor(f) ? rc.gemsBoss : spireIsMinibossFloor(f) ? rc.gemsMiniboss : rc.gemsNormal;
  return { gold: first ? goldFirst : Math.max(rc.repeatMin, Math.round(goldFirst * rc.repeatFrac)),
    gems: first ? gems : 0,
    xp: Math.min(rc.xpCap, rc.xpBase + rc.xpPer * (f - 1)),
    first };
}
/* Target rekomendasi lantai f — {cp, level}. Boss/miniboss memakai label
   "Minimal CP" (min_cp = cp); lantai biasa "Disarankan: Lv X · CP Y". */
function spireRecTarget(f){
  const r = (HC.spire && HC.spire.recommended) || {};
  const cpBase = r.cp_base != null ? r.cp_base : 2900;
  const cpPer = r.cp_per_floor != null ? r.cp_per_floor : 160;
  const lvBase = r.level_base != null ? r.level_base : 5;
  return { cp: cpBase + cpPer * (f - 1),
    level: Math.min(10, lvBase + Math.floor((f - 1) / 2)) };
}
function spireHighest(){ return (HC.save && HC.save.spire) ? (HC.save.spire.highest || 0) : 0; }
function spireClaimed(f){ return !!(HC.save && HC.save.spire && HC.save.spire.claimed && HC.save.spire.claimed[f]); }
function spireUnlocked(f){ return f >= 1 && f <= spireHighest() + 1; }
/* Stage sintetis lantai f — kompatibel dengan BattleScene (bentuk stageDef):
   id 'S'+f; spireScaled = stat ter-scale per indeks musuh (dipakai buildUnits);
   drop_tier + material (untuk craftDropForStage); rec_level/rec_cp/min_cp
   (untuk stageTarget/stageEnergyCost); xp/gold/gems dari spireRewardFor
   (dibekukan saat masuk — klaim hanya berubah saat menang). */
function spireStageDef(f){
  f = Math.max(1, f | 0);
  const list = spireEnemiesFor(f);
  const rw = spireRewardFor(f);
  const rec = spireRecTarget(f);
  const band = spireBandFor(f);
  const isBoss = spireIsBossFloor(f), isMb = spireIsMinibossFloor(f);
  return { id: 'S' + f, spireFloor: f,
    enemies: list.map(e => e.id),
    spireScaled: list,
    xp_reward: rw.xp, gold_reward: rw.gold, gems_reward: rw.gems,
    drop_tier: isBoss ? 'boss' : isMb ? 'midboss' : (band.drop_tier || 'early'),
    material: band.material || 'ember-coal',
    background: 'thornking',
    boss: isBoss, miniboss: isMb,
    rec_level: rec.level, rec_cp: rec.cp, min_cp: rec.cp,
    spireFirst: rw.first };
}
/* Jalur masuk battle Spire (cermin tryEnterStage): potong energy saat battle
   dimulai; retry dari layar defeat gratis (free:true). Lantai terkunci
   (f > highest+1) ditolak dengan toast — tidak ada jalan pintas masuk. */
function tryEnterSpire(s, floor, opts){
  opts = opts || {};
  floor = Math.max(1, floor | 0);
  if (!spireUnlocked(floor)){ uiToast(s, T('spireLocked')); return false; }
  const st = spireStageDef(floor);
  applyEnergyRegen();
  if (!opts.free){
    const cost = stageEnergyCost(st);
    if (HC.save.energy < cost){
      showRefillDialog(s, () => tryEnterSpire(s, floor, opts));
      return false;
    }
    HC.save.energy -= cost;
    persist();
  }
  s.scene.start('Battle', { spireFloor: floor });
  return true;
}

/* --------------------------- Hard Mode ----------------------------------- */
/* Data di data/hardmode.json (pengali stat, hadiah, biaya energy, target CP).
   Definisi (lihat CONTENT-NOTES.md §13): Hard Mode = mode kesulitan kedua
   untuk 51 stage yang sudah ada — toggle Normal/Hard di layar Chapter; stage
   Hard memakai musuh yang sama dengan stat di-scale naik + hadiah lebih besar;
   progres Normal dan Hard dicatat terpisah; membuka Hard sebuah stage
   mensyaratkan stage itu sudah selesai di Normal; syarat buka chapter tidak
   berubah. Fallback di sini sama dengan JSON, supaya game tetap jalan bila
   hardmode.json gagal dimuat. */
function hardCfg(){
  return (HC.hardmode && HC.hardmode.scaling) || {};
}
function hardScaleNormal(){
  const n = (hardCfg().normal) || {};
  return { hp: n.hp != null ? n.hp : 1.7, atk: n.atk != null ? n.atk : 1.35,
    def: n.def != null ? n.def : 1.25, spd: n.spd != null ? n.spd : 1 };
}
function hardBossBonus(){
  const b = (hardCfg().boss_bonus) || {};
  return { hp: b.hp != null ? b.hp : 1.0, atk: b.atk != null ? b.atk : 0.95 };
}
function hardMinibossBonus(){
  const b = (hardCfg().miniboss_bonus) || {};
  return { hp: b.hp != null ? b.hp : 1.1, atk: b.atk != null ? b.atk : 1.0 };
}
function hardRewardsCfg(){
  const r = (HC.hardmode && HC.hardmode.rewards) || {};
  return { goldMul: r.gold_mul != null ? r.gold_mul : 2,
    xpMul: r.xp_mul != null ? r.xp_mul : 2,
    gemsMul: r.gems_mul != null ? r.gems_mul : 2,
    materialMul: r.material_mul != null ? r.material_mul : 2,
    repeatFrac: r.repeat_gold_frac != null ? r.repeat_gold_frac : 0.2,
    repeatMin: r.repeat_gold_min != null ? r.repeat_gold_min : 5 };
}
function hardMaterialMul(){ return hardRewardsCfg().materialMul; }
function hardEnergyCfg(){
  const e = (HC.hardmode && HC.hardmode.energy) || {};
  return { normal_cost: e.normal_cost != null ? e.normal_cost : 8,
    boss_cost: e.boss_cost != null ? e.boss_cost : 15 };
}
/* Target rekomendasi Hard: stage biasa rec_cp x1,3 + rec_level +2 (cap 10);
   boss/miniboss min_cp x1,15 + rec_level +2 (label WAJIB "Minimal CP"). */
function hardRecTarget(st){
  const r = (HC.hardmode && HC.hardmode.recommended) || {};
  const cpMul = r.cp_mul != null ? r.cp_mul : 1.3;
  const minMul = r.min_cp_mul != null ? r.min_cp_mul : 1.15;
  const lvBonus = r.level_bonus != null ? r.level_bonus : 2;
  const level = Math.min(10, (st.rec_level || 1) + lvBonus);
  if (st.boss || st.miniboss) return { kind: 'min', level, cp: Math.round((st.min_cp || 0) * minMul) };
  return { kind: 'rec', level, cp: Math.round((st.rec_cp || 0) * cpMul) };
}
/* Kunci Hard: stage itu sudah selesai di Normal. */
function hardUnlocked(stageId){ return !!(HC.save && HC.save.cleared && HC.save.cleared[stageId]); }
function hardCleared(stageId){ return !!(HC.save && HC.save.clearedHard && HC.save.clearedHard[stageId]); }
function hardModeOn(){ return !!(HC.save && HC.save.hardMode); }
/* Musuh Hard stage `st` (deterministik — pengali tetap, bukan RNG):
   [{id, hp, atk, def, spd, boss, miniboss}]. Pola sama seperti Spire
   (spireEnemiesFor): musuh sama, stat di-scale dari angka dasar JSON. */
function hardEnemiesFor(st){
  const n = hardScaleNormal();
  return (st.enemies || []).map(eid => {
    const e = enemyDef(eid);
    if (!e) return null;
    const bb = e.boss ? hardBossBonus() : e.miniboss ? hardMinibossBonus() : { hp: 1, atk: 1 };
    return { id: eid, hp: Math.max(1, Math.round(e.hp * n.hp * bb.hp)),
      atk: Math.max(1, Math.round(e.atk * n.atk * bb.atk)),
      def: Math.max(0, Math.round(e.def * n.def)),
      spd: Math.round(e.spd * n.spd),
      boss: !!e.boss, miniboss: !!e.miniboss };
  }).filter(Boolean);
}
/* Stage sintetis Hard — kompatibel dengan BattleScene (bentuk stageDef +
   hardScaled sejajar dengan enemies, dipakai buildUnits seperti spireScaled):
   id SAMA dengan Normal (progres dicatat terpisah lewat clearedHard, bukan
   lewat id baru); hadiah first-clear sudah dikali (gold/XP/gems x2);
   rec_level/rec_cp/min_cp sudah versi Hard (untuk stageTarget/label);
   background + drop_tier sama dengan Normal (gear drop tidak berubah). */
function hardStageDef(st){
  const rw = hardRewardsCfg();
  const tgt = hardRecTarget(st);
  const list = hardEnemiesFor(st);
  const def = Object.assign({}, st, {
    hard: true,
    hardScaled: list,
    xp_reward: Math.round(st.xp_reward * rw.xpMul),
    gold_reward: Math.round(st.gold_reward * rw.goldMul),
    gems_reward: Math.round(st.gems_reward * rw.gemsMul),
    rec_level: tgt.level,
    rec_cp: tgt.kind === 'rec' ? tgt.cp : (st.rec_cp || 0),
    min_cp: tgt.kind === 'min' ? tgt.cp : (st.min_cp || 0),
  });
  return def;
}
/* Hadiah kemenangan Hard — {gold, gems, xp, first}. First-clear: hadiah
   penuh (sudah dikali di hardStageDef). Ulangi: gold 20% (min 5), gems 0,
   XP penuh, material jumlah Normal (victory memanggil craftDropForStage
   dengan salinan {hard:false}). */
function hardRewardFor(st){
  const rw = hardRewardsCfg();
  const first = !hardCleared(st.id);
  return { gold: first ? st.gold_reward : Math.max(rw.repeatMin, Math.round(st.gold_reward * rw.repeatFrac)),
    gems: first ? st.gems_reward : 0,
    xp: st.xp_reward,
    first };
}

/* --------------------------- Hunt (perburuan boss) ---------------------- */
/* Data di data/hunt.json (4 Hunt bertema, satu per chapter/elemen). Definisi
   (lihat CONTENT-NOTES.md §16): Hunt = pertarungan boss berulang ala E7 —
   boss dipakai ulang APA ADANYA dari stage boss chapter itu (stat normal
   boss, tanpa scaling) + 2 pengiring musuh biasa chapter yang sama; hadiah
   material tier boss + gear SSR 100% + gold/XP stage boss itu; gems HANYA
   kemenangan pertama per Hunt (10, sekali selamanya); batas harian 3
   kemenangan per Hunt per hari (tanggal UTC, sama seperti quest harian).
   Fallback di sini sama dengan JSON, supaya game tetap jalan bila hunt.json
   gagal dimuat (layar Hunt menampilkan pesan). */
function huntList(){
  return (HC.hunt && HC.hunt.hunts) || [
    { id: 'thorn', name_id: 'Perburuan Duri', name_en: 'Thorn Hunt', element: 'earth',
      boss: 'thornking', adds: ['thornarcher', 'thornarcher'], unlock_stage: '1-B',
      min_cp: 3600, rec_level: 7, gold: 150, xp: 220, material: 'thornwood' },
    { id: 'ember', name_id: 'Perburuan Bara', name_en: 'Ember Hunt', element: 'fire',
      boss: 'cinderking', adds: ['cinderspawn', 'cinderspawn'], unlock_stage: '2-B',
      min_cp: 4500, rec_level: 9, gold: 290, xp: 430, material: 'ember-coal' },
    { id: 'frost', name_id: 'Perburuan Beku', name_en: 'Frost Hunt', element: 'water',
      boss: 'frostqueen', adds: ['frostwisp', 'frostwisp'], unlock_stage: '3-B',
      min_cp: 4800, rec_level: 9, gold: 430, xp: 630, material: 'frost-crystal' },
    { id: 'void', name_id: 'Perburuan Hollow', name_en: 'Hollow Hunt', element: 'void',
      boss: 'hollowking', adds: ['hollowshade', 'hollowshade'], unlock_stage: 'F-B',
      min_cp: 5200, rec_level: 10, gold: 585, xp: 860, material: 'void-shard' },
  ];
}
function huntDef(id){ return huntList().find(h => h.id === id) || null; }
function huntName(h){ return HC.lang === 'id' ? (h.name_id || h.name_en) : (h.name_en || h.name_id); }
function huntDesc(h){ return HC.lang === 'id' ? (h.desc_id || h.desc_en || '') : (h.desc_en || h.desc_id || ''); }
function huntDailyCap(){
  return (HC.hunt && HC.hunt.daily_cap != null) ? HC.hunt.daily_cap : 3;
}
function huntGemsFirst(){
  return (HC.hunt && HC.hunt.gems_first_clear != null) ? HC.hunt.gems_first_clear : 10;
}
/* Syarat buka: stage boss chapter itu sudah selesai di Normal. */
function huntUnlocked(id){
  const h = huntDef(id);
  return !!(h && HC.save && HC.save.cleared && HC.save.cleared[h.unlock_stage]);
}
/* Reset harian: bila tanggal (UTC) berubah, clears hari ini dikosongkan;
   firstClears TIDAK pernah direset (sekali selamanya). */
function huntResetIfNeeded(){
  if (!HC.save) return;
  if (!HC.save.hunt || typeof HC.save.hunt !== 'object')
    HC.save.hunt = { date: '', clears: {}, firstClears: {} };
  if (HC.save.hunt.date !== questDayKey()){
    HC.save.hunt.date = questDayKey();
    HC.save.hunt.clears = {};
    persist();
  }
}
function huntClearsToday(id){
  huntResetIfNeeded();
  return (HC.save && HC.save.hunt && HC.save.hunt.clears && HC.save.hunt.clears[id]) || 0;
}
function huntCapReached(id){ return huntClearsToday(id) >= huntDailyCap(); }
function huntFirstCleared(id){
  return !!(HC.save && HC.save.hunt && HC.save.hunt.firstClears && HC.save.hunt.firstClears[id]);
}
function huntTotalClearsToday(){
  huntResetIfNeeded();
  let n = 0;
  for (const h of huntList()) n += huntClearsToday(h.id);
  return n;
}
/* Stage sintetis Hunt — kompatibel dengan BattleScene (bentuk stageDef):
   id 'H-<id>'; musuh = boss + 2 pengiring dengan STAT DASAR JSON (tidak ada
   array scale — buildUnits memakai stat enemyDef apa adanya); drop_tier
   'boss' (material 8 chapter + 3 dawn-ore, gear SSR 100% — aturan drop yang
   sudah ada); boss: true (biaya energy 10, label WAJIB "Minimal CP",
   overlay intro boss); gems_reward dibekukan saat masuk — 10 bila ini
   kemenangan pertama per Hunt, 0 bila sudah pernah (klaim dicatat di
   victory, seperti Spire). */
function huntStageDef(id){
  const h = huntDef(id);
  if (!h) return null;
  const first = !huntFirstCleared(id);
  return { id: 'H-' + h.id, huntId: h.id,
    enemies: [h.boss].concat(h.adds || []),
    xp_reward: h.xp, gold_reward: h.gold,
    gems_reward: first ? huntGemsFirst() : 0,
    drop_tier: (HC.hunt && HC.hunt.material_drop_tier) || 'boss',
    material: h.material || 'thornwood',
    background: 'thornking',
    boss: true, miniboss: false,
    rec_level: h.rec_level || 1, rec_cp: h.min_cp || 0, min_cp: h.min_cp || 0,
    huntFirst: first };
}
/* Jalur masuk battle Hunt (cermin tryEnterSpire): syarat buka + batas harian
   dicek dulu (tanpa potong energy bila ditolak); potong energy 10 saat
   battle dimulai; retry dari layar defeat gratis (free:true — percobaan itu
   sudah dibayar saat masuk pertama, dan retry tidak memakai jatah harian
   karena cap menghitung KEMENANGAN, bukan percobaan). */
function tryEnterHunt(s, huntId, opts){
  opts = opts || {};
  const h = huntDef(huntId);
  if (!h) return false;
  if (!huntUnlocked(huntId)){ uiToast(s, T('huntLocked') + ' ' + h.unlock_stage); return false; }
  if (!opts.free && huntCapReached(huntId)){ uiToast(s, T('huntCapReached')); return false; }
  const st = huntStageDef(huntId);
  applyEnergyRegen();
  if (!opts.free){
    const cost = stageEnergyCost(st);
    if (HC.save.energy < cost){
      showRefillDialog(s, () => tryEnterHunt(s, huntId, opts));
      return false;
    }
    HC.save.energy -= cost;
    persist();
  }
  s.scene.start('Battle', { huntId });
  return true;
}


/* --------------------------- Labyrinth (penjelajahan labirin) ------------ */
/* Data di data/labyrinth.json (3 lantai x 3 langkah + boss akhir; node
   battle/harta/istirahat/toko/event). Definisi (lihat CONTENT-NOTES.md
   §20): run = 9 pilihan node + boss akhir; tiap langkah menawarkan 3 node
   (SELALU 1 battle + 2 non-battle berbeda; toko maks 1x/run, event maks
   2x/run); peta baru diacak tiap run (seed di save) dan disimpan sehingga
   run bisa dilanjutkan bila game ditutup; HP party PERSIST antar battle
   dalam satu run (satu-satunya sistem yang menyimpan HP antar battle —
   audit E7 §2 #29); hero yang tumbang bangkit 30% HP maks setelah battle
   dimenangkan; MP penuh lagi tiap battle; hadiah diberikan SEGERA saat
   node diselesaikan / battle dimenangkan, jadi hadiah yang sudah didapat
   TETAP dibawa pulang bila kalah. Biaya masuk 15 energy SEKALI di awal
   run (battle di dalam run gratis); maks 3 run/hari (tanggal UTC, sama
   seperti quest harian); syarat buka clear 1-B. Fallback di sini sama
   dengan JSON, supaya game tetap jalan bila labyrinth.json gagal dimuat
   (layar Labyrinth menampilkan pesan). */
function labEntryCfg(){
  const e = (HC.labyrinth && HC.labyrinth.entry) || {};
  return { energy_cost: e.energy_cost != null ? e.energy_cost : 15,
    daily_cap: e.daily_cap != null ? e.daily_cap : 3,
    unlock_stage: e.unlock_stage || '1-B',
    rec_cp: e.rec_cp != null ? e.rec_cp : 3400,
    rec_level: e.rec_level != null ? e.rec_level : 6,
    boss_min_cp: e.boss_min_cp != null ? e.boss_min_cp : 4200,
    boss_rec_level: e.boss_rec_level != null ? e.boss_rec_level : 9 };
}
function labBands(){
  return (HC.labyrinth && HC.labyrinth.bands) || [
    { floor: 1, pool: ['dunewolf', 'cinderspawn', 'ember', 'hound'], material: 'ember-coal', drop_tier: 'early' },
    { floor: 2, pool: ['frostwisp', 'glacierbone', 'cinderspawn', 'dunewolf'], material: 'frost-crystal', drop_tier: 'mid' },
    { floor: 3, pool: ['hollowwisp', 'hollowshade', 'glacierbone'], material: 'void-shard', drop_tier: 'late' },
  ];
}
function labBandFor(floor){
  const bands = labBands();
  for (const b of bands) if (b.floor === floor) return b;
  return bands[bands.length - 1];
}
function labScale(step){
  const sc = (HC.labyrinth && HC.labyrinth.scaling) || {};
  const hp = sc.hp_per_step != null ? sc.hp_per_step : 0.04;
  const atk = sc.atk_per_step != null ? sc.atk_per_step : 0.03;
  const def = sc.def_per_step != null ? sc.def_per_step : 0.015;
  return { hp: 1 + hp * step, atk: 1 + atk * step, def: 1 + def * step };
}
function labFloorOf(step){ return 1 + Math.floor(step / 3); }
/* Target rekomendasi langkah s — {cp, level}. Boss memakai label
   "Minimal CP" (min_cp = 4200); langkah biasa "Disarankan: Lv X · CP Y". */
function labRecTarget(step){
  return { cp: 3000 + 150 * step, level: Math.min(10, 6 + Math.floor(step / 3)) };
}
function labBattleRewards(step){
  const r = (HC.labyrinth && HC.labyrinth.battle_rewards) || {};
  const gb = r.gold_base != null ? r.gold_base : 50;
  const gp = r.gold_per_step != null ? r.gold_per_step : 15;
  const xb = r.xp_base != null ? r.xp_base : 80;
  const xp = r.xp_per_step != null ? r.xp_per_step : 20;
  return { gold: gb + gp * step, xp: xb + xp * step };
}
function labBattleMaterialQty(){
  const r = (HC.labyrinth && HC.labyrinth.battle_rewards) || {};
  return r.material_qty != null ? r.material_qty : 1;
}
function labTreasureRewards(floor){
  const t = (HC.labyrinth && HC.labyrinth.treasure) || {};
  const gb = t.gold_base != null ? t.gold_base : 40;
  const gp = t.gold_per_floor != null ? t.gold_per_floor : 15;
  const qty = t.material_qty != null ? t.material_qty : 1;
  return { gold: gb + gp * floor, material: labBandFor(floor).material || 'ember-coal', qty };
}
function labRestPct(){
  const r = (HC.labyrinth && HC.labyrinth.rest) || {};
  return r.heal_pct != null ? r.heal_pct : 0.5;
}
/* Heal pasca-battle (10 Des 2026): menang battle node = party pulih
   +25% HP maks — penopang utama lawan atrisi HP antar battle.
   Tanpa ini, smoke test run 2: party CP 6062 (1,8x rec CP) kalah di
   langkah 6 jalur battle-terus. Tidak berlaku untuk boss (run berakhir). */
function labVictoryHealPct(){
  const r = (HC.labyrinth && HC.labyrinth.run_rules) || {};
  return r.victory_heal_pct != null ? r.victory_heal_pct : 0.25;
}
function labNodeMeta(type){
  const list = (HC.labyrinth && HC.labyrinth.node_types) || [];
  const found = list.find(n => n.type === type);
  if (found) return { icon: found.icon || '?', name: HC.lang === 'id' ? (found.name_id || found.name_en) : (found.name_en || found.name_id) };
  const fb = { battle: ['⚔', 'Battle'], treasure: ['💰', 'Harta Karun'], rest: ['🛏', 'Istirahat'],
    shop: ['🛒', 'Toko Keliling'], event: ['❓', 'Peti Misterius'] }[type] || ['?', type];
  return { icon: fb[0], name: fb[1] };
}
/* Syarat buka: stage 1-B sudah selesai di Normal. */
function labUnlocked(){
  const st = labEntryCfg().unlock_stage;
  return !!(HC.save && HC.save.cleared && HC.save.cleared[st]);
}
/* Reset jatah harian: bila tanggal (UTC) berubah, runsToday dikosongkan;
   history TIDAK pernah direset (10 run terakhir). */
function labResetIfNeeded(){
  if (!HC.save) return;
  if (!HC.save.labyrinth || typeof HC.save.labyrinth !== 'object')
    HC.save.labyrinth = { date: '', runsToday: 0, run: null, history: [] };
  if (HC.save.labyrinth.date !== questDayKey()){
    HC.save.labyrinth.date = questDayKey();
    HC.save.labyrinth.runsToday = 0;
    persist();
  }
}
function labRunsToday(){
  labResetIfNeeded();
  return (HC.save && HC.save.labyrinth && HC.save.labyrinth.runsToday) || 0;
}
function labCapReached(){ return labRunsToday() >= labEntryCfg().daily_cap; }
function labRun(){
  return (HC.save && HC.save.labyrinth && HC.save.labyrinth.run) || null;
}
/* Validasi run aktif (dipakai guard loadSave): run yang rusak dibuang
   (run = null), bukan crash — hadiah yang sudah masuk save tetap. */
function labRunValid(run){
  if (!run || typeof run !== 'object') return false;
  if (typeof run.step !== 'number' || run.step < 0 || run.step > 9) return false;
  if (!Array.isArray(run.map) || run.map.length !== 9) return false;
  const types = ['battle', 'treasure', 'rest', 'shop', 'event'];
  for (const st of run.map){
    if (!st || !Array.isArray(st.options) || st.options.length !== 3) return false;
    for (const o of st.options){
      if (!o || types.indexOf(o.type) < 0) return false;
      if (o.type === 'battle' && (!Array.isArray(o.enemies) || !o.enemies.length)) return false;
    }
  }
  if (!run.hp || typeof run.hp !== 'object') return false;
  for (const v of Object.values(run.hp)) if (typeof v !== 'number' || v < 0) return false;
  if (!run.collected || typeof run.collected.gold !== 'number') return false;
  return true;
}
/* PRNG deterministik (mulberry32) — peta run yang sama stabil selama run
   itu (peta disimpan di save; seed hanya dipakai saat generate). */
function labMulberry32(seed){
  let a = seed >>> 0;
  return function(){
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* Peta run: 9 langkah; tiap langkah 1 battle (3 musuh band lantai itu,
   boleh berulang — seperti Spire) + 2 non-battle berbeda (treasure/rest
   tanpa batas; shop maks 1x/run; event maks 2x/run); urutan 3 opsi diacak
   supaya battle tidak selalu di posisi yang sama. */
function labGenMap(seed){
  const rnd = labMulberry32(seed);
  const nonBattle = ['treasure', 'rest', 'shop', 'event'];
  let shopUsed = 0, eventUsed = 0;
  const map = [];
  for (let step = 0; step < 9; step++){
    const floor = labFloorOf(step);
    const band = labBandFor(floor);
    const pool = (band.pool && band.pool.length) ? band.pool : ['dunewolf'];
    const avail = nonBattle.filter(t =>
      (t !== 'shop' || shopUsed < 1) && (t !== 'event' || eventUsed < 2));
    for (let i = avail.length - 1; i > 0; i--){
      const j = Math.floor(rnd() * (i + 1));
      const tmp = avail[i]; avail[i] = avail[j]; avail[j] = tmp;
    }
    const nb = avail.slice(0, 2);
    for (const t of nb){ if (t === 'shop') shopUsed++; if (t === 'event') eventUsed++; }
    const enemies = [];
    for (let i = 0; i < 3; i++) enemies.push(pool[Math.floor(rnd() * pool.length)]);
    const opts = [{ type: 'battle', enemies }].concat(nb.map(t => ({ type: t })));
    for (let i = opts.length - 1; i > 0; i--){
      const j = Math.floor(rnd() * (i + 1));
      const tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp;
    }
    map.push({ step, floor, options: opts });
  }
  return map;
}
/* Mulai run baru: syarat buka + jatah harian + run belum aktif + energy.
   Potong 15 energy SEKALI di awal (battle di dalam run gratis). */
function labStartRun(){
  if (!HC.save) return { ok: false, reason: 'no-save' };
  if (!labUnlocked()) return { ok: false, reason: 'locked' };
  labResetIfNeeded();
  if (labCapReached()) return { ok: false, reason: 'cap' };
  if (labRun()) return { ok: false, reason: 'active' };
  applyEnergyRegen();
  const cost = labEntryCfg().energy_cost;
  if (HC.save.energy < cost) return { ok: false, reason: 'energy' };
  HC.save.energy -= cost;
  const seed = (Date.now() % 2147483647) | 0;
  const hp = {};
  for (const id of HC.save.party.filter(x => HC.save.owned[x]))
    hp[id] = reforgeStats(id).hp;
  HC.save.labyrinth.run = { seed, startedAt: Date.now(), step: 0,
    map: labGenMap(seed), picked: [], hp,
    collected: { gold: 0, gems: 0, materials: {} } };
  HC.save.labyrinth.runsToday = (HC.save.labyrinth.runsToday || 0) + 1;
  HC.save.stats.labyrinthRuns = (HC.save.stats.labyrinthRuns || 0) + 1;
  persist();
  return { ok: true };
}
/* Tandai langkah selesai: catat pilihan + maju ke langkah berikut. */
function labResolveNode(step, type){
  const run = labRun();
  if (!run || run.step !== step) return false;
  run.picked.push({ step, type });
  run.step = step + 1;
  persist();
  return true;
}
/* Node harta: emas + 1 material lantai itu, langsung masuk save. */
function labApplyTreasure(step){
  const run = labRun();
  if (!run || run.step !== step) return { ok: false };
  const rw = labTreasureRewards(labFloorOf(step));
  HC.save.gold += rw.gold;
  HC.save.stats.goldEarned += rw.gold;
  HC.save.stats.maxGoldHeld = Math.max(HC.save.stats.maxGoldHeld, HC.save.gold);
  HC.save.materials[rw.material] = materialCount(rw.material) + rw.qty;
  run.collected.gold += rw.gold;
  run.collected.materials[rw.material] = (run.collected.materials[rw.material] || 0) + rw.qty;
  labResolveNode(step, 'treasure');
  return { ok: true, gold: rw.gold, material: rw.material, qty: rw.qty };
}
/* Node istirahat: pulihkan 40% HP maks seluruh party (bukan penuh). */
function labApplyRest(step){
  const run = labRun();
  if (!run || run.step !== step) return { ok: false };
  const pct = labRestPct();
  for (const id of Object.keys(run.hp)){
    const max = reforgeStats(id).hp;
    run.hp[id] = Math.min(max, Math.round(run.hp[id] + max * pct));
  }
  labResolveNode(step, 'rest');
  return { ok: true, pct };
}
/* Node event (Peti Misterius): 'leave' = tidak ada apa-apa; 'open' =
   60% +80 emas, 40% +2 material lantai itu — kedua hasil positif, tidak
   ada hasil negatif (acak yang adil, lihat labyrinth.json). */
function labApplyEvent(step, choice){
  const run = labRun();
  if (!run || run.step !== step) return { ok: false };
  if (choice === 'leave'){ labResolveNode(step, 'event'); return { ok: true, kind: 'leave' }; }
  const ev = (HC.labyrinth && HC.labyrinth.event) || {};
  const outs = ev.open_outcomes || [{ type: 'gold', qty: 80, weight: 60 }, { type: 'material', qty: 2, weight: 40 }];
  const total = outs.reduce((a, o) => a + (o.weight || 0), 0) || 100;
  let r = Math.random() * total, pick = outs[0];
  for (const o of outs){ r -= (o.weight || 0); if (r <= 0){ pick = o; break; } }
  if (pick.type === 'gold'){
    HC.save.gold += pick.qty;
    HC.save.stats.goldEarned += pick.qty;
    HC.save.stats.maxGoldHeld = Math.max(HC.save.stats.maxGoldHeld, HC.save.gold);
    run.collected.gold += pick.qty;
    labResolveNode(step, 'event');
    return { ok: true, kind: 'gold', qty: pick.qty };
  }
  const mid = labBandFor(labFloorOf(step)).material || 'ember-coal';
  HC.save.materials[mid] = materialCount(mid) + pick.qty;
  run.collected.materials[mid] = (run.collected.materials[mid] || 0) + pick.qty;
  labResolveNode(step, 'event');
  return { ok: true, kind: 'material', material: mid, qty: pick.qty };
}
/* Node toko: beli consumable dengan emas — harga SAMA dengan Shop
   (tuning.json shop.consumables: Ramuan 20, Ether 25, Bulu Phoenix 80). */
function labShopItems(){
  return (HC.tuning && HC.tuning.shop && HC.tuning.shop.consumables) || [];
}
function labBuyConsumable(id){
  const it = labShopItems().find(x => x.id === id);
  if (!it) return { ok: false, reason: 'unknown' };
  if (!HC.save || HC.save.gold < it.price_gold) return { ok: false, reason: 'gold' };
  HC.save.gold -= it.price_gold;
  HC.save.stats.goldSpent += it.price_gold;
  HC.save.inv[id] = (HC.save.inv[id] || 0) + 1;
  persist();
  return { ok: true, item: it };
}
/* Akhiri run (menang boss / kalah / diakhiri manual): catat riwayat (10
   terakhir) + counter menang; run = null. Hadiah yang sudah didapat TIDAK
   disentuh — semuanya sudah masuk save saat node dimenangkan. */
function labEndRun(result){
  const lb = HC.save && HC.save.labyrinth;
  if (!lb) return;
  const run = lb.run;
  if (run){
    lb.history.push({ date: questDayKey(), result,
      depth: run.step, gold: run.collected.gold, gems: run.collected.gems,
      materials: { ...(run.collected.materials || {}) } });
    if (lb.history.length > 10) lb.history = lb.history.slice(-10);
    if (result === 'win') HC.save.stats.labyrinthWins = (HC.save.stats.labyrinthWins || 0) + 1;
    lb.run = null;
  }
  persist();
}
/* Ringkasan hadiah run ini (untuk layar Labyrinth + riwayat). */
function labCollectedText(){
  const run = labRun();
  if (!run) return '';
  const c = run.collected;
  const mats = Object.entries(c.materials || {}).map(([id, q]) => {
    const md = materialDef(id);
    return (md ? md.icon : '·') + '×' + q;
  }).join(' ');
  return '+' + c.gold + 'g' + (c.gems ? ' · +' + c.gems + '◆' : '') + (mats ? ' · ' + mats : '');
}
/* HP party run ini (untuk layar Labyrinth): 'Kael 120/289 · Lyra 201/201 …'. */
function labPartyHpText(){
  const run = labRun();
  if (!run) return '';
  return HC.save.party.filter(id => HC.save.owned[id]).map(id => {
    const h = heroDef(id);
    const max = reforgeStats(id).hp;
    const cur = run.hp[id] != null ? run.hp[id] : max;
    return h.name + ' ' + cur + '/' + max;
  }).join(' · ');
}
/* Stage sintetis battle node langkah s, opsi o — kompatibel dengan
   BattleScene (bentuk stageDef + labScaled sejajar dengan enemies,
   dipakai buildUnits seperti spireScaled/hardScaled): musuh = 3 musuh
   band lantai itu (sudah diacak saat peta dibuat), stat di-scale per
   langkah (labScale); drop_tier lantai (gear 60% tier lantai);
   labMaterial = 1 material lantai (tanpa dawn-ore); gems 0. */
function labStageDef(step, nodeIdx){
  const run = labRun();
  if (!run || !run.map || !run.map[step]) return null;
  const node = run.map[step].options[nodeIdx];
  if (!node || node.type !== 'battle') return null;
  const sc = labScale(step);
  const band = labBandFor(labFloorOf(step));
  const rw = labBattleRewards(step);
  const rec = labRecTarget(step);
  const scaled = (node.enemies || []).map(eid => {
    const e = enemyDef(eid);
    if (!e) return null;
    return { id: eid, hp: Math.max(1, Math.round(e.hp * sc.hp)),
      atk: Math.max(1, Math.round(e.atk * sc.atk)),
      def: Math.max(0, Math.round(e.def * sc.def)),
      spd: e.spd, boss: !!e.boss, miniboss: !!e.miniboss };
  }).filter(Boolean);
  if (!scaled.length) return null;
  return { id: 'L' + step, labyrinth: true, labStep: step, labFloor: labFloorOf(step),
    labyrinthBoss: false, enemies: scaled.map(e => e.id), labScaled: scaled,
    xp_reward: rw.xp, gold_reward: rw.gold, gems_reward: 0,
    drop_tier: band.drop_tier || 'early', material: band.material || 'ember-coal',
    labMaterial: [{ id: band.material || 'ember-coal', qty: labBattleMaterialQty() }],
    background: 'thornking', boss: false, miniboss: false,
    rec_level: rec.level, rec_cp: rec.cp, min_cp: rec.cp };
}
/* Stage sintetis boss akhir — Hollow King SOLO dengan stat Normal x0,8 HP /
   x0,9 ATK (lihat labyrinth.json boss); hadiah boss: 300g + 20 gems +
   400 XP + 5 void-shard + 2 dawn-ore + gear SSR 100% (tier boss). */
function labBossDef(){
  const b = (HC.labyrinth && HC.labyrinth.boss) || {};
  const e = enemyDef(b.id || 'hollowking');
  if (!e) return null;
  const hpMul = b.hp_mul != null ? b.hp_mul : 0.8;
  const atkMul = b.atk_mul != null ? b.atk_mul : 0.9;
  const mats = [];
  for (const [mid, qty] of Object.entries(b.materials || { 'void-shard': 5, 'dawn-ore': 2 }))
    mats.push({ id: mid, qty });
  const entry = labEntryCfg();
  return { id: 'LB', labyrinth: true, labyrinthBoss: true, labStep: 9, labFloor: 4,
    enemies: [e.id],
    labScaled: [{ id: e.id, hp: Math.max(1, Math.round(e.hp * hpMul)),
      atk: Math.max(1, Math.round(e.atk * atkMul)), def: e.def, spd: e.spd,
      boss: true, miniboss: false }],
    xp_reward: b.xp != null ? b.xp : 400, gold_reward: b.gold != null ? b.gold : 300,
    gems_reward: b.gems != null ? b.gems : 20,
    drop_tier: 'boss', material: 'void-shard', labMaterial: mats,
    background: 'thornking', boss: true, miniboss: false,
    rec_level: entry.boss_rec_level, rec_cp: entry.boss_min_cp,
    min_cp: entry.boss_min_cp };
}
/* Jalur masuk battle Labyrinth (battle node / boss): TIDAK potong energy
   (sudah dibayar 15 saat run dimulai); kalah = run berakhir (lihat
   defeat()); kabur = kembali ke Hub, run tetap berjalan, node masih
   tersedia (tidak ada hadiah yang diberikan). */
function tryEnterLabyrinthBattle(s, step, nodeIdx){
  const run = labRun();
  if (!run || run.step !== step) return false;
  const node = run.map[step] && run.map[step].options[nodeIdx];
  if (!node || node.type !== 'battle') return false;
  s.scene.start('Battle', { labyrinth: true, step, nodeIdx });
  return true;
}
function tryEnterLabyrinthBoss(s){
  const run = labRun();
  if (!run || run.step !== 9) return false;
  s.scene.start('Battle', { labyrinth: true, boss: true });
  return true;
}


/* --------------------------- Expedition (dispatch) ---------------------- */
/* Data di data/expedition.json (4 ekspedisi bertema, satu per chapter +
   satu ekspedisi sulit Final). Definisi (ditetapkan worker ini, 10 Des
   2026 — audit E7 #28 mengusulkan tabel misi + timer real-time/offline):
   kirim hero ROSTER yang TIDAK ada di party battle untuk misi berjangka;
   timer nyata via timestamp save (pola yang sama dengan regen Energy —
   jalan walau game ditutup); hero yang sedang ekspedisi TIDAK bisa masuk
   party battle (dicek di HeroDetail + Roster) dan TIDAK bisa dikirim lagi
   sampai kembali; maks 2 ekspedisi berjalan sekaligus; hero TIDAK dapat
   XP dari ekspedisi; hadiah gold/gems/material crafting — di bawah
   farming aktif per jam (lihat CONTENT-NOTES.md §17). Fallback di sini
   sama dengan JSON, supaya game tetap jalan bila expedition.json gagal
   dimuat (layar Expedition menampilkan pesan). */
function expeditionList(){
  return (HC.expedition && HC.expedition.expeditions) || [
    { id: 'thorn-patrol', name_id: 'Patroli Thornwood', name_en: 'Thornwood Patrol',
      desc_id: 'Patroli hutan duri sekitar desa Thornwood.', desc_en: 'Patrol the thornwoods.',
      element: 'earth', duration_min: 30, heroes: 1, min_level: 1, unlock_stage: null,
      rewards: { gold: 40, gems: 0, materials: { 'thornwood': 2, 'dawn-ore': 1 } } },
    { id: 'ember-scout', name_id: 'Pengintai Ember Dunes', name_en: 'Ember Dunes Scout',
      desc_id: 'Mengintai Ember Dunes.', desc_en: 'Scout the Ember Dunes.',
      element: 'fire', duration_min: 120, heroes: 2, min_level: 3, unlock_stage: '1-B',
      rewards: { gold: 120, gems: 0, materials: { 'ember-coal': 4, 'dawn-ore': 2 } } },
    { id: 'frost-survey', name_id: 'Survei Frostmere', name_en: 'Frostmere Survey',
      desc_id: 'Mensurvei Frostmere.', desc_en: 'Survey Frostmere.',
      element: 'water', duration_min: 240, heroes: 2, min_level: 5, unlock_stage: '2-B',
      rewards: { gold: 200, gems: 0, materials: { 'frost-crystal': 6, 'dawn-ore': 3 } } },
    { id: 'hollow-recon', name_id: 'Pengintaian Hollow', name_en: 'Hollow Recon',
      desc_id: 'Pengintaian ke dalam Hollow.', desc_en: 'Recon into the Hollow.',
      element: 'void', duration_min: 480, heroes: 3, min_level: 7, unlock_stage: '3-B',
      rewards: { gold: 320, gems: 5, materials: { 'void-shard': 8, 'dawn-ore': 4 } } },
  ];
}
function expeditionDef(id){ return expeditionList().find(e => e.id === id) || null; }
function expeditionName(e){ return HC.lang === 'id' ? (e.name_id || e.name_en) : (e.name_en || e.name_id); }
function expeditionDesc(e){ return HC.lang === 'id' ? (e.desc_id || e.desc_en || '') : (e.desc_en || e.desc_id || ''); }
function expeditionMaxSlots(){
  return (HC.expedition && HC.expedition.max_slots != null) ? HC.expedition.max_slots : 2;
}
/* Slot save: pastikan array ada + panjang = max_slots (pad null / potong). */
function expeditionSlots(){
  if (!HC.save) return [];
  if (!HC.save.expeditions || typeof HC.save.expeditions !== 'object')
    HC.save.expeditions = { slots: [null, null], done: 0, sent: 0 };
  if (!Array.isArray(HC.save.expeditions.slots)) HC.save.expeditions.slots = [];
  while (HC.save.expeditions.slots.length < expeditionMaxSlots()) HC.save.expeditions.slots.push(null);
  return HC.save.expeditions.slots.slice(0, expeditionMaxSlots());
}
/* Syarat buka: stage boss chapter itu sudah selesai di Normal (null = selalu
   terbuka — pola yang sama dengan huntUnlocked). */
function expeditionUnlocked(id){
  const e = expeditionDef(id);
  if (!e) return false;
  if (!e.unlock_stage) return true;
  return !!(HC.save && HC.save.cleared && HC.save.cleared[e.unlock_stage]);
}
/* Slot tempat hero ini sedang ekspedisi (-1 bila tidak sedang ekspedisi). */
function expeditionHeroSlot(heroId){
  const slots = expeditionSlots();
  for (let i = 0; i < slots.length; i++){
    const sl = slots[i];
    if (sl && Array.isArray(sl.heroes) && sl.heroes.includes(heroId)) return i;
  }
  return -1;
}
function expeditionHeroBusy(heroId){ return expeditionHeroSlot(heroId) >= 0; }
function expeditionFreeSlot(){
  const slots = expeditionSlots();
  for (let i = 0; i < slots.length; i++) if (!slots[i]) return i;
  return -1;
}
function expeditionSlotReady(slotIdx){
  const sl = expeditionSlots()[slotIdx];
  return !!(sl && sl.endsAt && sl.endsAt <= Date.now());
}
function expeditionRemainingMs(slotIdx){
  const sl = expeditionSlots()[slotIdx];
  if (!sl || !sl.endsAt) return 0;
  return Math.max(0, sl.endsAt - Date.now());
}
/* Durasi: "30 mnt" / "2 jam" (ID) — "30 min" / "2h" (EN). */
function fmtExpDuration(min){
  if (min >= 60 && min % 60 === 0){
    const h = min / 60;
    return HC.lang === 'id' ? h + ' jam' : h + 'h';
  }
  return HC.lang === 'id' ? min + ' mnt' : min + ' min';
}
/* Countdown sisa: "01:23:45" (jam:menit:detik) atau "29:59" bila < 1 jam. */
function fmtHMS(ms){
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  const pad = (n) => (n < 10 ? '0' + n : '' + n);
  return h > 0 ? pad(h) + ':' + pad(m) + ':' + pad(ss) : pad(m) + ':' + pad(ss);
}
/* Teks hadiah: "+40g · +2🌿 · +1⛏️" (+5◆ bila ada gems). */
function expeditionRewardText(e){
  const r = (e && e.rewards) || {};
  const parts = [];
  if (r.gold) parts.push('+' + fmt(r.gold) + 'g');
  if (r.gems) parts.push('+' + r.gems + '◆');
  for (const [mid, qty] of Object.entries(r.materials || {})){
    const md = materialDef(mid);
    parts.push('+' + qty + (md ? md.icon : '·'));
  }
  return parts.join(' · ') || '—';
}
/* Validasi pengiriman — mengembalikan {ok} atau {ok:false, reason}.
   Syarat: ekspedisi ada + terbuka + ada slot kosong + jumlah hero tepat +
   tiap hero dimiliki + bukan hero party battle + tidak sedang ekspedisi +
   level tiap hero >= min_level. Satu aturan hero party: TIDAK BOLEH
   dikirim (hero party adalah party battle — ekspedisi memakai hero roster
   yang menganggur). */
function expeditionCanDispatch(expId, heroIds){
  const e = expeditionDef(expId);
  if (!e) return { ok: false, reason: '?' };
  if (!expeditionUnlocked(expId))
    return { ok: false, reason: T('expeditionLocked') + ' ' + (e.unlock_stage || '') };
  if (expeditionFreeSlot() < 0) return { ok: false, reason: T('expeditionNoSlot') };
  const ids = (heroIds || []).filter(Boolean);
  if (ids.length !== (e.heroes || 1))
    return { ok: false, reason: T('expeditionNeedHeroes') };
  if (new Set(ids).size !== ids.length)
    return { ok: false, reason: T('expeditionNeedHeroes') };
  for (const hid of ids){
    if (!HC.save || !HC.save.owned[hid]) return { ok: false, reason: hid };
    if (HC.save.party.includes(hid)) return { ok: false, reason: T('expeditionPartyLocked') };
    if (expeditionHeroBusy(hid)) return { ok: false, reason: T('expeditionBusy') };
    if ((HC.save.owned[hid].lvl || 1) < (e.min_level || 1))
      return { ok: false, reason: T('expeditionMinLevel') + ' ' + (e.min_level || 1) };
  }
  return { ok: true };
}
/* Kirim ekspedisi. Validasi dulu, tulis sesudahnya — bila tidak valid,
   TIDAK ADA yang berubah (return {ok:false, reason}). Berhasil: slot
   terisi {id, heroes, startedAt, endsAt}, stats.expeditionsSent +1, persist.
   Timer jalan offline via endsAt (pola regen Energy). */
function expeditionStart(expId, heroIds){
  const chk = expeditionCanDispatch(expId, heroIds);
  if (!chk.ok) return chk;
  const e = expeditionDef(expId);
  const slotIdx = expeditionFreeSlot();
  if (slotIdx < 0) return { ok: false, reason: T('expeditionNoSlot') };
  const now = Date.now();
  const slots = expeditionSlots();
  slots[slotIdx] = { id: expId, heroes: [...heroIds],
    startedAt: now, endsAt: now + (e.duration_min || 30) * 60000 };
  HC.save.expeditions.slots = slots;
  HC.save.expeditions.sent = (HC.save.expeditions.sent || 0) + 1;
  HC.save.stats.expeditionsSent = (HC.save.stats.expeditionsSent || 0) + 1;
  persist();
  return { ok: true, slot: slotIdx };
}
/* Ambil hadiah slot yang sudah selesai. Bila belum selesai → {ok:false}.
   Hadiah masuk inventory (gold/gems/materials), hero kembali tersedia
   (slot dikosongkan), stats.expeditionsDone +1, persist. */
function expeditionClaim(slotIdx){
  const slots = expeditionSlots();
  const sl = slots[slotIdx];
  if (!sl) return { ok: false, reason: T('expeditionEmpty') };
  if (!expeditionSlotReady(slotIdx)) return { ok: false, reason: T('expeditionRemaining') };
  const e = expeditionDef(sl.id);
  const r = (e && e.rewards) || {};
  HC.save.gold += (r.gold || 0);
  HC.save.gems += (r.gems || 0);
  HC.save.stats.goldEarned = (HC.save.stats.goldEarned || 0) + (r.gold || 0);
  if (!HC.save.materials) HC.save.materials = {};
  for (const [mid, qty] of Object.entries(r.materials || {}))
    HC.save.materials[mid] = materialCount(mid) + qty;
  slots[slotIdx] = null;
  HC.save.expeditions.slots = slots;
  HC.save.expeditions.done = (HC.save.expeditions.done || 0) + 1;
  HC.save.stats.expeditionsDone = (HC.save.stats.expeditionsDone || 0) + 1;
  persist();
  return { ok: true, rewards: r, expedition: e };
}

/* --------------------------- Data helpers ------------------------------- */
function heroDef(id){ return HC.heroesById[id]; }
/* Lookup musuh gabungan: cari dulu di chapters.json (musuh baru Ch2/3/Final),
   lalu di tuning.json (musuh Ch1). */
function enemyDef(id){ return HC.enemiesById[id] || HC.chapterEnemiesById[id]; }
/* Tekstur musuh dari image_key (bukan dari id): 'wisp' → enemy-wisp (bg),
   'thorn-king' → enemy-thorn-king, 'shadow-wisp' → enemy-shadow-wisp,
   'hollow-king' → enemy-hollow-king, sisanya 'enemy-<image_key>'. */
function enemyTextureKey(eid){
  // v5.7 varian musuh per chapter (recolor elemen + aura + mahkota boss)
  // bila teksturnya sudah tiba; fallback sprite dasar.
  if (HC.scene && HC.scene.textures && HC.scene.textures.exists('enemyv57-' + eid))
    return 'enemyv57-' + eid;
  const e = enemyDef(eid);
  const ik = (e && e.image_key) || eid;
  return 'enemy-' + ik;
}
function gearTextureKey(scene, gearId, slot){
  if (scene && scene.textures && scene.textures.exists('gear-' + gearId)) return 'gear-' + gearId;
  return { weapon:'icon-sword', armor:'icon-armor', helm:'icon-helm', acc:'item2-relic-shard' }[slot] || 'icon-chest';
}
function stageBgKey(stage){
  const bg = stage && stage.background;
  if (bg && /^ch\d+$/.test(bg)) return 'stagebg-' + bg;
  if (stage && stage.chapter) return 'stagebg-ch' + stage.chapter;
  return null;
}
/* Daftar chapter baru dari chapters.json (null bila data gagal dimuat). */
function chapterList(){ return (HC.chaptersData && HC.chaptersData.chapters) || []; }
function chapterName(ch){ return HC.lang === 'id' ? (ch.name_id || ch.name_en) : ch.name_en; }
function chapterStages(chId){
  const ch = chapterList().find(c => c.id === chId);
  const p = (ch && ch.prefix ? ch.prefix : chId === 'ch2' ? '2' : chId === 'ch3' ? '3' : 'F') + '-';
  return ((HC.chaptersData && HC.chaptersData.stages) || []).filter(s => s.id.indexOf(p) === 0 && !s.hero_chapter);
}
function heroChapterList(){ return (HC.chaptersData && HC.chaptersData.hero_chapters) || []; }
function allStages(){ return [...(HC.tuning ? HC.tuning.stages : []), ...((HC.chaptersData && HC.chaptersData.stages) || [])]; }
function stageDef(id){ return allStages().find(s => s.id === id); }
/* Sumber relik per stage: tuning dulu (Ch1), lalu relik baru Ch2/3/Final. */
const RELIC_SOURCES_NEW = { '2-B': 'cinder-heart', '3-B': 'frost-veil', 'F-B': 'hollow-crown' };
function relicSourceForStage(id){
  return (HC.tuning && HC.tuning.relic_sources_by_stage && HC.tuning.relic_sources_by_stage[id])
    || RELIC_SOURCES_NEW[id] || null;
}
function shardForStage(id){
  return { '1-B': 'Dawn Shard I', '2-B': 'Dawn Shard II', '3-B': 'Dawn Shard III', 'F-B': 'Crown of Dawn' }[id] || null;
}
/* Rotasi quest harian (story.json daily_rotation): seed = YYYYMMDD (tanggal
   yang sama dengan questDayKey), index = (seed + i*7) % 17, i = 0..4. */
function dailyQuestIds(){
  const order = (HC.storyData && HC.storyData.daily_rotation && HC.storyData.daily_rotation.quest_order)
    || questDefs().map(d => d.id);
  const dk = questDayKey().replace(/-/g, '');
  const seed = parseInt(dk, 10) || 0;
  const ids = [];
  for (let i = 0; i < 5; i++) ids.push(order[(seed + i * 7) % order.length]);
  return ids;
}
function todayQuestDefs(){
  const ids = dailyQuestIds();
  const byId = {};
  for (const d of questDefs()) byId[d.id] = d;
  return ids.map(id => byId[id]).filter(Boolean);
}
/* Bond scene dari story.json + syarat unlock-nya. */
function bondSceneFor(heroId){
  return (HC.storyData && HC.storyData.bond_scenes || []).find(b => b.hero === heroId) || null;
}
function bondSceneUnlocked(heroId){
  const b = bondSceneFor(heroId);
  if (!b) return false;
  const u = (b.unlock || '').trim();
  if (u.indexOf('clear ') === 0) return !!HC.save.cleared[u.slice(6).trim()];
  if (u.indexOf('bondLv>=') === 0) return bondLv(heroId) >= parseInt(u.slice('bondLv>='.length), 10);
  return false;
}
function heroName(h){ return h ? h.name : '?'; }
function heroDesc(sk){ return (HC.lang === 'id' ? sk.desc_id : sk.desc_en) || sk.desc_en || ''; }
function heroBackstory(h){ return (HC.lang === 'id' ? h.backstory_id : h.backstory_en) || ''; }
function heroBondTitle(h){ return (HC.lang === 'id' ? h.bond_title_id : h.bond_title_en) || ''; }
function heroBondReward(h){ return (HC.lang === 'id' ? h.bond_reward_id : h.bond_reward_en) || ''; }
function enemyName(e){ return HC.lang === 'id' ? (e.name_id || e.name_en) : e.name_en; }
function gearDef(id){ return (HC.tuning.equipment.items || []).find(g => g.id === id); }
function gearName(g){ return HC.lang === 'id' ? (g.name_id || g.name_en) : g.name_en; }
function relicDef(id){
  return (HC.tuning.relics || []).find(r => r.id === id)
    || ((HC.chaptersData && HC.chaptersData.relics) || []).find(r => r.id === id);
}
function relicName(r){ return HC.lang === 'id' ? (r.name_id || r.name_en) : r.name_en; }
function relicEffect(r){ return HC.lang === 'id' ? (r.effect_id || r.effect_en) : r.effect_en; }
/* ------------------- Relic upgrade +1..+3 (E7 audit #18) ------------------ */
/* Data: tiap relik di tuning.json (6 Ch1) / chapters.json (3 Ch2/3/Final)
   membawa effect_kind + effect_value (level +0) + upgrades[3] berisi
   {level, stat_bonus, effect_value, effect_en/id, cost{gold, materials}}.
   Skala: stat_bonus = base x (1 + 0,5*level); efek numerik naik ~+50%/level.
   PANTANGAN: Hollow Crown revive TETAP 1x/battle 50% HP di semua level
   (effect_value revive = 1, tidak pernah dipakai sebagai pengali) — yang
   naik hanya stat_bonus-nya. Semua efek battle membaca helper di sini,
   bukan angka hardcode level +0. */
function allRelics(){
  return [...(HC.tuning ? HC.tuning.relics : []), ...((HC.chaptersData && HC.chaptersData.relics) || [])];
}
function relicLevel(id){
  if (!HC.save || !HC.save.relicLevels) return 0;
  return Math.max(0, Math.min(MAX_RELIC_LVL, HC.save.relicLevels[id] || 0));
}
/* stat_bonus relik pada level tertentu (+0 = stat_bonus dasar). */
function relicStatBonusAt(id, lvl){
  const r = relicDef(id); if (!r) return {};
  if (!lvl) return r.stat_bonus || {};
  const up = (r.upgrades || [])[lvl - 1];
  return (up && up.stat_bonus) || r.stat_bonus || {};
}
/* Nilai numerik efek relik pada level tertentu (persen / HP / MP / shield).
   Hollow Crown: selalu 1 (jumlah revive — tidak berubah per level). */
function relicEffectValueAt(id, lvl){
  const r = relicDef(id); if (!r) return 0;
  if (!lvl) return r.effect_value != null ? r.effect_value : 0;
  const up = (r.upgrades || [])[lvl - 1];
  return (up && up.effect_value != null) ? up.effect_value : (r.effect_value || 0);
}
/* Teks efek relik pada level tertentu (dwibahasa, dari data). */
function relicEffectTextAt(r, lvl){
  if (!r) return '';
  if (!lvl) return relicEffect(r);
  const up = (r.upgrades || [])[lvl - 1];
  if (!up) return relicEffect(r);
  return HC.lang === 'id' ? (up.effect_id || up.effect_en) : up.effect_en;
}
function statBonusText(sb){
  const names = { hp: 'HP', atk: 'ATK', def: 'DEF', spd: 'SPD', mp: 'MP' };
  return Object.entries(sb || {}).map(([k, v]) => (names[k] || k) + ' +' + v).join('  ');
}
/* Biaya naik ke level berikutnya (level saat ini + 1), atau null bila sudah +3. */
function relicUpgradeCost(id){
  const r = relicDef(id); if (!r) return null;
  const lvl = relicLevel(id);
  if (lvl >= MAX_RELIC_LVL) return null;
  const up = (r.upgrades || [])[lvl];
  return up ? (up.cost || { gold: 0, materials: {} }) : null;
}
/* Daftar kekurangan upgrade: [{id, need, have}] + kekurangan gold. Kosong = bisa. */
function relicUpgradeMissing(id){
  const cost = relicUpgradeCost(id);
  if (!cost) return [{ id: 'max', need: 1, have: 0 }];
  const miss = [];
  for (const [mid, need] of Object.entries(cost.materials || {})){
    const have = materialCount(mid);
    if (have < need) miss.push({ id: mid, need, have });
  }
  if (HC.save && HC.save.gold < (cost.gold || 0))
    miss.push({ id: 'gold', need: cost.gold || 0, have: HC.save.gold });
  return miss;
}
function relicCanUpgrade(id){ return relicUpgradeCost(id) != null && relicUpgradeMissing(id).length === 0; }
/* Naikkan 1 level relik. Validasi dulu, potong sesudahnya — bila bahan/gold
   kurang atau sudah +3, TIDAK ADA yang berkurang. Berhasil: level +1,
   material + gold berkurang, stats.relicUpgrades +1, persist. */
function doRelicUpgrade(id){
  const r = relicDef(id);
  if (!r) return { ok: false, reason: 'no-relic' };
  if (relicLevel(id) >= MAX_RELIC_LVL) return { ok: false, reason: 'maxed' };
  const missing = relicUpgradeMissing(id);
  if (missing.length) return { ok: false, reason: 'lack', missing };
  const cost = relicUpgradeCost(id);
  for (const [mid, need] of Object.entries(cost.materials || {}))
    HC.save.materials[mid] = materialCount(mid) - need;
  HC.save.gold -= (cost.gold || 0);
  HC.save.stats.goldSpent += (cost.gold || 0);
  HC.save.relicLevels[id] = relicLevel(id) + 1;
  HC.save.stats.relicUpgrades = (HC.save.stats.relicUpgrades || 0) + 1;
  persist();
  return { ok: true, level: HC.save.relicLevels[id] };
}
/* Modal detail + upgrade relik (dipakai EquipmentScene & BagScene).
   Menampilkan: nama + level, stat sekarang → berikutnya, efek sekarang →
   berikutnya, biaya (have/need, merah bila kurang), tombol Upgrade
   (nonaktif + alasan bila bahan kurang / sudah +3), tombol Tutup.
   Upgrade selalu lewat uiConfirm; onDone dipanggil setelah upgrade sukses
   (pemanggil me-restart scene-nya). */
function showRelicUpgradeModal(s, relicId, onDone){
  const rd = relicDef(relicId); if (!rd) return;
  const W = SW(s), H = SH(s);
  const lvl = relicLevel(relicId);
  const maxed = lvl >= MAX_RELIC_LVL;
  const cost = maxed ? null : relicUpgradeCost(relicId);
  const missing = maxed ? [] : relicUpgradeMissing(relicId);
  const afford = !maxed && missing.length === 0;
  const holder = Object.keys(HC.save.relicEquipped).find(hid => HC.save.relicEquipped[hid] === relicId);
  const w = Math.min(W - 32, 480);
  const h = Math.min(H - 48, 400);
  const px = (W - w) / 2, py = (H - h) / 2;
  const tx = px + 20, tw = w - 40;
  const c = s.add.container(0, 0).setDepth(900);
  const dim = s.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0, 0).setInteractive();
  const panel = uiPanel(s, px, py, w, h);
  const title = s.add.text(W / 2, py + 14, relicName(rd) + ' +' + lvl, { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: '20px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0);
  const holderTxt = s.add.text(W / 2, py + 44, holder
    ? T('wornBy') + ': ' + heroDef(holder).name
    : T('notEquipped'), { fontFamily: 'Cinzel, Georgia, serif', fontSize: '12.5px',
    color: holder ? '#7ee081' : COLORS.textDim }).setOrigin(0.5, 0);
  let y = py + 70;
  const extra = []; // teks biaya dibuat dinamis — harus ikut container modal supaya ikut hancur saat ditutup
  const statLine = (maxed ? statBonusText(relicStatBonusAt(relicId, lvl)) + '  ·  ' + T('maxed')
    : statBonusText(relicStatBonusAt(relicId, lvl)) + '  →  ' + statBonusText(relicStatBonusAt(relicId, lvl + 1)));
  const stT = s.add.text(tx, y, statLine, { fontFamily: 'Cinzel, Georgia, serif', fontSize: '14px',
    fontStyle: 'bold', color: COLORS.text, wordWrap: { width: tw } }).setOrigin(0, 0);
  y += Math.max(22, stT.height + 6);
  const effLine = maxed ? relicEffectTextAt(rd, lvl)
    : relicEffectTextAt(rd, lvl) + '  →  ' + relicEffectTextAt(rd, lvl + 1);
  const efT = s.add.text(tx, y, effLine, { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13.5px',
    color: COLORS.textDim, wordWrap: { width: tw } }).setOrigin(0, 0);
  y += Math.max(22, efT.height + 10);
  const costTitle = s.add.text(tx, y, maxed ? T('relicMaxed') : T('relicCostTo') + ' +' + (lvl + 1) + ':',
    { fontFamily: 'Cinzel, Georgia, serif', fontSize: '14px', fontStyle: 'bold',
    color: maxed ? COLORS.textDim : COLORS.goldLight }).setOrigin(0, 0);
  y += 24;
  if (!maxed && cost){
    for (const [mid, need] of Object.entries(cost.materials || {})){
      const md = materialDef(mid);
      const have = materialCount(mid);
      const ok = have >= need;
      extra.push(s.add.text(tx, y, (md ? md.icon + ' ' + materialName(md) : mid) + '  ' + have + '/' + need,
        { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13.5px', fontStyle: 'bold',
        color: ok ? COLORS.text : '#ff6b6b' }).setOrigin(0, 0));
      y += 21;
    }
    const gOk = HC.save.gold >= (cost.gold || 0);
    extra.push(s.add.text(tx, y, '● ' + T('gold') + '  ' + HC.save.gold + '/' + (cost.gold || 0) + 'g',
      { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13.5px', fontStyle: 'bold',
      color: gOk ? COLORS.text : '#ff6b6b' }).setOrigin(0, 0));
    y += 21;
    if (!afford){
      const missTxt = missing.map(m2 => {
        if (m2.id === 'gold') return T('gold') + ' ×' + (m2.need - m2.have);
        const md = materialDef(m2.id);
        return (md ? materialName(md) : m2.id) + ' ×' + (m2.need - m2.have);
      }).join(', ');
      const rsT = s.add.text(tx, y, T('craftNeed') + ': ' + missTxt,
        { fontFamily: 'Cinzel, Georgia, serif', fontSize: '12.5px', fontStyle: 'bold',
        color: '#ff6b6b', wordWrap: { width: tw } }).setOrigin(0, 0);
      extra.push(rsT);
      y += Math.max(20, rsT.height + 4);
    }
  }
  const upB = uiButton(s, W / 2, py + h - 78, Math.min(w - 40, 300), 46,
    maxed ? T('maxed') : T('relicUpgrade') + ' → +' + (lvl + 1), () => {
      if (!relicCanUpgrade(relicId)){ uiToast(s, T('craftLackMat')); return; }
      const msg = (HC.lang === 'id' ? 'Upgrade ' : 'Upgrade ') + relicName(rd) + ' +' + lvl + ' → +' + (lvl + 1) + '?';
      uiConfirm(s, msg, () => {
        const res = doRelicUpgrade(relicId);
        if (!res.ok){ uiToast(s, T('craftLackMat')); return; }
        AudioMan.sfx(s, 'sfx-coin');
        uiToast(s, T('relicUpgraded') + ' +' + res.level + ' — ' + relicName(rd));
        c.destroy();
        if (onDone) onDone();
      });
    }, { fontSize: 15, disabled: !afford });
  const closeB = uiButton(s, W / 2, py + h - 28, 140, 40, T('close'), () => c.destroy(), { fontSize: 14 });
  c.add([dim, panel, title, holderTxt, stT, efT, costTitle, ...extra, upB, closeB]);
  dim.on('pointerdown', () => c.destroy());
}
/* ---------------- Skill Enhancement +1..+3 (E7 audit #23) ---------------- */
/* Data: data/tuning.json `skill_enhance` (max_level 3, potency +10%/level,
   MP -1 di Lv2, cooldown -1 di Lv3 bila base CD>0 — bila CD 0, MP -1 lagi;
   durasi skill buffDef/debuff 2 -> 3 giliran mulai Lv2; biaya per rarity).
   Fallback di sini sama dengan JSON, supaya game tetap jalan bila
   tuning.json gagal dimuat. Potency berlaku untuk SEMUA angka skill:
   multiplier damage/heal, mult2 multiRandom, shield, buffPct, evasionPct,
   regenPct, revivePct; mpGain +1/level. Efek dibaca kode battle lewat
   helper di sini (skillLevel / skillPotency / skillEffMpCost /
   skillEffCooldown / skillDuration) — bukan angka hardcode Lv0. */
function skillEnhanceCfg(){
  return (HC.tuning && HC.tuning.skill_enhance) || {
    max_level: 3, potency_per_level: 0.10, mp_discount_level: 2,
    cooldown_discount_level: 3, duration_bonus_level: 2,
    cost_by_rarity: {
      N: { material: 'thornwood', levels: [{ gold: 40, materials: { 'thornwood': 2, 'dawn-ore': 1 } }, { gold: 80, materials: { 'thornwood': 4, 'dawn-ore': 2 } }, { gold: 150, materials: { 'thornwood': 6, 'dawn-ore': 3 } }] },
      R: { material: 'thornwood', levels: [{ gold: 60, materials: { 'thornwood': 3, 'dawn-ore': 2 } }, { gold: 120, materials: { 'thornwood': 5, 'dawn-ore': 3 } }, { gold: 220, materials: { 'thornwood': 8, 'dawn-ore': 4 } }] },
      SR: { material: 'ember-coal', levels: [{ gold: 100, materials: { 'ember-coal': 3, 'dawn-ore': 2 } }, { gold: 200, materials: { 'ember-coal': 6, 'dawn-ore': 3 } }, { gold: 350, materials: { 'ember-coal': 9, 'dawn-ore': 5 } }] },
      SSR: { material: 'frost-crystal', levels: [{ gold: 150, materials: { 'frost-crystal': 4, 'dawn-ore': 2 } }, { gold: 300, materials: { 'frost-crystal': 8, 'dawn-ore': 4 } }, { gold: 500, materials: { 'frost-crystal': 12, 'dawn-ore': 6 } }] },
      UR: { material: 'void-shard', levels: [{ gold: 200, materials: { 'void-shard': 4, 'dawn-ore': 2 } }, { gold: 400, materials: { 'void-shard': 8, 'dawn-ore': 4 } }, { gold: 650, materials: { 'void-shard': 12, 'dawn-ore': 6 } }] },
    },
  };
}
function skillLevelsFor(heroId){
  if (!HC.save || !HC.save.skillLevels) return [0, 0];
  const a = HC.save.skillLevels[heroId];
  return Array.isArray(a) ? a : [0, 0];
}
function skillLevel(heroId, idx){
  const a = skillLevelsFor(heroId);
  return Math.max(0, Math.min(MAX_SKILL_LVL, a[idx] || 0));
}
/* Pengali potency pada level tertentu: +10% per level. */
function skillPotency(lvl){
  const cfg = skillEnhanceCfg();
  return 1 + (cfg.potency_per_level != null ? cfg.potency_per_level : 0.10) * (lvl || 0);
}
/* Diskon MP: -1 di Lv2; bila base cooldown 0, Lv3 memberi -1 lagi. */
function skillEffMpCost(heroId, sk, idx){
  const lvl = skillLevel(heroId, idx);
  const cfg = skillEnhanceCfg();
  let c = sk.mp_cost || 0;
  if (lvl >= (cfg.mp_discount_level || 2)) c -= 1;
  if (lvl >= (cfg.cooldown_discount_level || 3) && !(sk.cooldown > 0)) c -= 1;
  return Math.max(1, c);
}
/* Cooldown efektif: -1 di Lv3 bila base cooldown > 0. */
function skillEffCooldown(heroId, sk, idx){
  const lvl = skillLevel(heroId, idx);
  const cfg = skillEnhanceCfg();
  let c = sk.cooldown || 0;
  if (lvl >= (cfg.cooldown_discount_level || 3) && c > 0) c -= 1;
  return Math.max(0, c);
}
/* Durasi efek (buffDef / debuff, base 2 giliran): +1 mulai Lv2. */
function skillDuration(base, lvl){
  const cfg = skillEnhanceCfg();
  return (base || 2) + (lvl >= (cfg.duration_bonus_level || 2) ? 1 : 0);
}
/* Angka efek skill pada level tertentu — {label, now, next} untuk UI.
   now = nilai pada lvl, next = nilai pada lvl+1 (null bila sudah +3).
   Angka memakai potency; durasi memakai skillDuration; mpGain +1/level. */
function skillEffectAt(sk, lvl){
  const id = HC.lang === 'id';
  const pot = skillPotency;
  const pct = (x) => Math.round(x * 100) + '%';
  const dur = (l) => skillDuration(2, l) + (id ? ' giliran' : ' turns');
  const nxt = (fn) => lvl >= MAX_SKILL_LVL ? null : fn(lvl + 1);
  switch (sk.type){
    case 'dmg': return { label: 'Dmg', now: pct((sk.multiplier || 1) * pot(lvl)), next: nxt(l => pct((sk.multiplier || 1) * pot(l))) };
    case 'aoe': return { label: id ? 'Dmg semua' : 'Dmg all', now: pct((sk.multiplier || 1) * pot(lvl)), next: nxt(l => pct((sk.multiplier || 1) * pot(l))) };
    case 'drain': return { label: id ? 'Dmg+serap' : 'Dmg+drain', now: pct((sk.multiplier || 1) * pot(lvl)), next: nxt(l => pct((sk.multiplier || 1) * pot(l))) };
    case 'multiRandom': { const fx = sk.effects || {}; return { label: id ? 'Dmg acak ×' + (fx.hits || 2) : 'Random dmg ×' + (fx.hits || 2), now: pct((fx.mult2 || 1.2) * pot(lvl)), next: nxt(l => pct((fx.mult2 || 1.2) * pot(l))) }; }
    case 'heal': return { label: 'Heal', now: pct((sk.multiplier || 0) * pot(lvl)), next: nxt(l => pct((sk.multiplier || 0) * pot(l))) };
    case 'healBuff': case 'cleanseHeal': return { label: 'Heal+', now: pct((sk.multiplier || 0) * pot(lvl)), next: nxt(l => pct((sk.multiplier || 0) * pot(l))) };
    case 'healParty': return { label: id ? 'Heal party' : 'Heal party', now: pct((sk.multiplier || 0) * pot(lvl)), next: nxt(l => pct((sk.multiplier || 0) * pot(l))) };
    case 'ward': case 'shieldSelf': case 'shieldAll': { const fx = sk.effects || {}; const base = fx.shield || sk.shield || (sk.type === 'shieldAll' ? 25 : 30);
      return { label: 'Shield', now: String(Math.round(base * pot(lvl))), next: nxt(l => String(Math.round(base * pot(l)))) }; }
    case 'buffAtk': { const fx = sk.effects || {}; return { label: 'ATK+', now: pct((fx.buffPct || 0.3) * pot(lvl)), next: nxt(l => pct((fx.buffPct || 0.3) * pot(l))) }; }
    case 'buffSpd': { const fx = sk.effects || {}; return { label: 'SPD+', now: pct((fx.buffPct || 0.25) * pot(lvl)), next: nxt(l => pct((fx.buffPct || 0.25) * pot(l))) }; }
    case 'evasion': case 'evasionSelf': { const fx = sk.effects || {}; return { label: id ? 'Evasion' : 'Evasion', now: pct((fx.evasionPct || 0.25) * pot(lvl)), next: nxt(l => pct((fx.evasionPct || 0.25) * pot(l))) }; }
    case 'buffDefParty': case 'buffDefSelf': return { label: 'DEF↑', now: dur(lvl), next: nxt(l => dur(l)) };
    case 'debuffAll': return { label: 'DEF↓ SPD↓', now: dur(lvl), next: nxt(l => dur(l)) };
    case 'debuffSpdOne': return { label: 'SPD↓', now: dur(lvl), next: nxt(l => dur(l)) };
    case 'regenParty': case 'regenOne': case 'cleanseRegen': { const fx = sk.effects || {}; return { label: 'Regen', now: pct((fx.regenPct || 0.08) * pot(lvl)), next: nxt(l => pct((fx.regenPct || 0.08) * pot(l))) }; }
    case 'mpParty': { const fx = sk.effects || {}; return { label: 'MP+', now: String((fx.mpGain || 5) + lvl), next: nxt(l => String((fx.mpGain || 5) + l)) }; }
    case 'cleanse': return { label: 'Cleanse', now: '✓', next: null };
    case 'revive': { const fx = sk.effects || {}; return { label: 'Revive', now: pct((fx.revivePct || 0.6) * pot(lvl)), next: nxt(l => pct((fx.revivePct || 0.6) * pot(l))) }; }
    default: return { label: heroDesc(sk), now: '', next: null };
  }
}
/* Baris ringkas untuk tab SKILL — SATU baris di 390px (lebar panel ~326px):
   "Dmg 150%→165% · 8 MP · ⬆Lv1 ❄4 · ⛏2 · 150g" (atau "… · MAX" bila +3).
   CD sengaja tidak ditulis di baris (ada di modal + tombol battle); durasi
   ditulis ringkas "2→3" (satuan giliran ada di modal). */
function skillRowText(heroId, sk, idx){
  const lvl = skillLevel(heroId, idx);
  const eff = skillEffectAt(sk, lvl);
  const isDur = /giliran|turns/.test(eff.now || '');
  let effTxt;
  if (isDur){
    const n0 = parseInt(eff.now, 10);
    const n1 = eff.next != null ? parseInt(eff.next, 10) : null;
    effTxt = eff.label + ' ' + n0 + (n1 != null ? '→' + n1 : '');
  } else {
    effTxt = eff.next != null ? eff.label + ' ' + eff.now + '→' + eff.next : eff.label + ' ' + eff.now;
  }
  const mpTxt = skillEffMpCost(heroId, sk, idx) + ' MP';
  if (lvl >= MAX_SKILL_LVL) return effTxt + ' · ' + mpTxt + ' · MAX';
  const cost = skillUpgradeCost(heroId, idx);
  const costTxt = cost ? costShort(cost) : '';
  return effTxt + ' · ' + mpTxt + ' · ⬆Lv' + (lvl + 1) + ' ' + costTxt;
}
function costShort(cost){
  const parts = [];
  for (const [mid, need] of Object.entries(cost.materials || {})){
    const md = materialDef(mid);
    parts.push((md ? md.icon : '') + need);
  }
  parts.push((cost.gold || 0) + 'g');
  return parts.join(' · ');
}
/* Biaya naik ke level berikutnya (level saat ini + 1), atau null bila +3. */
function skillUpgradeCost(heroId, idx){
  const hero = heroDef(heroId); if (!hero) return null;
  const lvl = skillLevel(heroId, idx);
  if (lvl >= MAX_SKILL_LVL) return null;
  const cfg = skillEnhanceCfg();
  const byR = (cfg.cost_by_rarity || {})[hero.rarity];
  if (!byR || !byR.levels || !byR.levels[lvl]) return null;
  return byR.levels[lvl];
}
/* Daftar kekurangan upgrade: [{id, need, have}] + kekurangan gold. Kosong = bisa. */
function skillUpgradeMissing(heroId, idx){
  const cost = skillUpgradeCost(heroId, idx);
  if (!cost) return [{ id: 'max', need: 1, have: 0 }];
  const miss = [];
  for (const [mid, need] of Object.entries(cost.materials || {})){
    const have = materialCount(mid);
    if (have < need) miss.push({ id: mid, need, have });
  }
  if (HC.save && HC.save.gold < (cost.gold || 0))
    miss.push({ id: 'gold', need: cost.gold || 0, have: HC.save.gold });
  return miss;
}
function skillCanUpgrade(heroId, idx){ return skillUpgradeCost(heroId, idx) != null && skillUpgradeMissing(heroId, idx).length === 0; }
/* Naikkan 1 level skill. Validasi dulu, potong sesudahnya — bila bahan/gold
   kurang atau sudah +3, TIDAK ADA yang berkurang. Berhasil: level +1,
   material + gold berkurang, stats.skillUpgrades +1, persist. */
function doSkillUpgrade(heroId, idx){
  const hero = heroDef(heroId);
  if (!hero || !hero.skills || !hero.skills[idx]) return { ok: false, reason: 'no-skill' };
  if (skillLevel(heroId, idx) >= MAX_SKILL_LVL) return { ok: false, reason: 'maxed' };
  const missing = skillUpgradeMissing(heroId, idx);
  if (missing.length) return { ok: false, reason: 'lack', missing };
  const cost = skillUpgradeCost(heroId, idx);
  for (const [mid, need] of Object.entries(cost.materials || {}))
    HC.save.materials[mid] = materialCount(mid) - need;
  HC.save.gold -= (cost.gold || 0);
  HC.save.stats.goldSpent += (cost.gold || 0);
  const arr = skillLevelsFor(heroId).slice();
  while (arr.length <= idx) arr.push(0);
  arr[idx] = skillLevel(heroId, idx) + 1;
  HC.save.skillLevels[heroId] = arr;
  HC.save.stats.skillUpgrades = (HC.save.stats.skillUpgrades || 0) + 1;
  persist();
  return { ok: true, level: arr[idx] };
}
/* Modal perayaan naik rank Ikatan (v3.6 C, dipakai HubScene saat pemain
   kembali ke Tavern). Menampilkan semua naik rank yang tertunda: nama
   pasangan, rank baru + tingkat, hadiah rank bila ada yang terbuka, dan
   1 baris dialog reuse bond_dialogue hero pertama pasangan itu.
   Konten scene bond lama TIDAK ditulis ulang — hanya 1 baris yang
   dipakai ulang sebagai kutipan perayaan. */
function showBondRankUpModal(s, ups){
  if (!ups || !ups.length) return;
  const W = SW(s), H = SH(s);
  const w = Math.min(W - 32, 480);
  // Kelompokkan kenaikan per pasangan: satu pasangan yang melompat 2 rank
  // (mis. Lv1→3 setelah 5 menang bersama) tampil 1 baris, bukan 2 —
  // tanpa ini 6 pasangan × 2 rank = 12 entri meluber keluar panel dan
  // teks tertutup tombol TUTUP (ditemukan di screenshot v36c-rankup-modal).
  // Batas grup per modal menurut tinggi layar (5 portrait / 3 landscape);
  // sisanya dikembalikan ke antrean supaya tetap dirayakan berikut-nya.
  const byPair = new Map();
  for (const u of ups){
    const p = affinityPairById(u.pair);
    if (!p) continue;
    let g = byPair.get(u.pair);
    if (!g){ g = { pair: p, to: u.to, from: u.from, rewardRanks: [], entries: [] }; byPair.set(u.pair, g); }
    g.to = Math.max(g.to, u.to); g.from = Math.min(g.from, u.from);
    g.entries.push(u);
    if ([3, 5, 7, 10].includes(u.to)) g.rewardRanks.push(u.to);
  }
  const groups = [...byPair.values()];
  const maxGroups = H >= 700 ? 5 : 3;
  const shown = groups.slice(0, maxGroups);
  const rest = groups.slice(maxGroups);
  if (rest.length){
    const restEntries = rest.flatMap(g => g.entries);
    HC.pendingBondRankUps = [...restEntries, ...(HC.pendingBondRankUps || [])];
  }
  const lines = [];
  for (const g of shown){
    const p = g.pair;
    const tier = bondTierFor(p, p.a);
    lines.push({ txt: '♥ ' + affinityPairName(p) + '  →  ' + T('bondRank') + ' ' + g.to + ' · ' + bondTierName(tier),
      color: COLORS.goldLight, bold: true });
    for (const rr of g.rewardRanks){
      const extra = rr === 10
        ? bondPassiveName(bondPassiveKind(p.id))
        : bondRewardName(rr);
      lines.push({ txt: '★ ' + T('bondRewardAt') + ' ' + rr + ': ' + extra, color: COLORS.text });
    }
    const h = heroDef(p.a);
    const dlg = (h && h.bond_dialogue) || [];
    const mine = dlg.find(d => d.who === p.a) || dlg[0];
    if (mine){
      const txt = HC.lang === 'id' ? mine.id : mine.en;
      if (txt) lines.push({ txt: h.name + ': "' + txt + '"', color: COLORS.textDim });
    }
  }
  if (rest.length){
    lines.push({ txt: '… ' + (HC.lang === 'id'
      ? 'dan ' + rest.length + ' pasangan lagi naik Ikatan (dirayakan setelah ini).'
      : 'and ' + rest.length + ' more pairs grew closer (celebrated next).'), color: COLORS.textDim });
  }
  if (!lines.length) return;
  const h = Math.min(H - 48, 150 + lines.length * 30);
  const px = (W - w) / 2, py = (H - h) / 2;
  const c = s.add.container(0, 0).setDepth(900);
  const dim = s.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0, 0).setInteractive();
  const panel = uiPanel(s, px, py, w, h);
  const title = s.add.text(W / 2, py + 14, '♥  ' + T('bondRankUp'), { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: '22px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0);
  c.add([dim, panel, title]);
  let y = py + 56;
  for (const ln of lines){
    const t = s.add.text(px + 20, y, ln.txt, { fontFamily: 'Cinzel, Georgia, serif',
      fontSize: ln.bold ? '15px' : '13.5px', fontStyle: ln.bold ? 'bold' : 'normal',
      color: ln.color, wordWrap: { width: w - 40 } }).setOrigin(0, 0);
    c.add(t);
    y += Math.max(22, Math.ceil(t.height) + 4);
  }
  // Tutup → bila antrean masih ada (sisa grup), rayakan berikut-nya
  // setelah 500 ms (bila pemain masih di Tavern; bila sudah pergi, jam
  // scene mati dan antrean tampil saat kembali ke Tavern).
  const closeModal = () => {
    HC._bondRankUpModalOpen = false;
    c.destroy();
    if (HC.pendingBondRankUps && HC.pendingBondRankUps.length){
      s.time.delayedCall(500, () => {
        if (s.scene && s.scene.isActive() && HC.pendingBondRankUps.length){
          showBondRankUpModal(s, HC.pendingBondRankUps.splice(0));
        }
      });
    }
  };
  const closeB = uiButton(s, W / 2, py + h - 32, 150, 44, T('close'), closeModal, { fontSize: 15 });
  c.add(closeB);
  dim.on('pointerdown', closeModal);
  HC._bondRankUpModalOpen = true;
  s._bondRankUpModal = c;
}
/* Modal detail pasangan Ikatan (v3.6 C, dipakai tab ♥ Affinity Detail
   Hero). Menampilkan: nama + deskripsi pasangan, rank + tingkat + progres
   poin, bonus elemen (bila B/A), daftar hadiah rank 3/5/7/10 (✓/🔒),
   catatan partner Sumpah, dan tombol Momen Ikatan (+15 poin, maks 2/hari).
   Setelah Momen berhasil, isi modal berganti jadi 1–2 baris dialog reuse
   bond_dialogue + hasil poin (dan naik rank bila ada). onDone dipanggil
   saat modal ditutup (pemanggil me-restart scene-nya). */
function showBondPairModal(s, heroId, pair, onDone){
  if (!pair) return;
  const W = SW(s), H = SH(s);
  const other = heroDef(pair.a === heroId ? pair.b : pair.a);
  const w = Math.min(W - 32, 480);
  const h = Math.min(H - 48, 440);
  const px = (W - w) / 2, py = (H - h) / 2;
  const tx = px + 20, tw = w - 40;
  const c = s.add.container(0, 0).setDepth(900);
  const dim = s.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0, 0).setInteractive();
  const panel = uiPanel(s, px, py, w, h);
  const title = s.add.text(W / 2, py + 14, '♥ ' + affinityPairName(pair), { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: '20px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0);
  c.add([dim, panel, title]);
  let bodyObjs = [];
  const renderBody = (items) => {
    for (const o of bodyObjs) o.destroy();
    bodyObjs = [];
    let y = py + 52;
    for (const it of items){
      const t = s.add.text(tx, y, it.txt, { fontFamily: 'Cinzel, Georgia, serif',
        fontSize: (it.size || 13.5) + 'px', fontStyle: it.bold ? 'bold' : 'normal',
        color: it.color || COLORS.text, wordWrap: { width: tw } }).setOrigin(0, 0);
      c.add(t);
      bodyObjs.push(t);
      y += Math.max(20, Math.ceil(t.height) + 4);
    }
    return y;
  };
  const rank = bondRank(pair.id);
  const tier = bondTierFor(pair, heroId);
  const pts = bondPointsFor(pair.id);
  const toNext = bondPointsToNext(pair.id);
  const ebTxt = bondElementBonusText(pair, heroId);
  const items = [
    { txt: affinityPairDesc(pair), color: COLORS.textDim, size: 12.5 },
    { txt: T('bondRank') + ' ' + rank + ' · ' + bondTierName(tier)
      + (rank >= 10 ? '' : '  ·  ' + pts + ' ' + T('bondPoints') + ' / ' + (pts + toNext)
        + '  →  Lv' + (rank + 1)), color: COLORS.goldLight, bold: true, size: 14 },
  ];
  if (ebTxt) items.push({ txt: (HC.lang === 'id' ? 'Bonus elemen (' + bondTierName(tier) + '): ' : 'Element bonus (' + bondTierName(tier) + '): ') + ebTxt, color: COLORS.text });
  else if (tier === 'C') items.push({ txt: HC.lang === 'id'
    ? 'Bonus elemen terbuka di tingkat Akrab (Lv 4).'
    : 'Element bonus unlocks at Close (Lv 4).', color: COLORS.textDim });
  items.push({ txt: T('bondRewardAt') + ':', color: COLORS.goldLight, bold: true });
  for (const r of [3, 5, 7, 10]){
    const open = rank >= r;
    const extra = r === 10 ? ' — ' + bondPassiveName(bondPassiveKind(pair.id)) : '';
    items.push({ txt: (open ? '✓ ' : '🔒 ') + 'Lv ' + r + ' — ' + bondRewardName(r) + extra,
      color: open ? COLORS.text : COLORS.textDim });
  }
  if (rank >= 8 && tier === 'B') items.push({ txt: 'ⓘ ' + T('bondCappedB'), color: COLORS.textDim });
  if (rank >= 8 && tier === 'A') items.push({ txt: '★ ' + T('bondTierA') + ' — ' + (other ? other.name : ''), color: COLORS.goldLight, bold: true });
  renderBody(items);
  const bothOwned = !!(HC.save && HC.save.owned[pair.a] && HC.save.owned[pair.b]);
  const left = bondMomentsLeft();
  const momentLabel = !bothOwned ? '♥ ' + T('bondMoment')
    : left <= 0 ? '♥ ' + T('bondMoment') + ' (2/2)'
    : '♥ ' + T('bondMoment') + ' · +15 ' + T('bondPoints') + ' (' + (bondMomentsUsed()) + '/2)';
  // Dua tombol sebaris DI DALAM panel: dulu posisinya memakai W/2 ± 108
  // dengan lebar 200/130 — di portrait 390 tombol Momen berpusat di x=87
  // sehingga tepinya di x=-13 (terpotong layar, terlihat di screenshot
  // v36c-pair-modal). Sekarang baris tombol dihitung dari px/w panel.
  const pbw1 = 200, pbw2 = 130, pgap = 12;
  const px0 = px + (w - (pbw1 + pgap + pbw2)) / 2;
  const momentB = uiButton(s, px0 + pbw1 / 2, py + h - 40, pbw1, 44, momentLabel, () => {
    const r = doBondMoment(pair.id);
    if (!r.ok){
      uiToast(s, r.reason === 'daily-cap' ? T('bondMomentCap')
        : r.reason === 'not-owned' ? T('bondMomentNeedOwned') : T('bondMomentCap'));
      return;
    }
    s._bondMomentResult = r;
    const res = r.lines.map(l => ({ txt: l, color: COLORS.text }));
    res.push({ txt: '', color: COLORS.text });
    res.push({ txt: '+15 ' + T('bondPoints') + '  ·  ' + affinityPairName(pair) + ' → ' + pts + ' + 15 = ' + bondPointsFor(pair.id) + ' ' + T('bondPoints'), color: COLORS.goldLight, bold: true });
    if (r.rankUp) res.push({ txt: '♥ ' + T('bondRankUp') + ' → ' + T('bondRank') + ' ' + r.rankUp.to + '!', color: COLORS.goldLight, bold: true });
    renderBody(res);
    momentB.destroy();
    AudioMan.sfx(s, 'sfx-heal');
  }, { fontSize: 13, disabled: !bothOwned || left <= 0 });
  const closeB = uiButton(s, px0 + pbw1 + pgap + pbw2 / 2, py + h - 40, pbw2, 44, T('close'), () => {
    c.destroy();
    if (onDone) onDone();
  }, { fontSize: 15, fill: 0x141b36 }).setDepth(10);
  c.add([momentB, closeB]);
  dim.on('pointerdown', () => { c.destroy(); if (onDone) onDone(); });
  if (!bothOwned || left <= 0){
    const note = s.add.text(W / 2, py + h - 76, !bothOwned ? T('bondMomentNeedOwned') : T('bondMomentCap'),
      { fontFamily: 'Cinzel, Georgia, serif', fontSize: '12px', color: COLORS.textDim,
        wordWrap: { width: tw }, align: 'center' }).setOrigin(0.5, 0);
    c.add(note);
    bodyObjs.push(note);
  }
}
/* Modal detail + upgrade skill (dipakai tab SKILL Detail Hero).
   Menampilkan: nama + level, deskripsi, efek sekarang → berikutnya,
   MP/CD sekarang → berikutnya, biaya (have/need, merah bila kurang),
   tombol Upgrade (nonaktif + alasan bila bahan kurang / sudah +3),
   tombol Tutup. Upgrade selalu lewat uiConfirm; onDone dipanggil setelah
   upgrade sukses (pemanggil me-restart scene-nya). */
function showSkillUpgradeModal(s, heroId, idx, onDone){
  const hero = heroDef(heroId); if (!hero || !hero.skills[idx]) return;
  const sk = hero.skills[idx];
  const W = SW(s), H = SH(s);
  const lvl = skillLevel(heroId, idx);
  const maxed = lvl >= MAX_SKILL_LVL;
  const cost = maxed ? null : skillUpgradeCost(heroId, idx);
  const missing = maxed ? [] : skillUpgradeMissing(heroId, idx);
  const afford = !maxed && missing.length === 0;
  const eff = skillEffectAt(sk, lvl);
  const w = Math.min(W - 32, 480);
  const h = Math.min(H - 48, 400);
  const px = (W - w) / 2, py = (H - h) / 2;
  const tx = px + 20, tw = w - 40;
  const c = s.add.container(0, 0).setDepth(900);
  const dim = s.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0, 0).setInteractive();
  const panel = uiPanel(s, px, py, w, h);
  const title = s.add.text(W / 2, py + 14, sk.name + '  Lv' + lvl, { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: '20px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0);
  const sub = s.add.text(W / 2, py + 44, hero.name + ' · ' + hero.rarity, { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: '12.5px', color: COLORS.textDim }).setOrigin(0.5, 0);
  let y = py + 70;
  const extra = [];
  const dsT = s.add.text(tx, y, heroDesc(sk), { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13.5px',
    color: COLORS.textDim, wordWrap: { width: tw } }).setOrigin(0, 0);
  y += Math.max(22, dsT.height + 8);
  const effLine = maxed ? eff.label + ' ' + eff.now + '  ·  ' + T('skillMaxed')
    : eff.label + ' ' + eff.now + '  →  ' + eff.next;
  const efT = s.add.text(tx, y, effLine, { fontFamily: 'Cinzel, Georgia, serif', fontSize: '14px',
    fontStyle: 'bold', color: COLORS.text, wordWrap: { width: tw } }).setOrigin(0, 0);
  y += Math.max(22, efT.height + 6);
  const mpNow = skillEffMpCost(heroId, sk, idx) + ' MP' + (sk.cooldown ? ' · CD ' + skillEffCooldown(heroId, sk, idx) : '');
  const mpNext = skillEffMpCostAt(heroId, sk, idx, lvl + 1) + ' MP' + (sk.cooldown ? ' · CD ' + skillEffCooldownAt(heroId, sk, idx, lvl + 1) : '');
  const mpLine = maxed ? mpNow : (mpNow === mpNext ? mpNow : mpNow + '  →  ' + mpNext);
  const mpT = s.add.text(tx, y, mpLine, { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13.5px',
    color: COLORS.text, wordWrap: { width: tw } }).setOrigin(0, 0);
  y += Math.max(22, mpT.height + 10);
  const costTitle = s.add.text(tx, y, maxed ? T('skillMaxed') : T('skillCostTo') + ' Lv' + (lvl + 1) + ':',
    { fontFamily: 'Cinzel, Georgia, serif', fontSize: '14px', fontStyle: 'bold',
    color: maxed ? COLORS.textDim : COLORS.goldLight }).setOrigin(0, 0);
  y += 24;
  if (!maxed && cost){
    for (const [mid, need] of Object.entries(cost.materials || {})){
      const md = materialDef(mid);
      const have = materialCount(mid);
      const ok = have >= need;
      extra.push(s.add.text(tx, y, (md ? md.icon + ' ' + materialName(md) : mid) + '  ' + have + '/' + need,
        { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13.5px', fontStyle: 'bold',
        color: ok ? COLORS.text : '#ff6b6b' }).setOrigin(0, 0));
      y += 21;
    }
    const gOk = HC.save.gold >= (cost.gold || 0);
    extra.push(s.add.text(tx, y, '● ' + T('gold') + '  ' + HC.save.gold + '/' + (cost.gold || 0) + 'g',
      { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13.5px', fontStyle: 'bold',
      color: gOk ? COLORS.text : '#ff6b6b' }).setOrigin(0, 0));
    y += 21;
    if (!afford){
      const missTxt = missing.map(m2 => {
        if (m2.id === 'gold') return T('gold') + ' ×' + (m2.need - m2.have);
        const md = materialDef(m2.id);
        return (md ? materialName(md) : m2.id) + ' ×' + (m2.need - m2.have);
      }).join(', ');
      const rsT = s.add.text(tx, y, T('craftNeed') + ': ' + missTxt,
        { fontFamily: 'Cinzel, Georgia, serif', fontSize: '12.5px', fontStyle: 'bold',
        color: '#ff6b6b', wordWrap: { width: tw } }).setOrigin(0, 0);
      extra.push(rsT);
      y += Math.max(20, rsT.height + 4);
    }
  }
  const upB = uiButton(s, W / 2, py + h - 78, Math.min(w - 40, 300), 46,
    maxed ? T('skillMaxed') : T('skillUpgrade') + ' → Lv' + (lvl + 1), () => {
      if (!skillCanUpgrade(heroId, idx)){ uiToast(s, T('craftLackMat')); return; }
      const msg = (HC.lang === 'id' ? 'Upgrade ' : 'Upgrade ') + sk.name + ' Lv' + lvl + ' → Lv' + (lvl + 1) + '?';
      uiConfirm(s, msg, () => {
        const res = doSkillUpgrade(heroId, idx);
        if (!res.ok){ uiToast(s, T('craftLackMat')); return; }
        AudioMan.sfx(s, 'sfx-coin');
        uiToast(s, T('skillUpgraded') + ' Lv' + res.level + ' — ' + sk.name);
        c.destroy();
        if (onDone) onDone();
      });
    }, { fontSize: 15, disabled: !afford });
  const closeB = uiButton(s, W / 2, py + h - 28, 140, 40, T('close'), () => c.destroy(), { fontSize: 14 });
  c.add([dim, panel, title, sub, dsT, efT, mpT, costTitle, ...extra, upB, closeB]);
  dim.on('pointerdown', () => c.destroy());
}
/* MP / cooldown skill pada level target (untuk baris "sekarang → berikut"). */
function skillEffMpCostAt(heroId, sk, idx, lvl){
  let c = sk.mp_cost || 0;
  const cfg = skillEnhanceCfg();
  if (lvl >= (cfg.mp_discount_level || 2)) c -= 1;
  if (lvl >= (cfg.cooldown_discount_level || 3) && !(sk.cooldown > 0)) c -= 1;
  return Math.max(1, c);
}
function skillEffCooldownAt(heroId, sk, idx, lvl){
  let c = sk.cooldown || 0;
  const cfg = skillEnhanceCfg();
  if (lvl >= (cfg.cooldown_discount_level || 3) && c > 0) c -= 1;
  return Math.max(0, c);
}
/* --------------------------- Pair Affinity ------------------------------ */
/* Data di data/affinity.json (13 pasangan, lihat CONTENT-NOTES.md §15).
   DEFINISI (ditetapkan worker ini, 10 Des 2026 — audit E7 #22 mengusulkan
   rank C/B/A + counter battle bersama + save.affinity; tugas mengizinkan
   versi komposisional, jadi yang dibangun adalah versi itu): pasangan hero
   tertentu memberi bonus saat KEDUANYA ada di party battle yang sama.
   TIDAK ada rank, TIDAK ada progres/level affinity, TIDAK ada field save
   baru — bonus murni diturunkan dari komposisi party, jadi save lama tidak
   butuh migrasi apa pun (tidak ada yang bisa hilang).
   ATURAN PENUMPUKAN (greedy matching, urutan = prioritas array pairs):
   pasangan diproses urut prioritas; satu pasangan AKTIF hanya bila kedua
   heronya ada di party DAN keduanya belum terikat pasangan berprioritas
   lebih tinggi di party itu. Tiap hero mendapat bonus dari MAKSIMAL SATU
   pasangan per battle. Contoh: party Kael+Lyra+Mira+Ryn → Kael+Lyra aktif
   (prioritas 1) + Mira+Ryn aktif (prioritas 6); 4 pasangan utama lain
   tidak aktif karena Kael/Lyra sudah terikat.
   CP: affinity TIDAK masuk CP — heroCP() memakai heroStats() tanpa
   affinity (lihat affinityStats() di bawah: hanya dipakai Battle +
   tampilan Detail Hero saat aktif). Alasan: CP per-hero tidak bisa
   mewakili bonus yang bergantung pada komposisi party, dan Minimal CP
   boss §8.3/§13.4 dikalibrasi tanpa affinity (preseden: potency skill
   §14.4 juga tidak masuk CP). Fallback: bila affinity.json gagal dimuat,
   semua helper mengembalikan kosong (game tetap jalan, tanpa bonus). */
function affinityPairs(){
  const p = (HC.affinity && HC.affinity.pairs) || [];
  return p.filter(x => x && heroDef(x.a) && heroDef(x.b) && x.a !== x.b);
}
function affinityPairById(id){ return affinityPairs().find(p => p.id === id) || null; }
function affinityPairName(p){ return HC.lang === 'id' ? (p.name_id || p.name_en) : (p.name_en || p.name_id); }
function affinityPairDesc(p){ return HC.lang === 'id' ? (p.desc_id || p.desc_en || '') : (p.desc_en || p.desc_id || ''); }
/* Teks bonus: "ATK +5%" atau "SPD +2". */
function affinityBonusText(p){
  const b = (p && p.bonus) || {};
  const label = T(b.stat || 'atk');
  if (b.flat) return label + ' +' + b.flat;
  if (b.pct) return label + ' +' + Math.round(b.pct * 100) + '%';
  return label;
}
/* Party battle saat ini (argumen opsional = daftar id hero untuk diuji). */
function affinityPartyIds(party){
  const list = party || (HC.save ? HC.save.party : []);
  return (list || []).filter(id => HC.save && HC.save.owned[id]);
}
/* Pasangan AKTIF untuk party itu: [{pair, a, b}] urut prioritas.
   Greedy matching — tiap hero paling banyak di satu pasangan aktif. */
function affinityActivePairs(party){
  const ids = affinityPartyIds(party);
  const inParty = new Set(ids);
  const used = new Set();
  const out = [];
  for (const p of affinityPairs()){
    if (!inParty.has(p.a) || !inParty.has(p.b)) continue;
    if (used.has(p.a) || used.has(p.b)) continue;
    used.add(p.a); used.add(p.b);
    out.push({ pair: p, a: p.a, b: p.b });
  }
  return out;
}
/* Pasangan aktif yang melibatkan hero ini (atau null bila tidak ada). */
function affinityActiveFor(heroId, party){
  return affinityActivePairs(party).find(x => x.a === heroId || x.b === heroId) || null;
}
/* Semua pasangan yang melibatkan hero ini (aktif atau tidak), urut prioritas. */
function affinityPairsFor(heroId){
  return affinityPairs().filter(p => p.a === heroId || p.b === heroId);
}
/* Stat hero + bonus affinity bila pasangan hero itu aktif di party.
   Dipakai BattleScene.buildUnits() dan tampilan Detail Hero (tab STAT)
   — heroStats() sendiri TIDAK disentuh supaya CP tidak berubah.
   v3.6 C — Ikatan: di atas bonus affinity, pasangan AKTIF yang sudah
   tingkat B/A mendapat bonus elemen kecil (lihat bondElementBonus):
   B +2% stat pasangan elemen (SPD +1 flat), A +4% (SPD +2 flat);
   C +0. Bonus ini TIDAK masuk CP (alasan yang sama seperti affinity
   §15.4: bergantung komposisi party + Minimal CP dikalibrasi tanpanya). */
function affinityStats(heroId, party){
  const st = heroStats(heroId);
  const act = affinityActiveFor(heroId, party);
  if (!act) return st;
  const b = act.pair.bonus || {};
  const out = { ...st };
  if (b.stat && out[b.stat] != null){
    if (b.flat) out[b.stat] = out[b.stat] + b.flat;
    else if (b.pct) out[b.stat] = Math.round(out[b.stat] * (1 + b.pct));
  }
  const eb = bondElementBonus(act.pair, heroId);
  if (eb && out[eb.stat] != null){
    if (eb.flat) out[eb.stat] = out[eb.stat] + eb.flat;
    else if (eb.pct) out[eb.stat] = Math.round(out[eb.stat] * (1 + eb.pct));
  }
  return out;
}
/* --------------------------- Ikatan (Bond Rank) --------------------------- */
/* Data di data/bond.json (lihat CONTENT-NOTES.md §24). DEFINISI (Build C,
   gabungan Fire Emblem §3.1 + Persona §5.2 dari V36-REFERENCE-NOTES.md):
   13 pasangan affinity yang SUDAH ADA masing-masing punya IKATAN rank
   1–10. Sistem Affinity TIDAK diganti — diperdalam: bonus affinity
   komposisional (§15) tetap apa adanya; rank menambah (a) bonus elemen
   kecil per tingkat di atasnya, (b) hadiah fungsional di rank 3/5/7/10.
   POIN: menang bersama +10, kalah bersama +4, Momen Ikatan +15 (maks
   2/hari, tanggal UTC seperti questDayKey). Poin hanya dari battle yang
   DIMAINKAN (kedua hero di party battle) — sweep TIDAK memberi poin.
   Hadiah rank berlaku bila kedua hero ada di party battle (TIDAK
   memakai greedy matching affinity — greedy hanya mengatur bonus stat).
   TINGKAT: C (rank 1–3) Kenal, B (4–7) Akrab, A (8–10) Sumpah. A hanya
   untuk 1 partner per hero: pasangan PERTAMA yang mencapai rank 8
   menjadi partner Sumpah (save.bondA, tidak pernah berubah); pasangan
   lain tetap naik sampai rank 10 + mendapat SEMUA hadiah rank, tapi
   tingkatnya mentok di B. Rank DITURUNKAN dari poin (bukan disimpan) —
   satu sumber kebenaran. Fallback: bila bond.json gagal dimuat, helper
   memakai BOND_FALLBACK (angka yang sama dengan JSON). */
const BOND_FALLBACK = {
  points: { win: 10, loss: 4, moment: 15 },
  thresholds: [0, 20, 50, 90, 140, 200, 270, 350, 440, 540],
  elementBonusPct: { B: 0.02, A: 0.04 },
  elementBonusSpd: { B: 1, A: 2 },
  moments: { per_day: 2, points: 15 },
  elementBonus: {},
  passives: {
    'perisai-fajar': { name_id: 'Perisai Fajar', name_en: 'Dawn Shield' },
    'pulih-embun': { name_id: 'Pulih Embun', name_en: 'Dew Mend' },
    'nyala-balas': { name_id: 'Nyala Balas', name_en: 'Vengeful Flame' },
    'langkah-bayang': { name_id: 'Langkah Bayang', name_en: 'Shadow Step' } },
  pairPassive: { 'oath-prophecy': 'nyala-balas', 'candle-sword': 'perisai-fajar',
    'guard-defector': 'langkah-bayang', 'page-light': 'pulih-embun',
    'storm-shadow': 'langkah-bayang', 'candle-shadow': 'perisai-fajar',
    'blood-thorn': 'nyala-balas', 'two-oaths': 'perisai-fajar',
    'last-ember': 'nyala-balas', 'two-candles': 'pulih-embun',
    'two-healers': 'pulih-embun', 'two-thieves': 'langkah-bayang',
    'forge-apprentice': 'nyala-balas' },
  rewards: {
    '3': { name_id: 'EXP Bersama +5%', name_en: 'Shared EXP +5%' },
    '5': { name_id: 'Skill Warisan', name_en: 'Inherited Skill' },
    '7': { name_id: 'Panen Ikatan +10% / +1 Material', name_en: 'Bond Harvest +10% / +1 Material' },
    '10': { name_id: 'Pasif Pasangan', name_en: 'Partner Passive' } },
  momentFallback: { id: ['Sejenak mereka berbagi cerita di Tavern — dan ikatan mereka menguat.'],
    en: ['For a moment they share stories at the Tavern — and their bond grows stronger.'] },
};
function bondData(){
  const b = HC.bond;
  if (b && Array.isArray(b.thresholds) && b.points) return b;
  return BOND_FALLBACK;
}
function bondThresholds(){ return bondData().thresholds || BOND_FALLBACK.thresholds; }
function bondPointsFor(pairId){
  if (!HC.save || !HC.save.bondPoints) return 0;
  return Math.max(0, HC.save.bondPoints[pairId] | 0);
}
/* Rank dari poin kumulatif: rank tertinggi yang threshold-nya tercapai. */
function bondRank(pairId){
  const pts = bondPointsFor(pairId);
  const th = bondThresholds();
  let r = 1;
  for (let i = 0; i < th.length; i++) if (pts >= th[i]) r = i + 1;
  return r;
}
function bondPointsToNext(pairId){
  const r = bondRank(pairId);
  const th = bondThresholds();
  if (r >= th.length) return 0;
  return Math.max(0, th[r] - bondPointsFor(pairId));
}
/* Partner Sumpah (A) hero ini, atau null. */
function bondAFor(heroId){
  if (!HC.save || !HC.save.bondA) return null;
  return HC.save.bondA[heroId] || null;
}
/* Tingkat pasangan DARI SUDUT hero ini: C 1–3, B 4–7, A 8–10 hanya bila
   pasangan ini partner Sumpah hero itu (bila bukan, mentok B). */
function bondTierFor(pair, heroId){
  const r = bondRank(pair.id);
  if (r >= 8) return bondAFor(heroId) === pair.id ? 'A' : 'B';
  if (r >= 4) return 'B';
  return 'C';
}
function bondTierName(t){
  return t === 'A' ? T('bondTierA') : t === 'B' ? T('bondTierB') : T('bondTierC');
}
/* Bonus stat elemen pasangan (lihat bond.json elementBonus): kunci =
   dua elemen diurut alfabetis ("fire+wind"). Besarnya menurut tingkat
   (B/A; C = null). SPD memakai flat, stat lain %. */
function bondElementBonus(pair, heroId){
  if (!pair) return null;
  const tier = bondTierFor(pair, heroId);
  if (tier === 'C') return null;
  const cfg = bondData();
  const ha = heroDef(pair.a), hb = heroDef(pair.b);
  if (!ha || !hb) return null;
  const key = [ha.element, hb.element].sort().join('+');
  const entry = (cfg.elementBonus || {})[key];
  if (!entry || !entry.stat) return null;
  if (entry.stat === 'spd'){
    const flat = (cfg.elementBonusSpd || {})[tier];
    return flat ? { stat: 'spd', flat } : null;
  }
  const pct = (cfg.elementBonusPct || {})[tier];
  return pct ? { stat: entry.stat, pct } : null;
}
function bondElementBonusText(pair, heroId){
  const eb = bondElementBonus(pair, heroId);
  if (!eb) return null;
  const label = T(eb.stat || 'atk');
  return eb.flat ? label + ' +' + eb.flat : label + ' +' + Math.round(eb.pct * 100) + '%';
}
/* Pasif rank 10 pasangan ini (id jenis pasif, lihat bond.json pairPassive). */
function bondPassiveKind(pairId){
  const cfg = bondData();
  return (cfg.pairPassive || {})[pairId] || 'perisai-fajar';
}
function bondPassiveName(kind){
  const p = (bondData().passives || {})[kind] || {};
  return HC.lang === 'id' ? (p.name_id || p.name_en || kind) : (p.name_en || p.name_id || kind);
}
function bondPassiveDesc(kind){
  const p = (bondData().passives || {})[kind] || {};
  return HC.lang === 'id' ? (p.desc_id || p.desc_en || '') : (p.desc_en || p.desc_id || '');
}
/* Nama hadiah rank (3/5/7/10) dari bond.json. */
function bondRewardName(rank){
  const r = (bondData().rewards || {})[String(rank)] || {};
  return HC.lang === 'id' ? (r.name_id || r.name_en || '') : (r.name_en || r.name_id || '');
}
function bondRewardDesc(rank){
  const r = (bondData().rewards || {})[String(rank)] || {};
  return HC.lang === 'id' ? (r.desc_id || r.desc_en || '') : (r.desc_en || r.desc_id || '');
}
/* Hadiah rank yang sudah terbuka untuk pasangan ini (rank 3/5/7/10). */
function bondUnlockedRewards(pairId){
  const r = bondRank(pairId);
  return [3, 5, 7, 10].filter(x => r >= x);
}
/* Pasangan affinity yang KEDUANYA ada di daftar id party battle ini
   (tanpa greedy matching — hadiah rank + poin memakai aturan ini). */
function bondPairsInParty(partyIds){
  const ids = new Set(partyIds || []);
  return affinityPairs().filter(p => ids.has(p.a) && ids.has(p.b));
}
/* Pasangan yang memberi bonus EXP rank 3 untuk hero ini di battle ini. */
function bondExpPairFor(heroId, partyIds){
  return bondPairsInParty(partyIds).find(p =>
    (p.a === heroId || p.b === heroId) && bondRank(p.id) >= 3) || null;
}
/* Apakah ada pasangan di party battle ini yang sudah rank 7 (bonus drop). */
function bondDropActive(partyIds){
  return bondPairsInParty(partyIds).some(p => bondRank(p.id) >= 7);
}
/* Satu-satunya tempat poin Ikatan bertambah. Mengembalikan daftar naik
   rank [{pair, from, to}]. Bila melewati rank 8, pasangan itu menjadi
   partner Sumpah tiap hero yang belum punya (tidak pernah berubah).
   TIDAK persist sendiri — pemanggil yang persist (victory/defeat/momen). */
function bondApplyPoints(pairId, pts){
  if (!HC.save) return [];
  if (!HC.save.bondPoints) HC.save.bondPoints = {};
  const before = bondRank(pairId);
  HC.save.bondPoints[pairId] = bondPointsFor(pairId) + (pts | 0);
  const after = bondRank(pairId);
  if (after <= before) return [];
  const p = affinityPairById(pairId);
  if (p && after >= 8 && before < 8){
    if (!HC.save.bondA) HC.save.bondA = {};
    for (const hid of [p.a, p.b]) if (!HC.save.bondA[hid]) HC.save.bondA[hid] = pairId;
  }
  return [{ pair: pairId, from: before, to: after }];
}
/* Poin dari satu battle bersama (menang/kalah) untuk SEMUA pasangan yang
   keduanya ada di party battle. Mengembalikan {points, rankUps} dan
   mengantrekan naik rank ke HC.pendingBondRankUps (dirayakan di Hub). */
function bondAwardBattle(partyIds, won){
  const cfg = bondData();
  const pts = won ? (cfg.points.win | 0) : (cfg.points.loss | 0);
  const ups = [];
  for (const p of bondPairsInParty(partyIds)){
    const u = bondApplyPoints(p.id, pts);
    for (const x of u){
      ups.push(x);
      if (HC.save && HC.save.stats) HC.save.stats.bondRankUps = (HC.save.stats.bondRankUps || 0) + 1;
    }
  }
  if (ups.length) HC.pendingBondRankUps = (HC.pendingBondRankUps || []).concat(ups);
  return { points: pts, rankUps: ups };
}
/* ---- Momen Ikatan (batas harian) ---- */
function bondMomentResetIfNeeded(){
  if (!HC.save) return;
  if (!HC.save.bondMoments || typeof HC.save.bondMoments !== 'object')
    HC.save.bondMoments = { date: '', count: 0 };
  const dk = questDayKey();
  if (HC.save.bondMoments.date !== dk){
    HC.save.bondMoments = { date: dk, count: 0 };
    persist();
  }
}
function bondMomentsLeft(){
  bondMomentResetIfNeeded();
  const cfg = bondData();
  const perDay = (cfg.moments && cfg.moments.per_day) || 2;
  return Math.max(0, perDay - ((HC.save.bondMoments && HC.save.bondMoments.count) || 0));
}
function bondMomentsUsed(){
  bondMomentResetIfNeeded();
  return (HC.save.bondMoments && HC.save.bondMoments.count) || 0;
}
/* 1–2 baris dialog reuse bond_dialogue kedua hero (satu baris per hero
   bila ada; bila tidak ada, fallback generik dari bond.json). */
function bondMomentLines(pair){
  const out = [];
  for (const hid of [pair.a, pair.b]){
    const h = heroDef(hid);
    const dlg = (h && h.bond_dialogue) || [];
    if (!dlg.length) continue;
    const mine = dlg.find(d => d.who === hid) || dlg[0];
    const txt = HC.lang === 'id' ? mine.id : mine.en;
    if (txt) out.push(h.name + ': "' + txt + '"');
    if (out.length >= 2) break;
  }
  if (!out.length){
    const fb = (bondData().momentFallback || {})[HC.lang] || [];
    for (const l of fb.slice(0, 2)) out.push(l);
  }
  return out.slice(0, 2);
}
/* Satu Momen Ikatan untuk pasangan ini: +15 poin, counter harian +1.
   Syarat: kedua hero dimiliki. Cap 2/hari (tanggal UTC). */
function doBondMoment(pairId){
  const p = affinityPairById(pairId);
  if (!p) return { ok: false, reason: 'unknown' };
  if (!HC.save || !HC.save.owned[p.a] || !HC.save.owned[p.b]) return { ok: false, reason: 'not-owned' };
  bondMomentResetIfNeeded();
  if (bondMomentsLeft() <= 0) return { ok: false, reason: 'daily-cap' };
  const cfg = bondData();
  HC.save.bondMoments.count = (HC.save.bondMoments.count || 0) + 1;
  const ups = bondApplyPoints(pairId, (cfg.moments && cfg.moments.points) || 15);
  if (HC.save.stats) HC.save.stats.bondMoments = (HC.save.stats.bondMoments || 0) + 1;
  if (ups.length) HC.pendingBondRankUps = (HC.pendingBondRankUps || []).concat(ups);
  persist();
  return { ok: true, pair: pairId, points: (cfg.moments && cfg.moments.points) || 15,
    rankUp: ups.length ? ups[0] : null, momentsLeft: bondMomentsLeft(),
    lines: bondMomentLines(p) };
}
/* ---- Skill Warisan (rank 5) ---- */
/* Skill warisan tiap hero di party battle ini: { [heroId]: {fromId, skill} }.
   Aturan bentrok (sederhana, lihat §24): tiap hero mewarisi MAKSIMAL 1
   skill — skill PERTAMA pasangan prioritas tertinggi yang ada di party
   dan sudah rank ≥5. Bila dua hero mewarisi skill yang SAMA (dua pasangan
   berbagi partner yang sama), hanya hero yang lebih dulu di urutan party
   yang mendapatkannya. Saling mewarisi (Kael⇄Lyra) BOLEH — skill-nya beda. */
function bondInheritedMap(partyIds){
  const out = {};
  const claimed = new Set(); // id partner yang skill pertamanya sudah diwarisi
  const ids = (partyIds || []).filter(id => HC.save && HC.save.owned[id]);
  for (const hid of ids){
    const pairs = affinityPairsFor(hid).filter(p => {
      const other = p.a === hid ? p.b : p.a;
      return ids.includes(other) && bondRank(p.id) >= 5 && !claimed.has(other);
    });
    if (!pairs.length) continue;
    const p = pairs[0]; // urutan array = prioritas (§15.3)
    const other = p.a === hid ? p.b : p.a;
    const oh = heroDef(other);
    if (!oh || !oh.skills || !oh.skills[0]) continue;
    claimed.add(other);
    out[hid] = { fromId: other, skill: oh.skills[0] };
  }
  return out;
}
/* --------------------------- Talent Tree -------------------------------- */
/* Data di data/talent.json (4 cabang x 4 node = 16 node, lihat
   CONTENT-NOTES.md §18).
   DEFINISI (ditetapkan worker ini, 10 Des 2026 — audit E7 #21 mengusulkan
   1 tree per hero, 3 cabang x 3 node, unlock dengan Bond Shards; tugas
   mengizinkan versi yang paling wajar): SATU pohon ACCOUNT-WIDE untuk
   semua hero (bukan per hero — 110 hero x 9 node = data masif + balance
   menumpuk; audit sendiri menyarankan mulai generik). Bonus FLAT per
   node, berlaku ke semua hero di battle.
   SUMBER POIN (hanya dari progres — tanpa gold/gems, tanpa beli):
   +2 per boss chapter Normal yang dikalahkan (1-B, 2-B, 3-B, F-B) = 8;
   +1 per 5 achievement selesai (40 achievement) = 8; +1 per 10 stage
   selesai di Normal (51 stage) = 5. TOTAL MAKS 21 poin vs total biaya
   pohon 24 poin (4 cabang x 6) — pemain TIDAK bisa membeli seluruh
   pohon bahkan di akhir game; tamat Ch1 saja hanya ~4 poin.
   PRASYARAT: rantai dalam cabang — node N butuh node N-1 (lihat
   node.requires). Tidak ada syarat level/stage lain.
   POIN RETROAKTIF: poin TIDAK disimpan terpisah — talentPoints() =
   talentEarned() (dihitung dari progres saat ini) - talentSpent()
   (biaya node yang sudah dibeli). Save lama langsung mendapat poin
   dari stage/boss/achievement yang sudah selesai; yang disimpan hanya
   save.talents.bought (array id node). Tidak ada yang bisa hilang.
   CP: talent TIDAK masuk CP — heroCP() memakai heroStats() tanpa
   talent (lihat talentStats() di bawah: hanya dipakai Battle +
   tampilan Detail Hero saat ada bonus). Alasan: (1) rumus CP §8
   memakai stat efektif per-hero, sedangkan talent account-wide —
   CP hero tidak bisa mewakili bonus yang sama untuk semua hero;
   (2) Minimal CP boss §8.3/§13.4 dikalibrasi tanpa talent — menaikkan
   CP diam-diam akan menggeser gate; (3) preseden: potency skill
   §14.4 dan affinity §15.4 juga tidak masuk CP. Dampak battle
   penuh pohon: ATK +12/hero (~+13% DPS party, setara skill +3),
   DEF +12, HP +48, SPD +2, Crit +5% — terasa, tidak men-trivial-kan
   boss (Hard F-B tetap fight retry, §13.6). Fallback: bila
   talent.json gagal dimuat, helper memakai data yang sama dengan
   JSON di bawah (TALENT_FALLBACK). */
/* Fallback = angka yang sama dengan data/talent.json (tanpa teks EN —
   teks fallback memakai nama ID). */
const TALENT_FALLBACK = {
  branches: [
    { id: 'attack', name_id: 'Serangan', name_en: 'Attack', icon: '⚔',
      desc_id: 'Pukul lebih keras — ATK flat untuk semua hero.',
      nodes: [
        { id: 'atk-1', name_id: 'Tajam Terasah', cost: 1, bonus: { atk: 3 }, requires: null },
        { id: 'atk-2', name_id: 'Pukulan Berat', cost: 1, bonus: { atk: 3 }, requires: 'atk-1' },
        { id: 'atk-3', name_id: 'Jurus Pemecah Fajar', cost: 2, bonus: { atk: 3 }, requires: 'atk-2' },
        { id: 'atk-4', name_id: 'Mahkota Pedang', cost: 2, bonus: { atk: 3 }, requires: 'atk-3' } ] },
    { id: 'defense', name_id: 'Pertahanan', name_en: 'Defense', icon: '🛡',
      desc_id: 'Bertahan lebih lama — DEF flat untuk semua hero.',
      nodes: [
        { id: 'def-1', name_id: 'Kulit Besi', cost: 1, bonus: { def: 3 }, requires: null },
        { id: 'def-2', name_id: 'Garda Teguh', cost: 1, bonus: { def: 3 }, requires: 'def-1' },
        { id: 'def-3', name_id: 'Sikap Dinding Duri', cost: 2, bonus: { def: 3 }, requires: 'def-2' },
        { id: 'def-4', name_id: 'Aegis Fajar', cost: 2, bonus: { def: 3 }, requires: 'def-3' } ] },
    { id: 'vitality', name_id: 'Ketahanan', name_en: 'Vitality', icon: '❤',
      desc_id: 'Bertahan sampai akhir — HP flat untuk semua hero.',
      nodes: [
        { id: 'hp-1', name_id: 'Napas Dalam', cost: 1, bonus: { hp: 12 }, requires: null },
        { id: 'hp-2', name_id: 'Angin Kedua', cost: 1, bonus: { hp: 12 }, requires: 'hp-1' },
        { id: 'hp-3', name_id: 'Jantung Rumpun', cost: 2, bonus: { hp: 12 }, requires: 'hp-2' },
        { id: 'hp-4', name_id: 'Cahaya Tak Padam', cost: 2, bonus: { hp: 12 }, requires: 'hp-3' } ] },
    { id: 'swiftness', name_id: 'Ketangkasan', name_en: 'Swiftness', icon: '💨',
      desc_id: 'Bergerak duluan, pukul tepat — SPD dan Crit untuk semua hero.',
      nodes: [
        { id: 'spd-1', name_id: 'Langkah Ringan', cost: 1, bonus: { spd: 1 }, requires: null },
        { id: 'spd-2', name_id: 'Pelari Badai', cost: 1, bonus: { spd: 1 }, requires: 'spd-1' },
        { id: 'crit-1', name_id: 'Mata Tajam', cost: 2, bonus: { crit: 0.02 }, requires: 'spd-2' },
        { id: 'crit-2', name_id: 'Naluri Pembunuh', cost: 2, bonus: { crit: 0.03 }, requires: 'crit-1' } ] },
  ],
  sources: {
    boss_clear: { points: 2, bosses: ['1-B', '2-B', '3-B', 'F-B'] },
    achievements: { points: 1, per: 5 },
    stages: { points: 1, per: 10 },
  },
};
function talentData(){ return (HC.talent && Array.isArray(HC.talent.branches)) ? HC.talent : TALENT_FALLBACK; }
function talentBranches(){ return talentData().branches || []; }
function talentNodes(){
  const out = [];
  for (const b of talentBranches()) for (const n of (b.nodes || [])) out.push({ ...n, branch: b.id });
  return out;
}
function talentNode(id){ return talentNodes().find(n => n.id === id) || null; }
function talentBranch(id){ return talentBranches().find(b => b.id === id) || null; }
function talentBranchName(b){ return HC.lang === 'id' ? (b.name_id || b.name_en) : (b.name_en || b.name_id); }
function talentBranchDesc(b){ return HC.lang === 'id' ? (b.desc_id || b.desc_en || '') : (b.desc_en || b.desc_id || ''); }
function talentNodeName(n){ return HC.lang === 'id' ? (n.name_id || n.name_en) : (n.name_en || n.name_id); }
function talentNodeDesc(n){ return HC.lang === 'id' ? (n.desc_id || n.desc_en || '') : (n.desc_en || n.desc_id || ''); }
/* Teks bonus satu node: "ATK +3" / "HP +12" / "Crit +2%". */
function talentBonusText(n){
  const b = (n && n.bonus) || {};
  const parts = [];
  for (const k of ['hp', 'atk', 'def', 'spd']){
    if (b[k]) parts.push(T(k) + ' +' + b[k]);
  }
  if (b.crit) parts.push(T('crit') + ' +' + Math.round(b.crit * 100) + '%');
  return parts.join(' · ') || '—';
}
/* Jumlah achievement yang sudah selesai (dari tuning.json achievements). */
function talentAchievementsDone(){
  if (!HC.tuning || !Array.isArray(HC.tuning.achievements)) return 0;
  let n = 0;
  for (const a of HC.tuning.achievements) if (achDone(a)) n++;
  return n;
}
/* Total poin yang DIDAPAT dari progres (boss + achievement + stage).
   Dihitung ulang tiap kali dipanggil — retroaktif untuk save lama. */
function talentEarned(){
  if (!HC.save) return 0;
  const src = (talentData().sources) || {};
  let total = 0;
  const boss = src.boss_clear || {};
  for (const id of (boss.bosses || [])) if (HC.save.cleared && HC.save.cleared[id]) total += boss.points || 0;
  const ach = src.achievements || {};
  if (ach.per) total += Math.floor(talentAchievementsDone() / ach.per) * (ach.points || 0);
  const stg = src.stages || {};
  if (stg.per) total += Math.floor((HC.save.clearedCount || 0) / stg.per) * (stg.points || 0);
  return total;
}
/* Total biaya node yang sudah dibeli. */
function talentSpent(){
  if (!HC.save || !HC.save.talents || !Array.isArray(HC.save.talents.bought)) return 0;
  let total = 0;
  for (const id of HC.save.talents.bought){ const n = talentNode(id); if (n) total += n.cost || 0; }
  return total;
}
/* Poin yang bisa dibelanjakan saat ini = didapat - sudah dibelanjakan. */
function talentPoints(){ return Math.max(0, talentEarned() - talentSpent()); }
function talentBought(id){
  return !!(HC.save && HC.save.talents && Array.isArray(HC.save.talents.bought)
    && HC.save.talents.bought.includes(id));
}
/* Apakah node bisa dibeli? {ok, reason}: 'bought' | 'prereq' | 'points' | 'ok'. */
function talentCanBuy(id){
  const n = talentNode(id);
  if (!n) return { ok: false, reason: 'unknown' };
  if (talentBought(id)) return { ok: false, reason: 'bought' };
  if (n.requires && !talentBought(n.requires)) return { ok: false, reason: 'prereq', need: n.requires };
  if (talentPoints() < (n.cost || 0)) return { ok: false, reason: 'points' };
  return { ok: true, reason: 'ok' };
}
/* Beli node: validasi penuh (prasyarat + poin + belum dibeli). Gagal → tidak
   ada yang berubah (tanpa potong poin, tanpa node). Berhasil → node masuk
   bought, counter naik, persist. */
function talentBuy(id){
  const chk = talentCanBuy(id);
  if (!chk.ok) return chk;
  if (!HC.save.talents) HC.save.talents = { bought: [] };
  if (!Array.isArray(HC.save.talents.bought)) HC.save.talents.bought = [];
  HC.save.talents.bought.push(id);
  if (HC.save.stats) HC.save.stats.talentBuys = (HC.save.stats.talentBuys || 0) + 1;
  persist();
  return { ok: true, reason: 'ok' };
}
/* Total bonus dari SEMUA node yang sudah dibeli (flat, account-wide). */
function talentBonus(){
  const out = { hp: 0, atk: 0, def: 0, spd: 0, crit: 0 };
  if (!HC.save || !HC.save.talents || !Array.isArray(HC.save.talents.bought)) return out;
  for (const id of HC.save.talents.bought){
    const n = talentNode(id); if (!n) continue;
    const b = n.bonus || {};
    for (const k of ['hp', 'atk', 'def', 'spd', 'crit']) if (b[k]) out[k] += b[k];
  }
  return out;
}
/* Teks ringkas total bonus yang sudah dibeli ("ATK +6 · HP +24"), atau '' bila
   belum ada node yang dibeli. */
function talentBonusTextTotal(){
  const b = talentBonus();
  const parts = [];
  for (const k of ['hp', 'atk', 'def', 'spd']) if (b[k]) parts.push(T(k) + ' +' + b[k]);
  if (b.crit) parts.push(T('crit') + ' +' + Math.round(b.crit * 100) + '%');
  return parts.join(' · ');
}
/* Stat hero + bonus affinity (bila aktif) + bonus talent (bila ada).
   Dipakai BattleScene.buildUnits() dan tampilan Detail Hero (tab STAT)
   — heroStats() sendiri TIDAK disentuh supaya CP tidak berubah. */
function talentStats(heroId, party){
  const st = affinityStats(heroId, party);
  const b = talentBonus();
  if (!b.hp && !b.atk && !b.def && !b.spd && !b.crit) return st;
  const out = { ...st };
  for (const k of ['hp', 'atk', 'def', 'spd']) if (b[k]) out[k] = (out[k] || 0) + b[k];
  if (b.crit) out.crit = (out.crit || 0) + b.crit;
  return out;
}
/* --------------------------- Reforging ---------------------------------- */
/* Data di data/reforge.json (pool 6 substat + rentang per rarity + biaya
   per rarity, lihat CONTENT-NOTES.md §19).
   DEFINISI (ditetapkan worker ini, 10 Des 2026 — audit E7 #24 hanya
   memberi ruang lingkup minimal "pool substat + biaya reroll", tugas
   mengizinkan definisi yang paling wajar): gear yang SUDAH DIMILIKI bisa
   di-reforge untuk mendapat/mengganti SATU substat acak dari pool.
   Reforge MENGGANTI substat yang ada — bukan menambah slot baru tanpa
   batas; tiap instance gear punya paling banyak 1 substat (inst.sub =
   {id, value} atau null). Slot/rarity/set/level +N gear TIDAK berubah.
   BIAYA: material crafting (jenis mengikuti rarity gear, pola skill
   enhancement §14) + gold, naik dengan rarity (N 30g → UR 350g).
   NILAI: di-roll uniform (bilangan bulat) dalam rentang per rarity;
   peluang per substat = bobot / 14 (atk/def/hp% ~21%, hp/spd flat
   ~14%, crit ~7%). Substat % dihitung dari stat EFEKTIF hero (pola
   affinity pct) — bukan dari stat gear saja — supaya bonusnya terasa
   di semua slot dan tidak bergantung pada gear mana yang di-reforge.
   CP: substat TIDAK masuk CP — heroCP() memakai heroStats() tanpa
   substat (lihat reforgeStats() di bawah: hanya dipakai Battle +
   tampilan Detail Hero/Equipment saat ada substat). Alasan: (1) rumus
   CP §8 dikalibrasi tanpa substat; (2) Minimal CP boss §8.3/§13.4
   tidak boleh bergerak karena RNG gear; (3) preseden: potency skill
   §14.4, affinity §15.4, talent §18.4 juga tidak masuk CP. Dampak
   battle: satu gear max +5% ATK ≈ +4 ATK pada hero ATK ~70 (jauh di
   bawah senjata SSR +5 ≈ +25 ATK); ekspektasi 4 gear terpasang ≈
   +3-4% ATK total. Fallback: bila reforge.json gagal dimuat, helper
   memakai data yang sama dengan JSON di bawah (REFORGE_FALLBACK). */
/* Fallback = angka yang sama dengan data/reforge.json. */
const REFORGE_FALLBACK = {
  pool: [
    { id: 'atk_pct', stat: 'atk', kind: 'pct', weight: 3 },
    { id: 'def_pct', stat: 'def', kind: 'pct', weight: 3 },
    { id: 'hp_pct', stat: 'hp', kind: 'pct', weight: 3 },
    { id: 'hp_flat', stat: 'hp', kind: 'flat', weight: 2 },
    { id: 'spd_flat', stat: 'spd', kind: 'flat', weight: 2 },
    { id: 'crit_pct', stat: 'crit', kind: 'crit', weight: 1 },
  ],
  ranges: {
    N: { atk_pct: [2, 3], def_pct: [2, 3], hp_pct: [2, 3], hp_flat: [8, 12], spd_flat: [1, 1], crit_pct: [1, 2] },
    R: { atk_pct: [3, 4], def_pct: [3, 4], hp_pct: [3, 4], hp_flat: [10, 18], spd_flat: [1, 1], crit_pct: [2, 2] },
    SR: { atk_pct: [3, 5], def_pct: [3, 5], hp_pct: [3, 5], hp_flat: [12, 22], spd_flat: [1, 2], crit_pct: [2, 2] },
    SSR: { atk_pct: [4, 5], def_pct: [4, 5], hp_pct: [4, 5], hp_flat: [15, 25], spd_flat: [1, 2], crit_pct: [2, 3] },
    UR: { atk_pct: [4, 6], def_pct: [4, 6], hp_pct: [4, 6], hp_flat: [18, 30], spd_flat: [2, 2], crit_pct: [3, 3] },
  },
  cost_by_rarity: {
    N: { gold: 30, materials: { 'thornwood': 2, 'dawn-ore': 1 } },
    R: { gold: 60, materials: { 'thornwood': 3, 'dawn-ore': 2 } },
    SR: { gold: 120, materials: { 'ember-coal': 4, 'dawn-ore': 2 } },
    SSR: { gold: 200, materials: { 'frost-crystal': 5, 'dawn-ore': 3 } },
    UR: { gold: 350, materials: { 'void-shard': 6, 'dawn-ore': 4 } },
  },
};
function reforgeData(){ return (HC.reforge && Array.isArray(HC.reforge.pool)) ? HC.reforge : REFORGE_FALLBACK; }
function reforgePool(){ return reforgeData().pool || []; }
function reforgePoolEntry(id){ return reforgePool().find(p => p.id === id) || null; }
/* Peluang satu entri pool (bobot / total bobot), untuk tampilan modal. */
function reforgePoolChance(id){
  const pool = reforgePool();
  const total = pool.reduce((a, p) => a + (p.weight || 0), 0);
  const e = reforgePoolEntry(id);
  return (total > 0 && e) ? (e.weight || 0) / total : 0;
}
/* Rentang nilai [min, max] substat id untuk rarity gear (fallback N). */
function reforgeRange(rarity, subId){
  const r = (reforgeData().ranges || {})[rarity] || (reforgeData().ranges || {}).N || {};
  return r[subId] || [0, 0];
}
function reforgeValueInRange(rarity, subId, value){
  const [lo, hi] = reforgeRange(rarity, subId);
  return typeof value === 'number' && value >= lo && value <= hi;
}
/* Teks satu substat: "ATK +4%" / "HP +20" / "SPD +1" / "Crit +2%". */
function reforgeSubstatText(sub){
  if (!sub) return '—';
  const e = reforgePoolEntry(sub.id);
  if (!e) return '—';
  const label = T(e.stat);
  if (e.kind === 'pct' || e.kind === 'crit') return label + ' +' + sub.value + '%';
  return label + ' +' + sub.value;
}
/* Teks substat gear instance (atau '' bila belum ada substat). */
function gearSubstatText(inst){
  if (!inst || !inst.sub) return '';
  return '✦ ' + reforgeSubstatText(inst.sub);
}
/* Ringkas semua substat gear yang terpasang di hero ("ATK +4% · HP +20"),
   atau '' bila tidak ada gear terpasang yang punya substat. */
function heroReforgeText(heroId){
  const eq = (HC.save && HC.save.equipped[heroId]) || {};
  const parts = [];
  for (const slot of ['weapon', 'armor', 'helm', 'acc']){
    const inst = eq[slot] ? HC.save.gearInv.find(g => g.uid === eq[slot]) : null;
    if (inst && inst.sub) parts.push(reforgeSubstatText(inst.sub));
  }
  return parts.join(' · ');
}
/* Biaya reforge satu instance gear ({gold, materials{}}), menurut rarity. */
function reforgeCostFor(inst){
  const def = inst ? gearDef(inst.id) : null;
  const c = (reforgeData().cost_by_rarity || {})[(def && def.rarity) || 'N']
    || REFORGE_FALLBACK.cost_by_rarity.N;
  return { gold: c.gold || 0, materials: { ...(c.materials || {}) } };
}
/* Daftar kekurangan biaya: [{id:'gold'|'thornwood'|..., need, have}]. */
function reforgeCostMissing(inst){
  if (!inst) return [{ id: 'gold', need: 0, have: 0 }];
  const cost = reforgeCostFor(inst);
  const miss = [];
  for (const [mid, need] of Object.entries(cost.materials || {})){
    const have = materialCount(mid);
    if (have < need) miss.push({ id: mid, need, have });
  }
  if (HC.save.gold < cost.gold) miss.push({ id: 'gold', need: cost.gold, have: HC.save.gold });
  return miss;
}
function reforgeCan(inst){
  if (!inst || !gearDef(inst.id)) return { ok: false, reason: 'unknown' };
  const miss = reforgeCostMissing(inst);
  if (miss.length) return { ok: false, reason: 'lack', missing: miss };
  return { ok: true, reason: 'ok' };
}
/* Roll satu substat acak untuk rarity gear: pilih entri pool berbobot,
   lalu nilai uniform bilangan bulat dalam rentangnya. */
function reforgeRoll(rarity){
  const pool = reforgePool();
  const total = pool.reduce((a, p) => a + (p.weight || 0), 0);
  if (!total) return null;
  let r = Math.random() * total;
  let entry = pool[pool.length - 1];
  for (const p of pool){ r -= (p.weight || 0); if (r <= 0){ entry = p; break; } }
  const [lo, hi] = reforgeRange(rarity, entry.id);
  const value = lo + Math.floor(Math.random() * (hi - lo + 1));
  return { id: entry.id, value };
}
/* Reforge satu instance gear: validasi penuh dulu (biaya cukup), lalu
   potong gold + material dan GANTI inst.sub dengan roll baru. Gagal →
   tidak ada yang berubah (tanpa potong biaya, tanpa substat baru).
   forced (debug/test): {id, value} untuk memaksa hasil tertentu. */
function doReforge(inst, forced){
  if (!inst) return { ok: false, reason: 'unknown' };
  const chk = reforgeCan(inst);
  if (!chk.ok) return chk;
  const def = gearDef(inst.id);
  if (!def) return { ok: false, reason: 'unknown' };
  const cost = reforgeCostFor(inst);
  HC.save.gold -= cost.gold;
  for (const [mid, need] of Object.entries(cost.materials || {}))
    HC.save.materials[mid] = (HC.save.materials[mid] || 0) - need;
  const prev = inst.sub ? { ...inst.sub } : null;
  const roll = forced && reforgePoolEntry(forced.id)
    ? { id: forced.id, value: forced.value | 0 } : reforgeRoll(def.rarity);
  if (!roll){ // tidak mungkin (pool selalu ada) — kembalikan biaya
    HC.save.gold += cost.gold;
    for (const [mid, need] of Object.entries(cost.materials || {}))
      HC.save.materials[mid] = (HC.save.materials[mid] || 0) + need;
    return { ok: false, reason: 'unknown' };
  }
  inst.sub = roll;
  if (HC.save.stats) HC.save.stats.reforges = (HC.save.stats.reforges || 0) + 1;
  persist();
  return { ok: true, reason: 'ok', sub: { ...roll }, prev };
}
/* Stat hero + bonus affinity + talent + substat gear yang terpasang.
   Dipakai BattleScene.buildUnits() dan tampilan Detail Hero (tab STAT)
   — heroStats() sendiri TIDAK disentuh supaya CP tidak berubah.
   % substat dihitung dari stat efektif (setelah gear/set/relik/bond/
   affinity/talent); substat flat ditambah langsung; crit ditambah ke
   peluang crit (0.02 = +2%). Tiap gear menyumbang paling banyak 1
   substat — reforge kedua MENGGANTI, tidak menumpuk. */
function reforgeStats(heroId, party){
  const st = talentStats(heroId, party);
  if (!HC.save) return st;
  const eq = HC.save.equipped[heroId] || {};
  const pct = { atk: 0, def: 0, hp: 0 };
  const flat = { hp: 0, spd: 0 };
  let critAdd = 0;
  for (const slot of ['weapon', 'armor', 'helm', 'acc']){
    const uid = eq[slot]; if (!uid) continue;
    const inst = HC.save.gearInv.find(g => g.uid === uid); if (!inst || !inst.sub) continue;
    const e = reforgePoolEntry(inst.sub.id); if (!e) continue;
    if (e.kind === 'pct') pct[e.stat] = (pct[e.stat] || 0) + inst.sub.value;
    else if (e.kind === 'crit') critAdd += inst.sub.value / 100;
    else if (e.kind === 'flat') flat[e.stat] = (flat[e.stat] || 0) + inst.sub.value;
  }
  if (!pct.atk && !pct.def && !pct.hp && !flat.hp && !flat.spd && !critAdd) return st;
  const out = { ...st };
  for (const k of ['atk', 'def', 'hp']) if (pct[k]) out[k] = Math.round(out[k] * (1 + pct[k] / 100));
  for (const k of ['hp', 'spd']) if (flat[k]) out[k] = (out[k] || 0) + flat[k];
  if (critAdd) out.crit = (out.crit || 0) + critAdd;
  return out;
}
/* Modal detail + reforge gear (dipakai EquipmentScene).
   Menampilkan: nama + level, pemakai, substat saat ini (atau "belum ada"),
   pool kemungkinan (rentang per rarity gear + peluang), biaya (have/need,
   merah bila kurang), tombol Reforge (nonaktif bila bahan kurang) +
   Tutup. Reforge selalu lewat uiConfirm; onDone dipanggil setelah
   reforge sukses (pemanggil me-restart scene-nya). */
function showReforgeModal(s, inst, onDone){
  const def = inst ? gearDef(inst.id) : null; if (!def) return;
  const W = SW(s), H = SH(s);
  const cost = reforgeCostFor(inst);
  const missing = reforgeCostMissing(inst);
  const afford = missing.length === 0;
  const holder = Object.keys(HC.save.equipped).find(hid => (HC.save.equipped[hid] || {})[def.slot] === inst.uid);
  const w = Math.min(W - 32, 480);
  const h = Math.min(H - 48, 460);
  const px = (W - w) / 2, py = (H - h) / 2;
  const tx = px + 20, tw = w - 40;
  const c = s.add.container(0, 0).setDepth(900);
  const dim = s.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0, 0).setInteractive();
  const panel = uiPanel(s, px, py, w, h);
  const title = s.add.text(W / 2, py + 14, gearName(def) + ' +' + inst.lvl, { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: '20px', fontStyle: 'bold', color: rarityColor(def.rarity) }).setOrigin(0.5, 0);
  const holderTxt = s.add.text(W / 2, py + 44, holder
    ? T('wornBy') + ': ' + heroDef(holder).name
    : T('notEquipped'), { fontFamily: 'Cinzel, Georgia, serif', fontSize: '12.5px',
    color: holder ? '#7ee081' : COLORS.textDim }).setOrigin(0.5, 0);
  let y = py + 70;
  const extra = [];
  const subLine = inst.sub ? T('reforgeSubstat') + ': ✦ ' + reforgeSubstatText(inst.sub) : T('reforgeNoSub');
  const sbT = s.add.text(tx, y, subLine, { fontFamily: 'Cinzel, Georgia, serif', fontSize: '14px',
    fontStyle: 'bold', color: inst.sub ? COLORS.goldLight : COLORS.textDim,
    wordWrap: { width: tw } }).setOrigin(0, 0);
  y += Math.max(22, sbT.height + 6);
  const rpT = s.add.text(tx, y, T('reforgeReplace'), { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: '12px', color: COLORS.textDim, wordWrap: { width: tw } }).setOrigin(0, 0);
  y += Math.max(18, rpT.height + 6);
  const poolTitle = s.add.text(tx, y, T('reforgePool') + ' (' + def.rarity + '):',
    { fontFamily: 'Cinzel, Georgia, serif', fontSize: '14px', fontStyle: 'bold',
    color: COLORS.goldLight }).setOrigin(0, 0);
  y += 24;
  for (const p of reforgePool()){
    const [lo, hi] = reforgeRange(def.rarity, p.id);
    const rangeTxt = (p.kind === 'pct' || p.kind === 'crit') ? '+' + lo + '–' + hi + '%' : '+' + lo + '–' + hi;
    extra.push(s.add.text(tx, y, '· ' + T(p.stat) + ' ' + rangeTxt + '  ·  ' + Math.round(reforgePoolChance(p.id) * 100) + '%',
      { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13px', color: COLORS.text }).setOrigin(0, 0));
    y += 19;
  }
  y += 4;
  const costTitle = s.add.text(tx, y, T('reforgeCostTo') + ':',
    { fontFamily: 'Cinzel, Georgia, serif', fontSize: '14px', fontStyle: 'bold',
    color: COLORS.goldLight }).setOrigin(0, 0);
  y += 24;
  for (const [mid, need] of Object.entries(cost.materials || {})){
    const md = materialDef(mid);
    const have = materialCount(mid);
    const ok = have >= need;
    extra.push(s.add.text(tx, y, (md ? md.icon + ' ' + materialName(md) : mid) + '  ' + have + '/' + need,
      { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13.5px', fontStyle: 'bold',
      color: ok ? COLORS.text : '#ff6b6b' }).setOrigin(0, 0));
    y += 21;
  }
  const gOk = HC.save.gold >= (cost.gold || 0);
  extra.push(s.add.text(tx, y, '● ' + T('gold') + '  ' + HC.save.gold + '/' + (cost.gold || 0) + 'g',
    { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13.5px', fontStyle: 'bold',
    color: gOk ? COLORS.text : '#ff6b6b' }).setOrigin(0, 0));
  y += 21;
  if (!afford){
    const missTxt = missing.map(m2 => {
      if (m2.id === 'gold') return T('gold') + ' ×' + (m2.need - m2.have);
      const md = materialDef(m2.id);
      return (md ? materialName(md) : m2.id) + ' ×' + (m2.need - m2.have);
    }).join(', ');
    const rsT = s.add.text(tx, y, T('craftNeed') + ': ' + missTxt,
      { fontFamily: 'Cinzel, Georgia, serif', fontSize: '12.5px', fontStyle: 'bold',
      color: '#ff6b6b', wordWrap: { width: tw } }).setOrigin(0, 0);
    extra.push(rsT);
    y += Math.max(20, rsT.height + 4);
  }
  const rfB = uiButton(s, W / 2, py + h - 78, Math.min(w - 40, 300), 46,
    '✦ ' + T('reforge'), () => {
      if (!reforgeCan(inst).ok){ uiToast(s, T('reforgeLack')); return; }
      const msg = '✦ ' + T('reforge') + ' ' + gearName(def) + ' +' + inst.lvl + '?';
      uiConfirm(s, msg, () => {
        const res = doReforge(inst);
        if (!res.ok){ uiToast(s, T('reforgeLack')); return; }
        AudioMan.sfx(s, 'sfx-coin');
        uiToast(s, T('reforgeDone') + ' ' + T('reforgeNew') + ': ✦ ' + reforgeSubstatText(res.sub));
        c.destroy();
        if (onDone) onDone();
      });
    }, { fontSize: 15, disabled: !afford });
  const closeB = uiButton(s, W / 2, py + h - 28, 140, 40, T('close'), () => c.destroy(), { fontSize: 14 });
  c.add([dim, panel, title, holderTxt, sbT, rpT, poolTitle, costTitle, ...extra, rfB, closeB]);
  dim.on('pointerdown', () => c.destroy());
}
function elemMult(attEl, defEl){
  const c = HC.tuning.combat.element_chart;
  if (!attEl || !defEl || attEl === defEl) return 1;
  if (c.strong_cycle[attEl] === defEl) return c.strong_multiplier;
  if (c.strong_cycle[defEl] === attEl) return c.weak_multiplier;
  if ((attEl === 'light' && defEl === 'shadow') || (attEl === 'shadow' && defEl === 'light')) return 1.5;
  if (attEl === 'light' && defEl === 'void') return 1.5;
  if (attEl === 'void' && defEl === 'light') return 0.75;
  if (attEl === 'void') return 1.25;
  return 1;
}
/* ================= v3.6 B — Retak Mahkota + Resonansi Elemen ============ */
/* Ikon elemen (teks) — dipakai di pip Perisai/kelemahan battle + Bestiari. */
const ELEM_ICON = { fire: '🔥', wind: '🌪', earth: '🪨', water: '💧', light: '✨', shadow: '🌑', void: '◉' };
function elemIcon(el){ return ELEM_ICON[el] || '?'; }
/* Tabel reaksi (data/reactions.json; fallback = 6 reaksi yang sama dengan
   JSON supaya game tetap jalan bila file gagal dimuat). */
const REACTIONS_FALLBACK = [
  { id: 'pusaran-bara', name_id: 'Pusaran Bara', name_en: 'Ember Spiral', a_el: 'fire', b_el: 'wind', kind: 'amplify', strong_trigger: 'fire', mult_strong: 2.0, mult_weak: 1.5,
    desc_id: 'Api + Angin. Pemicu Api pada aura Angin: 2,0x. Pemicu Angin pada aura Api: 1,5x.', desc_en: 'Fire + Wind. Fire trigger on a Wind aura: 2.0x. Wind trigger on a Fire aura: 1.5x.' },
  { id: 'uap-membara', name_id: 'Uap Membara', name_en: 'Scalding Steam', a_el: 'water', b_el: 'fire', kind: 'amplify', strong_trigger: 'water', mult_strong: 2.0, mult_weak: 1.5,
    desc_id: 'Air + Api. Pemicu Air pada aura Api: 2,0x. Pemicu Api pada aura Air: 1,5x.', desc_en: 'Water + Fire. Water trigger on a Fire aura: 2.0x. Fire trigger on a Water aura: 1.5x.' },
  { id: 'badai-beku', name_id: 'Badai Beku', name_en: 'Frozen Storm', a_el: 'water', b_el: 'wind', kind: 'freeze',
    desc_id: 'Air + Angin (dua arah). Musuh membeku dan kehilangan giliran berikutnya.', desc_en: 'Water + Wind (either order). The enemy freezes and loses its next turn.' },
  { id: 'letusan-tanah', name_id: 'Letusan Tanah', name_en: 'Earth Eruption', a_el: 'earth', b_el: 'fire', kind: 'area', area_mult: 0.5,
    desc_id: 'Tanah + Api (dua arah). Semua musuh lain menerima 0,5x damage percikan.', desc_en: 'Earth + Fire (either order). Every other enemy takes 0.5x splash damage.' },
  { id: 'gerhana-senja', name_id: 'Gerhana Senja', name_en: 'Dusk Eclipse', a_el: 'light', b_el: 'shadow', kind: 'dispel',
    desc_id: 'Cahaya + Bayangan (dua arah). Menghapus semua penguat musuh dan menurunkan DEF-nya 2 giliran.', desc_en: 'Light + Shadow (either order). Removes all enemy buffs and lowers its DEF for 2 turns.' },
  { id: 'telan-gelap', name_id: 'Telan Gelap', name_en: 'Gloom Devour', a_el: 'void', b_el: 'shadow', kind: 'drain', mult: 1.5, heal_pct: 0.25,
    desc_id: 'Void + Bayangan (dua arah). Hit pemicu 1,5x dan menyembuhkan penyerang 25% dari damage.', desc_en: 'Void + Shadow (either order). Trigger hit deals 1.5x and heals the attacker for 25% of the damage.' },
];
function reactionsData(){
  const r = (HC.reactions && Array.isArray(HC.reactions.reactions)) ? HC.reactions.reactions : REACTIONS_FALLBACK;
  return r;
}
function reactionFor(aEl, bEl){
  if (!aEl || !bEl || aEl === bEl) return null;
  return reactionsData().find(r =>
    (r.a_el === aEl && r.b_el === bEl) || (r.a_el === bEl && r.b_el === aEl)) || null;
}
function reactionName(r){ return HC.lang === 'id' ? (r.name_id || r.name_en) : (r.name_en || r.name_id); }
function reactionDesc(r){ return HC.lang === 'id' ? (r.desc_id || r.desc_en || '') : (r.desc_en || r.desc_id || ''); }
/* Pengali hit pemicu reaksi. Boss/miniboss Hard menahan sebagian:
   pengali penguat dibatasi 1,25x (bukan 1,5x/2,0x). */
function reactionMultFor(r, triggerEl, isHardBoss){
  if (r.kind === 'amplify'){
    const strong = triggerEl === r.strong_trigger;
    const m = strong ? (r.mult_strong || 2.0) : (r.mult_weak || 1.5);
    return isHardBoss ? Math.min(m, 1.25) : m;
  }
  if (r.kind === 'drain') return isHardBoss ? 1.25 : (r.mult || 1.5);
  return 1;
}
/* Perisai (Retak Mahkota) per musuh — angka di JSON; fallback 3 bila data
   lama / gagal muat. Hard Mode: +2 (biasa) / +3 (boss/miniboss) supaya
   Retak tidak menjadi jalan pintas di konten tersulit. */
function enemyShieldMax(e){
  const base = (e && typeof e.shield === 'number') ? e.shield : 3;
  return base;
}
function enemyWeaknesses(e){
  return (e && Array.isArray(e.weaknesses)) ? e.weaknesses : [];
}
/* Bestiari lokal: { [enemyId]: { seen: true, weak: [elemen...] } }.
   Hanya kelemahan yang SUDAH ditemukan yang tersimpan — musuh yang belum
   pernah ditemui tidak punya entri sama sekali. */
function bestiaryEntry(id){
  if (!HC.save.bestiary || typeof HC.save.bestiary !== 'object') HC.save.bestiary = {};
  return HC.save.bestiary[id] || null;
}
function bestiarySeen(id){
  const e = bestiaryEntry(id);
  if (e) return false; // sudah tercatat
  HC.save.bestiary[id] = { seen: true, weak: [] };
  return true;
}
function bestiaryDiscover(id, el){
  if (!el) return false;
  let e = bestiaryEntry(id);
  if (!e){ e = { seen: true, weak: [] }; HC.save.bestiary[id] = e; }
  if (!Array.isArray(e.weak)) e.weak = [];
  if (e.weak.includes(el)) return false;
  e.weak.push(el);
  persist();
  return true;
}
function bestiaryKnownWeak(id){
  const e = bestiaryEntry(id);
  return e && Array.isArray(e.weak) ? e.weak : [];
}
/* Daftar semua musuh (Ch1 + Ch2/3/Final) untuk layar Bestiari. */
function allEnemiesList(){
  const out = [];
  for (const e of (HC.tuning ? HC.tuning.enemies : [])) out.push({ def: e, chapter: 1 });
  if (HC.chaptersData) for (const e of (HC.chaptersData.enemies || [])) out.push({ def: e, chapter: 2 });
  return out;
}
function bondLv(heroId){
  const o = HC.save.owned[heroId]; if (!o) return 1;
  return 1 + Math.floor((o.battles || 0) / 5) + (o.bond || 0);
}
function gearStatMult(g){ // rarity multiplier × upgrade factor
  const rm = { N:1, R:1.1, SR:1.2, SSR:1.3, UR:1.45 }[g.rarity] || 1;
  return rm * Math.pow(1.08, g.lvl || 0);
}
function heroGearBonus(heroId){
  // returns {hp,atk,def,spd,mp,crit} flat+set bonus
  const bonus = { hp:0, atk:0, def:0, spd:0, mp:0, crit:0 };
  const eq = HC.save.equipped[heroId] || {};
  const sets = {};
  for (const slot of ['weapon','armor','helm','acc']){
    const uid = eq[slot]; if (!uid) continue;
    const inst = HC.save.gearInv.find(g => g.uid === uid); if (!inst) continue;
    const def = gearDef(inst.id); if (!def) continue;
    const m = gearStatMult({ rarity: def.rarity, lvl: inst.lvl });
    for (const k of ['atk','def','spd']) if (def[k]) bonus[k] += Math.round(def[k] * m);
    sets[def.set] = (sets[def.set] || 0) + 1;
  }
  // set bonus (2+ piece) — hanya kembalikan hitungan set; % diterapkan di heroStats()
  for (const [setId, n] of Object.entries(sets)){
    if (n < 2) continue;
    const set = (HC.tuning.equipment.sets || []).find(s => s.id === setId);
    if (!set) continue;
    // (tidak ditambah ke bonus di sini — heroStats menerapkan % ke stat dasar)
  }
  const r = HC.save.relicEquipped[heroId];
  // Relic upgrade: stat_bonus dibaca pada level relik saat ini (+0..+3).
  if (r){ const rd = relicDef(r); if (rd) for (const [k,v] of Object.entries(relicStatBonusAt(r, relicLevel(r)))) bonus[k] += v; }
  return { bonus, sets };
}

/* ================= v4.9 SISTEM LENGKAP ala Epic Seven =================
   Item banyak, exclusive artifact per hero, roh (spirit), awakening,
   imprint duplikat, summon equipment/exclusive/roh, arena offline,
   guild offline. Pola E7, aset/nama sendiri. */
const ITEMS_V49 = [
  // consumable battle tambahan (masuk shop.consumables saat Boot)
  { id:'potion2', kind:'consumable', icon:'item2-elixir', rarity:'SR', price_gold:60,
    name_id:'Ramuan Besar', name_en:'Greater Potion', desc_id:'Sembuhkan 140 HP', desc_en:'Heal 140 HP', heal:140 },
  { id:'elixir', kind:'consumable', icon:'item2-elixir', rarity:'SSR', price_gold:180,
    name_id:'Eliksir Fajar', name_en:'Dawn Elixir', desc_id:'HP + MP pulih penuh', desc_en:'Fully restore HP + MP', full:true },
  { id:'tonic-atk', kind:'consumable', icon:'item2-power-charm', rarity:'R', price_gold:50,
    name_id:'Tonik Perang', name_en:'War Tonic', desc_id:'ATK party +25% 3 giliran', desc_en:'Party ATK +25% for 3 turns', buffAtk:0.25 },
  { id:'tonic-def', kind:'consumable', icon:'gear-dawn-shield', rarity:'R', price_gold:50,
    name_id:'Tonik Benteng', name_en:'Bulwark Tonic', desc_id:'DEF party +25% 3 giliran', desc_en:'Party DEF +25% for 3 turns', buffDef:0.25 },
  { id:'smoke', kind:'consumable', icon:'spirit2-gale-hawk', rarity:'SR', price_gold:90,
    name_id:'Bom Asap', name_en:'Smoke Bomb', desc_id:'SPD party +30% 3 giliran', desc_en:'Party SPD +30% for 3 turns', buffSpd:0.30 },
  // item upgrade
  { id:'xp-tome-s', kind:'upgrade', icon:'item2-tome', rarity:'R', price_gold:40, xp:150,
    name_id:'Kitab Latihan Kecil', name_en:'Small Training Tome', desc_id:'+150 XP hero (tab KUAT)', desc_en:'+150 hero XP (POWER tab)' },
  { id:'xp-tome-m', kind:'upgrade', icon:'item2-tome', rarity:'SR', price_gold:110, xp:500,
    name_id:'Kitab Latihan', name_en:'Training Tome', desc_id:'+500 XP hero (tab KUAT)', desc_en:'+500 hero XP (POWER tab)' },
  { id:'xp-tome-l', kind:'upgrade', icon:'item2-tome', rarity:'SSR', price_gems:30, xp:1500,
    name_id:'Kitab Master', name_en:'Master Tome', desc_id:'+1500 XP hero (tab KUAT)', desc_en:'+1500 hero XP (POWER tab)' },
  { id:'skill-book', kind:'upgrade', icon:'item2-skill-book', rarity:'SR', price_gold:250,
    name_id:'Buku Jurus', name_en:'Skill Book', desc_id:'Bahan enhance skill (pengganti material)', desc_en:'Skill enhance material substitute' },
  { id:'gear-stone', kind:'upgrade', icon:'item2-gear-stone', rarity:'SR', price_gold:180,
    name_id:'Batu Tempa', name_en:'Forge Stone', desc_id:'Bahan upgrade equipment & exclusive', desc_en:'Equipment & exclusive upgrade material' },
  { id:'relic-shard', kind:'upgrade', icon:'item2-relic-shard', rarity:'SSR', price_gems:45,
    name_id:'Serpih Relik', name_en:'Relic Shard', desc_id:'Bahan upgrade kartu kekuatan (relik)', desc_en:'Power card (relic) upgrade material' },
  { id:'spirit-essence', kind:'upgrade', icon:'item2-spirit-essence', rarity:'SR', price_gold:220,
    name_id:'Esensi Roh', name_en:'Spirit Essence', desc_id:'Upgrade roh +1 level', desc_en:'Level up a spirit by 1' },
  { id:'exclusive-shard', kind:'upgrade', icon:'item2-exclusive-shard', rarity:'SSR', price_gems:60,
    name_id:'Serpih Exclusive', name_en:'Exclusive Shard', desc_id:'Upgrade item exclusive hero', desc_en:'Upgrade a hero exclusive item' },
  { id:'dawn-fragment', kind:'upgrade', icon:'item2-fragment', rarity:'SSR',
    name_id:'Fragmen Fajar', name_en:'Dawn Fragment', desc_id:'Fragmen umum dari duplikat — tukar di Toko > Tukar', desc_en:'Generic duplicate fragment — exchange in Shop > Exchange' },
  { id:'arena-ticket', kind:'ticket', icon:'item2-arena-ticket', rarity:'R', price_gold:120,
    name_id:'Tiket Arena', name_en:'Arena Ticket', desc_id:'+1 tiket Arena', desc_en:'+1 Arena ticket' },
  { id:'voucher-normal', kind:'ticket', icon:'item2-arena-ticket', rarity:'R', price_gold:500,
    name_id:'Voucher Summon Normal', name_en:'Normal Summon Voucher', desc_id:'Summon Normal maks SSR (SSR 3%)', desc_en:'Normal summon up to SSR (SSR 3%)' },
  { id:'voucher-premium', kind:'ticket', icon:'item2-voucher-premium', rarity:'SSR', price_gems:30,
    name_id:'Voucher Summon Premium', name_en:'Premium Summon Voucher', desc_id:'Summon Premium bisa UR', desc_en:'Premium summon can yield UR' },
  { id:'guild-token', kind:'ticket', icon:'icon2-guild', rarity:'SR', price_gold:0,
    name_id:'Token Guild', name_en:'Guild Token', desc_id:'Dari donasi & boss guild', desc_en:'From guild donations & boss' },
];
for (const el of ['fire','wind','earth','water','light','shadow','void']){
  ITEMS_V49.push({ id:'awaken-' + el, kind:'upgrade', icon:'item2-awaken-stone', rarity:'SR', price_gold:350, element:el,
    name_id:'Batu Awakening ' + el.toUpperCase(), name_en:'Awakening Stone ' + el.toUpperCase(),
    desc_id:'Awakening hero elemen ' + el, desc_en:'Awaken a ' + el + ' hero' });
}
const MATERIAL_SOURCES = {
  'gear-stone':'Material utama · semua blok stage', 'xp-tome-s':'Semua blok stage',
  'xp-tome-l':'Toko', 'arena-ticket':'Toko/quest',
};
function materialSource(id){
  if (MATERIAL_SOURCES[id]) return MATERIAL_SOURCES[id];
  const hits = [];
  for (let ch = 1; ch <= 18 && hits.length < 2; ch++)
    for (let b = 0; b < 4; b++)
      if (BLOCK_SPECIALS[(ch * 4 + b) % BLOCK_SPECIALS.length] === id)
        hits.push('Ch.' + ch + ' Stage ' + (b * 5 + 1) + '-' + Math.min(18, b * 5 + 5));
  return hits.length ? 'Blok khusus: ' + hits.join(', ') : '';
}
function itemDefV49(id){ return ITEMS_V49.find(i => i.id === id) || null; }
function itemCountV49(id){
  const d = itemDefV49(id);
  if (d && d.kind === 'consumable') return (HC.save.inv && HC.save.inv[id]) || 0;
  return (HC.save.items && HC.save.items[id]) || 0;
}
function grantItemV49(id, qty){
  const d = itemDefV49(id); if (!d) return;
  if (d.kind === 'consumable') HC.save.inv[id] = (HC.save.inv[id] || 0) + qty;
  else { if (!HC.save.items) HC.save.items = {}; HC.save.items[id] = (HC.save.items[id] || 0) + qty; }
}
function spendItemV49(id, qty){
  if (itemCountV49(id) < qty) return false;
  const d = itemDefV49(id);
  if (d.kind === 'consumable') HC.save.inv[id] -= qty; else HC.save.items[id] -= qty;
  return true;
}
function itemNameV49(d){ return HC.lang === 'id' ? d.name_id : d.name_en; }

/* ---- Exclusive artifact per hero (110 hero, nama per lore/class) ---- */
const EXCLUSIVE_NAMED = {
  kael:{ id:'Pedang Pulang Kael', en:"Kael's Homecoming Blade", stat:'atk', pct:0.12 },
  lyra:{ id:'Tongkat Fajar Lyra', en:"Lyra's Dawnstaff", stat:'atk', pct:0.12 },
  mira:{ id:'Kitab Lilin Mira', en:"Mira's Candle Tome", stat:'hp', pct:0.14 },
  ryn:{ id:'Koin Tak Jatuh Ryn', en:"Ryn's Never-Falling Coin", stat:'spd', pct:0.15 },
  elara:{ id:'Mahkota Duri Elara', en:"Elara's Thorn Crown", stat:'atk', pct:0.16 },
};
const EXCLUSIVE_BY_CLASS = {
  Swordsman:['Pedang Pusaka','Heirloom Blade','atk'], Warrior:['Kapak Pusaka','Heirloom Axe','atk'],
  Guardian:['Perisai Pusaka','Heirloom Shield','def'], Knight:['Perisai Pusaka','Heirloom Shield','def'],
  Mage:['Tongkat Pusaka','Heirloom Staff','atk'], Cleric:['Relik Suci','Sacred Relic','hp'],
  Healer:['Relik Suci','Sacred Relic','hp'], Rogue:['Belati Pusaka','Heirloom Dagger','spd'],
  Ranger:['Busur Pusaka','Heirloom Bow','atk'], Archer:['Busur Pusaka','Heirloom Bow','atk'],
  Support:['Jimat Pusaka','Heirloom Charm','hp'], Debuffer:['Topeng Pusaka','Heirloom Mask','atk'],
};
function exclusiveDef(heroId){
  const h = heroDef(heroId); if (!h) return null;
  const named = EXCLUSIVE_NAMED[heroId];
  const byClass = EXCLUSIVE_BY_CLASS[h.class] || ['Pusaka','Heirloom','atk'];
  const base = { N:0.04, R:0.06, SR:0.08, SSR:0.11, UR:0.14 }[h.rarity] || 0.06;
  return { heroId, rarity:h.rarity, element:h.element,
    name_id: named ? named.id : byClass[0] + ' ' + h.name,
    name_en: named ? named.en : h.name + "'s " + byClass[1].replace('Heirloom ',''),
    stat: named ? named.stat : byClass[2], pct: named ? named.pct : base };
}
function exclusiveName(d){ return HC.lang === 'id' ? d.name_id : d.name_en; }
function grantExclusive(heroId){
  if (!HC.save.exclusiveInv) HC.save.exclusiveInv = [];
  const inst = { uid: HC.save.gearUidSeq++, heroId, lvl: 0 };
  HC.save.exclusiveInv.push(inst);
  return inst;
}
function equippedExclusive(heroId){
  const uid = HC.save.exclusiveEquipped && HC.save.exclusiveEquipped[heroId];
  return (HC.save.exclusiveInv || []).find(x => x.uid === uid) || null;
}

/* ---- Roh (spirit): 14 roh, equip 1/hero, upgrade esensi ---- */
const SPIRITS_V49 = [
  ['ember-fox','Rubah Bara','Ember Fox','fire','SR','atk',0.08], ['tide-serpent','Ular Pasang','Tide Serpent','water','SR','hp',0.10],
  ['gale-hawk','Elang Badai','Gale Hawk','wind','SR','spd',0.10], ['stone-tortoise','Kura Batu','Stone Tortoise','earth','SR','def',0.10],
  ['dawn-deer','Rusa Fajar','Dawn Deer','light','SSR','hp',0.14], ['umbral-cat','Kucing Bayang','Umbral Cat','shadow','SSR','atk',0.12],
  ['void-moth','Ngengat Void','Void Moth','void','SSR','atk',0.12], ['thorn-wolf','Serigala Duri','Thorn Wolf','earth','R','atk',0.05],
  ['mist-owl','Burung Hantu Kabut','Mist Owl','wind','R','spd',0.06], ['cinder-sprite','Peri Bara','Cinder Sprite','fire','R','atk',0.05],
  ['pearl-koi','Koi Mutiara','Pearl Koi','water','R','hp',0.06], ['crown-phoenix','Phoenix Mahkota','Crown Phoenix','light','UR','atk',0.18],
  ['hollow-dragon','Naga Hollow','Hollow Dragon','shadow','UR','atk',0.18], ['world-turtle','Kura Dunia','World Turtle','earth','UR','def',0.18],
].map(([id, idn, en, element, rarity, stat, pct]) => ({ id, name_id:idn, name_en:en, element, rarity, stat, pct }));
function spiritDef(id){ return SPIRITS_V49.find(x => x.id === id) || null; }
function spiritName(d){ return HC.lang === 'id' ? d.name_id : d.name_en; }
function grantSpirit(spiritId){
  if (!HC.save.spiritsInv) HC.save.spiritsInv = [];
  const inst = { uid: HC.save.gearUidSeq++, spiritId, lvl: 0 };
  HC.save.spiritsInv.push(inst);
  return inst;
}
function equippedSpirit(heroId){
  const uid = HC.save.spiritEquipped && HC.save.spiritEquipped[heroId];
  return (HC.save.spiritsInv || []).find(x => x.uid === uid) || null;
}

/* ---- Awakening 0..6 + Imprint duplikat ---- */
function awakeningLv(heroId){ return (HC.save.awakening && HC.save.awakening[heroId]) || 0; }
function imprintLv(heroId){
  // v5.5: imprint eksplisit di save.imprint; save lama tanpa entri memakai
  // bond duplikat lama (maks 5) supaya bonus lama tidak hilang.
  if (HC.save.imprint && HC.save.imprint[heroId] != null)
    return Math.max(0, Math.min(5, HC.save.imprint[heroId] | 0));
  const o = HC.save.owned[heroId];
  return Math.min(5, (o && o.bond) || 0);
}
/* ---- v5.5 Fragmen duplikat summon ----
   Duplikat hero -> fragmen hero itu (bukan duplikat kosong):
   N 10 · R 15 · SR 25 · SSR 50 · UR 100.
   Pakai fragmen hero untuk naik Imprint (ATK/HP +2%/◆, maks ◆5):
   biaya naik = basis rarity (N20 R30 SR40 SSR60 UR80) + 10 x imprint kini.
   Sisa fragmen hero tidak mubazir: 10 fragmen hero -> 1 Fragmen Fajar
   (umum), ditukar di Shop > Exchange. */
const DUP_FRAGMENTS = { N:5, R:8, SR:12, SSR:25, UR:50 };
/* v5.5 Star (riset: E7 imprint/Genshin constellation/HSR eidolon):
   duplikat naik Star sampai cap rarity, sesudah cap jadi fragmen.
   Cap Zulfan dipertahankan (UR5 SSR4 SR/R/N3) tapi bonus/star diskalakan
   rarity supaya total tidak timpang + fragmen pasca-cap diturunkan agar
   hero N/R yang sering duplikat tidak membanjiri ekonomi. */
const STAR_CAP = { UR:5, SSR:4, SR:3, R:3, N:3 };
const STAR_PCT = { UR:0.05, SSR:0.045, SR:0.04, R:0.035, N:0.03 };
function starCap(heroId){ const h=heroDef(heroId); return h ? (STAR_CAP[h.rarity]||3) : 3; }
function starLv(heroId){ const o=HC.save.owned[heroId];
  return Math.max(0, Math.min(starCap(heroId), (o && o.star) || 0)); }
function starText(heroId){ return '★' + starLv(heroId) + '/' + starCap(heroId); }
// v5.6 bintang ikon kanan atas kartu: sejumlah cap rarity, terisi emas bila
// sudah upgrade, outline redup bila belum. Tanpa teks x/cap di kartu.
function addStarRow(scene, xRight, y, heroId, size, filledOverride){
  const cap = starCap(heroId);
  const filled = filledOverride != null ? filledOverride : starLv(heroId);
  const gap = size * 0.92, totalW = gap * (cap - 1) + size;
  const pill = scene.add.graphics();
  pill.fillStyle(0x0b1026, 0.62);
  pill.fillRoundedRect(xRight - totalW - 7, y - size/2 - 4, totalW + 14, size + 8, (size + 8)/2);
  const parts = [pill];
  for (let i = 0; i < cap; i++){
    const on = i < filled;
    const st = scene.add.image(xRight - totalW + size/2 + i * gap, y,
      on ? 'ui-star' : 'ui-star-outline');
    st.setScale(size / st.width);
    if (!on) st.setAlpha(0.9);
    parts.push(st);
  }
  return parts;
}
/* Skin kosmetik murni (riset E7: skin ticket, tanpa stat). 3 tema untuk
   semua 200 hero: tint + aura + frame berbeda, terlihat di detail/roster/
   lobby/battle. Beli gems atau Fragmen Fajar, pasang persisten. */
const SKINS = [
 { id:'dawn-festival', name_en:'Dawn Festival', name_id:'Festival Fajar', tint:0xffd9a0, aura:0xffb84d, gems:120, dawn:0 },
 { id:'twilight-court', name_en:'Twilight Court', name_id:'Istana Senja', tint:0xb9a7ff, aura:0x7a5cff, gems:180, dawn:0 },
 { id:'thornbound', name_en:'Thornbound', name_id:'Thornbound', tint:0x9fe8b0, aura:0x2f9e44, gems:300, dawn:0, achievement:10 },
];
const BIKINI_ELIGIBLE = ['elara','aurel','vex','seraphine','lyra','mira','ryn','seren','sable','maren','asha','vesper','isolde','aurelia','kaida','yuna'];
const BIKINI_ART = ['lyra','mira','ryn','seren','sable','maren','asha','vesper','isolde','aurelia','kaida','yuna'];
function skinDef(id){
  const base = SKINS.find(x=>x.id===id);
  if (base) return base;
  if (id && id.startsWith('bikini-')){
    const hid = id.slice(7), h = heroDef(hid);
    if (h && BIKINI_ELIGIBLE.includes(hid)) return { id, name_en:'Midnight Bikini', name_id:'Bikini Midnight',
      tint:0xffffff, aura:0xff8fb3, gems:h.rarity==='UR'?2000:1200, questWins:h.rarity==='UR'?750:400, bikini:true };
  }
  if (id && id.startsWith('exclusive-')){
    const hid = id.slice(10), h = heroDef(hid);
    if (h) return { id, name_en:'Exclusive Ceremony', name_id:'Upacara Eksklusif',
      tint:0xffe6ff, aura:0xb388ff, gems:h.rarity==='UR'?1500:900, questWins:h.rarity==='UR'?500:250 };
  }
  return null;
}
function equippedSkin(heroId){ return (HC.save.skinEquipped||{})[heroId]||null; }
function ownsSkin(heroId,skinId){ return !!((HC.save.skins||{})[heroId+'|'+skinId]); }
function applySkinTint(img,heroId){ const sk=skinDef(equippedSkin(heroId));
  if (sk && img && img.setTint) img.setTint(sk.tint); return sk; }
function buyOrEquipSkin(heroId,skinId){
  if (!HC.save.owned[heroId]) return {ok:false,reason:'not-owned'};
  if (!HC.save.skins) HC.save.skins={};
  if (!HC.save.skinEquipped) HC.save.skinEquipped={};
  if (!skinId){ HC.save.skinEquipped[heroId]=null; persist(); return {ok:true,equipped:null}; }
  const sk=skinDef(skinId); if (!sk) return {ok:false,reason:'skin'};
  if (!ownsSkin(heroId,skinId)){
    const achClaimed = Object.keys((HC.save.achievements||{}).claimed||{}).length;
    if (sk.questWins && (HC.save.stats.wins||0) >= sk.questWins){
      // skin eksklusif dari quest tersusah
    } else
    if (sk.achievement && achClaimed >= sk.achievement){
      // skin reward achievement: gratis bila syarat terpenuhi
    } else if (sk.dawn>0 && itemCountV49('dawn-fragment')>=sk.dawn){
      HC.save.itemsV49['dawn-fragment']-=sk.dawn;
    } else if (sk.gems>0 && HC.save.gems>=sk.gems){ HC.save.gems-=sk.gems; }
    else return {ok:false,reason:'currency',needDawn:sk.dawn,needGems:sk.gems};
    HC.save.skins[heroId+'|'+skinId]=1;
  }
  HC.save.skinEquipped[heroId]=skinId; persist();
  return {ok:true,equipped:skinId};
}
/* Keluarga/alignment dari lore; sinergi keluarga diskalakan party-4 dari
   pola AFK Arena (3 sama +10% di party-5): 2 sama +3%, 3 +6%, 4 +10%. */
function loreField(heroId,k){ const l=(HC.lore||{})[heroId]||{}; return l[k]||''; }
function familyOf(heroId){ return loreField(heroId,'family')||'Guild'; }
function alignmentOf(heroId){ return loreField(heroId,'alignment')||'Neutral'; }
function familySynergy(){
  const counts={};
  for (const id of formationSlots()) if (HC.save.owned[id])
    counts[familyOf(id)]=(counts[familyOf(id)]||0)+1;
  let best=null;
  for (const [fam,n] of Object.entries(counts))
    if (!best||n>best.n) best={family:fam,n};
  if (!best||best.n<2) return {family:null,n:best?best.n:0,pct:0};
  return {family:best.family,n:best.n,pct:best.n>=4?0.10:(best.n===3?0.06:0.03)};
}
const IMPRINT_FRAG_BASE = { N:20, R:30, SR:40, SSR:60, UR:80 };
function heroFragmentCount(heroId){
  return (HC.save.heroFragments && HC.save.heroFragments[heroId]) || 0;
}
function grantHeroFragments(heroId, qty){
  if (!HC.save.heroFragments) HC.save.heroFragments = {};
  HC.save.heroFragments[heroId] = heroFragmentCount(heroId) + qty;
  return HC.save.heroFragments[heroId];
}
function imprintFragmentCost(heroId){
  const h = heroDef(heroId); if (!h) return 0;
  return (IMPRINT_FRAG_BASE[h.rarity] || 30) + imprintLv(heroId) * 10;
}
function doImprintWithFragments(heroId){
  if (!HC.save.owned[heroId]) return { ok:false, reason:'not-owned' };
  const imp = imprintLv(heroId);
  if (imp >= 5) return { ok:false, reason:'max' };
  const cost = imprintFragmentCost(heroId);
  if (heroFragmentCount(heroId) < cost)
    return { ok:false, reason:'fragments', need:cost, have:heroFragmentCount(heroId) };
  HC.save.heroFragments[heroId] -= cost;
  if (!HC.save.imprint) HC.save.imprint = {};
  HC.save.imprint[heroId] = imp + 1;
  HC.save.stats.upgrades++;
  HC.save.stats.fragmentExchanges = (HC.save.stats.fragmentExchanges || 0) + 1;
  persist();
  return { ok:true, imprint:imp + 1, cost, left:HC.save.heroFragments[heroId] };
}
function doConvertHeroFragments(heroId, batches){
  batches = Math.max(1, batches | 0 || 1);
  const need = batches * 10;
  if (heroFragmentCount(heroId) < need)
    return { ok:false, reason:'fragments', need, have:heroFragmentCount(heroId) };
  HC.save.heroFragments[heroId] -= need;
  grantItemV49('dawn-fragment', batches);
  HC.save.stats.fragmentExchanges = (HC.save.stats.fragmentExchanges || 0) + 1;
  persist();
  return { ok:true, spent:need, gained:batches, left:HC.save.heroFragments[heroId],
    dawn:itemCountV49('dawn-fragment') };
}
/* Urutan roster v5.5: party aktif dulu (urutan slot formasi), lalu owned
   lain (rarity > level > CP > nama), baru terkunci (rarity > nama).
   Dipakai Roster + bench Formation; filter tetap menghormati urutan ini. */
function rosterSortedHeroes(list){
  const slots = formationSlots();
  const partyIdx = (id) => { const i = slots.indexOf(id); return i >= 0 ? i : 99; };
  const group = (h) => partyIdx(h.id) < 99 ? 0 : (HC.save.owned[h.id] ? 1 : 2);
  return [...list].sort((a, b) => {
    const ga = group(a), gb = group(b);
    if (ga !== gb) return ga - gb;
    if (ga === 0) return partyIdx(a.id) - partyIdx(b.id);
    const ra = RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity);
    if (ra) return ra;
    if (ga === 1){
      const la = (HC.save.owned[b.id].lvl || 1) - (HC.save.owned[a.id].lvl || 1);
      if (la) return la;
      const ca = heroCP(b.id) - heroCP(a.id);
      if (ca) return ca;
    }
    return a.name.localeCompare(b.name);
  });
}
function powerBonusV49(heroId, st){
  const out = { hp:0, atk:0, def:0, spd:0, mp:0 };
  const aw = awakeningLv(heroId);
  if (aw) for (const k of ['hp','atk','def']) out[k] += Math.round(st[k] * 0.03 * aw);
  const star = starLv(heroId), hDef = heroDef(heroId);
  if (star && hDef){ const sp2=(STAR_PCT[hDef.rarity]||0.03)*star;
    out.atk += Math.round(st.atk*sp2); out.hp += Math.round(st.hp*sp2); }
  if (formationSlots().includes(heroId)){
    const syn=familySynergy();
    if (syn.pct && familyOf(heroId)===syn.family){
      out.atk += Math.round(st.atk*syn.pct); out.hp += Math.round(st.hp*syn.pct); }
  }
  const imp = imprintLv(heroId);
  if (imp){ out.atk += Math.round(st.atk * 0.02 * imp); out.hp += Math.round(st.hp * 0.02 * imp); }
  const ex = equippedExclusive(heroId);
  if (ex){
    const d = exclusiveDef(heroId);
    if (d) out[d.stat] += Math.round(st[d.stat] * d.pct * (1 + Math.min(10, ex.lvl) * 0.12));
  }
  const sp = equippedSpirit(heroId);
  if (sp){
    const d = spiritDef(sp.spiritId);
    if (d) out[d.stat] += Math.round(st[d.stat] * d.pct * (1 + sp.lvl * 0.20));
  }
  // buff guild permanen
  const gb = (HC.save.guild && HC.save.guild.buffs) || [];
  if (gb.includes('atk')) out.atk += Math.round(st.atk * 0.03);
  if (gb.includes('hp')) out.hp += Math.round(st.hp * 0.03);
  if (gb.includes('def')) out.def += Math.round(st.def * 0.03);
  return out;
}

/* ---- Summon banner non-hero: equipment / exclusive / roh ---- */
const BANNERS_V49 = {
  // v7.9.3 gacha dipersulit (Zulfan 09:14): UR 2%->0,5%, SSR 6%->3%,
  // pity UR 90->200. Normal UR tetap 0%, SSR 3%->1,5%.
  hero:{ id:'hero', name_id:'Hero', name_en:'Hero', cost:30, pityUr:200,
    rates:{ UR:0.005, SSR:0.03, SR:0.10, R:0.365, N:0.50 } },
  gear:{ id:'gear', name_id:'Equipment', name_en:'Equipment', cost:20, pityUr:60,
    rates:{ UR:0.03, SSR:0.10, SR:0.22, R:0.35, N:0.30 } },
  exclusive:{ id:'exclusive', name_id:'Kartu Kekuatan', name_en:'Power Card', cost:25, pityUr:70,
    rates:{ UR:0.03, SSR:0.12, SR:0.25, R:0.35, N:0.25 } },
  spirit:{ id:'spirit', name_id:'Roh', name_en:'Spirit', cost:25, pityUr:70,
    rates:{ UR:0.03, SSR:0.12, SR:0.35, R:0.50, N:0 } },
};
function pity2(banner){
  if (!HC.save.pity2) HC.save.pity2 = {};
  if (!HC.save.pity2[banner]) HC.save.pity2[banner] = { sr:0, ssr:0, ur:0 };
  return HC.save.pity2[banner];
}
function rollTierV49(banner){
  const b = BANNERS_V49[banner], p = pity2(banner);
  let tier;
  if (p.ur >= b.pityUr - 1) tier = 'UR';
  else if (p.ssr >= 29) tier = 'SSR';
  else if (p.sr >= 9) tier = 'SR';
  else {
    const r = Math.random(); let acc = 0; tier = 'N';
    for (const t of ['UR','SSR','SR','R','N']){ acc += b.rates[t] || 0; if (r < acc){ tier = t; break; } }
  }
  if (tier === 'UR'){ p.sr = 0; p.ssr = 0; p.ur = 0; }
  else if (tier === 'SSR'){ p.sr = 0; p.ssr = 0; p.ur++; }
  else if (tier === 'SR'){ p.sr = 0; p.ssr++; p.ur++; }
  else { p.sr++; p.ssr++; p.ur++; }
  return tier;
}
function doSummonBanner(banner, count){
  if (banner === 'hero') return null; // jalur hero lama doSummon()
  const b = BANNERS_V49[banner];
  const cost = b.cost * count;
  if (HC.save.gems < cost) return null;
  HC.save.gems -= cost;
  const results = [];
  for (let i = 0; i < count; i++){
    const tier = rollTierV49(banner);
    if (banner === 'gear'){
      const pool = HC.tuning.equipment.items.filter(g => g.rarity === tier);
      const g = pool[Math.floor(Math.random() * pool.length)] || HC.tuning.equipment.items[0];
      HC.save.gearInv.push({ uid: HC.save.gearUidSeq++, id: g.id, lvl: 0 });
      results.push({ kind:'gear', rarity:g.rarity, name:gearName(g),
        sub:(g.slot.toUpperCase() + ' · ' + g.set + ' set'), icon:'icon-' + ({weapon:'sword',armor:'armor',helm:'helm',acc:'charm'}[g.slot] || 'item') });
    } else if (banner === 'exclusive'){
      const pool = HC.heroes.filter(h => h.rarity === tier);
      const h = pool[Math.floor(Math.random() * pool.length)] || HC.heroes[0];
      grantExclusive(h.id);
      const d = exclusiveDef(h.id);
      results.push({ kind:'exclusive', rarity:h.rarity, name:exclusiveName(d),
        sub:(HC.lang === 'id' ? 'Exclusive ' : 'Exclusive for ') + h.name, icon:'icon-crown', heroId:h.id });
    } else if (banner === 'spirit'){
      const pool = SPIRITS_V49.filter(x => x.rarity === tier);
      const sp = pool[Math.floor(Math.random() * pool.length)] || SPIRITS_V49[0];
      grantSpirit(sp.id);
      results.push({ kind:'spirit', rarity:sp.rarity, name:spiritName(sp),
        sub:sp.element.toUpperCase() + ' · ' + sp.stat.toUpperCase() + ' +' + Math.round(sp.pct*100) + '%', icon:'item2-spirit-essence' });
    }
    HC.save.stats.summons++;
  }
  persist();
  return results;
}

/* ---- Drop item acak kemenangan battle ---- */
function doSummonBannerFree(banner){
  const tier = rollTierV49(banner);
  if (banner === 'spirit'){
    const pool = SPIRITS_V49.filter(x => x.rarity === tier);
    const sp = pool[Math.floor(Math.random() * pool.length)] || SPIRITS_V49[0];
    grantSpirit(sp.id);
    return { name: spiritName(sp), rarity: sp.rarity };
  }
  return null;
}
// v7.2 drop per blok 5 stage ala Epic Seven: gold + diamond langka +
// material utama (gear-stone) + SATU material khusus khas blok itu.
const BLOCK_SPECIALS = ['spirit-essence','skill-book','exclusive-shard','awaken-fire',
  'awaken-water','awaken-wind','awaken-earth','awaken-light','awaken-shadow','awaken-void','relic-shard','xp-tome-m'];
function stageBlockInfo(stage){
  const m = stage && /^([0-9]+)-([0-9]+)$/.exec(stage.id || '');
  if (!m) return null;
  const ch = +m[1], stg = +m[2];
  const block = Math.min(3, Math.floor((stg - 1) / 5));
  const special = BLOCK_SPECIALS[(ch * 4 + block) % BLOCK_SPECIALS.length];
  return { ch, stg, block, special, main:'gear-stone',
    label:'Chapter ' + ch + ' Stage ' + (block * 5 + 1) + '-' + Math.min(18, block * 5 + 5) };
}
function rollItemDropV49(stage, firstClear){
  const boss = stage && (stage.boss || stage.miniboss);
  // diamond drop langka terpisah
  HC.lastDiamondDrop = 0;
  if (Math.random() < (boss ? 0.15 : 0.06)){ HC.save.gems += 1; HC.lastDiamondDrop = 1; }
  const info = stageBlockInfo(stage);
  const r = Math.random();
  if (info){
    const specialRate = firstClear ? 1 : (boss ? 0.40 : 0.25); // 1st clear 100%, repeat 25% (boss 40%)
    if (r < specialRate){ grantItemV49(info.special, 1); return { id: info.special, qty: 1, block: info.label }; }
    if (r < specialRate + 0.30){ grantItemV49('gear-stone', 1); return { id:'gear-stone', qty:1, block: info.label }; }
    if (r < specialRate + 0.45){ grantItemV49('xp-tome-s', 1); return { id:'xp-tome-s', qty:1, block: info.label }; }
    return null;
  }
  const table = boss
    ? [['exclusive-shard',1,0.05],['spirit-essence',1,0.13],['gear-stone',1,0.25],['xp-tome-m',1,0.37]]
    : [['gear-stone',1,0.06],['xp-tome-s',1,0.14],['spirit-essence',1,0.20]];
  for (const [id, qty, cum] of table){
    if (r < cum){ grantItemV49(id, qty); return { id, qty }; }
  }
  return null;
}

function heroStats(heroId){
  const h = heroDef(heroId); const o = HC.save.owned[heroId];
  const lvl = o ? o.lvl : 1;
  const g = h.growth_per_level || {};
  const st = {
    hp: h.base_stats.hp + (g.hp||0)*(lvl-1),
    atk: h.base_stats.atk + (g.atk||0)*(lvl-1),
    def: h.base_stats.def + (g.def||0)*(lvl-1),
    spd: h.base_stats.spd + (g.spd||0)*(lvl-1),
    mp: h.base_stats.mp + (g.mp||0)*(lvl-1),
  };
  if (bondLv(heroId) >= 2 && h.bond_stat) for (const [k,v] of Object.entries(h.bond_stat)) st[k] = (st[k]||0) + v;
  const { bonus, sets } = heroGearBonus(heroId);
  // flat gear/relic bonus
  for (const k of ['hp','atk','def','spd','mp']) st[k] += (bonus[k] || 0);
  // set % bonus (2+ piece): diterapkan ke stat setelah flat bonus
  for (const [setId, n] of Object.entries(sets)){
    if (n < 2) continue;
    const set = (HC.tuning.equipment.sets || []).find(s => s.id === setId);
    if (!set) continue;
    for (const [k, v] of Object.entries(set.bonus)){
      if (k === 'crit') continue;
      st[k] = Math.round(st[k] * (1 + v));
    }
  }
  const pb = powerBonusV49(heroId, st);
  for (const k of ['hp','atk','def','spd','mp']) st[k] += (pb[k] || 0);
  let crit = 0.10;
  const thornSet = Object.entries(sets).find(([s,n]) => s === 'thorn' && n >= 2);
  if (thornSet) crit += 0.10;
  return { ...st, lvl, crit, critDmg: 1.5, eff: 0, effRes: 0, sets };
}
function xpToNext(lvl){ return 100 * lvl; }
function grantXp(heroId, xp){
  const o = HC.save.owned[heroId]; if (!o) return [];
  const ups = [];
  o.xp += xp;
  while (o.lvl < MAX_LEVEL && o.xp >= xpToNext(o.lvl)){ o.xp -= xpToNext(o.lvl); o.lvl++; ups.push(o.lvl); }
  if (o.lvl >= MAX_LEVEL) o.xp = Math.min(o.xp, xpToNext(MAX_LEVEL));
  return ups;
}

/* ------------------------------ Summon ---------------------------------- */
function summonRoll(mode){
  const s = HC.tuning.summon, p = HC.save.pity;
  if (mode === 'normal'){
    const r = Math.random();
    const tier = r < 0.015 ? 'SSR' : r < 0.115 ? 'SR' : r < 0.50 ? 'R' : 'N'; // v7.9.3 normal SSR 1,5% SR 10% R 38,5% N 50%
    const pool = HC.heroes.filter(h => h.rarity === tier);
    return pool[Math.floor(Math.random() * pool.length)];
  }
  let tier;
  if (p.ur >= 199) tier = 'UR'; // v7.9.3 pity UR 200
  else if (p.ssr >= 29) tier = 'SSR';
  else if (p.sr >= 9) tier = 'SR';
  else {
    const r = Math.random();
    if (r < s.rates.UR) tier = 'UR';
    else if (r < s.rates.UR + s.rates.SSR) tier = 'SSR';
    else if (r < s.rates.UR + s.rates.SSR + s.rates.SR) tier = 'SR';
    else if (r < s.rates.UR + s.rates.SSR + s.rates.SR + s.rates.R) tier = 'R';
    else tier = 'N';
  }
  // reset rules: UR resets all; SSR resets sr+ssr; SR resets sr; else all +1
  if (tier === 'UR'){ p.sr = 0; p.ssr = 0; p.ur = 0; }
  else if (tier === 'SSR'){ p.sr = 0; p.ssr = 0; p.ur++; }
  else if (tier === 'SR'){ p.sr = 0; p.ssr++; p.ur++; }
  else { p.sr++; p.ssr++; p.ur++; }
  const pool = HC.heroes.filter(h => h.rarity === tier);
  const hero = pool[Math.floor(Math.random() * pool.length)];
  return hero;
}
function grantSummonHero(hero){
  const isNew = !HC.save.owned[hero.id];
  let fragments = 0, starBefore = 0, starAfter = 0, dawnGain = 0;
  if (isNew) HC.save.owned[hero.id] = { lvl: 1, xp: 0, bond: 0, battles: 0, star: 0 };
  else {
    starBefore = starLv(hero.id);
    if (starBefore < starCap(hero.id)){
      HC.save.owned[hero.id].star = starBefore + 1;
    } else {
      fragments = DUP_FRAGMENTS[hero.rarity] || 5;
      grantHeroFragments(hero.id, fragments);
      HC.save.stats.duplicateFragments = (HC.save.stats.duplicateFragments || 0) + fragments;
    }
    starAfter = starLv(hero.id);
    dawnGain = (hero.rarity==='UR'||hero.rarity==='SSR') ? 2 : 1;
    grantItemV49('dawn-fragment', dawnGain);
  }
  return { hero, isNew, fragments, fragmentTotal: heroFragmentCount(hero.id),
    starBefore, starAfter, starCap: starCap(hero.id), dawnGain };
}
function doSummon(count, mode){
  mode = mode || 'diamond';
  if (mode === 'normal' || mode === 'premium' || mode === 'collab'){
    const vid = mode === 'normal' ? 'voucher-normal' : 'voucher-premium';
    if (itemCountV49(vid) < count) return null;
    spendItemV49(vid, count);
  } else {
    const cost = count === 10 ? HC.tuning.summon.cost_x10_gems : HC.tuning.summon.cost_single_gems;
    if (HC.save.gems < cost) return null;
    HC.save.gems -= cost;
  }
  const results = [];
  for (let i = 0; i < count; i++){
    const hero = summonRoll(mode);
    results.push(grantSummonHero(hero));
    HC.save.stats.summons++;
    if (hero.rarity === 'SR') HC.save.stats.srSummoned++;
    if (hero.rarity === 'SSR') HC.save.stats.ssrSummoned++;
    if (hero.rarity === 'UR') HC.save.stats.urSummoned++;
  }
  persist();
  return results;
}

/* --------------------------- Quests & Achievements ---------------------- */
const QUEST_TARGETS = { win3:3, skills:5, boss:1, upgrade:1, summon:1, heal:200,
  flawless:1, spend:50, win5:5, guard:3, items:2, crit:3, relic:1, gold:200,
  summon2:2, fullparty:1, auto:1, shop:1, craft:1, expedition:1, hard:1, hunt:1, sweep:1, talent:1, reforge:1 };
const QUEST_PROGRESS = { win3: s=>s.stats.wins, skills: s=>s.stats.skillsUsed,
  boss: s=>s.stats.bossWins, upgrade: s=>s.stats.upgrades, summon: s=>s.stats.summons,
  heal: s=>s.stats.healTotal, flawless: s=>s.stats.flawlessWins, spend: s=>s.stats.goldSpent,
  win5: s=>s.stats.wins, guard: s=>s.stats.guards, items: s=>s.stats.itemsUsed,
  crit: s=>s.stats.crits, relic: s=>s.stats.relicsEquipped, gold: s=>s.stats.goldEarned,
  summon2: s=>s.stats.summons, fullparty: s=>s.stats.fullPartyWins, auto: s=>s.stats.autoWins,
  shop: s=>s.stats.shopBuys||0, craft: s=>s.stats.crafts||0, expedition: s=>s.stats.expeditionsDone||0,
  hard: s=>s.stats.hardWins||0, hunt: s=>s.stats.huntWins||0, sweep: s=>s.stats.sweeps||0,
  talent: s=>s.stats.talentBuys||0, reforge: s=>s.stats.reforges||0 };
function questDayKey(){ return new Date().toISOString().slice(0,10); }
function questResetIfNeeded(){
  const q = HC.save.quests;
  if (q.date !== questDayKey()){ HC.save.quests = { date: questDayKey(), pts: 0, done: {}, claimed: {} }; persist(); }
}
function questDefs(){ return HC.tuning.daily_quests.definitions || []; }
function questName(key){ return HC.tuning.daily_quests.quest_names[key] || key; }
function questPtsTotal(){
  // poin hari ini: hanya 5 quest rotasi hari ini (bukan semua 17).
  let pts = 0;
  for (const d of todayQuestDefs()) if (questDone(d)) pts += d.pts;
  return pts;
}
function questDone(d){
  const p = (QUEST_PROGRESS[d.id] || (()=>0))(HC.save);
  return p >= (QUEST_TARGETS[d.id] || 1);
}
function questProgressText(d){
  const p = (QUEST_PROGRESS[d.id] || (()=>0))(HC.save);
  return Math.min(p, QUEST_TARGETS[d.id] || 1) + '/' + (QUEST_TARGETS[d.id] || 1);
}

/* ------------- v3.6 retention: Upah Peristirahatan / Misi Mingguan / Serbuan Kilat ------------- */
/* Data di data/idle.json + data/weekly.json (lihat CONTENT-NOTES.md §22).
   Fallback di sini sama dengan JSON, supaya game tetap jalan bila JSON
   gagal dimuat. TIDAK ADA angka balance lama yang disentuh. */
function idleCfg(){
  const j = HC.idle || {};
  return { capHours: j.cap_hours != null ? j.cap_hours : 8,
    minMinutes: j.min_minutes != null ? j.min_minutes : 15,
    ratePct: j.rate_pct != null ? j.rate_pct : 0.4,
    matPerHour: (j.material_per_hour && j.material_per_hour.chapter != null) ? j.material_per_hour.chapter : 0.5,
    orePerHour: (j.material_per_hour && j.material_per_hour['dawn-ore'] != null) ? j.material_per_hour['dawn-ore'] : 0.25 };
}
/* Stage tertinggi yang sudah clear, dalam urutan progres (tuning lalu
   chapters.json). Null bila belum ada stage yang clear. */
function highestClearedStage(){
  const list = allStages();
  let best = null;
  for (const st of list) if (HC.save && HC.save.cleared && HC.save.cleared[st.id]) best = st;
  return best;
}
/* Upah yang menunggu klaim — null bila belum layak (belum ada stage clear,
   atau pergi < minMinutes). hours sudah di-cap; gold dibulatkan; material
   dibulatkan ke bawah (floor) supaya tidak ada pecahan. */
function idlePending(nowMs){
  if (!HC.save || !HC.save.idle) return null;
  const st = highestClearedStage();
  if (!st) return null;
  const cfg = idleCfg();
  const now = nowMs || Date.now();
  const elapsedMs = now - (HC.save.idle.lastSeenAt || now);
  if (elapsedMs < cfg.minMinutes * 60000) return null;
  const hours = Math.min(cfg.capHours, elapsedMs / 3600000);
  const goldPerHour = Math.round(cfg.ratePct * (st.gold_reward || 0));
  const gold = Math.round(hours * goldPerHour);
  const mats = [];
  const chapQty = Math.floor(hours * cfg.matPerHour);
  if (chapQty > 0) mats.push({ id: chapterMaterialForStage(st.id), qty: chapQty });
  const oreQty = Math.floor(hours * cfg.orePerHour);
  if (oreQty > 0) mats.push({ id: 'dawn-ore', qty: oreQty });
  return { stageId: st.id, hours, gold, materials: mats };
}
/* Klaim upah: tambah gold + material, catat lastSeenAt/lastClaimAt = now
   (supaya tidak bisa diklaim dua kali), counter +1, persist. */
function doIdleClaim(nowMs){
  const p = idlePending(nowMs);
  if (!p) return { ok: false, reason: 'none' };
  const now = nowMs || Date.now();
  HC.save.gold += p.gold;
  HC.save.stats.goldEarned = (HC.save.stats.goldEarned || 0) + p.gold;
  HC.save.stats.maxGoldHeld = Math.max(HC.save.stats.maxGoldHeld || 0, HC.save.gold);
  for (const m of p.materials)
    HC.save.materials[m.id] = materialCount(m.id) + m.qty;
  HC.save.idle.lastSeenAt = now;
  HC.save.idle.lastClaimAt = now;
  HC.save.stats.idleClaims = (HC.save.stats.idleClaims || 0) + 1;
  HC.save.stats.idleGoldEarned = (HC.save.stats.idleGoldEarned || 0) + p.gold;
  persist();
  return { ok: true, ...p };
}
/* Kunci minggu ISO (UTC): 'YYYY-Www', mis. 2026-W50. Senin = awal minggu.
   Dipakai reset Misi Mingguan — konvensi tanggal UTC yang sama seperti
   questDayKey untuk quest harian. */
function isoWeekKey(d){
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = (date.getUTCDay() + 6) % 7; // Senin = 0
  date.setUTCDate(date.getUTCDate() - day + 3); // Kamis minggu ini
  const firstThu = new Date(Date.UTC(date.getUTCFullYear(), 0, 4));
  const fday = (firstThu.getUTCDay() + 6) % 7;
  firstThu.setUTCDate(firstThu.getUTCDate() - fday + 3);
  const week = 1 + Math.round((date - firstThu) / (7 * 86400000));
  return date.getUTCFullYear() + '-W' + String(week).padStart(2, '0');
}
function weeklyResetIfNeeded(){
  if (!HC.save) return;
  if (!HC.save.weekly || typeof HC.save.weekly !== 'object')
    HC.save.weekly = { week: '', claimed: {} };
  const wk = isoWeekKey(new Date());
  if (HC.save.weekly.week !== wk){ HC.save.weekly = { week: wk, claimed: {} }; persist(); }
}
/* Rotasi mingguan: 5 dari pool 17 quest yang sama dengan harian; seed =
   tahun*100 + nomor minggu ISO, index = (seed + i*7) % 17 — pola yang sama
   seperti rotasi harian (seed YYYYMMDD, step 7), hanya seed-nya mingguan. */
function weeklyQuestIds(){
  const order = (HC.storyData && HC.storyData.daily_rotation && HC.storyData.daily_rotation.quest_order)
    || questDefs().map(d => d.id);
  const wk = isoWeekKey(new Date());
  const seed = parseInt(wk.replace(/-W/, ''), 10) || 0;
  const ids = [];
  for (let i = 0; i < 5; i++) ids.push(order[(seed + i * 7) % order.length]);
  return ids;
}
function weeklyQuestDefs(){
  const ids = weeklyQuestIds();
  const byId = {};
  for (const d of questDefs()) byId[d.id] = d;
  return ids.map(id => byId[id]).filter(Boolean);
}
function weeklyTarget(id){
  const t = (HC.weekly && HC.weekly.targets) || {};
  if (t[id] != null) return t[id];
  return (QUEST_TARGETS[id] || 1) * 5;
}
function weeklyReward(){
  const r = (HC.weekly && HC.weekly.rewards) || {};
  return { gold: r.gold != null ? r.gold : 300, gems: r.gems != null ? r.gems : 15, energy: 30 };
}
function weeklyDone(d){
  const p = (QUEST_PROGRESS[d.id] || (() => 0))(HC.save);
  return p >= weeklyTarget(d.id);
}
function weeklyProgressText(d){
  const p = (QUEST_PROGRESS[d.id] || (() => 0))(HC.save);
  const t = weeklyTarget(d.id);
  return Math.min(p, t) + '/' + t;
}
/* Klaim 1 misi mingguan: hanya bila selesai minggu ini dan belum diklaim.
   Hadiah dari weekly.json (150 gold + 10 gems). */
function doWeeklyClaim(questId){
  weeklyResetIfNeeded();
  const d = weeklyQuestDefs().find(x => x.id === questId);
  if (!d) return { ok: false, reason: 'no-quest' };
  if (!weeklyDone(d)) return { ok: false, reason: 'not-done' };
  if (HC.save.weekly.claimed[questId]) return { ok: false, reason: 'claimed' };
  const rw = weeklyReward();
  HC.save.weekly.claimed[questId] = true;
  HC.save.gold += rw.gold;
  HC.save.gems += rw.gems;
  HC.save.energy = Math.min(energyCfg().max, (HC.save.energy || 0) + (rw.energy || 0));
  grantItemV49('voucher-premium', 1);
  HC.save.stats.goldEarned = (HC.save.stats.goldEarned || 0) + rw.gold;
  HC.save.stats.maxGoldHeld = Math.max(HC.save.stats.maxGoldHeld || 0, HC.save.gold);
  HC.save.stats.maxGemsHeld = Math.max(HC.save.stats.maxGemsHeld || 0, HC.save.gems);
  HC.save.stats.weeklyClaims = (HC.save.stats.weeklyClaims || 0) + 1;
  persist();
  return { ok: true, gold: rw.gold, gems: rw.gems };
}
/* Serbuan Kilat: clear instan stage yang sudah clear, tanpa battle.
   Syarat: Normal → cleared[stageId]; Hard → clearedHard[stageId].
   Biaya = biaya energy normal stage itu × times (5 biasa / 10 boss,
   Hard 8 / 15). Hadiah per serbuan = hadiah ULANGI biasa: Normal =
   gold_reward + gems_reward + xp_reward + material tier (tanpa relik,
   tanpa shard, tanpa gear drop RNG, tanpa first-clear); Hard = hadiah
   ulangi Hard (gold 20% min 5, gems 0, XP penuh — hardRewardFor).
   XP dibagi ke hero party seperti victory (xpEach = xp/party, grantXp).
   BUKAN battle: stats.wins / battles / bossWins TIDAK naik. */
function doSweep(stageId, times, hard){
  times = Math.max(1, Math.min(10, times | 0 || 1));
  const st = stageDef(stageId);
  if (!st) return { ok: false, reason: 'no-stage' };
  if (hard ? !hardCleared(stageId) : !HC.save.cleared[stageId])
    return { ok: false, reason: 'locked' };
  const disp = hard ? hardStageDef(st) : st;
  applyEnergyRegen();
  const cost = stageEnergyCost(disp) * times;
  if (HC.save.energy < cost) return { ok: false, reason: 'energy', need: cost, have: HC.save.energy };
  let gold = 0, gems = 0, xp = 0, mats = [];
  if (hard){
    const rw = hardRewardFor(disp);
    gold = rw.gold * times; gems = rw.gems * times; xp = rw.xp * times;
    mats = craftDropForStage(Object.assign({}, st, { hard: false }));
  } else {
    gold = Math.max(5, Math.round(st.gold_reward * 0.35)) * times; gems = 0; xp = Math.round(st.xp_reward * 0.7) * times;
    mats = craftDropForStage(st);
  }
  const matsTotal = [];
  for (const m of mats){
    const q = m.qty * times;
    if (q > 0) matsTotal.push({ id: m.id, qty: q });
  }
  HC.save.energy -= cost;
  HC.save.energyUpdatedAt = Date.now();
  HC.save.gold += gold;
  HC.save.gems += gems;
  HC.save.stats.goldEarned = (HC.save.stats.goldEarned || 0) + gold;
  HC.save.stats.maxGoldHeld = Math.max(HC.save.stats.maxGoldHeld || 0, HC.save.gold);
  HC.save.stats.maxGemsHeld = Math.max(HC.save.stats.maxGemsHeld || 0, HC.save.gems);
  for (const m of matsTotal)
    HC.save.materials[m.id] = materialCount(m.id) + m.qty;
  const party = HC.save.party.filter(id => HC.save.owned[id]);
  const xpEach = party.length ? Math.round(xp / party.length) : 0;
  const levelUps = [];
  for (const hid of party){
    const ups = grantXp(hid, xpEach);
    if (ups.length) levelUps.push(heroDef(hid).name + ' → Lv' + HC.save.owned[hid].lvl);
  }
  const sweepItems = [];
  for (let i = 0; i < times; i++){ const it = rollItemDropV49(st, false); if (it) sweepItems.push(it); }
  HC.save.stats.sweeps = (HC.save.stats.sweeps || 0) + times;
  persist();
  return { ok: true, times, cost, gold, gems, xpEach, materials: matsTotal, levelUps, items: sweepItems };
}
const ACH_PROGRESS = {
  'first-dawn': s => s.cleared['1-1'] ? 1 : 0,
  'explorer': s => ['1-1','1-2','1-3','1-4','1-5'].filter(x=>s.cleared[x]).length,
  'groves-end': s => s.cleared['1-B'] ? 1 : 0,
  'shardbearer': s => s.shard ? 1 : 0,
  'first-summon': s => Math.min(s.stats.summons,1),
  'defector': s => s.owned['ryn'] ? 1 : 0,
  'full-party': s => Math.min(Object.keys(s.owned).length,5),
  'collector': s => Math.min(Object.keys(s.owned).length,10),
  'mythic': s => Object.keys(s.owned).some(id=>heroDef(id).rarity==='UR') ? 1:0,
  'set-dresser': s => { for (const id of Object.keys(s.owned)){ const st=heroStats(id); if (Object.values(st.sets||{}).some(n=>n>=2)) return 1; } return 0; },
  'sharpened': s => s.gearInv.some(g=>g.lvl>=5)?1:0,
  'relic-hunter': s => Math.min(s.relics.length,3),
  'level5': s => Object.values(s.owned).some(o=>o.lvl>=5)?1:0,
  'level10': s => Object.values(s.owned).some(o=>o.lvl>=10)?1:0,
  'veteran': s => Math.min(s.stats.wins,25),
  'untouchable': s => Math.min(s.stats.flawlessWins,1),
  'devotion': s => Math.min(Object.keys(s.questDays||{}).length,1),
  'shop-friend': s => Math.min(s.stats.shopBuys,10),
  'bonded': s => Object.keys(s.owned).some(id=>bondLv(id)>=2)?1:0,
  'dawns-hope': s => Math.min(s.clearedCount,15),
  'gear-collector': s => Math.min(new Set(s.gearInv.map(g=>g.id)).size,10),
  'gear-hoarder': s => Math.min(new Set(s.gearInv.map(g=>g.id)).size,25),
  'shop-ur': s => Math.min(s.stats.shopUrBuys,1),
  'summon-sr': s => Math.min(s.stats.srSummoned,1),
  'summon-ssr': s => Math.min(s.stats.ssrSummoned,1),
  'summon-ur': s => Math.min(s.stats.urSummoned,1),
  'auto-pilot': s => Math.min(s.stats.autoWins,5),
  'auto-master': s => Math.min(s.stats.autoWins,25),
  'full-house': s => Math.min(Object.keys(s.owned).length,25),
  'grand-collection': s => Math.min(Object.keys(s.owned).length,50),
  'ur-trio': s => Math.min(Object.keys(s.owned).filter(id=>heroDef(id).rarity==='UR').length,3),
  'every-rarity': s => RARITY_ORDER.filter(r=>Object.keys(s.owned).some(id=>heroDef(id).rarity===r)).length>=5?1:0,
  'upgrade-master': s => Math.min(s.stats.upgrades,10),
  'rich': s => Math.min(s.gold,1000),
  'gem-hoarder': s => Math.min(s.gems,200),
  'flawless-3': s => Math.min(s.stats.flawlessWins,3),
  'boss-slayer': s => Math.min(s.stats.bossWins,3),
  'skill-master': s => Math.min(s.stats.skillsUsed,50),
  'healer': s => Math.min(s.stats.healTotal,2000),
  'devotion-3': s => Math.min(Object.keys(s.questDays||{}).length,3),
};
function achDone(a){ const f = ACH_PROGRESS[a.id]; return f ? f(HC.save) >= a.need : false; }
function achProgress(a){ const f = ACH_PROGRESS[a.id]; return f ? Math.min(f(HC.save), a.need) : 0; }

/* ------------------------------ Audio ----------------------------------- */
const AudioMan = {
  ensureMusic(scene, key){
    // Musik dimuat di latar belakang (lihat BootScene.loadDeferred) —
    // catat yang diinginkan; begitu file-nya tiba, loader memutarnya.
    HC.musicWanted = key;
    if (HC.muted) return;
    if (HC.musicKey === key && HC.musicObj && HC.musicObj.isPlaying) return;
    if (!scene.cache.audio.exists(key)) return;
    try {
      if (HC.musicObj) HC.musicObj.stop();
      HC.musicObj = scene.sound.add(key, { loop: true, volume: 0.45 });
      HC.musicObj.play();
      HC.musicKey = key;
    } catch(e){}
  },
  stopMusic(){
    try { if (HC.musicObj) HC.musicObj.stop(); } catch(e){}
    HC.musicKey = null; HC.musicObj = null;
  },
  sfx(scene, key){
    if (HC.muted) return;
    if (!scene.cache.audio.exists(key)) return;
    try { scene.sound.play(key, { volume: 0.7 }); } catch(e){}
  },
  setMuted(m){ HC.muted = m; if (HC.save){ HC.save.muted = m; persist(); } savePrefs();
    if (m) this.stopMusic(); },
};

/* ============================ UI helpers ================================ */
function SW(s){ return s.scale.width; }
function SH(s){ return s.scale.height; }
function LAND(s){ return SW(s) > SH(s) * 1.05; }
const FONT_DISPLAY = 'Cinzel, Georgia, serif';
const FONT_BODY = "'Alegreya Sans', 'Segoe UI', sans-serif";
function uiFont(size, bold){ return { fontFamily: size >= 20 ? FONT_DISPLAY : FONT_BODY, fontSize: size + 'px', fontStyle: bold ? 'bold' : 'normal' }; }
function uiText(s, x, y, str, size, color, opts){
  const o = Object.assign({ fontFamily: ((opts && opts.display) || size >= 20) ? FONT_DISPLAY : FONT_BODY,
    fontSize: size + 'px', color: color || COLORS.text }, opts || {});
  delete o.display;
  const t = s.add.text(x, y, str, o);
  if (opts && opts.origin !== undefined){
    if (Array.isArray(opts.origin)) t.setOrigin(opts.origin[0], opts.origin[1]);
    else t.setOrigin(opts.origin, opts.origin);
  }
  return t;
}
function uiCover(s, key){
  const img = s.add.image(SW(s)/2, SH(s)/2, key);
  const iw = img.width, ih = img.height;
  const sc = Math.max(SW(s)/iw, SH(s)/ih);
  img.setScale(sc);
  return img;
}
function uiDim(s, alpha){
  return s.add.rectangle(0, 0, SW(s), SH(s), 0x0b1026, alpha == null ? 0.45 : alpha).setOrigin(0, 0);
}
// v3.8 interior premium: latar navy-violet bergradasi + vignette emas tipis
function uiSceneBg(s){
  // v5.7 palet premium dark fantasy: midnight navy/indigo + violet + teal,
  // aksen emas mahkota. Tanpa coklat pastel/muted beige (kritik Zulfan).
  const W = SW(s), H = SH(s), g = s.add.graphics();
  g.fillGradientStyle(0x17131f, 0x100d16, 0x050407, 0x0a0810, 1);
  g.fillRect(0, 0, W, H);
  g.fillGradientStyle(0x3a2a5e, 0x1c1428, 0x050407, 0x050407, 0.34, 0.26, 0, 0);
  g.fillRect(0, 0, W, H * 0.46);
  g.fillStyle(0x2dd4bf, 0.05); g.fillCircle(W * 0.88, H * 0.10, Math.max(W, H) * 0.30);
  g.fillStyle(0x8b5cf6, 0.07); g.fillCircle(W * 0.06, H * 0.86, Math.max(W, H) * 0.34);
  const BG_BY_SCENE = { Summon:'summon', Chapters:'adventure', HeroChapters:'adventure', Arena:'arena-bar', Guild:'guild', Shop:'shop', Quests:'quest', Bag:'bag', Equipment:'bag', Formation:'formation', Roster:'academy', HeroDetail:'academy', LiveOps:'announcement', Bond:'tavern', Bestiary:'academy', Craft:'shop', Spire:'arena', Hunt:'adventure', Expedition:'adventure', Talent:'settings', Labyrinth:'cathedral' };
  const bgName = BG_BY_SCENE[s.scene && s.scene.key] || 'academy';
  if (s.textures && s.textures.exists('scene-bg-' + bgName)){
    const bgim = s.add.image(W/2, H/2, 'scene-bg-' + bgName);
    bgim.setScale(Math.max(W/bgim.width, H/bgim.height)); bgim.setAlpha(0.92); bgim.setName('scene-bg-' + bgName);
    const veil = s.add.graphics();
    veil.fillGradientStyle(0x070b20, 0x070b20, 0x070b20, 0x070b20, 0.42, 0.42, 0.62, 0.62);
    veil.fillRect(0, 0, W, H);
  } else if (s.textures && s.textures.exists('bg/hub')){ const bgim=s.add.image(W/2,H/2,'bg/hub'); bgim.setScale(Math.max(W/bgim.width,H/bgim.height)); bgim.setAlpha(0.10); bgim.setTint(0x8fa8ff); }
  return g;
}
// v4.9 medali ikon premium: SVG-nya sendiri medali emas berukir + enamel,
// jadi tampil utuh sebesar 2r tanpa lingkaran tambahan (dulu ikon garis
// kecil di dalam lingkaran = terlihat seperti gambar anak-anak).
function uiMedallion(s, x, y, iconKey, glyph, r, ringColor){
  const c = s.add.container(x, y);
  if (iconKey && s.textures.exists(iconKey)){
    const ic = s.add.image(0, 0, iconKey); ic.setScale((r * 2.15) / ic.width); c.add(ic);
    // v6.5: tanpa ring bulet di ikon
  } else {
    const g = s.add.graphics();
    g.fillGradientStyle(0x1f2a52, 0x1f2a52, 0x121a38, 0x121a38, 0.55);
    g.fillEllipse(0, r * 0.55, r * 1.7, r * 0.55);
    c.add(g);
    c.add(s.add.text(0, 0, glyph || '✦', { fontFamily: FONT_BODY,
      fontSize: Math.round(r * 0.95) + 'px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0.5));
  }
  return c;
}
function uiPanel(s, x, y, w, h, fill, alpha){
  const g = s.add.graphics();
  if (fill == null) g.fillGradientStyle(0x211a2e, 0x1a1424, 0x0b0910, 0x0b0910, alpha == null ? 0.92 : alpha);
  else g.fillStyle(fill, alpha == null ? 0.94 : alpha);
  g.fillStyle(0x000000, 0.35); g.fillRoundedRect(x, y + 4, w, h, 18);
  g.fillGradientStyle(0x211a2e, 0x1a1424, 0x0b0910, 0x0b0910, alpha == null ? 0.92 : alpha);
  if (fill != null) g.fillStyle(fill, alpha == null ? 0.94 : alpha);
  g.fillRoundedRect(x, y, w, h, 18);
  return g;
}
function uiButton(s, x, y, w, h, label, cb, opts){
  const o = opts || {};
  const c = s.add.container(x, y);
  const bg = s.add.graphics();
  const draw = (pressed) => {
    // v7.5 tombol premium dark fantasy: gradasi violet-navy api jiwa,
    // bingkai emas ganda, kilau atas. Tanpa hijau default (Zulfan 23:07).
    bg.clear();
    const r = o.radius != null ? o.radius : 22, a = pressed ? 0.99 : 0.96;
    const rr = Math.max(r, Math.min(h / 2, 22));
    const primary = o.fill === 0x4a2a7a;
    bg.fillStyle(0x2a1450, 0.45); bg.fillRoundedRect(-w/2 - 2, -h/2 + 4, w + 4, h, rr + 2);
    bg.fillStyle(0x000000, 0.38); bg.fillRoundedRect(-w/2, -h/2 + 3, w, h, rr);
    if (primary) bg.fillGradientStyle(0x5b34a8, 0x4a2a7a, 0x241243, 0x1a0d33, a);
    else if (o.fill != null) bg.fillStyle(o.fill, a);
    else bg.fillGradientStyle(0x241c33, 0x241c33, 0x120e1a, 0x0c0912, a);
    bg.fillRoundedRect(-w/2, -h/2, w, h, rr);
    bg.fillGradientStyle(0xffffff, 0xffffff, 0xffffff, 0xffffff, pressed ? 0.03 : 0.13, pressed ? 0.03 : 0.13, 0, 0);
    bg.fillRoundedRect(-w/2 + 2, -h/2 + 2, w - 4, h * 0.46, rr);
    bg.lineStyle(1.6, o.borderColor || 0xc9a24d, o.disabled ? 0.35 : 0.95);
    bg.strokeRoundedRect(-w/2 + 0.8, -h/2 + 0.8, w - 1.6, h - 1.6, rr);
    bg.lineStyle(0.8, 0xe8dcff, o.disabled ? 0.12 : 0.38);
    bg.strokeRoundedRect(-w/2 + 3.5, -h/2 + 3.5, w - 7, h - 7, Math.max(4, rr - 3));
    // aksen api jiwa violet di ujung kiri/kanan (bukan bulet kuning)
    if (!o.disabled && w > 70){
      bg.fillStyle(0x9b6bff, pressed ? 0.95 : 0.75);
      bg.fillTriangle(-w/2 + 9, 5, -w/2 + 13, -6, -w/2 + 17, 5);
      bg.fillTriangle(w/2 - 17, 5, w/2 - 13, -6, w/2 - 9, 5);
    }
  };
  draw(false);
  const t = s.add.text(0, 0, label, { fontFamily: o.display ? FONT_DISPLAY : FONT_BODY,
    fontSize: (o.fontSize || Math.min(20, h*0.42)) + 'px', fontStyle: 'bold',
    color: o.disabled ? '#8fa0cc' : (o.textColor || COLORS.text),
    align: o.wordWrapWidth ? 'center' : 'left',
    wordWrap: o.wordWrapWidth ? { width: o.wordWrapWidth } : undefined }).setOrigin(0.5, 0.5);
  c.add([bg, t]);
  c.setSize(w, h);
  if (!o.disabled){
    // hit area eksplisit: Phaser 4 menambahkan displayOrigin ke titik lokal
    // saat hit-test, jadi koordinat hitArea dihitung dari POJOK KIRI-ATAS
    // objek (0,0), bukan dari tengah. Rect (0,0,w,h) menutupi seluruh tombol.
    c.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);
    c.input.cursor = 'pointer';
    c.on('pointerover', () => { if (!o.noHover) c.setScale(1.04); });
    c.on('pointerout', () => c.setScale(1));
    let downAt = 0, downX = 0, downY = 0;
    c.on('pointerdown', (ptr) => { draw(true); c.setScale(0.97); downAt = Date.now(); downX = ptr.x; downY = ptr.y; });
    c.on('pointerup', (ptr) => { draw(false); c.setScale(1.04);
      // v7.9.2 tap vs scroll: tap hanya gerakan kecil + singkat,
      // drag/scroll membatalkan klik (Zulfan: mau scroll malah ke-klik).
      if (s._vscrollMoved > 14) return;
      if (Math.hypot(ptr.x - downX, ptr.y - downY) > 14) return;
      if (Date.now() - downAt > 600) return;
      AudioMan.sfx(s, 'sfx-click'); if (cb) cb(); });
  }
  return c;
}
function uiIconBtn(s, x, y, label, cb, size){
  const sz = size || 44;
  const c = s.add.container(x, y);
  const bg = s.add.graphics();
  bg.fillStyle(0x000000, 0.30); bg.fillEllipse(0, sz/2 - 4, sz * 0.8, 10);
  bg.fillStyle(COLORS.panel, 0.55); bg.fillEllipse(0, 0, sz, sz);
  const t = s.add.text(0, 1, label, { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: Math.round(sz*0.5) + 'px', fontStyle: 'bold', color: COLORS.text }).setOrigin(0.5, 0.5);
  c.add([bg, t]); c.setSize(sz, sz);
  c.setInteractive(new Phaser.Geom.Rectangle(0, 0, sz, sz), Phaser.Geom.Rectangle.Contains);
  c.input.cursor = 'pointer';
  c.on('pointerdown', () => { c.setScale(0.92); AudioMan.sfx(s, 'sfx-click'); });
  c.on('pointerup', () => { c.setScale(1); if (cb) cb(); });
  return c;
}
function uiToast(s, msg){
  const w = Math.min(SW(s) - 40, 520);
  const c = s.add.container(SW(s)/2, 70).setDepth(900);
  const g = s.add.graphics();
  g.fillStyle(0x000000, 0.35); g.fillRoundedRect(-w/2, -18, w, 44, 22);
  g.fillStyle(0x141b36, 0.96); g.fillRoundedRect(-w/2, -22, w, 44, 22);
  const t = s.add.text(0, 0, msg, { fontFamily: 'Cinzel, Georgia, serif', fontSize: '16px',
    color: COLORS.text, wordWrap: { width: w - 24 }, align: 'center' }).setOrigin(0.5, 0.5);
  c.add([g, t]);
  s.tweens.add({ targets: c, y: 84, duration: 250, ease: 'Back.easeOut' });
  s.time.delayedCall(2200, () => s.tweens.add({ targets: c, alpha: 0, y: 60, duration: 300,
    onComplete: () => c.destroy() }));
  return c;
}
function uiConfirm(s, msg, onYes, onNo){
  const c = s.add.container(0, 0).setDepth(950);
  const dim = s.add.rectangle(0, 0, SW(s), SH(s), 0x000000, 0.6).setOrigin(0, 0).setInteractive();
  const w = Math.min(SW(s) - 48, 440), h = 210;
  const px = (SW(s) - w)/2, py = (SH(s) - h)/2;
  const panel = uiPanel(s, px, py, w, h);
  const t = s.add.text(SW(s)/2, py + 34, msg, { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: '17px', color: COLORS.text, wordWrap: { width: w - 40 }, align: 'center' }).setOrigin(0.5, 0);
  const bY = s.add.text(SW(s)/2 - 90, py + h - 52, '', { fontSize: '1px' });
  const yesB = uiButton(s, SW(s)/2 - 88, py + h - 44, 150, 48, T('yes'), () => { c.destroy(); if (onYes) onYes(); });
  const noB = uiButton(s, SW(s)/2 + 88, py + h - 44, 150, 48, T('no'), () => { c.destroy(); if (onNo) onNo(); });
  c.add([dim, panel, t, bY, yesB, noB]);
  return c;
}
function uiCapsule(s, x, y, iconKey, glyph, value, color){
  const c = s.add.container(x, y);
  const label = typeof value === 'string' ? value : fmt(value);
  const w = 34 + label.length * 9.5;
  const g = s.add.graphics();
  g.fillStyle(0x141b36, 0.72); g.fillRoundedRect(0, -15, w, 30, 15);
  c.add(g);
  if (iconKey && s.textures.exists(iconKey)){
    const ic = s.add.image(17, 0, iconKey); ic.setScale(27 / ic.width); c.add(ic);
  } else {
    c.add(s.add.text(17, 0, glyph, { fontFamily: FONT_BODY, fontSize: '14px',
      fontStyle: 'bold', color }).setOrigin(0.5, 0.5));
  }
  c.add(s.add.text(30, 0, label, { fontFamily: FONT_BODY, fontSize: '16px',
    fontStyle: 'bold', color }).setOrigin(0, 0.5));
  c.setData('w', w);
  return c;
}
function uiTopBar(s, opts){
  const o = opts || {};
  const c = s.add.container(0, 0).setDepth(50);
  const bar = s.add.graphics();
  bar.fillGradientStyle(0x0b1026, 0x0b1026, 0x0b1026, 0x0b1026, 0.88, 0.88, 0.55, 0.55);
  bar.fillRect(0, 0, SW(s), 54);
  bar.lineStyle(1, COLORS.gold, 0.45); bar.lineBetween(0, 54, SW(s), 54);
  c.add(bar);
  // avatar + level pemain (level = hero tertinggi yang dimiliki)
  const party0 = (HC.save && HC.save.party && HC.save.party[0]) || 'kael';
  const maxLvl = HC.save ? Math.max(1, ...Object.values(HC.save.owned || {}).map(v => v.lvl || 1)) : 1;
  if (s.textures.exists(portraitKey(party0))){
    const av = s.add.image(27, 27, portraitKey(party0));
    av.setScale(38 / av.width);
    const ring = s.add.graphics();
    const lvBg = s.add.graphics();
    lvBg.fillStyle(0xd4af37, 1); lvBg.fillRoundedRect(28, 33, 26, 15, 7);
    const lvT = s.add.text(41, 40.5, 'Lv' + maxLvl, { fontFamily: FONT_BODY, fontSize: '10.5px',
      fontStyle: 'bold', color: '#241640' }).setOrigin(0.5, 0.5);
    c.add([av, ring, lvBg, lvT]);
  }
  const gems = uiCapsule(s, 56, 27, 'icon2-diamond', '◆', HC.save ? HC.save.gems : 0, COLORS.goldLight);
  const gold = uiCapsule(s, 56 + gems.getData('w') + 8, 27, 'icon2-gold', '●', HC.save ? HC.save.gold : 0, '#ffd54f');
  c.add([gems, gold]);
  const langB = uiButton(s, SW(s) - 96, 27, 52, 34, HC.lang === 'id' ? 'ID' : 'EN', () => {
    HC.lang = HC.lang === 'id' ? 'en' : 'id';
    if (HC.save){ HC.save.lang = HC.lang; persist(); }
    savePrefs();
    s.scene.restart(s.scene.settings.data);
  }, { fontSize: 14 });
  const muteB = uiButton(s, SW(s) - 36, 27, 52, 34, HC.muted ? '✕' : '♪', () => {
    AudioMan.setMuted(!HC.muted);
    s.scene.restart(s.scene.settings.data);
  }, { fontSize: 16 });
  c.add([langB, muteB]);
  if (o.back){
    const backB = uiButton(s, 52, 76, 80, 36, '‹ ' + T('back'), () => { AudioMan.sfx(s, 'sfx-click'); s.scene.start(o.back, o.backData || {}); }, { fontSize: 15 });
    c.add(backB);
  }
  return c;
}
function fmt(n){ return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function rarityColor(r){ return COLORS.rarity[r] || '#ffffff'; }
function rarityColorInt(r){ return COLORS.rarityInt[r] || 0xffffff; }
function elemColor(el){ return COLORS.element[el] || '#ffffff'; }
function elemColorInt(el){ return COLORS.elementInt[el] || 0xffffff; }
function portraitKey(id){ return 'portrait-' + id; }
function skillIconKey(id, i){ return 'skill-icon-' + id + '-' + i; }
const ELEM_NAME = { fire:'Fire', wind:'Wind', earth:'Earth', water:'Water', light:'Light', shadow:'Shadow', void:'Void' };
/* v6.1 figur pertarungan semua 200 hero + spesies sesuai lore/keluarga/
   class/elemen/alignment (audit: manusia 194, demon 4, half-demon 1,
   hollow-touched 1; spesies visual diperluas dari keluarga/lore). */
const HERO_SPECIES = {"kael":"human","lyra":"mage","mira":"healer","ryn":"thief","elara":"human","aldric":"knight","aurel":"mage","nyx":"hollow-touched","seren":"healer","vex":"cultist","dain":"knight","sella":"elf","bram":"knight","nia":"thief","tam":"dwarf","kess":"grave-touched","fen":"birdfolk","odell":"support","yara":"healer","gorren":"dwarf","ilya":"mage","corvin":"knight","sable":"assassin","wren":"elf","maren":"healer","asha":"mage","baldric":"knight","vesper":"spirit-choir","ansel":"human","brigid":"healer","caspian":"mage","delia":"support","emric":"dwarf","farah":"mage","gideon":"human","hester":"witch-broom","ivo":"thief","juna":"pirate","kaspar":"human","liora":"mage","marek":"knight","nessa":"pirate","osric":"assassin","petra":"dwarf","quinlan":"mage","rowan":"support","sorcha":"grave-touched","tomas":"thief","ulric":"knight","vivian":"human","boro":"dwarf","calla":"healer","dov":"human","edie":"support","fenna":"mage","greta":"human","hobb":"thief","isla":"pirate","jory":"human","kip":"thief","ada":"healer","albie":"knight","ash":"human","bess":"support","bryn":"thief","cedric":"mage","clem":"human","cora":"healer","daphne":"witch-broom","dav":"knight","dora":"support","eli":"human","elsie":"healer","ezra":"mage","faye":"support","finn":"thief","gert":"dwarf","gus":"human","hana":"healer","hilda":"cultist","ibb":"thief","ike":"dwarf","jeb":"support","joy":"support","kara":"thief","kit":"human","lena":"mage","liam":"knight","mabel":"healer","milo":"mage","ned":"support","nora":"grave-touched","orla":"healer","owen":"human","per":"knight","pip":"elf","quinn":"mage","rhea":"assassin","rosa":"healer","sam":"knight","silas":"elf","tess":"pirate","tilda":"healer","ulf":"werewolf","uma":"witch-broom","vera":"spirit-choir","vic":"human","walt":"mage","willa":"knight","yann":"support","seraphine":"demon","morvain":"cultist","isolde":"knight","malachar":"demon","cassian":"support","aurelia":"healer","kaida":"pirate","dorian":"assassin","selene":"cultist","theron":"knight","yuna":"assassin","garrick":"dwarf","rowena":"mage","lucian":"half-demon","odessa":"cultist","finnick":"thief","marisol":"pirate","silvana":"assassin","hesper":"mage","tobias":"support","nadia":"thief","brunhild":"dwarf","cyrus":"mage","isolte":"mage","ragnar":"human","vesna":"witch-broom","orlando":"elf","petronel":"assassin","morgana":"witch-broom","dante":"human","althea":"healer","kazimir":"assassin","hollis":"knight","lilith":"demon","cato":"cultist","sable2":"thief","drake":"pirate","noor":"assassin","percy":"support","wren2":"rogue","marco":"pirate","hilda2":"dwarf","falk":"thief","sanna":"healer","bjorn":"bearfolk","mabel2":"grave-touched","corin":"elf","tamsin":"mage","orfeo":"spirit-choir","ignis":"cultist","clara":"support","viktor":"assassin","gemma":"elf","harlan":"knight","irina":"cultist","jago":"pirate","katya":"thief","leon":"knight","minerva":"mage","nils":"support","ophelia":"healer","pavel":"human","pippa":"support","imp":"demon","sisterwren":"birdfolk","tomtit":"birdfolk","brine":"pirate","veil":"assassin","penny":"support","basil":"healer","coral":"healer","digger":"dwarf","emberly":"support","frosty":"support","gravedigger":"grave-touched","skye":"birdfolk","kite":"support","ink":"mage","ashling":"healer","candle":"support","dusk":"assassin","dove":"birdfolk","stone":"knight","umbra":"cultist","shell":"pirate","roadie":"support","ashen":"human","verse":"spirit-choir","pasture":"healer","wick":"support"};
function battleFigureKey(id){ return 'battle-fig-' + id; }
function heroSpecies(id){ return HERO_SPECIES[id] || 'human'; }
function poseProfile(u){
  const id = (u && u.id) || '', sp = heroSpecies(id);
  const cls = (u && u.hero && u.hero.class) || '';
  let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const r = (n) => ((h >> n) % 100) / 100;
  const hover = ['demon','witch-broom','spirit-choir','birdfolk'].includes(sp);
  const heavy = ['knight','dwarf','bearfolk','werewolf'].includes(sp) || cls === 'Guardian';
  const swift = ['assassin','thief','rogue','elf'].includes(sp) || cls === 'Rogue';
  return { species: sp, hover, heavy, swift,
    idleAmp: hover ? 5 + r(2) * 4 : 1.5 + r(2) * 2,
    idleMs: 1500 + Math.floor(r(5) * 1100),
    atkAngle: (swift ? 13 : heavy ? 7 : 10) + r(8) * 6,
    atkStretch: swift ? 1.10 : heavy ? 1.04 : 1.07,
    castAngle: -(4 + r(11) * 6), castLift: hover ? 14 : 8,
    hitAngle: -(8 + r(14) * 7), deathAngle: 14 + r(17) * 10 };
}

// v5.4: portrait non-utama memakai cutout transparan (rembg u2netp) supaya
// figur menyatu dengan cardbg/scene, bukan kotak latar bawaan aset.
// Elara dikecualikan: poster gelapnya gagal cutout, tetap full-frame.
const CUT_EXCLUDE = ['elara'];
function portraitPath(id){
  return (MAIN_HEROES.includes(id) || CUT_EXCLUDE.includes(id))
    ? 'assets/heroes/' + id + '.webp'
    : 'assets/heroes-cut/' + id + '.webp?v=59';
}
function enemyKey(id){ return 'enemy-' + id; }


/* v4.9 poster hero satu layar penuh untuk loading/title: latar akademi
   cover + figur hero setinggi layar menempel tepi bawah, gradasi gelap
   kiri/bawah untuk quote — TANPA kotak/panel (kritik Zulfan 02:18 WIB).
   Slide terakhir Elara memakai poster UR cover penuh. */
const POSTER_SLIDES = ['elara', 'aldric', 'aurel', 'nyx', 'vex', 'seraphine', 'morvain']; // v5.8 UR-only, splash dibakar satu gambar
let ROSTER_IDS = POSTER_SLIDES.slice();
function makeFullPoster(s, qx, qy, qWidth, qOriginX, hideText){
  const W = SW(s), H = SH(s), land = W > H;
  const bgImg = s.add.image(W/2, H/2, '__DEFAULT').setDepth(0).setAlpha(0).setTint(0xcbb59a);
  const setBg = (id) => {
    const key = id && s.textures.exists(cardBgKey(id)) ? cardBgKey(id) : 'bg/titleBg';
    if (!s.textures.exists(key)) return;
    bgImg.setTexture(key);
    bgImg.setScale(Math.max(W / bgImg.width, H / bgImg.height));
    bgImg.setAlpha(id === 'elara' ? 0 : 0.92);
  };
  setBg();
  const mkHero = () => s.add.image(0, 0, '__DEFAULT').setDepth(1).setAlpha(0).setTint(0xdbe4ff);
  let front = mkHero(), back = mkHero();
  const grad = s.add.graphics().setDepth(2);
  grad.fillGradientStyle(0x07040f, 0x07040f, 0x07040f, 0x07040f, 0, 0, 0.82, 0.82);
  grad.fillRect(0, H * 0.52, W, H * 0.48);
  if (land){
    grad.fillGradientStyle(0x07040f, 0x07040f, 0x07040f, 0x07040f, 0.62, 0, 0.62, 0);
    grad.fillRect(0, 0, W * 0.58, H);
  } else {
    grad.fillGradientStyle(0x07040f, 0x07040f, 0x07040f, 0x07040f, 0.55, 0.55, 0, 0);
    grad.fillRect(0, 0, W, H * 0.30);
  }
  const name = uiText(s, qx, qy, '', land ? 19 : 17, COLORS.goldLight,
    { origin: [qOriginX, 1], fontStyle: 'bold' }).setDepth(3);
  name.setShadow(0, 2, '#000', 6, true, true);
  const quote = uiText(s, qx, qy + 8, '', land ? 16 : 14.5, COLORS.text,
    { origin: [qOriginX, 0], align: qOriginX === 0 ? 'left' : 'center',
      wordWrap: { width: qWidth } }).setDepth(3);
  quote.setShadow(0, 2, '#000', 6, true, true);
  const loreLine = uiText(s, qx, qy + 52, '', land ? 12.5 : 11.5, COLORS.goldLight,
    { origin: [qOriginX, 0], align: qOriginX === 0 ? 'left' : 'center',
      fontStyle: 'italic', wordWrap: { width: qWidth } }).setDepth(3);
  loreLine.setShadow(0, 2, '#000', 5, true, true);
  const show = (id) => {
    // v5.8: splash UR dibakar satu gambar penuh (figur+scene satu lukisan),
    // tidak ada cutout ditempel di atas background terpisah.
    const key = 'splash-' + id + (land ? '-landscape' : '-portrait');
    bgImg.setAlpha(0);
    if (!s.textures.exists(key)) return false;
    back.setTexture(key);
    back.setOrigin(0.5, 0.5).setPosition(W/2, H/2);
    back.setScale(Math.max(W / back.width, H / back.height));
    back.clearTint();
    back.setDepth(1.2); front.setDepth(1.1);
    s.tweens.add({ targets: back, alpha: 1, duration: 700, ease: 'Sine.easeOut' });
    s.tweens.add({ targets: front, alpha: 0, duration: 700, ease: 'Sine.easeIn' });
    const tmp = front; front = back; back = tmp;
    if (hideText){ name.setText(''); quote.setText(''); loreLine.setText(''); return true; }
    name.setText(HERO_QUOTES[id].name);
    quote.setText((QUOTE_I18N[id] && QUOTE_I18N[id][HC.lang]) || (HC.lang === 'id' ? HERO_QUOTES[id].id : HERO_QUOTES[id].en));
    loreLine.setY(qy + 14 + quote.height);
    loreLine.setText(HERO_LORE_SHORT[id] ? (HC.lang === 'en' ? HERO_LORE_SHORT[id].en : HERO_LORE_SHORT[id].id) : '');
    return true;
  };
  return { show, setBg };
}

function gridTitleX(W){ return W * 0.28; }
/* v7.8 scroll untuk semua elemen (Zulfan 01:13): daftar lama yang
   pagination diubah jadi satu scroll vertikal. Anak scene di bawah
   header dipindah ke container bermasker + drag/wheel. */
function scrollifyList(scene, topY){
  const W = SW(scene), H = SH(scene);
  const kids = scene.children.list.filter(o =>
    o && o.y !== undefined && o.y > topY && o.type !== 'Graphics' || (o && o.y > topY && o.name && o.name.indexOf('scroll') < 0));
  const movable = scene.children.list.filter((o, idx) => o && typeof o.y === 'number'
    && (o.y > topY || (o.type === 'Graphics' && idx > 8)) && !o.getData?.('noScroll'));
  if (!movable.length) return;
  const maxY = Math.max(...movable.map(o => o.y + (o.height || 40)));
  const contentH = maxY - topY + 30;
  const viewH = H - topY - 8;
  if (contentH <= viewH) return;
  const c = scene.add.container(0, 0).setDepth(5).setName('list-scroll');
  movable.forEach(o => c.add(o));
  const maskG = scene.make.graphics({ x: 0, y: 0, add: false });
  maskG.fillStyle(0xffffff, 1); maskG.fillRect(0, topY, W, viewH);
  c.setMask(maskG.createGeometryMask());
  const state = { scroll: 0, max: contentH - viewH };
  scene._listScroll = state;
  let drag = null;
  scene.input.on('pointerdown', (ptr) => {
    scene._vscrollMoved = 0;
    if (ptr.y >= topY) drag = { y0: ptr.y, s0: state.scroll };
  });
  scene.input.on('pointermove', (ptr) => {
    if (!drag || !ptr.isDown) return;
    const dy = drag.y0 - ptr.y;
    scene._vscrollMoved = Math.abs(dy);
    state.scroll = Phaser.Math.Clamp(drag.s0 + dy, 0, state.max);
    c.y = -state.scroll;
  });
  scene.input.on('pointerup', () => { drag = null; });
  scene.input.on('wheel', (ptr, objs, dx, dy) => {
    if (ptr.y >= topY){
      state.scroll = Phaser.Math.Clamp(state.scroll + dy * 0.7, 0, state.max);
      c.y = -state.scroll;
    }
  });
  const bar = scene.add.graphics().setDepth(60).setName('list-scroll-bar');
  const drawBar = () => {
    bar.clear();
    const bh = Math.max(36, viewH * viewH / contentH);
    const by = topY + (viewH - bh) * (state.max ? state.scroll / state.max : 0);
    bar.fillStyle(0xd9b36c, 0.75); bar.fillRoundedRect(W - 7, by, 4, bh, 2);
  };
  drawBar();
  scene.time.addEvent({ delay: 120, loop: true, callback: drawBar });
}
/* v7.8 scroll vertikal halus untuk semua daftar (Zulfan 00:54-00:57:
   "aku gasuka slide, mending pakai scroll aja") — drag + wheel,
   mask area, klik dibedakan dari drag. Pola daftar hero E7. */
function makeVScroll(scene, x, y, w, h, contentH, name){
  const c = scene.add.container(x, y);
  if (name) c.setName(name);
  const maskG = scene.make.graphics({ x: 0, y: 0, add: false });
  maskG.fillStyle(0xffffff, 1); maskG.fillRect(x, y, w, h);
  c.setMask(maskG.createGeometryMask());
  const state = { scroll: 0, max: Math.max(0, contentH - h), moved: 0 };
  const apply = () => { c.y = y - state.scroll; };
  const setScroll = (v) => {
    state.scroll = Phaser.Math.Clamp(v, 0, state.max); apply();
    if (bar) bar.y = y + 4 + (h - 40) * (state.max ? state.scroll / state.max : 0);
  };
  let bar = null;
  if (state.max > 0){
    bar = scene.add.graphics().setDepth(60);
    bar.fillStyle(0xc9a24d, 0.85); bar.fillRoundedRect(0, 0, 5, 36, 2);
    bar.setPosition(x + w - 8, y + 4); bar.setName((name || 'vscroll') + '-bar');
  }
  let drag = null;
  scene.input.on('pointerdown', (ptr) => {
    if (ptr.x >= x && ptr.x <= x + w && ptr.y >= y && ptr.y <= y + h)
      drag = { y0: ptr.y, s0: state.scroll };
    state.moved = 0; scene._vscrollMoved = 0;
  });
  scene.input.on('pointermove', (ptr) => {
    if (!drag || !ptr.isDown) return;
    const dy = drag.y0 - ptr.y;
    state.moved = Math.abs(dy); scene._vscrollMoved = state.moved;
    if (state.moved > 10) setScroll(drag.s0 + dy - Math.sign(dy) * 10);
  });
  scene.input.on('pointerup', () => { drag = null; });
  scene.input.on('wheel', (ptr, objs, dx, dy) => {
    if (ptr.x >= x && ptr.x <= x + w && ptr.y >= y && ptr.y <= y + h)
      setScroll(state.scroll + dy * 0.6);
  });
  apply();
  return { c, state, setScroll };
}

/* ===== v7.8 download progresif (Zulfan 16 Des 00:38, screenshot live
   v7.6 mentok LOADING): lobby tampil cepat dgn aset inti, sisa aset
   download di latar, bar progres kanan atas, menu yg asetnya belum
   siap terkunci berlabel "Download in progress" lalu terbuka sendiri.
   Pola: Play Asset Delivery fast-follow / Unity progressive loading —
   scene pertama ringan, sisanya async, progres per grup aset. */
HC.dl = HC.dl || { pct: 0, phase: 1, done: false };
const DL_GROUPS = {
  Summon: ['angel-figure', 'scene-bg-cathedral', 'icon2-summon', 'item2-voucher-premium'],
  Chapters: ['bg/battle', 'icon2-adventure'],
  Arena: ['item2-arena-ticket', 'scene-bg-arena'],
  Guild: ['icon2-guild', 'scene-bg-guild'],
  Roster: ['icon2-hero'],
  Shop: ['icon2-shop', 'scene-bg-shop'],
  Quests: ['item2-skill-book'],
  Formation: ['icon2-formation'],
};
function dlGroupReady(scene, group){
  const keys = DL_GROUPS[group] || [];
  if (!keys.every(k => scene.textures.exists(k))) return false;
  if (group === 'Roster')
    return (HC.save.party || []).filter(id => HC.save.owned[id])
      .every(id => scene.textures.exists(portraitKey(id)));
  return true;
}
function dlLabel(){
  return HC.lang === 'id' ? 'Mengunduh aset\u2026 ' : 'Downloading assets\u2026 ';
}
function downloadBar(scene){
  const W = SW(scene), H = SH(scene), land = W > H;
  const bw = 196, bx = W - bw - 10, by = land ? 62 : 116;
  const c = scene.add.container(bx, by).setDepth(950);
  c.setName('download-progress');
  const g = scene.add.graphics();
  const txt = scene.add.text(10, 5, '', { fontFamily: FONT_BODY, fontSize: '11.5px',
    fontStyle: 'bold', color: '#fff3d6' });
  txt.setName('download-progress-text');
  c.add([g, txt]);
  const draw = () => {
    const pct = HC.assetsReady ? 100 : Math.round(HC.dl.pct || 0);
    g.clear();
    g.fillStyle(0x0b1026, 0.82); g.fillRoundedRect(0, 0, bw, 34, 10);
    g.lineStyle(1.2, 0xc9a24d, 0.75); g.strokeRoundedRect(0, 0, bw, 34, 10);
    g.fillStyle(0x1f2a52, 1); g.fillRoundedRect(10, 22, bw - 20, 6, 3);
    g.fillStyle(0xd9b36c, 1);
    if (pct > 0) g.fillRoundedRect(10, 22, Math.max(6, (bw - 20) * pct / 100), 6, 3);
    txt.setText(dlLabel() + pct + '%');
    return pct;
  };
  draw();
  if (HC.assetsReady){ c.setVisible(false); return c; }
  const poll = scene.time.addEvent({ delay: 400, loop: true, callback: () => {
    if (!c.active){ poll.remove(false); return; }
    const pct = draw();
    if (HC.assetsReady || pct >= 100){
      poll.remove(false);
      scene.time.delayedCall(900, () => { if (c.active) c.destroy(); });
    }
  } });
  return c;
}
function menuLockOverlay(scene, x, y, w, h, group){
  const c = scene.add.container(x, y).setDepth(940);
  c.setName('menu-lock-' + group);
  const g = scene.add.graphics();
  g.fillStyle(0x05070f, 0.62); g.fillRoundedRect(-w/2, -h/2, w, h, 10);
  g.lineStyle(1, 0x8f86c9, 0.8); g.strokeRoundedRect(-w/2, -h/2, w, h, 10);
  const t = scene.add.text(w < 90 ? 0 : w * 0.22, 0, '\u2b07 ' + (HC.lang === 'id' ? 'Mengunduh\u2026' : 'Download in progress'),
    { fontFamily: FONT_BODY, fontSize: w < 90 ? '9.5px' : '11px', fontStyle: 'bold',
      color: '#cfc8ee', align: 'center', wordWrap: { width: w - 8 } }).setOrigin(0.5);
  t.setShadow(0, 1, '#000', 4, true, true);
  const hit = scene.add.rectangle(0, 0, w, h, 0xffffff, 0).setInteractive();
  hit.on('pointerdown', () => uiToast(scene, HC.lang === 'id'
    ? 'Download in progress \u2014 menu ini terbuka sendiri saat asetnya siap.'
    : 'Download in progress \u2014 this menu unlocks when its assets arrive.'));
  c.add([g, t, hit]);
  return c;
}

/* ============================ BootScene ================================= */
class BootScene extends Phaser.Scene {
  constructor(){ super('Boot'); }
  preload(){
    const W = SW(this), H = SH(this);
    const landB = W > H;
    this.add.rectangle(0, 0, W, H, 0x0b1026).setOrigin(0, 0);
    // v4.9 loading satu layar penuh: poster hero full-bleed + quote overlay
    const poster = makeFullPoster(this, landB ? 40 : 24, H - 128,
      landB ? Math.min(W * 0.42, 460) : W - 48, 0, true); // v7.9.2 loading: figur UR saja, tanpa nama/quote/lore
    const bootTitle = uiText(this, landB ? 40 : W/2, landB ? 44 : 40, 'HOLLOW CROWN',
      Math.min(40, W * 0.085), COLORS.goldLight,
      { origin: landB ? [0, 0] : [0.5, 0], fontStyle: 'bold' }).setDepth(4);
    bootTitle.setShadow(0, 2, '#000', 6, true, true);
    const bootLogo = this.add.image(landB ? 40 : W/2, landB ? 24 : 16, '__DEFAULT')
      .setOrigin(landB ? 0 : 0.5, 0).setAlpha(0).setDepth(4);
    const barW = Math.min(W - 96, 720);
    const barX = (W - barW) / 2, barY = H - 46; // v7.9.2 bar sendiri di bawah
    const bg = this.add.graphics().setDepth(4);
    bg.fillStyle(0x000000, 0.55); bg.fillRoundedRect(barX - 2, barY - 2, barW + 4, 12, 6);
    bg.fillStyle(0x1f2a52, 1); bg.fillRoundedRect(barX, barY, barW, 8, 4);
    const fg = this.add.graphics().setDepth(4);
    const pct = uiText(this, barX, barY + 18, 'Memuat\u2026 0%', 14, COLORS.textDim, { origin: [0, 0] }).setDepth(4);
    pct.setShadow(0, 1, '#000', 4, true, true);
    let slideIdx = 0, slideShown = false;
    const showSlide = () => { if (poster.show(POSTER_SLIDES[slideIdx % POSTER_SLIDES.length])) slideShown = true; };
    this.load.on('filecomplete', (key) => {
      if (key === 'bg/titleBg') poster.setBg();
      if (key === 'bg/logo' && this.textures.exists('bg/logo')){
        bootLogo.setTexture('bg/logo');
        bootLogo.setScale(Math.min(landB ? 360 : 320, W * 0.86) / bootLogo.width);
        bootLogo.setAlpha(1); bootTitle.setAlpha(0);
      }
      if (!slideShown && key.indexOf('splash-') === 0) showSlide();
    });
    this.time.addEvent({ delay: 5000, loop: true, callback: () => { slideIdx++; showSlide(); } });
    this.load.on('progress', (pr) => {
      if (window.__hcLoad) window.__hcLoad(68 + 28 * pr, 'Memuat data Eldoria\u2026');
      fg.clear();
      uiSoftBar(fg, barX, barY, barW, 9, pr, 0xd9b36c, 0xb07d3c);
      pct.setText((HC.lang === 'en' ? 'Loading\u2026 ' : 'Memuat\u2026 ') + Math.round(pr * 100) + '%');
    });
    this.load.on('loaderror', (f) => { console.warn('[HC] gagal muat:', f && f.key, f && f.url); });

    // v4.9 aset poster full-bleed dimuat paling awal: latar, logo, hero
    this.load.image('bg/titleBg', 'assets/sprites-v40/lobby-bg.webp?v=59');
    this.load.image('bg/logo', 'assets/bg/logo-lockup-v792.webp?v=792');
    for (const id of MAIN_HEROES) this.load.image('dyn-' + id, 'assets/sprites-v40/dyn-' + id + '.webp?v=59');
    this.load.image('summon-ur-poster', 'assets/sprites-v40/summon-ur-poster.webp?v=59');
    // v7.8 progresif: hanya splash elara (poster pertama) di preload;
    // splash UR lain masuk antrean deferred, lobby tidak menunggu.
    this.load.image('splash-elara-portrait', 'assets/splash/elara-portrait.webp?v=59');
    this.load.image('splash-elara-landscape', 'assets/splash/elara-landscape.webp?v=59');
    this.load.image('bg/introElaraL', 'assets/sprites-v40/intro-elara-v52-landscape.webp?v=59');
    this.load.image('bg/introElaraP', 'assets/sprites-v40/intro-elara-v52-portrait.webp?v=59');
    // --- data ---
    this.load.json('heroes', 'data/heroes.json?v=59');
    this.load.json('lore', 'data/lore.json?v=59');
    this.load.json('world', 'data/world.json?v=59');
    this.load.json('tuning', 'data/tuning.json?v=59');
    this.load.json('chapters', 'data/chapters.json?v=59');
    this.load.json('story', 'data/story.json?v=59');
    this.load.json('crafting', 'data/crafting.json?v=59');
    this.load.json('spire', 'data/spire.json?v=59');
    this.load.json('hardmode', 'data/hardmode.json?v=59');
    this.load.json('affinity', 'data/affinity.json?v=59');
    this.load.json('hunt', 'data/hunt.json?v=59');
    this.load.json('expedition', 'data/expedition.json?v=59');
    this.load.json('talent', 'data/talent.json?v=59');
    this.load.json('reforge', 'data/reforge.json?v=59');
    this.load.json('labyrinth', 'data/labyrinth.json?v=59');
    this.load.json('idle', 'data/idle.json?v=59');
    this.load.json('weekly', 'data/weekly.json?v=59');
    this.load.json('reactions', 'data/reactions.json?v=59');
    this.load.json('bond', 'data/bond.json?v=59');
    // --- esensial layar judul saja ---
    // Dulu SEMUA aset (~190 file, ~19 MB: 110 potret, figur blink/talk,
    // 5 musik) dimuat di sini sebelum Title tampil — di HP loading bar
    // merangkak puluhan detik dan game terasa tidak bisa dibuka.
    // Sekarang Title hanya menunggu data + bg judul (~1 MB); sisanya
    // dimuat di latar belakang oleh loadDeferred() setelah Title tampil.
    this.load.image('bg/title', 'assets/bg/title.webp');
    this.load.image('bg/titleP', 'assets/bg/title-bg-portrait.webp');
    this.load.image('bg/titleL', 'assets/bg/title-bg-landscape.webp');
    // v5.2 poster intro Elara vs Hollow King (landscape + portrait terpisah,
    // subjek utuh di area aman dialog) — dimuat awal karena prologue bisa
    // muncul sebelum antrean deferred selesai.
    this.load.audio('sfx-click', 'assets/audio/sfx-click.wav');
  }
  // Muat sisa aset di latar belakang selagi pemain di Title/Hub.
  // Boot tetap aktif (tersembunyi) sebagai tuan rumah loader sampai
  // antrean habis, lalu berhenti sendiri. Urutan antrean = prioritas:
  // yang dibutuhkan Hub duluan, musik paling akhir.
  loadDeferred(){
    if (HC.deferredStarted) return;
    HC.deferredStarted = true;
    this.load.maxParallelDownloads = 3; // v5.3: HP kentang — decode tekstur jangan berebut main thread dgn klik
    this.load.off('progress');
    HC.dl = { pct: 0, phase: 1, done: false };
    this.load.on('progress', (pr) => { HC.dl.pct = Math.max(HC.dl.pct, pr * 65); });
    // v3.6 B (Tugas 0): hubReady — true begitu SEMUA tekstur kritis Hub
    // tiba (bukan seluruh antrean deferred). Kunci ini dimuat di awal
    // antrean, jadi hubReady datang jauh sebelum musik (paling akhir).
    const HUB_CRITICAL = ['bg/hub', 'bg/hubP', 'bg/lobby', 'lobby-table-land', 'lobby-table-port',
      'fig-kael', 'fig-lyra', 'fig-mira', 'fig-ryn',
      'sit-chair-kael', 'sit-chair-lyra', 'sit-chair-mira', 'sit-chair-ryn', 'dyn-kael', 'dyn-lyra', 'dyn-mira', 'dyn-ryn', 'summon-ur-poster',
      'portrait-kael', 'portrait-lyra', 'portrait-mira', 'portrait-ryn', 'lobby-chair-side', 'lobby-table', 'icon2-energy',
      'icon-fire', 'icon-wind', 'icon-earth', 'icon-water', 'icon-light', 'icon-shadow', 'icon-void', 'ui-star',
      'icon2-adventure', 'icon-crown', 'icon2-gold', 'icon2-hero', 'item2-skill-book', 'icon2-formation', 'icon2-mail', 'icon2-settings', 'icon2-diamond', 'icon-energy'];
    const checkHubReady = () => {
      if (HC.hubReady) return;
      if (HUB_CRITICAL.every(k => this.textures.exists(k))) HC.hubReady = true;
    };
    this.load.on('filecomplete', (key, type) => {
      if (type === 'audio' && HC.musicWanted === key)
        AudioMan.ensureMusic(HC.scene || this, key);
      checkHubReady();
    });
    this.load.once('complete', () => {
      // v5.3 fase 2 latar belakang: 110 cardbg roster + musik dimuat
      // SETELAH aset kritis, paralel rendah, supaya klik ikon Hub tidak
      // macet berebut bandwidth/decode. Fallback cardbg sudah ada di
      // Roster/detail/summon bila belum tiba.
      if (!HC.deferredPhase2){
        HC.deferredPhase2 = true;
        HC.dl.phase = 2; HC.dl.pct = Math.max(HC.dl.pct, 65);
        this.load.off('progress');
        this.load.on('progress', (pr) => { HC.dl.pct = Math.max(HC.dl.pct, 65 + pr * 35); });
        this.load.maxParallelDownloads = 2;
        for (const id of ROSTER_IDS) if (!this.textures.exists(cardKey(id)))
          this.load.image(cardKey(id), 'assets/cards/' + id + '.webp?v=59');
        // v6.3 gambar skill asli tiap hero (200x2 di aset; dimuat untuk
        // hero owned saja supaya loading ringan di HP)
        const ownedIds = (HC.save && HC.save.owned) ? Object.keys(HC.save.owned) : ROSTER_IDS.slice(0, 4);
        for (const id of ownedIds) for (let i = 0; i < 2; i++)
          if (!this.textures.exists(skillIconKey(id, i)))
            this.load.image(skillIconKey(id, i), 'assets/skill-icons/' + id + '-' + i + '.webp?v=66');
        // v7.9.2 figur battle transparan hero owned (loader sempat
        // hilang; arena/panel aktif/cut-in jatuh ke portrait kotak).
        for (const id of ownedIds)
          if (!this.textures.exists(battleFigureKey(id)))
            this.load.image(battleFigureKey(id), 'assets/battle-figures/' + id + '.webp?v=62');
        // v5.7 background battle khas tiap chapter + varian musuh per chapter
        for (let n = 1; n <= 18; n++)
          if (!this.textures.exists('stagebg-ch' + n))
            this.load.image('stagebg-ch' + n, 'assets/stagebg/ch' + n + '.webp?v=59');
        const enemyIds = new Set();
        for (const e of ((HC.tuning && HC.tuning.enemies) || [])) enemyIds.add(e.id);
        for (const e of ((HC.chaptersData && HC.chaptersData.enemies) || [])) enemyIds.add(e.id);
        for (const id of enemyIds)
          if (!this.textures.exists('enemyv57-' + id))
            this.load.image('enemyv57-' + id, 'assets/enemies-v57/' + id + '.webp?v=59');
        for (const g of ((HC.tuning && HC.tuning.equipment && HC.tuning.equipment.items) || []))
          if (!this.textures.exists('gear-' + g.id))
            this.load.image('gear-' + g.id, 'assets/gear-v72/' + g.id + '.webp?v=72');
        for (const m of ['music-title','music-hub','music-explore','music-battle','music-boss'])
          if (!this.cache.audio.exists(m)) this.load.audio(m, 'assets/audio/' + m + '.mp3');
        this.load.once('complete', () => {
          HC.assetsReady = true; HC.dl.pct = 100; HC.dl.done = true;
          const cur = this.scene.manager.getScenes(true).filter(x=>x.scene.key!=='Boot')[0];
          if (cur && ['Roster','HeroDetail','Summon','Formation'].includes(cur.scene.key))
            cur.scene.restart(cur.scene.settings.data || {});
          if (HC.musicWanted) AudioMan.ensureMusic(HC.scene || this, HC.musicWanted);
          this.scene.stop('Boot');
        });
        this.load.start();
        return;
      }
      HC.assetsReady = true;
      this.scene.stop('Boot');
    });
    // --- Hub / Prologue ---
    // v4.0 sprite anime: lobby akademi + figur satu sumber tiga permukaan.
    // fig-* = pose battle samping, sit-* = duduk tampak DEPAN (lobby),
    // front-* = berdiri tampak DEPAN (poster/kartu), atk/cast/hit = pose battle.
    // v5.2: meja bundar lukisan di foreground tengah (pusat lingkaran hero),
    // background landscape + portrait terpisah + overlay meja untuk depth
    // (hero belakang di belakang meja, hero depan di depan meja).
    this.load.image('bg/lobby', 'assets/sprites-v40/lobby-bar-v70-landscape.webp?v=70');
    this.load.image('bg/hubP', 'assets/sprites-v40/lobby-bar-v70-portrait.webp?v=70');
    this.load.image('lobby-table-land', 'assets/sprites-v40/lobby-table-v70-landscape.webp?v=70');
    this.load.image('lobby-bar-counter-land', 'assets/sprites-v40/lobby-bar-counter-v70-landscape.webp?v=70');
    this.load.image('lobby-mug', 'assets/sprites-v40/mug-v70.webp?v=70');
    this.load.image('lobby-table-port', 'assets/sprites-v40/lobby-table-v70-portrait.webp?v=70');
    this.load.image('lobby-bar-counter-port', 'assets/sprites-v40/lobby-bar-counter-v70-portrait.webp?v=70');
    for (const id of MAIN_HEROES){
      this.load.image('fig-' + id, 'assets/sprites-v40/' + id + '.webp');
      this.load.image('sit-chair-' + id, 'assets/sprites-v40/sit-chair-' + id + '.webp');
      if (!this.textures.exists('dyn-' + id)) this.load.image('dyn-' + id, 'assets/sprites-v40/dyn-' + id + '.webp?v=59');
      this.load.image('front-' + id, 'assets/sprites-v40/front-' + id + '.webp');
      this.load.image('atk-' + id, 'assets/sprites-v40/atk-' + id + '.webp');
      this.load.image('cast-' + id, 'assets/sprites-v40/cast-' + id + '.webp');
      this.load.image('hit-' + id, 'assets/sprites-v40/hit-' + id + '.webp');
    }
    this.load.image('bg/hub', 'assets/sprites-v40/lobby-bar-v70-landscape.webp?v=70');
    // v4.3 aset kursi+meja lukisan anime fantasy (generate + rembg u2netp)
    this.load.image('lobby-chair-side', 'assets/sprites-v40/lobby-chair-side.webp');
    // v7.2 ikon premium painted (tool generate gambar, tema dark fantasy)
    for (const n of ['adventure','summon','arena','guild','shop','quest','mail','hero','formation','equipment','settings','background','swap','diamond','gold','energy'])
      this.load.image('icon2-' + n, 'assets/icons-v72/' + n + '.webp?v=72');
    for (const n of ['tome','skill-book','gear-stone','relic-shard','spirit-essence','exclusive-shard','potion','elixir','ether','feather','arena-ticket','chest','fragment','awaken-stone','power-charm','exclusive-card'])
      this.load.image('item2-' + n, 'assets/items-v72/' + n + '.webp?v=72');
    // v7.7 voucher premium: gambar voucher premium asli (generate tool)
    this.load.image('item2-voucher-premium', 'assets/items-v77/voucher-premium.webp?v=77');
    // v7.7 macam-macam equipment di bar summon: dimuat antrean awal
    this.load.image('gear-crownblade', 'assets/gear-v72/crownblade.webp?v=72');
    this.load.image('gear-hollow-aegis', 'assets/gear-v72/hollow-aegis.webp?v=72');
    this.load.image('gear-dawn-shield', 'assets/gear-v72/dawn-shield.webp?v=78');
    for (const sp of SPIRITS_V49)
      this.load.image('spirit2-' + sp.id, 'assets/items-v72/' + sp.id + '.webp?v=72');
    for (const id of ['elara','aldric','aurel','nyx','vex','seraphine','morvain','kael','lyra','mira','ryn','seren','dain','sella','ilya','corvin','sable','wren','maren','asha','baldric','vesper','isolde','malachar','cassian','aurelia','kaida','dorian','selene','theron','yuna','garrick'])
      this.load.image('skin-exclusive-' + id, 'assets/skins-v72/' + id + '.webp?v=72');
    for (const id of BIKINI_ART)
      this.load.image('skin-bikini-' + id, 'assets/skins-bikini-v73/' + id + '.webp?v=73');
    for (const n of ['shop','summon','adventure','arena','arena-bar','guild','quest','bag','formation','announcement','settings','tavern','academy','cathedral'])
      this.load.image('scene-bg-' + n, 'assets/scene-bg-v74/' + n + '.webp?v=74');
    this.load.image('angel-figure', 'assets/angel-v75/angel.webp?v=75');
    for (const id of POSTER_SLIDES) if (id !== 'elara'){
      if (!this.textures.exists('splash-' + id + '-portrait'))
        this.load.image('splash-' + id + '-portrait', 'assets/splash/' + id + '-portrait.webp?v=59');
      if (!this.textures.exists('splash-' + id + '-landscape'))
        this.load.image('splash-' + id + '-landscape', 'assets/splash/' + id + '-landscape.webp?v=59');
    }
    if (this.load.rigby) this.load.rigby('rigby-angel', 'assets/rigby-angel-v75/angel.skel?v=75', 'assets/rigby-angel-v75/angel.atlas?v=75');
    if (this.load.rigby) for (const id of BIKINI_ART)
      if (!HC.save || !HC.save.owned || HC.save.owned[id])
        this.load.rigby('rigby-bikini-' + id, 'assets/rigby-bikini-v73/' + id + '.skel?v=73', 'assets/rigby-bikini-v73/' + id + '.atlas?v=73');
    // v7.1 Rigby2D skeletal (autorig+mesh+IK): figur duduk hero dimiliki
    if (this.load.rigby) for (const h of (HC.heroes || []))
      if (!HC.save || !HC.save.owned || HC.save.owned[h.id])
        this.load.rigby('rigby-lobby-' + h.id, 'assets/rigby-lobby-v72/' + h.id + '.skel?v=72', 'assets/rigby-lobby-v72/' + h.id + '.atlas?v=72');
    if (this.load.rigby) for (const h of (HC.heroes || []))
      if (!HC.save || !HC.save.owned || HC.save.owned[h.id])
        this.load.rigby('rigby-battle-' + h.id, 'assets/rigby-lobby-v72/' + h.id + '.skel?v=72', 'assets/rigby-lobby-v72/' + h.id + '.atlas?v=72');
    this.load.image('lobby-table', 'assets/sprites-v40/lobby-table.webp');
    if (!this.textures.exists('summon-ur-poster')) this.load.image('summon-ur-poster', 'assets/sprites-v40/summon-ur-poster.webp?v=59');
    // v5.4 art subjek sendiri per banner summon
    for (const b of ['gear','exclusive','spirit'])
      if (!this.textures.exists('summon-' + b + '-poster'))
        this.load.image('summon-' + b + '-poster', 'assets/sprites-v40/summon-' + b + '-poster.webp?v=59');
    this.load.image('bg/battle', 'assets/sprites-v40/battle-bg-v46.webp');
    this.load.image('bg/hub2', 'assets/bg/hub-bg.webp');
    this.load.image('lobby-bg-tavern', 'assets/scene-bg-v74/tavern.webp?v=74');
    this.load.image('lobby-bg-academy', 'assets/scene-bg-v74/academy.webp?v=74');
    this.load.image('lobby-bg-ember', 'assets/scene-bg-v74/arena.webp?v=74');
    this.load.image('lobby-bg-frost', 'assets/scene-bg-v74/frost.webp?v=74');
    this.load.image('lobby-bg-abyss', 'assets/scene-bg-v74/summon.webp?v=74');
    this.load.image('lobby-bg-throne', 'assets/scene-bg-v74/announcement.webp?v=74');
    this.load.image('bg/wisp', 'assets/bg/wisp.webp');
    for (const id of MAIN_HEROES)
      this.load.image(portraitKey(id), portraitPath(id));
    // v7.9.3 pose lobby menghadap pemain + avatar chibi 4 hero utama
    // (generate image-gen dari referensi hero asli, rembg u2netp)
    for (const id of MAIN_HEROES){
      this.load.image('lobby-pose-' + id, 'assets/lobby-pose/' + id + '.webp?v=793');
      this.load.image('avatar-chibi-' + id, 'assets/avatar-chibi/' + id + '.webp?v=793');
    }
    // --- v7.8 ikon premium gambar asli (Zulfan 00:57: ikon datar
    // generik dilarang) — kunci icon-* lama dipetakan ke art item/
    // gear/spirit hasil generate sesuai maknanya, tanpa SVG datar.
    const ICON_ART = {
      fire:'items-v72/ember-fox', wind:'items-v72/gale-hawk', earth:'items-v72/stone-tortoise',
      water:'items-v72/tide-serpent', light:'items-v72/dawn-deer', shadow:'items-v72/umbral-cat',
      void:'items-v72/void-moth', crown:'gear-v72/thorn-crown', gems:'icons-v72/diamond',
      gold:'icons-v72/gold', sword:'gear-v72/crownblade', armor:'gear-v72/dawn-plate',
      chest:'items-v72/chest', essence:'items-v72/spirit-essence', shard:'items-v72/relic-shard',
      fragment:'items-v72/fragment', summon:'icons-v72/summon', bag:'items-v72/chest',
      shop:'icons-v72/shop', scroll:'items-v72/skill-book', coin:'icons-v72/gold',
      potion:'items-v72/potion', gear:'icons-v72/equipment', helm:'gear-v72/crown-helm',
      shield:'gear-v72/hollow-aegis', heal:'items-v72/elixir', attack:'gear-v72/ember-blade',
      quest:'icons-v72/quest', party:'icons-v72/hero', map:'icons-v72/adventure',
      star:'items-v72/awaken-stone', trophy:'icons-v72/arena', moon:'items-v72/umbral-cat',
      item:'items-v72/chest', feather:'items-v72/feather', heart:'items-v72/elixir',
      next:'icons-v72/adventure', charm:'items-v72/power-charm', revive:'items-v72/elixir',
      ether:'items-v72/ether', dawn:'items-v72/dawn-deer', thorn:'items-v72/gear-stone',
      guard:'gear-v72/dawn-shield', 'buff-atk':'items-v72/power-charm',
      'buff-spd':'gear-v72/swift-charm', debuff:'items-v72/void-moth',
      sound:'icons-v72/settings', mute:'icons-v72/settings', pause:'icons-v72/settings',
      skip:'icons-v72/swap', touch:'icons-v72/hero', mail:'icons-v72/mail',
      menu:'icons-v72/formation', energy:'icons-v72/energy', settings:'icons-v72/settings',
      tome:'items-v72/tome', awaken:'items-v72/awaken-stone', spirit:'items-v72/spirit-essence',
      ticket:'items-v72/arena-ticket', arena:'icons-v72/arena', guild:'icons-v72/guild',
      elixir:'items-v72/elixir', stone:'items-v72/gear-stone',
    };
    for (const [ic, art] of Object.entries(ICON_ART))
      if (!this.textures.exists('icon-' + ic))
        this.load.image('icon-' + ic, 'assets/' + art + '.webp?v=78');
    this.load.image('ui-star', 'assets/ui/star-gold.png?v=59');
    this.load.image('ui-star-outline', 'assets/ui/star-empty.png?v=59');
    // --- figur blink/talk (4 utama) ---
    for (const id of MAIN_HEROES){
      this.load.image('blink-' + id, 'assets/heroes/' + id + '-blink.webp');
      this.load.image('talk-' + id, 'assets/heroes/' + id + '-talk.webp');
    }
    // --- musuh ---
    const ENEMIES = { slime:'slime', goblin:'goblin', skeleton:'skeleton', wolf:'wolf',
      hound:'hound', warden:'warden', moss:'moss', scout:'scout', thornarcher:'thornarcher',
      ember:'ember', cursed:'cursed', shadowwisp:'shadow-wisp', thornking:'thorn-king', wisp:'bg/wisp' };
    // v4.0: musuh utama memakai sprite anime hadap kiri (satu gaya dgn hero)
    const ENEMY_V40 = { skeleton:'skeleton', wolf:'wolf', hound:'wolf',
      warden:'darkknight', scout:'darkknight', cursed:'darkmage', thornarcher:'skeleton' };
    for (const [id, file] of Object.entries(ENEMIES)){
      const path = ENEMY_V40[id] ? 'assets/sprites-v40/' + ENEMY_V40[id] + '.webp'
        : file === 'bg/wisp' ? 'assets/bg/wisp.webp' : 'assets/sprites-v40/enemy-' + file + '.webp';
      this.load.image(enemyKey(id), path);
    }
    this.load.image('enemy-thorn-king', 'assets/sprites-v40/enemy-thorn-king.webp');
    this.load.image('enemy-shadow-wisp', 'assets/sprites-v40/enemy-shadow-wisp.webp');
    this.load.image('enemy-hollow-king', 'assets/sprites-v40/enemy-hollow-king.webp');
    // --- semua potret roster (110) ---
    const ROSTER = ROSTER_IDS = ["kael", "lyra", "mira", "ryn", "elara", "aldric", "aurel", "nyx", "seren", "vex", "dain", "sella", "bram", "nia", "tam", "kess", "fen", "odell", "yara", "gorren", "ilya", "corvin", "sable", "wren", "maren", "asha", "baldric", "vesper", "ansel", "brigid", "caspian", "delia", "emric", "farah", "gideon", "hester", "ivo", "juna", "kaspar", "liora", "marek", "nessa", "osric", "petra", "quinlan", "rowan", "sorcha", "tomas", "ulric", "vivian", "boro", "calla", "dov", "edie", "fenna", "greta", "hobb", "isla", "jory", "kip", "ada", "albie", "ash", "bess", "bryn", "cedric", "clem", "cora", "daphne", "dav", "dora", "eli", "elsie", "ezra", "faye", "finn", "gert", "gus", "hana", "hilda", "ibb", "ike", "jeb", "joy", "kara", "kit", "lena", "liam", "mabel", "milo", "ned", "nora", "orla", "owen", "per", "pip", "quinn", "rhea", "rosa", "sam", "silas", "tess", "tilda", "ulf", "uma", "vera", "vic", "walt", "willa", "yann", "seraphine", "morvain", "isolde", "malachar", "cassian", "aurelia", "kaida", "dorian", "selene", "theron", "yuna", "garrick", "rowena", "lucian", "odessa", "finnick", "marisol", "silvana", "hesper", "tobias", "nadia", "brunhild", "cyrus", "isolte", "ragnar", "vesna", "orlando", "petronel", "morgana", "dante", "althea", "kazimir", "hollis", "lilith", "cato", "sable2", "drake", "noor", "percy", "wren2", "marco", "hilda2", "falk", "sanna", "bjorn", "mabel2", "corin", "tamsin", "orfeo", "ignis", "clara", "viktor", "gemma", "harlan", "irina", "jago", "katya", "leon", "minerva", "nils", "ophelia", "pavel", "pippa", "imp", "sisterwren", "tomtit", "brine", "veil", "penny", "basil", "coral", "digger", "emberly", "frosty", "gravedigger", "skye", "kite", "ink", "ashling", "candle", "dusk", "dove", "stone", "umbra", "shell", "roadie", "ashen", "verse", "pasture", "wick"];
    for (const id of ROSTER){
      if (!this.textures.exists(portraitKey(id)))
        this.load.image(portraitKey(id), portraitPath(id));
    }
    // --- sfx + musik (paling akhir, paling besar) ---
    for (const sfx of ['hit','skill','heal','coin','summon','victory','defeat'])
      this.load.audio('sfx-' + sfx, 'assets/audio/sfx-' + sfx + '.wav');
    this.load.start();
  }
  create(){
    HC.heroes = this.cache.json.get('heroes').heroes;
    try { HC.lore = (this.cache.json.get('lore') || {}).lore || {}; } catch(e){ HC.lore = {}; }
    try { HC.world = this.cache.json.get('world') || null; } catch(e){ HC.world = null; }
    HC.tuning = this.cache.json.get('tuning');
    // v4.9 consumable tambahan masuk katalog toko/battle
    try {
      const cons = HC.tuning.shop.consumables;
      for (const it of ITEMS_V49.filter(x => x.kind === 'consumable'))
        if (!cons.find(c => c.id === it.id)) cons.push(it);
    } catch(e){}
    // data baru — bila fetch gagal, game tetap jalan dengan Chapter 1 saja.
    try { HC.chaptersData = this.cache.json.get('chapters') || null; } catch(e){ HC.chaptersData = null; }
    try { HC.storyData = this.cache.json.get('story') || null; } catch(e){ HC.storyData = null; }
    // crafting — bila fetch gagal, game tetap jalan (helper crafting fallback kosong).
    try { HC.crafting = this.cache.json.get('crafting') || null; } catch(e){ HC.crafting = null; }
    // spire — bila fetch gagal, game tetap jalan (helper Spire fallback ke
    // angka yang sama dengan spire.json; layar Spire menampilkan pesan).
    try { HC.spire = this.cache.json.get('spire') || null; } catch(e){ HC.spire = null; }
    // hardmode — bila fetch gagal, game tetap jalan (helper Hard fallback ke
    // angka yang sama dengan hardmode.json).
    try { HC.hardmode = this.cache.json.get('hardmode') || null; } catch(e){ HC.hardmode = null; }
    // affinity — bila fetch gagal, game tetap jalan (helper affinity
    // mengembalikan daftar kosong: tanpa pasangan, tanpa bonus).
    try { HC.affinity = this.cache.json.get('affinity') || null; } catch(e){ HC.affinity = null; }
    // hunt — bila fetch gagal, game tetap jalan (helper Hunt fallback ke
    // angka yang sama dengan hunt.json; layar Hunt menampilkan pesan).
    try { HC.hunt = this.cache.json.get('hunt') || null; } catch(e){ HC.hunt = null; }
    // expedition — bila fetch gagal, game tetap jalan (helper Expedition
    // fallback ke angka yang sama dengan expedition.json; layar Expedition
    // menampilkan pesan).
    try { HC.expedition = this.cache.json.get('expedition') || null; } catch(e){ HC.expedition = null; }
    // talent — bila fetch gagal, game tetap jalan (helper Talent fallback
    // ke angka yang sama dengan talent.json; layar Talent menampilkan pesan).
    try { HC.talent = this.cache.json.get('talent') || null; } catch(e){ HC.talent = null; }
    // reforge — bila fetch gagal, game tetap jalan (helper Reforge fallback
    // ke angka yang sama dengan reforge.json; modal menampilkan pesan).
    try { HC.reforge = this.cache.json.get('reforge') || null; } catch(e){ HC.reforge = null; }
    // labyrinth — bila fetch gagal, game tetap jalan (helper Labyrinth
    // fallback ke angka yang sama dengan labyrinth.json; layar Labyrinth
    // menampilkan pesan).
    try { HC.labyrinth = this.cache.json.get('labyrinth') || null; } catch(e){ HC.labyrinth = null; }
    // idle + weekly (v3.6) — bila fetch gagal, helper memakai fallback
    // yang sama dengan JSON (lihat idleCfg / weeklyTarget / weeklyReward).
    try { HC.idle = this.cache.json.get('idle') || null; } catch(e){ HC.idle = null; }
    try { HC.weekly = this.cache.json.get('weekly') || null; } catch(e){ HC.weekly = null; }
    // resonansi elemen (v3.6 B) — bila fetch gagal, helper memakai
    // REACTIONS_FALLBACK yang sama dengan JSON (lihat reactionsData).
    try { HC.reactions = this.cache.json.get('reactions') || null; } catch(e){ HC.reactions = null; }
    // Ikatan (v3.6 C) — bila fetch gagal, helper memakai BOND_FALLBACK
    // yang sama dengan JSON (lihat bondData).
    try { HC.bond = this.cache.json.get('bond') || null; } catch(e){ HC.bond = null; }
    if (!HC.chaptersData || !Array.isArray(HC.chaptersData.stages)) HC.chaptersData = null;
    if (!HC.storyData || !Array.isArray(HC.storyData.prologue)) HC.storyData = null;
    HC.heroesById = {}; for (const h of HC.heroes) HC.heroesById[h.id] = h;
    HC.enemiesById = {}; for (const e of HC.tuning.enemies) HC.enemiesById[e.id] = e;
    HC.chapterEnemiesById = {};
    if (HC.chaptersData) for (const e of (HC.chaptersData.enemies || [])) HC.chapterEnemiesById[e.id] = e;
    ensureSave();
    // Upah Peristirahatan: jam terakhir game terlihat. Diperbarui tiap
    // 60 detik selagi game terbuka + saat tab ditutup/disingkirkan, supaya
    // "waktu pergi" dihitung dari terakhir kali pemain benar-benar pergi
    // (bukan dari terakhir kali save ditulis). Sekali saja per sesi.
    if (!HC._idleBeat){
      HC._idleBeat = true;
      const touchIdle = () => {
        if (HC.save && HC.save.idle){ HC.save.idle.lastSeenAt = Date.now(); persist(); }
      };
      setInterval(touchIdle, 60000);
      window.addEventListener('pagehide', touchIdle);
      document.addEventListener('visibilitychange', () => { if (document.hidden) touchIdle(); });
    }
    // dot texture untuk partikel
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xf0c75e, 1); g.fillCircle(8, 8, 7);
    g.generateTexture('dot', 16, 16);
    // dot putih (untuk partikel berwarna via setTint — dot emas akan
    // mengotori warna bila di-tint)
    g.clear();
    g.fillStyle(0xffffff, 1); g.fillCircle(8, 8, 7);
    g.generateTexture('dotw', 16, 16);
    // backdrop "kartu musuh": potret musuh yang gagal chroma-key (cursed,
    // shadow-wisp, skeleton, hollow-king, thorn-king, bg/wisp) tetap
    // berlatar kotak navy — kartu ini membuat kotak itu terlihat disengaja
    // dan menyeragamkan semua musuh (lihat ANIMATION-NOTES.md §5).
    g.clear();
    g.fillGradientStyle(0x2a1848, 0x2a1848, 0x0a0616, 0x0a0616, 1);
    g.fillRoundedRect(0, 0, 256, 256, 18);
    g.generateTexture('enemy-card', 256, 256);
    g.destroy();
    // pastikan font Cinzel siap sebelum Title (fallback 1,2 dtk)
    const fontReady = (document.fonts && document.fonts.load)
      ? Promise.race([Promise.all(['Cinzel', 'Cinzel Decorative', 'Alegreya Sans', 'Grenze Gotisch',
          'New Rocker', 'Metal Mania', 'Pirata One', 'Macondo', 'Marcellus', 'Almendra Display',
          'Metamorphous'].map(f => document.fonts.load('700 32px "' + f + '"').catch(() => null))),
        new Promise(r => setTimeout(r, 1200))])
      : Promise.resolve();
    // Antrean latar belakang jalan sekarang; Title diluncurkan (bukan
    // start) supaya Boot tetap hidup sebagai tuan rumah loader-nya.
    this.loadDeferred();
    // v7.8 (Zulfan 00:38): JANGAN mentok di loading/Title menunggu
    // aset — langsung masuk lobby; download jalan di latar dengan
    // bar progres + menu terkunci berlabel sampai asetnya siap.
    fontReady.then(() => {
      this.children.each((c) => c.setVisible(false));
      if (window.__hcDone) window.__hcDone();
      this.scene.launch('Hub');
    });
  }
}

/* ============================ TitleScene ================================ */
class TitleScene extends Phaser.Scene {
  constructor(){ super('Title'); }
  create(){
    if (window.__hcDone) window.__hcDone();
    HC.scene = this;
    const W = SW(this), H = SH(this);
    // v3.8 poster title baru (judul baked, brand/INTEGRASI-TITLE.md)
    this.add.rectangle(0, 0, W, H, 0x07040f).setOrigin(0, 0);
    // poster anime FULL: latar cover buram + poster contain utuh,
    // logo tidak pernah terpotong di portrait maupun landscape
    // v4.9 poster hero satu layar penuh (diisi blok slideshow di bawah)
    const landT0 = LAND(this);
    if (this.textures.exists('bg/logo')){ const lg=this.add.image(landT0?40:W/2, landT0?58:14, 'bg/logo').setDepth(4);
      lg.setOrigin(landT0?0:0.5, 0);
      lg.setScale(Math.min(landT0?360:320, W*0.86)/lg.width); }
    // partikel melayang (debu emas)
    for (let i = 0; i < 26; i++){
      const x = Phaser.Math.Between(0, W), y = Phaser.Math.Between(0, H);
      const d = this.add.image(x, y, 'dot').setDepth(2.5).setAlpha(Phaser.Math.FloatBetween(0.25, 0.8));
      const sc = Phaser.Math.FloatBetween(0.3, 1.0); d.setScale(sc);
      this.tweens.add({ targets: d, y: y - Phaser.Math.Between(40, 140), x: x + Phaser.Math.Between(-30, 30),
        alpha: 0.1, duration: Phaser.Math.Between(4000, 9000), yoyo: true, repeat: -1, delay: Phaser.Math.Between(0, 3000) });
    }
    const land0 = LAND(this);
    const cx = land0 ? 40 + Math.min(W - 72, 320) / 2 : W/2;
    const hasSave = !!loadSave();
    const by = land0 ? H - 132 : H - 176;
    // v3.8: MAIN selalu masuk lobby akademi (cerita mulai saat klik stage).
    // Gate aset (v3.6 B, P0 — dipersempit dari Build A): MAIN menunggu
    // HC.hubReady (tekstur kritis Hub saja), BUKAN HC.assetsReady (seluruh
    // antrean deferred termasuk 5 mp3 musik). Bila ditekan sebelum siap,
    // tekanan dicatat (pendingGo) lalu lanjut OTOMATIS begitu Hub siap.
    // Fallback: bila >90 dtk belum siap, tombol tetap bisa dipakai — lanjut
    // dengan toast, dan self-heal Hub menutupi tekstur yang tertinggal.
    // Jalur cepat (Hub sudah siap) tidak berubah: langsung masuk.
    if (!HC.hubDeadline) HC.hubDeadline = Date.now() + 90000;
    let pendingGo = false;
    const goPlay = () => {
      if (!HC.hubReady && Date.now() < HC.hubDeadline){ pendingGo = true; return; }
      if (!HC.hubReady) uiToast(this, T('hubFallback'));
      pendingGo = false;
      ensureSave();
      AudioMan.ensureMusic(this, 'music-hub');
      // efek gelap fade dulu, baru masuk lobby akademi sihir
      if (this._fading) return;
      this._fading = true;
      const fade = this.add.rectangle(0, 0, W, H, 0x000000, 0).setOrigin(0, 0).setDepth(500);
      this.tweens.add({ targets: fade, alpha: 1, duration: 650, ease: 'Sine.easeIn',
        onComplete: () => { HC._fromTitleFade = true; this.scene.start('Hub'); } });
    };
    // v4.9 login/loading: poster hero SATU LAYAR PENUH berganti tiap
    // 5 detik + quote lore overlay, tanpa kotak panel.
    {
      const landT = LAND(this);
      const poster = makeFullPoster(this, landT ? 40 : 24,
        landT ? by - 118 : by - 128,
        landT ? Math.min(W * 0.42, 460) : W - 48, 0);
      HC._poster = poster; // hook QC v5.8: potret tiap splash UR
      let sIdx = Math.floor(Math.random() * POSTER_SLIDES.length);
      poster.show(POSTER_SLIDES[sIdx % POSTER_SLIDES.length]);
      this.time.addEvent({ delay: 5000, loop: true, callback: () => {
        sIdx++;
        poster.show(POSTER_SLIDES[sIdx % POSTER_SLIDES.length]);
      } });
      // tombol Lewati muncul setelah siap
      const skipBtn = uiButton(this, W - 76, 34, 128, 42,
        HC.lang === 'id' ? 'Lewati \u25B6' : 'Skip \u25B6', () => goPlay(),
        { fontSize: 15, fill: 0x4a2a7a, borderColor: 0xc9a24d }).setDepth(50).setAlpha(0);
      skipBtn.disableInteractive();
      const skipPoll = this.time.addEvent({ delay: 400, loop: true, callback: () => {
        if (HC.hubReady){
          skipBtn.setAlpha(1); skipBtn.setInteractive({ useHandCursor: true });
          skipPoll.remove(false);
        }
      } });
    }
    const mainBtn = uiButton(this, cx, by, Math.min(W - 96, 320), 54,
      HC.hubReady ? (hasSave ? T('continue') : T('play')) : T('loadingTavern'),
      goPlay, { fontSize: 22, display: true, fill: 0x4a2a7a, borderColor: 0xc9a24d, textColor: '#fff7dd', radius: 16 }).setDepth(10);
    const mainTxt = mainBtn.list[1];
    if (!HC.hubReady){
      let polls = 0;
      this.time.addEvent({ delay: 400, loop: true, callback: () => {
        if (HC.hubReady){
          if (pendingGo){ goPlay(); return; }
          if (mainTxt && mainTxt.setText) mainTxt.setText(hasSave ? T('continue') : T('play'));
          return;
        }
        polls++;
        if (polls === 150) uiToast(this, T('loadingAssetsSlow'));
        // 90 dtk (polls 225): fallback — tombol jadi MAIN/LANJUTKAN dan
        // bisa ditekan walau Hub belum lengkap (goPlay lanjut + toast).
        if (polls === 225 && mainTxt && mainTxt.setText)
          mainTxt.setText(hasSave ? T('continue') : T('play'));
      } });
    }
    if (hasSave){
      uiButton(this, cx, by + 54, Math.min(W - 72, 320), 40, T('newGame'), () => {
        uiConfirm(this, T('confirmNew'), () => {
          HC.save = newSave(); HC.save.lang = HC.lang; HC.save.muted = HC.muted; persist();
          goPlay();
        });
      }, { fontSize: 17, fill: 0x141b36 }).setDepth(10);
      // tonton ulang prolog bila sudah pernah selesai
      const sv = loadSave();
      if (sv && sv.prologueSeen){
        uiButton(this, cx, by + 98, Math.min(W - 72, 320), 36, '♛ ' + T('prologue'), () => {
          ensureSave();
          this.scene.start('Prologue', { replay: true });
        }, { fontSize: 15, fill: 0x141b36 }).setDepth(10);
      }
    }
    // D5: di landscape (907) tombol Prolog (pusat y450) tertimbun tombol
    // Bahasa/Mute (y464) — pindahkan keduanya ke pojok atas saat landscape;
    // portrait tetap di bawah (sudah PASS, jangan diubah).
    const land = LAND(this);
    const footY = land ? 28 : H - 36;
    const langX = land ? 70 : cx - 70;
    const muteX = land ? W - 70 : cx + 70;
    uiButton(this, langX, footY, 140, 40, langLabel(), () => {
      cycleLang(); this.scene.restart();
    }, { fontSize: 14 }).setDepth(10);
    uiButton(this, muteX, footY, 120, 40, HC.muted ? '♪ Mati' : '♪ Hidup', () => {
      AudioMan.setMuted(!HC.muted); this.scene.restart();
    }, { fontSize: 14 }).setDepth(10);
    // musik mulai setelah gesture pertama
    this.input.once('pointerdown', () => AudioMan.ensureMusic(this, 'music-title'));
    AudioMan.ensureMusic(this, 'music-title');
  }
}

/* ============ v3.9: pemetaan figur anime Broadside CC0 + badge ============ */
const MODEL_OF_HERO = { kael: 'kael', lyra: 'lyra', mira: 'mira', ryn: 'ryn' };
function modelForHero(id){
  if (MODEL_OF_HERO[id]) return MODEL_OF_HERO[id];
  const h = heroDef(id);
  const cls = h ? h.class : '';
  let hash = 0; for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  if (cls === 'Mage') return 'heroMage';
  if (cls === 'Cleric') return hash % 2 ? 'heroRanger' : 'heroMage';
  if (cls === 'Rogue') return 'heroRogue';
  return hash % 2 ? 'heroMelee' : 'kael';
}
function modelForEnemy(u){
  const id = (u.id || '').toLowerCase();
  if (/mage|wisp|witch|cursed|ember|scout/.test(id)) return 'enemyMage';
  if (u.boss || u.miniboss || /king|warden|goblin/.test(id)) return 'enemyWarrior';
  if (/archer|wolf|hound|thorn/.test(id)) return 'enemyRogue';
  return 'enemyMinion';
}
function hubBadges(){
  const b = { quests: false, idle: false, summon: false };
  try { b.idle = !!idlePending(); } catch(e){}
  try {
    questResetIfNeeded();
    const pts = questPtsTotal();
    const chests = (HC.tuning.daily_quests && HC.tuning.daily_quests.chests) || [];
    b.quests = chests.some(ch => pts >= ch.pts && !HC.save.quests.claimed[ch.pts])
      || weeklyQuestDefs().some(d => weeklyDone(d) && !(HC.save.weekly && HC.save.weekly.claimed[d.id]));
  } catch(e){}
  try { b.summon = HC.save.gems >= 300; } catch(e){}
  return b;
}
function uiBadge(s, x, y){
  const g = s.add.graphics().setDepth(60);
  g.fillStyle(0xc94a4a, 1); g.fillCircle(x, y, 5);
  return g;
}
function nextStageId(){
  const list = allStages().filter(st => st && st.id && st.id !== 'P' && !st.hard);
  const nxt = list.find(st => !(HC.save.cleared && HC.save.cleared[st.id]));
  return nxt ? nxt.id : (list.length ? list[list.length - 1].id : '1-1');
}


/* v4.2 GROUNDING: bidang lantai perspektif eksplisit di atas latar lukisan.
   Kritik Zulfan 01:09: kursi/gameplay masih ngambang — sebabnya latar tidak
   punya garis lantai yang terbaca di titik kaki, bayangan kontak tipis, dan
   sprite membawa halo transparan di bawah kaki (sudah di-trim, lihat
   tools-v42/trim-sprites.py). Lantai ini: trapesium dari garis horizon ke
   bawah layar, ubin/papan menyempit ke titik hilang, tepi horizon terang.
   Semua kaki kursi/meja/unit ditaruh DI bidang ini + bayangan kontak inti
   gelap tepat di titik kontak. */
function drawGroundPlane(scene, W, H, horizonY, opts){
  const o = opts || {};
  const g = scene.add.graphics().setDepth(o.depth == null ? 1.5 : o.depth);
  const vx = W * (o.vx == null ? 0.5 : o.vx); // titik hilang
  // bidang lantai: gradasi makin gelap ke kamera
  g.fillGradientStyle(o.top || 0x3a2560, o.top || 0x3a2560, o.bottom || 0x140a2a, o.bottom || 0x140a2a,
    o.alpha == null ? 0.88 : o.alpha, o.alpha == null ? 0.88 : o.alpha, 0.97, 0.97);
  g.fillRect(0, horizonY, W, H - horizonY);
  // garis horizon = pertemuan dinding & lantai (terang, terbaca)
  g.lineStyle(3, o.edge || 0xd4af37, 0.55);
  g.lineBetween(0, horizonY, W, horizonY);
  g.lineStyle(1, 0xffffff, 0.28);
  g.lineBetween(0, horizonY + 2, W, horizonY + 2);
  // ubin melintang: jarak membesar ke kamera (perspektif)
  const rows = o.rows || 6;
  for (let i = 1; i <= rows; i++){
    const t = i / rows, y = horizonY + (H - horizonY) * t * t;
    g.lineStyle(1 + t * 2.2, o.line || 0x8b5cf6, 0.10 + t * 0.22);
    g.lineBetween(0, y, W, y);
  }
  // garis memanjang menyatu ke titik hilang
  const cols = o.cols || 9;
  for (let i = 0; i <= cols; i++){
    const xb = (i / cols) * W * 1.7 - W * 0.35;
    g.lineStyle(1.4, o.line || 0x8b5cf6, 0.13);
    g.lineBetween(vx + (xb - vx) * 0.06, horizonY, xb, H);
  }
  // kilau tengah lantai (cahaya jendela/rune) supaya bidang terbaca datar
  g.fillStyle(o.glow || 0x8b5cf6, 0.10);
  g.fillEllipse(vx, horizonY + (H - horizonY) * 0.42, W * 0.72, (H - horizonY) * 0.52);
  return g;
}
/* Bayangan kontak dua lapis: sebaran lembut + inti gelap tepat di titik
   kontak kaki/kursi/meja. Inti inilah yang mengunci benda ke lantai. */
function contactShadow(g, x, feetY, w){
  g.fillStyle(0x000000, 0.34);
  g.fillEllipse(x, feetY + 2, w * 1.28, Math.max(12, w * 0.20));
  g.fillStyle(0x000000, 0.62);
  g.fillEllipse(x, feetY + 1, w * 0.88, Math.max(8, w * 0.13));
}
/* v4.5 bayangan kontak HALUS lobby: beberapa elips hitam-cokelat konsentris
   alpha menurun = tepi lunak menyatu lantai lukisan, BUKAN disc/karpet ungu
   bertepi keras (kritik Zulfan 01:34). */
function softContactShadow(g, x, feetY, w){
  const layers = [[1.45, 0.08], [1.22, 0.14], [1.02, 0.22], [0.82, 0.32], [0.58, 0.48]];
  for (const [s, a] of layers){
    g.fillStyle(0x120a08, a);
    g.fillEllipse(x, feetY + 1, w * s, Math.max(7, w * 0.16 * s));
  }
}
/* v6.8 kursi napak lantai: bayangan kontak inti gelap tepat di kaki kursi
   + bayangan arah menjauhi jendela (ke kiri-depan) berlapis lunak, supaya
   kursi walnut menyatu karpet/lantai lukisan, tidak melayang/tempelan. */
function chairGroundShadow(g, x, feetY, w, flip){
  const dir = flip ? 1 : -1;
  for (let i = 5; i >= 1; i--){
    g.fillStyle(0x140b06, 0.028 + (5 - i) * 0.02);
    g.fillEllipse(x + dir * w * 0.07 * i, feetY + 2 + i * 1.6,
      w * (0.72 + i * 0.16), Math.max(8, w * (0.10 + i * 0.022)));
  }
  g.fillStyle(0x0d0603, 0.36);
  g.fillEllipse(x, feetY + 1, w * 0.78, Math.max(7, w * 0.11));
  g.fillStyle(0x0d0603, 0.26);
  g.fillEllipse(x - w * 0.27, feetY + 1, w * 0.20, Math.max(5, w * 0.055));
  g.fillEllipse(x + w * 0.27, feetY + 1, w * 0.20, Math.max(5, w * 0.055));
}


/* v7.1 lobby hidup Rigby2D: animasi skeletal asli (bone+mesh+IK, runtime
   Phaser Rigby2D 0.6.2 MIT) — rig slice buatan sendiri DICABUT atas perintah
   Zulfan 15 Des 2026 18:53 WIB. Template per sifat/class/alignment/family. */
function lobbyHash(str){ let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function lobbyIdleTemplate(id){
  const def = heroDef(id) || {};
  const cls = String(def.class || '').toLowerCase();
  const align = String(alignmentOf(id) || '').toLowerCase();
  let pool = ['drink','talk','laugh','gesture','calm'];
  if (/warrior|knight|fighter|barbarian|paladin/.test(cls)) pool = ['drink','laugh','drink','talk'];
  else if (/mage|wizard|witch|sorcer|warlock/.test(cls)) pool = ['calm','talk','gesture','drink'];
  else if (/healer|cleric|priest|druid/.test(cls)) pool = ['talk','calm','laugh','drink'];
  else if (/rogue|assassin|thief|ranger|archer/.test(cls)) pool = ['gesture','drink','talk','laugh'];
  if (/evil|dark|thorn|hollow/.test(align)) pool = ['calm','gesture','drink','talk'];
  return pool[lobbyHash(id + cls + align + familyOf(id)) % pool.length];
}
const LOBBY_LINES = {
  drink: ['One more round!', 'To the dawn!', 'This ale is honest.', 'Cheers, friends.'],
  talk: ['Did you hear the road news?', 'The Hollow stirs again...', 'Tell me of your home.', 'We ride at first light.'],
  laugh: ['Ha! You jest!', 'That tale never ages!', 'By the crown, ha!', 'You always say that!'],
  gesture: ['Over there, see?', 'I swear it is true.', 'Mark my words.', 'This way, trust me.'],
  calm: ['Quiet suits this place.', 'The candle still burns.', 'Rest while we can.', 'Peace, for now.'],
};
function lobbyLine(id, tpl){
  const def = heroDef(id) || {};
  const fam = familyOf(id);
  const extra = ['For House ' + fam + '.', 'The ' + fam + ' remember.'];
  const pool = (LOBBY_LINES[tpl] || LOBBY_LINES.talk).concat(extra);
  return pool[lobbyHash(id + tpl + Math.floor(Date.now() / 7000)) % pool.length];
}
const LOBBY_BGS = [
  { id:'tavern', name:'Thorn Tavern', price:0, land:'lobby-bg-tavern', port:'lobby-bg-tavern', tint:0xffe2c4, glow:0xffc98a, shade:0.30 },
  { id:'academy', name:'Dawn Academy', price:0, land:'lobby-bg-academy', port:'lobby-bg-academy', tint:0xfff0d8, glow:0xffd9a0, shade:0.26 },
  { id:'ember', name:'Ember Fields', price:120, land:'lobby-bg-ember', port:'lobby-bg-ember', tint:0xffd2b0, glow:0xff9a5c, shade:0.34 },
  { id:'frost', name:'Frost Court', price:180, land:'lobby-bg-frost', port:'lobby-bg-frost', tint:0xd8ecff, glow:0x9fd4ff, shade:0.30 },
  { id:'abyss', name:'Abyss Gate', price:240, land:'lobby-bg-abyss', port:'lobby-bg-abyss', tint:0xd9ccff, glow:0x8f7bff, shade:0.38 },
  { id:'throne', name:'Hollow Throne', price:300, land:'lobby-bg-throne', port:'lobby-bg-throne', tint:0xe8dcff, glow:0xb388ff, shade:0.36 },
];
function lobbyBgDef(id){ return LOBBY_BGS.find(b => b.id === id) || LOBBY_BGS[0]; }
/* v7.9: alpha elips dipanggang ke canvas texture (pola turnFig v7.8
   yang terbukti memotong; masker Phaser tidak). Dipakai profil supaya
   figur blend tanpa potret kotak. */
function bakeEllipseFig(scene, key, id){
  try {
    const bakeKey = 'ellipsefig-' + id;
    if (!scene.textures.exists(bakeKey)){
      const src = scene.textures.get(key).getSourceImage();
      const cv = scene.textures.createCanvas(bakeKey, src.width, src.height);
      const cx2 = cv.getContext();
      cx2.drawImage(src, 0, 0);
      cx2.globalCompositeOperation = 'destination-in';
      cx2.save();
      cx2.translate(src.width / 2, src.height / 2);
      cx2.scale(0.82, 0.96);
      const grd = cx2.createRadialGradient(0, 0, src.width * 0.18, 0, 0, src.width * 0.52);
      grd.addColorStop(0, 'rgba(0,0,0,1)');
      grd.addColorStop(0.62, 'rgba(0,0,0,1)');
      grd.addColorStop(0.88, 'rgba(0,0,0,0.45)');
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      cx2.fillStyle = grd;
      cx2.beginPath();
      cx2.arc(0, 0, src.width * 0.52, 0, Math.PI * 2);
      cx2.fill();
      cx2.restore();
      cv.refresh();
    }
    return bakeKey;
  } catch(e){ return key; }
}
/* v7.9.3 (Zulfan 16 Des 09:05): figur SETENGAH BADAN untuk panel hero
   aktif kiri bawah + cut-in skill/ultimate. Crop pinggang ke atas dari
   bbox alpha figur transparan, tepi bawah difade halus supaya blend
   tanpa kotak dan tanpa potongan keras. Dipanggang canvas texture. */
function bakeHalfBodyFig(scene, key, id){
  try {
    const bakeKey = 'halfbody-' + id;
    if (scene.textures.exists(bakeKey)) return bakeKey;
    const src = scene.textures.get(key).getSourceImage();
    const tmp = document.createElement('canvas');
    tmp.width = src.width; tmp.height = src.height;
    const tc = tmp.getContext('2d', { willReadFrequently: true });
    tc.drawImage(src, 0, 0);
    const data = tc.getImageData(0, 0, src.width, src.height).data;
    let top = src.height, bottom = 0, left = src.width, right = 0;
    for (let y = 0; y < src.height; y += 2)
      for (let x = 0; x < src.width; x += 2)
        if (data[(y * src.width + x) * 4 + 3] > 12){
          if (y < top) top = y; if (y > bottom) bottom = y;
          if (x < left) left = x; if (x > right) right = x;
        }
    if (bottom <= top){ top = 0; bottom = src.height; left = 0; right = src.width; }
    const cropH = Math.round((bottom - top) * 0.54); // pinggang ke atas
    const padX = Math.round((right - left) * 0.04);
    const sx = Math.max(0, left - padX), sw = Math.min(src.width - sx, (right - left) + padX * 2);
    const cv = scene.textures.createCanvas(bakeKey, sw, cropH);
    const cx2 = cv.getContext();
    cx2.drawImage(src, sx, top, sw, cropH, 0, 0, sw, cropH);
    cx2.globalCompositeOperation = 'destination-in';
    const grd = cx2.createLinearGradient(0, cropH * 0.78, 0, cropH);
    grd.addColorStop(0, 'rgba(0,0,0,1)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    cx2.fillStyle = grd;
    cx2.fillRect(0, 0, sw, cropH);
    cv.refresh();
    return bakeKey;
  } catch(e){ return key; }
}
function lobbySpeechBubble(scene, x, y, text, tailDir){
  const c = scene.add.container(x, y).setDepth(60).setAlpha(0);
  const t = scene.add.text(0, 0, text, { fontFamily: 'Georgia, serif', fontSize: '12.5px',
    color: '#f3e2b8', align: 'center', wordWrap: { width: 132 } }).setOrigin(0.5, 0.5);
  const w = Math.min(150, t.width + 26), h = t.height + 18;
  const g = scene.add.graphics();
  g.fillStyle(0x241610, 0.88); g.lineStyle(1.5, 0xc9a24d, 0.85);
  g.fillRoundedRect(-w/2, -h/2, w, h, 12); g.strokeRoundedRect(-w/2, -h/2, w, h, 12);
  g.fillStyle(0x241610, 0.88);
  g.fillTriangle(tailDir * 8 - 6, h/2 - 2, tailDir * 8 + 6, h/2 - 2, tailDir * 16, h/2 + 11);
  c.add([g, t]);
  scene.tweens.add({ targets: c, alpha: 1, y: y - 4, duration: 420, ease: 'Sine.easeOut' });
  scene.tweens.add({ targets: c, alpha: 0, delay: 3000, duration: 500,
    onComplete: () => c.destroy() });
  return c;
}

/* ============================ HubScene ================================== */
class HubScene extends Phaser.Scene {
  constructor(){ super('Hub'); }
  create(){
    HC.scene = this;
    ensureSave();
    if (HC._fromTitleFade){
      HC._fromTitleFade = false;
      const fadeIn = this.add.rectangle(0, 0, SW(this), SH(this), 0x000000, 1)
        .setOrigin(0, 0).setDepth(500);
      this.tweens.add({ targets: fadeIn, alpha: 0, duration: 750, delay: 120,
        ease: 'Sine.easeOut', onComplete: () => fadeIn.destroy() });
    }
    // Self-heal (v3.6, P0): bila Hub dibuat saat tekstur yang dibutuhkannya
    // belum ada di cache (mis. MAIN ditekan sebelum loadDeferred selesai —
    // kini sudah digate di Title, tapi tetap dijaga), JANGAN tampilkan
    // kotak hijau missing-texture: tutupi dengan "Memuat…" dan restart
    // scene begitu semua tekstur tiba (polling 500 ms). Bila loader sudah
    // selesai tapi satu tekstur tetap hilang (mis. file 404), restart juga
    // setelah 5 dtk supaya tidak macet di layar muat selamanya.
    // v3.6 B: party bisa berisi hero non-utama (Roster) — fig-* hanya
    // ada untuk 4 hero utama; hero lain memakai portrait-* (seperti
    // battle, baris 6864). Dulu semua party dipetakan ke fig-* sehingga
    // Hub terjebak loop "Memuat…" selamanya bila party berisi hero
    // non-utama (fig-nyx dsb. tidak pernah tiba).
    const hubNeed = ['bg/hub', 'bg/hubP', 'lobby-table-land', 'lobby-table-port', 'lobby-chair-side', 'lobby-table'].concat(
      HC.save.party.filter(id => HC.save.owned[id]).map(id => portraitKey(id)));
    // v7.1 gate Rigby: skeleton+atlas page formasi+bartender harus siap
    // sebelum figur dibuat, kalau tidak renderer mengikat tekstur kosong.
    const rigbyReady = () => {
      const cache = this.cache && this.cache.custom && this.cache.custom.rigby2d;
      if (!cache) return false;
      const lid = (HC.prefs && HC.prefs.lobbyHero && HC.save.owned[HC.prefs.lobbyHero])
        ? HC.prefs.lobbyHero : formationSlots().find(id => id && HC.save.owned[id]);
      return !lid || (cache.exists('rigby-lobby-' + lid)
          && this.textures.exists('rigby2d:rigby-lobby-' + lid + ':page:' + lid + '.webp'));
    };
    const hubMissing = () => hubNeed.some(k => !this.textures.exists(k)) || !rigbyReady();
    if (hubMissing()){
      // v7.8 lobby shell: lobby TAMPIL cepat dgn aset inti yang sudah
      // ada (poster/bg judul), menu terlihat tapi terkunci berlabel
      // download, bar progres kanan atas. Bukan layar LOADING mentok.
      const W0 = SW(this), H0 = SH(this), land0 = W0 > H0;
      if (window.__hcDone) window.__hcDone();
      const shellBg = ['bg/hub', 'bg/titleBg', 'bg/titleL', 'bg/titleP', 'splash-elara-landscape', 'splash-elara-portrait']
        .find(k => this.textures.exists(k));
      if (shellBg){
        const bg = this.add.image(W0/2, H0/2, shellBg).setDepth(0);
        bg.setScale(Math.max(W0 / bg.width, H0 / bg.height));
        bg.setName('lobby-shell-bg');
      } else this.add.rectangle(0, 0, W0, H0, COLORS.bg).setOrigin(0, 0).setDepth(0);
      const shade0 = this.add.graphics().setDepth(1);
      shade0.fillGradientStyle(0x0b1026, 0x0b1026, 0x0b1026, 0x0b1026, 0.55, 0.55, 0.25, 0.25);
      shade0.fillRect(0, 0, W0, H0);
      uiText(this, land0 ? 36 : 20, 26, 'HOLLOW CROWN', land0 ? 34 : 28, COLORS.goldLight,
        { origin: 0, fontStyle: 'bold' }).setDepth(5).setName('lobby-shell-title');
      uiText(this, land0 ? 36 : 20, land0 ? 72 : 64,
        HC.lang === 'id' ? 'Lobby \u00b7 aset inti siap, sisanya mengunduh di latar'
          : 'Lobby \u00b7 core assets ready, the rest downloads in background',
        13, COLORS.text, { origin: 0, wordWrap: { width: W0 * 0.55 } }).setDepth(5);
      const shellItems = [
        { label: T('summon'), scene: 'Summon' }, { label: 'Arena', scene: 'Arena' },
        { label: 'Guild', scene: 'Guild' }, { label: T('party'), scene: 'Roster' },
      ];
      const spx = land0 ? W0 * 0.575 : W0 * 0.52, spw = land0 ? W0 * 0.405 : W0 * 0.42;
      let spy = land0 ? H0 * 0.195 : H0 * 0.20; // v7.9 di bawah bar download
      const sph = land0 ? 62 : 54;
      shellItems.forEach((it) => {
        const c0 = this.add.container(spx, spy).setDepth(6);
        c0.setName('lobby-panel-' + it.scene);
        const g0 = this.add.graphics();
        g0.fillStyle(0x14102a, 0.78); g0.fillRoundedRect(0, 0, spw, sph, 10);
        g0.lineStyle(1.5, 0xc9a24d, 0.65); g0.strokeRoundedRect(0, 0, spw, sph, 10);
        c0.add(g0);
        c0.add(this.add.text(18, sph/2, it.label, { fontFamily: FONT_DISPLAY,
          fontSize: land0 ? '17px' : '14px', fontStyle: 'bold', color: '#fff3d6' }).setOrigin(0, 0.5));
        menuLockOverlay(this, spx + spw/2, spy + sph/2, spw, sph, it.scene);
        spy += sph + 8;
      });
      downloadBar(this);
      this._lobbyShell = true;
      let polls = 0;
      this.time.addEvent({ delay: 500, loop: true, callback: () => {
        polls++;
        if (!hubMissing() || polls >= 240) this.scene.restart();
      } });
      return;
    }
    this._lobbyShell = false;
    if (window.__hcDone) window.__hcDone();
    const W = SW(this), H = SH(this);
    const land = LAND(this);
    // v3.7 lobby: tavern KOSONG (bg/hub) + satu hero besar pusat.
    // Art lama lobby-tavern-scene (4 hero raksasa di meja) tidak lagi dipakai
    // sebagai background — itulah penyebab karakter ganda.
    if (!Array.isArray(HC.save.lobbyBgOwned)) HC.save.lobbyBgOwned = ['tavern', 'academy'];
    if (!HC.save.lobbyBg || !HC.save.lobbyBgOwned.includes(HC.save.lobbyBg)) HC.save.lobbyBg = 'tavern';
    const _bgDef = lobbyBgDef(HC.save.lobbyBg);
    const hubCover = uiCover(this, this.textures.exists(land ? _bgDef.land : _bgDef.port)
      ? (land ? _bgDef.land : _bgDef.port) : (land ? 'bg/hub' : 'bg/hubP'));
    hubCover.setName('lobby-bg-' + HC.save.lobbyBg);
    const shade = this.add.graphics();
    shade.fillGradientStyle(0x0b1026, 0x0b1026, 0x0b1026, 0x0b1026, 0.42, 0.42, 0.08, 0.08);
    shade.fillRect(0, 0, W, H * 0.34);
    // v4.6: lantai kayu hangat background baru jangan digelapkan bidang ungu;
    // gradasi bawah sangat tipis hanya untuk keterbacaan dock.
    shade.fillGradientStyle(0x070a1c, 0x070a1c, 0x070a1c, 0x070a1c, 0, 0, 0.22, 0.22);
    shade.fillRect(0, H * 0.78, W, H * 0.22);
    AudioMan.ensureMusic(this, 'music-hub');
    const party = HC.save.party.filter(id => HC.save.owned[id]);
    if (!HC.prefs) HC.prefs = {};
    // v4.1: yang duduk di lobby = 4 hero FORMASI (slot 0/1 depan, 2/3 belakang).
    // Ganti formasi -> hero yang duduk ikut ganti posisi/orang.
    const lobbyFormation = formationSlots().filter(id => id && HC.save.owned[id]);
    for (const id of party) if (lobbyFormation.length < 4 && !lobbyFormation.includes(id)) lobbyFormation.push(id);
    // figur duduk hero baru (summon) dimuat on-demand, jangan tampil berdiri
    const rigbyCache = this.cache && this.cache.custom && this.cache.custom.rigby2d;
    const sitMissing = [HC.prefs.lobbyHero].filter(id => id && HC.save.owned[id] && !(rigbyCache && rigbyCache.exists('rigby-lobby-' + id)));
    if (sitMissing.length && !this._sitLoading && this.load.rigby){
      this._sitLoading = true;
      for (const id of sitMissing) this.load.rigby('rigby-lobby-' + id, 'assets/rigby-lobby-v72/' + id + '.skel?v=72', 'assets/rigby-lobby-v72/' + id + '.atlas?v=72');
      this.load.once('complete', () => { this._sitLoading = false; this.scene.restart(); });
      this.load.start();
    }
    let lobbyId = HC.prefs.lobbyHero;
    if (!lobbyId || !HC.save.owned[lobbyId]) lobbyId = lobbyFormation[0] || party[0] || 'kael';
    const hero = heroDef(lobbyId), owned = HC.save.owned[lobbyId] || { lvl: 1 };
    const badges = hubBadges();

    // --- v4.1: EMPAT hero formasi DUDUK MELINGKAR di kursi akademi,
    // mengelilingi meja bundar di atas karpet rune lantai akademi.
    // Slot formasi 0/1 (depan) = kursi depan kiri/kanan (lebih besar, dekat
    // kamera); slot 2/3 (belakang) = kursi belakang kiri/kanan (lebih kecil).
    // Kursi digambar menyatu background: sandaran beludru ungu + bingkai emas
    // + lambang mahkota, bayangan kontak elips di lantai di bawah tiap kursi.
    const heroCx = W / 2; // v4.3 tengah, panel nama kanan sudah dihapus
    // v5.2 (kritik Zulfan: meja v5.1 terpisah di belakang): meja lukisan
    // kini foreground tengah dan menjadi pusat lingkaran. Hero depan
    // mengapit sisi dekat meja, hero belakang duduk di sisi jauh (torso
    // terlihat di atas tepi jauh meja, lap tertutup overlay meja).
    // Posisi di-QC dari prototype komposit 907x510 + 390x844.
    // v6.7: figur lebih besar proporsional thd meja; kursi belakang digeser
    // keluar dari balik meja supaya kaki terbaca napak (kaki healer Sella
    // hilang tertutup overlay meja di v6.6), tetap mengelilingi meja.
    // v6.9 plate ruangan: kursi walnut terlukis menyatu lantai; anchor
    // kursi plate (x dudukan, floorY kaki kursi/sepatu, tinggi figur).

    // ===== v7.2 lobby satu hero besar (referensi Behance Subculture RPG,
    // perintah Zulfan 21:17): hero dominan kiri/tengah, panel menu kanan,
    // tombol ganti hero semi-transparan di tepi kanan. Tanpa bartender/NPC.
    const heroX = land ? W * 0.30 : W * 0.34;
    // v7.4 grounding: kaki napak di bidang lantai foreground (bukan tepi
    // bawah layar/dock), figur proporsional thd ruangan.
    const heroFeet = land ? H * 0.905 : H * 0.815;
    const lobbyScale = Math.min(1.25, Math.max(0.65, (HC.prefs && HC.prefs.lobbyScale) || 1));
    const heroH = (land ? H * 0.66 : H * 0.53) * lobbyScale;
    { // bayangan kontak berlapis tepat di bawah kaki + pantulan cahaya lantai
      const sh = this.add.graphics().setDepth(18);
      sh.fillStyle(_bgDef.glow || 0xffc98a, 0.05); sh.fillEllipse(heroX, heroFeet - heroH * 0.48, heroH * 0.95, heroH * 1.02);
      sh.fillStyle(0x000000, 0.16); sh.fillEllipse(heroX, heroFeet + 2, heroH * 0.66, heroH * 0.085);
      sh.fillStyle(0x000000, 0.34); sh.fillEllipse(heroX, heroFeet + 1, heroH * 0.44, heroH * 0.055);
      sh.fillStyle(0x000000, 0.48); sh.fillEllipse(heroX, heroFeet, heroH * 0.30, heroH * 0.036);
      sh.fillStyle(_bgDef.glow || 0xffc98a, 0.07); sh.fillEllipse(heroX, heroFeet + heroH * 0.035, heroH * 0.52, heroH * 0.05);
    }
    let lobbyFig = null;
    const bikiniEq = equippedSkin(lobbyId) === 'bikini-' + lobbyId && BIKINI_ART.includes(lobbyId);
    // v7.9.3 (Zulfan 09:10): figur lobby Rigby potongan DIBUANG (tangan
    // potongan, kaki hilang, tidak menapak). Lobby memakai figur UTUH
    // menghadap pemain: pose lobby generate per hero utama, hero lain
    // figur battle utuh. Badan lengkap, kaki menapak bayangan kontak,
    // tangan utuh, tanpa tepian/potongan. Idle = napas+sway figur utuh.
    const lobbyPoseKey = this.textures.exists('lobby-pose-' + lobbyId)
      ? 'lobby-pose-' + lobbyId
      : (this.textures.exists(battleFigureKey(lobbyId)) ? battleFigureKey(lobbyId) : null);
    if (!bikiniEq && lobbyPoseKey){
      lobbyFig = this.add.image(heroX, heroFeet, lobbyPoseKey).setOrigin(0.5, 1).setDepth(20);
      lobbyFig.setScale(heroH / lobbyFig.height);
      lobbyFig.setName('lobby-hero-' + lobbyId);
      const bs = lobbyFig.scaleX;
      this.tweens.add({ targets: lobbyFig, scaleY: bs * 1.012, scaleX: bs * 0.996,
        duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: lobbyFig, angle: 0.7, duration: 2600,
        yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    if (lobbyFig && lobbyFig.setTint) lobbyFig.setTint(_bgDef.tint || 0xffffff);
    if (!lobbyFig && bikiniEq && this.textures.exists('skin-bikini-' + lobbyId)){
      lobbyFig = this.add.image(heroX, heroFeet, 'skin-bikini-' + lobbyId).setOrigin(0.5, 1).setDepth(20);
      lobbyFig.setScale(heroH / lobbyFig.height); lobbyFig.setTint(_bgDef.tint || 0xffffff);
      lobbyFig.setName('lobby-hero-' + lobbyId);
    }
    if (!lobbyFig && this.textures.exists(portraitKey(lobbyId))){
      lobbyFig = this.add.image(heroX, heroFeet, portraitKey(lobbyId)).setOrigin(0.5, 1).setDepth(20);
      lobbyFig.setScale(heroH / lobbyFig.height);
      lobbyFig.setName('lobby-hero-' + lobbyId);
    }
    this._lobbyFigObj = lobbyFig;
    this._lobbyFigBase = { heroH, heroFeet, heroX };
    // v7.9.1 (Zulfan 16 Des 08:36): hero lobby TANPA nama dan
    // embel-embel apa pun — figur saja yang tampil bersih blend.

    // ===== v7.5 lobby interaktif kayak 3D (perintah Zulfan 23:03):
    // figur Rigby2D asli bereaksi disentuh per zona badan + dialog,
    // parallax/tilt mengikuti sentuhan/pointer, idle gerakan kecil berkala.
    if (lobbyFig){
      const figW = heroH * (land ? 0.46 : 0.38), figTop = heroFeet - heroH;
      const zone = this.add.rectangle(heroX, figTop + heroH / 2, figW, heroH, 0xffffff, 0)
        .setDepth(25).setInteractive({ useHandCursor: true });
      zone.setName('lobby-hero-touch');
      const REACT = {
        head:  { anim: 'laugh',   lines: ['Hey! Careful with the hair!', 'Hehe, that tickles!', 'Mind the crown, friend.'] },
        torso: { anim: 'talk',    lines: ['You called, Commander?', 'Ready when you are.', 'The Hollow will not wait.'] },
        handL: { anim: 'gesture', lines: ['This way, trust me.', 'Over there, see?', 'Mark my words.'] },
        handR: { anim: 'drink',   lines: ['One more round!', 'To the dawn!', 'Cheers, friends.'] },
        legs:  { anim: 'hit',     lines: ['Oi! Watch the boots!', 'Steady now...', 'That was my shin!'] },
      };
      let reactCd = 0;
      const react = (pointer) => {
        const now = this.time.now;
        if (now < reactCd) return;
        reactCd = now + 1400;
        const relY = (pointer.y - figTop) / heroH;
        const relX = (pointer.x - heroX) / (figW / 2);
        const key = relY < 0.24 ? 'head'
          : relY > 0.78 ? 'legs'
          : (relY > 0.34 && relY < 0.66 && Math.abs(relX) > 0.55) ? (relX < 0 ? 'handL' : 'handR')
          : 'torso';
        const r = REACT[key];
        this._lobbyReact = key;
        if (lobbyFig.play){ try { lobbyFig.play(r.anim, false, 0.08); lobbyFig.queue('idle', true, 0.2); } catch(e){} }
        // v7.9.1: tanpa bubble teks di figur (Zulfan: heronya saja)
        AudioMan.sfx(this, 'sfx-click');
        for (let i = 0; i < 10; i++){
          const sp = this.add.image(pointer.x, pointer.y, 'dot').setDepth(28)
            .setTint(0xffe9a8).setAlpha(0.95).setScale(Phaser.Math.FloatBetween(0.35, 0.8));
          this.tweens.add({ targets: sp, x: pointer.x + Phaser.Math.Between(-46, 46),
            y: pointer.y + Phaser.Math.Between(-58, -8), alpha: 0,
            duration: Phaser.Math.Between(480, 820), ease: 'Cubic.easeOut',
            onComplete: () => sp.destroy() });
        }
        // squash kecil terasa disentuh (transform figur utuh, bukan rig potongan)
        const baseScale = heroH / (lobbyFig.localBounds ? lobbyFig.localBounds.height : lobbyFig.height);
        this.tweens.add({ targets: lobbyFig, scaleY: baseScale * 0.985, duration: 110, yoyo: true, ease: 'Sine.easeOut' });
      };
      zone.on('pointerdown', react);
      // parallax/tilt: figur + background bergeser berlawanan mengikuti pointer
      if (hubCover && hubCover.setScale) hubCover.setScale(hubCover.scaleX * 1.04, hubCover.scaleY * 1.04);
      const bgBaseX = hubCover ? hubCover.x : 0;
      this.input.on('pointermove', (pointer) => {
        const nx = Phaser.Math.Clamp((pointer.x / W - 0.5) * 2, -1, 1);
        const ny = Phaser.Math.Clamp((pointer.y / H - 0.5) * 2, -1, 1);
        this.tweens.add({ targets: lobbyFig, x: heroX + nx * 9, rotation: nx * 0.018,
          duration: 260, ease: 'Sine.easeOut', overwrite: 'auto' });
        if (hubCover) this.tweens.add({ targets: hubCover, x: bgBaseX - nx * 7, y: (hubCover.y || H/2),
          duration: 320, ease: 'Sine.easeOut', overwrite: 'auto' });
        this._lobbyTilt = { x: nx, y: ny };
      });
      // idle gerakan kecil berkala (animasi skeletal Rigby2D yang sudah ada)
      const idlePool = ['talk', 'gesture', 'laugh', 'drink'];
      this.time.addEvent({ delay: 7000, loop: true, callback: () => {
        if (!lobbyFig.active || this.time.now < reactCd) return;
        const a = idlePool[Math.floor(Math.random() * idlePool.length)];
        if (lobbyFig.play){ try { lobbyFig.play(a, false, 0.15); lobbyFig.queue('idle', true, 0.25); } catch(e){} }
        this._lobbyIdle = a;
      }});
    }
    // panel menu kanan ala referensi (banner summon + mode)
    // v7.9 satu sistem navigasi (Zulfan: tombol numpuk/duplikat):
    // panel kanan = Summon/Arena/Guild/Party, CTA bawah = Adventure,
    // dock bawah = Shop/Quests/Menu. Tidak ada fungsi dua jalur.
    const panelItems = [
      { label: T('summon'), sub: 'UR · SSR', icon: 'icon2-summon', scene: 'Summon', wide: true },
      { label: 'Arena', sub: 'PvP', icon: 'item2-arena-ticket', scene: 'Arena' },
      { label: 'Guild', sub: 'Hall', icon: 'icon2-guild', scene: 'Guild' },
      { label: T('party'), sub: 'Heroes', icon: 'icon2-hero', scene: 'Roster', wide: true },
    ];
    {
      const px = land ? W * 0.545 : W * 0.52;
      const pw = land ? Math.min(W * 0.315, 380) : W * 0.42;
      let py = land ? H * 0.185 : H * 0.20; // v7.9 di bawah bar download/resource
      const ph = land ? 54 : 54;
      // v7.9 baris eksplisit: Summon | Arena+Guild | Party (logika
      // i%2 lama menimpa Arena/Guild dengan Party sesudah dedupe).
      const panelRows = [[0], [1, 2], [3]];
      panelItems.forEach((it, i) => {
        const row = panelRows.findIndex(r => r.includes(i));
        const col = panelRows[row].indexOf(i);
        const w2 = (it.wide || !land) ? pw : (pw - 8) / 2;
        const x2 = (it.wide || !land) ? px : px + col * ((pw + 8) / 2);
        py = (land ? H * 0.185 : H * 0.20) + row * (ph + 8);
        const c = this.add.container(x2, py).setDepth(32);
        const g = this.add.graphics();
        g.fillStyle(0x14102a, 0.78); g.fillRoundedRect(0, 0, w2, ph, 10);
        g.lineStyle(1.5, 0xc9a24d, 0.65); g.strokeRoundedRect(0, 0, w2, ph, 10);
        g.fillGradientStyle(0xffffff, 0xffffff, 0x000000, 0x000000, 0.10, 0.02, 0, 0.18);
        g.fillRoundedRect(0, 0, w2, ph, 10);
        c.add(g);
        if (this.textures.exists(it.icon)){
          const ic = this.add.image(30, ph / 2, it.icon); ic.setScale(40 / ic.width); c.add(ic);
        }
        c.add(this.add.text(56, ph / 2 - 15, it.label, { fontFamily: FONT_DISPLAY,
          fontSize: land ? '17px' : '14px', fontStyle: 'bold', color: '#fff3d6' }));
        c.add(this.add.text(56, ph / 2 + 7, it.sub, { fontFamily: FONT_BODY,
          fontSize: '11px', color: COLORS.goldLight }));
        c.setSize(w2, ph);
        c.setInteractive(new Phaser.Geom.Rectangle(w2 / 2, ph / 2, w2, ph), Phaser.Geom.Rectangle.Contains);
        c.input.cursor = 'pointer';
        c.setName('lobby-panel-' + it.scene);
        (this._panelBtns = this._panelBtns || {})[it.scene] = { c, x: x2 + w2/2, y: py + ph/2, w: w2, h: ph };
        let fired = false;
        c.on('pointerdown', () => { if (fired) return; fired = true;
          AudioMan.sfx(this, 'sfx-click'); this.scene.start(it.scene); });
      });
    }
    // tombol ganti hero: semi-transparan menempel tepi kanan (agak tersembunyi)
    const switchBtn = this.add.container(W - 58, H * 0.52).setDepth(60).setAlpha(0.92);
    {
      const g = this.add.graphics();
      g.fillStyle(0x100d16, 0.92); g.fillRoundedRect(-52, -26, 104, 52, 14);
      g.lineStyle(1.5, 0xc9a24d, 0.85); g.strokeRoundedRect(-52, -26, 104, 52, 14);
      switchBtn.add(g);
      if (this.textures.exists('icon2-swap')){
        const ic = this.add.image(-34, 0, 'icon2-swap'); ic.setScale(30 / ic.width); switchBtn.add(ic);
      }
      switchBtn.add(this.add.text(8, 0, HC.lang === 'id' ? 'Ganti\nHero' : 'Change\nHero',
        { fontFamily: FONT_BODY, fontSize: '12px', fontStyle: 'bold', color: '#fff3d6', align: 'center' }).setOrigin(0.5, 0.5));
      switchBtn.setSize(104, 52);
      switchBtn.setInteractive(new Phaser.Geom.Rectangle(-52, -26, 104, 52), Phaser.Geom.Rectangle.Contains);
      switchBtn.input.cursor = 'pointer';
      switchBtn.setName('lobby-hero-switch');
      switchBtn.on('pointerover', () => switchBtn.setAlpha(1));
      switchBtn.on('pointerout', () => switchBtn.setAlpha(0.92));
      switchBtn.on('pointerdown', () => { switchBtn.setAlpha(1); openHeroPicker(); });
    }
    const openHeroPicker = () => {
      if (this._heroPicker) return;
      const ownedIds = rosterSortedHeroes(HC.heroes.filter(h => HC.save.owned[h.id])).map(h => h.id);
      const c = this.add.container(0, 0).setDepth(900);
      this._heroPicker = c;
      const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.62).setOrigin(0, 0).setInteractive();
      c.add(dim);
      const pw = Math.min(W - 32, land ? 560 : 360);
      const cols = land ? 6 : 4;
      const rows = Math.ceil(ownedIds.length / cols);
      const cellW = pw / cols, cellH = cellW * 1.18;
      const ph2 = 56 + rows * cellH + 16;
      const px = (W - pw) / 2, py = Math.max(12, (H - ph2) / 2);
      const g = this.add.graphics();
      g.fillStyle(0x171233, 0.97); g.fillRoundedRect(px, py, pw, ph2, 16);
      g.lineStyle(1.5, 0xc9a24d, 0.8); g.strokeRoundedRect(px, py, pw, ph2, 16);
      c.add(g);
      c.add(this.add.text(W / 2, py + 14, HC.lang === 'id' ? 'Pilih Hero Lobby' : 'Choose Lobby Hero',
        { fontFamily: FONT_DISPLAY, fontSize: '18px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0));
      ownedIds.forEach((id, i) => {
        const cx = px + cellW * (i % cols) + cellW / 2;
        const cy2 = py + 56 + cellH * Math.floor(i / cols) + cellH / 2;
        const cell = this.add.container(cx, cy2);
        const cg = this.add.graphics();
        const sel = id === lobbyId;
        cg.fillStyle(sel ? 0x3a2a12 : 0x23204a, 0.95);
        cg.fillRoundedRect(-cellW / 2 + 4, -cellH / 2 + 4, cellW - 8, cellH - 8, 10);
        if (sel){ cg.lineStyle(2.5, 0xffd76a, 1); cg.strokeRoundedRect(-cellW / 2 + 4, -cellH / 2 + 4, cellW - 8, cellH - 8, 10); }
        cell.add(cg);
        if (this.textures.exists(portraitKey(id))){
          const im = this.add.image(0, -10, portraitKey(id));
          im.setScale(Math.min((cellW - 16) / im.width, (cellH - 42) / im.height));
          cell.add(im);
        }
        const hd = heroDef(id) || {};
        cell.add(this.add.text(0, cellH / 2 - 22, hd.name || id, { fontFamily: FONT_BODY,
          fontSize: '11px', fontStyle: 'bold', color: '#fff3d6', align: 'center',
          wordWrap: { width: cellW - 10 } }).setOrigin(0.5, 0.5));
        cell.add(this.add.text(0, cellH / 2 - 9, (hd.rarity || '') + ' Lv' + ((HC.save.owned[id] || {}).lvl || 1),
          { fontFamily: FONT_BODY, fontSize: '10px', color: rarityColor(hd.rarity) }).setOrigin(0.5, 0.5));
        cell.setSize(cellW - 8, cellH - 8);
        cell.setInteractive(new Phaser.Geom.Rectangle(-cellW / 2 + 4, -cellH / 2 + 4, cellW - 8, cellH - 8),
          Phaser.Geom.Rectangle.Contains);
        cell.input.cursor = 'pointer';
        cell.setName('lobby-pick-' + id);
        cell.on('pointerdown', () => {
          AudioMan.sfx(this, 'sfx-click');
          HC.prefs.lobbyHero = id; savePrefs();
          this._heroPicker = null;
          this.scene.restart();
        });
        c.add(cell);
      });
      dim.on('pointerdown', () => { this._heroPicker = null; c.destroy(); });
    };

    // ===== v7.2 background lobby berbayar diamond + toko (siap monetisasi,
    // tanpa pembayaran uang asli) =====
    const edgeBtn = (yOff, icon, name, cb, label) => {
      const b = this.add.container(W - 58, H * 0.52 + yOff).setDepth(60).setAlpha(0.92);
      const g = this.add.graphics();
      g.fillStyle(0x100d16, 0.92); g.fillRoundedRect(-52, -26, 104, 52, 14);
      g.lineStyle(1.5, 0xc9a24d, 0.85); g.strokeRoundedRect(-52, -26, 104, 52, 14);
      b.add(g);
      if (this.textures.exists(icon)){ const ic = this.add.image(-34, 0, icon); ic.setScale(30 / Math.max(ic.width, ic.height)); b.add(ic); }
      b.add(this.add.text(8, 0, label, { fontFamily: FONT_BODY, fontSize: '12px',
        fontStyle: 'bold', color: '#fff3d6', align: 'center' }).setOrigin(0.5, 0.5));
      b.setSize(104, 52);
      b.setInteractive(new Phaser.Geom.Rectangle(-52, -26, 104, 52), Phaser.Geom.Rectangle.Contains);
      b.input.cursor = 'pointer'; b.setName(name);
      b.on('pointerover', () => b.setAlpha(1));
      b.on('pointerout', () => b.setAlpha(0.92));
      b.on('pointerdown', () => { b.setAlpha(1); cb(); });
      return b;
    };
    const openBgPicker = () => {
      if (this._bgPicker) return;
      const c = this.add.container(0, 0).setDepth(900); this._bgPicker = c;
      const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.62).setOrigin(0, 0).setInteractive();
      c.add(dim);
      const pw = Math.min(W - 32, land ? 620 : 360), cols = land ? 3 : 2;
      const cellW = pw / cols, cellH = cellW * 0.72;
      const rows = Math.ceil(LOBBY_BGS.length / cols);
      const ph2 = 64 + rows * cellH + 14, px = (W - pw) / 2, py = Math.max(10, (H - ph2) / 2);
      const g = this.add.graphics();
      g.fillStyle(0x171233, 0.97); g.fillRoundedRect(px, py, pw, ph2, 16);
      g.lineStyle(1.5, 0xc9a24d, 0.8); g.strokeRoundedRect(px, py, pw, ph2, 16);
      c.add(g);
      c.add(this.add.text(W / 2, py + 12, (HC.lang === 'id' ? 'Background Lobby' : 'Lobby Background')
        + '  ·  ◆ ' + fmt(HC.save.gems),
        { fontFamily: FONT_DISPLAY, fontSize: '18px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0));
      LOBBY_BGS.forEach((bg, i) => {
        const cx = px + cellW * (i % cols) + cellW / 2;
        const cy2 = py + 64 + cellH * Math.floor(i / cols) + cellH / 2;
        const ownedBg = HC.save.lobbyBgOwned.includes(bg.id);
        const sel = HC.save.lobbyBg === bg.id;
        const cell = this.add.container(cx, cy2);
        const key = land ? bg.land : bg.port;
        if (this.textures.exists(key)){
          const im = this.add.image(0, -8, key);
          im.setScale(Math.max((cellW - 14) / im.width, (cellH - 34) / im.height));
          im.setCrop((im.width - (cellW - 14) / im.scaleX) / 2, (im.height - (cellH - 34) / im.scaleY) / 2,
            (cellW - 14) / im.scaleX, (cellH - 34) / im.scaleY);
          if (!ownedBg) im.setTint(0x8a8fa8);
          cell.add(im);
        }
        const cg = this.add.graphics();
        if (sel){ cg.lineStyle(2.5, 0xffd76a, 1); cg.strokeRoundedRect(-cellW / 2 + 6, -cellH / 2 + 2, cellW - 12, cellH - 30, 10); }
        cell.add(cg);
        cell.add(this.add.text(0, cellH / 2 - 20, bg.name, { fontFamily: FONT_BODY, fontSize: '12px',
          fontStyle: 'bold', color: '#fff3d6' }).setOrigin(0.5, 0.5));
        cell.add(this.add.text(0, cellH / 2 - 7,
          sel ? (HC.lang === 'id' ? 'Dipakai' : 'Equipped')
            : ownedBg ? (HC.lang === 'id' ? 'Pakai' : 'Equip')
            : '◆ ' + bg.price,
          { fontFamily: FONT_BODY, fontSize: '11px', fontStyle: 'bold',
            color: ownedBg ? '#c9a24d' : COLORS.goldLight }).setOrigin(0.5, 0.5));
        cell.setSize(cellW - 10, cellH - 6);
        cell.setInteractive(new Phaser.Geom.Rectangle(-cellW / 2 + 5, -cellH / 2 + 3, cellW - 10, cellH - 6),
          Phaser.Geom.Rectangle.Contains);
        cell.input.cursor = 'pointer';
        cell.setName('lobby-bg-pick-' + bg.id);
        cell.on('pointerdown', () => {
          AudioMan.sfx(this, 'sfx-click');
          if (ownedBg){
            HC.save.lobbyBg = bg.id; persist(); this._bgPicker = null; this.scene.restart();
          } else if (HC.save.gems < bg.price){
            uiToast(this, (HC.lang === 'id' ? 'Diamond tidak cukup: butuh ◆' : 'Not enough diamonds: need ◆')
              + bg.price + ' (◆' + fmt(HC.save.gems) + ')');
          } else {
            uiConfirm(this, (HC.lang === 'id' ? 'Beli background ' : 'Buy background ') + bg.name
              + ' ◆' + bg.price + '?', () => {
              if (HC.save.gems < bg.price){ uiToast(this, T('notEnoughGems')); return; }
              HC.save.gems -= bg.price;
              HC.save.lobbyBgOwned.push(bg.id);
              HC.save.lobbyBg = bg.id;
              persist(); this._bgPicker = null; this.scene.restart();
            });
          }
        });
        c.add(cell);
      });
      dim.on('pointerdown', () => { this._bgPicker = null; c.destroy(); });
    };
    const openDiamondShop = () => {
      if (this._diamondShop) return;
      const c = this.add.container(0, 0).setDepth(900); this._diamondShop = c;
      const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.62).setOrigin(0, 0).setInteractive();
      c.add(dim);
      const pw = Math.min(W - 32, 560), ph2 = land ? 330 : 430;
      const px = (W - pw) / 2, py = Math.max(10, (H - ph2) / 2);
      const g = this.add.graphics();
      g.fillStyle(0x171233, 0.97); g.fillRoundedRect(px, py, pw, ph2, 16);
      g.lineStyle(1.5, 0xc9a24d, 0.8); g.strokeRoundedRect(px, py, pw, ph2, 16);
      c.add(g);
      c.add(this.add.text(W / 2, py + 12, (HC.lang === 'id' ? 'Toko Diamond & Gold' : 'Diamond & Gold Shop')
        + '  ·  ◆ ' + fmt(HC.save.gems) + '  ·  ● ' + fmt(HC.save.gold),
        { fontFamily: FONT_DISPLAY, fontSize: '17px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0));
      const packs = [
        { label: '◆ 60', price: 'Rp15.000', img: 'icon2-diamond', pile: 1 },
        { label: '◆ 300', price: 'Rp69.000', img: 'icon2-diamond', pile: 3 },
        { label: '◆ 980', price: 'Rp199.000', img: 'icon2-diamond', pile: 5 },
        { label: '● 10.000 Gold', price: '◆ 60', img: 'icon2-gold', pile: 1 },
        { label: '● 55.000 Gold', price: '◆ 300', img: 'icon2-gold', pile: 3 },
        { label: '● 200.000 Gold', price: '◆ 980', img: 'icon2-gold', pile: 5 },
      ];
      const cols = land ? 3 : 2, cellW = pw / cols, cellH = land ? 92 : 84;
      packs.forEach((pk, i) => {
        const cx = px + cellW * (i % cols) + cellW / 2;
        const cy2 = py + 58 + cellH * Math.floor(i / cols) + cellH / 2;
        const cell = this.add.container(cx, cy2);
        const cg = this.add.graphics();
        cg.fillStyle(0x17121f, 0.97); cg.fillRoundedRect(-cellW / 2 + 6, -cellH / 2 + 4, cellW - 12, cellH - 8, 12);
        cg.lineStyle(1.5, 0xc9a24d, 0.6); cg.strokeRoundedRect(-cellW / 2 + 6, -cellH / 2 + 4, cellW - 12, cellH - 8, 12);
        cell.add(cg);
        if (this.textures.exists(pk.img)){
          for (let k = 0; k < pk.pile; k++){
            const im = this.add.image(-(pk.pile - 1) * 13 + k * 26, -22 + (k % 2) * 6, pk.img);
            im.setScale((pk.pile > 3 ? 34 : 42) / Math.max(im.width, im.height));
            cell.add(im);
          }
        }
        cell.add(this.add.text(0, 12, pk.label, { fontFamily: FONT_DISPLAY, fontSize: '16px',
          fontStyle: 'bold', color: '#fff3d6' }).setOrigin(0.5, 0.5));
        cell.add(this.add.text(0, 32, pk.price, { fontFamily: FONT_BODY, fontSize: '13px',
          fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0.5));
        cell.setSize(cellW - 12, cellH - 8);
        cell.setInteractive(new Phaser.Geom.Rectangle(-cellW / 2 + 6, -cellH / 2 + 4, cellW - 12, cellH - 8),
          Phaser.Geom.Rectangle.Contains);
        cell.input.cursor = 'pointer';
        cell.setName('shop-pack-' + i);
        cell.on('pointerdown', () => {
          AudioMan.sfx(this, 'sfx-click');
          uiToast(this, HC.lang === 'id'
            ? 'Pembelian uang asli aktif setelah rilis di platform resmi.'
            : 'Real-money purchases activate after official platform release.');
        });
        c.add(cell);
      });
      c.add(this.add.text(W / 2, py + ph2 - 34, HC.lang === 'id'
        ? 'Diamond gratis dari quest, stage clear pertama & achievement.'
        : 'Free diamonds from quests, first stage clears & achievements.',
        { fontFamily: FONT_BODY, fontSize: '12px', color: COLORS.textDim, align: 'center',
          wordWrap: { width: pw - 32 } }).setOrigin(0.5, 0.5));
      dim.on('pointerdown', () => { this._diamondShop = null; c.destroy(); });
    };
    const openSizePanel = () => {
      if (this._sizePanel) return;
      const c = this.add.container(0, 0).setDepth(900); this._sizePanel = c;
      const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.28).setOrigin(0, 0).setInteractive();
      c.add(dim);
      const pw = Math.min(W - 32, 380), ph2 = 168, px = W - pw - 124, py = Math.max(60, H * 0.52 - 150);
      const g = this.add.graphics();
      g.fillStyle(0x100d16, 0.97); g.fillRoundedRect(px, py, pw, ph2, 16);
      g.lineStyle(1.5, 0xc9a24d, 0.85); g.strokeRoundedRect(px, py, pw, ph2, 16);
      c.add(g);
      c.add(this.add.text(px + pw / 2, py + 14, HC.lang === 'id' ? 'Ukuran Figur Lobby' : 'Lobby Figure Size',
        { fontFamily: FONT_DISPLAY, fontSize: '17px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0));
      // skala 1-100 (Zulfan 01:04): 50 = ukuran standar, live di layar
      const toVal = (sc) => Math.round(Phaser.Math.Clamp((sc - 0.65) / 0.60, 0, 1) * 99) + 1;
      const toScale = (v) => 0.65 + ((v - 1) / 99) * 0.60;
      let curVal = toVal(lobbyScale);
      const val = this.add.text(px + pw / 2, py + 42, curVal + ' / 100',
        { fontFamily: FONT_BODY, fontSize: '22px', fontStyle: 'bold', color: '#fff3d6' }).setOrigin(0.5, 0);
      val.setName('lobby-size-value'); c.add(val);
      const trackX = px + 34, trackW = pw - 68, trackY = py + 96;
      const track = this.add.graphics();
      const drawTrack = () => {
        track.clear();
        track.fillStyle(0x2a2238, 1); track.fillRoundedRect(trackX, trackY - 5, trackW, 10, 5);
        track.fillStyle(0xd9b36c, 1);
        track.fillRoundedRect(trackX, trackY - 5, Math.max(10, trackW * (curVal - 1) / 99), 10, 5);
      };
      drawTrack(); c.add(track);
      const knob = this.add.graphics();
      const drawKnob = () => {
        knob.clear();
        knob.fillStyle(0xfff3d6, 1); knob.fillCircle(0, 0, 13);
        knob.lineStyle(2.5, 0xc9a24d, 1); knob.strokeCircle(0, 0, 13);
        knob.setPosition(trackX + trackW * (curVal - 1) / 99, trackY);
      };
      drawKnob(); knob.setName('lobby-size-slider'); c.add(knob);
      c.add(this.add.text(trackX, trackY + 16, '1', { fontFamily: FONT_BODY, fontSize: '12px', color: COLORS.textDim }));
      c.add(this.add.text(trackX + trackW, trackY + 16, '100', { fontFamily: FONT_BODY, fontSize: '12px', color: COLORS.textDim }).setOrigin(1, 0));
      const applyLive = (v) => {
        curVal = Phaser.Math.Clamp(Math.round(v), 1, 100);
        val.setText(curVal + ' / 100');
        drawTrack(); drawKnob();
        const sc = toScale(curVal);
        HC.prefs.lobbyScale = Math.round(sc * 1000) / 1000; savePrefs();
        this._lobbySizeVal = curVal;
        const fig = this._lobbyFigObj, base = this._lobbyFigBase;
        if (fig && base){
          const hgt = fig.localBounds ? fig.localBounds.height : fig.height;
          const targetH = (land ? H * 0.66 : H * 0.53) * sc;
          fig.setScale(targetH / hgt);
          fig.y = base.heroFeet;
        }
      };
      this._applyLobbySize = applyLive;
      let sliding = false;
      const slideTo = (ptr) => applyLive(1 + ((ptr.x - trackX) / trackW) * 99);
      const hit = this.add.rectangle(px + pw/2, trackY, pw - 40, 56, 0xffffff, 0).setInteractive();
      hit.setName('lobby-size-track');
      hit.on('pointerdown', (ptr) => { sliding = true; slideTo(ptr); });
      this.input.on('pointermove', (ptr) => { if (sliding && ptr.isDown) slideTo(ptr); });
      this.input.on('pointerup', () => { sliding = false; });
      c.add(hit);
      const closeB = uiButton(this, px + pw / 2, py + ph2 - 28, 140, 38,
        HC.lang === 'id' ? 'Selesai' : 'Done',
        () => { this._sizePanel = null; c.destroy(); }, { fontSize: 14 });
      closeB.setName('lobby-size-done'); c.add(closeB);
      dim.on('pointerdown', () => { this._sizePanel = null; c.destroy(); });
    };
    // v7.9: kolom kanan 4 tombol dihapus (numpuk panel+resource+CTA di
    // screenshot HP Zulfan). Change Hero tetap di tepi; Figure Size,
    // Backdrop, Diamond Shop masuk drawer Menu di bawah.
    this._lobbySecondary = { openBgPicker, openSizePanel, openDiamondShop };
    // v7.9.1: balon sapaan hero lobby dihapus (Zulfan: heronya saja)
    // cahaya ruangan menyatu di atas figur
    const glow = this.add.graphics().setDepth(44);
    glow.fillGradientStyle(0xffc98a, 0xffc98a, 0x2a1408, 0x2a1408, 0.08, 0.08, 0.14, 0.14);
    glow.fillRect(0, 0, W, H);

    // Lobby ramai dari lukisan background (rak senjata, tong, papan misi,
    // peti, tanaman, lentera, karpet, meja foreground) — TANPA props vektor.
    // ===== v3.8 layout lobby ala Epic Seven =====
    // Kiri atas: profil pemain. Kanan atas: currency + mail + setting.
    // Kiri bawah: ikon kecil Stage/Summon/Shop/Party/Quests/Menu.
    // Hero duduk akademi tetap pusat, UI tidak menutupi hero/scene.
    const maxLvl = Math.max(1, ...Object.values(HC.save.owned || {}).map(v => v.lvl || 1));
    const prof = this.add.container(12, 12).setDepth(45);
    const profG = this.add.graphics();
    profG.fillStyle(0x121a38, 0.78); profG.fillRoundedRect(0, 0, land ? 196 : 168, 54, 14);
    prof.add(profG);
    // v7.9.3 avatar chibi lingkaran berbingkai (bukan kotak poster).
    // 4 hero utama gratis; hero summon membuka avatarnya.
    const avatarId = (HC.save.avatarHero && (MAIN_HEROES.includes(HC.save.avatarHero) || HC.save.owned[HC.save.avatarHero]))
      ? HC.save.avatarHero : lobbyId;
    const avKey = this.textures.exists('avatar-chibi-' + avatarId)
      ? 'avatar-chibi-' + avatarId
      : (this.textures.exists(battleFigureKey(avatarId)) ? bakeHalfBodyFig(this, battleFigureKey(avatarId), avatarId) : portraitKey(avatarId));
    if (this.textures.exists(avKey)){
      const av = this.add.image(29, 27, avKey); av.setScale(46 / Math.max(av.width, av.height));
      av.setName('profile-avatar-chibi'); prof.add(av);
      const ring = this.add.graphics();
      ring.lineStyle(2.5, 0xd4af37, 0.95); ring.strokeCircle(29, 27, 24);
      ring.lineStyle(1, 0x8a6cff, 0.8); ring.strokeCircle(29, 27, 26.5);
      prof.add(ring);
    }
    if (!HC.save.playerId) HC.save.playerId = 'HC-' + Math.random().toString(36).slice(2,8).toUpperCase();
    prof.add(this.add.text(58, 5, HC.save.playerName || (HC.lang === 'id' ? 'Buat Profil' : 'Create Profile'),
      { fontFamily: FONT_BODY, fontSize: '13.5px', fontStyle: 'bold', color: COLORS.text }));
    prof.add(this.add.text(58, 30, 'Lv' + maxLvl + ' · CP ' + fmt(partyCP()),
      { fontFamily: FONT_BODY, fontSize: '11px', fontStyle: 'bold', color: COLORS.goldLight }));
    prof.setSize(land ? 196 : 168, 54);
    prof.setInteractive(new Phaser.Geom.Rectangle(0, 0, land ? 196 : 168, 54), Phaser.Geom.Rectangle.Contains);
    prof.input.cursor = 'pointer';
    prof.on('pointerup', () => showProfilePage());


    const showProfileForm = () => {
      if (document.getElementById('hc-profile-form')) return;
      const wrap = document.createElement('div');
      wrap.id = 'hc-profile-form';
      wrap.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(8,5,3,.72);font-family:Georgia,serif';
      const id = HC.lang === 'id';
      wrap.innerHTML = `<div style="width:min(92vw,380px);background:linear-gradient(180deg,#241812,#17100b);border:2px solid #d4af37;border-radius:18px;padding:26px 24px;color:#f5e9c8;box-shadow:0 18px 50px rgba(0,0,0,.7)">
        <div style="font-size:24px;font-weight:bold;color:#f0c75e;text-align:center;letter-spacing:1px">${id?'Buat Profil Pemain':'Create Player Profile'}</div>
        <div style="text-align:center;opacity:.85;margin:8px 0 18px;font-size:14px">${id?'Pilih nama ID untuk bermain di Eldoria.':'Choose your player ID name for Eldoria.'}</div>
        <label style="font-size:13px;color:#f0c75e">${id?'Nama ID':'Player ID Name'}</label>
        <input id="hc-profile-name" maxlength="16" value="${(HC.save.playerName||'').replace(/"/g,'&quot;')}" placeholder="Tenguu0" style="width:100%;box-sizing:border-box;margin:6px 0 4px;padding:13px 14px;border-radius:10px;border:1px solid #d4af37;background:#0f0a07;color:#fff;font-size:17px;outline:none">
        <div id="hc-profile-err" style="min-height:20px;color:#ff9a8a;font-size:13px"></div>
        <div style="font-size:13px;opacity:.85;margin-bottom:16px">ID: <b style="color:#f0c75e">${HC.save.playerId}</b> · Lv${maxLvl} · CP ${fmt(partyCP())}</div>
        <button id="hc-profile-save" style="width:100%;padding:14px;border:0;border-radius:12px;background:linear-gradient(180deg,#58b368,#2e7d46);color:#fff;font-size:17px;font-weight:bold;cursor:pointer">${id?'Simpan & Main':'Save & Play'}</button>
      </div>`;
      document.body.appendChild(wrap);
      const input = wrap.querySelector('#hc-profile-name');
      const err = wrap.querySelector('#hc-profile-err');
      setTimeout(() => input.focus(), 60);
      const save = () => {
        const name = input.value.trim().replace(/\s+/g, ' ');
        if (!/^[A-Za-z0-9_ ]{3,16}$/.test(name)) {
          err.textContent = id ? 'Nama 3-16 karakter: huruf, angka, spasi, atau _.' : 'Name must be 3-16 characters: letters, numbers, spaces, or _.';
          return;
        }
        HC.save.playerName = name; persist(); wrap.remove(); if (!HC.save.introSeen) this.scene.start('Prologue', { intro: true, nextStage: 'P' }); else this.scene.restart();
      };
      wrap.querySelector('#hc-profile-save').onclick = save;
      input.onkeydown = (e) => { if (e.key === 'Enter') save(); };
    };
    if (!HC.save.playerName) this.time.delayedCall(350, showProfileForm);
    // kanan atas: setting + mail (ikon bundar kecil), currency di bawahnya
    const roundBtn = (x, y, iconKey, cb, badge) => {
      const c = this.add.container(x, y).setDepth(45);
      if (this.textures.exists(iconKey)){
        const ic = this.add.image(0, 0, iconKey); ic.setScale(46 / ic.width); c.add(ic);
      } else {
        const g = this.add.graphics();
        g.fillStyle(0x121a38, 0.55); g.fillEllipse(0, 14, 36, 12);
        c.add(g);
      }
      c.setSize(44, 44);
      c.setInteractive(new Phaser.Geom.Rectangle(0, 0, 44, 44), Phaser.Geom.Rectangle.Contains);
      c.input.cursor = 'pointer';
      c.on('pointerdown', () => c.setScale(0.92));
      c.on('pointerout', () => c.setScale(1));
      // v7.9.2: flag fired lama tidak pernah reset -> settings/mail
      // hanya bisa dibuka sekali. Sekarang tap bersih tiap kali.
      let downAt = 0, downX = 0, downY = 0;
      c.on('pointerdown', (ptr) => { downAt = Date.now(); downX = ptr.x; downY = ptr.y; });
      c.on('pointerup', (ptr) => { c.setScale(1);
        if (Math.hypot(ptr.x - downX, ptr.y - downY) > 14 || Date.now() - downAt > 600) return;
        AudioMan.sfx(this, 'sfx-click'); cb(); });
      if (badge) uiBadge(this, x + 16, y - 16).setDepth(46);
      return c;
    };
    const showProfilePage = () => {
      if (this._profilePage) return;
      const c = this.add.container(0, 0).setDepth(900); this._profilePage = c;
      c.setName('profile-page');
      const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.66).setOrigin(0, 0).setInteractive();
      const pw = Math.min(W - 60, 620), ph = Math.min(H - 60, 400);
      const px = (W - pw) / 2, py = (H - ph) / 2;
      c.add([dim, uiPanel(this, px, py, pw, ph, 0x100d16, 0.98)]);
      c.add(this.add.text(px + 28, py + 22, HC.lang === 'id' ? 'Profil Pemain' : 'Player Profile',
        { fontFamily: FONT_DISPLAY, fontSize: '24px', fontStyle: 'bold', color: COLORS.goldLight }));
      if (this.textures.exists(avKey)){
        // v7.9.3 avatar chibi besar lingkaran berbingkai di profil
        const fig = this.add.image(px + 92, py + ph / 2 + 16, avKey);
        fig.setScale(Math.min(158 / fig.width, (ph - 150) / fig.height));
        fig.setName('profile-avatar-big'); c.add(fig);
        const ring2 = this.add.graphics();
        ring2.lineStyle(3, 0xd4af37, 0.95);
        ring2.strokeCircle(px + 92, py + ph / 2 + 16, Math.min(80, (ph - 150) / 2));
        c.add(ring2);
      }
      const owned = Object.keys(HC.save.owned || {}).length;
      const cleared = Object.keys(HC.save.cleared || {}).length;
      const rowsP = [
        [HC.lang === 'id' ? 'Nama' : 'Name', HC.save.playerName || '-'],
        ['ID', HC.save.playerId],
        ['Level', 'Lv' + maxLvl],
        ['Team CP', fmt(partyCP())],
        [HC.lang === 'id' ? 'Hero dimiliki' : 'Heroes owned', owned + ' / 200'],
        [HC.lang === 'id' ? 'Stage selesai' : 'Stages cleared', String(cleared)],
        ['Guild', (HC.save.guild && HC.save.guild.name) || '-'],
        ['Arena', String((HC.save.arena && HC.save.arena.rating) || 1000)],
      ];
      // v7.9 jarak baris mengikuti tinggi panel nyata: semua baris +
      // tombol Edit Name selalu di dalam panel, tidak saling menimpa
      // (screenshot HP Zulfan: Edit Name menimpa Level/Team CP).
      const rowTop = py + 68, rowBot = py + ph - 64;
      const rowStep = Math.min(34, (rowBot - rowTop) / Math.max(1, rowsP.length - 1));
      rowsP.forEach((r, i) => {
        const y = rowTop + i * rowStep;
        c.add(this.add.text(px + 196, y, r[0], { fontFamily: FONT_BODY, fontSize: '14px', color: COLORS.textDim }));
        c.add(this.add.text(px + pw - 28, y, r[1], { fontFamily: FONT_BODY, fontSize: '15px',
          fontStyle: 'bold', color: '#fff3d6' }).setOrigin(1, 0));
      });
      const avB = uiButton(this, px + 92, py + ph - 34, 150, 42,
        HC.lang === 'id' ? 'Ganti Avatar' : 'Change Avatar',
        () => showAvatarPicker(), { fontSize: 14 });
      avB.setName('profile-avatar-btn'); c.add(avB);
      const editB = uiButton(this, px + pw - 110, py + ph - 34, 150, 42,
        HC.lang === 'id' ? 'Ubah Nama' : 'Edit Name',
        () => { this._profilePage = null; c.destroy(); showProfileForm(); }, { fontSize: 14 });
      editB.setName('profile-edit-btn'); c.add(editB);
      const closeB = uiButton(this, px + pw - 42, py + 30, 44, 40, '✕',
        () => { this._profilePage = null; c.destroy(); }, { fontSize: 16 });
      closeB.setName('profile-close-btn'); c.add(closeB);
      dim.on('pointerup', () => { this._profilePage = null; c.destroy(); });
    };

    // v7.9.3 layar pilih avatar chibi: 4 hero utama gratis terbuka,
    // hero hasil summon membuka avatarnya, belum dimiliki = terkunci.
    const showAvatarPicker = () => {
      if (this._avatarPicker) return;
      const c2 = this.add.container(0, 0).setDepth(950); this._avatarPicker = c2;
      c2.setName('avatar-picker');
      const dim2 = this.add.rectangle(0, 0, W, H, 0x000000, 0.72).setOrigin(0, 0).setInteractive();
      const pw2 = Math.min(W - 60, 660), ph2 = Math.min(H - 50, 430);
      const px2 = (W - pw2) / 2, py2 = (H - ph2) / 2;
      c2.add([dim2, uiPanel(this, px2, py2, pw2, ph2, 0x100d16, 0.98)]);
      c2.add(this.add.text(px2 + 26, py2 + 18,
        HC.lang === 'id' ? 'Pilih Avatar Chibi' : 'Choose Chibi Avatar',
        { fontFamily: FONT_DISPLAY, fontSize: '22px', fontStyle: 'bold', color: COLORS.goldLight }));
      c2.add(this.add.text(px2 + 26, py2 + 48,
        HC.lang === 'id' ? '4 hero utama gratis · summon hero membuka avatarnya'
                        : '4 main heroes free · summon a hero to unlock its avatar',
        { fontFamily: FONT_BODY, fontSize: '12px', color: COLORS.textDim }));
      const list = (HC.heroes || []).slice().sort((a, b) => {
        const ua = MAIN_HEROES.includes(a.id) || HC.save.owned[a.id] ? 0 : 1;
        const ub = MAIN_HEROES.includes(b.id) || HC.save.owned[b.id] ? 0 : 1;
        return ua - ub;
      });
      const cols = 6, cellW = (pw2 - 52) / cols, cellH = 104;
      const rowsVisible = Math.max(1, Math.floor((ph2 - 120) / cellH));
      let startRow = 0;
      const grid = this.add.container(0, 0); c2.add(grid);
      const renderGrid = () => {
        grid.removeAll(true);
        const maxRow = Math.max(0, Math.ceil(list.length / cols) - rowsVisible);
        startRow = Math.max(0, Math.min(maxRow, startRow));
        list.slice(startRow * cols, (startRow + rowsVisible) * cols).forEach((h, i) => {
          const col = i % cols, row = Math.floor(i / cols);
          const x = px2 + 26 + cellW * col + cellW / 2, y = py2 + 86 + row * cellH;
          const unlocked = MAIN_HEROES.includes(h.id) || !!HC.save.owned[h.id];
          const key = this.textures.exists('avatar-chibi-' + h.id) ? 'avatar-chibi-' + h.id
            : (this.textures.exists(battleFigureKey(h.id)) ? bakeHalfBodyFig(this, battleFigureKey(h.id), h.id) : null);
          if (key){
            const im = this.add.image(x, y + 30, key);
            im.setScale(62 / Math.max(im.width, im.height));
            if (!unlocked) im.setTint(0x111111).setAlpha(0.55);
            grid.add(im);
            const rg = this.add.graphics();
            rg.lineStyle(HC.save.avatarHero === h.id ? 3.5 : 1.5,
              HC.save.avatarHero === h.id ? 0xffe9a8 : 0xd4af37, unlocked ? 0.95 : 0.35);
            rg.strokeCircle(x, y + 30, 33); grid.add(rg);
          } else {
            const rg = this.add.graphics();
            rg.fillStyle(0x1a1426, 0.9); rg.fillCircle(x, y + 30, 32);
            rg.lineStyle(1.5, 0x554a6a, 0.8); rg.strokeCircle(x, y + 30, 33);
            grid.add(rg);
            grid.add(this.add.text(x, y + 30, '?', { fontFamily: FONT_DISPLAY, fontSize: '26px',
              fontStyle: 'bold', color: '#8a7fa8' }).setOrigin(0.5));
          }
          grid.add(this.add.text(x, y + 70, unlocked ? heroFullName(h.id).split(' ')[0]
            : (HC.lang === 'id' ? 'Summon' : 'Summon'),
            { fontFamily: FONT_BODY, fontSize: '11px', fontStyle: 'bold',
              color: unlocked ? COLORS.text : COLORS.textDim }).setOrigin(0.5, 0));
          if (unlocked){
            const zone = this.add.rectangle(x, y + 42, cellW - 6, cellH - 8, 0xffffff, 0)
              .setInteractive({ useHandCursor: true });
            zone.setName('avatar-pick-' + h.id);
            let dY = 0;
            zone.on('pointerdown', (ptr) => { dY = ptr.y; });
            zone.on('pointerup', (ptr) => {
              if (Math.abs(ptr.y - dY) > 14) return;
              HC.save.avatarHero = h.id; persist();
              this._avatarPicker = null; c2.destroy();
              if (this._profilePage){ this._profilePage.destroy(); this._profilePage = null; }
              this.scene.restart();
            });
            grid.add(zone);
          }
        });
      };
      renderGrid();
      // scroll daftar avatar (drag vertikal, tanpa tombol slide)
      let dragY = null, dragRow = 0;
      dim2.on('pointerdown', (ptr) => { dragY = ptr.y; dragRow = startRow; });
      dim2.on('pointermove', (ptr) => {
        if (dragY == null || !ptr.isDown) return;
        const nr = dragRow + Math.round((dragY - ptr.y) / cellH);
        if (nr !== startRow){ startRow = nr; renderGrid(); }
      });
      dim2.on('pointerup', () => { dragY = null; });
      const close2 = uiButton(this, px2 + pw2 - 42, py2 + 28, 44, 40, '✕',
        () => { this._avatarPicker = null; c2.destroy(); }, { fontSize: 16 });
      close2.setName('avatar-picker-close'); c2.add(close2);
    };
    const showMailbox = () => {
      if (this._mailbox) return;
      if (!Array.isArray(HC.save.mailbox)){
        HC.save.mailbox = [
          { id: 'welcome', title: HC.lang === 'id' ? 'Selamat datang di Hollow Crown' : 'Welcome to Hollow Crown',
            body: HC.lang === 'id' ? 'Hadiah awal untuk perjalananmu di Eldoria.' : 'A starter gift for your journey in Eldoria.',
            gems: 300, gold: 5000, claimed: false },
          { id: 'announce', title: HC.lang === 'id' ? 'Pengumuman: Summon UR' : 'Announcement: UR Summon',
            body: HC.lang === 'id' ? 'Banner UR kini tersedia di Summon.' : 'The UR banner is now available in Summon.',
            gems: 0, gold: 10000, claimed: false },
        ];
        persist();
      }
      const c = this.add.container(0, 0).setDepth(900); this._mailbox = c;
      c.setName('mailbox-page');
      const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.66).setOrigin(0, 0).setInteractive();
      const pw = Math.min(W - 60, 640), ph = Math.min(H - 60, 410);
      const px = (W - pw) / 2, py = (H - ph) / 2;
      c.add([dim, uiPanel(this, px, py, pw, ph, 0x100d16, 0.98)]);
      c.add(this.add.text(px + 28, py + 20, HC.lang === 'id' ? 'Kotak Pesan' : 'Mailbox',
        { fontFamily: FONT_DISPLAY, fontSize: '24px', fontStyle: 'bold', color: COLORS.goldLight }));
      HC.save.mailbox.forEach((m, i) => {
        const y = py + 76 + i * 118;
        c.add(uiPanel(this, px + 22, y, pw - 44, 104, 0x17121f, 0.95));
        if (this.textures.exists('icon2-mail')){
          const ic = this.add.image(px + 62, y + 40, 'icon2-mail');
          ic.setScale(52 / Math.max(ic.width, ic.height)); c.add(ic);
        }
        c.add(this.add.text(px + 104, y + 14, m.title, { fontFamily: FONT_BODY, fontSize: '16px',
          fontStyle: 'bold', color: '#fff3d6', wordWrap: { width: pw - 280 } }));
        c.add(this.add.text(px + 104, y + 42, m.body, { fontFamily: FONT_BODY, fontSize: '13px',
          color: COLORS.textDim, wordWrap: { width: pw - 280 } }));
        c.add(this.add.text(px + 104, y + 74,
          (m.gems ? '◆ ' + m.gems + '  ' : '') + (m.gold ? '● ' + fmt(m.gold) : ''),
          { fontFamily: FONT_BODY, fontSize: '14px', fontStyle: 'bold', color: COLORS.goldLight }));
        const claimB = uiButton(this, px + pw - 92, y + 52, 116, 44,
          m.claimed ? (HC.lang === 'id' ? 'Diklaim' : 'Claimed') : (HC.lang === 'id' ? 'Klaim' : 'Claim'),
          () => {
            if (m.claimed) return;
            m.claimed = true;
            HC.save.gems += m.gems || 0; HC.save.gold += m.gold || 0;
            persist(); AudioMan.sfx(this, 'sfx-coin');
            uiToast(this, HC.lang === 'id' ? 'Hadiah masuk ke akunmu.' : 'Rewards added to your account.');
            this._mailbox = null; c.destroy(); this.scene.restart();
          }, { fontSize: 14, disabled: m.claimed });
        claimB.setName('mail-claim-' + m.id); c.add(claimB);
      });
      const closeB = uiButton(this, px + pw - 42, py + 30, 44, 40, '✕',
        () => { this._mailbox = null; c.destroy(); }, { fontSize: 16 });
      closeB.setName('mailbox-close-btn'); c.add(closeB);
      dim.on('pointerup', () => { this._mailbox = null; c.destroy(); });
    };
    const showSettings = () => {
      const c = this.add.container(0, 0).setDepth(900);
      const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.62).setOrigin(0, 0).setInteractive();
      const pw = Math.min(W - 48, 420), ph = Math.min(H - 36, 430), px = (W - pw) / 2, py = (H - ph) / 2;
      const panel = uiPanel(this, px, py, pw, ph);
      const title = this.add.text(W / 2, py + 16, '⚙ ' + (HC.lang === 'id' ? 'Pengaturan' : 'Settings'),
        { fontFamily: FONT_DISPLAY, fontSize: '19px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0);
      const langB = uiButton(this, W / 2, py + 82, pw - 48, 46,
        langLabel(), () => { cycleLang(); this.scene.restart(); }, { fontSize: 15 });
      const muteB = uiButton(this, W / 2, py + 140, pw - 48, 46,
        HC.muted ? (HC.lang === 'id' ? '♪ Suara: Mati' : '♪ Sound: Off')
                 : (HC.lang === 'id' ? '♪ Suara: Hidup' : '♪ Sound: On'),
        () => { AudioMan.setMuted(!HC.muted); this.scene.restart(); }, { fontSize: 15 });
      const sizeB = uiButton(this, W / 2, py + 198, pw - 48, 46,
        (HC.lang === 'id' ? 'Ukuran Figur Lobby: ' : 'Lobby Figure Size: ')
        + (Math.round(Phaser.Math.Clamp(((HC.prefs.lobbyScale || 1) - 0.65) / 0.60, 0, 1) * 99) + 1) + ' / 100',
        () => { c.destroy(); this._lobbySecondary.openSizePanel(); }, { fontSize: 14 });
      sizeB.setName('settings-size-btn'); c.add(sizeB);
      // v7.9 pindah save antar origin (browser <-> APK update langsung):
      // export/import kode copy-paste, bekerja di web dan APK.
      const saveB = uiButton(this, W / 2, py + 252, pw - 48, 46,
        HC.lang === 'id' ? 'Pindah Save (Kode)' : 'Transfer Save (Code)',
        () => { c.destroy(); showSaveTransfer(this); }, { fontSize: 14 });
      saveB.setName('settings-save-transfer-btn'); c.add(saveB);
      const verT = this.add.text(W / 2, py + ph - 66, 'Hollow Crown v7.9.3',
        { fontFamily: FONT_BODY, fontSize: '12px', color: COLORS.textDim }).setOrigin(0.5);
      verT.setName('settings-version'); c.add(verT);
      const closeB = uiButton(this, W / 2, py + ph - 36, 130, 42, T('close'),
        () => c.destroy(), { fontSize: 15, fill: 0x141b36 });
      c.add([dim, panel, title, langB, muteB, closeB]);
      c.bringToTop(sizeB); c.bringToTop(saveB); c.bringToTop(verT);
      dim.on('pointerup', () => c.destroy());
    };
    roundBtn(W - 34, 36, 'icon2-settings', showSettings).setName('lobby-settings-btn');
    roundBtn(W - 84, 36, 'icon2-mail', showMailbox, (HC.save.mailbox || []).some(m => !m.claimed)).setName('lobby-mail-btn');
    applyEnergyRegen();
    const curY = land ? 36 : 84;
    const gemsC = uiCapsule(this, 0, curY, 'icon2-diamond', '◆', HC.save.gems, COLORS.goldLight);
    const goldC = uiCapsule(this, 0, curY, 'icon2-gold', '●', HC.save.gold, '#ffd54f');
    const enC = uiCapsule(this, 0, curY, 'icon2-energy', '', HC.save.energy + '/' + energyCfg().max, '#cfe8d8');
    [gemsC, goldC, enC].forEach(c => c.setDepth(45));
    let curX = W - (land ? 122 : 12);
    [enC, goldC, gemsC].forEach(c => { curX -= c.getData('w'); c.x = curX; curX -= 7; });

    // v4.3 lobby bersih: tanpa nama hero, tanpa list hero, tanpa dialog.
    // --- CTA Stage kanan bawah (primer, tidak menutupi hero)
    const ctaW = land ? 232 : 176;
    const cta = uiButton(this, W - ctaW / 2 - 12, H - 46, ctaW, 58,
      '▶ ' + (HC.lang === 'id' ? 'STAGE ' : 'STAGE ') + nextStageId() + '  ⚡' + HC.save.energy,
      () => this.scene.start('Chapters'),
      { fontSize: land ? 18 : 17, display: true, fill: 0x4a2a7a, borderColor: 0xc9a24d, textColor: '#fff7dd', radius: 15 });
    cta.setDepth(35); cta.setName('lobby-cta-stage');
    this._ctaBtn = { c: cta, x: W - ctaW/2 - 12, y: H - 46, w: ctaW, h: 58 };
    if (window.gsap){
      window.gsap.to(cta, { scale: 1.025, duration: 0.9, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      window.gsap.from([prof], { alpha: 0, y: '+=14',
        duration: 0.55, stagger: 0.08, ease: 'power2.out', clearProps: 'alpha' });
    }
    this._energyUI = null;
    this.time.addEvent({ delay: 30000, loop: true, callback: () => {
      applyEnergyRegen();
      const tx = cta.list && cta.list[1];
      if (tx && tx.setText) tx.setText('▶ STAGE ' + nextStageId() + '  ⚡' + HC.save.energy);
    } });

    // --- dock ikon kecil kiri bawah (Stage/Summon/Shop/Party/Quests/Menu)
    const dockItems = [
      { label: T('shop'), icon: 'icon2-shop', scene: 'Shop' },
      { label: T('quests'), icon: 'item2-skill-book', scene: 'Quests', badge: badges.quests },
      { label: 'Menu', icon: 'icon2-formation', drawer: true, badge: badges.idle },
    ];
    dockItems.forEach((it, i) => {
      const col = land ? i : i % 3, row = land ? 0 : Math.floor(i / 3);
      const x = land ? 48 + col * 66 : 44 + col * 64, y = land ? H - 54 : H - 122 + row * 76;
      const cell = this.add.container(x, y).setDepth(40);
      // v4.9 medali emas utuh, tanpa lingkaran tambahan di belakangnya
      if (it.icon && this.textures.exists(it.icon)){
        const ic = this.add.image(0, -8, it.icon); ic.setScale(52 / ic.width); cell.add(ic);
      }
      const labBg = this.add.graphics();
      labBg.fillStyle(0x0b1026, 0.72); labBg.fillRoundedRect(-27, 15, 54, 17, 8);
      cell.add(labBg);
      const lab = this.add.text(0, 23.5, it.label, { fontFamily: FONT_BODY, fontSize: '11px',
        fontStyle: 'bold', color: COLORS.text }).setOrigin(0.5, 0.5);
      lab.setShadow(0, 1, '#000', 3, true, true);
      cell.add(lab);
      cell.setSize(56, 66);
      cell.setName('lobby-dock-' + (it.scene || 'Menu'));
      (this._dockBtns = this._dockBtns || []).push({ scene: it.scene, x, y: y - 4, w: 62, h: 74 });
      cell.setInteractive(new Phaser.Geom.Rectangle(-6, -8, 68, 82), Phaser.Geom.Rectangle.Contains);
      cell.input.cursor = 'pointer';
      cell.on('pointerdown', () => cell.setScale(0.92));
      cell.on('pointerout', () => cell.setScale(1));
      let downAt = 0, downX = 0, downY = 0;
      cell.on('pointerdown', (ptr) => { downAt = Date.now(); downX = ptr.x; downY = ptr.y; });
      cell.on('pointerup', (ptr) => {
        cell.setScale(1);
        if (Math.hypot(ptr.x - downX, ptr.y - downY) > 14 || Date.now() - downAt > 600) return;
        AudioMan.sfx(this, 'sfx-click');
        if (it.drawer) toggleDrawer();
        else if (it.scene) this.scene.start(it.scene);
      });
      if (it.badge) uiBadge(this, x + 20, y - 28).setDepth(45);
    });

    // drawer menu sekunder (hierarki tersier: ikon SVG satu set + label)
    const drawerItems = [
      { label: HC.lang === 'id' ? 'Ukuran Figur' : 'Figure Size', icon: 'icon2-hero', cb: () => this._lobbySecondary.openSizePanel() },
      { label: HC.lang === 'id' ? 'Latar Lobby' : 'Backdrop', icon: 'icon2-background', cb: () => this._lobbySecondary.openBgPicker() },
      { label: HC.lang === 'id' ? 'Toko Diamond' : 'Diamond Shop', icon: 'icon2-diamond', cb: () => this._lobbySecondary.openDiamondShop() },
      { k: 'equipment', icon: 'icon2-equipment', scene: 'Equipment' },
      { k: 'craft', icon: 'item2-gear-stone', scene: 'Craft' },
      { k: 'bag', icon: 'item2-chest', scene: 'Bag' },
      { k: 'spire', icon: 'icon2-arena', scene: 'Spire' },
      { k: 'hunt', icon: 'item2-feather', scene: 'Hunt' },
      { k: 'expedition', icon: 'icon2-adventure', scene: 'Expedition' },
      { k: 'talent', icon: 'item2-awaken-stone', scene: 'Talent' },
      { k: 'labyrinth', icon: 'spirit2-umbral-cat', scene: 'Labyrinth' },
      { k: 'bestiary', icon: 'spirit2-thorn-wolf', scene: 'Bestiary' },
      { k: 'idleShort', icon: 'spirit2-mist-owl', idle: true, badge: badges.idle },
      { k: 'liveops', icon: 'icon2-summon', scene: 'LiveOps', label: 'Live' },
    ];
    const cols = land ? 6 : 4;
    const rows = Math.ceil(drawerItems.length / cols);
    const drawerH = 54 + rows * 84;
    const drawer = this.add.container(0, H + drawerH).setDepth(80);
    const dim = this.add.rectangle(0, -H, W, H, 0x000000, 0.55).setOrigin(0, 0).setInteractive().setVisible(false);
    const panel = this.add.graphics();
    panel.fillStyle(0x141b36, 1); panel.fillRoundedRect(0, 0, W, drawerH + 30, 20);
    const handle = this.add.graphics();
    handle.fillStyle(0xd4af37, 0.9); handle.fillRoundedRect(W / 2 - 28, 10, 56, 5, 3);
    drawer.add([dim, panel, handle]);
    drawer.add(this.add.text(20, 26, HC.lang === 'id' ? 'MENU LAINNYA' : 'MORE MENU',
      { fontFamily: FONT_DISPLAY, fontSize: '17px', fontStyle: 'bold', color: COLORS.goldLight }));
    drawerItems.forEach((it, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const cw = W / cols;
      const cell = this.add.container(cw * (col + 0.5), 54 + row * 84 + 38);
      const g = this.add.graphics();
      g.fillStyle(0x182040, 0.95); g.fillRoundedRect(-cw / 2 + 8, -38, cw - 16, 76, 14);
      cell.add(g);
      if (this.textures.exists(it.icon)){
        const ic = this.add.image(0, -15, it.icon); ic.setScale(46 / ic.width); cell.add(ic);
      }
      cell.add(this.add.text(0, 20, it.label || T(it.k), { fontFamily: FONT_BODY, fontSize: '13px',
        fontStyle: 'bold', color: COLORS.text, align: 'center',
        wordWrap: { width: cw - 20 } }).setOrigin(0.5, 0.5));
      cell.setSize(cw - 16, 76);
      cell.setInteractive(new Phaser.Geom.Rectangle(0, 0, cw - 16, 76), Phaser.Geom.Rectangle.Contains);
      cell.input.cursor = 'pointer';
      cell.setName('drawer-' + (it.scene || (it.idle ? 'Idle' : it.label)));
      let downAt = 0, downX = 0, downY = 0;
      cell.on('pointerdown', (ptr) => { downAt = Date.now(); downX = ptr.x; downY = ptr.y; });
      cell.on('pointerup', (ptr) => {
        if (Math.hypot(ptr.x - downX, ptr.y - downY) > 14 || Date.now() - downAt > 600) return;
        AudioMan.sfx(this, 'sfx-click');
        if (it.cb){ toggleDrawer(false); it.cb(); }
        else if (it.idle){ toggleDrawer(false); showIdleModal(this); }
        else if (it.scene) this.scene.start(it.scene);
      });
      drawer.add(cell);
      if (it.badge){
        const bd = uiBadge(this, cw * (col + 0.5) + cw / 2 - 18, 54 + row * 84 + 8);
        drawer.add(bd);
      }
    });
    let drawerOpen = false;
    const toggleDrawer = (force) => {
      drawerOpen = force != null ? force : !drawerOpen;
      dim.setVisible(drawerOpen);
      const targetY = drawerOpen ? H - drawerH : H + drawerH;
      cta.setVisible(!drawerOpen);
      if (window.gsap) window.gsap.to(drawer, { y: targetY, duration: 0.42, ease: drawerOpen ? 'power3.out' : 'power3.in' });
      else drawer.y = targetY;
    };
    dim.on('pointerup', () => toggleDrawer(false));
    // v7.8 download progresif di lobby penuh: bar kanan atas + menu
    // terkunci berlabel sampai grup asetnya siap, lalu terbuka sendiri.
    if (!HC.assetsReady){
      downloadBar(this);
      const locks = [];
      const addLock = (group, x, y, w, h) => {
        if (dlGroupReady(this, group)) return;
        locks.push({ group, ov: menuLockOverlay(this, x, y, w, h, group) });
      };
      for (const [sceneKey, b] of Object.entries(this._panelBtns || {}))
        addLock(sceneKey, b.x, b.y, b.w, b.h);
      for (const b of (this._dockBtns || [])) if (b.scene) addLock(b.scene, b.x, b.y, b.w, b.h);
      if (this._ctaBtn) addLock('Chapters', this._ctaBtn.x, this._ctaBtn.y, this._ctaBtn.w, this._ctaBtn.h);
      this._menuLocks = locks.map(l => l.group);
      if (locks.length){
        const lockPoll = this.time.addEvent({ delay: 600, loop: true, callback: () => {
          for (let i = locks.length - 1; i >= 0; i--){
            if (dlGroupReady(this, locks[i].group) || HC.assetsReady){
              locks[i].ov.destroy(); locks.splice(i, 1);
            }
          }
          this._menuLocks = locks.map(l => l.group);
          if (!locks.length){
            lockPoll.remove(false);
            uiToast(this, HC.lang === 'id' ? 'Download selesai \u2014 semua menu terbuka.'
              : 'Download complete \u2014 all menus unlocked.');
          }
        } });
      }
    } else this._menuLocks = [];
    // Ikatan (v3.6 C): rayakan naik rank yang tertunda (dari battle /
    // Momen Ikatan) begitu pemain kembali ke Tavern.
    if (HC.pendingBondRankUps && HC.pendingBondRankUps.length){
      const ups = HC.pendingBondRankUps.splice(0);
      this.time.delayedCall(400, () => showBondRankUpModal(this, ups));
    }
  }
}

/* v7.9 pindah save antar origin: kode HC79.<base64url>.<checksum>.
   Export dari browser (origin Netlify) -> import di APK update
   langsung (origin sama sebenarnya, tapi save APK lama file:// dan
   save browser lain tetap bisa dipindah), dan sebaliknya. */
function hcSaveCode(){
  const payload = JSON.stringify({ save: HC.save, prefs: HC.prefs, lang: HC.lang, muted: HC.muted });
  const b64 = btoa(unescape(encodeURIComponent(payload)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  let h = 0; for (const ch of b64) h = ((h * 31) + ch.charCodeAt(0)) >>> 0;
  return 'HC79.' + b64 + '.' + h.toString(36);
}
function hcApplySaveCode(code){
  const m = String(code || '').trim().match(/^HC79\.([A-Za-z0-9_-]+)\.([a-z0-9]+)$/);
  if (!m) return { ok: false, err: 'format' };
  let h = 0; for (const ch of m[1]) h = ((h * 31) + ch.charCodeAt(0)) >>> 0;
  if (h.toString(36) !== m[2]) return { ok: false, err: 'checksum' };
  try {
    const obj = JSON.parse(decodeURIComponent(escape(atob(
      m[1].replace(/-/g, '+').replace(/_/g, '/')))));
    if (!obj || !obj.save || typeof obj.save !== 'object' || !obj.save.owned)
      return { ok: false, err: 'isi' };
    localStorage.setItem(SAVE_KEY, JSON.stringify(obj.save));
    // v7.9: ganti juga save di memori — kalau tidak, persist() game
    // yang masih jalan menimpa hasil import sebelum reload (terbukti
    // di uji origin bersih: import 24 hero balik jadi 4 sesudah reload).
    HC.save = obj.save;
    if (obj.lang) HC.lang = obj.lang;
    if (typeof obj.muted === 'boolean') HC.muted = obj.muted;
    if (obj.prefs) HC.prefs = obj.prefs;
    if (obj.prefs) localStorage.setItem(PREF_KEY, JSON.stringify(
      { lang: obj.lang, muted: obj.muted, lobbyHero: obj.prefs.lobbyHero, lobbyScale: obj.prefs.lobbyScale }));
    return { ok: true, owned: Object.keys(obj.save.owned).length, gems: obj.save.gems };
  } catch(e){ return { ok: false, err: 'parse' }; }
}
function showSaveTransfer(scene){
  if (document.getElementById('hc-save-transfer')) return;
  const id = HC.lang === 'id';
  const wrap = document.createElement('div');
  wrap.id = 'hc-save-transfer';
  wrap.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(8,5,3,.78);font-family:Georgia,serif;padding:12px;box-sizing:border-box';
  wrap.innerHTML = `<div style="width:min(94vw,520px);max-height:94vh;overflow:auto;background:linear-gradient(180deg,#241812,#17100b);border:2px solid #d4af37;border-radius:18px;padding:20px;color:#f5e9c8;box-sizing:border-box">
    <div style="font-size:21px;font-weight:bold;color:#f0c75e;text-align:center">${id ? 'Pindah Save' : 'Transfer Save'}</div>
    <div style="font-size:13px;opacity:.88;margin:8px 0 12px;text-align:center">${id
      ? 'Salin kode save ini, lalu tempel di Pengaturan &gt; Pindah Save pada browser/APK tujuan.'
      : 'Copy this save code, then paste it in Settings &gt; Transfer Save on the target browser/APK.'}</div>
    <textarea id="hc-save-code" rows="4" style="width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid #d4af37;background:#0f0a07;color:#fff;font-size:12px;word-break:break-all"></textarea>
    <div id="hc-save-msg" style="min-height:20px;color:#ffd9a0;font-size:13px;margin:6px 0"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button id="hc-save-copy" style="flex:1;padding:12px;border:0;border-radius:12px;background:linear-gradient(180deg,#58b368,#2e7d46);color:#fff;font-size:15px;font-weight:bold;cursor:pointer">${id ? 'Salin Kode' : 'Copy Code'}</button>
      <button id="hc-save-import" style="flex:1;padding:12px;border:0;border-radius:12px;background:linear-gradient(180deg,#7a4a9e,#4a2a7a);color:#fff;font-size:15px;font-weight:bold;cursor:pointer">${id ? 'Impor Kode Ini' : 'Import This Code'}</button>
      <button id="hc-save-close" style="flex:1;padding:12px;border:1px solid #d4af37;border-radius:12px;background:#17100b;color:#f5e9c8;font-size:15px;cursor:pointer">${id ? 'Tutup' : 'Close'}</button>
    </div></div>`;
  document.body.appendChild(wrap);
  const ta = wrap.querySelector('#hc-save-code');
  const msg = wrap.querySelector('#hc-save-msg');
  ta.value = hcSaveCode();
  wrap.querySelector('#hc-save-copy').onclick = async () => {
    ta.select();
    try { await navigator.clipboard.writeText(ta.value); msg.textContent = id ? 'Kode tersalin.' : 'Code copied.'; }
    catch(e){ document.execCommand('copy'); msg.textContent = id ? 'Kode tersalin.' : 'Code copied.'; }
  };
  wrap.querySelector('#hc-save-import').onclick = () => {
    const r = hcApplySaveCode(ta.value);
    if (!r.ok){ msg.textContent = id ? 'Kode tidak valid (' + r.err + '). Save tidak diubah.' : 'Invalid code (' + r.err + '). Save unchanged.'; return; }
    msg.textContent = (id ? 'Save masuk: ' : 'Save imported: ') + r.owned + ' hero, ◆' + r.gems + '.';
    setTimeout(() => location.reload(), 700);
  };
  wrap.querySelector('#hc-save-close').onclick = () => wrap.remove();
}

/* Modal Upah Peristirahatan (v3.6): rincian waktu pergi + stage acuan +
   gold + material, tombol Klaim (nonaktif bila belum ada upah) + Tutup.
   Semua elemen masuk satu container supaya Tutup/Klaim menghancurkan
   semuanya sekaligus. */
function showIdleModal(s){
  ensureSave();
  const W = SW(s), H = SH(s);
  const pend = idlePending();
  const top = highestClearedStage();
  const w = Math.min(W - 32, 460);
  const h = Math.min(H - 48, 380);
  const px = (W - w) / 2, py = (H - h) / 2;
  const tx = px + 20, tw = w - 40;
  const c = s.add.container(0, 0).setDepth(900);
  const dim = s.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0, 0).setInteractive();
  const panel = uiPanel(s, px, py, w, h);
  const title = s.add.text(W / 2, py + 14, '☾  ' + T('idleTitle'), { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: '19px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0);
  const hint = s.add.text(W / 2, py + 44, T('idleHint'), { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: '12.5px', color: COLORS.textDim, wordWrap: { width: tw }, align: 'center' }).setOrigin(0.5, 0);
  const kids = [dim, panel, title, hint];
  let y = py + 44 + Math.max(30, hint.height + 8);
  const lines = [];
  if (!top){
    lines.push({ txt: T('idleNoStage'), color: COLORS.textDim });
  } else if (!pend){
    lines.push({ txt: T('idleNone'), color: COLORS.textDim });
    lines.push({ txt: T('idleStageBased') + ': Stage ' + top.id, color: COLORS.textDim });
  } else {
    const hh = Math.floor(pend.hours), mm = Math.round((pend.hours - hh) * 60);
    lines.push({ txt: T('idleAway') + ': ' + hh + ' ' + T('idleHours') + (mm ? ' ' + mm + ' mnt' : '') +
      (pend.hours >= idleCfg().capHours ? ' (maks ' + idleCfg().capHours + ' ' + T('idleHours') + ')' : ''), color: COLORS.text, bold: true });
    lines.push({ txt: T('idleStageBased') + ': Stage ' + pend.stageId, color: COLORS.textDim });
    lines.push({ txt: '+ ' + fmt(pend.gold) + ' ' + T('gold'), color: '#ffd54f', bold: true });
    for (const m of pend.materials){
      const md = materialDef(m.id);
      lines.push({ txt: (md ? md.icon + ' +' + m.qty + ' ' + materialName(md) : m.id + ' ×' + m.qty), color: COLORS.text });
    }
  }
  for (const ln of lines){
    const t = s.add.text(tx, y, ln.txt, { fontFamily: 'Cinzel, Georgia, serif', fontSize: '14.5px',
      fontStyle: ln.bold ? 'bold' : 'normal', color: ln.color, wordWrap: { width: tw } }).setOrigin(0, 0);
    kids.push(t);
    y += Math.max(22, t.height + 6);
  }
  const claimB = uiButton(s, W / 2 - 92, py + h - 44, 170, 48, T('idleClaim'), () => {
    const r = doIdleClaim();
    if (!r.ok){ uiToast(s, T('idleNone')); return; }
    c.destroy();
    AudioMan.sfx(s, 'sfx-coin');
    uiToast(s, T('idleClaimed') + '  +' + fmt(r.gold) + ' ' + T('gold'));
    s.scene.restart();
  }, { fontSize: 15, disabled: !pend });
  const closeB = uiButton(s, W / 2 + 92, py + h - 44, 120, 48, T('close'), () => c.destroy(), { fontSize: 15, fill: 0x141b36 });
  kids.push(claimB, closeB);
  c.add(kids);
  return c;
}

/* ------------------------- Sapaan hero utama ---------------------------- */
const GREETINGS = {
  kael: { id: ['Mahkota tidak menunggu, begitu juga aku.', 'Desa Elara masih di luar sana. Ayo bergerak.', 'Pedangku siap. Bagaimana denganmu?'],
          en: ['The crown does not wait, and neither do I.', 'Elara\u2019s village is still out there. Let\u2019s move.', 'My sword is ready. How about you?'] },
  lyra: { id: ['Angin membisikkan kabar baik hari ini.', 'Badai hanya takut pada mereka yang berdiri tegak.', 'Aku sudah membaca awan — harinya bagus untuk bertarung.'],
          en: ['The wind whispers good news today.', 'Storms only fear those who stand tall.', 'I have read the clouds — a fine day to fight.'] },
  mira: { id: ['Cahaya fajar menyertaimu, selalu.', 'Luka bisa sembuh. Harapan juga.', 'Beristirahatlah sejenak — lalu kita lanjutkan.'],
          en: ['The dawn light is with you, always.', 'Wounds can heal. So can hope.', 'Rest a moment — then we carry on.'] },
  ryn: { id: ['Bayangan bukan musuh. Ia hanya menunggu perintah.', 'Aku sudah mengintai jalan ke depan. Aman… untuk sekarang.', 'Jangan menoleh saat aku menghilang. Itu pujian.'],
          en: ['Shadow is no enemy. It only waits for orders.', 'I already scouted the road ahead. Safe… for now.', 'Do not look back when I vanish. That is a compliment.'] },
};

/* ========================== HeroDetailScene ============================= */
class HeroDetailScene extends Phaser.Scene {
  constructor(){ super('HeroDetail'); }
  create(data){
    HC.scene = this;
    ensureSave();
    const heroId = (data && data.heroId) || 'kael';
    const from = (data && data.from) || 'Hub';
    const hero = heroDef(heroId);
    const owned = HC.save.owned[heroId];
    const W = SW(this), H = SH(this);
    const land = LAND(this);
    const isMain = MAIN_HEROES.includes(heroId);
    uiSceneBg(this);
    uiTopBar(this, { back: from });
    AudioMan.ensureMusic(this, 'music-hub');

    const st = heroStats(heroId);
    const lvl = owned ? owned.lvl : 1;
    const bond = bondLv(heroId);

    // ---- area figur ----
    const figW = land ? W*0.42 : W;
    const figH = land ? H*0.68 : H*0.36;
    const figCX = land ? W*0.21 : W/2;
    const figCY = land ? H*0.45 : H*0.255;
    // v7.9 tanpa frame kotak di belakang figur (blend ke background)
    // v5.0 background kartu unik hero ini (palet elemen + motif class)
    if (this.textures.exists(cardBgKey(heroId))){
      const fw2 = land ? W*0.34 : W*0.62, fh2 = figH + 16;
      const cbg = this.add.image(figCX, figCY, cardBgKey(heroId)).setDepth(4.2);
      cbg.setScale(Math.max(fw2 / cbg.width, fh2 / cbg.height));
      cbg.setCrop((cbg.width - fw2 / cbg.scaleX) / 2, (cbg.height - fh2 / cbg.scaleY) / 2,
                  fw2 / cbg.scaleX, fh2 / cbg.scaleY);
      const L0 = loreOf(heroId);
      if (L0){
        const org = uiText(this, figCX, figCY + figH/2 - 12,
          '⌂ ' + (HC.lang === 'id' ? L0.origin_id : L0.origin_en),
          11.5, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold',
            wordWrap: { width: fw2 - 28 }, align: 'center' }).setDepth(6.2);
        org.setShadow(0, 2, '#000', 5, true, true);
        const orgPill = this.add.graphics().setDepth(6.1);
        orgPill.fillStyle(0x0b1026, 0.78);
        orgPill.fillRoundedRect(figCX - Math.min(fw2 - 16, org.width + 26)/2,
          figCY + figH/2 - 24, Math.min(fw2 - 16, org.width + 26), 24, 12);
      }
    }
    const figShadow = this.add.graphics().setDepth(4.5);
    softContactShadow(figShadow, figCX, figCY+figH/2-2, land?W*0.20:W*0.42);
    const fig = this.add.container(figCX, figCY).setDepth(5);
    let baseImg, blinkImg, talkImg;
    if (this.textures.exists(cardKey(heroId))){
      // v5.6 kartu anime menyatu background, sama untuk utama/non-utama
      const fw3 = land ? W*0.34 : W*0.62, fh3 = figH + 16;
      baseImg = this.add.image(0, 0, (POSTER_SLIDES.includes(heroId) && this.textures.exists('splash-' + heroId + (land ? '-landscape' : '-portrait'))) ? 'splash-' + heroId + (land ? '-landscape' : '-portrait') : cardKey(heroId));
      const sc = Math.max(fh3 / baseImg.height, fw3 / baseImg.width);
      baseImg.setScale(sc);
      baseImg.setCrop((baseImg.width - fw3 / sc) * ((land && POSTER_SLIDES.includes(heroId)) ? 0.92 : 0.5), Math.max(0,(baseImg.height - fh3 / sc) * 0.02),
                      fw3 / sc, fh3 / sc);
      blinkImg = this.add.image(0, 0, baseImg.texture.key).setAlpha(0);
      talkImg = this.add.image(0, 0, baseImg.texture.key).setAlpha(0);
      fig.add([baseImg, blinkImg, talkImg]);
      fig.setSize(fw3, fh3);
    } else if (isMain){
      // v4.0 kartu hero tampak DEPAN (front-*), blink/talk lama tidak dipakai
      baseImg = this.add.image(0, 0, this.textures.exists('dyn-' + heroId) ? 'dyn-' + heroId : 'fig-' + heroId).setTint(0xdbe4ff); // v4.8 pose dinamis santai, bukan foto lamaran
      blinkImg = this.add.image(0, 0, baseImg.texture.key).setAlpha(0);
      talkImg = this.add.image(0, 0, baseImg.texture.key).setAlpha(0);
      const sc = figH / baseImg.height;
      baseImg.setScale(sc); blinkImg.setScale(sc); talkImg.setScale(sc);
      fig.add([baseImg, blinkImg, talkImg]);
      fig.setSize(baseImg.width * sc, figH);
    } else if (CUT_EXCLUDE.includes(heroId)) {
      // Elara: poster full-frame premium, crop cover seperti v5.3
      baseImg = this.add.image(0, 0, portraitKey(heroId)).setTint(0xe8dcc8);
      const fw3 = land ? W*0.34 : W*0.62, fh3 = figH + 16;
      const sc = Math.max(fh3 / baseImg.height, fw3 / baseImg.width);
      baseImg.setScale(sc);
      baseImg.setCrop((baseImg.width - fw3 / sc) * ((land && POSTER_SLIDES.includes(heroId)) ? 0.92 : 0.5), Math.max(0,(baseImg.height - fh3 / sc) * 0.18),
                      fw3 / sc, fh3 / sc);
      fig.add([baseImg]);
      fig.setSize(baseImg.width * sc, baseImg.height * sc);
    } else {
      // v5.4 cutout transparan di atas cardbg hero: figur utuh, kaki
      // napak dasar frame dengan bayangan kontak, tanpa kotak latar.
      baseImg = this.add.image(0, 0, this.textures.exists(portraitKey(heroId)) ? portraitKey(heroId) : cardBgKey(heroId)).setTint(0xf2e4c8);
      const fw3 = land ? W*0.34 : W*0.62, fh3 = figH + 16;
      const sc = Math.min((fw3 - 18) / baseImg.width, (fh3 - 34) / baseImg.height);
      baseImg.setScale(sc);
      baseImg.setOrigin(0.5, 1);
      baseImg.setPosition(0, fh3/2 - 26);
      fig.add([baseImg]);
      fig.setSize(baseImg.width * sc, baseImg.height * sc);
    }
    applySkinTint(baseImg, heroId);
    { const fwS = land ? W*0.34 : W*0.62;
      addStarRow(this, figCX + fwS/2 - 12, figCY - figH/2 + 12, heroId, 19)
        .forEach(o => o.setDepth(6.3)); }
    // napas 3,8 dtk
    this.tweens.add({ targets: fig, scaleY: 1.015, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    // ---- gelembung sapaan ----
    // landscape: di bawah figur (area kiri), supaya tidak menutupi nama/garis rarity
    // di panel info; portrait: tetap di bawah figur seperti semula.
    const bubW = land ? Math.min(W*0.40, 430) : W - 32;
    const bubX = land ? W*0.21 : W/2;
    const bubY = land ? Math.min(H - 72, figCY + figH/2 + 6) : figCY + figH/2 + 8;
    const bub = this.add.container(bubX, bubY).setDepth(20);
    const bubBg = this.add.graphics();
    bubBg.fillStyle(0x141b36, 0.95); bubBg.fillRoundedRect(-bubW/2, 0, bubW, 56, 12);
    const bubTxt = this.add.text(0, 28, '', { fontFamily: FONT_BODY, fontSize: '13.5px',
      color: COLORS.text, wordWrap: { width: bubW - 32 }, align: 'center' }).setOrigin(0.5, 0.5);
    bub.add([bubBg, bubTxt]);
    bub.setVisible(false);
    let talkTimer = null;
    const say = (line) => {
      bub.setVisible(true);
      bubTxt.setText('');
      let i = 0;
      if (talkTimer) talkTimer.remove(false);
      if (talkImg){
        talkTimer = this.time.addEvent({ delay: 130, repeat: -1, callback: () => {
          talkImg.setAlpha(talkImg.alpha > 0.5 ? 0 : 1);
        }});
      }
      const typeEv = this.time.addEvent({ delay: 28, repeat: line.length - 1, callback: () => {
        i++; bubTxt.setText(line.slice(0, i));
        if (i >= line.length){
          if (talkTimer){ talkTimer.remove(false); talkTimer = null; }
          if (talkImg) talkImg.setAlpha(0);
          this.time.delayedCall(2600, () => bub.setVisible(false));
        }
      }});
    };
    const randomLine = () => {
      const pool = [];
      const g = GREETINGS[heroId];
      if (g) pool.push(...g[HC.lang]);
      if (hero.bond_dialogue) for (const d of hero.bond_dialogue)
        if (d.who === heroId) pool.push(HC.lang === 'id' ? d.id : d.en);
      return pool.length ? pool[Math.floor(Math.random() * pool.length)] : '…';
    };
    // sapaan saat dibuka
    this.time.delayedCall(500, () => say(randomLine()));
    // kedip acak tiap ~3-6 dtk (hero utama)
    if (isMain){
      const blinkLoop = () => {
        blinkImg.setAlpha(1);
        this.time.delayedCall(140, () => blinkImg.setAlpha(0));
        this.time.delayedCall(Phaser.Math.Between(3000, 6000), blinkLoop);
      };
      this.time.delayedCall(Phaser.Math.Between(2000, 4000), blinkLoop);
    }
    // ketuk figur → lompat + kalimat acak + mulut bergerak
    fig.setInteractive(new Phaser.Geom.Rectangle(0, 0, fig.width, fig.height),
      Phaser.Geom.Rectangle.Contains);
    fig.input.cursor = 'pointer';
    fig.on('pointerdown', () => {
      AudioMan.sfx(this, 'sfx-click');
      this.tweens.add({ targets: fig, y: figCY - 26, duration: 160, yoyo: true, ease: 'Quad.easeOut' });
      say(randomLine());
    });

    // ---- panel info (tab: STAT / SKILL / GEAR) ----
    const px = land ? W*0.46 : 16;
    const pw = land ? W*0.52 : W - 32;
    const py = land ? 60 : figCY + figH/2 + 72;
    const ph = land ? H - 72 : H - py - 14;
    uiPanel(this, px, py, pw, ph);
    uiMedallion(this, px + 34, py + 34, 'icon-' + hero.element, '◆', 20, elemColorInt(hero.element)).setDepth(6);
    const cx = px + pw/2;
    let y = py + 14;
    uiText(this, cx, y, heroFullName(heroId), 23, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold', wordWrap:{width:pw-24}, align:'center' }); y += 28;
    uiText(this, cx, y, hero.rarity + ' · ' + hero.rarity_label
      + '  ·  ⌂ ' + familyOf(heroId) + '  ·  ⚖ ' + alignmentOf(heroId),
      12.5, rarityColor(hero.rarity), { origin: 0.5, fontStyle: 'bold', wordWrap:{width:pw-24}, align:'center' }); y += 20;
    uiText(this, cx, y, (HC.lang === 'id' ? hero.role.id : hero.role.en) + '  ·  Lv ' + lvl + '  ·  Bond Lv ' + bond
      + (owned ? '  ·  ◆ ' + heroFragmentCount(heroId) : ''),
      12.5, COLORS.textDim, { origin: 0.5 }); y += 20;
    const elTxt = uiText(this, cx, y, '◆ ' + hero.element.toUpperCase(), 13, elemColor(hero.element), { origin: 0.5, fontStyle: 'bold' });
    elTxt.setShadow(0, 1, '#000', 3, true, true); y += 22;
    // CP hero (9 Des 2026) — rumus di heroCP(): stat efektif + level.
    uiText(this, cx, y, 'CP: ' + fmt(heroCP(heroId)), 16, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' }); y += 20;
    // tombol tab (4 tab sejak Pair Affinity: STAT / SKILL / GEAR / ♥ AFFINITY)
    const tabNames = [['stat','STAT'],['skill','SKILL'],['gear','GEAR'],['power','POWER'],['skin','SKIN'],['affinity','♥']];
    const tabW = (pw - 32) / tabNames.length;
    this.tab = (data && data.tab) || 'stat';
    const tabBtns = [];
    tabNames.forEach(([key, label], i) => {
      const b = uiButton(this, px + 16 + tabW * i + tabW/2, y + 18, tabW - 6, 36, label, () => {
        this.tab = key;
        this.buildDetailTab(key, { px, pw, py, ph, hero, heroId, from, st, lvl, owned });
        tabBtns.forEach((tb, j) => tb.setAlpha(j === i ? 1 : 0.55));
      }, { fontSize: 10.5, fill: key === this.tab ? 0x2a3560 : 0x1f2a52 });
      if (key !== this.tab) b.setAlpha(0.55);
      tabBtns.push(b);
    });
    this.detailTabY = y + 40;
    this.buildDetailTab(this.tab, { px, pw, py, ph, hero, heroId, from, st, lvl, owned });
    this.events.once('shutdown', () => { if (talkTimer) talkTimer.remove(false); });
  }
  buildDetailTab(tab, ctx){
    if (this.detailC) this.detailC.destroy(true);
    const c = this.add.container(0, 0);
    this.detailC = c;
    const { px, pw, py, ph, hero, heroId, from, st, lvl, owned } = ctx;
    const y0 = this.detailTabY;
    const add = (o) => c.add(o);

    if (tab === 'power'){
      // v4.9 tab KUAT: XP tome, awakening, exclusive, roh, imprint
      const restart = () => this.scene.restart({ heroId, from, tab: 'power' });
      let yy = y0;
      const row = (icon, title, desc, btnLabel, cb, disabled) => {
        const med = uiMedallion(this, px + 30, yy + 21, icon, '✦', 19); add(med);
        add(uiText(this, px + 58, yy + 2, title, 13.5, COLORS.text, { fontStyle:'bold', wordWrap:{width:pw-182} }));
        add(uiText(this, px + 58, yy + 21, desc, 10.5, COLORS.textDim, { wordWrap:{width:pw-182} }));
        const b = uiButton(this, px + pw - 58, yy + 21, 100, 36, btnLabel, cb, { fontSize:12, disabled:!!disabled, fill:0x4a2a7a, borderColor:0xc9a24d });
        add(b);
        yy += 40;
      };
      // XP tome terbaik yang dimiliki
      const tome = ['xp-tome-l','xp-tome-m','xp-tome-s'].find(id => itemCountV49(id) > 0);
      row('item2-tome', (HC.lang==='id'?'Kitab XP':'XP Tome') + ' · Lv' + lvl,
        tome ? itemNameV49(itemDefV49(tome)) + ' ×' + itemCountV49(tome) + ' (+' + itemDefV49(tome).xp + ' XP)'
             : (HC.lang==='id'?'Tidak ada kitab. Beli di Toko > Material.':'No tomes. Buy in Shop > Materials.'),
        HC.lang==='id'?'Pakai':'Use', () => {
          if (!tome || !owned) return;
          spendItemV49(tome, 1);
          grantXp(heroId, itemDefV49(tome).xp);
          HC.save.stats.upgrades++; persist(); AudioMan.sfx(this, 'sfx-coin'); restart();
        }, !tome || !owned);
      // Awakening
      const aw = awakeningLv(heroId);
      const awStone = 'awaken-' + hero.element;
      const awCost = aw + 1;
      row('item2-awaken-stone', 'Awakening ' + '★'.repeat(aw) + '☆'.repeat(6-aw),
        aw >= 6 ? (HC.lang==='id'?'Maksimum. HP/ATK/DEF +18%':'Maxed. HP/ATK/DEF +18%')
          : (HC.lang==='id'?'Butuh ':'Needs ') + awCost + '× ' + itemNameV49(itemDefV49(awStone))
            + ' (' + itemCountV49(awStone) + ') + ' + (200*(aw+1)) + ' ' + T('gold')
            + ' · HP/ATK/DEF +3%/★',
        'Awaken', () => {
          if (aw >= 6 || !owned) return;
          if (itemCountV49(awStone) < awCost || HC.save.gold < 200*(aw+1)){ uiToast(this, HC.lang==='id'?'Bahan/emas kurang':'Not enough materials/gold'); return; }
          spendItemV49(awStone, awCost); HC.save.gold -= 200*(aw+1);
          if (!HC.save.awakening) HC.save.awakening = {};
          HC.save.awakening[heroId] = aw + 1;
          HC.save.stats.upgrades++; persist(); AudioMan.sfx(this, 'sfx-summon'); restart();
        }, aw >= 6 || !owned);
      // Exclusive
      const exDef = exclusiveDef(heroId);
      const exInst = equippedExclusive(heroId);
      const exOwned = (HC.save.exclusiveInv || []).filter(x => x.heroId === heroId);
      row('item2-exclusive-card', exclusiveName(exDef) + (exInst ? ' ' + '★'.repeat(Math.min(10,exInst.lvl)) + '☆'.repeat(10-Math.min(10,exInst.lvl)) : ''),
        exDef.stat.toUpperCase() + ' +' + Math.round(exDef.pct*(1+(exInst?Math.min(10,exInst.lvl):0)*0.12)*100) + '%'
          + ' · ' + (HC.lang==='id'?'dimiliki ':'owned ') + exOwned.length
          + (exInst && exInst.lvl < 10 ? ' · ★' + (exInst.lvl+1) + ': ' + Math.ceil((exInst.lvl+1)*1.5) + ' Serpih + ' + Math.round(300*Math.pow(exInst.lvl+1,1.6)) + ' gold' : '')
          + (exInst ? ' · ' + (HC.lang==='id'?'terpasang':'equipped') : ''),
        exInst ? (HC.lang==='id'?'Upgrade':'Upgrade') : (HC.lang==='id'?'Pasang':'Equip'), () => {
          if (!owned) return;
          if (!exInst){
            if (!exOwned.length){ uiToast(this, HC.lang==='id'?'Summon banner Exclusive / beli di Toko':'Summon Exclusive banner / buy in Shop'); return; }
            if (!HC.save.exclusiveEquipped) HC.save.exclusiveEquipped = {};
            HC.save.exclusiveEquipped[heroId] = exOwned[0].uid;
          } else {
            if (exInst.lvl >= 10){ uiToast(this, 'MAX ★10'); return; }
            const needShard = Math.ceil((exInst.lvl + 1) * 1.5);
            const needGold = Math.round(300 * Math.pow(exInst.lvl + 1, 1.6));
            if (itemCountV49('exclusive-shard') < needShard || HC.save.gold < needGold){
              uiToast(this, (HC.lang==='id'?'Butuh ':'Needs ') + needShard + ' Serpih Exclusive + ' + needGold + ' gold'); return; }
            spendItemV49('exclusive-shard', needShard); HC.save.gold -= needGold;
            exInst.lvl++;
          }
          HC.save.stats.upgrades++; persist(); AudioMan.sfx(this, 'sfx-coin'); restart();
        }, !owned);
      // Roh
      const spInst = equippedSpirit(heroId);
      const spDef = spInst ? spiritDef(spInst.spiritId) : null;
      const spFree = (HC.save.spiritsInv || []).filter(x =>
        !Object.values(HC.save.spiritEquipped || {}).includes(x.uid));
      row('item2-spirit-essence', spDef ? spiritName(spDef) + ' Lv' + (spInst.lvl+1) : (HC.lang==='id'?'Roh Penjaga':'Guardian Spirit'),
        spDef ? spDef.element.toUpperCase() + ' · ' + spDef.stat.toUpperCase() + ' +' + Math.round(spDef.pct*(1+spInst.lvl*0.20)*100) + '%'
              : (HC.lang==='id'?'Belum terpasang · bebas ':'Not equipped · free ') + spFree.length,
        spInst ? (HC.lang==='id'?'Upgrade':'Upgrade') : (HC.lang==='id'?'Pasang':'Equip'), () => {
          if (!owned) return;
          if (!spInst){
            if (!spFree.length){ uiToast(this, HC.lang==='id'?'Summon banner Roh dulu':'Summon the Spirit banner first'); return; }
            if (!HC.save.spiritEquipped) HC.save.spiritEquipped = {};
            // roh terkuat bebas
            const best = [...spFree].sort((a,b) => spiritDef(b.spiritId).pct - spiritDef(a.spiritId).pct)[0];
            HC.save.spiritEquipped[heroId] = best.uid;
          } else {
            if (spInst.lvl >= 9){ uiToast(this, 'MAX Lv10'); return; }
            if (!spendItemV49('spirit-essence', 1)){ uiToast(this, HC.lang==='id'?'Butuh Esensi Roh':'Needs Spirit Essence'); return; }
            spInst.lvl++;
          }
          HC.save.stats.upgrades++; persist(); AudioMan.sfx(this, 'sfx-coin'); restart();
        }, !owned);
      // v5.5 Imprint dari fragmen duplikat + konversi sisa fragmen
      const imp = imprintLv(heroId);
      const fragN = heroFragmentCount(heroId);
      const impCost = imprintFragmentCost(heroId);
      const dawnN = itemCountV49('dawn-fragment');
      add(uiText(this, px + 16, yy + 1,
        'Imprint ' + '◆'.repeat(imp) + '◇'.repeat(5-imp) + ' · ATK/HP +' + (imp*2) + '%'
        + '  ·  ' + (HC.lang==='id'?'Fragmen ':'Fragments ') + hero.name.split(' ')[0] + ' ◆' + fragN
        + ' · ' + (HC.lang==='id'?'Fajar ◆':'Dawn ◆') + dawnN,
        12, COLORS.goldLight, { fontStyle:'bold', wordWrap:{width:pw-32} }));
      add(uiText(this, px + 16, yy + 19,
        imp >= 5 ? (HC.lang==='id'?'Imprint maksimum. Tukar sisa fragmen jadi Fragmen Fajar.':'Imprint maxed. Convert leftover fragments to Dawn Fragments.')
          : (HC.lang==='id'?'Naik imprint butuh ':'Next imprint needs ') + impCost + '◆'
            + (HC.lang==='id'?' · duplikat naik Star, sesudah cap jadi fragmen':' · duplicates raise Star, after cap become fragments'),
        10.5, COLORS.textDim, { wordWrap:{width:pw-32} }));
      const bwF = (pw - 40) / 2;
      add(uiButton(this, px + 16 + bwF/2, yy + 48, bwF, 34,
        imp >= 5 ? 'Imprint MAX' : (HC.lang==='id'?'Naik Imprint ':'Imprint ') + impCost + '◆', () => {
          const r = doImprintWithFragments(heroId);
          if (!r.ok){ uiToast(this, r.reason === 'max' ? 'Imprint MAX'
            : (HC.lang==='id'?'Fragmen kurang: ':'Not enough fragments: ') + r.have + '/' + r.need); return; }
          AudioMan.sfx(this, 'sfx-summon');
          uiToast(this, 'Imprint ◆' + r.imprint + '!');
          restart();
        }, { fontSize:12, disabled: !owned || imp >= 5 || fragN < impCost,
             fill:0x4a2a7a, borderColor:0xc9a24d }));
      add(uiButton(this, px + 24 + bwF + bwF/2, yy + 48, bwF, 34,
        (HC.lang==='id'?'Tukar 10◆ → 1 Fajar':'Convert 10◆ → 1 Dawn'), () => {
          const r = doConvertHeroFragments(heroId, 1);
          if (!r.ok){ uiToast(this, (HC.lang==='id'?'Fragmen kurang: ':'Not enough fragments: ') + r.have + '/' + r.need); return; }
          AudioMan.sfx(this, 'sfx-coin');
          uiToast(this, (HC.lang==='id'?'Fragmen Fajar +1 (total ':'Dawn Fragment +1 (total ') + r.dawn + ')');
          restart();
        }, { fontSize:11.5, disabled: !owned || fragN < 10 }));
      return;
    }
    if (tab === 'skin'){
      const restart = () => this.scene.restart({ heroId, from, tab: 'skin' });
      let yy = this.detailTabY + 6;
      const note = uiText(this, px+pw/2, yy, (HC.lang==='id'
        ? 'Skin kosmetik murni (tanpa stat). Fragmen Fajar: ' : 'Cosmetic only (no stats). Dawn Fragments: ')
        + itemCountV49('dawn-fragment') + ' ◆ · Gems ' + HC.save.gems,
        12, COLORS.textDim, { origin:0.5, wordWrap:{width:pw-32}, align:'center' });
      yy += 30;
      const _hd = heroDef(heroId);
      const opts=[null,...SKINS];
      if (_hd && (_hd.rarity==='UR'||_hd.rarity==='SSR'))
        opts.push({ id:'exclusive-'+heroId, name_en:'Exclusive Ceremony', name_id:'Upacara Eksklusif',
          tint:0xffe6ff, aura:0xb388ff, gems:_hd.rarity==='UR'?1500:900,
          questWins:_hd.rarity==='UR'?500:250 });
      if (_hd && BIKINI_ELIGIBLE.includes(heroId))
        opts.push({ id:'bikini-'+heroId, name_en:'Midnight Bikini', name_id:'Bikini Midnight',
          tint:0xffffff, aura:0xff8fb3, gems:_hd.rarity==='UR'?2000:1200,
          questWins:_hd.rarity==='UR'?750:400, bikini:true });
      opts.forEach((sk)=>{
        const isEq = equippedSkin(heroId)===(sk?sk.id:null);
        const ownedSk = !sk || ownsSkin(heroId,sk.id);
        const label = sk ? (HC.lang==='id'?sk.name_id:sk.name_en) : (HC.lang==='id'?'Bawaan':'Default');
        const price = !sk||ownedSk ? (ownedSk&&sk?(HC.lang==='id'?'dimiliki':'owned'):'')
          : (sk.gems? sk.gems+'◆ diamond':'') + (sk.achievement? ' / Achievement '+sk.achievement+' klaim':'') + (sk.questWins? ' / Quest '+sk.questWins+' kemenangan ('+(HC.save.stats.wins||0)+'/'+sk.questWins+')':'');
        if (sk && sk.bikini && this.textures.exists('skin-bikini-'+heroId)){
          const th=this.add.image(px+34, yy+22, 'skin-bikini-'+heroId).setOrigin(0.5,0.5);
          th.setScale(44/th.height); th.setName('skin-bikini-thumb-'+heroId);
        }
        uiText(this, px+(sk&&sk.bikini?62:20), yy+16, (isEq?'✦ ':'')+label+(price?' · '+price:''),
          13.5, isEq?COLORS.goldLight:COLORS.text, { fontStyle:'bold' });
        uiButton(this, px+pw-62, yy+16, 104, 36,
          isEq?(HC.lang==='id'?'Dipakai':'Equipped'):(ownedSk?(HC.lang==='id'?'Pasang':'Equip'):(HC.lang==='id'?'Beli+Pasang':'Buy+Equip')),
          ()=>{ const r=buyOrEquipSkin(heroId, sk?sk.id:null);
            if(!r.ok) uiToast(this, HC.lang==='id'?'Currency kurang / hero belum dimiliki':'Not enough currency / hero not owned');
            else uiToast(this,'Skin ✦ '+label);
            restart(); },
          { fontSize:11.5, disabled:isEq, fill:isEq?0x2a3560:0x4a2a7a });
        yy += 38;
      });
      const rel = loreField(heroId, HC.lang==='id'?'relations_id':'relations_en');
      if (rel) uiText(this, px+20, yy+4, '⌂ '+familyOf(heroId)+' · '+alignmentOf(heroId)+' — '+rel,
        11.5, COLORS.textDim, { wordWrap:{width:pw-40} });
      return;
    }
    if (tab === 'stat'){
      // Pair Affinity + Talent Tree + Reforging: angka yang tampil sudah
      // termasuk bonus affinity bila pasangan hero ini aktif di party
      // (affinityStats), bonus talent account-wide (talentStats), dan
      // substat gear yang terpasang (reforgeStats); CP di atas tab TIDAK
      // berubah (heroCP memakai heroStats tanpa affinity/talent/substat).
      const disp = reforgeStats(heroId);
      const stats8 = [
        [T('hp'), fmt(disp.hp)], [T('atk'), fmt(disp.atk)], [T('def'), fmt(disp.def)], [T('spd'), fmt(disp.spd)],
        [T('crit'), Math.round(disp.crit*100) + '%'], [T('critDmg'), Math.round(disp.critDmg*100) + '%'],
        [T('eff'), disp.eff + '%'], [T('effRes'), disp.effRes + '%'],
      ];
      const colW = pw/4;
      stats8.forEach((s2, i) => {
        const col = i % 4, row = Math.floor(i/4);
        const sx = px + colW * col + colW/2, sy = y0 + row * 46;
        add(uiText(this, sx, sy, s2[0], 11, COLORS.textDim, { origin: 0.5 }));
        add(uiText(this, sx, sy + 17, s2[1], 16, COLORS.text, { origin: 0.5, fontStyle: 'bold' }));
      });
      // Talent Tree: baris bonus account-wide (bila ada node yang dibeli) —
      // ditaruh PALING ATAS supaya selalu terlihat; tinggi baris dihitung
      // dari teks aktual (bisa 2 baris bila pohon hampir penuh) agar tidak
      // menabrak baris XP di bawahnya.
      let yy = y0 + 76;
      const tBonusTxt = talentBonusTextTotal();
      if (tBonusTxt){
        const tT = uiText(this, px + 16, yy, '✧ ' + T('talent') + ': ' + tBonusTxt, 11.5, COLORS.goldLight,
          { fontStyle: 'bold', wordWrap: { width: pw - 32 } });
        add(tT);
        yy += Math.max(18, Math.ceil(tT.height) + 4);
      }
      // Reforging: baris substat gear yang terpasang (bila ada) — di bawah
      // baris talent supaya urutan bonus selalu sama (talent lalu reforge).
      const rfTxt = heroReforgeText(heroId);
      if (rfTxt){
        const rT = uiText(this, px + 16, yy, '✦ ' + T('reforge') + ': ' + rfTxt, 11.5, COLORS.goldLight,
          { fontStyle: 'bold', wordWrap: { width: pw - 32 } });
        add(rT);
        yy += Math.max(18, Math.ceil(rT.height) + 4);
      }
      if (owned) add(uiText(this, px + 16, yy, 'XP ' + owned.xp + ' / ' + xpToNext(lvl), 12, COLORS.textDim));
      const activeSets = Object.entries(disp.sets || {}).filter(([, n]) => n >= 2);
      if (activeSets.length){
        const set = HC.tuning.equipment.sets.find(x => x.id === activeSets[0][0]);
        add(uiText(this, px + 16, yy + 20, T('setBonus') + ': ' + (set ? set.name : activeSets[0][0]) + ' — ' + T('active'),
          12, '#7ee081', { fontStyle: 'bold' }));
      }
      // Pair Affinity — satu baris ringkas (rincian lengkap ada di tab ♥):
      // aktif → "♥ <nama pasangan> — <bonus> · AKTIF"; tidak aktif →
      // pasangan prioritas tertinggi + nama partner yang dibutuhkan.
      const affPairs = affinityPairsFor(heroId);
      if (affPairs.length){
        const affAct = affinityActiveFor(heroId);
        const ay = yy + (activeSets.length ? 40 : 20);
        if (affAct){
          add(uiText(this, px + 16, ay, '♥ ' + affinityPairName(affAct.pair) + ' — ' + affinityBonusText(affAct.pair)
            + ' · Lv' + bondRank(affAct.pair.id) + ' ' + bondTierName(bondTierFor(affAct.pair, heroId))
            + ' · ' + (HC.lang === 'id' ? 'AKTIF' : 'ACTIVE'), 12, COLORS.goldLight,
            { fontStyle: 'bold', wordWrap: { width: pw - 32 } }));
        } else {
          const p0 = affPairs[0];
          const other = heroDef(p0.a === heroId ? p0.b : p0.a);
          add(uiText(this, px + 16, ay, '♥ ' + affinityPairName(p0) + ' — ' + affinityBonusText(p0)
            + ' · ' + T('affinityNeed') + ' ' + (other ? other.name : '?') + ' ' + T('affinityInParty')
            + (affPairs.length > 1 ? ' · +' + (affPairs.length - 1) : ''), 11.5, COLORS.textDim,
            { wordWrap: { width: pw - 32 } }));
        }
      }
    } else if (tab === 'affinity'){
      // Tab ♥ Affinity — Ikatan (v3.6 C): satu baris per pasangan (nama +
      // rank + tingkat + progres poin) — 5 pasangan Kael muat di panel
      // portrait (153px isi) tanpa paginasi. Ketuk baris → modal detail
      // pasangan (hadiah rank, bonus elemen, tombol Momen Ikatan).
      let yy = y0;
      const headT = uiText(this, px + 16, yy, T('bondMomentLeft') + ': ' + bondMomentsUsed() + '/2'
        + '  ·  ' + (HC.lang === 'id' ? 'Ketuk pasangan untuk detail + Momen.' : 'Tap a pair for details + Moment.'),
        11.5, COLORS.textDim, { wordWrap: { width: pw - 32 } });
      add(headT);
      yy += Math.max(20, Math.ceil(headT.height) + 6);
      const pairs = affinityPairsFor(heroId);
      if (!pairs.length){
        add(uiText(this, px + 16, yy, T('bondNoPair'), 12.5, COLORS.textDim));
      }
      const act = affinityActiveFor(heroId);
      pairs.forEach((p) => {
        const other = heroDef(p.a === heroId ? p.b : p.a);
        const isAct = !!(act && act.pair.id === p.id);
        const rank = bondRank(p.id);
        const tier = bondTierFor(p, heroId);
        const pts = bondPointsFor(p.id);
        const toNext = bondPointsToNext(p.id);
        const prog = rank >= 10
          ? (HC.lang === 'id' ? 'MAKS' : 'MAX')
          : pts + '/' + (pts + toNext) + ' ' + T('bondPoints');
        const line = '♥ ' + affinityPairName(p) + ' · Lv' + rank + ' ' + bondTierName(tier)
          + ' · ' + prog + (isAct ? '  ✓' : '');
        const rowY = yy;
        add(uiText(this, px + 16, yy, line, 13, isAct ? COLORS.goldLight : COLORS.text,
          { fontStyle: 'bold', wordWrap: { width: pw - 32 } }));
        yy += 18;
        const zone = this.add.rectangle(px + 8, rowY - 2, pw - 16, 20, 0xffffff, 0).setOrigin(0, 0).setInteractive();
        zone.on('pointerdown', () => {
          AudioMan.sfx(this, 'sfx-click');
          showBondPairModal(this, heroId, p, () => {
            this.scene.restart({ heroId, from, tab: 'affinity' });
          });
        });
        add(zone);
      });
    } else if (tab === 'skill'){
      // Skill Enhancement: tiap skill 2 baris — nama + Lv, lalu efek + biaya
      // upgrade. Baris bisa diketuk → modal detail + upgrade (pola relik).
      // Tombol bawah dipusatkan di min(yy+22, py+ph-22) supaya tidak
      // menabrak baris skill terakhir (tombol 44px: atas = yy, bawah ≤ panel).
      let yy = y0;
      hero.skills.forEach((sk, idx) => {
        const lvl = skillLevel(heroId, idx);
        const rowY = yy;
        add(uiText(this, px + 16, yy, sk.name + '  ·  Lv' + lvl, 14, COLORS.text, { fontStyle: 'bold' })); yy += 18;
        const rowT = uiText(this, px + 16, yy, skillRowText(heroId, sk, idx), 11.5, lvl >= MAX_SKILL_LVL ? COLORS.textDim : COLORS.goldLight, { wordWrap: { width: pw - 32 } });
        add(rowT);
        const lh2 = Math.max(15, Math.ceil(rowT.height) + 2);
        yy += lh2;
        const zone = this.add.rectangle(px + 8, rowY, pw - 16, 18 + lh2, 0xffffff, 0).setOrigin(0, 0).setInteractive();
        zone.on('pointerdown', () => {
          AudioMan.sfx(this, 'sfx-click');
          showSkillUpgradeModal(this, heroId, idx, () => {
            this.scene.restart({ heroId, from, tab: 'skill' });
          });
        });
        add(zone);
        add(this.add.rectangle(px + 16, yy + 1, pw - 32, 1, COLORS.gold, 0.35).setOrigin(0, 0.5));
        yy += 5;
      });
      const bondOpen = bondSceneUnlocked(heroId);
      const nBtn = bondOpen ? 3 : 2;
      const bw2 = (pw - 32) / nBtn;
      const by2 = Math.min(yy + 22, py + ph - 22);
      // Polish: bila 3 tombol, lebar TIDAK sama — "♡ ADEGAN BOND" (~134px
      // di 12.5px) meluber melewati tombol 103px + tepi panel. Pembagian
      // 28/22/50 memberi tombol ketiga 157px (portrait) dan font 10.5px.
      // 2 tombol tetap sama lebar seperti sebelumnya.
      const bw3 = bondOpen ? { w: [ (pw - 44) * 0.28, (pw - 44) * 0.22, (pw - 44) * 0.50 ], fs: 10.5 } : null;
      const bx3 = (k) => px + 16 + (k === 0 ? bw3.w[0]/2 : bw3.w[0] + 6 + (k === 1 ? bw3.w[1]/2 : bw3.w[1] + 6 + bw3.w[2]/2));
      add(uiButton(this, bondOpen ? bx3(0) : px + 16 + bw2/2, by2, bondOpen ? bw3.w[0] : bw2 - 6, 44, T('backstory'), () => {
        this.showTextModal(loreText(heroId) || heroBackstory(hero) || '—', T('backstory'));
      }, { fontSize: bondOpen ? bw3.fs : 12.5 }));
      add(uiButton(this, bondOpen ? bx3(1) : px + 16 + bw2 + bw2/2 + 6, by2, bondOpen ? bw3.w[1] : bw2 - 6, 44, T('bond'), () => {
        const lines = (hero.bond_dialogue || []).map(d =>
          (d.who === 'narr' ? '— ' : d.who.toUpperCase() + ': ') + (HC.lang === 'id' ? d.id : d.en)).join('\n\n');
        this.showTextModal((heroBondTitle(hero) + '\n' + heroBondReward(hero) + '\n\n' + lines) || '—', T('bond'));
      }, { fontSize: bondOpen ? bw3.fs : 12.5 }));
      if (bondOpen){
        add(uiButton(this, bx3(2), by2, bw3.w[2], 44, '♡ ' + T('bondScene'), () => {
          this.scene.start('Bond', { heroId, from: 'HeroDetail', fromData: { heroId, from, tab: 'skill' } });
        }, { fontSize: bw3.fs }));
      }
    } else {
      // gear tab
      const slotNames = { weapon: 'WEAPON', armor: 'ARMOR', helm: 'HELM', acc: 'ACC' };
      const slotW = (pw - 32 - 18) / 4;
      ['weapon', 'armor', 'helm', 'acc'].forEach((slot, i) => {
        const sx = px + 16 + i * (slotW + 6);
        const eq = HC.save.equipped[heroId] || {};
        const inst = eq[slot] ? HC.save.gearInv.find(g => g.uid === eq[slot]) : null;
        const def = inst ? gearDef(inst.id) : null;
        const label = def ? gearName(def) + ' +' + inst.lvl : T('empty');
        add(uiButton(this, sx + slotW/2, y0 + 22, slotW, 44,
          slotNames[slot] + '\n' + label, () => {
            this.scene.start('Equipment', { heroId, from: 'HeroDetail', fromData: { heroId, from, tab: 'gear' } });
          }, { fontSize: 10.5 }));
      });
      let yy = y0 + 56;
      const relicId = HC.save.relicEquipped[heroId];
      add(uiText(this, px + 16, yy, T('relic') + ': ' + (relicId ? relicName(relicDef(relicId)) + ' +' + relicLevel(relicId) : T('none')),
        13, relicId ? COLORS.goldLight : COLORS.textDim, { fontStyle: 'bold' })); yy += 26;
      if (owned){
        const inParty = HC.save.party.includes(heroId);
        const onExp = !inParty && expeditionHeroBusy(heroId);
        add(uiButton(this, px + pw/2, Math.min(yy + 22, py + ph - 58), Math.min(pw - 32, 280), 44,
          onExp ? '🧭 ' + T('expeditionBusy') : inParty ? T('removeParty') : T('addParty'), () => {
            if (onExp){ uiToast(this, T('expeditionBusyParty')); return; }
            if (inParty){
              if (HC.save.party.length <= 1){ uiToast(this, T('partyMin')); return; }
              HC.save.party = HC.save.party.filter(x => x !== heroId);
            } else {
              if (HC.save.party.length >= PARTY_MAX){ uiToast(this, T('partyFull')); return; }
              HC.save.party.push(heroId);
            }
            persist(); this.scene.restart({ heroId, from, tab: 'gear' });
          }, { fontSize: 13 }));
      }
    }
  }
  showTextModal(text, title){
    const W = SW(this), H = SH(this);
    const c = this.add.container(0, 0).setDepth(900);
    const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0, 0).setInteractive();
    const w = Math.min(W - 40, 560), h = Math.min(H - 120, 480);
    const px = (W - w)/2, py = (H - h)/2;
    const panel = uiPanel(this, px, py, w, h);
    uiText(this, W/2, py + 18, title, 20, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    const body = this.add.text(px + 20, py + 52, text, { fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '15px', color: COLORS.text, wordWrap: { width: w - 40 }, lineSpacing: 6 });
    const closeB = uiButton(this, W/2, py + h - 32, 140, 44, T('close'), () => c.destroy());
    c.add([dim, panel, body, closeB]);
    dim.on('pointerdown', () => c.destroy());
  }
}

/* ============================ RosterScene =============================== */
class RosterScene extends Phaser.Scene {
  constructor(){ super('Roster'); }
  create(data){
    HC.scene = this;
    ensureSave();
    const W = SW(this), H = SH(this);
    const land = LAND(this);
    uiSceneBg(this);
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-hub');
    const filter = (data && data.filter) || 'all';
    const page = (data && data.page) || 0;
    const reorder = !!(data && data.reorder);
    const selectedId = (data && data.selected) || HC.save.party.find(id => HC.save.owned[id]) || 'elara';
    // Polish: mode susun di landscape (907×510) — strip party 4 baris +
    // filter + grid tidak muat (grid terjepit ch~13px, chip menutupi nama).
    // Di arrange+landscape: strip dipadatkan (rowH 40), filter
    // disembunyikan, grid 1 baris — semua muat dan terbaca.
    const arrangeLand = reorder && land;
    const ownedCount = Object.keys(HC.save.owned).length;
    // Judul dua baris (9 Des 2026): "Party · 4/110 · CP 5.693" satu baris
    // menabrak tombol ‹ Kembali di 390 — total CP pindah ke baris sendiri.
    uiText(this, land ? gridTitleX(W) : W/2, land ? 60 : 62, T('party') + ' · ' + (HC.lang==='id'?'Dimiliki ':'Owned ') + ownedCount + '/200', 16, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    uiText(this, land ? gridTitleX(W) : W/2, land ? 82 : 86, T('partyCp') + ': ' + fmt(partyCP()), 13, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    { // v5.4 progress koleksi premium
      const pbW = Math.min(W - 120, 300), pbX = W/2 - pbW/2;
      const pb = this.add.graphics();
      pb.fillStyle(0x121826, 0.9); pb.fillRoundedRect(pbX, 96, pbW, 7, 3);
      pb.fillStyle(0xd4af37, 1); pb.fillRoundedRect(pbX, 96, Math.max(7, pbW * ownedCount / 200), 7, 3);
      pb.lineStyle(1, 0x5a6a8a, 0.5); pb.strokeRoundedRect(pbX, 96, pbW, 7, 3);
    }
    // Pair Affinity (10 Des 2026): pasangan aktif party ini, satu baris di
    // bawah CP (maks 2 pasangan aktif untuk party 4 hero, jadi satu baris
    // 12px cukup di 390). Di mode susun, baris ini disembunyikan — penanda
    // ♥ pindah ke tiap baris party + sel grid (lihat di bawah).
    const affActive = (reorder || land) ? [] : affinityActivePairs();
    if (affActive.length){
      // Satu baris, tanpa "AKTIF:" dan tanpa kurung — bentuk panjang
      // ("♥ AFFINITY AKTIF: KAEL+LYRA (ATK +5%) · MIRA+RYN (HP +5%)")
      // membungkus 2 baris di 390 dan baris ke-2 menabrak tombol Susun.
      // Ikatan (v3.6 C): rank pasangan ikut tampil (LvN).
      const affTxt = '♥ ' + affActive.map(x =>
        heroDef(x.a).name + '+' + heroDef(x.b).name + ' Lv' + bondRank(x.pair.id) + ' ' + affinityBonusText(x.pair)).join(' · ');
      uiText(this, W/2, 114, affTxt, 12, COLORS.goldLight,
        { origin: 0.5, fontStyle: 'bold', wordWrap: { width: W - 32 }, align: 'center' });
    }
    // mode susun party: drag baris party / tombol ▲▼ (fallback HP)
    const btnY = land ? 104 : (affActive.length ? 146 : 124);
    uiButton(this, W/2 - 82, btnY, 156, 36, reorder ? T('arrangeDone') : T('arrange'), () => {
      this.scene.restart({ filter, page, reorder: !reorder });
    }, { fontSize: 13, fill: reorder ? 0x2a3560 : 0x1f2a52 });
    uiButton(this, W/2 + 82, btnY, 156, 36, '⚔ ' + T('formation'), () => {
      this.scene.start('Formation');
    }, { fontSize: 13, fill: 0x2a3560 });
    let cy = land ? 134 : (affActive.length ? 174 : 152);
    if (reorder){
      // Polish: hint di y=136 (dulu 140) — teks 12px berakhir di y+12=148,
      // strip mulai 150; di y=140 teks menyentuh tepi atas baris pertama.
      uiText(this, 16, 136, T('dragHint'), 12, COLORS.textDim);
      const rowH = arrangeLand ? 40 : 52, stripTop = 150;
      const stripW = W - 32 - 96;
      HC.save.party.forEach((pid, i) => {
        const h = heroDef(pid); if (!h) return;
        const ry = stripTop + i * rowH;
        const row = this.add.container(16, ry);
        const bg = this.add.graphics();
        bg.fillStyle(0x1f2a52, 0.95); bg.fillRoundedRect(0, 0, stripW, rowH - 6, 10);
        const img = this.add.image(30, (rowH - 6)/2, portraitKey(pid));
        img.setScale(arrangeLand ? Math.min(30 / img.width, 34 / img.height) : Math.min(40 / img.width, 44 / img.height));
        const nm = this.add.text(58, (rowH - 6)/2 - (arrangeLand ? 9 : 8), (i + 1) + '. ' + h.name + (affinityActiveFor(pid) ? ' ♥' : ''),
          { fontFamily: 'Cinzel, Georgia, serif', fontSize: '15px', fontStyle: 'bold', color: COLORS.text });
        const lv = this.add.text(58, (rowH - 6)/2 + (arrangeLand ? 5 : 12), 'Lv' + (HC.save.owned[pid] ? HC.save.owned[pid].lvl : 1) + ' · ' + h.rarity,
          { fontFamily: 'Cinzel, Georgia, serif', fontSize: '11px', color: rarityColor(h.rarity) });
        // CP hero di baris party (9 Des 2026).
        const cpT = this.add.text(stripW - 34, (rowH - 6)/2, 'CP ' + fmt(heroCP(pid)),
          { fontFamily: 'Cinzel, Georgia, serif', fontSize: '12px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(1, 0.5);
        const grip = this.add.text(stripW - 22, (rowH - 6)/2, '≡', { fontSize: '22px', color: COLORS.textDim }).setOrigin(0.5, 0.5);
        row.add([bg, img, nm, lv, cpT, grip]);
        row.setSize(stripW, rowH - 6);
        row.setInteractive(new Phaser.Geom.Rectangle(0, 0, stripW, rowH - 6), Phaser.Geom.Rectangle.Contains);
        row.setData('partyIdx', i);
        row.setData('homeY', ry);
        this.input.setDraggable(row);
        // ▲▼ — fallback wajib (drag di HP kadang sulit)
        const upB = uiButton(this, W - 76, ry + (rowH - 6)/2, 40, arrangeLand ? 34 : 44, '▲', () => {
          if (i <= 0) return;
          const p = HC.save.party; const t = p[i - 1]; p[i - 1] = p[i]; p[i] = t;
          persist(); this.scene.restart({ filter, page, reorder: true });
        }, { fontSize: 15, disabled: i <= 0 });
        const dnB = uiButton(this, W - 30, ry + (rowH - 6)/2, 40, arrangeLand ? 34 : 44, '▼', () => {
          if (i >= HC.save.party.length - 1) return;
          const p = HC.save.party; const t = p[i + 1]; p[i + 1] = p[i]; p[i] = t;
          persist(); this.scene.restart({ filter, page, reorder: true });
        }, { fontSize: 15, disabled: i >= HC.save.party.length - 1 });
        row.upB = upB; row.dnB = dnB;
      });
      // drag: geser baris, lepas → hitung slot target dari posisi Y
      this.input.on('drag', (pointer, gameObject, dragX, dragY) => {
        if (gameObject.getData('partyIdx') == null) return;
        gameObject.y = Phaser.Math.Clamp(dragY, stripTop - 10, stripTop + (HC.save.party.length - 1) * rowH + 10);
      });
      this.input.on('dragend', (pointer, gameObject) => {
        if (gameObject.getData('partyIdx') == null) return;
        const from = gameObject.getData('partyIdx');
        let to = Math.round((gameObject.y - stripTop) / rowH);
        to = Phaser.Math.Clamp(to, 0, HC.save.party.length - 1);
        if (to !== from){
          const p = HC.save.party;
          const moved = p.splice(from, 1)[0];
          p.splice(to, 0, moved);
          persist();
        }
        this.scene.restart({ filter, page, reorder: true });
      });
      cy = stripTop + HC.save.party.length * rowH + 8;
    }
    // filter kelas
    const classes = ['all', ...new Set(HC.heroes.map(h => h.class))];
    // filter kelas — chip 76px (dulu 92): 4/baris di portrait (3 baris
    // bukan 4) dan 1 baris di landscape, supaya gridTop naik dan sel grid
    // mendapat tinggi yang cukup untuk potret + 3 baris teks (cacat a).
    // Di mode susun landscape filter disembunyikan (tidak muat bersama
    // strip + grid; filter tetap ada di mode susun portrait + mode biasa).
    const chipW = land ? 62 : 76, chipH = land ? 28 : 34;
    let cx = 16;
    if (!arrangeLand) classes.forEach((cl) => {
      if (cx + chipW > (reorder ? W - 8 : (land ? W * 0.56 : W * 0.50))){ cx = 16; cy += land ? 34 : 42; }
      const active = filter === cl;
      uiButton(this, cx + chipW/2, cy + chipH/2, chipW, chipH, cl === 'all' ? T('all') : cl,
        () => this.scene.restart({ filter: cl, page: 0, reorder, selected: selectedId }),
        { fontSize: 11.5, fill: active ? 0x2a3560 : 0x1f2a52, borderColor: active ? COLORS.goldLight : COLORS.gold });
      cx += chipW + 8;
    });
    const gridTop = cy + (arrangeLand ? 16 : (land ? 72 : 48));
    // grid — baris: landscape 2 (dulu 3), portrait 3 (dulu 4), susun 2.
    // Sel yang lebih tinggi + potret adaptif (lihat di bawah) supaya nama /
    // rarity / CP tidak lagi tertutup potret (cacat a, dua orientasi).
    // v5.5 owned-first: party -> owned lain -> terkunci (filter tetap jalan)
    const list = rosterSortedHeroes(HC.heroes.filter(h => filter === 'all' || h.class === filter
      || (filter.startsWith('fam:') && familyOf(h.id) === filter.slice(4))
      || (filter.startsWith('align:') && alignmentOf(h.id) === filter.slice(6))));
    // v7.2 menu hero ala referensi: grid kartu KIRI, figur besar KANAN
    const gridW = reorder ? W : (land ? W * 0.56 : W * 0.50);
    const cols = reorder ? (land ? 7 : 4) : (land ? 4 : 2);
    const p = 0;
    const cw = (gridW - 32) / cols;
    const ch = land ? 128 : 168;
    // v7.8 scroll vertikal (Zulfan: tanpa slide/pagination)
    const scrollH = H - gridTop - 60; // viewport berhenti di atas strip filter bawah
    const rosterScroll = makeVScroll(this, 8, gridTop, gridW - 8, scrollH,
      Math.ceil(list.length / cols) * ch + 8, 'roster-scroll');
    this._rosterScroll = rosterScroll;
    list.forEach((h, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const x = 8 + cw * col + cw/2, y = ch * row + ch/2; const gapX = 12, gapY = 12;
      const owned = HC.save.owned[h.id];
      const cell = this.add.container(x, y);
      const panel = this.add.graphics();
      // Potret adaptif: tinggi = ch - 56 (sisakan 56px untuk 3 baris teks),
      // maks 96px, min 30px; dipusatkan di ruang di atas baris nama.
      // Dulu potret tetap ~78px di tengah sel → menutupi nama/rarity/CP
      // bila ch kecil (landscape ch~63, portrait ch~100, susun ch~81).
      const imgH = Math.max(30, Math.min(96, ch - 56));
      const imgY = -ch/2 + 6 + imgH/2;
      if (owned){
        panel.fillStyle(h.id === selectedId ? 0x3a2a12 : 0x27304a, 0.92); panel.fillRoundedRect(-cw/2 + gapX/2, -ch/2 + gapY/2, cw - gapX, ch - gapY, 10);
        if (h.id === selectedId){ panel.lineStyle(2.5, 0xffd76a, 1); panel.strokeRoundedRect(-cw/2 + gapX/2, -ch/2 + gapY/2, cw - gapX, ch - gapY, 10); }
        const img = addCardImage(this, 0, imgY, h.id, cw - 12, imgH + 14);
        applySkinTint(img, h.id);
        const nm = this.add.text(0, ch/2 - 38, h.name, { fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '13px', fontStyle: 'bold', color: COLORS.text, wordWrap: { width: cw - 14 }, align: 'center' }).setOrigin(0.5, 0.5);
        const rl = this.add.text(0, ch/2 - 22, h.rarity + ' · Lv' + owned.lvl, { fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '11px', color: rarityColor(h.rarity) }).setOrigin(0.5, 0.5);
        // CP hero di sel grid roster (9 Des 2026).
        const cpT = this.add.text(0, ch/2 - 9, 'CP ' + fmt(heroCP(h.id)), { fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '10px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0.5);
        cell.add([panel, img, nm, rl, cpT]);
        cell.add(addStarRow(this, cw/2 - 12, -ch/2 + 17, h.id, 13));
        if (equippedSkin(h.id))
          cell.add(this.add.text(cw/2 - 14, ch/2 - 47, '✦', {fontFamily:FONT_BODY,fontSize:'12px',fontStyle:'bold',color:'#ffd76a'}).setOrigin(0.5,0.5));
        { // v5.5 penanda PARTY slot / OWNED di kiri atas sel
          const slotIdx = formationSlots().indexOf(h.id);
          const pillTxt = slotIdx >= 0 ? 'PARTY ' + (slotIdx + 1) : 'OWNED';
          const pillW = slotIdx >= 0 ? 52 : 46;
          const pill = this.add.graphics();
          pill.fillStyle(slotIdx >= 0 ? 0xd4af37 : 0x4a2a7a, 0.95);
          pill.fillRoundedRect(-cw/2 + 8, -ch/2 + 8, pillW, 17, 8);
          const pillT = this.add.text(-cw/2 + 8 + pillW/2, -ch/2 + 16.5, pillTxt,
            { fontFamily: FONT_BODY, fontSize: '9.5px', fontStyle: 'bold',
              color: slotIdx >= 0 ? '#241640' : '#eaffea' }).setOrigin(0.5, 0.5);
          cell.add([pill, pillT]);
          const fragN = heroFragmentCount(h.id);
          if (fragN > 0){
            const fragT = this.add.text(-cw/2 + 10, -ch/2 + 34, '◆ ' + fragN,
              { fontFamily: FONT_BODY, fontSize: '10px', fontStyle: 'bold', color: COLORS.goldLight })
              .setOrigin(0, 0.5).setShadow(0, 1, '#000', 3, true, true);
            cell.add(fragT);
          }
        }
        if (expeditionHeroBusy(h.id)){
          const expB = this.add.text(cw/2 - 14, -ch/2 + 16, '🧭', { fontSize: '15px', color: COLORS.goldLight }).setOrigin(0.5, 0.5);
          cell.add(expB);
        }
        if (HC.save.party.includes(h.id)){
          const badge = this.add.text(cw/2 - 14, -ch/2 + 16, '★', { fontSize: '18px', color: COLORS.goldLight }).setOrigin(0.5, 0.5);
          cell.add(badge);
          // Pair Affinity: ♥ emas di bawah ★ bila pasangan hero ini aktif.
          if (affinityActiveFor(h.id)){
            const affB = this.add.text(cw/2 - 14, -ch/2 + 38, '♥', { fontSize: '16px', color: COLORS.goldLight }).setOrigin(0.5, 0.5);
            cell.add(affB);
          }
        }
        cell.setSize(cw - 8, ch - 8);
        cell.setInteractive(new Phaser.Geom.Rectangle(0, 0, cw - 8, ch - 8),
          Phaser.Geom.Rectangle.Contains);
        cell.input.cursor = 'pointer';
        cell.setName('roster-cell-' + h.id);
        rosterScroll.c.add(cell);
        cell.on('pointerup', () => { if (this._vscrollMoved > 14) return; AudioMan.sfx(this, 'sfx-click');
          if (reorder) this.scene.start('HeroDetail', { heroId: h.id, from: 'Roster' });
          else this.scene.restart({ filter, page: p, reorder, selected: h.id }); });
      } else {
        // v5.4 slot terkunci hidup: cardbg redup + siluet figur gelap +
        // bintang rarity + elemen/class, bukan kotak ??? kosong.
        panel.fillStyle(0x10162e, 0.92); panel.fillRoundedRect(-cw/2 + gapX/2, -ch/2 + gapY/2, cw - gapX, ch - gapY, 10);
        const parts = [panel];
        const cardL = addCardImage(this, 0, imgY, h.id, cw - 12, imgH + 14);
        cardL.setAlpha(0.94).setTint(0xaebadd);
        parts.push(cardL);
        const stL = this.add.text(0, ch/2 - 47, '⌂ '+familyOf(h.id),
          { fontFamily: FONT_BODY, fontSize: '9px', color: rarityColor(h.rarity) }).setOrigin(0.5, 0.5);
        const q = this.add.text(0, ch/2 - 34, '???', { fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '13px', fontStyle: 'bold', color: '#c9b48a' }).setOrigin(0.5, 0.5);
        const rl = this.add.text(0, ch/2 - 20, h.rarity + ' · ' + h.class, { fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '10px', color: rarityColor(h.rarity) }).setOrigin(0.5, 0.5);
        const el = this.add.text(0, ch/2 - 8, '◆ ' + h.element.toUpperCase(),
          { fontFamily: FONT_BODY, fontSize: '9px', fontStyle: 'bold', color: elemColor(h.element) }).setOrigin(0.5, 0.5);
        if (h.id === selectedId){ panel.lineStyle(2.5, 0xffd76a, 1); panel.strokeRoundedRect(-cw/2 + gapX/2, -ch/2 + gapY/2, cw - gapX, ch - gapY, 10); }
        parts.push(stL, q, rl, el);
        cell.add(parts);
        cell.setSize(cw - 8, ch - 8);
        cell.setInteractive(new Phaser.Geom.Rectangle(0, 0, cw - 8, ch - 8), Phaser.Geom.Rectangle.Contains);
        cell.input.cursor = 'pointer';
        cell.setName('roster-cell-' + h.id);
        rosterScroll.c.add(cell);
        cell.on('pointerup', () => { if (this._vscrollMoved > 14) return; AudioMan.sfx(this, 'sfx-click');
          this.scene.restart({ filter, page: p, reorder, selected: h.id }); });
      }
    });

    // ===== v7.2 figur hero terpilih BESAR di kanan =====
    if (!reorder){
      const hd = heroDef(selectedId) || {};
      const own = HC.save.owned[selectedId];
      const rx = gridW + (W - gridW) / 2;
      const rTop = land ? 92 : 176;
      const figH = land ? H * 0.60 : H * 0.46;
      const figFeet = land ? H * 0.97 : H * 0.78;
      const sh = this.add.graphics().setDepth(5);
      sh.fillStyle(0x000000, 0.42); sh.fillEllipse(rx, figFeet - 4, figH * 0.6, figH * 0.07);
      let fig = null;
      const rigCache = this.cache && this.cache.custom && this.cache.custom.rigby2d;
      const bikiniSel = own && equippedSkin(selectedId) === 'bikini-' + selectedId && BIKINI_ART.includes(selectedId);
      const useBikiniImg = bikiniSel && !land;
      if (own && !useBikiniImg && this.add.rigby && rigCache && rigCache.exists((bikiniSel ? 'rigby-bikini-' : 'rigby-lobby-') + selectedId)){
        try {
          fig = this.add.rigby(rx, figFeet, (bikiniSel ? 'rigby-bikini-' : 'rigby-lobby-') + selectedId, 'idle');
          fig.setScale(figH / fig.localBounds.height);
          fig.setDepth(6);
        } catch (e) { fig = null; }
      }
      if (!fig && bikiniSel && this.textures.exists('skin-bikini-' + selectedId)){
        fig = this.add.image(rx, figFeet, 'skin-bikini-' + selectedId).setOrigin(0.5, 1).setDepth(6);
        fig.setScale(figH / fig.height);
      } else if (!fig && !MAIN_HEROES.includes(selectedId) && this.textures.exists(portraitKey(selectedId))){
        // v7.8 figur langsung blend (cutout transparan), tanpa kotak kartu
        fig = this.add.image(rx, figFeet, portraitKey(selectedId)).setOrigin(0.5, 1).setDepth(6);
        fig.setScale(Math.min((figH * 1.12) / fig.height, ((W - gridW) * 1.05) / fig.width));
        if (!own) fig.setTint(0xaebadd);
      } else if (!fig && this.textures.exists(cardKey(selectedId))){
        fig = this.add.image(rx, figFeet, cardKey(selectedId)).setOrigin(0.5, 1).setDepth(6);
        fig.setScale(figH / fig.height);
        fig.setCrop(fig.width * 0.06, fig.height * 0.04, fig.width * 0.88, fig.height * 0.92);
        if (!own) fig.setTint(0xaebadd);
      }
      if (fig) fig.setName('roster-hero-fig-' + selectedId);
      // nama besar + level besar + CP (ala referensi)
      const nm = this.add.text(rx, rTop, (hd.name || selectedId).toUpperCase(),
        { fontFamily: FONT_DISPLAY, fontSize: land ? '30px' : '22px', fontStyle: 'bold', color: '#fff3d6',
          align: 'center', wordWrap: { width: W - gridW - 16 } })
        .setOrigin(0.5, 0).setDepth(10).setShadow(0, 2, '#000', 6, true, true);
      nm.setName('roster-hero-name');
      this.add.text(rx, rTop + (land ? 38 : 30),
        (hd.rarity || '') + ' · ' + (hd.class || '') + ' · ' + (hd.element || ''),
        { fontFamily: FONT_BODY, fontSize: '13px', fontStyle: 'bold', color: rarityColor(hd.rarity) })
        .setOrigin(0.5, 0).setDepth(10).setShadow(0, 1, '#000', 4, true, true);
      this.add.text(land ? W - 16 : rx, land ? rTop : rTop + 58, 'Lv ' + (own ? own.lvl : 1),
        { fontFamily: FONT_DISPLAY, fontSize: land ? '26px' : '20px', fontStyle: 'bold', color: COLORS.goldLight })
        .setOrigin(1, 0).setDepth(10).setShadow(0, 2, '#000', 6, true, true);
      this.add.text(gridW + 18, H - 34, 'CP ' + fmt(own ? heroCP(selectedId) : 0),
        { fontFamily: FONT_DISPLAY, fontSize: land ? '22px' : '18px', fontStyle: 'bold', color: '#fff3d6' })
        .setOrigin(0, 0.5).setDepth(10).setShadow(0, 2, '#000', 6, true, true)
        .setName('roster-hero-cp');
      const detB = uiButton(this, W - 118, H - 34, Math.min(W - gridW - 150, 200), 44,
        HC.lang === 'id' ? 'Detail / Upgrade' : 'Detail / Upgrade',
        () => this.scene.start('HeroDetail', { heroId: selectedId, from: 'Roster' }),
        { fontSize: 14, fill: 0x2a3560 });
      detB.setDepth(10); detB.setName('roster-detail-btn');
    }
    { // filter keluarga/alignment (siklus) di atas pagination
      const fams=[...new Set(HC.heroes.map(h=>familyOf(h.id)))].sort();
      const aligns=[...new Set(HC.heroes.map(h=>alignmentOf(h.id)))].sort();
      const cyc=(prefix,vals)=>{ const cur=filter.startsWith(prefix)?filter.slice(prefix.length):null;
        const i=cur?vals.indexOf(cur):-1; return i+1<vals.length?prefix+vals[i+1]:'all'; };
      // v7.8 predeploy: strip bawah opak khusus tombol filter supaya
      // baris kartu scroll tidak pernah tertutup tombol (nama terbaca
      // penuh di viewport, sisanya digeser scroll).
      const stripG = this.add.graphics().setDepth(8).setName('roster-filter-strip');
      stripG.fillStyle(0x0b1026, 0.97);
      stripG.fillRect(0, H - 56, reorder ? W : gridW, 56);
      stripG.lineStyle(1, COLORS.gold, 0.35);
      stripG.lineBetween(0, H - 56, reorder ? W : gridW, H - 56);
      uiButton(this, (reorder ? W/2 : gridW/2)-92, H-28, 176, 34,
        '⌂ '+(filter.startsWith('fam:')?filter.slice(4):(HC.lang==='id'?'Keluarga':'Family')),
        ()=>this.scene.restart({filter:cyc('fam:',fams),page:0,reorder,selected:selectedId}),{fontSize:11.5}).setDepth(10);
      uiButton(this, (reorder ? W/2 : gridW/2)+92, H-28, 176, 34,
        '⚖ '+(filter.startsWith('align:')?filter.slice(6):'Alignment'),
        ()=>this.scene.restart({filter:cyc('align:',aligns),page:0,reorder,selected:selectedId}),{fontSize:11.5}).setDepth(10);
    }
    // v7.8 pagination dihapus — daftar scroll vertikal
  }
}


/* ============================ FormationScene ============================ */
/* Formasi v3.9: grid 2x2 Depan/Belakang, ketuk-dua-hero atau seret untuk
   tukar posisi, preset Seimbang/Agresif/Bertahan, pratinjau formasi musuh.
   Tersimpan di save.formation, dipakai BattleScene + battle3d. */
class FormationScene extends Phaser.Scene {
  constructor(){ super('Formation'); }
  create(data){
    HC.scene = this;
    ensureSave();
    const W = SW(this), H = SH(this), land = LAND(this);
    uiSceneBg(this);
    uiTopBar(this, { back: 'Roster' });
    AudioMan.ensureMusic(this, 'music-hub');
    const slots = formationSlots();
    const selected = (data && data.selected != null) ? data.selected : null;
    uiText(this, W/2, land ? 66 : 74, '⚔ ' + T('formation').toUpperCase(), land ? 24 : 28,
      COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    uiText(this, W/2, land ? 90 : 104, T('formationHint') + (()=>{ const syn=familySynergy();
      return syn.pct ? '  ·  ⌂ '+syn.family+' x'+syn.n+' ATK/HP +'+Math.round(syn.pct*100)+'%' : ''; })(), 12.5, COLORS.textDim,
      { origin: 0.5, wordWrap: { width: W - 40 }, align: 'center' });
    // geometri grid: Belakang kiri, Depan tengah (dekat musuh kanan)
    const cardW = land ? 132 : 106, cardH = land ? 138 : 166;
    const colX = land ? { back: 250, front: 440 }
                      : { back: 88, front: 208, enemy: 324 };
    const rowY = land ? [212, 362] : [252, 440];
    const slotPos = [
      { x: colX.front, y: rowY[0] }, { x: colX.front, y: rowY[1] },
      { x: colX.back, y: rowY[0] }, { x: colX.back, y: rowY[1] },
    ];
    // panel arena + garis tengah hadap-hadapan
    const ax = land ? 120 : 14, aw = land ? 560 : W - 28;
    const ay = land ? 112 : 128, ah = land ? 322 : 408;
    const arena = this.add.graphics();
    arena.fillGradientStyle(0x182040, 0x182040, 0x120826, 0x120826, 0.92);
    arena.fillRoundedRect(ax, ay, aw, ah, 18);
    arena.lineStyle(1, 0xc9a86a, 0.5);
    arena.lineBetween(land ? 345 : 272, ay + 14, land ? 345 : 272, ay + ah - 14);
    uiText(this, colX.back, ay + 16, T('backRow'), 13, COLORS.textDim, { origin: 0.5, fontStyle: 'bold' });
    uiText(this, colX.front, ay + 16, T('frontRow') + ' 🛡', 13, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    // v7.8 panel ENEMY dihilangkan (Zulfan 00:57) — fokus formasi kita
    // kartu hero per slot
    const swap = (a, b) => {
      if (a === b) { this.scene.restart({}); return; }
      const f = formationSlots();
      const t = f[a]; f[a] = f[b]; f[b] = t;
      HC.save.formation = f; persist();
      AudioMan.sfx(this, 'sfx-skill');
      this.scene.restart({ flash: b });
    };
    slots.forEach((hid, i) => {
      const p = slotPos[i];
      const c = this.add.container(p.x, p.y);
      const g = this.add.graphics();
      const isSel = selected === i;
      const isFlash = data && data.flash === i;
      g.fillGradientStyle(isSel ? 0x2a3560 : 0x1f2a52, isSel ? 0x2a3560 : 0x1f2a52, 0x10162e, 0x10162e, 0.97);
      g.fillRoundedRect(-cardW/2, -cardH/2, cardW, cardH, 14);
      const h = hid ? heroDef(hid) : null;
      c.add(g);
      const dia=this.add.graphics(); const dw2=cardW*0.72, dy2=cardH/2-34;
      dia.fillStyle(0x0d1330,0.55); dia.fillPoints([{x:0,y:dy2-12},{x:dw2/2,y:dy2},{x:0,y:dy2+12},{x:-dw2/2,y:dy2}],true);
      dia.lineStyle(isSel?2.5:1, isSel?0xf0c75e:0xc9a86a, isSel?0.95:0.35);
      dia.strokePoints([{x:0,y:dy2-12},{x:dw2/2,y:dy2},{x:0,y:dy2+12},{x:-dw2/2,y:dy2}],true);
      c.add(dia);
      // lencana barisan
      const badge = this.add.graphics();
      badge.fillStyle(formationRow(i) === 'front' ? 0xd4af37 : 0x2a3560, 1);
      badge.fillRoundedRect(-34, -cardH/2 + 6, 68, 20, 10);
      c.add(badge);
      c.add(this.add.text(0, -cardH/2 + 16, formationRow(i) === 'front' ? '🛡 ' + T('frontRow') : '🏹 ' + T('backRow'),
        { fontFamily: FONT_BODY, fontSize: '11px', fontStyle: 'bold',
          color: formationRow(i) === 'front' ? '#241640' : '#f5e9c8' }).setOrigin(0.5, 0.5));
      if (h){
        const img = addCardImage(this, 0, -cardH/2 + 58, hid, cardW - 14, land?92:104);
        c.add(img);
        c.add(addStarRow(this, cardW/2 - 10, -cardH/2 + 16, hid, 12));
        c.add(this.add.text(0, cardH/2 - 52, h.name, { fontFamily: FONT_DISPLAY,
          fontSize: '15px', fontStyle: 'bold', color: COLORS.text }).setOrigin(0.5, 0.5));
        c.add(this.add.text(10, cardH/2 - 34, h.class + ' · Lv' + (HC.save.owned[hid] ? HC.save.owned[hid].lvl : 1),
          { fontFamily: FONT_BODY, fontSize: '11.5px', color: rarityColor(h.rarity) }).setOrigin(0.5, 0.5));
        const _ck = 'normal-' + (h.class||'Attacker').toLowerCase();
        if (this.textures.exists(_ck)){
          const _ci = this.add.image(-cardW/2 + 20, cardH/2 - 34, _ck);
          _ci.setScale(24/Math.max(_ci.width,_ci.height));
          c.add(_ci);
        }
        c.add(this.add.text(0, cardH/2 - 16, 'CP ' + fmt(heroCP(hid)),
          { fontFamily: FONT_BODY, fontSize: '11.5px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0.5));
      } else {
        c.add(this.add.text(0, 0, T('empty'), { fontFamily: FONT_DISPLAY, fontSize: '16px',
          color: '#7e8db8' }).setOrigin(0.5, 0.5));
      }
      c.setSize(cardW, cardH);
      c.setInteractive(new Phaser.Geom.Rectangle(0, 0, cardW, cardH), Phaser.Geom.Rectangle.Contains);
      c.input.cursor = 'pointer';
      c.setData('slot', i);
      this.input.setDraggable(c);
      let downAt = null;
      c.on('pointerdown', (ptr) => { downAt = { x: ptr.x, y: ptr.y }; c.setDepth(20); });
      c.on('pointerup', (ptr) => {
        c.setDepth(0);
        if (!downAt || Math.hypot(ptr.x - downAt.x, ptr.y - downAt.y) > 12) return;
        AudioMan.sfx(this, 'sfx-click');
        if (selected == null) this.scene.restart({ selected: i });
        else swap(selected, i);
      });
      if (isSel) this.tweens.add({ targets: c, scale: 1.05, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      if (isFlash) this.tweens.add({ targets: c, scale: { from: 1.12, to: 1 }, duration: 320, ease: 'Back.easeOut' });
    });
    this.input.on('drag', (ptr, obj, dragX, dragY) => {
      if (obj.getData('slot') == null) return;
      obj.x = dragX; obj.y = dragY;
    });
    this.input.on('dragend', (ptr, obj) => {
      const from = obj.getData('slot');
      if (from == null) return;
      let best = from, bestD = 1e9;
      slotPos.forEach((p, i) => {
        const d = Math.hypot(obj.x - p.x, obj.y - p.y);
        if (d < bestD){ bestD = d; best = i; }
      });
      if (best !== from && bestD < 130) swap(from, best);
      else this.scene.restart(selected != null ? { selected } : {});
    });
    // ===== v6.6 layar Ready ala Epic Seven =====
    {
      const team = (HC.prefs && HC.prefs.team) || 1;
      // tab Team 1 / Team 2 kiri atas di bawah judul
      [1,2].forEach((t,i)=>{
        const tx = land ? 54 : 70 + i*92, ty = land ? 168 + i*46 : 122;
        const tb = uiButton(this, tx, ty, land?92:78, 34, 'Team ' + t, () => {
          if (!HC.prefs) HC.prefs = {};
          if (t === 2 && !(HC.save.formation2 && HC.save.formation2.filter(Boolean).length)){
            HC.save.formation2 = [...formationSlots()]; persist();
            uiToast(this, HC.lang==='id'?'Team 2 disalin dari Team 1 — atur formasinya':'Team 2 copied from Team 1');
          }
          HC.prefs.team = t; savePrefs();
          if (t === 2 && HC.save.formation2){ HC.save.formation = [...HC.save.formation2]; }
          if (t === 1 && HC.save.formation1){ HC.save.formation = [...HC.save.formation1]; }
          HC.save.party = formationSlots().filter(Boolean); persist();
          this.scene.restart({});
        }, { fontSize: 13, fill: team===t ? 0x2f5a7c : 0x141b36 });
        tb.setDepth(12);
      });
      // simpan salinan tim aktif
      if (team === 1) HC.save.formation1 = [...formationSlots()];
      else HC.save.formation2 = [...formationSlots()];
      // Heal All + Manage Team kiri bawah arena
      const healB = uiButton(this, land?54:54, land?H-118:H-128, land?96:92, 40,
        '✚ ' + (HC.lang==='id'?'Heal All':'Heal All'), () => {
          let healed = 0;
          for (const id of formationSlots().filter(Boolean)){
            const o = HC.save.owned[id]; if (o && o.hp != null && o.hp < 99999){ healed++; }
          }
          if (HC.save.labRun && HC.save.labRun.hp) HC.save.labRun.hp = {};
          persist(); AudioMan.sfx(this,'sfx-heal');
          uiToast(this, HC.lang==='id'?'Party dipulihkan penuh':'Party fully healed');
        }, { fontSize: 13, fill: 0x4a2a7a });
      healB.setDepth(12);
      const manageB = uiButton(this, land?54:150, land?H-70:H-128, land?96:96, 40,
        '⟳ ' + (HC.lang==='id'?'Manage Team':'Manage Team'), () => this.scene.start('Roster'),
        { fontSize: 12.5 });
      manageB.setDepth(12);
      // Team CP besar + indikator kekuatan musuh
      const cp = partyCP();
      const stage = nextStageId ? stageDef(nextStageId()) : null;
      const enemyPow = stage ? (stage.enemies||[]).reduce((a,eid)=>{ const e=enemyDef(eid); return a + (e? e.hp/12 + e.atk*2 + e.def : 0); },0) : cp;
      const ratio = enemyPow ? cp/enemyPow : 1;
      const verdict = ratio >= 1.15 ? (HC.lang==='id'?'▲ Kuat':'▲ Strong')
        : ratio >= 0.85 ? (HC.lang==='id'?'◆ Setara':'◆ Even') : (HC.lang==='id'?'▼ Lemah':'▼ Weak');
      const vcol = ratio >= 1.15 ? '#9fe8a8' : ratio >= 0.85 ? '#f0d9a8' : '#ff9a8a';
      // v6.7 Team CP satu baris di bawah kartu, tidak bertumpuk teks info/bench
      const cpX = land ? 400 : 262, cpY = land ? H-24 : H-128;
      uiText(this, cpX, cpY, '⚔ Team CP  ' + fmt(cp), land?19:24, COLORS.goldLight, { origin:0.5, fontStyle:'bold' }).setDepth(12);
      const vt = uiText(this, land?560:W-42, land?H-24:H-160, verdict, 15, vcol, { origin:0.5, fontStyle:'bold' });
      vt.setDepth(12); vt.setShadow(0,2,'#000',5,true,true);
      // status roh formasi: roh terpasang party
      const spiritsOn = formationSlots().filter(Boolean).filter(id=>equippedSpirit(id)).length;
      const sg = this.add.graphics().setDepth(12);
      const sgx = land ? 400 : 120, sgy = land ? 104 : H-172;
      if (this.textures.exists('item2-spirit-essence')){
        const si=this.add.image(sgx-16,sgy+5,'item2-spirit-essence').setDepth(13); si.setScale(28/si.height);
      }
      uiSoftBar(sg, sgx, sgy, land?190:150, 11, spiritsOn/4, 0x9a8ac4, 0x5a4a8e);
      sg.setDepth(12);
      uiText(this, sgx+(land?95:75), sgy+5.5,
        (HC.lang==='id'?'Roh party ':'Party spirits ') + spiritsOn + '/4',
        10, '#e8e0ff', { origin:0.5, fontStyle:'bold' }).setDepth(13);
    }
    // v7.8 klik hero formasi -> daftar pengganti scroll di kanan
    {
      const px2 = land ? 700 : 16, pw2 = land ? W - px2 - 14 : W - 32;
      const py2 = land ? 118 : ay + ah + 20, ph2 = land ? H - py2 - 64 : 150;
      const pg = this.add.graphics().setDepth(11);
      pg.fillStyle(0x121a38, 0.88); pg.fillRoundedRect(px2, py2, pw2, ph2, 16);
      pg.lineStyle(1.2, 0xc9a24d, 0.55); pg.strokeRoundedRect(px2, py2, pw2, ph2, 16);
      uiText(this, px2 + pw2/2, py2 + 20,
        selected == null ? (HC.lang==='id'?'Ketuk hero formasi':'Tap a formation hero')
          : (HC.lang==='id'?'Ganti hero slot ':'Replace slot ') + (selected + 1),
        14, COLORS.goldLight, { origin:0.5, fontStyle:'bold' }).setDepth(12);
      if (selected != null){
        const ownedList = rosterSortedHeroes(HC.heroes.filter(h => HC.save.owned[h.id]));
        const rowH2 = 58;
        const fscroll = makeVScroll(this, px2 + 6, py2 + 38, pw2 - 12, ph2 - 46,
          ownedList.length * rowH2 + 6, 'formation-replace-scroll');
        fscroll.c.setDepth(12);
        this._formationScroll = fscroll;
        ownedList.forEach((h, i) => {
          const y = i * rowH2 + rowH2/2;
          const row = this.add.container((pw2 - 12) / 2, y);
          const rg = this.add.graphics();
          const inSlot = slots.indexOf(h.id);
          rg.fillStyle(inSlot === selected ? 0x3a2a12 : 0x17121f, 0.95);
          rg.fillRoundedRect(-(pw2 - 24)/2, -rowH2/2 + 3, pw2 - 24, rowH2 - 6, 10);
          if (inSlot === selected){ rg.lineStyle(2, 0xffd76a, 1); rg.strokeRoundedRect(-(pw2 - 24)/2, -rowH2/2 + 3, pw2 - 24, rowH2 - 6, 10); }
          row.add(rg);
          if (this.textures.exists(portraitKey(h.id))){
            const im = this.add.image(-(pw2 - 24)/2 + 30, 0, portraitKey(h.id));
            im.setScale(Math.min(44 / im.width, 48 / im.height)); row.add(im);
          }
          row.add(this.add.text(-(pw2 - 24)/2 + 58, -11, h.name, { fontFamily: FONT_BODY, fontSize:'13.5px',
            fontStyle:'bold', color: COLORS.text }));
          row.add(this.add.text(-(pw2 - 24)/2 + 58, 8, h.rarity + ' · Lv' + (HC.save.owned[h.id].lvl || 1)
            + ' · CP ' + fmt(heroCP(h.id)) + (inSlot >= 0 ? ' · Slot ' + (inSlot + 1) : ''),
            { fontFamily: FONT_BODY, fontSize:'11px', color: rarityColor(h.rarity) }));
          row.setSize(pw2 - 24, rowH2 - 6);
          row.setInteractive(new Phaser.Geom.Rectangle(-(pw2 - 24)/2, -rowH2/2 + 3, pw2 - 24, rowH2 - 6),
            Phaser.Geom.Rectangle.Contains);
          row.input.cursor = 'pointer';
          row.setName('formation-replace-' + h.id);
          row.on('pointerdown', () => { this._replaceClicked = h.id; });
          row.on('pointerup', () => {
            if (this._vscrollMoved > 14) return;
            if (expeditionHeroBusy(h.id) && inSlot < 0){ uiToast(this, T('expeditionBusyParty')); return; }
            const f = formationSlots();
            const old = f[selected];
            if (inSlot >= 0 && inSlot !== selected) f[inSlot] = old;
            f[selected] = h.id;
            HC.save.formation = f; HC.save.party = f.filter(Boolean); persist();
            AudioMan.sfx(this, 'sfx-skill');
            uiToast(this, h.name + (HC.lang==='id'?' masuk slot ':' joined slot ') + (selected + 1));
            this.scene.restart({ flash: selected });
          });
          fscroll.c.add(row);
        });
      } else {
        uiText(this, px2 + pw2/2, py2 + 70,
          HC.lang==='id'?'Daftar hero dimiliki muncul di sini untuk mengganti hero terpilih.'
            :'Your owned heroes appear here to replace the selected hero.',
          12, COLORS.textDim, { origin:0.5, align:'center', wordWrap:{ width: pw2 - 28 } }).setDepth(12);
      }
    }
    // info bonus + preset
    const infoY = land ? H - 18 : ay + ah + 114;
    if (land) uiText(this, 400, ay + ah + 18, '🛡 ' + T('frontBonus') + '   🏹 ' + T('backBonus'), 11, COLORS.goldLight, { origin: 0.5 });
    else {
      uiText(this, W/2, infoY, '🛡 ' + T('frontRow') + ': ' + T('frontBonus'), 12, COLORS.goldLight,
        { origin: 0.5, wordWrap: { width: W - 32 }, align: 'center' });
      uiText(this, W/2, infoY + 20, '🏹 ' + T('backRow') + ': ' + T('backBonus'), 12, COLORS.textDim,
        { origin: 0.5, wordWrap: { width: W - 32 }, align: 'center' });
    }
    const preset = (kind) => {
      const ids = formationSlots().filter(Boolean);
      const st = (id) => heroStats(id);
      let front;
      if (kind === 'aggressive') front = [...ids].sort((a, b) => st(b).atk - st(a).atk).slice(0, 2);
      else if (kind === 'defensive') front = [...ids].sort((a, b) => (st(b).def + st(b).hp / 10) - (st(a).def + st(a).hp / 10)).slice(0, 2);
      else front = [...ids].sort((a, b) =>
        ((/Guardian|Swordsman|Warrior|Knight/.test(heroDef(b).class) ? 1 : 0) -
         (/Guardian|Swordsman|Warrior|Knight/.test(heroDef(a).class) ? 1 : 0)) ||
        (st(b).def - st(a).def)).slice(0, 2);
      const back = ids.filter(id => !front.includes(id));
      const f = [front[0] || null, front[1] || null, back[0] || null, back[1] || null];
      HC.save.formation = f; persist();
      uiToast(this, T('formationSaved'));
      this.time.delayedCall(450, () => this.scene.restart({}));
    };
    // CP lama dihapus: Team CP Ready di blok v6.6
    const py = land ? H - 24 : H - 86;
    if (!land){
      uiButton(this, W/2 - 122, py, 112, 42, T('presetBalanced'), () => preset('balanced'), { fontSize: 13 });
      uiButton(this, W/2, py, 112, 42, T('presetAggressive'), () => preset('aggressive'), { fontSize: 13 });
      uiButton(this, W/2 + 122, py, 112, 42, T('presetDefensive'), () => preset('defensive'), { fontSize: 13 });
      uiButton(this, W/2, H - 34, 220, 40, '‹ ' + T('back'), () => this.scene.start('Roster'), { fontSize: 14 });
    } else {
      uiButton(this, 54, 262, 96, 40, T('presetBalanced'), () => preset('balanced'), { fontSize: 11 });
      uiButton(this, 54, 308, 96, 40, T('presetAggressive'), () => preset('aggressive'), { fontSize: 11 });
      uiButton(this, 54, 354, 96, 40, T('presetDefensive'), () => preset('defensive'), { fontSize: 11 });
    }
  }
}

/* ============================ SummonScene =============================== */
class SummonScene extends Phaser.Scene {
  constructor(){ super('Summon'); }
  create(data){
    this.banner = (data && data.banner) || 'hero';
    this.summonMode = (data && data.mode) || 'diamond';
    HC.scene = this;
    ensureSave();
    const W = SW(this), H = SH(this);
    if (this.textures.exists('scene-bg-cathedral')) uiCover(this, 'scene-bg-cathedral');
    else uiCover(this, 'bg/lobby');
    uiDim(this, 0.28);
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-hub');
    const landS = LAND(this);
    const cx = landS ? W*0.52 : W*0.605; // v7.7 angel geser kanan, bar summon samping kiri
    // v4.8 poster hero UR besar (Elara thornbound) — satu poster banner
    // dinamis, bukan 4 hero kaku berjajar. Cover area kiri/tengah.
    // v7.4 summon angel: wajah tertutup kain, tangan menengadah ke depan,
    // pilihan 1x/10x di atas telapak tangan. Rigby2D asli (idle/summon).
    // v7.5 angel gede selayar/setengah layar, sayap utuh dalam frame
    // art v75 lebar (sayap utuh, aspek 1.757): skala dibatasi lebar layar
    // supaya sayap tidak kepotong layar; landscape tinggi ~0.69H, portrait
    // lebar hampir selayar.
    const angelAspect = 1.67;
    // v7.6 angel SELAYAR di HP/portrait (tinggi 0.94H, sayap melebar
    // keluar frame sinematik, wajah blindfold tengah terlihat),
    // landscape besar proporsional sayap utuh dalam frame.
    const angelH = landS ? H * 0.96 : H * 0.85;
    const angelW = angelH * angelAspect;
    const angelFeet = landS ? H * 0.99 : H * 0.995; // portrait selayar, wajah blindfold bebas tombol banner/mode
    this._angelH = angelH; this._angelFeet = angelFeet;
    // telapak terukur art v75b blindfold: fraksi cutout x 0.415/0.584, y 0.347 dari atas
    this._angelPalmL = { x: cx + (0.415 - 0.5) * angelW, y: angelFeet - (1 - 0.347) * angelH };
    this._angelPalmR = { x: cx + (0.584 - 0.5) * angelW, y: angelFeet - (1 - 0.347) * angelH };
    this._angelPalmsY = this._angelPalmL.y;
    this._angelCx = cx;
    { const sh = this.add.graphics().setDepth(1.4);
      sh.fillStyle(0x000000, 0.30); sh.fillEllipse(cx, angelFeet - 2, angelH * 0.52, angelH * 0.05);
      sh.fillStyle(0xfff2cc, 0.10); sh.fillEllipse(cx, angelFeet - angelH * 0.45, angelH * 0.85, angelH * 0.95); }
    this._angelFig = null;
    const rigCacheA = this.cache && this.cache.custom && this.cache.custom.rigby2d;
    if (landS && this.add.rigby && rigCacheA && rigCacheA.exists('rigby-angel') && this.textures.exists('rigby2d:rigby-angel:page:angel.webp')){
      try { this._angelFig = this.add.rigby(cx, angelFeet, 'rigby-angel', 'idle');
        this._angelFig.setScale(angelH / this._angelFig.localBounds.height);
        this._angelFig.setDepth(3); this._angelFig.setName('summon-angel');
      } catch(e){ console.warn('angel rig fail', String(e)); this._angelFig = null; }
    }
    if (!this._angelFig && this.textures.exists('angel-figure')){
      this._angelFig = this.add.image(cx, angelFeet, 'angel-figure').setOrigin(0.5, 1).setDepth(3);
      this._angelFig.setScale(angelH / this._angelFig.height);
      this._angelFig.setName('summon-angel');
    }
    // v7.5 teks hero/nama hero di summon DIHAPUS (perintah Zulfan 23:03)
    { // v7.7 bar macam-macam summon di SAMPING KIRI (keputusan final
      // Zulfan 16 Des 2026 00:13 WIB, bukan di atas dewi, bukan bawah):
      // Normal / Premium / Diamond / Roh / Equipment / Kartu Kekuatan,
      // tiap jenis bergambar asli sesuai jenisnya, wajah angel bebas UI.
      const idLang = HC.lang === 'id';
      const kinds = [
        { key:'normal', label:'Normal', img:'item2-arena-ticket',
          sel:this.banner === 'hero' && this.summonMode === 'normal',
          go:() => this.scene.restart({ banner:'hero', mode:'normal' }) },
        { key:'premium', label:'Premium', img:'item2-voucher-premium',
          sel:this.banner === 'hero' && this.summonMode === 'premium',
          go:() => this.scene.restart({ banner:'hero', mode:'premium' }) },
        { key:'diamond', label:'Diamond', img:'icon2-diamond',
          sel:this.banner === 'hero' && this.summonMode === 'diamond',
          go:() => this.scene.restart({ banner:'hero', mode:'diamond' }) },
        { key:'spirit', label:idLang ? 'Roh' : 'Spirit', img:'spirit2-crown-phoenix',
          sel:this.banner === 'spirit',
          go:() => this.scene.restart({ banner:'spirit' }) },
        { key:'gear', label:'Equipment', img:'icon2-equipment',
          extra:['gear-crownblade','gear-hollow-aegis'],
          sel:this.banner === 'gear',
          go:() => this.scene.restart({ banner:'gear' }) },
        { key:'exclusive', label:idLang ? 'Kartu\nKekuatan' : 'Power Card', img:'item2-exclusive-card',
          sel:this.banner === 'exclusive',
          go:() => this.scene.restart({ banner:'exclusive' }) },
      ];
      const railX = landS ? 86 : 41, railW = landS ? 156 : 74;
      const railH = landS ? 52 : 80, railY0 = landS ? 118 : 150, railPitch = landS ? 58 : 86;
      this._summonKinds = [];
      kinds.forEach((k, i) => {
        const y = railY0 + i * railPitch;
        const btn = uiButton(this, railX, y, railW, railH, k.label, k.go,
          { fontSize: landS ? 12.5 : 10.5, fill: k.sel ? 0x4a2a7a : 0x27304a,
            borderColor: k.sel ? 0xe8c97a : 0xc9a24d,
            wordWrapWidth: landS ? undefined : railW - 6 });
        btn.setDepth(6); btn.setName('summon-kind-' + k.key);
        const labelTxt = btn.list[1];
        if (landS){ labelTxt.setOrigin(0, 0.5); labelTxt.setPosition(-railW/2 + 56, 0); labelTxt.setAlign('left'); }
        else labelTxt.setPosition(0, 25);
        labelTxt.setShadow(0, 2, '#000', 5, true, true);
        const imgX = landS ? -railW/2 + 28 : 0, imgY = landS ? 0 : -15;
        const fit = landS ? 44 : 46;
        if (k.extra) k.extra.forEach((ex, j) => {
          if (!this.textures.exists(ex)) return;
          const e = this.add.image(imgX + (j ? 15 : -15), imgY + 9, ex);
          e.setScale(27 / Math.max(e.width, e.height)); e.setAlpha(0.95); btn.add(e);
        });
        if (this.textures.exists(k.img)){
          const im = this.add.image(imgX, imgY, k.img);
          im.setScale(fit / Math.max(im.width, im.height));
          btn.add(im);
        }
        this._summonKinds.push({ key:k.key, x:railX, y, sel:k.sel });
      });
      const bal = this.banner !== 'hero' ? 'Diamond: ' + fmt(HC.save.gems)
        : this.summonMode === 'normal' ? 'Voucher Normal: ' + itemCountV49('voucher-normal')
        : this.summonMode === 'diamond' ? 'Diamond: ' + fmt(HC.save.gems)
        : 'Voucher Premium: ' + itemCountV49('voucher-premium');
      const balTxt = uiText(this, landS ? 10 : 8, landS ? 450 : 636, bal, landS ? 11.5 : 11,
        COLORS.goldLight, { origin:0, fontStyle:'bold',
          wordWrap: landS ? undefined : { width: 78 } }).setDepth(6);
      balTxt.setShadow(0,2,'#000',7,true,true);
      if (landS && this.banner === 'hero' && this.summonMode !== 'diamond'){
        const src = uiText(this, 10, 470, idLang ? 'Sumber voucher: peti quest\nharian terakhir, mingguan,\nachievement'
          : 'Voucher source: final daily\nquest chest, weekly,\nachievements',
          10, COLORS.textDim, { origin:0 }).setDepth(6);
        src.setShadow(0,2,'#000',6,true,true);
      }
    }
    if (landS){
      const summonTitle = uiText(this, W*0.89, 74, T('summon'), 20, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' }).setDepth(5);
      summonTitle.setShadow(0,2,'#000',6,true,true);
    }
    
    // ornamen mahkota — CACAT 10 Des 2026 (verifikasi v3.5): di landscape
    // (907×510) mahkota 64px di H*0.24 menabrak teks gems (y108, "◆ 9999 Gems"
    // tertutup mahkota). Di landscape: mahkota dikecilkan (40px) + diturunkan
    // ke y148, tagline ikut, blok rate/pity/tombol digeser ke bawah supaya
    // tidak ada tabrakan berantai. Portrait tidak berubah.
    const land = LAND(this);
    const crownY = land ? 118 : H*0.15;
    // lingkaran rune gacha berputar + denyut cahaya violet di belakang mahkota
    const rune = this.add.graphics().setDepth(1);
    const drawRune = () => {
      rune.clear();
      // v6.5: tanpa lingkaran rune/bulet kuning — sinar garis violet saja
      for (let i = 0; i < 12; i++){
        const a = i / 12 * Math.PI * 2, r1 = land ? 34 : 48, r2 = land ? 48 : 66;
        rune.lineStyle(i % 3 ? 2 : 3, 0xb39ddb, 0.75);
        rune.lineBetween(Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a) * r2, Math.sin(a) * r2);
      }
    };
    drawRune(); rune.setPosition(cx, crownY).setAlpha(0);
    this.tweens.add({ targets: rune, angle: 360, duration: 24000, repeat: -1 });
    const glow = this.add.circle(cx, crownY, land ? 40 : 58, 0x7c4dff, 0).setDepth(1);
    this.tweens.add({ targets: glow, alpha: 0.38, scale: 1.18, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    for (let i = 0; i < 22; i++){
      const d = this.add.image(Phaser.Math.Between(0, W), Phaser.Math.Between(0, H), 'dot')
        .setAlpha(Phaser.Math.FloatBetween(0.25, 0.8)).setDepth(1);
      d.setScale(Phaser.Math.FloatBetween(0.3, 0.9));
      this.tweens.add({ targets: d, y: d.y - Phaser.Math.Between(50, 150),
        alpha: 0.08, duration: Phaser.Math.Between(3500, 8000), yoyo: true, repeat: -1,
        delay: Phaser.Math.Between(0, 2500) });
    }
    const crownTxt = uiText(this, cx, crownY, '♛', land ? 40 : 64, COLORS.goldLight, { origin: 0.5 });
    crownTxt.setAlpha(0).setDepth(2).setShadow(0, 0, '#7c4dff', 18, true, true);
    this.tweens.add({ targets: crownTxt, y: crownY - 6, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    uiText(this, cx, crownY + (land ? 42 : 62), HC.lang === 'id' ? 'Panggil pahlawan Eldoria' : 'Call forth a hero of Eldoria',
      16, COLORS.textDim, { origin: 0.5, fontStyle: 'italic' }).setAlpha(0);
    // rate + pity per banner
    const bd = BANNERS_V49[this.banner];
    const p = this.banner === 'hero' ? HC.save.pity : pity2(this.banner);
    const ratesY = land ? H - 118 : H - 96;
    const ratesX = land ? W*0.795 : cx;
    const ratesTxt = (this.banner === 'hero' && this.summonMode === 'normal')
      ? 'SSR 1.5% · SR 10% · R 38.5% · N 50% · UR 0%'
      : ['UR','SSR','SR','R','N'].filter(t=>bd.rates[t]>0)
      .map(t=>t+' '+(bd.rates[t]*100).toFixed(1).replace(/\.0$/,'')+'%').join(' · ');
    // v7.5 panel rate lama dibuang (syarat QC 16): teks langsung di scene
    const rt1 = uiText(this, ratesX, ratesY, ratesTxt, land ? 11 : 13.5, COLORS.goldLight, { origin: land ? 0 : 0.5, fontStyle:'bold' }).setDepth(5);
    rt1.setShadow(0,2,'#000',8,true,true); rt1.setStroke('#1a1030', 4);
    const rt2 = uiText(this, ratesX, ratesY + 22, T('pity') + ': SR ' + p.sr + '/10 · SSR ' + p.ssr + '/30 · UR ' + p.ur + '/' + bd.pityUr,
      12.5, COLORS.text, { origin: land ? 0 : 0.5, fontStyle:'bold' }).setDepth(5);
    rt2.setShadow(0,2,'#000',8,true,true); rt2.setStroke('#1a1030', 4);
    // tombol summon
    const bw = Math.min(150, Math.abs((this._angelPalmR||{x:cx+60}).x-(this._angelPalmL||{x:cx-60}).x) + 14);
    const btnY = Math.max(120, (this._angelPalmsY || H*0.5) - 40);
    const pityBar=this.add.graphics().setDepth(5); const pbw=land?150:Math.min(W*0.52,360);
    const pbx = land ? W*0.795 : cx-pbw/2;
    uiSoftBar(pityBar, pbx, ratesY+44, pbw, 9, Math.min(1,p.ur/bd.pityUr), 0xd9b36c, 0xb07d3c);
    if (this.textures.exists('icon-crown')){
      const _pi=this.add.image(pbx-16,ratesY+48,'icon-crown').setDepth(5); _pi.setScale(26/_pi.height);
    }
    const costLabel = (n) => this.banner !== 'hero' ? (bd.cost*n) + ' ◆'
      : this.summonMode === 'normal' ? n + ' Voucher Normal'
      : this.summonMode === 'diamond' ? (bd.cost*n) + ' ◆' : n + ' Voucher Premium';
    // v7.6 tombol tidak kedekatan (Zulfan 23:38): desktop/landscape di
    // BAWAH berjauhan; HP/portrait di atas telapak tangan angel kiri/kanan
    // (angel selayar membuat telapak berjauhan, wajah bebas tombol).
    const palmL = this._angelPalmL || { x: cx - 120, y: btnY + 40 };
    const palmR = this._angelPalmR || { x: cx + 120, y: btnY + 40 };
    if (land){
      uiButton(this, W*0.38, H - 40, 200, 52, T('summon1'), () => this.runSummon(1), { fontSize: 14, fill: 0x4a2a7a, borderColor: 0xc9a24d }).setDepth(6).setName('summon-btn-1x');
      uiButton(this, W*0.68, H - 40, 200, 52, T('summon10'), () => this.runSummon(10), { fontSize: 14, fill: 0x4a2a7a, borderColor: 0xc9a24d }).setDepth(6).setName('summon-btn-10x');
    } else {
      uiButton(this, palmL.x, palmL.y - 46, 108, 52, T('summon1'), () => this.runSummon(1), { fontSize: 13, fill: 0x4a2a7a, borderColor: 0xc9a24d }).setDepth(6).setName('summon-btn-1x');
      uiButton(this, palmR.x, palmR.y - 46, 108, 52, T('summon10'), () => this.runSummon(10), { fontSize: 13, fill: 0x4a2a7a, borderColor: 0xc9a24d }).setDepth(6).setName('summon-btn-10x');
    }
  }
  runSummon(count, presetResults){
    if (this._summoning) return;
    let results = presetResults || null;
    if (results){ /* hasil sudah di-roll, aset baru tiba */ }
    else if (this.banner !== 'hero'){
      results = doSummonBanner(this.banner, count);
      if (!results){ uiToast(this, T('notEnoughGems')); return; }
    } else {
      results = doSummon(count, this.summonMode);
      if (!results){ uiToast(this, T('notEnoughGems')); return; }
    }
    this._summoning = true;
    AudioMan.sfx(this, 'sfx-summon');
    // v7.5 cahaya sesuai rarity hasil tertinggi: UR merah, SSR kuning,
    // SR ungu, R biru, N abu-abu (perintah Zulfan 23:03)
    const RARITY_LIGHT = { UR: 0xff2a2a, SSR: 0xffd21f, SR: 0x9b4dff, R: 0x2a7fff, N: 0x9aa0a6 };
    const order = ['N', 'R', 'SR', 'SSR', 'UR'];
    let bestRarity = 'N';
    for (const r of results){
      const rar = (r.hero && r.hero.rarity) || r.rarity || 'N';
      if (order.indexOf(rar) > order.indexOf(bestRarity)) bestRarity = rar;
    }
    if (window.__HC_FORCE_RARITY && RARITY_LIGHT[window.__HC_FORCE_RARITY]) bestRarity = window.__HC_FORCE_RARITY;
    // hook QC: paksa daftar rarity tampilan 10x (campur rarity)
    if (Array.isArray(window.__HC_FORCE_TEN))
      results.forEach((r, i) => { if (RARITY_LIGHT[window.__HC_FORCE_TEN[i]]) r._displayRarity = window.__HC_FORCE_TEN[i]; });
    const lightColor = RARITY_LIGHT[bestRarity] || 0xfff6d8;
    this._summonLightRarity = bestRarity;
    // v7.8 logika Zulfan 00:33-00:35, pola referensi: 10x kartu
    // langsung muncul semua face-down lalu flip satu-satu; entrance
    // penuh (pusaran hitam + burst + splash figur selayar) HANYA
    // SSR/UR; SR ke bawah cukup cahaya di sekitar kartu.
    // v7.8 aset hasil on-demand: potret+art kartu hero hasil summon
    // dimuat SEKARANG bila belum tiba dari antrean latar (progresif),
    // supaya splash/kartu tidak pernah figur hilang/tekstur kosong.
    if (!presetResults){
      let queued = 0;
      for (const r of results){
        const hid = r.hero ? r.hero.id : r.heroId;
        if (hid){
          if (!this.textures.exists(portraitKey(hid))){
            this.load.image(portraitKey(hid), portraitPath(hid)); queued++;
          }
          if (r.hero && !this.textures.exists(cardKey(hid))){
            this.load.image(cardKey(hid), 'assets/cards/' + hid + '.webp?v=59'); queued++;
          }
        }
      }
      if (queued){
        this._summoning = false;
        const Wq = SW(this), Hq = SH(this);
        const dimQ = this.add.rectangle(0, 0, Wq, Hq, 0x03040c, 0.88)
          .setOrigin(0, 0).setDepth(700).setInteractive();
        dimQ.setName('summon-asset-download');
        const txtQ = uiText(this, Wq/2, Hq/2,
          (HC.lang === 'id' ? 'Mengunduh aset hero\u2026' : 'Downloading hero assets\u2026'),
          16, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' }).setDepth(701);
        this.load.once('complete', () => {
          dimQ.destroy(); txtQ.destroy();
          this.runSummon(count, results);
        });
        this.load.start();
        return;
      }
    }
    const isHigh = (rar) => rar === 'SSR' || rar === 'UR';
    this._summonEntranceMode = count > 1 ? 'ten-flip' : (isHigh(bestRarity) ? 'full' : 'card-only');
    if (count > 1){ this.showTenFlip(results); return; }
    if (!isHigh(bestRarity)){
      this._summonPhase = 'card-only';
      this._summonEntranceMs = 520;
      const W0 = SW(this), H0 = SH(this);
      const dim0 = this.add.rectangle(0, 0, W0, H0, 0x03040c, 1).setOrigin(0, 0).setDepth(700).setAlpha(0);
      dim0.setName('summon-entrance');
      this.tweens.add({ targets: dim0, alpha: 0.55, duration: 300, ease: 'Sine.easeInOut' });
      this.time.delayedCall(520, () => {
        this._summoning = false; dim0.destroy();
        if (this.banner !== 'hero') this.showResultsV49(results, 0);
        else this.showResults(results, 0);
      });
      return;
    }
    // v7.4 entrance: angel mengangkat tangan (Rigby2D 'summon'), cahaya
    // turun dari langit ke telapak tangan, lalu hasil summon keluar.
    const W = SW(this), H = SH(this), cx = this._angelCx || W/2;
    const palmsY = this._angelPalmsY || H * 0.5;
    // v7.8 entrance (Zulfan 16 Des 00:31 + riset
    // REFERENSI-SUMMON-ENTRANCE-2026-12-16.md): LEBIH LAMA dan
    // menggebu-gebu. Awalnya pusaran HITAM default tanpa warna rarity
    // (pola gelap+jeda Arknights, orb gelap Limbus, void R1999);
    // cahaya rarity BARU menyala saat kartu mau tampil (burst), lalu
    // menetap di sekitar kartu (BD2/BA/R1999). Total ~6,95 dtk
    // (v7.7 ~4,2 dtk), tap sesudah 1,2 dtk = lewati (SKIP Arknights).
    const dim = this.add.rectangle(0, 0, W, H, 0x03040c, 1).setOrigin(0, 0).setDepth(700).setAlpha(0).setInteractive();
    dim.setName('summon-entrance');
    this._summonPhase = 'black-vortex';
    this._summonEntranceStart = this.time.now;
    this._summonEntranceMs = 3250;
    this._summonBurstMs = 2550;
    this.tweens.add({ targets: dim, alpha: 0.96, duration: 800, ease: 'Sine.easeInOut' });
    if (this._angelFig && this._angelFig.setTint) this._angelFig.setTint(0x35304a);
    if (this._angelFig && this._angelFig.play){
      try { this._angelFig.play('summon', false, 0.08); this._angelFig.queue('idle', true, 0.2); } catch(e){}
    } else if (this._angelFig){
      const baseY = this._angelFig.y, baseS = this._angelFig.scaleX;
      this.tweens.add({ targets: this._angelFig, y: baseY - 26, scaleX: baseS * 1.035, scaleY: baseS * 1.035,
        duration: 1500, delay: 150, ease: 'Sine.easeInOut', yoyo: true, hold: 700 });
    }
    // --- pusaran hitam: custom fragment shader WebGL (Phaser Shader
    // GameObject, engine sungguhan QC 22), spiral logaritmik + noise,
    // inti hitam, lengan violet-perak redup. Tanpa warna rarity,
    // tanpa bulet kuning/kotak.
    const vortexState = { v: 0, spin: 0 };
    this._summonVortexState = vortexState;
    const vortexCy = H * 0.46;
    const fragVortex = [
      'precision mediump float;',
      'uniform float time;',
      'varying vec2 outTexCoord;',
      'uniform float uIntensity;',
      'uniform float uSpin;',
      'uniform vec2 uCenter;',
      'uniform float uAspect;',
      'uniform float uRadius;',
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }',
      'float noise(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); f=f*f*(3.0-2.0*f);',
      '  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x), f.y); }',
      'void main(){',
      '  vec2 p = (outTexCoord - uCenter) * vec2(uAspect, 1.0);',
      '  float rn = length(p) / uRadius;',
      '  float ang = atan(p.y, p.x);',
      '  float swirl = ang * 3.0 - log(rn + 0.10) * 6.5 - time * (1.15 + uSpin * 3.6);',
      '  float arms = pow(0.5 + 0.5 * sin(swirl + noise(p * 7.0 + vec2(0.0, time * 0.18)) * 2.6), 2.6);',
      '  float arms2 = pow(0.5 + 0.5 * sin(ang * 5.0 + log(rn + 0.10) * 9.0 + time * (0.75 + uSpin * 2.2)), 3.0);',
      '  float disc = smoothstep(1.85, 0.30, rn);',
      '  float core = smoothstep(0.42, 0.0, rn);',
      '  float edge = smoothstep(1.55, 0.55, rn) * smoothstep(0.05, 0.45, rn);',
      '  vec3 col = mix(vec3(0.004, 0.003, 0.014), vec3(0.16, 0.10, 0.32), arms * disc);',
      '  col += vec3(0.62, 0.58, 0.88) * arms2 * edge * 0.55;',
      '  col += vec3(0.34, 0.28, 0.58) * arms * edge * 0.45;',
      '  col = mix(col, vec3(0.0), core * 0.94);',
      '  float a = uIntensity * clamp(disc * 0.95 + arms * edge * 0.38, 0.0, 0.97);',
      '  gl_FragColor = vec4(col, a);',
      '}'
    ].join('\n');
    let vortexFx = null;
    try {
      vortexFx = this.add.shader({ name: 'SummonBlackVortex', fragmentSource: fragVortex,
        initialUniforms: { uIntensity: 0, uSpin: 0, time: 0,
          uCenter: [cx / W, 1 - vortexCy / H], uAspect: W / H,
          uRadius: Math.min(W, H) * 0.44 / H },
        setupUniforms: (setUniform) => { setUniform('time', (this.time.now % 100000) / 1000);
          setUniform('uIntensity', vortexState.v); setUniform('uSpin', vortexState.spin); }
      }, W/2, H/2, W, H);
      vortexFx.setDepth(725).setName('summon-black-vortex');
    } catch(e){ console.warn('vortex shader fail', String(e)); vortexFx = null; }
    this._summonVortexOK = !!vortexFx;
    // partikel engine tersedot masuk pusaran (warna default perak-violet,
    // BUKAN rarity)
    let vortexSparks = null;
    try {
      vortexSparks = this.add.particles(cx, vortexCy, 'dot', {
        emitZone: { type: 'random', source: new Phaser.Geom.Circle(0, 0, Math.min(W, H) * 0.44) },
        moveToX: cx, moveToY: vortexCy,
        lifespan: { min: 1100, max: 1900 }, quantity: 2, frequency: 42,
        scale: { start: 0.26, end: 0 }, alpha: { start: 0.55, end: 0 },
        tint: [0xcfc8ee, 0x8f86c9, 0x4a3f7a], blendMode: 'ADD', emitting: false });
      vortexSparks.setDepth(726); vortexSparks.setName('summon-vortex-particles');
      this.time.delayedCall(350, () => { if (vortexSparks && vortexSparks.active) vortexSparks.start(); });
    } catch(e){ console.warn('vortex particles fail', String(e)); vortexSparks = null; }
    // --- cahaya rarity god-rays (shader v7.6, dilembutkan v7.7):
    // TIDAK menyala selama pusaran; baru burst saat kartu mau tampil.
    const colObj = Phaser.Display.Color.IntegerToColor(lightColor);
    const frag = [
      'precision mediump float;',
      'uniform float time;',
      'varying vec2 outTexCoord;',
      'uniform vec3 uColor;',
      'uniform float uIntensity;',
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }',
      'float noise(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); f=f*f*(3.0-2.0*f);',
      '  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x), f.y); }',
      'void main(){',
      '  vec2 uv = outTexCoord;',
      '  vec2 src = vec2(0.5, 1.14);',
      '  vec2 d = uv - src;',
      '  float ang = atan(d.x, -d.y);',
      '  float dist = length(d * vec2(1.0, 0.72));',
      '  float rays = pow(0.5 + 0.5 * sin(ang * 26.0 + sin(time*0.7)*1.6 + noise(vec2(ang*4.0, time*0.25))*3.0), 2.2);',
      '  float rays2 = pow(0.5 + 0.5 * sin(ang * 9.0 - time*0.45), 1.6);',
      '  float fall = smoothstep(1.35, 0.10, dist);',
      '  float clouds = noise(uv*5.0 + vec2(0.0, -time*0.35)) * 0.55 + noise(uv*11.0 + vec2(time*0.12, -time*0.6)) * 0.45;',
      '  float core = smoothstep(0.62, 0.0, dist);',
      '  float glow = fall * (0.16 + 0.40*rays + 0.20*rays2) * (0.55 + 0.35*clouds);',
      '  vec3 col = uColor * (0.58 + glow*0.55) + vec3(1.0) * (core*core*0.20 + rays*fall*0.05);',
      '  float a = clamp(uIntensity * (0.34 + glow*0.85 + core*0.26), 0.0, 0.92);',
      '  gl_FragColor = vec4(col, a);',
      '}'
    ].join('\n');
    const fxState = { v: 0 };
    this._summonFxState = fxState;
    let lightFx = null;
    this._summonShaderOK = true;
    const spawnLightFx = () => {
      try {
        lightFx = this.add.shader({ name: 'SummonGodRays', fragmentSource: frag,
          initialUniforms: { uColor: [colObj.red/255, colObj.green/255, colObj.blue/255], uIntensity: 0, time: 0 },
          setupUniforms: (setUniform) => { setUniform('time', (this.time.now % 100000) / 1000); setUniform('uIntensity', fxState.v); }
        }, W/2, H/2, W, H);
        lightFx.setDepth(730).setName('summon-rarity-light-' + bestRarity);
      } catch(e){ console.warn('summon shader fail', String(e)); lightFx = null; }
      this._summonShaderOK = !!lightFx;
    };
    let sparks = null;
    try {
      sparks = this.add.particles(cx, -10, 'dot', {
        x: { min: -W*0.32, max: W*0.32 }, y: 0,
        speedY: { min: 200, max: 480 }, speedX: { min: -32, max: 32 },
        lifespan: { min: 800, max: 1500 }, quantity: 2, frequency: 30,
        scale: { start: 0.30, end: 0 }, alpha: { start: 0.55, end: 0 },
        tint: lightColor, blendMode: 'ADD', emitting: false });
      sparks.setDepth(731); sparks.setName('summon-light-particles');
    } catch(e){ console.warn('summon particles fail', String(e)); sparks = null; }
    // tombol Skip kanan bawah (pola Skip Animation E7 / Confirm BA)
    const skipHint = uiButton(this, W - 66, H - 34, 104, 40,
      HC.lang === 'id' ? 'Lewati ≫' : 'Skip ≫', () => finish(true),
      { fontSize: 13, fill: 0x27304a, borderColor: 0xc9a24d }).setDepth(760);
    skipHint.setName('summon-skip-btn');
    let finished = false;
    const timers = [];
    const showCard = () => {
      this._summonPhase = 'card';
      if (this.banner !== 'hero') this.showResultsV49(results, 0);
      else this.showResults(results, 0);
    };
    const finish = (skipAll) => {
      if (finished) return; finished = true;
      timers.forEach(t => { try { t.remove(false); } catch(e){} });
      [vortexState, fxState, dim].forEach(o => { try { this.tweens.killTweensOf(o); } catch(e){} });
      this._summoning = false;
      dim.destroy(); skipHint.destroy();
      if (vortexFx) vortexFx.destroy(); if (lightFx) lightFx.destroy();
      if (vortexSparks) vortexSparks.destroy(); if (sparks) sparks.destroy();
      // SSR/UR: splash figur selayar + nama font karakter dulu
      // (kecuali di-skip), baru kartu hasil
      if (!skipAll && results[0] && results[0].hero) this.summonHeroSplash(results[0], bestRarity, showCard);
      else if (!skipAll && results[0]) this.summonHeroSplash(results[0], bestRarity, showCard);
      else showCard();
    };
    this._summonFinishEntrance = finish;
    dim.on('pointerdown', () => {
      if (this.time.now - this._summonEntranceStart > 800) finish(false);
    });
    // beat 1 charge: pusaran hitam membesar, berputar makin kencang
    this.tweens.add({ targets: vortexState, v: 0.90, spin: 0.50, duration: 1450, delay: 250, ease: 'Sine.easeIn' });
    // beat 2 menggebu: putaran + kegelapan memuncak, guncangan kecil
    timers.push(this.time.delayedCall(1700, () => {
      this.tweens.add({ targets: vortexState, v: 1.0, spin: 1.0, duration: 600, ease: 'Cubic.easeIn' });
      this.tweens.add({ targets: dim, alpha: 0.98, duration: 600, ease: 'Sine.easeIn' });
      if (vortexFx) this.tweens.add({ targets: vortexFx, scaleX: 1.05, scaleY: 1.05, duration: 600, ease: 'Cubic.easeIn' });
    }));
    timers.push(this.time.delayedCall(2150, () => {
      try { this.cameras.main.shake(320, 0.0035); } catch(e){}
    }));
    // beat 3 hening: pusaran menahan napas sebelum runtuh
    timers.push(this.time.delayedCall(2300, () => {
      this._summonPhase = 'silence';
      this.tweens.add({ targets: vortexState, v: 0.92, duration: 250, ease: 'Sine.easeInOut' });
    }));
    // beat 4 burst: pusaran runtuh, cahaya rarity menyala (kartu mau tampil)
    timers.push(this.time.delayedCall(2550, () => {
      this._summonPhase = 'rarity-light';
      AudioMan.sfx(this, 'sfx-summon');
      if (vortexSparks && vortexSparks.active) vortexSparks.stop();
      this.tweens.add({ targets: vortexState, v: 0, duration: 450, ease: 'Sine.easeIn' });
      spawnLightFx();
      this.tweens.add({ targets: fxState, v: 0.85, duration: 700, ease: 'Sine.easeInOut' });
      this.tweens.add({ targets: dim, alpha: 0.45, duration: 700, ease: 'Sine.easeInOut' });
      if (this._angelFig && this._angelFig.setTint) this._angelFig.setTint(0xffffff);
      if (sparks && sparks.active) sparks.start();
    }));
    // beat 5: cahaya + dim memudar, kartu keluar dengan cahaya rarity
    // di sekitarnya (showResults/showResultsV49)
    timers.push(this.time.delayedCall(3250, () => finish(false)));
  }
  // v7.8 cahaya rarity DI SEKITAR KARTU (shader halo sinar berputar
  // pelan + partikel engine naik mengelilingi kartu), menggantikan
  // segitiga sinar graphics datar lama. Warna per rarity Zulfan.
  summonCardLight(x, y, cardW, cardH, rarity, opts){
    const W = SW(this), H = SH(this);
    const col = Phaser.Display.Color.IntegerToColor(rarityColorInt(rarity));
    const state = { v: 0 };
    const fragHalo = [
      'precision mediump float;',
      'uniform float time;',
      'varying vec2 outTexCoord;',
      'uniform vec3 uColor;',
      'uniform float uIntensity;',
      'uniform float uAspect;',
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }',
      'float noise(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); f=f*f*(3.0-2.0*f);',
      '  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x), f.y); }',
      'void main(){',
      '  vec2 p = (outTexCoord - vec2(0.5)) * vec2(uAspect, 1.0) * 2.0;',
      '  float r = length(p);',
      '  float ang = atan(p.y, p.x);',
      '  float rays = pow(0.5 + 0.5 * sin(ang * 18.0 + time * 0.35 + noise(vec2(ang * 3.0, time * 0.20)) * 2.0), 2.4);',
      '  float rays2 = pow(0.5 + 0.5 * sin(ang * 7.0 - time * 0.22), 1.8);',
      '  vec2 q = (outTexCoord - vec2(0.5)) * 2.0;',
      '  float d = pow(pow(abs(q.x), 3.0) + pow(abs(q.y), 3.0), 0.3333);',
      '  float fall = smoothstep(1.0, 0.32, d);',
      '  float rim = smoothstep(1.0, 0.60, d) * smoothstep(0.28, 0.60, d);',
      '  float glow = fall * (0.16 + 0.36 * rays + 0.18 * rays2) + rim * 0.26;',
      '  vec3 c = uColor * (0.55 + glow * 0.60) + vec3(1.0) * rays * fall * 0.05;',
      '  float edgeFade = smoothstep(1.0, 0.70, d);',
      '  float a = clamp(uIntensity * glow * 0.26, 0.0, 0.30) * edgeFade;',
      '  gl_FragColor = vec4(c * a * 1.9, 1.0);',
      '}'
    ].join('\n');
    let halo = null;
    const compact = !!(opts && opts.compact);
    const haloW = Math.min(W * 0.92, cardW * (compact ? 1.38 : 1.70)),
      haloH = Math.min(H * 0.92, cardH * (compact ? 1.24 : 1.42));
    try {
      halo = this.add.shader({ name: 'SummonCardLight', fragmentSource: fragHalo,
        initialUniforms: { uColor: [col.red/255, col.green/255, col.blue/255], uIntensity: 0, time: 0, uAspect: haloW / haloH },
        setupUniforms: (setUniform) => { setUniform('time', (this.time.now % 100000) / 1000); setUniform('uIntensity', state.v); }
      }, x, y, haloW, haloH);
      halo.setAlpha(0); halo.setBlendMode('ADD'); halo.setName('summon-card-light-' + rarity);
      this.tweens.add({ targets: halo, alpha: 1, duration: 650, ease: 'Sine.easeInOut' });
    } catch(e){ console.warn('card light shader fail', String(e)); halo = null; }
    this._summonCardLightOK = !!halo;
    this._summonCardLightState = state;
    this.tweens.add({ targets: state, v: compact ? 0.8 : 1, duration: 650, ease: 'Sine.easeInOut' });
    let emitter = null;
    if (opts && opts.particles === false) return { halo, emitter };
    try {
      emitter = this.add.particles(x, y + cardH * 0.52, 'dot', {
        x: { min: -cardW * 0.58, max: cardW * 0.58 }, y: { min: -cardH * 0.15, max: 0 },
        speedY: { min: -115, max: -42 }, speedX: { min: -20, max: 20 },
        lifespan: { min: 1400, max: 2500 }, quantity: 1, frequency: 105,
        scale: { start: 0.24, end: 0 }, alpha: { start: 0.65, end: 0 },
        tint: rarityColorInt(rarity), blendMode: 'ADD', emitting: true });
      emitter.setDepth(805); emitter.setName('summon-card-particles');
    } catch(e){ console.warn('card particles fail', String(e)); emitter = null; }
    return { halo, emitter };
  }
  // v7.8 splash entrance SSR/UR: figur hero SELAYAR PENUH utuh +
  // nama besar font per karakter (speciesFont v6.4, bukan default),
  // wajah bebas UI (teks bawah), blend latar scene hero sendiri.
  // Pola E7/R1999: tahan sampai tap, Skip kanan bawah.
  summonHeroSplash(result, rarity, onDone){
    const W = SW(this), H = SH(this), land = W > H;
    const hero = result.hero || null;
    const c = this.add.container(0, 0).setDepth(850);
    c.setName('summon-hero-splash');
    const dim = this.add.rectangle(0, 0, W, H, 0x03040c, 0.96).setOrigin(0, 0).setInteractive();
    const parts = [dim];
    let fig = null, figW = 0, figH = 0;
    const splashKey = hero ? 'splash-' + hero.id + (land ? '-landscape' : '-portrait') : null;
    if (hero && this.textures.exists(splashKey)){
      // UR: splash bakar figur+scene satu lukisan, cover selayar
      fig = this.add.image(W/2, H/2, splashKey);
      fig.setScale(Math.max(W / fig.width, H / fig.height));
      figW = fig.width * fig.scaleX; figH = fig.height * fig.scaleY;
      parts.push(fig);
    } else if (hero){
      // latar: art kartu hero sendiri cover digelapkan (scene sama)
      if (this.textures.exists(cardKey(hero.id))){
        const bg = this.add.image(W/2, H/2, cardKey(hero.id));
        bg.setScale(Math.max(W / bg.width, H / bg.height));
        bg.setAlpha(0.50); bg.setTint(0x8a7f9e);
        parts.push(bg);
      } else if (this.textures.exists('scene-bg-cathedral')){
        const bg = this.add.image(W/2, H/2, 'scene-bg-cathedral');
        bg.setScale(Math.max(W / bg.width, H / bg.height)); bg.setAlpha(0.85);
        parts.push(bg);
      }
      const halo = this.summonCardLight(W/2, H*0.46, W*0.60, H*0.46, rarity, { particles: true });
      if (halo.halo) parts.push(halo.halo);
      c.setData('emitter', halo.emitter);
      const cut = !MAIN_HEROES.includes(hero.id) && !CUT_EXCLUDE.includes(hero.id)
        && this.textures.exists(portraitKey(hero.id));
      if (cut){
        fig = this.add.image(W/2, H*0.985, portraitKey(hero.id)).setOrigin(0.5, 1);
        fig.setScale(Math.min((H*1.02) / fig.height, (W*1.30) / fig.width));
      } else if (this.textures.exists(cardKey(hero.id))){
        // hero utama: art kartu full-figure, crop bingkai kartu keluar
        fig = this.add.image(W/2, H*0.49, cardKey(hero.id));
        const sc = Math.min((H*0.96) / (fig.height*0.88), (W*0.94) / (fig.width*0.88));
        fig.setScale(sc);
        fig.setCrop(fig.width*0.06, fig.height*0.06, fig.width*0.88, fig.height*0.88);
      }
      if (fig){ figW = fig.width * fig.scaleX; figH = fig.height * fig.scaleY; parts.push(fig); }
    } else {
      // banner non-hero: gambar item/roh besar di tengah cahaya rarity
      const halo = this.summonCardLight(W/2, H*0.44, W*0.36, H*0.55, rarity, { particles: true });
      if (halo.halo) parts.push(halo.halo);
      c.setData('emitter', halo.emitter);
      if (result.heroId && this.textures.exists(portraitKey(result.heroId))){
        fig = this.add.image(W/2, H*0.96, portraitKey(result.heroId)).setOrigin(0.5, 1);
        fig.setScale(Math.min((H*0.88) / fig.height, (W*0.9) / fig.width));
      } else if (result.icon && this.textures.exists(result.icon)){
        fig = this.add.image(W/2, H*0.44, result.icon);
        fig.setScale(Math.min(H*0.52, W*0.62) / Math.max(fig.width, fig.height));
      }
      if (fig){ figW = fig.width * fig.scaleX; figH = fig.height * fig.scaleY; parts.push(fig); }
    }
    const grad = this.add.graphics();
    grad.fillGradientStyle(0x03040c, 0x03040c, 0x03040c, 0x03040c, 0, 0, 0.88, 0.88);
    grad.fillRect(0, H*0.58, W, H*0.42);
    parts.push(grad);
    const nameStr = hero ? heroFullName(hero.id) : result.name;
    const font = hero ? speciesFont(heroSpecies(hero.id), hero.class || '')
      : "'Cinzel Decorative', serif";
    this._summonSplash = { heroId: hero ? hero.id : null, rarity, font,
      figW: Math.round(figW), figH: Math.round(figH) };
    const nameX = land ? W*0.06 : W/2;
    const name = this.add.text(nameX, H - (land ? 118 : 148), nameStr, {
      fontFamily: font, fontSize: (land ? 46 : 44) + 'px',
      color: COLORS.text, align: land ? 'left' : 'center',
      wordWrap: { width: land ? W*0.52 : W*0.88 } })
      .setOrigin(land ? 0 : 0.5, 1).setName('summon-splash-name');
    if (name.width > (land ? W*0.52 : W*0.88)) name.setScale((land ? W*0.52 : W*0.88) / name.width);
    name.setStroke('#0a0618', 7); name.setShadow(0, 4, '#000000', 12, true, true);
    const stars = '★'.repeat(RARITY_ORDER.indexOf(rarity) + 1);
    const subStr = hero
      ? stars + '  ' + rarity + ' · ' + hero.class + ' · ' + hero.element.toUpperCase()
        + '  ·  ' + familyOf(hero.id)
      : stars + '  ' + rarity + ' · ' + (result.sub || '');
    const sub = this.add.text(nameX, H - (land ? 104 : 132), subStr, {
      fontFamily: "'Cinzel', Georgia, serif", fontSize: '15px', fontStyle: 'bold',
      color: rarityColor(rarity), align: land ? 'left' : 'center' })
      .setOrigin(land ? 0 : 0.5, 0);
    sub.setStroke('#0a0618', 4); sub.setShadow(0, 2, '#000', 6, true, true);
    const hint = uiText(this, land ? W*0.06 : W/2, H - (land ? 66 : 92),
      T('tapContinue'), 13, COLORS.textDim, { origin: land ? 0 : 0.5 });
    hint.setShadow(0,2,'#000',6,true,true);
    parts.push(name, sub, hint);
    c.add(parts);
    c.setAlpha(0);
    this.tweens.add({ targets: c, alpha: 1, duration: 450, ease: 'Sine.easeOut' });
    if (fig && !(hero && this.textures.exists(splashKey))){
      const fy = fig.y;
      this.tweens.add({ targets: fig, y: fy - 10, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      const em = c.getData('emitter'); if (em) em.destroy();
      this.tweens.add({ targets: c, alpha: 0, duration: 320, ease: 'Sine.easeIn',
        onComplete: () => { c.destroy(); if (onDone) onDone(); } });
    };
    this._summonSplashFinish = finish;
    dim.on('pointerdown', finish);
    const skip = uiButton(this, W - 66, H - 34, 104, 40,
      HC.lang === 'id' ? 'Lewati ≫' : 'Skip ≫', finish,
      { fontSize: 13, fill: 0x27304a, borderColor: 0xc9a24d }).setDepth(900);
    skip.setName('summon-skip-btn');
    c.add(skip);
  }
  // v7.8 10x: semua kartu langsung muncul FACE-DOWN, flip satu-satu.
  // SR ke bawah: cahaya sekitar kartu saja. SSR/UR: cahaya entrance
  // + splash figur selayar sebelum flip selesai. Skip kanan bawah =
  // reveal semua. Pola FGO flip + grid hasil E7/Blue Archive.
  showTenFlip(results){
    const W = SW(this), H = SH(this), land = W > H;
    this._summonPhase = 'ten-flip';
    const rarOf = (r) => r._displayRarity || (r.hero && r.hero.rarity) || r.rarity || 'N';
    const cols = land ? 5 : 2, rows = Math.ceil(results.length / cols);
    const cardW = land ? 132 : 104, cardH = land ? 158 : 124;
    const gapX = land ? 14 : 12, gapY = land ? 14 : 8;
    const gridW = cols * cardW + (cols - 1) * gapX;
    const gridH = rows * cardH + (rows - 1) * gapY;
    const x0 = (W - gridW) / 2 + cardW / 2;
    const y0 = (H - gridH) / 2 + cardH / 2 + (land ? 6 : 10);
    const c = this.add.container(0, 0).setDepth(800);
    c.setName('summon-ten-flip');
    const dim = this.add.rectangle(0, 0, W, H, 0x0b1026, 0.92).setOrigin(0, 0).setInteractive();
    c.add(dim);
    const title = uiText(this, W/2, land ? 34 : 40, T('results'), land ? 20 : 19,
      COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    title.setShadow(0,2,'#000',6,true,true);
    const counter = uiText(this, W/2, H - (land ? 58 : 74), '0 / ' + results.length,
      14, COLORS.text, { origin: 0.5, fontStyle: 'bold' });
    counter.setShadow(0,2,'#000',6,true,true);
    const hint = uiText(this, W/2, H - (land ? 34 : 50), '', 12.5, COLORS.textDim, { origin: 0.5 });
    hint.setShadow(0,2,'#000',6,true,true);
    c.add([title, counter, hint]);
    const state = { total: results.length, flipped: [], entrances: [], done: false,
      cardW, cardH, rarities: results.map(rarOf) };
    this._tenFlip = state;
    this._summonCardSize = { w: cardW, h: cardH, ten: true, grid: cols + 'x' + rows };
    const cards = results.map((r, i) => {
      const x = x0 + (i % cols) * (cardW + gapX);
      const y = y0 + Math.floor(i / cols) * (cardH + gapY);
      const rar = rarOf(r);
      const cont = this.add.container(x, y + 26).setAlpha(0);
      cont.setName('summon-ten-card-' + i);
      // belakang kartu: gradasi violet-navy + mahkota emas + bingkai tipis
      const back = this.add.container(0, 0);
      const bg = this.add.graphics();
      bg.fillGradientStyle(0x2c1a52, 0x241243, 0x120e28, 0x0b1026, 1, 1, 1, 1);
      bg.fillRoundedRect(-cardW/2, -cardH/2, cardW, cardH, 12);
      bg.lineStyle(2, 0xc9a24d, 0.9);
      bg.strokeRoundedRect(-cardW/2 + 3, -cardH/2 + 3, cardW - 6, cardH - 6, 10);
      bg.lineStyle(1, 0x8f86c9, 0.55);
      bg.strokeRoundedRect(-cardW/2 + 9, -cardH/2 + 9, cardW - 18, cardH - 18, 8);
      back.add(bg);
      if (this.textures.exists('icon-crown')){
        const cr = this.add.image(0, -14, 'icon-crown');
        cr.setScale(52 / Math.max(cr.width, cr.height));
        back.add(cr);
      }
      const bt = this.add.text(0, 26, 'HOLLOW\nCROWN', {
        fontFamily: "'Cinzel Decorative', serif", fontSize: '11px',
        color: COLORS.goldLight, align: 'center' }).setOrigin(0.5);
      bt.setShadow(0,2,'#000',5,true,true);
      back.add(bt);
      // depan kartu
      const front = this.add.container(0, 0).setVisible(false);
      const fbg = this.add.graphics();
      fbg.fillStyle(0x182040, 0.98);
      fbg.fillRoundedRect(-cardW/2, -cardH/2, cardW, cardH, 12);
      fbg.lineStyle(2, rarityColorInt(rar), 0.95);
      fbg.strokeRoundedRect(-cardW/2 + 2, -cardH/2 + 2, cardW - 4, cardH - 4, 11);
      front.add(fbg);
      if (r.hero){
        const img = addCardImage(this, 0, -cardH*0.10, r.hero.id, cardW - 8, cardH*0.74);
        front.add(img);
      } else if (r.heroId && this.textures.exists(portraitKey(r.heroId))){
        const img = this.add.image(0, -cardH*0.10, portraitKey(r.heroId));
        img.setScale(Math.min((cardW-14)/img.width, (cardH*0.72)/img.height));
        front.add(img);
      } else if (r.icon && this.textures.exists(r.icon)){
        const img = this.add.image(0, -cardH*0.12, r.icon);
        img.setScale(Math.min(cardW*0.62, cardH*0.55) / Math.max(img.width, img.height));
        front.add(img);
      }
      const grad = this.add.graphics();
      grad.fillGradientStyle(0x0b1026, 0x0b1026, 0x0b1026, 0x0b1026, 0, 0, 0.94, 0.94);
      grad.fillRect(-cardW/2 + 4, cardH*0.16, cardW - 8, cardH*0.34 - 4);
      front.add(grad);
      const nm = this.add.text(0, cardH*0.30, r.hero ? r.hero.name : r.name, {
        fontFamily: "'Cinzel', Georgia, serif", fontSize: '12.5px', fontStyle: 'bold',
        color: COLORS.text, align: 'center', wordWrap: { width: cardW - 12 } }).setOrigin(0.5);
      nm.setShadow(0,2,'#000',5,true,true);
      const rl = this.add.text(0, cardH*0.30 + 19,
        '★'.repeat(RARITY_ORDER.indexOf(rar) + 1) + ' ' + rar, {
        fontFamily: "'Cinzel', Georgia, serif", fontSize: '11px', fontStyle: 'bold',
        color: rarityColor(rar), align: 'center' }).setOrigin(0.5);
      rl.setShadow(0,2,'#000',5,true,true);
      front.add([nm, rl]);
      if (r.isNew){
        const nb = this.add.text(-cardW/2 + 8, -cardH/2 + 8, T('new'), {
          fontFamily: "'Cinzel', Georgia, serif", fontSize: '10px', fontStyle: 'bold',
          color: COLORS.goldLight }).setOrigin(0, 0);
        nb.setShadow(0,2,'#000',5,true,true);
        front.add(nb);
      }
      cont.add([back, front]);
      c.add(cont);
      this.tweens.add({ targets: cont, alpha: 1, y, duration: 380, delay: i * 65, ease: 'Cubic.easeOut' });
      return { cont, back, front, x, y, rar, flipped: false, light: null };
    });
    let timers = [], skipping = false;
    const flipCard = (i, instant, doneCb) => {
      const cd = cards[i];
      if (cd.flipped){ if (doneCb) doneCb(); return; }
      cd.flipped = true;
      state.flipped.push(i);
      counter.setText(state.flipped.length + ' / ' + results.length);
      const high = cd.rar === 'SSR' || cd.rar === 'UR';
      cd.light = this.summonCardLight(cd.x, cd.y, cardW, cardH, cd.rar,
        { particles: high && !instant, compact: true });
      if (cd.light.halo){ c.add(cd.light.halo); c.bringToTop(cd.cont); }
      if (instant){
        cd.back.setVisible(false); cd.front.setVisible(true);
        cd.cont.setScale(1, 1);
        if (doneCb) doneCb();
        return;
      }
      AudioMan.sfx(this, 'sfx-click');
      this.tweens.add({ targets: cd.cont, scaleX: 0, duration: high ? 300 : 200, ease: 'Cubic.easeIn',
        onComplete: () => {
          cd.back.setVisible(false); cd.front.setVisible(true);
          this.tweens.add({ targets: cd.cont, scaleX: 1, duration: high ? 420 : 280, ease: 'Back.easeOut',
            onComplete: () => { if (doneCb) doneCb(); } });
        } });
    };
    const finishAll = () => {
      if (state.done) return;
      state.done = true;
      hint.setText(T('tapContinue'));
      skipBtn.setVisible(false);
    };
    const revealAll = () => {
      if (state.done) return;
      skipping = true;
      timers.forEach(t => { try { t.remove(false); } catch(e){} });
      timers = [];
      cards.forEach((cd, i) => flipCard(i, true));
      finishAll();
    };
    const skipBtn = uiButton(this, W - 66, H - 34, 104, 40,
      HC.lang === 'id' ? 'Lewati ≫' : 'Skip ≫', revealAll,
      { fontSize: 13, fill: 0x27304a, borderColor: 0xc9a24d }).setDepth(860);
    skipBtn.setName('summon-skip-btn');
    const next = (i) => {
      if (skipping || state.done) return;
      if (i >= cards.length){ finishAll(); return; }
      const cd = cards[i];
      const high = cd.rar === 'SSR' || cd.rar === 'UR';
      if (high){
        // cahaya entrance + splash figur selayar, baru flip tuntas
        state.entrances.push(i);
        this._summonPhase = 'ten-entrance-' + cd.rar;
        AudioMan.sfx(this, 'sfx-summon');
        this.tweens.add({ targets: cd.cont, x: cd.x - 3, duration: 55, yoyo: true, repeat: 5 });
        const light = this.summonCardLight(cd.x, cd.y, cardW * 1.6, cardH * 1.6, cd.rar, { particles: true });
        if (light.halo){ c.add(light.halo); c.bringToTop(cd.cont); }
        timers.push(this.time.delayedCall(650, () => {
          if (skipping) return;
          this.summonHeroSplash(results[i], cd.rar, () => {
            if (light.emitter) light.emitter.destroy();
            if (light.halo) light.halo.destroy();
            if (skipping) return;
            flipCard(i, false, () => timers.push(this.time.delayedCall(420, () => next(i + 1))));
          });
          // splash 10x kembali otomatis (tap/Skip mempercepat)
          timers.push(this.time.delayedCall(2400, () => {
            if (this._summonSplashFinish) this._summonSplashFinish();
          }));
        }));
      } else {
        flipCard(i, false, () => timers.push(this.time.delayedCall(300, () => next(i + 1))));
      }
    };
    timers.push(this.time.delayedCall(650 + cards.length * 65, () => next(0)));
    dim.on('pointerdown', () => {
      if (!state.done){ revealAll(); return; }
      AudioMan.sfx(this, 'sfx-click');
      cards.forEach(cd => { if (cd.light && cd.light.emitter) cd.light.emitter.destroy(); });
      this._summoning = false;
      c.destroy(); skipBtn.destroy();
      this.scene.restart({ banner: this.banner, mode: this.summonMode });
    });
  }
  showResultsV49(results, idx){
    const W = SW(this), H = SH(this);
    const c = this.add.container(0, 0).setDepth(800);
    const dim = this.add.rectangle(0, 0, W, H, 0x0b1026, 0.9).setOrigin(0, 0).setInteractive();
    const r = results[idx];
    // v7.8 kartu dikecilkan (Zulfan: 1x kegedean; 10x dicek, lebih
    // kecil lagi pola grid hasil E7/Blue Archive). Aspek sama di
    // portrait/landscape. v7.7: 340x420 portrait, 340x350 landscape.
    const ten49 = results.length > 1, land49 = W > H;
    const cardW = ten49 ? (land49 ? 224 : 240) : (land49 ? 244 : 264);
    const cardH = Math.round(cardW * 1.235);
    const px = (W - cardW)/2, py = (H - cardH)/2 - (land49 ? 20 : 30);
    this._summonCardSize = { w: cardW, h: cardH, ten: ten49, idx };
    c.setName('summon-result-card');
    const cardLight = this.summonCardLight(W/2, py + cardH/2, cardW, cardH, this._summonLightRarity || r.rarity);
    const panel = uiPanel(this, px, py, cardW, cardH, 0x182040, 0.98);
    let art;
    if (r.heroId && this.textures.exists(portraitKey(r.heroId))){
      art = this.add.image(W/2, py + cardH*0.32, portraitKey(r.heroId));
      art.setScale(Math.min((cardW-64)/art.width, (cardH*0.46)/art.height));
    } else {
      art = uiMedallion(this, W/2, py + cardH*0.32, r.icon, '✦', 64, rarityColorInt(r.rarity));
    }
    const nm = uiText(this, W/2, py + cardH*0.63, r.name, 20, COLORS.text, { origin:0.5, fontStyle:'bold', align:'center', wordWrap:{width:cardW-32} });
    const rl = uiText(this, W/2, py + cardH*0.63 + 36, '★'.repeat(RARITY_ORDER.indexOf(r.rarity)+1) + '  ' + r.rarity + ' · ' + r.sub,
      13.5, rarityColor(r.rarity), { origin:0.5, fontStyle:'bold', align:'center', wordWrap:{width:cardW-32} });
    const cnt = uiText(this, W/2, py + cardH + 24, (idx+1) + ' / ' + results.length, 14, COLORS.text, { origin:0.5, fontStyle:'bold' });
    const hint = uiText(this, W/2, py + cardH + 47, T('tapContinue'), 13, COLORS.textDim, { origin:0.5 });
    cnt.setShadow(0,2,'#000',6,true,true); hint.setShadow(0,2,'#000',6,true,true);
    c.add([dim, ...(cardLight.halo ? [cardLight.halo] : []), panel, art, nm, rl, cnt, hint]);
    const flash = this.add.rectangle(0, 0, W, H, 0xffffff, 0.32).setOrigin(0,0).setDepth(900);
    this.tweens.add({ targets: flash, alpha: 0, duration: 480, onComplete: () => flash.destroy() });
    dim.on('pointerdown', () => {
      AudioMan.sfx(this, 'sfx-click');
      if (cardLight.emitter) cardLight.emitter.destroy();
      c.destroy();
      if (idx + 1 < results.length) this.showResultsV49(results, idx + 1);
      else this.scene.restart({ banner: this.banner });
    });
  }
  showResults(results, idx){
    const W = SW(this), H = SH(this);
    const c = this.add.container(0, 0).setDepth(800);
    const dim = this.add.rectangle(0, 0, W, H, 0x0b1026, 0.88).setOrigin(0, 0).setInteractive();
    const r = results[idx];
    const h = r.hero;
    // v7.8 kartu dikecilkan (Zulfan 16 Des 00:31: 1x kegedean, cek 10x
    // juga). v7.7 1x=10x sama besar: 340x460 portrait (87%W),
    // 340x330 landscape gepeng (kepala terpotong, lore menabrak hint).
    // v7.8 aspek sama kedua orientasi, 10x lebih kecil dari 1x.
    const ten = results.length > 1, landR = W > H;
    const cardW = ten ? (landR ? 232 : 248) : (landR ? 252 : 272);
    const cardH = Math.round(cardW * 1.353);
    const px = (W - cardW)/2, py = (H - cardH)/2 - (landR ? 18 : 30);
    this._summonCardSize = { w: cardW, h: cardH, ten, idx };
    c.setName('summon-result-card');
    const cardLight = this.summonCardLight(W/2, py + cardH/2, cardW, cardH, this._summonLightRarity || h.rarity);
    const panel = uiPanel(this, px, py, cardW, cardH, 0x182040, 0.98);
    const img = addCardImage(this, W/2, py + cardH/2, h.id, cardW - 8, cardH - 8);
    const dimSum = this.add.graphics();
    dimSum.fillGradientStyle(0x0b1026,0x0b1026,0x0b1026,0x0b1026,0.55,0.55,0.92,0.92);
    dimSum.fillRect(px + 4, py + cardH*0.50, cardW - 8, cardH*0.50 - 4);
    const dimTop = this.add.graphics();
    dimTop.fillGradientStyle(0x0b1026,0x0b1026,0x0b1026,0x0b1026,0.75,0.75,0,0);
    dimTop.fillRect(px + 4, py + 4, cardW - 8, 64);
    const badge = this.add.text(W/2, py + 24, r.isNew ? T('new') : (r.starAfter > r.starBefore
      ? (HC.lang==='id'?'DUPLIKAT → STAR NAIK':'DUPLICATE → STAR UP')
      : ((HC.lang==='id'?'STAR PENUH +':'STAR MAX +') + (r.fragments || 0) + '◆')), { fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '16px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0.5);
    const nm = this.add.text(W/2, py + cardH*0.615, heroFullName(h.id), { fontFamily: 'Cinzel, Georgia, serif',
      fontSize: (ten ? '18px' : '20px'), fontStyle: 'bold', color: COLORS.text, align:'center', wordWrap:{width:cardW-30} }).setOrigin(0.5, 0.5);
    const rl = this.add.text(W/2, py + cardH*0.615 + 27, h.rarity + ' · ' + h.class,
      { fontFamily: 'Cinzel, Georgia, serif', fontSize: '14.5px', fontStyle: 'bold', color: rarityColor(h.rarity) }).setOrigin(0.5, 0.5);
    const el = this.add.text(W/2, py + cardH*0.615 + 48, '◆ ' + h.element.toUpperCase(),
      { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13px', fontStyle: 'bold', color: elemColor(h.element) }).setOrigin(0.5, 0.5);
    const Lsum = loreOf(h.id);
    const loreSum = this.add.text(W/2, py + cardH*0.615 + 64,
      r.isNew
        ? (Lsum ? ('⌂ ' + (HC.lang === 'id' ? Lsum.origin_id : Lsum.origin_en)
          + '\n' + (HC.lang === 'id' ? 'Ambisi: ' : 'Ambition: ')
          + (HC.lang === 'id' ? Lsum.ambition_id : Lsum.ambition_en)) : '')
        : (r.starAfter > r.starBefore
          ? ((HC.lang === 'id' ? 'Duplikat dipakai: Star ' : 'Duplicate used: Star ')
            + '★'.repeat(r.starAfter) + '☆'.repeat(Math.max(0, r.starCap - r.starAfter))
            + '\nATK/HP +' + Math.round((STAR_PCT[h.rarity]||0.03)*r.starAfter*100) + '%'
            + ' · +' + (r.dawnGain||0) + ' ◆ Fajar')
          : ((HC.lang === 'id' ? 'Star penuh → Fragmen ' : 'Star max → ')
            + h.name.split(' ')[0] + ' +' + (r.fragments || 0) + '◆'
            + '\n' + (HC.lang === 'id' ? 'Total fragmen hero ini: ' : 'This hero\u2019s fragments: ')
            + (r.fragmentTotal || 0) + '◆ · +' + (r.dawnGain||0) + ' ◆ Fajar'
            + '\n' + (HC.lang === 'id' ? 'Pakai untuk Imprint di tab POWER, atau tukar jadi Fragmen Fajar.'
                                       : 'Spend on Imprint in POWER, or convert to Dawn Fragments.'))),
      { fontFamily: 'Cinzel, Georgia, serif', fontSize: '10.5px', fontStyle: 'italic',
        color: COLORS.textDim, align: 'center', wordWrap: { width: cardW - 34 } }).setOrigin(0.5, 0);
    // v7.8 hitungan + hint di BAWAH kartu (dulu di dalam kartu menabrak lore)
    const cnt = this.add.text(W/2, py + cardH + 24, (idx + 1) + ' / ' + results.length,
      { fontFamily: 'Cinzel, Georgia, serif', fontSize: '14px', fontStyle: 'bold', color: COLORS.text }).setOrigin(0.5, 0.5);
    const hint = this.add.text(W/2, py + cardH + 47, T('tapContinue'),
      { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13px', color: COLORS.textDim }).setOrigin(0.5, 0.5);
    cnt.setShadow(0,2,'#000',6,true,true); hint.setShadow(0,2,'#000',6,true,true);
    c.add([dim, ...(cardLight.halo ? [cardLight.halo] : []), panel, img, dimSum, dimTop, badge, nm, rl, el, loreSum, cnt, hint]);
    c.add(addStarRow(this, px + cardW - 14, py + 52, h.id, 17, r.starAfter || 0));
    const flash = this.add.rectangle(0, 0, W, H, 0xffffff, 0.32).setOrigin(0, 0).setDepth(900);
    this.tweens.add({ targets: flash, alpha: 0, duration: 480, ease: 'Sine.easeOut',
      onComplete: () => flash.destroy() });
    // animasi muncul: flip kartu gacha
    c.setAlpha(0);
    this.tweens.add({ targets: c, alpha: 1, duration: 220 });
    const imgScX = img.scaleX;
    img.setScale(imgScX * 0.08, img.scaleY); // flip kartu gacha
    this.tweens.add({ targets: img, scaleX: imgScX, duration: 560, delay: 160, ease: 'Back.easeOut' });
    [badge, nm, rl, el, loreSum].forEach((o, i) => {
      o.setAlpha(0);
      this.tweens.add({ targets: o, alpha: 1, duration: 320, delay: 420 + i * 90 });
    });
    const advance = () => {
      AudioMan.sfx(this, 'sfx-click');
      if (cardLight.emitter) cardLight.emitter.destroy();
      c.destroy();
      if (idx + 1 < results.length) this.showResults(results, idx + 1);
      else this.scene.restart({ banner: 'hero' });
    };
    dim.on('pointerdown', advance);
  }
}

/* ============================ ShopScene ================================= */
class ShopScene extends Phaser.Scene {
  constructor(){ super('Shop'); }
  create(data){
    HC.scene = this;
    ensureSave();
    const W = SW(this), H = SH(this);
    const tab = (data && data.tab) || 'consumables';
    const page = (data && data.page) || 0;
    uiSceneBg(this);
    if (this.textures.exists('bg/hub')){ const sb = uiCover(this, 'bg/hub'); sb.setAlpha(0.35); uiDim(this, 0.45); }
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-explore');
    uiText(this, W/2 + (LAND(this)?0:44), 68, T('shop'), 24, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    // tab
    const landShop = LAND(this);
    const listX = landShop ? W*0.27 : 16, listW = landShop ? W*0.70 : W-32;
    if (landShop && this.textures.exists('dyn-mira')){
      const npc=this.add.image(W*0.125,H-8,'dyn-mira').setTint(0xdbe4ff).setOrigin(0.5,1).setDepth(2); npc.setScale(H*0.62/npc.height);
      const nsh=this.add.graphics().setDepth(1.5); softContactShadow(nsh,W*0.125,H-6,npc.width*npc.scaleX*0.9);
      uiText(this,W*0.125,H*0.30,HC.lang==='id'?'Penjaga Toko':'Shopkeeper',12,COLORS.goldLight,{origin:0.5,fontStyle:'bold'}).setDepth(3).setShadow(0,2,'#000',4,true,true);
    }
    const shopTabs = [
      ['consumables', T('consumables')], ['gear', T('gearTab')],
      ['material', HC.lang==='id'?'Material':'Materials'],
      ['exclusive', 'Exclusive'], ['spirit', HC.lang==='id'?'Roh':'Spirits'],
      ['exchange', HC.lang==='id'?'Tukar ◆':'Exchange ◆'],
    ];
    const tabW2 = (listW - 24) / shopTabs.length;
    shopTabs.forEach(([key, label], i) => {
      uiButton(this, listX + tabW2*i + tabW2/2, 120, tabW2 - 6, 40, label,
        () => this.scene.restart({ tab: key, page: 0 }),
        { fontSize: landShop ? 12.5 : 10, fill: tab === key ? 0x2a3560 : 0x27304a });
    });
    const top = 156;
    if (tab === 'consumables'){
      const allItems = HC.tuning.shop.consumables;
      const pc = 0;
      const shopScroll = makeVScroll(this, listX, top, listW, H - top - 14,
        allItems.length * 92 + 8, 'shop-scroll');
      this._shopScroll = shopScroll;
      allItems.forEach((it, i) => {
        const y = i * 92;
        const rowObjs = [uiPanel(this, 0, y, listW, 80)];
        const iconKey = { potion:'item2-potion', ether:'item2-ether', feather:'item2-feather', potion2:'item2-elixir', elixir:'item2-elixir' }[it.id] || it.icon;
        rowObjs.push(uiMedallion(this, 42, y + 40, iconKey, '✦', 24));
        rowObjs.push(uiText(this, 78, y + 18, HC.lang === 'id' ? it.name_id : it.name_en, 16, COLORS.text, { fontStyle: 'bold', wordWrap: { width: listW - 186 } }));
        rowObjs.push(uiText(this, 78, y + 42, HC.lang === 'id' ? it.desc_id : it.desc_en, 12.5, COLORS.textDim, { wordWrap: { width: listW - 186 } }));
        // kolom kanan: harga di atas tombol, jumlah dimiliki di bawah — tidak ada
        // yang berjalan di bawah tombol BELI lagi.
        rowObjs.push(uiText(this, listW - 66, y + 12, '● ' + it.price_gold + ' ' + T('gold'), 13, '#ffd54f', { origin: 0.5, fontStyle: 'bold' }));
        rowObjs.push(uiText(this, listW - 66, y + 68, T('owned') + ': ' + (HC.save.inv[it.id] || 0), 11, COLORS.textDim, { origin: 0.5 }));
        rowObjs.push(uiButton(this, listW - 66, y + 41, 92, 36, T('bought') === 'Terbeli!' ? 'Beli' : 'Buy', () => {
          if (HC.save.gold < it.price_gold){ uiToast(this, T('notEnoughGold')); return; }
          HC.save.gold -= it.price_gold;
          HC.save.inv[it.id] = (HC.save.inv[it.id] || 0) + 1;
          HC.save.stats.goldSpent += it.price_gold;
          HC.save.stats.shopBuys++;
          persist(); AudioMan.sfx(this, 'sfx-coin');
          this.scene.restart({ tab: 'consumables', page: pc });
        }, { fontSize: 13.5, fill: 0x4a2a7a, borderColor: 0xc9a24d }));
        shopScroll.c.add(rowObjs);
      });
    } else if (tab === 'material' || tab === 'spirit' || tab === 'exclusive' || tab === 'exchange'){
      // daftar generik item v4.9 + exclusive harian deterministik
      let rows = [];
      if (tab === 'material'){
        rows = ITEMS_V49.filter(i => i.kind === 'upgrade' || i.kind === 'ticket')
          .filter(i => i.price_gold || i.price_gems)
          .map(d => ({ icon:d.icon, rarity:d.rarity, name:itemNameV49(d),
            desc:(HC.lang==='id'?d.desc_id:d.desc_en) + (materialSource(d.id) ? ' · Drop: ' + materialSource(d.id) : ''), owned:itemCountV49(d.id),
            priceGold:d.price_gold || 0, priceGems:d.price_gems || 0,
            buy:() => grantItemV49(d.id, 1) }));
      } else if (tab === 'exchange'){
        // v5.5 tukar Fragmen Fajar (umum, dari konversi fragmen hero)
        const dawnBal = itemCountV49('dawn-fragment');
        const exRow = (icon, rarity, name, desc, owned, priceFrag, buy) =>
          ({ icon, rarity, name, desc, owned, priceGold:0, priceGems:0, priceFrag, buy });
        rows = [
          exRow('item2-fragment','SSR', HC.lang==='id'?'Fragmen Fajar':'Dawn Fragments',
            HC.lang==='id'?'Saldo fragmen umum kamu. 10 fragmen hero = 1 Fajar (tab KUAT hero).'
                         :'Your generic fragment balance. 10 hero fragments = 1 Dawn (hero POWER tab).',
            dawnBal, 0, null),
          exRow('item2-tome','SR', HC.lang==='id'?'Kitab Latihan ×1':'Training Tome ×1',
            '+500 XP hero', itemCountV49('xp-tome-m'), 5, () => grantItemV49('xp-tome-m', 1)),
          exRow('item2-gear-stone','SR', HC.lang==='id'?'Batu Tempa ×2':'Forge Stone ×2',
            HC.lang==='id'?'Upgrade equipment & exclusive':'Equipment & exclusive upgrade',
            itemCountV49('gear-stone'), 5, () => grantItemV49('gear-stone', 2)),
          exRow('item2-spirit-essence','SR', HC.lang==='id'?'Esensi Roh ×2':'Spirit Essence ×2',
            HC.lang==='id'?'Upgrade roh +2 level':'Level up spirits +2',
            itemCountV49('spirit-essence'), 10, () => grantItemV49('spirit-essence', 2)),
          exRow('item2-exclusive-shard','SSR', HC.lang==='id'?'Serpih Exclusive ×1':'Exclusive Shard ×1',
            HC.lang==='id'?'Upgrade item exclusive':'Upgrade exclusive items',
            itemCountV49('exclusive-shard'), 10, () => grantItemV49('exclusive-shard', 1)),
          exRow('icon2-diamond','SSR', HC.lang==='id'?'Gems ×30':'Gems ×30',
            HC.lang==='id'?'Untuk summon berikutnya':'For your next summon',
            HC.save.gems, 20, () => { HC.save.gems += 30; }),
        ];
      } else if (tab === 'spirit'){
        rows = [
          { icon:'item2-spirit-essence', rarity:'SR', name:HC.lang==='id'?'Esensi Roh ×3':'Spirit Essence ×3',
            desc:HC.lang==='id'?'Upgrade roh +3 level':'Level up spirits +3', owned:itemCountV49('spirit-essence'),
            priceGold:600, priceGems:0, buy:() => grantItemV49('spirit-essence', 3) },
          { icon:'spirit2-crown-phoenix', rarity:'SSR', name:HC.lang==='id'?'Summon Roh ×1':'Spirit Summon ×1',
            desc:HC.lang==='id'?'Roh acak R sampai UR':'Random R to UR spirit', owned:(HC.save.spiritsInv||[]).length,
            priceGold:0, priceGems:90, buy:() => { const r = doSummonBannerFree('spirit'); return r; } },
          { icon:'item2-exclusive-shard', rarity:'SSR', name:HC.lang==='id'?'Serpih Exclusive':'Exclusive Shard',
            desc:HC.lang==='id'?'Upgrade item exclusive':'Upgrade exclusive items', owned:itemCountV49('exclusive-shard'),
            priceGold:0, priceGems:60, buy:() => grantItemV49('exclusive-shard', 1) },
        ];
      } else {
        // exclusive harian: 3 hero deterministik dari tanggal UTC
        const daySeed = Math.floor(Date.now() / 86400000);
        const pool = [...HC.heroes].sort((a,b) => a.id.localeCompare(b.id));
        for (let k = 0; k < 3; k++){
          const h = pool[(daySeed * 7 + k * 37) % pool.length];
          const d = exclusiveDef(h.id);
          const price = { N:240, R:600, SR:1400, SSR:3200, UR:0 }[h.rarity];
          rows.push({ icon:'item2-exclusive-card', rarity:h.rarity, name:exclusiveName(d),
            desc:(HC.lang==='id'?'Exclusive ':'Exclusive for ') + h.name + ' · ' + d.stat.toUpperCase() + ' +' + Math.round(d.pct*100) + '%',
            owned:(HC.save.exclusiveInv||[]).filter(x=>x.heroId===h.id).length,
            priceGold:price, priceGems:h.rarity==='UR'?180:0,
            buy:() => grantExclusive(h.id) });
        }
        rows.push({ icon:'item2-exclusive-shard', rarity:'SSR', name:HC.lang==='id'?'Serpih Exclusive':'Exclusive Shard',
          desc:HC.lang==='id'?'Upgrade item exclusive':'Upgrade exclusive items', owned:itemCountV49('exclusive-shard'),
          priceGold:0, priceGems:60, buy:() => grantItemV49('exclusive-shard', 1) });
      }
      const pg = 0;
      const shopScrollG = makeVScroll(this, listX, top, listW, H - top - 14,
        rows.length * 92 + 8, 'shop-scroll');
      this._shopScroll = shopScrollG;
      rows.forEach((r, i) => {
        const y = i * 92;
        const rowObjs = [uiPanel(this, 0, y, listW, 80)];
        rowObjs.push(uiMedallion(this, 42, y + 40, r.icon, '✦', 24, rarityColorInt(r.rarity)));
        rowObjs.push(uiText(this, 78, y + 18, r.name, 15, rarityColor(r.rarity), { fontStyle:'bold', wordWrap:{width:listW-186} }));
        rowObjs.push(uiText(this, 78, y + 42, r.desc, 12.5, COLORS.textDim, { wordWrap:{width:listW-186} }));
        rowObjs.push(uiText(this, listW - 66, y + 12,
          r.priceFrag ? '◆ ' + r.priceFrag + ' ' + (HC.lang==='id'?'Fajar':'Dawn')
          : r.priceGems ? '◆ ' + r.priceGems + ' ' + T('gems') : '● ' + r.priceGold + ' ' + T('gold'),
          13, (r.priceGems || r.priceFrag) ? COLORS.goldLight : '#ffd54f', { origin:0.5, fontStyle:'bold' }));
        rowObjs.push(uiText(this, listW - 66, y + 68, T('owned') + ': ' + r.owned, 11, COLORS.textDim, { origin:0.5 }));
        rowObjs.push(uiButton(this, listW - 66, y + 41, 92, 36,
          r.priceFrag ? (HC.lang==='id'?'Tukar':'Exchange') : (HC.lang==='id'?'Beli':'Buy'), () => {
          if (!r.buy) return;
          if (r.priceFrag){
            if (!spendItemV49('dawn-fragment', r.priceFrag)){
              uiToast(this, (HC.lang==='id'?'Fragmen Fajar kurang: ':'Not enough Dawn Fragments: ')
                + itemCountV49('dawn-fragment') + '/' + r.priceFrag); return; }
            HC.save.stats.fragmentExchanges = (HC.save.stats.fragmentExchanges || 0) + 1;
          } else if (r.priceGems){
            if (HC.save.gems < r.priceGems){ uiToast(this, T('notEnoughGems')); return; }
            HC.save.gems -= r.priceGems;
          } else {
            if (HC.save.gold < r.priceGold){ uiToast(this, T('notEnoughGold')); return; }
            HC.save.gold -= r.priceGold; HC.save.stats.goldSpent += r.priceGold;
          }
          const got = r.buy();
          HC.save.stats.shopBuys++;
          persist(); AudioMan.sfx(this, 'sfx-coin');
          if (got && got.name) uiToast(this, got.name + ' (' + got.rarity + ')');
          this.scene.restart({ tab, page: pg });
        }, { fontSize:13.5, fill:0x4a2a7a, borderColor:0xc9a24d, disabled: !r.buy }));
        shopScrollG.c.add(rowObjs);
      });
    } else {
      const gear = HC.tuning.equipment.items;
      const p = 0;
      const shopScrollEq = makeVScroll(this, listX, top, listW, H - top - 14,
        gear.length * 92 + 8, 'shop-scroll');
      this._shopScroll = shopScrollEq;
      gear.forEach((g, i) => {
        const y = i * 92;
        const rowObjs = [uiPanel(this, 0, y, listW, 80)];
        const slotKey = gearTextureKey(this, g.id, g.slot);
        rowObjs.push(uiMedallion(this, 42, y + 40, slotKey, '⬡', 24, rarityColorInt(g.rarity)));
        rowObjs.push(uiText(this, 78, y + 18, gearName(g), 15, rarityColor(g.rarity), { fontStyle: 'bold', wordWrap: { width: listW - 186 } }));
        const statsTxt = [g.atk ? 'ATK +' + g.atk : '', g.def ? 'DEF +' + g.def : '', g.spd ? 'SPD +' + g.spd : ''].filter(Boolean).join('  ');
        rowObjs.push(uiText(this, 78, y + 42, g.slot.toUpperCase() + ' · ' + g.set + ' set · ' + statsTxt, 12.5, COLORS.textDim, { wordWrap: { width: listW - 186 } }));
        const price = HC.tuning.shop.gear_price_by_rarity[g.rarity];
        const priceTxt = price.gems ? '◆ ' + price.gems + ' ' + T('gems') : '● ' + price.gold + ' ' + T('gold');
        rowObjs.push(uiText(this, listW - 66, y + 12, priceTxt, 13, price.gems ? COLORS.goldLight : '#ffd54f', { origin: 0.5, fontStyle: 'bold' }));
        rowObjs.push(uiText(this, listW - 66, y + 68, T('owned') + ': ' + HC.save.gearInv.filter(x => x.id === g.id).length, 11, COLORS.textDim, { origin: 0.5 }));
        rowObjs.push(uiButton(this, listW - 66, y + 41, 92, 36, HC.lang === 'id' ? 'Beli' : 'Buy', () => {
          if (price.gems){
            if (HC.save.gems < price.gems){ uiToast(this, T('notEnoughGems')); return; }
            HC.save.gems -= price.gems;
          } else {
            if (HC.save.gold < price.gold){ uiToast(this, T('notEnoughGold')); return; }
            HC.save.gold -= price.gold;
            HC.save.stats.goldSpent += price.gold;
          }
          HC.save.gearInv.push({ uid: HC.save.gearUidSeq++, id: g.id, lvl: 0 });
          HC.save.stats.shopBuys++;
          if (g.rarity === 'UR') HC.save.stats.shopUrBuys++;
          persist(); AudioMan.sfx(this, 'sfx-coin');
          this.scene.restart({ tab: 'gear', page: p });
        }, { fontSize: 13.5, fill: 0x4a2a7a, borderColor: 0xc9a24d }));
        shopScrollEq.c.add(rowObjs);
      });
    }
  }
}

/* ========================== EquipmentScene ============================== */
class EquipmentScene extends Phaser.Scene {
  constructor(){ super('Equipment'); }
  create(data){
    HC.scene = this;
    ensureSave();
    const W = SW(this), H = SH(this);
    const heroId = (data && data.heroId) || HC.save.party[0];
    const from = (data && data.from) || 'Hub';
    const fromData = (data && data.fromData) || {};
    const selSlot = (data && data.slot) || null;
    uiSceneBg(this);
    const backScene = from === 'HeroDetail' ? 'HeroDetail' : from === 'Bag' ? 'Bag' : 'Hub';
    uiTopBar(this, { back: backScene,
      backData: from === 'HeroDetail' ? fromData : {} });
    AudioMan.ensureMusic(this, 'music-hub');
    const hero = heroDef(heroId);
    const ownedIds = Object.keys(HC.save.owned);
    const hIdx = Math.max(0, ownedIds.indexOf(heroId));
    uiText(this, W/2, 68, T('equipment'), 24, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    // pemilih hero: daftar chip scroll vertikal (tanpa tombol geser)
    uiText(this, W/2, 104, hero.name + ' · Lv' + HC.save.owned[heroId].lvl, 18, COLORS.text, { origin: 0.5, fontStyle: 'bold' });
    {
      const chipScroll = makeVScroll(this, W/2 - 260, 122, 520, 40, Math.ceil(ownedIds.length / 6) * 40, 'equipment-hero-scroll');
      ownedIds.forEach((id, i) => {
        const hd = heroDef(id) || {};
        const b = uiButton(this, 46 + (i % 6) * 86, 20 + Math.floor(i / 6) * 40, 80, 34,
          hd.name || id, () => this.scene.restart({ heroId: id, from, fromData }),
          { fontSize: 11, fill: id === heroId ? 0x4a2a7a : 0x17121f });
        chipScroll.c.add(b);
      });
    }
    // slot
    const slots = ['weapon','armor','helm','acc'];
    const slotIcon = { weapon: 'icon-sword', armor: 'icon-armor', helm: 'icon-helm', acc: 'item2-relic-shard' };
    const slotName = { weapon: 'Weapon', armor: 'Armor', helm: 'Helm', acc: 'Accessory' };
    const land = LAND(this);
    const slotCols = land ? 2 : 1;
    const slotW = land ? (W - 40) / 2 : W - 32;
    // Polish: landscape slotStep 76 + panel 70 (dulu 88/80) — konten
    // Equipment (slot + gear + relik) tidak muat di H=510, baris relik
    // terpotong di tepi bawah. Portrait tetap 88/80.
    const slotStep = land ? 76 : 88;
    const slotPanelH = land ? 70 : 80;
    let y = 140;
    slots.forEach((slot, si) => {
      const col = si % slotCols, row = Math.floor(si / slotCols);
      const px2 = 16 + col * (slotW + 8);
      const py2 = y + row * slotStep;
      uiPanel(this, px2, py2, slotW, slotPanelH);
      const eq = HC.save.equipped[heroId] || {};
      const inst = eq[slot] ? HC.save.gearInv.find(g => g.uid === eq[slot]) : null;
      const def = inst ? gearDef(inst.id) : null;
      // Polish: offset konten slot di landscape (panel 70px, dulu 80) —
      // nama +18/gear +42/stat +62 membuat baris stat (y+62..73,5)
      // menabrak tepi bawah panel 70px. Landscape: +16/+38/+56.
      uiMedallion(this, px2 + 24, py2 + slotPanelH / 2, def ? gearTextureKey(this, def.id, slot) : slotIcon[slot], '⬡', 21, def ? rarityColorInt(def.rarity) : null);
      uiText(this, px2 + 50, py2 + (land ? 16 : 18), slotName[slot], 12, COLORS.textDim);
      if (def){
        uiText(this, px2 + 50, py2 + (land ? 38 : 42), gearName(def) + ' +' + inst.lvl, 15, rarityColor(def.rarity), { fontStyle: 'bold' });
        const gm = gearStatMult({ rarity: def.rarity, lvl: inst.lvl });
        const statsTxt = [def.atk ? 'ATK +' + Math.round(def.atk * gm) : '',
          def.def ? 'DEF +' + Math.round(def.def * gm) : '',
          def.spd ? 'SPD +' + Math.round(def.spd * gm) : ''].filter(Boolean).join('  ');
        // Reforging: substat tampil di baris stat gear (bila ada). Bila
        // ada substat, nama set diganti substat ("ATK +25 · ✦ ATK +4%") —
        // baris penuh ("ATK +25 · DAWN SET · ✦ ATK +4%") tidak muat di
        // ruang 130px sampai tombol Upgrade; nama set tetap terlihat di
        // daftar gear di bawah + tab STAT HeroDetail. Truncasi '…' sebagai
        // pengaman terakhir untuk gear multi-stat + substat.
        const fullStat = inst.sub
          ? statsTxt + ' · ' + gearSubstatText(inst)
          : statsTxt + ' · ' + def.set + ' set';
        const maxStatChars = Math.max(12, Math.floor((slotW - 228) / 5.2));
        const statTxt = fullStat.length > maxStatChars ? fullStat.slice(0, maxStatChars - 1) + '…' : fullStat;
        uiText(this, px2 + 50, py2 + (land ? 56 : 62), statTxt, 11.5, COLORS.textDim);
        const cost = inst.lvl < MAX_GEAR_LVL ? HC.tuning.equipment.upgrade_cost_gold_by_level[inst.lvl + 1] : null;
        // Polish: tombol Upgrade pindah ke slotW-132 (dulu slotW-96) —
        // tombol 92px dan Lepas 76px tumpang tindih 28px ("MAKS" tertutup
        // "LEPAS" di dua orientasi). Jarak antar tombol kini 8px. Font
        // 10.5 supaya "Tingkatkan 240g" muat di 92px.
        uiButton(this, px2 + slotW - 132, py2 + 40, 92, 38, cost == null ? T('maxed') : T('upgrade') + ' ' + cost + 'g',
          () => {
            if (cost == null) return;
            if (HC.save.gold < cost){ uiToast(this, T('notEnoughGold')); return; }
            HC.save.gold -= cost; inst.lvl++;
            HC.save.stats.upgrades++; HC.save.stats.goldSpent += cost;
            persist(); AudioMan.sfx(this, 'sfx-coin');
            this.scene.restart({ heroId, from, fromData, slot });
          }, { fontSize: 10.5, disabled: cost == null });
        uiButton(this, px2 + slotW - 40, py2 + 40, 76, 38, T('unequip'), () => {
          delete HC.save.equipped[heroId][slot]; persist();
          this.scene.restart({ heroId, from, fromData, slot });
        }, { fontSize: 11.5 });
        // Reforging: ketuk area nama/stat gear (kiri tombol Upgrade/Lepas)
        // → modal Reforge gear ini (pola relik: zona ketuk di baris relik).
        const rz = this.add.zone(px2, py2, Math.max(120, slotW - 190), slotPanelH).setOrigin(0, 0).setInteractive();
        rz.input.cursor = 'pointer';
        rz.on('pointerdown', () => {
          AudioMan.sfx(this, 'sfx-click');
          showReforgeModal(this, inst, () => this.scene.restart({ heroId, from, fromData, slot }));
        });
      } else {
        uiText(this, px2 + 50, py2 + 42, T('empty'), 15, COLORS.textDim);
        uiButton(this, px2 + slotW - 76, py2 + 40, 140, 38, T('equip'), () => {
          this.scene.restart({ heroId, from, fromData, slot });
        }, { fontSize: 12.5 });
      }
    });
    y = y + Math.ceil(slots.length / slotCols) * slotStep;
    // daftar gear untuk slot terpilih (atau slot pertama yang kosong)
    const listSlot = selSlot || slots.find(s2 => !(HC.save.equipped[heroId] || {})[s2]) || 'weapon';
    uiText(this, 16, y + 4, T('gearTab') + ' · ' + slotName[listSlot] + ' — ' + T('reforgeHint'),
      13.5, COLORS.goldLight, { fontStyle: 'bold' });
    y += land ? 26 : 30;
    const cands = HC.save.gearInv.filter(g => {
      const d = gearDef(g.id); return d && d.slot === listSlot;
    });
    // Polish: kandidat gear yang tampil — portrait 3 (dulu 4), landscape 1
    // (dulu 2); baris kandidat 40px di landscape (dulu 46). Bersama slot
    // yang dipadatkan, seluruh konten Equipment kini muat di H=510 maupun
    // H=844 tanpa baris relik terpotong di tepi bawah.
    const maxCand = land ? 1 : 3;
    const candRowH = land ? 40 : 46;
    if (!cands.length) uiText(this, 16, y + 14, T('none') + ' — ' + (HC.lang === 'id' ? 'beli di Toko' : 'buy at the Shop'), 13, COLORS.textDim);
    cands.slice(0, maxCand).forEach((inst, i) => {
      const d = gearDef(inst.id);
      const gy = y + i * candRowH;
      uiPanel(this, 16, gy, W - 32, candRowH - 6, 0x1f2a52, 0.9);
      const holder = Object.keys(HC.save.equipped).find(hid => (HC.save.equipped[hid] || {})[listSlot] === inst.uid);
      uiText(this, 30, gy + 20, gearName(d) + ' +' + inst.lvl + (inst.sub ? '  ' + gearSubstatText(inst) : ''), 14, rarityColor(d.rarity), { fontStyle: 'bold' });
      uiText(this, W/2, gy + 20, holder ? (HC.lang === 'id' ? 'Dipakai: ' : 'Worn by: ') + heroDef(holder).name : '', 12, COLORS.textDim, { origin: 0.5 });
      // Reforging: ketuk nama gear di daftar ini → modal Reforge (gear yang
      // belum terpasang pun bisa di-reforge dari sini).
      const cz = this.add.zone(16, gy, Math.max(120, W - 32 - 180), candRowH - 6).setOrigin(0, 0).setInteractive();
      cz.input.cursor = 'pointer';
      cz.on('pointerdown', () => {
        AudioMan.sfx(this, 'sfx-click');
        showReforgeModal(this, inst, () => this.scene.restart({ heroId, from, fromData, slot: listSlot }));
      });
      uiButton(this, W - 70, gy + (candRowH - 6) / 2, 100, land ? 30 : 32, T('equip'), () => {
        if (holder) delete HC.save.equipped[holder][listSlot];
        if (!HC.save.equipped[heroId]) HC.save.equipped[heroId] = {};
        HC.save.equipped[heroId][listSlot] = inst.uid;
        persist(); AudioMan.sfx(this, 'sfx-click');
        this.scene.restart({ heroId, from, fromData, slot: listSlot });
      }, { fontSize: 12 });
    });
    if (cands.length > maxCand)
      uiText(this, 16, y + maxCand * candRowH + 2, '+' + (cands.length - maxCand) + ' ' + (HC.lang === 'id' ? 'lagi di tas' : 'more in bag'), 12, COLORS.textDim);
    // Reforging (10 Des 2026): bila baris "+N lagi di tas" tampil, beri
    // jarak ekstra sebelum seksi relik — sebelumnya baris itu (y+94) dan
    // header relik (y+100) hanya terpaut 6px dan teksnya bertabrakan di
    // landscape 907×510 (ditemukan di screenshot rf-10 run3).
    y += Math.max(1, Math.min(maxCand, cands.length)) * candRowH + (cands.length > maxCand ? (land ? 20 : 26) : 8);
    // relik — level (+0..+3) tampil di nama, efek tampil pada level saat ini;
    // ketuk baris relik (bukan tombol Pasang/Lepas) → modal detail + upgrade.
    uiText(this, 16, y, T('relics') + ' (' + HC.save.relics.length + ')', 13.5, COLORS.goldLight, { fontStyle: 'bold' });
    this.add.text(W - 16, y + 8, T('relicTapHint'), { fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '11px', color: COLORS.textDark }).setOrigin(1, 0.5);
    y += land ? 20 : 24;
    // Polish: baris relik 42px di landscape (dulu 46), panel 38px — dua
    // baris relik + "+N lagi" kini muat di H=510 (berakhir ~496).
    const rRowH2 = land ? 42 : 46;
    const rPanelH = land ? 38 : 40;
    if (!HC.save.relics.length) uiText(this, 16, y, T('noRelic') + ' — ' + (HC.lang === 'id' ? 'menangkan stage 1-6, 1-7, 1-8, 1-10, 1-11, 1-B' : 'win stages 1-6, 1-7, 1-8, 1-10, 1-11, 1-B'), 12.5, COLORS.textDim);
    HC.save.relics.slice(0, 2).forEach((rid, i) => {
      const rd = relicDef(rid);
      const ry = y + i * rRowH2;
      uiPanel(this, 16, ry, W - 32, rPanelH, 0x1f2a52, 0.9);
      // Polish: efek di landscape di y+26 (dulu +27) + panel 38px —
      // baris efek (y+27..38,5) menabrak tepi bawah panel 36px.
      uiText(this, 30, ry + (land ? 10 : 12), relicName(rd) + ' +' + relicLevel(rid), 14, COLORS.goldLight, { fontStyle: 'bold' });
      uiText(this, 30, ry + (land ? 26 : 30), relicEffectTextAt(rd, relicLevel(rid)), 11.5, COLORS.textDim);
      // zona ketuk: baris relik (di kiri tombol Pasang/Lepas) → modal upgrade
      const rz = this.add.zone(16, ry, W - 32 - 116, rPanelH).setOrigin(0, 0).setInteractive();
      rz.input.cursor = 'pointer';
      rz.on('pointerdown', () => {
        AudioMan.sfx(this, 'sfx-click');
        showRelicUpgradeModal(this, rid, () => this.scene.restart({ heroId, from, fromData, slot: listSlot }));
      });
      const holder = Object.keys(HC.save.relicEquipped).find(hid => HC.save.relicEquipped[hid] === rid);
      uiButton(this, W - 70, ry + rPanelH / 2, 100, land ? 30 : 32, holder === heroId ? T('unequip') : T('equip'), () => {
        if (holder === heroId) delete HC.save.relicEquipped[heroId];
        // D6: satu relik hanya boleh dipakai satu hero — samakan dengan gear:
        // lepas dulu dari pemakai lama sebelum dipasang ke hero ini.
        else { if (holder) delete HC.save.relicEquipped[holder]; HC.save.relicEquipped[heroId] = rid; HC.save.stats.relicsEquipped++; }
        persist(); this.scene.restart({ heroId, from, fromData, slot: listSlot });
      }, { fontSize: 12 });
    });
    if (HC.save.relics.length > 2)
      uiText(this, 16, y + 2 * rRowH2 + 2, '+' + (HC.save.relics.length - 2) + ' ' + (HC.lang === 'id' ? 'relik lagi' : 'more relics'), 12, COLORS.textDim);
  }
}

/* ============================ QuestsScene =============================== */
class QuestsScene extends Phaser.Scene {
  constructor(){ super('Quests'); }
  create(data){
    this.time.delayedCall(30, () => scrollifyList(this, 148));
    HC.scene = this;
    ensureSave();
    questResetIfNeeded();
    const W = SW(this), H = SH(this);
    const tab = (data && data.tab) || 'quests';
    const page = (data && data.page) || 0;
    uiSceneBg(this);
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-explore');
    uiText(this, W/2, 68, T('quests'), 24, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    // v3.6: tiga tab — Harian / Mingguan / Pencapaian (dulu dua tab 200px).
    [['quests',T('dailyQuests')],['weekly',T('weeklyQuests')],
     ['hero',HC.lang==='id'?'Quest Hero':'Hero Quests'],['ach',T('achievements')]].forEach(([tb,label],i) => {
      uiButton(this, W/2 - 138 + i * 92, 108, 88, 44, label,
        () => this.scene.restart({ tab: tb, page: 0 }),
        { fontSize: 11.5, fill: tab === tb ? 0x2a3560 : 0x1f2a52 });
    });
    const top = 150;
    const listX2 = 16, listW2 = W - 32; // v5.3 fix crash Quests (listX2 undefined = ikon macet)
    if (tab === 'quests'){
      // rotasi harian: 5 quest hari ini (story.json daily_rotation); "Lihat
      // semua" menampilkan ke-17 quest untuk transparansi (poin/peti tetap
      // dihitung dari 5 quest hari ini).
      const showAll = !!(data && data.showAll);
      const todayDefs = todayQuestDefs();
      const defs = showAll ? questDefs() : todayDefs;
      const pts = questPtsTotal();
      // tandai hari devotion bila ke-5 misi hari ini selesai
      if (todayDefs.filter(d => questDone(d)).length >= 5 && !HC.save.questDays[questDayKey()]){
        HC.save.questDays[questDayKey()] = true; persist();
      }
      uiText(this, W/2, top, T('todayQuests') + ' · ' + questDayKey(), 14, COLORS.textDim, { origin: 0.5 });
      uiText(this, W/2, top + 22, T('questPts') + ': ' + pts + ' / 100', 16, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
      const listTop = top + 52;
      const perPage = 999;
      const pages = Math.ceil(defs.length / perPage);
      const p = Math.min(page, pages - 1);
      defs.slice(p * perPage, (p + 1) * perPage).forEach((d, i) => {
        const y = listTop + i * 62;
        const done = questDone(d);
        uiPanel(this, 16, y, W - 32, 54, done ? 0x2e4a2e : 0x182040, 0.94);
        // nama misi boleh membungkus 2 baris; progres + poin menumpuk di kolom kanan
        // supaya tidak pernah bertabrakan dengan nama.
        uiText(this, listX2 + 14, y + 11, (done ? '✓ ' : '· ') + questName(d.key), 13.5, done ? '#7ee081' : COLORS.text,
          { fontStyle: 'bold', wordWrap: { width: W - 130 }, lineSpacing: 2 });
        uiText(this, listX2 + listW2 - 14, y + 14, questProgressText(d), 14, COLORS.text, { origin: 1, originY: 0.5 }).setOrigin(1, 0.5);
        uiText(this, listX2 + listW2 - 14, y + 36, '+' + d.pts + ' pts', 12, COLORS.goldLight, { origin: 1, originY: 0.5 }).setOrigin(1, 0.5);
      });
      // chest
      const cy = listTop + perPage * 62 + 6;
      uiText(this, 16, cy, HC.lang === 'id' ? 'Peti hadiah:' : 'Reward chests:', 14, COLORS.goldLight, { fontStyle: 'bold' });
      const chests = HC.tuning.daily_quests.chests || [];
      chests.forEach((ch, i) => {
        const bx = 16 + i * ((W - 32) / chests.length);
        const bw = (W - 32) / chests.length - 8;
        const can = pts >= ch.pts && !HC.save.quests.claimed[ch.pts];
        const got = !!HC.save.quests.claimed[ch.pts];
        const label = (ch.energy ? ch.energy + ' api jiwa ' : '') + (ch.gold ? ch.gold + 'g ' : '') + (ch.gems ? ch.gems + '◆ ' : '') +
          (ch.potion ? '🧪 ' : '') + (ch.ether ? '🔷 ' : '') + (ch.feather ? '🪶 ' : '') + (ch.voucher_premium ? 'Voucher Premium' : '');
        uiButton(this, bx + bw/2, cy + 52, bw, 48, ch.pts + ' pts\n' + (got ? T('claimed') : label),
          () => {
            if (!can) return;
            HC.save.quests.claimed[ch.pts] = true;
            if (ch.energy) HC.save.energy = Math.min(energyCfg().max, (HC.save.energy || 0) + ch.energy);
            if (ch.gold) HC.save.gold += ch.gold;
            if (ch.gems) HC.save.gems += ch.gems;
            if (ch.potion) HC.save.inv.potion = (HC.save.inv.potion || 0) + ch.potion;
            if (ch.ether) HC.save.inv.ether = (HC.save.inv.ether || 0) + ch.ether;
            if (ch.feather) HC.save.inv.feather = (HC.save.inv.feather || 0) + ch.feather;
            if (ch.voucher_premium) grantItemV49('voucher-premium', ch.voucher_premium);
            persist(); AudioMan.sfx(this, 'sfx-coin');
            this.scene.restart({ tab: 'quests', page: p });
          }, { fontSize: 11, disabled: !can && !got, fill: got ? 0x2e4a2e : 0x1f2a52 });
      });
      const py = cy + 104;
      uiButton(this, W/2, py + 48, 220, 40, showAll ? T('showToday') : T('viewAll') + ' (17)',
        () => this.scene.restart({ tab: 'quests', page: 0, showAll: !showAll }), { fontSize: 13, fill: 0x141b36 });
    } else if (tab === 'weekly'){
      // Misi Mingguan (v3.6): 5 misi dari pool quest yang sama, target ~5x
      // harian, hadiah per misi 150 gold + 10 gems (weekly.json). Reset
      // Senin mengikuti minggu ISO (UTC) — lihat weeklyResetIfNeeded.
      weeklyResetIfNeeded();
      const wk = isoWeekKey(new Date());
      const defs = weeklyQuestDefs();
      const rw = weeklyReward();
      uiText(this, W/2, top, T('weeklyQuests') + ' · ' + wk, 14, COLORS.textDim, { origin: 0.5 });
      uiText(this, W/2, top + 22, T('weeklyHint'), 12.5, COLORS.textDim, { origin: 0.5, wordWrap: { width: W - 64 }, align: 'center' });
      const listTop = top + 56;
      defs.forEach((d, i) => {
        const y = listTop + i * 62;
        const done = weeklyDone(d);
        const claimed = !!HC.save.weekly.claimed[d.id];
        uiPanel(this, 16, y, W - 32, 54, done && !claimed ? 0x27336e : (done ? 0x2e4a2e : 0x182040), 0.94);
        // nama misi membungkus 2 baris; progres + hadiah di kolom kanan,
        // tombol Klaim paling kanan.
        uiText(this, listX2 + 14, y + 11, (done ? '✓ ' : '· ') + questName(d.key), 13.5, done ? '#7ee081' : COLORS.text,
          { fontStyle: 'bold', wordWrap: { width: W - 240 }, lineSpacing: 2 });
        uiText(this, W - 140, y + 14, weeklyProgressText(d), 14, COLORS.text, { origin: 1, originY: 0.5 }).setOrigin(1, 0.5);
        uiText(this, W - 140, y + 36, '+' + rw.gold + 'g +' + rw.gems + '◆ +' + rw.energy + ' api jiwa', 12, COLORS.goldLight, { origin: 1, originY: 0.5 }).setOrigin(1, 0.5);
        uiButton(this, W - 66, y + 27, 92, 40, claimed ? T('claimed') : T('claim'), () => {
          if (!done || claimed) return;
          const r = doWeeklyClaim(d.id);
          if (r.ok){ AudioMan.sfx(this, 'sfx-coin'); uiToast(this, T('weeklyClaimedToast')); }
          this.scene.restart({ tab: 'weekly', page: 0 });
        }, { fontSize: 12, disabled: !done || claimed });
      });
      uiText(this, W/2, listTop + defs.length * 62 + 16,
        T('weeklyReset') + ' — 00:00 UTC (ISO ' + wk + ')', 12, COLORS.textDark, { origin: 0.5 });

    } else if (tab === 'hero'){
      // v7.2 quest khusus hero, kesulitan skala rarity (UR jauh lebih susah)
      if (!HC.save.heroQuests) HC.save.heroQuests = { claimed: {} };
      const scale = { N:1, R:1.5, SR:2.5, SSR:4, UR:7 };
      const heroes = Object.keys(HC.save.owned).map(id => heroDef(id)).filter(Boolean)
        .sort((a,b) => (scale[b.rarity]||1) - (scale[a.rarity]||1));
      const stepsFor = (h) => {
        const k = scale[h.rarity] || 1, own = HC.save.owned[h.id] || {};
        const ex = equippedExclusive(h.id);
        return [
          { id:'lvl', label:(HC.lang==='id'?'Naikkan ke Lv':'Reach Lv') + Math.round(10*k),
            cur:own.lvl||1, need:Math.round(10*k) },
          { id:'star', label:(HC.lang==='id'?'Bintang hero ':'Hero stars ') + Math.min(5,Math.ceil(k)),
            cur:own.star||0, need:Math.min(5,Math.ceil(k)) },
          { id:'exclusive', label:(HC.lang==='id'?'Kartu kekuatan ★':'Power card ★') + Math.min(10,Math.round(2*k)),
            cur:ex?ex.lvl:0, need:Math.min(10,Math.round(2*k)) },
          { id:'spirit', label:HC.lang==='id'?'Pasang roh penjaga':'Equip a guardian spirit',
            cur:equippedSpirit(h.id)?1:0, need:1 },
        ];
      };
      const perPage = 999;
      const pages = Math.max(1, Math.ceil(heroes.length / perPage));
      const p = Math.min(page, pages - 1);
      heroes.slice(p*perPage, (p+1)*perPage).forEach((h, i) => {
        const y = top + i * 92, k = scale[h.rarity] || 1;
        const steps = stepsFor(h);
        const doneCount = steps.filter(st => st.cur >= st.need).length;
        const claimKey = h.id + ':' + doneCount;
        const claimed = !!HC.save.heroQuests.claimed[claimKey];
        const canClaim = doneCount > 0 && !claimed;
        uiPanel(this, 16, y, W - 32, 84, canClaim ? 0x27336e : 0x182040, 0.94);
        if (this.textures.exists(portraitKey(h.id))){
          const im = this.add.image(52, y + 42, portraitKey(h.id));
          im.setScale(Math.min(56/im.width, 72/im.height));
        }
        uiText(this, 92, y + 8, h.name + ' · ' + h.rarity, 15, rarityColor(h.rarity), { fontStyle:'bold' });
        uiText(this, 92, y + 30, steps.map(st => (st.cur>=st.need?'✓ ':'· ') + st.label + ' ' + Math.min(st.cur,st.need) + '/' + st.need).join('   '),
          11.5, COLORS.textDim, { wordWrap:{ width: W - 250 } });
        const frag = Math.round(5*k), gems = Math.round(3*k);
        uiText(this, W - 140, y + 16, '+' + frag + ' fragmen +' + gems + '◆', 12, COLORS.goldLight, { origin:1, originY:0.5 }).setOrigin(1,0.5);
        uiButton(this, W - 66, y + 52, 92, 40, claimed ? T('claimed') : T('claim'), () => {
          if (!canClaim) return;
          HC.save.heroQuests.claimed[claimKey] = true;
          HC.save.heroFragments[h.id] = (HC.save.heroFragments[h.id] || 0) + frag;
          HC.save.gems += gems;
          persist(); AudioMan.sfx(this, 'sfx-coin');
          this.scene.restart({ tab:'hero', page:p });
        }, { fontSize:12, disabled:!canClaim });
      });
      const py = top + perPage * 92 + 26;
    } else {
      const achs = HC.tuning.achievements;
      const perPage = 999;
      const pages = Math.ceil(achs.length / perPage);
      const p = Math.min(page, pages - 1);
      achs.slice(p * perPage, (p + 1) * perPage).forEach((a, i) => {
        const y = top + i * 72;
        const done = achDone(a);
        const claimed = !!HC.save.achievements.claimed[a.id];
        uiPanel(this, 16, y, W - 32, 64, done && !claimed ? 0x27336e : 0x182040, 0.94);
        uiText(this, listX2 + 14, y + 16, (HC.lang === 'id' ? a.name_id : a.name_en), 15, done ? COLORS.goldLight : COLORS.text, { fontStyle: 'bold' });
        uiText(this, listX2 + 14, y + 38, (HC.lang === 'id' ? a.condition_id : a.condition_en) + '  ·  +' + a.gems_reward + '◆',
          12.5, COLORS.textDim);
        uiText(this, W - 140, y + 32, achProgress(a) + '/' + a.need, 13, COLORS.text, { origin: 1, originY: 0.5 });
        uiButton(this, W - 66, y + 32, 92, 40, claimed ? T('claimed') : T('claim'), () => {
          if (!done || claimed) return;
          HC.save.achievements.claimed[a.id] = true;
          HC.save.gems += a.gems_reward;
          if (a.gems_reward >= 20) grantItemV49('voucher-premium', 1);
          persist(); AudioMan.sfx(this, 'sfx-coin');
          this.scene.restart({ tab: 'ach', page: p });
        }, { fontSize: 12, disabled: !done || claimed });
      });
      const py = top + perPage * 72 + 30;
    }
  }
}

/* ================== Bestiari + Resonansi Elemen (v3.6 B) =============== */
/* Dua tab: Bestiari (daftar musuh + Kelemahan yang sudah ditemukan +
   Perisai) dan Resonansi (tabel 6 reaksi + cara Retak + aturan anti-stack).
   Tabel reaksi DITAMPILKAN di game di sini — tidak disembunyikan. */
class BestiaryScene extends Phaser.Scene {
  constructor(){ super('Bestiary'); }
  create(data){
    this.time.delayedCall(30, () => scrollifyList(this, 148));
    HC.scene = this;
    ensureSave();
    const W = SW(this), H = SH(this);
    const listX2 = 16, listW2 = W - 32; // v7.9.2 fix ikon macet (listX2 undefined)
    const tab = (data && data.tab) || 'bestiary';
    const page = (data && data.page) || 0;
    uiSceneBg(this);
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-explore');
    uiText(this, W/2, 68, T('bestiaryTitle'), 24, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    uiButton(this, W/2 - 122, 108, 116, 44, T('bestiaryTab'),
      () => this.scene.restart({ tab: 'bestiary', page: 0 }),
      { fontSize: 13, fill: tab === 'bestiary' ? 0x2a3560 : 0x1f2a52 });
    uiButton(this, W/2, 108, 116, 44, T('resonanceTab'),
      () => this.scene.restart({ tab: 'resonance', page: 0 }),
      { fontSize: 13, fill: tab === 'resonance' ? 0x2a3560 : 0x1f2a52 });
    uiButton(this, W/2 + 122, 108, 116, 44, T('estafet'),
      () => this.scene.restart({ tab: 'estafet', page: 0 }),
      { fontSize: 13, fill: tab === 'estafet' ? 0x2a3560 : 0x1f2a52 });
    const top = 150;
    if (tab === 'bestiary'){
      const list = allEnemiesList();
      const perPage = 999;
      const pages = Math.max(1, Math.ceil(list.length / perPage));
      const p = Math.min(page, pages - 1);
      list.slice(p * perPage, (p + 1) * perPage).forEach((row, i) => {
        const e = row.def, y = top + i * 58;
        const entry = bestiaryEntry(e.id);
        const known = entry && Array.isArray(entry.weak) ? entry.weak : [];
        const wks = enemyWeaknesses(e);
        uiPanel(this, 16, y, W - 32, 50, 0x182040, 0.94);
        const tag = e.boss ? ' ♛' : e.miniboss ? ' ◆' : '';
        uiText(this, listX2 + 14, y + 10, elemIcon(e.element) + '  ' + enemyName(e) + tag, 13, COLORS.text,
          { fontStyle: 'bold', wordWrap: { width: W - 200 } });
        uiText(this, listX2 + 14, y + 30, (row.chapter === 1 ? 'Ch 1' : 'Ch 2/3/Final') + ' · ' + T('shieldLabel') + ' ' + enemyShieldMax(e),
          12, COLORS.textDim);
        const weakTxt = !entry ? T('neverSeen')
          : wks.map(w => known.includes(w) ? elemIcon(w) : '?').join(' ');
        uiText(this, listX2 + listW2 - 14, y + 25, weakTxt, 13, entry ? '#ffd54f' : COLORS.textDark,
          { origin: 1, originY: 0.5 });
      });
      const py = top + perPage * 58 + 24;
      uiText(this, W/2, py + 30, HC.lang === 'id'
        ? 'Kelemahan hanya tampil setelah ditemukan di battle (ikon = sudah tahu, ? = belum).'
        : 'Weaknesses appear only after you find them in battle (icon = known, ? = unknown).',
        12, COLORS.textDark, { origin: [0.5, 0], wordWrap: { width: W - 64 }, align: 'center' });
    } else if (tab === 'resonance'){
      // v3.6 B fix: judul + intro + kartu sebelumnya tumpang tindih (judul
      // di tengah intro; deskripsi 3 baris meluber keluar panel 70px).
      // Intro kini top-anchored, kartu 96px (panel 88) supaya deskripsi muat.
      uiText(this, W/2, top, T('resonanceTitle'), 17, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
      const how = uiText(this, W/2, top + 22, T('resonanceHow'), 12.5, COLORS.textDim,
        { origin: [0.5, 0], wordWrap: { width: W - 48 }, align: 'center', lineSpacing: 3 });
      const list = reactionsData();
      const listTop = top + 22 + Math.ceil(how.height) + 14;
      const perPage = 999;
      const pages = Math.max(1, Math.ceil(list.length / perPage));
      const p = Math.min(page, pages - 1);
      list.slice(p * perPage, (p + 1) * perPage).forEach((r, i) => {
        const y = listTop + i * 96;
        uiPanel(this, 16, y, W - 32, 88, 0x182040, 0.94);
        uiText(this, listX2 + 14, y + 12, elemIcon(r.a_el) + ' + ' + elemIcon(r.b_el) + '  ' + reactionName(r), 15,
          COLORS.goldLight, { fontStyle: 'bold' });
        uiText(this, listX2 + 14, y + 34, reactionDesc(r), 11.5, COLORS.text,
          { wordWrap: { width: W - 64 }, lineSpacing: 2 });
      });
      const py = listTop + perPage * 96 + 12;
      uiText(this, W/2, py + 30, T('antiStackNote'), 12, '#ff9d9d',
        { origin: [0.5, 0], wordWrap: { width: W - 64 }, align: 'center' });
    } else {
      // Tab Estafet Fajar — penjelasan singkat sistem oper giliran.
      uiText(this, W/2, top, T('estafet'), 17, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
      const body = HC.lang === 'id'
        ? 'Saat seranganmu mengenai Kelemahan musuh — atau saat musuh Retak — kamu boleh mengoper giliran ke rekan yang belum bertindak ronde ini.\n\nRekan itu langsung bertindak dengan +25% damage pada serangan pertamanya. Estafet hanya 1x per ronde.\n\nDi Auto-Battle, rekan dipilih sendiri (acak).'
        : 'When your attack hits an enemy Weakness — or when an enemy Cracks — you may pass the turn to an ally who has not acted yet this round.\n\nThat ally acts at once with +25% damage on their first attack. Relay works 1x per round.\n\nIn Auto-Battle, the ally is picked automatically (random).';
      // v3.6 B fix: body sebelumnya center-anchored di top+40 sehingga
      // baris atasnya menabrak judul (sama seperti tab Resonansi).
      const bodyTxt = uiText(this, W/2, top + 28, body, 14, COLORS.text,
        { origin: [0.5, 0], wordWrap: { width: W - 64 }, align: 'center', lineSpacing: 6 });
      uiText(this, W/2, top + 28 + Math.ceil(bodyTxt.height) + 24, T('crackHow'), 12.5, COLORS.textDim,
        { origin: [0.5, 0], wordWrap: { width: W - 64 }, align: 'center', lineSpacing: 3 });
    }
  }
}

/* ============================ ChaptersScene ============================= */
class ChaptersScene extends Phaser.Scene {
  constructor(){ super('Chapters'); }
  create(data){
    HC.scene = this;
    ensureSave();
    const W = SW(this), H = SH(this);
    const page = (data && data.page) || 0;
    // Hard Mode: mode aktif (toggle Normal/Hard) — disimpan di save.hardMode.
    const hard = hardModeOn();
    uiSceneBg(this);
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-explore');
    const landH = LAND(this);
    uiText(this, W/2, landH?108:112, T('chapters'), 22, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    // Toggle Normal/Hard (Hard Mode, 9 Des 2026): dua tombol mengapit judul —
    // mode aktif emas, nonaktif gelap; ganti mode = restart scene (halaman sama).
    const mkModeBtn = (x, label, active, toHard) => uiButton(this, x, landH?108:112, 96, 32, label, () => {
      HC.save.hardMode = toHard; persist(); this.scene.restart({ page });
    }, { fontSize: 13, fill: active ? 0xd4af37 : 0x182040, textColor: active ? '#1a0f2e' : COLORS.textDim });
    uiButton(this, LAND(this) ? 96 : W/2, H-58, LAND(this) ? 168 : 210, 30,
      HC.lang==='id'?'✦ Chapter Hero UR/SSR':'✦ UR/SSR Hero Chapters',
      ()=>this.scene.start('HeroChapters'), { fontSize: LAND(this) ? 11 : 12.5 });
    // v7.8 predeploy: Normal/Hard mengapit judul (dulu menimpa tombol
    // Kembali di kiri dan Isi Energy/CP di kanan pada landscape).
    mkModeBtn(landH ? 196 : 64, T('normal'), !hard, false);
    mkModeBtn(landH ? W - 196 : W - 64, T('hard'), hard, true);
    // CP + Energy (9 Des 2026): strip di antara top bar dan judul — teks
    // energy + bar di tengah, CP party di kanan, tombol isi ulang di bawahnya.
    this._energyUI = energyBarUI(this, W/2, landH ? 58 : 62, 160, 'center',
      () => this.scene.restart({ page }));
    uiText(this, W - 16, landH ? 60 : 62, 'CP: ' + fmt(partyCP()), 13, COLORS.goldLight,
      { fontStyle: 'bold' }).setOrigin(1, 0.5);
    uiButton(this, W - 58, landH ? 92 : 88, 100, 30, '⚡ ' + T('refillEnergy'),
      () => showRefillDialog(this, () => this.scene.restart({ page })),
      { fontSize: 12 });
    // hitung regen + countdown tiap detik selagi di layar Chapter.
    this.time.addEvent({ delay: 1000, loop: true, callback: () => { if (this._energyUI) this._energyUI.refresh(); } });
    const stages = HC.tuning.stages;
    // Tinggi baris (9 Des 2026, CP+Energy): header 72, stage biasa 80
    // (4 baris: judul/musuh/target/hadiah+biaya), boss/miniboss 104
    // (+ baris peringatan merah). Paginasi berdasarkan TINGGI, bukan jumlah
    // baris, supaya halaman tidak meluber di layar pendek (907×510).
    const rowHFor = (r) => r.type === 'stage' ? ((r.st.boss || r.st.miniboss) ? 104 : 80) : 72;
    const rows = [];
    // Baris stage: mode Normal memakai kunci berurutan lama; mode Hard
    // memakai kunci Hard (stage itu sudah selesai di Normal). `cleared` =
    // Normal, `hardCleared` = Hard — keduanya ditampilkan di baris.
    const stageRow = (st, normalUnlocked) => ({
      type: 'stage', st,
      unlocked: hard ? hardUnlocked(st.id) : normalUnlocked,
      cleared: !!HC.save.cleared[st.id],
      hardCleared: hardCleared(st.id),
    });
    const chapterCounts = (list) => ({
      nClear: list.filter(s => HC.save.cleared[s.id]).length,
      hClear: list.filter(s => hardCleared(s.id)).length,
      total: list.length,
    });
    // Chapter 1 (tuning.json) — selalu terbuka
    rows.push({ type: 'chapter', name: T('chapter1'), shard: 'Dawn Shard I', unlocked: true, req: null, bgKey: 'stagebg-ch1', ...chapterCounts(stages) });
    stages.forEach((st, i) => {
      const unlocked = i === 0 || !!HC.save.cleared[stages[i - 1].id];
      rows.push(stageRow(st, unlocked));
    });
    // Chapter 2/3/Final (chapters.json) — terbuka berurutan via boss stage
    // sebelumnya: Ch2 bila 1-B cleared, Ch3 bila 2-B, Final bila 3-B.
    let prevBoss = '1-B';
    for (const ch of chapterList()){
      const req = prevBoss; prevBoss = ch.boss_stage;
      const unlocked = !!HC.save.cleared[req];
      const chStages = chapterStages(ch.id);
      rows.push({ type: 'chapter', name: chapterName(ch), shard: ch.reward_shard, unlocked, req, bgKey: 'stagebg-ch' + ch.num, ...chapterCounts(chStages) });
      if (unlocked){
        chStages.forEach((st, i) => {
          const stUnlocked = i === 0 || !!HC.save.cleared[chStages[i - 1].id];
          rows.push(stageRow(st, stUnlocked));
        });
      }
    }
    // Fallback bila chapters.json gagal dimuat: baris terkunci lama.
    if (!chapterList().length){
      for (const lc of HC.tuning.chapters.locked_chapters) rows.push({ type: 'locked', name: lc });
    }
    // ===== v7.8 peta stage scroll horizontal (Zulfan 01:01): node
    // stage di peta mulai 1-1, mini boss/boss ditandai, terkunci/
    // selesai jelas, tap node = detail. Pola adventure map E7.
    const landM = LAND(this);
    const mapY = landM ? 126 : 150, mapH = H - mapY - 118;
    const stageRows = rows.filter(r => r.type === 'stage');
    const nodeGap = 122;
    const contentW = 160 + stageRows.length * nodeGap + 120;
    const mapC = this.add.container(0, mapY).setName('stage-map');
    const maskG = this.make.graphics({ x: 0, y: 0, add: false });
    maskG.fillStyle(0xffffff, 1); maskG.fillRect(0, mapY, W, mapH);
    mapC.setMask(maskG.createGeometryMask());
    // latar peta: ubin stagebg chapter bergantian + veil gelap
    const bgKeys = ['stagebg-ch1','stagebg-ch2','stagebg-ch3','stagebg-ch4','stagebg-ch5','stagebg-ch6'];
    for (let x = 0, i = 0; x < contentW; x += 460, i++){
      const k = bgKeys[i % bgKeys.length];
      if (this.textures.exists(k)){
        const im = this.add.image(x + 230, mapH / 2, k);
        im.setDisplaySize(470, mapH + 30); im.setAlpha(0.85);
        mapC.add(im);
      }
    }
    const veil = this.add.graphics();
    veil.fillStyle(0x07050c, 0.38); veil.fillRect(0, 0, contentW, mapH);
    mapC.add(veil);
    const nodePos = stageRows.map((r, i) => ({
      x: 110 + i * nodeGap,
      y: mapH * [0.62, 0.38, 0.55, 0.30, 0.48][i % 5],
    }));
    // jalur peta menghubungkan node
    const path = this.add.graphics();
    path.lineStyle(7, 0x000000, 0.45);
    path.beginPath(); nodePos.forEach((pt, i) => i ? path.lineTo(pt.x, pt.y + 3) : path.moveTo(pt.x, pt.y + 3)); path.strokePath();
    path.lineStyle(3.5, 0xd9b36c, 0.9);
    path.beginPath(); nodePos.forEach((pt, i) => i ? path.lineTo(pt.x, pt.y) : path.moveTo(pt.x, pt.y)); path.strokePath();
    mapC.add(path);
    // penanda chapter di awal tiap kelompok
    let lastChapter = null;
    stageRows.forEach((r, i) => {
      const chNum = String(r.st.id).split('-')[0];
      if (chNum !== lastChapter){
        lastChapter = chNum;
        const t = this.add.text(nodePos[i].x - 30, 16, 'CHAPTER ' + chNum,
          { fontFamily: FONT_DISPLAY, fontSize: '17px', fontStyle: 'bold', color: COLORS.goldLight });
        t.setShadow(0, 2, '#000', 6, true, true);
        mapC.add(t);
      }
    });
    let detailC = null;
    const showDetail = (r) => {
      if (detailC) detailC.destroy();
      const st = r.st, dispSt = hard ? hardStageDef(st) : st;
      const cost = stageEnergyCost(dispSt);
      const noEnergy = r.unlocked && HC.save.energy < cost;
      detailC = this.add.container(0, 0).setDepth(50).setName('stage-detail');
      const dy = H - 104;
      const panel = uiPanel(this, 14, dy, W - 28, 92, 0x100d16, 0.97);
      detailC.add(panel);
      const enNames = st.enemies.map(id => { const e = enemyDef(id); return e ? enemyName(e) : id; }).join(', ');
      const tgt = stageTarget(dispSt);
      const below = r.unlocked && stageBelowTarget(dispSt);
      detailC.add(uiText(this, 32, dy + 12,
        'Stage ' + st.id + (st.boss ? ' · ' + T('boss') : st.miniboss ? ' · ' + T('miniboss') : '')
        + (r.cleared ? ' · ✓' : '') + (!r.unlocked ? ' · 🔒' : ''),
        17, COLORS.goldLight, { fontStyle: 'bold' }));
      detailC.add(uiText(this, 32, dy + 38, enNames, 12.5, COLORS.textDim,
        { wordWrap: { width: W - 320 } }));
      detailC.add(uiText(this, 32, dy + 60,
        (HC.lang === 'id' ? 'Disarankan: Lv ' : 'Recommended: Lv ') + tgt.level + ' · CP ' + fmt(tgt.cp)
        + (below ? '  ⚠' : '') + '   +' + dispSt.gold_reward + ' ' + T('gold')
        + ' · +' + dispSt.gems_reward + ' ◆ · +' + dispSt.xp_reward + ' XP · ⚡' + cost,
        12.5, below ? '#ff6b6b' : COLORS.goldLight, { fontStyle: 'bold' }));
      if (r.unlocked){
        const canSweep = hard ? r.hardCleared : r.cleared;
        if (!noEnergy && canSweep){
          const sb = uiButton(this, W - 196, dy + 46, 96, 44, '⚡ ' + T('sweep'),
            () => showSweepModal(this, st, hard, 0), { fontSize: 13, fill: 0x2a3560 });
          sb.setName('stage-sweep-btn'); detailC.add(sb);
        }
        const fb = uiButton(this, W - 82, dy + 46, 116, 48,
          noEnergy ? '⚡ ' + cost : (HC.lang === 'id' ? 'Main' : 'Fight'),
          () => { if (noEnergy) showRefillDialog(this, () => this.scene.restart({})); else tryEnterStage(this, st.id, { hard }); },
          { fontSize: 15, fill: 0x4a2a7a, borderColor: 0xc9a24d });
        fb.setName('stage-fight-btn'); detailC.add(fb);
      } else {
        detailC.add(uiText(this, W - 82, dy + 46, '🔒', 24, '#7e8db8', { origin: 0.5 }));
      }
      this._stageDetail = st.id;
    };
    stageRows.forEach((r, i) => {
      const st = r.st, pt = nodePos[i];
      const isBoss = !!(st.boss || st.miniboss);
      const node = this.add.container(pt.x, pt.y);
      node.setName('stage-node-' + st.id);
      const g = this.add.graphics();
      const ringCol = !r.unlocked ? 0x555f7a : st.boss ? 0xff2a2a : st.miniboss ? 0xffd21f : 0xd9b36c;
      g.fillStyle(0x000000, 0.5); g.fillEllipse(0, (isBoss ? 34 : 27), isBoss ? 74 : 58, 14);
      g.fillStyle(r.cleared ? 0x1d3320 : 0x17121f, 0.97);
      g.fillCircle(0, 0, isBoss ? 33 : 26);
      g.lineStyle(isBoss ? 4 : 3, ringCol, r.unlocked ? 1 : 0.6);
      g.strokeCircle(0, 0, isBoss ? 33 : 26);
      node.add(g);
      const iconKey = st.boss ? 'spirit2-hollow-dragon'
        : st.miniboss ? 'enemy-thorn-king'
        : enemyKey(st.enemies[0]);
      if (this.textures.exists(iconKey)){
        const im = this.add.image(0, -2, iconKey);
        im.setScale((isBoss ? 52 : 42) / Math.max(im.width, im.height));
        if (!r.unlocked) im.setTint(0x666f88);
        node.add(im);
      }
      const lab = this.add.text(0, (isBoss ? 42 : 35), st.id,
        { fontFamily: FONT_BODY, fontSize: '13px', fontStyle: 'bold',
          color: r.unlocked ? '#fff3d6' : '#8a93ad' }).setOrigin(0.5, 0);
      lab.setShadow(0, 2, '#000', 5, true, true);
      node.add(lab);
      if (isBoss){
        const bt = this.add.text(0, -(isBoss ? 52 : 44), st.boss ? 'BOSS' : 'MINI BOSS',
          { fontFamily: FONT_BODY, fontSize: '10.5px', fontStyle: 'bold',
            color: st.boss ? '#ff8a8a' : '#ffd76a' }).setOrigin(0.5, 0.5);
        bt.setShadow(0, 2, '#000', 5, true, true);
        node.add(bt);
      }
      if (r.cleared) node.add(this.add.text(isBoss ? 26 : 20, -(isBoss ? 34 : 27), '✓',
        { fontFamily: FONT_BODY, fontSize: '18px', fontStyle: 'bold', color: '#7ee081' }).setOrigin(0.5, 0.5));
      if (!r.unlocked) node.add(this.add.text(0, 0, '🔒', { fontSize: '17px' }).setOrigin(0.5, 0.5));
      node.setSize(76, 92);
      node.setInteractive(new Phaser.Geom.Rectangle(-38, -46, 76, 92), Phaser.Geom.Rectangle.Contains);
      node.input.cursor = 'pointer';
      node.on('pointerup', () => {
        if (this._mapMoved > 8) return;
        AudioMan.sfx(this, 'sfx-click'); showDetail(r);
      });
      mapC.add(node);
    });
    // scroll horizontal peta (pengecualian perintah Zulfan untuk peta)
    const mapState = { scroll: 0, max: Math.max(0, contentW - W) };
    const applyMap = () => { mapC.x = -mapState.scroll; };
    const curIdx = Math.max(0, stageRows.findIndex(r => r.unlocked && !r.cleared));
    mapState.scroll = Phaser.Math.Clamp(nodePos[curIdx].x - W * 0.4, 0, mapState.max);
    applyMap();
    this._stageMap = mapState;
    let mapDrag = null;
    this.input.on('pointerdown', (ptr) => {
      if (ptr.y >= mapY && ptr.y <= mapY + mapH) mapDrag = { x0: ptr.x, s0: mapState.scroll };
      this._mapMoved = 0;
    });
    this.input.on('pointermove', (ptr) => {
      if (!mapDrag || !ptr.isDown) return;
      const dx = mapDrag.x0 - ptr.x;
      this._mapMoved = Math.abs(dx);
      mapState.scroll = Phaser.Math.Clamp(mapDrag.s0 + dx, 0, mapState.max);
      applyMap();
    });
    this.input.on('pointerup', () => { mapDrag = null; });
    this.input.on('wheel', (ptr, objs, dx, dy) => {
      if (ptr.y >= mapY && ptr.y <= mapY + mapH){
        mapState.scroll = Phaser.Math.Clamp(mapState.scroll + (dx + dy) * 0.7, 0, mapState.max);
        applyMap();
      }
    });
    if (stageRows[curIdx]) showDetail(stageRows[curIdx]);
  }
}


/* v5.6 Hero Chapters: cerita sampingan 7 UR + 25 SSR, 5 stage/hero.
   Terbuka bila hero dimiliki; owned tampil dulu, lalu rarity. */
class HeroChaptersScene extends Phaser.Scene {
  constructor(){ super('HeroChapters'); }
  create(data){
    this.time.delayedCall(30, () => scrollifyList(this, 148));
    HC.scene = this; ensureSave();
    const W = SW(this), H = SH(this), land = LAND(this);
    uiSceneBg(this); uiTopBar(this, { back: 'Chapters' });
    AudioMan.ensureMusic(this, 'music-explore');
    uiText(this, W/2, land?92:104, HC.lang==='id'?'Chapter Hero UR/SSR':'UR/SSR Hero Chapters',
      21, COLORS.goldLight, { origin:0.5, fontStyle:'bold' });
    const sel = data && data.heroId;
    if (sel){
      const h = heroDef(sel), owned = !!HC.save.owned[sel];
      addCardImage(this, land?W*0.18:W/2, land?H/2:210, sel, land?190:150, land?250:170);
      addStarRow(this, (land?W*0.18:W/2) + (land?83:63), land?H/2-112:140, sel, 16);
      uiText(this, land?W*0.60:W/2, land?130:312, heroFullName(sel) + ' · ' + h.rarity,
        19, COLORS.goldLight, { origin:0.5, fontStyle:'bold' });
      const L = loreOf(sel);
      uiText(this, land?W*0.60:W/2, land?162:340,
        L ? ((HC.lang==='id'?'Asal: ':'Origin: ') + (HC.lang==='id'?L.origin_id:L.origin_en)
          + '\n' + (HC.lang==='id'?'Ambisi: ':'Ambition: ') + (HC.lang==='id'?L.ambition_id:L.ambition_en))
          : (HC.lang==='id'?'Cerita personal hero ini.':'This hero\u2019s personal story.'),
        12.5, COLORS.textDim, { origin:0.5, align:'center', wordWrap:{width:land?W*0.62:W-48} });
      if (!owned){
        uiText(this, land?W*0.60:W/2, land?250:430,
          HC.lang==='id'?'🔒 Miliki hero ini dulu untuk membuka chapter-nya.':'🔒 Own this hero to unlock their chapter.',
          14, '#ff9a9a', { origin:0.5, fontStyle:'bold', align:'center', wordWrap:{width:W-64} });
      } else {
        const stages = heroChapterList().find(x=>x.hero===sel).stages.map(stageDef);
        stages.forEach((st,i)=>{
          const unlocked = i===0 || !!HC.save.cleared[stages[i-1].id];
          const y = (land?225:405) + i*(land?52:62);
          const x = land?W*0.60:W/2, w = land?W*0.62:W-40;
          uiPanel(this, x-w/2, y-24, w, land?46:56, HC.save.cleared[st.id]?0x16204a:0x27304a, 0.95);
          uiText(this, x-w/2+14, y-8, 'Part '+(i+1)+(st.boss?' · BOSS':st.miniboss?' · MINI-BOSS':'')
            + (HC.save.cleared[st.id]?'  ✓':'') + (unlocked?'':'  🔒'),
            14, unlocked?COLORS.text:'#7e8db8', { fontStyle:'bold' });
          uiText(this, x-w/2+14, y+12, 'CP '+fmt(st.min_cp||st.rec_cp||0)+' · +'+st.gold_reward+' gold · +'
            +st.gems_reward+'◆ · ◆fragmen '+st.hero_fragment_reward.qty, 11.5, COLORS.goldLight);
          if (unlocked) uiButton(this, x+w/2-52, y, 84, 38, HC.lang==='id'?'Main':'Fight',
            ()=>tryEnterStage(this, st.id, {}), { fontSize:14, fill:0x4a2a7a, borderColor:0xc9a24d });
        });
      }
      uiButton(this, W/2, H-34, 170, 40, HC.lang==='id'?'‹ Semua Hero':'‹ All Heroes',
        ()=>this.scene.restart({}), { fontSize:14 });
      return;
    }
    const list = heroChapterList().slice().sort((a,b)=>{
      const oa=HC.save.owned[a.hero]?0:1, ob=HC.save.owned[b.hero]?0:1;
      const ra=a.rarity==='UR'?0:1, rb=b.rarity==='UR'?0:1;
      return oa-ob || ra-rb;
    });
    const cols = land?8:4, rows = land?2:4, per = cols*rows;
    const page = Math.min((data&&data.page)||0, Math.ceil(list.length/per)-1);
    const cw = (W-32)/cols, chh = land?168:150, top = land?122:132;
    list.slice(page*per, page*per+per).forEach((hc,i)=>{
      const x = 16+cw*(i%cols)+cw/2, y = top+chh*Math.floor(i/cols)+chh/2;
      const owned = !!HC.save.owned[hc.hero];
      const done = hc.stages.filter(id=>HC.save.cleared[id]).length;
      const img = addCardImage(this, x, y-18, hc.hero, cw-14, chh-58);
      if (!owned) img.setTint(0xaebadd).setAlpha(0.94);
      addStarRow(this, x+cw/2-12, y-chh/2+16, hc.hero, 11);
      uiText(this, x, y+chh/2-34, heroDef(hc.hero).name, 12, COLORS.text,
        { origin:0.5, fontStyle:'bold', wordWrap:{width:cw-8}, align:'center' });
      uiText(this, x, y+chh/2-16, hc.rarity+' · '+(owned?('✓ '+done+'/5'):'🔒'),
        11, rarityColor(hc.rarity), { origin:0.5, fontStyle:'bold' });
      const zone=this.add.zone(x,y,cw-8,chh-8).setInteractive(); zone.input.cursor='pointer';
      zone.on('pointerdown',()=>{ AudioMan.sfx(this,'sfx-click'); this.scene.restart({heroId:hc.hero}); });
    });
    const pages=Math.ceil(list.length/per);
    if (pages>1){
    }
  }
}

/* Modal Serbuan Kilat (v3.6): pratinjau hadiah ulangi per ×1, biaya energy,
   tombol ×1 / ×2 / Batal. ×2 = dua serbuan sekaligus (biaya + hadiah ×2). */
function showSweepModal(s, st, hard, page){
  const W = SW(s), H = SH(s);
  const disp = hard ? hardStageDef(st) : st;
  const cost1 = stageEnergyCost(disp);
  let g1, gm1, x1, mats1;
  if (hard){
    const rw = hardRewardFor(disp);
    g1 = rw.gold; gm1 = rw.gems; x1 = rw.xp;
    mats1 = craftDropForStage(Object.assign({}, st, { hard: false }));
  } else {
    g1 = st.gold_reward; gm1 = st.gems_reward; x1 = st.xp_reward;
    mats1 = craftDropForStage(st);
  }
  const matTxt = mats1.map(m => {
    const md = materialDef(m.id);
    return (md ? md.icon + '×' + m.qty + ' ' + materialName(md) : m.id + '×' + m.qty);
  }).join('  ');
  const w = Math.min(W - 32, 460);
  const h = Math.min(H - 48, 360);
  const px = (W - w) / 2, py = (H - h) / 2;
  const tx = px + 20, tw = w - 40;
  const c = s.add.container(0, 0).setDepth(900);
  const dim = s.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0, 0).setInteractive();
  const panel = uiPanel(s, px, py, w, h);
  const kids = [dim, panel];
  kids.push(s.add.text(W / 2, py + 14, '⚡  ' + T('sweepTitle'), { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: '19px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0));
  kids.push(s.add.text(W / 2, py + 44, 'Stage ' + st.id + (hard ? ' · ' + T('hard') : ''), { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: '14px', fontStyle: 'bold', color: COLORS.text }).setOrigin(0.5, 0));
  const desc = s.add.text(tx, py + 72, T('sweepDesc'), { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: '13px', color: COLORS.textDim, wordWrap: { width: tw } }).setOrigin(0, 0);
  kids.push(desc);
  let y = py + 72 + Math.max(34, desc.height + 8);
  const rwLine = s.add.text(tx, y, '+' + g1 + ' ' + T('gold') + '  ·  +' + gm1 + ' ◆  ·  +' + x1 + ' XP',
    { fontFamily: 'Cinzel, Georgia, serif', fontSize: '14.5px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0, 0);
  kids.push(rwLine); y += 26;
  if (matTxt){
    const mt = s.add.text(tx, y, matTxt, { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13.5px', color: COLORS.text }).setOrigin(0, 0);
    kids.push(mt); y += 26;
  }
  const costLine = s.add.text(tx, y, '⚡ ' + cost1 + ' / ' + (HC.lang === 'id' ? 'serbuan' : 'raid') +
    '   ·   ' + T('energy') + ': ' + HC.save.energy,
    { fontFamily: 'Cinzel, Georgia, serif', fontSize: '13.5px', color: COLORS.text }).setOrigin(0, 0);
  kids.push(costLine);
  const run = (times) => {
    const r = doSweep(st.id, times, hard);
    c.destroy();
    if (!r.ok){
      uiToast(s, r.reason === 'energy' ? T('sweepNoEnergy') : T('sweepLocked'));
      return;
    }
    AudioMan.sfx(s, 'sfx-coin');
    uiToast(s, T('sweepDone') + '  +' + fmt(r.gold) + ' ' + T('gold') + '  +' + r.xpEach + ' XP/hero');
    s.scene.restart({ page });
  };
  kids.push(uiButton(s, W / 2 - 162, py + h - 44, 76, 48, '×1 ⚡' + cost1, () => run(1), { fontSize: 14 }));
  kids.push(uiButton(s, W / 2 - 54, py + h - 44, 76, 48, '×5 ⚡' + (cost1 * 5), () => run(5), { fontSize: 14 }));
  kids.push(uiButton(s, W / 2 + 54, py + h - 44, 76, 48, '×10 ⚡' + (cost1 * 10), () => run(10), { fontSize: 14 }));
  kids.push(uiButton(s, W / 2 + 162, py + h - 44, 76, 48, T('close'), () => c.destroy(), { fontSize: 14, fill: 0x141b36 }));
  c.add(kids);
  return c;
}

/* ============================= SpireScene =============================== */
/* Hollow Spire (endless tower): daftar lantai di sekitar progres, hadiah
   tiap lantai + status klaim, tombol masuk. Lantai f bisa dimainkan bila
   f <= highest+1; sisanya terkunci (ditampilkan sampai 9 lantai ke depan
   supaya pemain melihat apa yang menanti). Hadiah pertama hanya sekali per
   lantai; ulangi memberi gold 20% + XP + material, tanpa gems. */
class SpireScene extends Phaser.Scene {
  constructor(){ super('Spire'); }
  create(data){
    this.time.delayedCall(30, () => scrollifyList(this, 148));
    HC.scene = this;
    ensureSave();
    const W = SW(this), H = SH(this);
    const listX2 = 16, listW2 = W - 32; // v7.9.2 fix ikon macet (listX2 undefined)
    const land = LAND(this);
    uiSceneBg(this);
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-explore');
    // CP + Energy (pola ChaptersScene): strip di antara top bar dan judul.
    this._energyUI = energyBarUI(this, W/2, 62, 160, 'center',
      () => this.scene.restart({ page: this._page }));
    uiText(this, W - 16, 62, 'CP: ' + fmt(partyCP()), 13, COLORS.goldLight,
      { fontStyle: 'bold' }).setOrigin(1, 0.5);
    uiButton(this, W - 58, 88, 100, 30, '⚡ ' + T('refillEnergy'),
      () => showRefillDialog(this, () => this.scene.restart({ page: this._page })),
      { fontSize: 12 });
    this.time.addEvent({ delay: 1000, loop: true, callback: () => { if (this._energyUI) this._energyUI.refresh(); } });
    uiText(this, W/2, 112, '♜  ' + T('spireTitle'), 21, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    // Bila spire.json gagal dimuat, helper memakai angka fallback yang sama
    // — beri tahu pemain, bukan diam-diam.
    const hintTxt = HC.spire ? T('spireHint') : T('spireNoData');
    uiText(this, W/2, 136, hintTxt, 12.5, COLORS.textDim,
      { origin: 0.5, wordWrap: { width: W - 64 }, align: 'center' });
    const highest = spireHighest();
    const nextFloor = highest + 1;
    uiText(this, W/2, 162, T('spireHighest') + ': ' + highest + '   ·   ' + T('spireNextFloor') + ': ' + nextFloor,
      14, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    const top = 182;
    // Baris 5 baris teks (judul/musuh/stat/hadiah/target): rowH 100 supaya
    // baris ke-5 (target CP) tidak terpotong panel baris berikut (D-spire).
    const rowH = 100;
    const perPage = 999;
    // Daftar lantai 1..highest+10 (9 lantai terkunci ke depan terlihat).
    const totalFloors = highest + 10;
    const pages = Math.max(1, Math.ceil(totalFloors / perPage));
    const p = (data && data.page != null) ? Math.min(data.page, pages - 1)
      : Math.min(Math.floor(highest / perPage), pages - 1);
    this._page = p;
    const mine = partyCP();
    let y = top;
    const firstFloor = p * perPage + 1;
    const lastFloor = Math.min(totalFloors, (p + 1) * perPage);
    for (let f = firstFloor; f <= lastFloor; f++){
      const st = spireStageDef(f);
      const claimed = spireClaimed(f);
      const unlocked = spireUnlocked(f);
      const isBossRow = !!(st.boss || st.miniboss);
      const rec = spireRecTarget(f);
      const below = unlocked && mine < rec.cp;
      const cost = stageEnergyCost(st);
      const noEnergy = unlocked && HC.save.energy < cost;
      const enNames = st.enemies.map(id => { const e = enemyDef(id); return e ? enemyName(e) : id; }).join(', ');
      const totalHp = st.spireScaled.reduce((a, e) => a + e.hp, 0);
      const maxAtk = st.spireScaled.reduce((a, e) => Math.max(a, e.atk), 0);
      const rw = spireRewardFor(f);
      const mats = craftDropForStage(st).map(m => {
        const md = materialDef(m.id);
        return (md ? md.icon : '·') + '×' + m.qty;
      }).join(' ');
      uiPanel(this, listX2, y, listW2, rowH - 8, claimed ? 0x2e4a2e : (unlocked ? 0x182040 : 0x141b36), unlocked ? 0.94 : 0.85);
      uiText(this, listX2 + 14, y + 9, T('spireFloor') + ' ' + f +
        (st.boss ? '  ·  ' + T('boss') : st.miniboss ? '  ·  ' + T('miniboss') : '') +
        (claimed ? '  ·  ✓' : ''),
        15, unlocked ? COLORS.text : '#7e8db8', { fontStyle: 'bold' });
      const maxChars = Math.floor((W - 150) / 6.4);
      const shortNames = enNames.length > maxChars ? enNames.slice(0, maxChars - 1) + '…' : enNames;
      uiText(this, listX2 + 14, y + 26, shortNames, 11.5, unlocked ? COLORS.textDim : '#7e8db8');
      uiText(this, listX2 + 14, y + 43, T('spireTotalHp') + ' ' + fmt(totalHp) + '  ·  ' + T('spireMaxAtk') + ' ' + maxAtk + '  ·  ⚡' + cost,
        11.5, unlocked ? COLORS.goldLight : '#7e8db8');
      // Hadiah: ★ = hadiah pertama (belum diklaim), ↻ = ulangi.
      const rwTxt = claimed
        ? '↻ +' + rw.gold + 'g · +' + rw.xp + ' XP · ' + mats
        : '★ +' + rw.gold + 'g · +' + rw.gems + '◆ · ' + mats;
      uiText(this, listX2 + 14, y + 60, rwTxt, 11.5, unlocked ? COLORS.goldLight : '#7e8db8',
        { wordWrap: { width: W - 32 - 130 } });
      // Target CP: boss/miniboss WAJIB "Minimal CP", lantai biasa
      // "Disarankan: Lv X · CP Y" (pola stage). Soft gate — tombol aktif.
      const tgtTxt = isBossRow
        ? T('minCp') + ': ' + fmt(rec.cp)
        : T('recommended') + ': Lv ' + rec.level + ' · CP ' + fmt(rec.cp);
      uiText(this, listX2 + 14, y + 77, tgtTxt + (below ? '  ⚠' : ''), 11.5,
        below ? '#ff6b6b' : (isBossRow ? COLORS.goldLight : COLORS.textDim),
        { fontStyle: below ? 'bold' : 'normal' });
      if (claimed) uiText(this, W - 116, y + rowH / 2, '✓', 20, '#7ee081', { origin: 0.5 });
      if (unlocked){
        if (noEnergy) uiText(this, listX2 + listW2 - 56, y + rowH / 2 - 32, '⚡', 16, '#ff6b6b', { origin: 0.5 });
        uiButton(this, listX2 + listW2 - 56, y + rowH / 2, 84, 40,
          noEnergy ? '⚡ ' + cost : (HC.lang === 'id' ? 'Main' : 'Fight'),
          () => { tryEnterSpire(this, f); },
          { fontSize: 14, disabled: noEnergy, fill: 0x4a2a7a, borderColor: 0xc9a24d });
      } else {
        uiText(this, listX2 + listW2 - 56, y + rowH / 2, '🔒', 18, '#7e8db8', { origin: 0.5 });
      }
      if (unlocked && noEnergy){
        const zone = this.add.zone(16, y, W - 124, rowH - 8).setOrigin(0, 0).setInteractive();
        zone.input.cursor = 'pointer';
        zone.on('pointerdown', () => {
          showRefillDialog(this, () => this.scene.restart({ page: p }));
        });
      }
      y += rowH;
    }
    const py = y + 18;
    if (pages > 1){
    }
    uiText(this, W/2, H - 16, HC.lang === 'id'
      ? '★ hadiah pertama (sekali) · ↻ ulangi tanpa gems'
      : '★ first-clear reward (once) · ↻ repeat without gems',
      12, COLORS.textDark, { origin: 0.5, wordWrap: { width: W - 32 }, align: 'center' });
  }
}

/* ============================ HuntScene =================================== */
class HuntScene extends Phaser.Scene {
  constructor(){ super('Hunt'); }
  create(data){
    this.time.delayedCall(30, () => scrollifyList(this, 148));
    HC.scene = this;
    ensureSave();
    huntResetIfNeeded();
    const W = SW(this), H = SH(this);
    const listX2 = 16, listW2 = W - 32; // v7.9.2 fix ikon macet (listX2 undefined)
    const land = LAND(this);
    uiSceneBg(this);
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-explore');
    // CP + Energy (pola SpireScene): strip di antara top bar dan judul.
    this._energyUI = energyBarUI(this, W/2, 62, 160, 'center',
      () => this.scene.restart({ page: this._page }));
    uiText(this, W - 16, 62, 'CP: ' + fmt(partyCP()), 13, COLORS.goldLight,
      { fontStyle: 'bold' }).setOrigin(1, 0.5);
    uiButton(this, W - 58, 88, 100, 30, '⚡ ' + T('refillEnergy'),
      () => showRefillDialog(this, () => this.scene.restart({ page: this._page })),
      { fontSize: 12 });
    this.time.addEvent({ delay: 1000, loop: true, callback: () => { if (this._energyUI) this._energyUI.refresh(); } });
    uiText(this, W/2, 112, '🎯  ' + T('huntTitle'), 21, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    // Bila hunt.json gagal dimuat, helper memakai angka fallback yang sama
    // — beri tahu pemain, bukan diam-diam.
    const hintTxt = HC.hunt ? T('huntHint') : T('huntNoData');
    uiText(this, W/2, 136, hintTxt, 12.5, COLORS.textDim,
      { origin: 0.5, wordWrap: { width: W - 64 }, align: 'center' });
    const cap = huntDailyCap();
    const totalToday = huntTotalClearsToday();
    const totalCap = huntList().length * cap;
    uiText(this, W/2, 162, T('huntToday') + ': ' + totalToday + '/' + totalCap + ' ' +
      (HC.lang === 'id' ? 'kemenangan' : 'wins'),
      14, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    const top = 182;
    // Baris 5 baris teks (judul/musuh/stat/hadiah/target): rowH 100 supaya
    // baris ke-5 (target CP) tidak terpotong panel baris berikut (pola Spire).
    const rowH = 100;
    const perPage = 999;
    const totalHunts = huntList().length;
    const pages = Math.max(1, Math.ceil(totalHunts / perPage));
    const p = (data && data.page != null) ? Math.min(data.page, pages - 1) : 0;
    this._page = p;
    const mine = partyCP();
    let y = top;
    const firstIdx = p * perPage;
    const lastIdx = Math.min(totalHunts, (p + 1) * perPage);
    for (let idx = firstIdx; idx < lastIdx; idx++){
      const h = huntList()[idx];
      const st = huntStageDef(h.id);
      const unlocked = huntUnlocked(h.id);
      const capped = huntCapReached(h.id);
      const clears = huntClearsToday(h.id);
      const first = huntFirstCleared(h.id);
      const below = unlocked && mine < h.min_cp;
      const cost = stageEnergyCost(st);
      const noEnergy = unlocked && !capped && HC.save.energy < cost;
      // Nama musuh dengan jumlah (boss + pengiring yang sama digabung).
      const counts = {};
      for (const eid of st.enemies){
        const e = enemyDef(eid);
        const nm = e ? enemyName(e) : eid;
        counts[nm] = (counts[nm] || 0) + 1;
      }
      const enNames = Object.entries(counts).map(([nm, n]) => n > 1 ? nm + ' ×' + n : nm).join(', ');
      const totalHp = st.enemies.reduce((a, eid) => { const e = enemyDef(eid); return a + (e ? e.hp : 0); }, 0);
      const maxAtk = st.enemies.reduce((a, eid) => { const e = enemyDef(eid); return Math.max(a, e ? e.atk : 0); }, 0);
      const mats = craftDropForStage(st).map(m => {
        const md = materialDef(m.id);
        return (md ? md.icon : '·') + '×' + m.qty;
      }).join(' ');
      uiPanel(this, listX2, y, listW2, rowH - 8,
        !unlocked ? 0x141b36 : capped ? 0x2e2a1a : 0x182040, unlocked ? 0.94 : 0.85);
      uiText(this, listX2 + 14, y + 9, '🎯 ' + huntName(h) +
        '  ·  ' + T('boss') + (first ? '  ·  ✓' : ''),
        15, unlocked ? COLORS.text : '#7e8db8', { fontStyle: 'bold' });
      const maxChars = Math.floor((W - 150) / 6.4);
      const shortNames = enNames.length > maxChars ? enNames.slice(0, maxChars - 1) + '…' : enNames;
      uiText(this, listX2 + 14, y + 26, shortNames, 11.5, unlocked ? COLORS.textDim : '#7e8db8');
      uiText(this, listX2 + 14, y + 43, 'HP ' + fmt(totalHp) + '  ·  ATK ' + maxAtk + '  ·  ⚡' + cost + '  ·  ⬡ SSR',
        11.5, unlocked ? COLORS.goldLight : '#7e8db8');
      // Hadiah: ★ = kemenangan pertama (belum pernah, +10◆), ↻ = ulangi.
      const rwTxt = first
        ? '↻ +' + st.gold_reward + 'g · +' + st.xp_reward + ' XP · ' + mats
        : '★ +' + st.gold_reward + 'g · +' + st.gems_reward + '◆ · ' + mats;
      uiText(this, listX2 + 14, y + 60, rwTxt, 11.5, unlocked ? COLORS.goldLight : '#7e8db8',
        { wordWrap: { width: W - 32 - 130 } });
      // Target CP: boss WAJIB "Minimal CP" (pola stage). Soft gate — tombol
      // tetap aktif di bawah target. Baris ini juga menampilkan jatah harian.
      if (!unlocked){
        uiText(this, listX2 + 14, y + 77, '🔒 ' + T('huntLocked') + ' ' + h.unlock_stage +
          (HC.lang === 'id' ? ' dulu' : ' first'), 11.5, '#7e8db8', { fontStyle: 'bold' });
      } else {
        const tgtTxt = T('minCp') + ': ' + fmt(h.min_cp) + '  ·  ' +
          T('huntToday') + ' ' + clears + '/' + cap;
        uiText(this, listX2 + 14, y + 77, tgtTxt + (below ? '  ⚠' : ''), 11.5,
          capped ? '#c9a86a' : below ? '#ff6b6b' : COLORS.goldLight,
          { fontStyle: below ? 'bold' : 'normal' });
      }
      if (first) uiText(this, W - 116, y + rowH / 2, '✓', 20, '#7ee081', { origin: 0.5 });
      if (unlocked && capped){
        uiText(this, listX2 + listW2 - 56, y + rowH / 2, clears + '/' + cap, 14, '#c9a86a', { origin: 0.5, fontStyle: 'bold' });
      } else if (unlocked){
        if (noEnergy) uiText(this, listX2 + listW2 - 56, y + rowH / 2 - 32, '⚡', 16, '#ff6b6b', { origin: 0.5 });
        uiButton(this, listX2 + listW2 - 56, y + rowH / 2, 84, 40,
          noEnergy ? '⚡ ' + cost : (HC.lang === 'id' ? 'Main' : 'Fight'),
          () => { tryEnterHunt(this, h.id); },
          { fontSize: 14, disabled: noEnergy, fill: 0x4a2a7a, borderColor: 0xc9a24d });
      } else {
        uiText(this, listX2 + listW2 - 56, y + rowH / 2, '🔒', 18, '#7e8db8', { origin: 0.5 });
      }
      if (unlocked && !capped && noEnergy){
        const zone = this.add.zone(16, y, W - 124, rowH - 8).setOrigin(0, 0).setInteractive();
        zone.input.cursor = 'pointer';
        zone.on('pointerdown', () => {
          showRefillDialog(this, () => this.scene.restart({ page: p }));
        });
      }
      y += rowH;
    }
    const py = y + 18;
    if (pages > 1){
    }
    uiText(this, W/2, H - 16, HC.lang === 'id'
      ? '★ hadiah pertama 10◆ (sekali) · ↻ ulangi tanpa gems · maks 3 kemenangan/hari per Perburuan'
      : '★ first-clear 10◆ (once) · ↻ repeat without gems · max 3 wins/day per Hunt',
      12, COLORS.textDark, { origin: 0.5, wordWrap: { width: W - 32 }, align: 'center' });
  }
}


/* ============================ LabyrinthScene ============================== */
class LabyrinthScene extends Phaser.Scene {
  constructor(){ super('Labyrinth'); }
  create(data){
    this.time.delayedCall(30, () => scrollifyList(this, 148));
    HC.scene = this;
    ensureSave();
    labResetIfNeeded();
    const W = SW(this), H = SH(this);
    const land = LAND(this);
    uiSceneBg(this);
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-explore');
    // CP + Energy (pola SpireScene/HuntScene): strip di antara top bar dan judul.
    this._energyUI = energyBarUI(this, W/2, 62, 160, 'center', () => this.scene.restart());
    uiText(this, W - 16, 62, 'CP: ' + fmt(partyCP()), 13, COLORS.goldLight,
      { fontStyle: 'bold' }).setOrigin(1, 0.5);
    uiButton(this, W - 58, 88, 100, 30, '⚡ ' + T('refillEnergy'),
      () => showRefillDialog(this, () => this.scene.restart()),
      { fontSize: 12 });
    this.time.addEvent({ delay: 1000, loop: true, callback: () => { if (this._energyUI) this._energyUI.refresh(); } });
    uiText(this, W/2, 112, '🌀  ' + T('labyrinthTitle'), 21, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    // Bila labyrinth.json gagal dimuat, helper memakai angka fallback yang
    // sama — beri tahu pemain, bukan diam-diam.
    // Hint di-anchor ATAS (origin 0.5, 0) di y=132: anchor tengah (0.5)
    // membuat blok 2-3 baris menjalar ke ATAS dan menabrak judul (cacat
    // visual 10 Des 2026, terlihat di lb-02/lb-03/lb-05).
    const hintTxt = HC.labyrinth ? T('labyrinthHint') : T('labyrinthNoData');
    uiText(this, W/2, 132, hintTxt, 12.5, COLORS.textDim,
      { origin: [0.5, 0], wordWrap: { width: W - 64 }, align: 'center' });
    // Posisi tombol untuk smoke test (dibaca window.__HC lewat scene):
    // {start, options:[{x,y}], boss, endRun, shop:{items, continue},
    //  event:{open, leave, continue}}.
    this._testButtons = { options: [] };
    const run = labRun();
    // Konten mulai di bawah hint (hint di-anchor atas y=132, 2-3 baris
    // → berakhir ~166-183; portrait 190, landscape 176).
    const top = land ? 176 : 190;
    if (!run){
      this._renderNoRun(W, H, land, top);
    } else if (run.step >= 9){
      const statusBottom = this._renderRunStatus(W, H, land, top);
      this._renderBossCard(W, H, land, statusBottom + 26);
      this._renderEndRun(W, H, land);
    } else {
      const statusBottom = this._renderRunStatus(W, H, land, top);
      this._renderOptions(W, H, land, statusBottom + 26);
      this._renderEndRun(W, H, land);
    }
    uiText(this, W/2, H - 16, HC.lang === 'id'
      ? 'HP bertahan antar battle · Hadiah tetap dibawa pulang bila kalah · Maks 3 run/hari'
      : 'HP carries over between battles · Rewards stay with you if you fall · Max 3 runs/day',
      12, COLORS.textDark, { origin: 0.5, wordWrap: { width: W - 32 }, align: 'center' });
  }
  _renderRunStatus(W, H, land, top){
    const run = labRun();
    const step = run.step;
    const floor = step >= 9 ? 4 : labFloorOf(step);
    const floorTxt = step >= 9
      ? T('labyrinthBoss')
      : T('labyrinthFloor') + ' ' + floor + ' · ' + T('labyrinthStep') + ' ' + (step + 1) + '/9';
    uiText(this, W/2, top, floorTxt + '   ·   ' + T('labyrinthRunsToday') + ': ' + labRunsToday() + '/' + labEntryCfg().daily_cap,
      14, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    // Jalur yang sudah dilewati (ikon node) + '…' bila masih ada langkah.
    const icons = run.picked.map(p => labNodeMeta(p.type).icon).join(' → ');
    const pathTxt = T('labyrinthPath') + ': ' + (icons || '—') + (step < 9 ? ' → …' : '');
    uiText(this, W/2, top + 22, pathTxt, 12.5, COLORS.textDim,
      { origin: 0.5, wordWrap: { width: W - 32 }, align: 'center' });
    // HP party (persist antar battle) — satu baris yang bisa wrap 2 baris
    // di portrait; baris hadiah di bawahnya dihitung dari tinggi aktual
    // teks HP supaya tidak bertabrakan.
    const hpT = uiText(this, W/2, top + 44, T('labyrinthPartyHp') + ': ' + labPartyHpText(), 12, COLORS.text,
      { origin: 0.5, wordWrap: { width: W - 32 }, align: 'center' });
    // Hadiah yang sudah didapat run ini (tetap dibawa pulang bila kalah).
    const coll = labCollectedText();
    const collY = top + 44 + Math.ceil(hpT.height) + 10;
    uiText(this, W/2, collY, T('labyrinthCollected') + ': ' + (coll || '—'), 12, COLORS.goldLight,
      { origin: 0.5, wordWrap: { width: W - 32 }, align: 'center' });
    return collY;
  }
  _renderNoRun(W, H, land, top){
    const entry = labEntryCfg();
    const unlocked = labUnlocked();
    const capped = labCapReached();
    const noEnergy = HC.save.energy < entry.energy_cost;
    const panelH = land ? 108 : 150;
    uiPanel(this, 16, top, W - 32, panelH);
    const lines = [
      (HC.lang === 'id' ? 'Biaya masuk: ⚡' : 'Entry cost: ⚡') + entry.energy_cost +
        (HC.lang === 'id' ? ' per run · Maks ' : ' per run · Max ') + entry.daily_cap +
        (HC.lang === 'id' ? ' run/hari' : ' runs/day'),
      (HC.lang === 'id' ? 'Disarankan: Lv ' : 'Recommended: Lv ') + entry.rec_level + ' · CP ' + fmt(entry.rec_cp) +
        ' · ' + T('labyrinthBoss') + ' — ' + T('minCp') + ': ' + fmt(entry.boss_min_cp),
      (HC.lang === 'id' ? 'Hadiah boss: +300g · +20◆ · 🌑×5 · ⛏×2' : 'Boss reward: +300g · +20◆ · 🌑×5 · ⛏×2'),
      unlocked
        ? (HC.lang === 'id' ? '✓ Terbuka — 9 langkah + boss akhir' : '✓ Unlocked — 9 steps + final boss')
        : '🔒 ' + T('labyrinthLocked') + ' ' + entry.unlock_stage + (HC.lang === 'id' ? ' dulu' : ' first'),
    ];
    lines.forEach((ln, i) => {
      uiText(this, 30, top + 12 + i * (land ? 24 : 30), ln, 12.5,
        i === 3 && !unlocked ? '#ff6b6b' : COLORS.text,
        { fontStyle: i === 3 && !unlocked ? 'bold' : 'normal', wordWrap: { width: W - 60 } });
    });
    const by = top + panelH + 34;
    const btnLabel = capped
      ? T('labyrinthCapReached')
      : '🌀 ' + T('labyrinthStart') + ' (⚡' + entry.energy_cost + ')';
    const disabled = !unlocked || capped || noEnergy;
    uiButton(this, W/2, by, Math.min(W - 64, 340), 48, btnLabel,
      () => {
        const r = labStartRun();
        if (r.ok){ this.scene.restart(); return; }
        if (r.reason === 'energy') showRefillDialog(this, () => this.scene.restart());
        else uiToast(this, r.reason === 'cap' ? T('labyrinthCapReached') : T('labyrinthLocked') + ' ' + entry.unlock_stage);
      }, { fontSize: capped ? 13 : 16, disabled });
    this._testButtons.start = { x: W/2, y: by };
    if (noEnergy && unlocked && !capped){
      uiText(this, W/2, by + 36, '⚡ ' + T('notEnoughEnergy'), 12, '#ff6b6b', { origin: 0.5 });
    }
    // Riwayat run (5 terakhir, terbaru dulu).
    const histY = by + (noEnergy && unlocked && !capped ? 62 : 44);
    uiText(this, 30, histY, T('labyrinthHistory'), 14, COLORS.goldLight, { fontStyle: 'bold' });
    const hist = (HC.save.labyrinth.history || []).slice(-5).reverse();
    if (!hist.length){
      uiText(this, 30, histY + 24, T('labyrinthNoHistory'), 12, COLORS.textDim);
    } else {
      hist.forEach((h, i) => {
        const res = h.result === 'win' ? '✓ ' + T('labyrinthWin')
          : h.result === 'lose' ? '✗ ' + T('labyrinthLose') : '– ' + T('labyrinthAbandoned');
        const mats = Object.entries(h.materials || {}).map(([id, q]) => {
          const md = materialDef(id);
          return (md ? md.icon : '·') + '×' + q;
        }).join(' ');
        uiText(this, 30, histY + 24 + i * 22,
          res + ' · ' + T('labyrinthStep') + ' ' + h.depth + '/9 · +' + h.gold + 'g' +
          (h.gems ? ' · +' + h.gems + '◆' : '') + (mats ? ' · ' + mats : '') + ' · ' + h.date,
          12, COLORS.textDim, { wordWrap: { width: W - 60 } });
      });
    }
  }
  _renderOptions(W, H, land, top){
    const run = labRun();
    const step = run.step;
    const node = run.map[step];
    const opts = node.options;
    const cardH = land ? 148 : 92;
    const gap = 10;
    const cardW = land ? (W - 32 - gap * 2) / 3 : W - 32;
    opts.forEach((opt, idx) => {
      const x = land ? 16 + idx * (cardW + gap) : 16;
      const y = land ? top : top + idx * (cardH + gap);
      this._drawOptionCard(x, y, cardW, cardH, opt, step, idx, land);
    });
  }
  _drawOptionCard(x, y, w, h, opt, step, idx, land){
    const W = SW(this);
    const meta = labNodeMeta(opt.type);
    const floor = labFloorOf(step);
    uiPanel(this, x, y, w, h);
    const tx = x + 14;
    const tw = land ? w - 28 : w - 28 - 96;
    uiText(this, tx, y + 9, meta.icon + ' ' + meta.name + ' · ' + T('labyrinthFloor') + ' ' + floor,
      15, COLORS.text, { fontStyle: 'bold', wordWrap: { width: tw } });
    if (opt.type === 'battle'){
      const st = labStageDef(step, idx);
      const enNames = st ? st.enemies.map(id => { const e = enemyDef(id); return e ? enemyName(e) : id; }).join(', ') : '';
      const totalHp = st ? st.labScaled.reduce((a, e) => a + e.hp, 0) : 0;
      const maxAtk = st ? st.labScaled.reduce((a, e) => Math.max(a, e.atk), 0) : 0;
      const maxChars = Math.max(10, Math.floor(tw / 6.4));
      const shortNames = enNames.length > maxChars ? enNames.slice(0, maxChars - 1) + '…' : enNames;
      uiText(this, tx, y + 28, shortNames, 11.5, COLORS.textDim, { wordWrap: { width: tw } });
      uiText(this, tx, y + 45, 'HP ' + fmt(totalHp) + ' · ATK ' + maxAtk + ' · +' + st.gold_reward + 'g · +' + st.xp_reward + ' XP',
        11.5, COLORS.goldLight, { wordWrap: { width: tw } });
      const rec = labRecTarget(step);
      const below = partyCP() < rec.cp;
      uiText(this, tx, y + 62, T('recommended') + ': Lv ' + rec.level + ' · CP ' + fmt(rec.cp) + (below ? '  ⚠' : ''),
        11.5, below ? '#ff6b6b' : COLORS.textDim, { fontStyle: below ? 'bold' : 'normal' });
      if (land) uiText(this, tx, y + 79, '⚡ 0 — ' + (HC.lang === 'id' ? 'sudah dibayar di awal run' : 'already paid at run start'),
        11, COLORS.textDim);
    } else if (opt.type === 'treasure'){
      const rw = labTreasureRewards(floor);
      const md = materialDef(rw.material);
      uiText(this, tx, y + 28, T('labyrinthTreasureDesc'), 11.5, COLORS.textDim, { wordWrap: { width: tw } });
      uiText(this, tx, y + 45, '+' + rw.gold + 'g · ' + (md ? md.icon : '·') + '×' + rw.qty, 11.5, COLORS.goldLight);
    } else if (opt.type === 'rest'){
      uiText(this, tx, y + 28, T('labyrinthRestDesc'), 11.5, COLORS.textDim, { wordWrap: { width: tw } });
      uiText(this, tx, y + 45, 'HP +50%', 11.5, COLORS.goldLight);
    } else if (opt.type === 'shop'){
      uiText(this, tx, y + 28, T('labyrinthShopDesc'), 11.5, COLORS.textDim, { wordWrap: { width: tw } });
      uiText(this, tx, y + 45, '🧪 20g · 🔷 25g · 🪶 80g', 11.5, COLORS.goldLight);
    } else if (opt.type === 'event'){
      uiText(this, tx, y + 28, T('labyrinthEventDesc'), 11.5, COLORS.textDim, { wordWrap: { width: tw } });
    }
    // Tombol Pilih: portrait di kanan kartu, landscape di bawah kartu.
    const bx = land ? x + w/2 : x + w - 56;
    const by = land ? y + h - 26 : y + h/2;
    const bw = land ? 130 : 84, bh = land ? 36 : 40;
    uiButton(this, bx, by, bw, bh, HC.lang === 'id' ? 'Pilih' : 'Choose',
      () => this._pickNode(opt.type, step, idx), { fontSize: 14 });
    this._testButtons.options[idx] = { x: bx, y: by, type: opt.type };
  }
  _pickNode(type, step, idx){
    if (type === 'battle'){ tryEnterLabyrinthBattle(this, step, idx); return; }
    if (type === 'treasure'){
      const r = labApplyTreasure(step);
      if (r.ok){ uiToast(this, T('labyrinthTreasureGot') + ' +' + r.gold + 'g'); this.scene.restart(); }
      return;
    }
    if (type === 'rest'){
      const r = labApplyRest(step);
      if (r.ok){ uiToast(this, T('labyrinthRested')); this.scene.restart(); }
      return;
    }
    if (type === 'shop'){ this._showShopPanel(step); return; }
    if (type === 'event'){ this._showEventPanel(step); return; }
  }
  _showShopPanel(step){
    const W = SW(this), H = SH(this);
    const c = this.add.container(0, 0).setDepth(300);
    const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0, 0).setInteractive();
    const pw = Math.min(W - 48, 420), ph = 300;
    const px = (W - pw)/2, py = (H - ph)/2;
    const panel = uiPanel(this, px, py, pw, ph);
    const title = uiText(this, W/2, py + 26, '🛒 ' + T('labyrinthShop'), 19, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    const goldTxt = uiText(this, W/2, py + 52, T('gold') + ': ' + HC.save.gold, 13, COLORS.goldLight, { origin: 0.5 });
    c.add([dim, panel, title, goldTxt]);
    this._testButtons.shop = { items: {}, continue: null };
    labShopItems().forEach((it, i) => {
      // Baris 54px: nama di baris 1 (tanpa deskripsi — teks panjang
      // menabrak tombol harga, cacat visual 10 Des 2026 di lb-04),
      // deskripsi + jumlah dimiliki di baris 2 (wordWrap, tidak
      // melewati tombol harga).
      const iy = py + 88 + i * 54;
      const nm = HC.lang === 'id' ? (it.name_id || it.name_en) : it.name_en;
      const desc = HC.lang === 'id' ? (it.desc_id || it.desc_en) : it.desc_en;
      const have = HC.save.inv[it.id] || 0;
      c.add(uiText(this, px + 20, iy, it.icon + ' ' + nm, 13, COLORS.text,
        { wordWrap: { width: pw - 160 } }));
      c.add(uiText(this, px + 20, iy + 18, desc + ' · ' + (HC.lang === 'id' ? 'Dimiliki: ' : 'Owned: ') + have,
        11, COLORS.textDim, { wordWrap: { width: pw - 160 } }));
      const b = uiButton(this, px + pw - 70, iy + 12, 110, 36, it.price_gold + 'g', () => {
        const r = labBuyConsumable(it.id);
        if (r.ok){ uiToast(this, T('labyrinthShopBought') + ' ' + nm); c.destroy(); this.scene.restart(); }
        else uiToast(this, T('notEnoughGold'));
      }, { fontSize: 13, disabled: HC.save.gold < it.price_gold });
      c.add(b);
      this._testButtons.shop.items[it.id] = { x: px + pw - 70, y: iy + 12 };
    });
    const contB = uiButton(this, W/2, py + ph - 34, 220, 44, T('labyrinthContinue'),
      () => { labResolveNode(step, 'shop'); c.destroy(); this.scene.restart(); }, { fontSize: 14 });
    c.add(contB);
    this._testButtons.shop.continue = { x: W/2, y: py + ph - 34 };
    const closeB = uiButton(this, px + pw - 20, py + 14, 36, 30, '✕', () => c.destroy(), { fontSize: 14 });
    c.add(closeB);
  }
  _showEventPanel(step){
    const W = SW(this), H = SH(this);
    const c = this.add.container(0, 0).setDepth(300);
    const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0, 0).setInteractive();
    const pw = Math.min(W - 48, 420), ph = 280;
    const px = (W - pw)/2, py = (H - ph)/2;
    const panel = uiPanel(this, px, py, pw, ph);
    const title = uiText(this, W/2, py + 26, '❓ ' + T('labyrinthEvent'), 19, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    const desc = uiText(this, W/2, py + 56, T('labyrinthEventDesc'), 13, COLORS.text,
      { origin: 0.5, wordWrap: { width: pw - 40 }, align: 'center' });
    c.add([dim, panel, title, desc]);
    this._testButtons.event = { open: null, leave: null, continue: null };
    const openB = uiButton(this, W/2 - 105, py + 130, 190, 44, HC.lang === 'id' ? 'Buka Peti' : 'Open Chest',
      () => {
        const r = labApplyEvent(step, 'open');
        if (!r.ok) return;
        openB.destroy(); leaveB.destroy();
        const msg = r.kind === 'gold'
          ? T('labyrinthEventGold') + ' +' + r.qty + 'g'
          : T('labyrinthEventMat') + ' +' + r.qty + ' ' + (materialDef(r.material) ? materialName(materialDef(r.material)) : r.material);
        c.add(uiText(this, W/2, py + 130, msg, 15, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold', wordWrap: { width: pw - 40 }, align: 'center' }));
        this._addEventContinue(c, W, py, ph, step);
      }, { fontSize: 14 });
    const leaveB = uiButton(this, W/2 + 105, py + 130, 190, 44, HC.lang === 'id' ? 'Tinggalkan' : 'Leave It',
      () => {
        const r = labApplyEvent(step, 'leave');
        if (!r.ok) return;
        openB.destroy(); leaveB.destroy();
        c.add(uiText(this, W/2, py + 130, T('labyrinthEventLeft'), 15, COLORS.text, { origin: 0.5 }));
        this._addEventContinue(c, W, py, ph, step);
      }, { fontSize: 14 });
    c.add([openB, leaveB]);
    this._testButtons.event.open = { x: W/2 - 105, y: py + 130 };
    this._testButtons.event.leave = { x: W/2 + 105, y: py + 130 };
  }
  _addEventContinue(c, W, py, ph, step){
    const contB = uiButton(this, W/2, py + ph - 40, 220, 44, T('labyrinthContinue'),
      () => { c.destroy(); this.scene.restart(); }, { fontSize: 14 });
    c.add(contB);
    this._testButtons.event.continue = { x: W/2, y: py + ph - 40 };
  }
  _renderBossCard(W, H, land, top){
    const entry = labEntryCfg();
    const boss = labBossDef();
    const totalHp = boss ? boss.labScaled.reduce((a, e) => a + e.hp, 0) : 0;
    const maxAtk = boss ? boss.labScaled.reduce((a, e) => Math.max(a, e.atk), 0) : 0;
    const cardH = land ? 132 : 110;
    const cardW = land ? Math.min(W - 32, 520) : W - 32;
    const cx = land ? (W - cardW)/2 : 16;
    uiPanel(this, cx, top, cardW, cardH, 0x3a1a1a);
    uiText(this, cx + 14, top + 9, '♛ ' + (boss ? enemyName(enemyDef(boss.enemies[0])) : 'Hollow King') + ' · ' + T('labyrinthBoss'),
      16, COLORS.goldLight, { fontStyle: 'bold' });
    uiText(this, cx + 14, top + 30, T('labyrinthBossIntro'), 12.5, COLORS.textDim, { wordWrap: { width: cardW - 28 } });
    uiText(this, cx + 14, top + 52, 'HP ' + fmt(totalHp) + ' · ATK ' + maxAtk + ' · ' +
      (HC.lang === 'id' ? 'Hadiah: ' : 'Reward: ') + '+300g · +20◆ · 🌑×5 · ⛏×2',
      12.5, COLORS.goldLight, { wordWrap: { width: cardW - 28 } });
    const below = partyCP() < entry.boss_min_cp;
    uiText(this, cx + 14, top + 72, T('minCp') + ': ' + fmt(entry.boss_min_cp) + ' · CP kamu: ' + fmt(partyCP()) + (below ? '  ⚠' : ''),
      12.5, below ? '#ff6b6b' : COLORS.textDim, { fontStyle: below ? 'bold' : 'normal' });
    if (land){
      uiText(this, cx + 14, top + 92, '⚡ 0 — ' + (HC.lang === 'id' ? 'sudah dibayar di awal run' : 'already paid at run start'), 11, COLORS.textDim);
    }
    const bx = land ? W/2 - 110 : W/2;
    const by = land ? top + cardH + 36 : top + cardH + 34;
    // Simpan y tombol boss untuk _renderEndRun: di landscape, tombol
    // Akhiri Run diletakkan BERDAMPINGAN (bukan di bawah) — ruang
    // vertikal 510px tidak cukup untuk dua tombol bertumpuk (tabrakan
    // di lb-17).
    if (land) this._labBossBtnY = by;
    uiButton(this, bx, by, Math.min(W - 64, 300), 48, '⚔ ' + T('labyrinthFightBoss'),
      () => tryEnterLabyrinthBoss(this), { fontSize: 16 });
    this._testButtons.boss = { x: bx, y: by };
  }
  _renderEndRun(W, H, land){
    // Boss view landscape: Akhiri Run berdampingan dengan tombol Lawan
    // Boss di y yang sama (lihat _renderBossCard); selain itu di tengah
    // bawah (H-64).
    const run = labRun();
    const bossLand = land && run && run.step >= 9 && this._labBossBtnY;
    const by = bossLand ? this._labBossBtnY : H - 64;
    const bx = bossLand ? W/2 + 170 : W/2;
    uiButton(this, bx, by, 180, 40, T('labyrinthEnd'),
      () => {
        uiConfirm(this, T('labyrinthEndConfirm'), () => {
          labEndRun('abandoned');
          this.scene.restart();
        }, null);
      }, { fontSize: 13, fill: 0x141b36 });
    this._testButtons.endRun = { x: W/2, y: by };
  }
}


/* ============================ ExpeditionScene ============================= */
class ExpeditionScene extends Phaser.Scene {
  constructor(){ super('Expedition'); }
  create(data){
    this.time.delayedCall(30, () => scrollifyList(this, 148));
    HC.scene = this;
    ensureSave();
    const W = SW(this), H = SH(this);
    const listX2 = 16, listW2 = W - 32; // v7.9.2 fix ikon macet (listX2 undefined)
    const land = LAND(this);
    uiSceneBg(this);
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-explore');
    uiText(this, W/2, 104, T('expeditionTitle'), 21, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    const hintTxt = HC.expedition ? T('expeditionHint') : T('expeditionNoData');
    // Polish: hint di-anchor ATAS di y=122 (dulu berpusat di y=136) dan
    // dipendekkan — blok 3 baris yang berpusat menjalar ke ATAS dan menabrak
    // judul "EKSPEDISI" di 390. Label slot dihitung dari tinggi aktual hint
    // supaya tidak bertabrakan bila hint membungkus 3 baris.
    const hintT = uiText(this, W/2, 122, hintTxt, 12.5, COLORS.textDim,
      { origin: [0.5, 0], wordWrap: { width: W - 64 }, align: 'center' });
    // ---- Slot ekspedisi (2) ----
    const slots = expeditionSlots();
    const maxSlots = expeditionMaxSlots();
    const slotLabelY = 122 + Math.ceil(hintT.height) + 8;
    uiText(this, 16, slotLabelY, T('expeditionSlots') + ' · ' + T('expeditionDone') + ': ' +
      (HC.save.expeditions.done || 0), 13, COLORS.goldLight, { fontStyle: 'bold' });
    const slotTop = slotLabelY + 20, slotH = 78, slotGap = 8;
    const slotW = land ? (W - 32 - (maxSlots - 1) * slotGap) / maxSlots : W - 32;
    this._cdTexts = [];
    slots.forEach((sl, i) => {
      const sx = land ? 16 + i * (slotW + slotGap) : 16;
      const sy = land ? slotTop : slotTop + i * (slotH + slotGap);
      const ready = sl && expeditionSlotReady(i);
      uiPanel(this, sx, sy, slotW, slotH - 8,
        !sl ? 0x141b36 : ready ? 0x2e4a2e : 0x182040, sl ? 0.94 : 0.85);
      if (!sl){
        uiText(this, sx + 14, sy + 12, (i + 1) + '. ' + T('expeditionEmpty'), 14,
          '#7e8db8', { fontStyle: 'bold' });
        uiText(this, sx + 14, sy + 34, HC.lang === 'id'
          ? 'Pilih ekspedisi di bawah untuk mengisi slot ini.'
          : 'Pick an expedition below to fill this slot.',
          11.5, '#7e8db8', { wordWrap: { width: slotW - 28 } });
        return;
      }
      const e = expeditionDef(sl.id);
      const heroNames = (sl.heroes || []).map(hid => {
        const h = heroDef(hid);
        return h ? h.name + ' Lv' + ((HC.save.owned[hid] || {}).lvl || 1) : hid;
      }).join(', ');
      uiText(this, sx + 14, sy + 9, (i + 1) + '. ' + (e ? expeditionName(e) : sl.id), 14,
        COLORS.text, { fontStyle: 'bold', wordWrap: { width: slotW - 28 - (ready ? 110 : 0) } });
      const maxChars = Math.floor((slotW - 28) / 6.4);
      const shortHeroes = heroNames.length > maxChars ? heroNames.slice(0, maxChars - 1) + '…' : heroNames;
      uiText(this, sx + 14, sy + 28, shortHeroes, 11.5, COLORS.textDim,
        { wordWrap: { width: slotW - 28 - (ready ? 110 : 0) } });
      if (ready){
        uiText(this, sx + 14, sy + 48, '✓ ' + T('expeditionReady'), 13, '#7ee081', { fontStyle: 'bold' });
        uiButton(this, sx + slotW - 62, sy + (slotH - 8) / 2, 104, 40, T('expeditionClaim'), () => {
          const res = expeditionClaim(i);
          if (res.ok) uiToast(this, T('expeditionClaimed') + ' ' + expeditionRewardText(res.expedition));
          else uiToast(this, res.reason || '');
          this.scene.restart();
        }, { fontSize: 13 });
      } else {
        const cd = uiText(this, sx + 14, sy + 48, T('expeditionRemaining') + ': ' + fmtHMS(expeditionRemainingMs(i)),
          13, COLORS.goldLight, { fontStyle: 'bold' });
        this._cdTexts.push({ slot: i, text: cd });
        // Hadiah TIDAK ditulis di kartu slot (sudah ada di baris daftar
        // ekspedisi) — baris ke-4 di kartu 78px terpotong panel (D-exp).
      }
    });
    // Countdown tiap detik; bila ada slot yang baru selesai, restart scene
    // supaya tombol Ambil Hadiah muncul (sekali saja per perubahan).
    this._flipped = false;
    this.time.addEvent({ delay: 1000, loop: true, callback: () => {
      let anyReady = false;
      for (const cd of this._cdTexts){
        if (expeditionSlotReady(cd.slot)){ anyReady = true; }
        else cd.text.setText(T('expeditionRemaining') + ': ' + fmtHMS(expeditionRemainingMs(cd.slot)));
      }
      if (anyReady && !this._flipped){
        this._flipped = true;
        this.scene.restart();
      }
    } });
    // ---- Daftar ekspedisi ----
    const listTop = land ? slotTop + slotH + 14 : slotTop + maxSlots * (slotH + slotGap) + 6;
    // Landscape: baris 84px supaya baris paginasi (y+18) tidak menabrak
    // footer (H-16) — dengan 92px tombol ‹ › menimpa teks footer (D-exp).
    const rowH = land ? 84 : 92;
    const perPage = 999;
    const total = expeditionList().length;
    const pages = Math.max(1, Math.ceil(total / perPage));
    const pg = (data && data.page != null) ? Math.min(data.page, pages - 1) : 0;
    this._page = pg;
    const mine = partyCP();
    let y = listTop;
    const firstIdx = pg * perPage;
    const lastIdx = Math.min(total, (pg + 1) * perPage);
    for (let idx = firstIdx; idx < lastIdx; idx++){
      const e = expeditionList()[idx];
      const unlocked = expeditionUnlocked(e.id);
      const sel = (data && data.sel) === e.id;
      const rwTxt = expeditionRewardText(e);
      uiPanel(this, listX2, y, listW2, rowH - 8,
        !unlocked ? 0x141b36 : sel ? 0x3a2a12 : 0x182040, unlocked ? 0.94 : 0.85);
      uiText(this, listX2 + 14, y + 9, '🧭 ' + expeditionName(e) +
        '  ·  ' + fmtExpDuration(e.duration_min) + '  ·  ' +
        (e.heroes || 1) + ' ' + T('expeditionHeroes') + (sel ? '  ✓' : ''),
        14.5, unlocked ? COLORS.text : '#7e8db8', { fontStyle: 'bold' });
      const maxChars = Math.floor((W - 150) / 6.4);
      const desc = expeditionDesc(e);
      const shortDesc = desc.length > maxChars ? desc.slice(0, maxChars - 1) + '…' : desc;
      uiText(this, listX2 + 14, y + 27, shortDesc, 11.5, unlocked ? COLORS.textDim : '#7e8db8');
      uiText(this, listX2 + 14, y + 44, rwTxt, 11.5, unlocked ? COLORS.goldLight : '#7e8db8',
        { wordWrap: { width: W - 32 - 130 } });
      if (!unlocked){
        uiText(this, listX2 + 14, y + 61, '🔒 ' + T('expeditionLocked') + ' ' + (e.unlock_stage || '') +
          (HC.lang === 'id' ? ' dulu' : ' first'), 11.5, '#7e8db8', { fontStyle: 'bold' });
        uiText(this, listX2 + listW2 - 56, y + rowH / 2, '🔒', 18, '#7e8db8', { origin: 0.5 });
      } else {
        uiText(this, listX2 + 14, y + 61, T('expeditionMinLevel') + ' ' + (e.min_level || 1) +
          '  ·  CP: ' + fmt(mine), 11.5, COLORS.textDim);
        uiButton(this, listX2 + listW2 - 56, y + rowH / 2, 84, 40,
          sel ? '✓' : (HC.lang === 'id' ? 'Pilih' : 'Select'), () => {
            if (expeditionFreeSlot() < 0){ uiToast(this, T('expeditionNoSlot')); return; }
            this.scene.restart({ page: pg, sel: e.id, picked: [], pickPage: 0 });
          }, { fontSize: 13 });
      }
      y += rowH;
    }
    const py = y + 18;
    if (pages > 1){
    }
    uiText(this, W/2, H - 16, HC.lang === 'id'
      ? 'Hero party tidak bisa dikirim · hero ekspedisi kembali setelah hadiah diambil'
      : 'Party heroes cannot be sent · expedition heroes return once rewards are collected',
      12, COLORS.textDark, { origin: 0.5, wordWrap: { width: W - 32 }, align: 'center' });
    // ---- Modal pilih hero (dibuka bila ada data.sel) ----
    if (data && data.sel) this.showHeroPicker(data);
  }
  /* Modal pilih hero: daftar hero yang dimiliki (paginasi 8/baris halaman),
     hero party / hero ekspedisi ditandai dan tidak bisa dipilih; tombol
     Kirim aktif hanya bila jumlah yang dipilih = syarat ekspedisi. */
  showHeroPicker(data){
    const W = SW(this), H = SH(this);
    const e = expeditionDef(data.sel);
    if (!e) return;
    const need = e.heroes || 1;
    const picked = (data.picked || []).filter(id => HC.save.owned[id]);
    const ownedIds = Object.keys(HC.save.owned).sort((a, b) => {
      const pa = HC.save.party.includes(a) ? 1 : 0, pb = HC.save.party.includes(b) ? 1 : 0;
      if (pa !== pb) return pa - pb;
      return (HC.save.owned[b].lvl || 1) - (HC.save.owned[a].lvl || 1);
    });
    const perPage = 8;
    const pages = Math.max(1, Math.ceil(ownedIds.length / perPage));
    const pg = Math.min(data.pickPage || 0, pages - 1);
    const c = this.add.container(0, 0).setDepth(900);
    const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0, 0).setInteractive();
    const w = Math.min(W - 40, 560), h = Math.min(H - 100, 560);
    const px = (W - w) / 2, py = (H - h) / 2;
    const panel = uiPanel(this, px, py, w, h);
    const title = this.add.text(W/2, py + 20, expeditionName(e), { fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '19px', fontStyle: 'bold', color: COLORS.goldLight }).setOrigin(0.5, 0.5);
    const sub = this.add.text(W/2, py + 44, T('expeditionPickHeroes') + ' — ' + picked.length + '/' + need +
      ' · ' + T('expeditionMinLevel') + ' ' + (e.min_level || 1), { fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '13px', color: COLORS.textDim }).setOrigin(0.5, 0.5);
    c.add([dim, panel, title, sub]);
    const rowH = 40, rowTop = py + 66;
    const slice = ownedIds.slice(pg * perPage, (pg + 1) * perPage);
    slice.forEach((hid, i) => {
      const hd = heroDef(hid);
      const o = HC.save.owned[hid];
      const inParty = HC.save.party.includes(hid);
      const busy = expeditionHeroBusy(hid);
      const under = (o.lvl || 1) < (e.min_level || 1);
      const isPicked = picked.includes(hid);
      const blocked = inParty || busy || under;
      const ry = rowTop + i * rowH;
      const label = (isPicked ? '✓ ' : '') + (hd ? hd.name : hid) + ' · Lv' + (o.lvl || 1) + ' · ' + (hd ? hd.rarity : '') +
        (inParty ? '  ·  ' + T('party') : '') + (busy ? '  ·  🧭' : '') + (under ? '  ·  Lv!' : '');
      const btn = uiButton(this, W/2, ry + rowH / 2, w - 32, rowH - 6, label, () => {
        let next = [...picked];
        if (isPicked) next = next.filter(x => x !== hid);
        else {
          if (next.length >= need) next.shift();
          next.push(hid);
        }
        this.scene.restart({ page: this._page, sel: e.id, picked: next, pickPage: pg });
      }, { fontSize: 13, fill: isPicked ? 0x2a3560 : 0x1f2a52,
           textColor: blocked ? '#8fa0cc' : COLORS.text, disabled: blocked });
      c.add(btn);
    });
    const navY = rowTop + perPage * rowH + 8;
    if (pages > 1){
      const prevB = uiButton(this, W/2 - 100, navY, 80, 36, '‹', () =>
        this.scene.restart({ page: this._page, sel: e.id, picked, pickPage: (pg - 1 + pages) % pages }), { fontSize: 18 });
      const pgT = this.add.text(W/2, navY, (pg + 1) + ' / ' + pages, { fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '14px', color: COLORS.text }).setOrigin(0.5, 0.5);
      const nextB = uiButton(this, W/2 + 100, navY, 80, 36, '›', () =>
        this.scene.restart({ page: this._page, sel: e.id, picked, pickPage: (pg + 1) % pages }), { fontSize: 18 });
      c.add([prevB, pgT, nextB]);
    }
    const btnY = py + h - 44;
    const sendB = uiButton(this, W/2 - 92, btnY, 170, 44, T('expeditionDispatch'), () => {
      const res = expeditionStart(e.id, picked);
      if (res.ok){ uiToast(this, T('expeditionSent')); this.scene.restart({ page: this._page }); }
      else uiToast(this, res.reason || '');
    }, { fontSize: 14, disabled: picked.length !== need });
    const cancelB = uiButton(this, W/2 + 92, btnY, 150, 44, T('close'), () =>
      this.scene.restart({ page: this._page }), { fontSize: 14 });
    c.add([sendB, cancelB]);
    dim.on('pointerdown', () => this.scene.restart({ page: this._page }));
  }
}

/* ============================ BattleScene =============================== */
const SKILL_TARGET = {
  dmg: 'enemy', aoe: 'none', multiRandom: 'none', drain: 'enemy',
  heal: 'ally', healBuff: 'ally', cleanseHeal: 'ally', ward: 'ally',
  shieldSelf: 'none', shieldAll: 'none', buffAtk: 'none', buffSpd: 'none',
  evasion: 'none', evasionSelf: 'none', debuffAll: 'none', regenParty: 'none',
  buffDefParty: 'none', healParty: 'none', mpParty: 'none', cleanseRegen: 'ally',
  regenOne: 'ally', buffDefSelf: 'none', cleanse: 'ally', debuffSpdOne: 'enemy',
  revive: 'dead',
};
/* Keluarga animasi serangan musuh (id musuh → keluarga). Musuh baru Ch2/3/Final
   memakai alias keluarga yang cocok (lihat ANIMATION-NOTES.md §3); musuh yang
   tidak ada di tabel memakai lunge generik. */
const ENEMY_ANIM_FAMILY = {
  wolf: 'pounce', hound: 'pounce', dunewolf: 'pounce',
  skeleton: 'arrow', thornarcher: 'arrow', glacierbone: 'arrow',
  wisp: 'drain', shadowwisp: 'drain', cursed: 'drain',
  frostwisp: 'drain', hollowwisp: 'drain', hollowshade: 'drain',
  slime: 'blob', moss: 'blob',
  goblin: 'fireRock', ember: 'fireRock', cinderspawn: 'fireRock',
  scout: 'shadowSlash', sandscout: 'shadowSlash', hollowknight: 'shadowSlash',
  warden: 'root', frostwarden: 'root',
  thornking: 'thorn', cinderking: 'thorn', frostqueen: 'thorn',
  hollowking: 'void',
};
/* =========================== TalentScene ================================ */
/* Pohon Talent (10 Des 2026, §18): 4 cabang x 4 node, satu cabang per tab
   (pola tab seperti Detail Hero). Poin = talentPoints() (dari progres,
   retroaktif); beli lewat uiConfirm; tombol nonaktif bila sudah dibeli /
   prasyarat belum terpenuhi / poin kurang, lengkap dengan alasan di baris
   node. Layout: portrait 1 kolom x 4 baris; landscape 2 kolom x 2 baris
   (H=510 tidak muat 4 baris + header — grid 2x2). Judul di y=110 supaya
   tidak menabrak tombol Kembali di top bar (y 55-93, pola HuntScene). */
class TalentScene extends Phaser.Scene {
  constructor(){ super('Talent'); }
  create(data){
    HC.scene = this;
    ensureSave();
    const W = SW(this), H = SH(this);
    const land = LAND(this);
    uiSceneBg(this);
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-explore');
    const branches = talentBranches();
    this._branch = (data && data.branch && talentBranch(data.branch)) ? data.branch
      : (branches[0] ? branches[0].id : 'attack');
    uiText(this, W/2, 110, '✧  ' + T('talentTitle'), 21, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    // Bila talent.json gagal dimuat, helper memakai fallback yang sama —
    // beri tahu pemain, bukan diam-diam (pola Hunt/Expedition).
    const hintTxt = HC.talent ? T('talentHint') : T('talentNoData');
    const hint = uiText(this, W/2, 136, hintTxt, 12.5, COLORS.textDim,
      { origin: 0.5, wordWrap: { width: W - 64 }, align: 'center' });
    let y = 136 + Math.max(18, Math.ceil(hint.height) + 8);
    // Baris poin: poin tersedia + sudah dibeli + total bonus.
    const pts = talentPoints(), earned = talentEarned(), spent = talentSpent();
    const boughtCount = (HC.save.talents && HC.save.talents.bought) ? HC.save.talents.bought.length : 0;
    const totalNodes = talentNodes().length;
    const bonusTxt = talentBonusTextTotal();
    uiText(this, W/2, y, '✧ ' + T('talentPoints') + ': ' + pts + '  ·  ' + T('talentBought') + ': ' + boughtCount + '/' + totalNodes,
      15, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    y += 20;
    uiText(this, W/2, y, (HC.lang === 'id' ? 'Didapat ' : 'Earned ') + earned + '  ·  ' + (HC.lang === 'id' ? 'Dipakai ' : 'Spent ') + spent
      + (bonusTxt ? '  ·  ' + bonusTxt : ''),
      12, COLORS.textDim, { origin: 0.5, wordWrap: { width: W - 64 }, align: 'center' });
    y += 20;
    // Sumber poin — satu baris ringkas (rincian lengkap di CONTENT-NOTES §18).
    const src = (talentData().sources) || {};
    const bossN = (src.boss_clear && src.boss_clear.bosses) || [];
    const bossGot = bossN.filter(id => HC.save.cleared && HC.save.cleared[id]).length;
    const achGot = talentAchievementsDone();
    uiText(this, W/2, y, (HC.lang === 'id'
      ? 'Sumber: Boss ' + bossGot + '/' + bossN.length + ' · Achievement ' + achGot + '/40 · Stage ' + (HC.save.clearedCount || 0) + '/51'
      : 'Sources: Boss ' + bossGot + '/' + bossN.length + ' · Achievements ' + achGot + '/40 · Stages ' + (HC.save.clearedCount || 0) + '/51'),
      11.5, COLORS.textDim, { origin: 0.5 });
    y += 24;
    // Tab cabang (4 tombol, tanpa ikon — "PERTAHANAN" tidak muat di tombol
    // 83px portrait bila pakai ikon + 12px).
    const tabW = Math.min(150, (W - 32 - 3 * 8) / 4);
    const tabX0 = (W - (tabW * 4 + 3 * 8)) / 2;
    branches.forEach((b, i) => {
      const bx = tabX0 + tabW / 2 + i * (tabW + 8);
      uiButton(this, bx, y + 18, tabW, 36, talentBranchName(b), () => {
        this.scene.start('Talent', { branch: b.id });
      }, { fontSize: 11, fill: b.id === this._branch ? 0x2a3560 : 0x1f2a52 });
    });
    y += 46;
    const br = talentBranch(this._branch) || branches[0];
    if (br){
      uiText(this, W/2, y, br.icon + '  ' + talentBranchName(br), 16, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
      y += 20;
      // Deskripsi cabang hanya di portrait — di landscape baris ini
      // dihemat untuk grid node 2x2.
      if (!land){
        uiText(this, W/2, y, talentBranchDesc(br), 12, COLORS.textDim, { origin: 0.5, wordWrap: { width: W - 64 }, align: 'center' });
        y += 22;
      }
      // Node: portrait 1 kolom x 4 baris (cellH s.d. 110); landscape
      // 2 kolom x 2 baris (cellH = sisa tinggi / 2, min 64).
      const cols = land ? 2 : 1;
      const rows = Math.ceil((br.nodes || []).length / cols);
      const cellW = (W - 32 - (cols - 1) * 8) / cols;
      const cellH = land ? Math.max(64, (H - y - 12) / rows)
        : Math.min(110, Math.max(64, (H - y - 16) / rows));
      (br.nodes || []).forEach((n, idx) => {
        const col = idx % cols, row = Math.floor(idx / cols);
        const cx = 16 + col * (cellW + 8), cy = y + row * cellH;
        const bought = talentBought(n.id);
        const chk = talentCanBuy(n.id);
        const prereqNode = n.requires ? talentNode(n.requires) : null;
        const lockedPrereq = !chk.ok && chk.reason === 'prereq';
        uiPanel(this, cx, cy, cellW, cellH - 8, bought ? 0x2a1f0a : 0x182040, bought ? 0.96 : 0.94);
        uiText(this, cx + 14, cy + 9, (bought ? '✓ ' : '') + talentNodeName(n), 15,
          bought ? COLORS.goldLight : COLORS.text, { fontStyle: 'bold' });
        // Deskripsi: di landscape, prasyarat digabung ke baris ini (lebar
        // sel cukup); di portrait prasyarat di baris sendiri (y+44).
        let desc = talentNodeDesc(n);
        if (lockedPrereq && land && prereqNode) desc += ' · ' + T('talentNeedNode') + ' ' + talentNodeName(prereqNode);
        uiText(this, cx + 14, cy + 27, desc, 11.5, COLORS.textDim,
          { wordWrap: { width: cellW - 140 } });
        if (lockedPrereq && !land && prereqNode){
          uiText(this, cx + 14, cy + 44, T('talentNeedNode') + ' ' + talentNodeName(prereqNode),
            11, '#e08a8a', { fontStyle: 'bold' });
        }
        uiText(this, cx + 14, cy + cellH - 24, talentBonusText(n) + '  ·  ✧ ' + n.cost,
          12.5, bought ? '#7ee081' : COLORS.goldLight, { fontStyle: 'bold' });
        const btnW = 110;
        const btnX = cx + cellW - 8 - btnW / 2;
        const btnY = cy + (cellH - 8) / 2;
        if (bought){
          uiButton(this, btnX, btnY, btnW, 40, '✓ ' + T('talentBought'),
            () => {}, { fontSize: 13, disabled: true });
        } else if (lockedPrereq){
          uiButton(this, btnX, btnY, btnW, 40, T('talentBuy'),
            () => uiToast(this, T('talentNeedPrereq')), { fontSize: 13, disabled: true });
        } else if (!chk.ok && chk.reason === 'points'){
          uiButton(this, btnX, btnY, btnW, 40, T('talentBuy') + ' ✧' + n.cost,
            () => uiToast(this, T('talentNeedPoints')), { fontSize: 13, disabled: true });
        } else {
          uiButton(this, btnX, btnY, btnW, 40, T('talentBuy') + ' ✧' + n.cost, () => {
            uiConfirm(this, talentNodeName(n) + ' — ' + talentBonusText(n) + ' (✧' + n.cost + ')\n' + T('talentConfirmBuy'), () => {
              const r = talentBuy(n.id);
              if (r.ok){
                uiToast(this, T('talentBoughtToast') + ' ' + talentNodeName(n) + ' — ' + talentBonusText(n));
                this.scene.restart({ branch: this._branch });
              } else if (r.reason === 'points') uiToast(this, T('talentNeedPoints'));
              else if (r.reason === 'prereq') uiToast(this, T('talentNeedPrereq'));
              else uiToast(this, T('talentNeedPoints'));
            });
          }, { fontSize: 13 });
        }
      });
    }
    if (!land) uiText(this, W/2, H - 14, 'HOLLOW CROWN · Eldoria', 11, COLORS.textDark, { origin: 0.5 });
  }
}

/* v6.4 efek skill gambar asli + font nama skill per karakter.
   Sheet animasi: SpriteCanvas CC0 (api=api, air=air, petir=petir).
   Motif: generate Muse latar hitam blend ADD (phoenix, duri, cakar...).
   Font: Google Fonts OFL dibundel lokal. */
const FX_ATLASES = ['slash','hitspark','fireball','lightning','explosion','ice','heal','smoke',
  'magiccircle','poison','shield','tornado','splash','holy','darkorb','teleport'];
const FX_MOTIFS = ['phoenix','thorn','claw','earthspike','meteor','wave','windstorm','eclipse',
  'wings','petal','curse','judgement','icecrystal','shadowdragon','shielddome','healpillar'];
function speciesFont(sp, cls){
  const M = { demon:"'New Rocker', serif", 'half-demon':"'New Rocker', serif",
    'hollow-touched':"'New Rocker', serif", cultist:"'Grenze Gotisch', serif",
    'grave-touched':"'Grenze Gotisch', serif", werewolf:"'Metal Mania', sans-serif",
    bearfolk:"'Metal Mania', sans-serif", pirate:"'Pirata One', serif",
    'witch-broom':"'Macondo', serif", elf:"'Cinzel Decorative', serif",
    birdfolk:"'Marcellus', serif", healer:"'Almendra Display', serif",
    support:"'Almendra Display', serif", 'spirit-choir':"'Almendra Display', serif",
    knight:"'Cinzel Decorative', serif", dwarf:"'Grenze Gotisch', serif",
    mage:"'Metamorphous', serif", assassin:"'Grenze Gotisch', serif",
    thief:"'Grenze Gotisch', serif", rogue:"'Grenze Gotisch', serif" };
  return M[sp] || (cls === 'Mage' ? M.mage : cls === 'Healer' || cls === 'Cleric' ? M.healer
    : cls === 'Guardian' ? M.knight : "'Cinzel Decorative', serif");
}
function fxMotifFor(hero, sk){
  const n = ((sk && sk.name) || '').toLowerCase(), t = (sk && sk.type) || '';
  const el = (sk && sk.element) || hero.el || 'light';
  const kw = [['phoenix','phoenix'],['thorn','thorn'],['bramble','thorn'],['meteor','meteor'],
    ['eclipse','shadowdragon'],['judgement','judgement'],['curse','darkorb'],['hex','darkorb'],
    ['wither','darkorb'],['grasping','darkorb'],['wave','wave'],['tide','wave'],['ripple','splash'],
    ['lightning','lightning'],['stormbolt','lightning'],['thunder','lightning'],
    ['solar','explosion'],['flare','explosion'],['molten','fireball'],['ember','fireball'],
    ['flame','fireball'],['fire','fireball'],['cauterize','fireball'],['forge','fireball'],
    ['frost','icecrystal'],['ice','icecrystal'],['shadow','shadowdragon'],['fang','claw'],
    ['grave','darkorb'],['soul','darkorb'],['drain','darkorb'],['dark','darkorb'],
    ['stone','earthspike'],['rock','earthspike'],['granite','earthspike'],['quake','earthspike'],
    ['gale','windstorm'],['zephyr','tornado'],['wind','windstorm'],['storm','tornado'],
    ['petal','petal'],['blossom','petal'],['smoke','smoke'],['mist','smoke'],
    ['veil','teleport'],['step','teleport'],['poison','poison'],['aegis','shield'],
    ['ward','shield'],['shield','shield'],['wall','shield'],['guard','shield'],
    ['heal','heal'],['mend','healpillar'],['lantern','holy'],['glow','holy'],['light','holy'],
    ['dawn','wings'],['song','petal'],['cry','windstorm'],['rally','wings'],
    ['oath','wings'],['hollow','shadowdragon'],['void','shadowdragon'],['talon','claw'],
    ['slash','slash'],['cut','slash'],['rend','claw'],['strike','slash'],['chop','slash'],
    ['split','slash'],['bolt','lightning']];
  for (const [k, m] of kw) if (n.includes(k)) return m;
  if (['heal','healParty','cleanseHeal','healBuff','regenOne','regenParty','cleanseRegen','cleanse'].includes(t)) return 'healpillar';
  if (t === 'revive') return 'phoenix';
  if (['shieldSelf','shieldAll','ward','buffDefSelf','buffDefParty'].includes(t)) return 'shield';
  if (['evasion','evasionSelf'].includes(t)) return 'teleport';
  if (['debuffAll','debuffSpdOne'].includes(t)) return 'darkorb';
  if (t === 'buffAtk') return 'wings';
  if (t === 'buffSpd') return 'windstorm';
  if (t === 'mpParty') return 'holy';
  if (t === 'drain') return 'darkorb';
  const cls = (hero.hero && hero.hero.class) || '';
  if (cls === 'Rogue') return 'claw';
  if (cls === 'Guardian') return 'shield';
  if (cls === 'Attacker') return 'slash';
  return { fire:'fireball', water:'splash', wind:'tornado', earth:'earthspike',
    light:'holy', shadow:'darkorb', void:'shadowdragon' }[el] || 'holy';
}
class BattleScene extends Phaser.Scene {
  constructor(){ super('Battle'); }
  preload(){
    // v6.4 efek skill gambar asli: 16 sheet animasi SpriteCanvas CC0 +
    // 16 motif generate latar hitam (blend ADD). Dimuat di Battle saja.
    for (const n of FX_ATLASES) if (!this.textures.exists('fx-' + n))
      this.load.atlas('fx-' + n, 'assets/fx/' + n + '.webp?v=66', 'assets/fx/' + n + '.json?v=66');
    for (const n of FX_MOTIFS) if (!this.textures.exists('fxm-' + n))
      this.load.image('fxm-' + n, 'assets/fx/motif-' + n + '.webp?v=66');
    // v6.5 normal attack beda per class (Zulfan 15:47)
    for (const cls of ['attacker','swordsman','mage','healer','cleric','guardian','rogue','support','debuffer'])
      if (!this.textures.exists('normal-' + cls))
        this.load.image('normal-' + cls, 'assets/skill-icons/normal-' + cls + '.webp?v=66');
  }
  create(data){
    HC.scene = this;
    ensureSave();
    const W = SW(this), H = SH(this);
    // Labyrinth: stage sintetis dari node battle / boss akhir run aktif.
    // Bila def tidak ada (run sudah berakhir/dibuang), kembali ke layar
    // Labyrinth — jangan battle stage fallback yang salah.
    if (data && data.labyrinth){
      const def = data.boss ? labBossDef() : labStageDef(data.step, data.nodeIdx);
      if (!def){ this.scene.start('Labyrinth'); return; }
      this.stageId = data.boss ? 'LB' : 'L' + data.step;
      this.stage = def;
    } else if (data && data.huntId){
      this.stageId = 'H-' + data.huntId;
      this.stage = huntStageDef(data.huntId) || HC.tuning.stages[0];
    } else if (data && data.spireFloor){
      // Spire: stage sintetis dari lantai (bukan dari allStages()).
      this.stageId = 'S' + data.spireFloor;
      this.stage = spireStageDef(data.spireFloor);
    } else {
      this.stageId = (data && data.stageId) || 'P';
      const base = stageDef(this.stageId) || HC.tuning.stages[0];
      // Hard Mode: stage sintetis Hard (musuh sama, stat di-scale, hadiah x2).
      this.stage = (data && data.hard) ? hardStageDef(base) : base;
    }
    this.over = false; this.auto = false; this.autoUsed = false;
    this.burst = 0; this.round = 0; this.log = '';
    this.hollowCrownUsed = false; // relik Hollow Crown: bangkit 1x per battle
    // v3.6 B — Estafet Fajar: penanda aksi hero yang sedang berjalan
    // (_weakHit = mengenai Kelemahan, _crack = me-Retak musuh; direset
    // tiap aksi di doAttack/executeSkill).
    this._weakHit = false; this._crack = false;
    this.estafetUsed = false; this.actedThisRound = new Set();
    this._bgRect = uiSceneBg(this);
    // backdrop: title untuk prolog, hub-bg (tanpa figur lukisan) untuk sisanya
    // v5.3 audit: bg/title berisi figur raksasa yang menumpuk unit battle
    // tutorial — semua battle memakai bg arena, unit jadi subjek utama.
    const chapterBg = stageBgKey(this.stage);
    const bgKey = (chapterBg && this.textures.exists(chapterBg)) ? chapterBg
      : this.textures.exists('bg/battle') ? 'bg/battle' : 'bg/hub2';
    this._bgCover = uiCover(this, bgKey);
    this._bgDim = uiDim(this, 0.22);
    // v4.2: lantai arena batu eksplisit (disc rune latar tidak lagi jadi
    // pijakan) — horizon di atas garis kaki barisan jauh, ubin perspektif.
    // v4.6 lantai batu lukisan dipakai apa adanya (tanpa bidang/disc overlay)
    // bar atas ramping khusus battle: JANGAN pakai uiTopBar (tombol bahasa/mute-nya
    // me-restart scene dan akan membuang progres battle).
    const bar = this.add.graphics().setDepth(20);
    bar.fillStyle(0x0b1026, 0.72); bar.fillRect(0, 0, W, 44);
    bar.lineStyle(1, COLORS.gold, 0.5); bar.lineBetween(0, 44, W, 44);
    // Judul bar atas: Labyrinth memakai "🌀 Labirin · Lantai N" (boss:
    // "🌀 BOSS LABIRIN"); Hunt memakai "Buru · <nama boss>" (pendek — label
    // energy di tengah layar 390 tidak boleh tertabrak); Spire memakai
    // "Lantai N" (bukan "Stage SN").
    const stageTitle = this.stage.labyrinth
      ? '🌀 ' + (this.stage.labyrinthBoss ? T('labyrinthBoss')
        : T('labyrinth') + ' · ' + T('labyrinthFloor') + ' ' + this.stage.labFloor)
      : this.stage.huntId
      ? T('huntShort') + ' · ' + enemyName(enemyDef(this.stage.enemies[0]))
      : this.stage.spireFloor
      ? T('spireFloor') + ' ' + this.stage.spireFloor + (this.stage.boss ? ' · ' + T('boss') : this.stage.miniboss ? ' · ' + T('miniboss') : '')
      : this.stage.hard
        ? 'Stage ' + this.stageId + ' · ' + T('hard')
        : 'Stage ' + this.stageId + (this.stage.boss ? ' · ' + T('boss') : this.stage.miniboss ? ' · ' + T('miniboss') : '');
    uiText(this, 14, 22, stageTitle,
      16, COLORS.goldLight, { fontStyle: 'bold' }).setOrigin(0, 0.5).setDepth(21);
    // Energy tersisa setelah potongan masuk (9 Des 2026).
    uiText(this, W/2, 22, '⚡ ' + HC.save.energy + '/' + energyCfg().max, 13, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' }).setDepth(21);
    // Intro boss/miniboss (9 Des 2026): panel overlay di awal battle (bukan
    // baris kecil di y=60 — di sana bertabrakan dengan rail giliran).
    // Menampilkan persis "Minimal CP: X · CP kamu: Y" + peringatan bila di
    // bawah target. Hilang sendiri setelah 4 detik, atau diketuk MULAI.
    // Giliran pertama menunggu input pemain, jadi overlay tidak menghambat
    // apa pun secara mekanis.
    if (this.stage.boss || this.stage.miniboss){
      const tgt = stageTarget(this.stage);
      const below = stageBelowTarget(this.stage);
      const c = this.add.container(0, 0).setDepth(100);
      const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.55).setOrigin(0, 0).setInteractive();
      const pw = Math.min(W - 48, 420), ph = below ? 208 : 176;
      const px = (W - pw) / 2, py = H * 0.30;
      const panel = uiPanel(this, px, py, pw, ph);
      const bossName = enemyName(enemyDef(this.stage.enemies[0]));
      const title = uiText(this, W/2, py + 32, (this.stage.boss ? '♛ ' : '◆ ') + bossName.toUpperCase(), 22,
        COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
      const tgtTxt = uiText(this, W/2, py + 68, stageTargetLabel(this.stage), 15,
        below ? '#ff6b6b' : COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
      const warnTxt = below ? uiText(this, W/2, py + 96, '⚠ ' + T('belowMinCp'), 12.5, '#ff6b6b',
        { origin: 0.5, wordWrap: { width: pw - 40 }, align: 'center' }) : null;
      const goB = uiButton(this, W/2, py + ph - 36, 160, 44, HC.lang === 'id' ? 'MULAI' : 'START', () => dismiss(), { fontSize: 16 });
      c.add([dim, panel, title, tgtTxt, goB]);
      if (warnTxt) c.add(warnTxt);
      let gone = false;
      const dismiss = () => { if (gone) return; gone = true; c.destroy(); };
      dim.on('pointerdown', dismiss);
      this.time.delayedCall(4000, dismiss);
      this.introOverlay = c;
    }
    uiButton(this, W - 62, 22, 108, 34, '✕ ' + (HC.lang === 'id' ? 'Kabur' : 'Flee'), () => {
      // D7: tandai modal terbuka supaya watchdog tidak memajukan giliran
      // selagi pemain membaca konfirmasi kabur.
      this._modalOpen = true;
      uiConfirm(this, HC.lang === 'id' ? 'Kabur dari battle? (tidak ada hadiah)' : 'Flee the battle? (no rewards)', () => {
        this._modalOpen = false;
        AudioMan.ensureMusic(this, 'music-hub');
        this.scene.start('Hub');
      }, () => { this._modalOpen = false; });
    }, { fontSize: 13 }).setDepth(21);
    // musik dinamis: stage boss/miniboss → music-boss ("Behind Enemy Lines"),
    // battle biasa → music-battle (lihat ANIMATION-NOTES.md §4).
    AudioMan.ensureMusic(this, (this.stage.boss || this.stage.miniboss) ? 'music-boss' : 'music-battle');
    this.buildUnits();
    this.buildArena();
    this.buildHud();
    this.use3D = false; // v4.0 sprite anime hadap-hadapan
    // D7: watchdog anti-macet — lacak progres terakhir battle; timer cek
    // tiap 2 detik (lihat _wdMark/_wdCheck). Clock scene ikut mati saat
    // scene shutdown, jadi timer tidak bocor ke scene lain.
    this._wdLast = Date.now();
    this._wdTrips = 0;
    this._modalOpen = false;
    this._cutIn = null;
    this._wdTimer = this.time.addEvent({ delay: 2000, loop: true, callback: () => this._wdCheck() });
    this.startRound();
    this.scale.on('resize', this.onResize, this);
    // Clock scene ikut mati saat shutdown, jadi timer watchdog loop di atas
    // tidak bocor ke scene lain.
    this.events.once('shutdown', () => this.scale.off('resize', this.onResize, this));
  }
  onResize(){
    if (!this.sys.isActive()) return;
    this.layoutArena();
    // reposisi HUD
    const W = SW(this), H = SH(this);
    if (this.logTxt){ this.logTxt.setPosition(W/2, H - 166); this.logTxt.setWordWrapWidth(W - 32); } // D4
    if (this.promptTxt) this.promptTxt.setPosition(W/2, H - 132);
    // posisi gauge Burst (lihat burstY — D3).
    const by = this.burstY();
    if (this.burstBg) this.burstBg.setPosition(W/2, by.bar);
    if (this.burstFill) this.burstFill.setPosition(W/2, by.bar);
    if (this.burstTxt) this.burstTxt.setPosition(W/2, by.txt);
    if (this.burstBtn) this.burstBtn.setPosition(W/2, by.txt);
    this.render();
    if (this.current && this.current.side === 'hero' && !this.over && !this.auto && !this.targetMode && this.cmdBar && this.cmdBar.length)
      this.showCommands(this.current);
  }
  applyBattle3D(){
    if (!window.HC3D || !HC3D.ready || this.use3D) return;
    const units = this.units.map(u => ({
      uid: u.uid, side: u.side, slot: u.slot, row: u.row,
      model: u.side === 'hero' ? modelForHero(u.id) : modelForEnemy(u),
      scale: u.boss ? 1.38 : u.miniboss ? 1.18 : 1,
      tint: u.side === 'enemy' && this.enemies.filter(e => e.id === u.id).indexOf(u) > 0 ? 0xcbb8e8 : null,
    }));
    if (!HC3D.showBattle(units)) return;
    this.use3D = true;
    if (this._bgRect) this._bgRect.setVisible(false);
    if (this._bgCover) this._bgCover.setVisible(false);
    if (this._bgDim) this._bgDim.setVisible(false);
    // figur 2D lama tidak tampil di battle; label/bar Phaser mengikuti proyeksi 3D
    for (const u of this.units){
      const v = this.views[u.uid];
      if (v.img) v.img.setVisible(false);
      if (v.card) v.card.setVisible(false);
      if (v.breath){ v.breath.stop(); v.breath = null; }
      v.dead3d = u.hp <= 0;
      if (v.dead3d) HC3D.setDead(u.uid);
    }
    HC3D.onProject = (pts) => {
      if (!this.sys.isActive()) return;
      for (const uid of Object.keys(pts)){
        const v = this.views[uid];
        if (v) v.c.setPosition(pts[uid].x, pts[uid].y);
      }
    };
    this.layoutArena();
    this.render();
  }
  actKind3D(att, skillType){
    const model = att.side === 'hero' ? modelForHero(att.id) : modelForEnemy(att);
    if (skillType === 'aoe') return 'spin';
    if (['heal','healBuff','cleanseHeal','healParty','regenParty','regenOne',
         'cleanse','cleanseRegen','revive','mpParty'].includes(skillType)) return 'heal';
    if (['ward','shieldSelf','shieldAll','buffAtk','buffSpd','evasion',
         'evasionSelf','buffDefParty','buffDefSelf','debuffAll','debuffSpdOne']
        .includes(skillType)) return 'buff';
    if (model === 'lyra' || model === 'heroMage' || model === 'enemyMage') return 'cast';
    if (model === 'mira' || model === 'heroRanger') return 'shoot';
    return 'melee';
  }
  // target visual FX 3D untuk skill support/AoE (uid semua penerima)
  skillFxTargets(hero, sk, target){
    const aliveH = this.heroes.filter(h => this.alive(h)).map(h => h.uid);
    const aliveE = this.enemies.filter(e => this.alive(e)).map(e => e.uid);
    if (sk.type === 'aoe' || sk.type === 'debuffAll' || sk.type === 'multiRandom') return aliveE;
    if (['shieldAll','buffAtk','buffSpd','evasion','regenParty','buffDefParty',
         'healParty','mpParty'].includes(sk.type)) return aliveH;
    if (target) return [target.uid];
    return [hero.uid];
  }
  buildUnits(){
    this.spirit = 0; // v6.6 bar roh tim 0-100
    let party = HC.save.party.filter(id => HC.save.owned[id]);
    if (!party.length) party = ['kael'];
    // Ikatan (v3.6 C): skill warisan rank 5 + pasif rank 10 (sekali/battle).
    const inhMap = bondInheritedMap(party);
    this.bondPassiveUsed = new Set();
    this._bondPassiveLast = null;
    const fSlots = formationSlots();
    this.heroes = party.map((id, i) => {
      const h = heroDef(id), st = reforgeStats(id); // affinity + talent + substat reforge (§15/§18/§19); CP tidak berubah
      const relic = HC.save.relicEquipped[id] || null;
      const inh = inhMap[id] || null;
      const slot = fSlots.indexOf(id) >= 0 ? fSlots.indexOf(id) : i;
      return { side: 'hero', uid: 'h' + i, id, name: h.name, el: h.element, hero: h, slot, row: formationRow(slot), lvl: (HC.save.owned[id] || {}).lvl || 1,
        maxHp: st.hp, hp: st.hp, maxMp: st.mp, mp: st.mp,
        atk: st.atk, def: st.def, spd: st.spd, crit: st.crit,
        affinity: (affinityActiveFor(id) || {}).pair || null,
        skills: inh ? [...h.skills, inh.skill] : h.skills,
        inherited: inh ? { fromId: inh.fromId, idx: h.skills.length } : null,
        // Penyetelan balance (10 Des 2026, §24.9): Skill Warisan hanya
        // 1× per battle per hero (bukan tanpa batas).
        inheritedUsed: false,
        cd: inh ? [0, 0, 0] : [0, 0], fx: {}, shield: 0, guard: false,
        relic, relicLvl: relic ? relicLevel(relic) : 0, fell: false, isMain: MAIN_HEROES.includes(id) };
    });
    // grove-seed: mulai battle dengan shield sesuai level relik (15/23/30/38)
    for (const u of this.heroes) if (u.relic === 'grove-seed') u.shield = relicEffectValueAt('grove-seed', u.relicLvl);
    // Labyrinth: HP party PERSIST antar battle dalam satu run (lihat
    // CONTENT-NOTES.md §20) — hero mulai battle dengan HP sisa run, bukan
    // penuh. MP penuh lagi tiap battle (maxMp di atas). Hero yang tumbang
    // di battle sebelumnya sudah dicatat 30% HP maks saat victory().
    if (this.stage.labyrinth){
      const run = labRun();
      if (run && run.hp){
        for (const u of this.heroes){
          const sv = run.hp[u.id];
          if (typeof sv === 'number') u.hp = Math.max(1, Math.min(u.maxHp, Math.round(sv)));
        }
      }
    }
    this.enemies = this.stage.enemies.map((eid, i) => {
      const e = enemyDef(eid);
      // Spire: stat ter-scale per indeks musuh (spireScaled sejajar dengan
      // enemies). Hard: sama, lewat hardScaled. Labyrinth: sama, lewat
      // labScaled. Stage biasa: ketiganya tidak ada → stat dasar JSON.
      const sc = (this.stage.spireScaled && this.stage.spireScaled[i])
        || (this.stage.hardScaled && this.stage.hardScaled[i])
        || (this.stage.labScaled && this.stage.labScaled[i]) || null;
      // Retak Mahkota (v3.6 B): Perisai dari JSON (+2 Hard biasa / +3 Hard
      // boss-miniboss, supaya Retak bukan jalan pintas di konten tersulit);
      // Kelemahan dari JSON; aura kosong; Retak = false. Musuh Spire/Hunt/
      // Labyrinth memakai definisi yang sama — tidak ada data duplikat.
      const hardShieldBonus = this.stage.hard ? ((e.boss || e.miniboss) ? 3 : 2) : 0;
      const shieldMax = enemyShieldMax(e) + hardShieldBonus;
      if (HC.combatFlags.breaks) bestiarySeen(eid);
      return { side: 'enemy', uid: 'e' + i, id: eid, name: enemyName(e), el: e.element, lvl: e.lvl || e.level || Math.max(1, Math.round((e.hp || 100) / 90)),
        maxHp: sc ? sc.hp : e.hp, hp: sc ? sc.hp : e.hp,
        atk: sc ? sc.atk : e.atk, def: sc ? sc.def : e.def, spd: sc ? sc.spd : e.spd,
        fx: e.id === 'hound' ? { reflect: true } : {}, shield: 0, guard: false,
        turn: 0, howl: false, enraged: false, fell: false, boss: !!e.boss, miniboss: !!e.miniboss,
        shieldMax, shieldCur: shieldMax, weaknesses: enemyWeaknesses(e), aura: null, cracked: false };
    });
    const eSlots = enemyFormation(this.enemies);
    this.enemies.forEach((u, i) => { u.slot = eSlots[i]; u.row = formationRow(eSlots[i]); });
    if (HC.combatFlags.breaks) persist(); // tandai musuh battle ini di bestiari
    this.units = [...this.heroes, ...this.enemies];
  }
  effSpd(u){
    let s = u.spd;
    if (u.fx.spdUp) s *= 1 + (u.fx.spdPct || 0.25);
    if (u.fx.spdDown) s *= 0.7;
    return s;
  }
  effAtk(u){
    let a = u.atk;
    if (u.row === 'back') a *= 1.10; // formasi: barisan belakang ATK +10%
    if (u.fx.atkUp) a *= 1 + (u.fx.atkPct || 0.3);
    if (u.fx.atkDown) a *= 0.8;
    if (u.howl) a *= 1.2;
    if (u.enraged) a *= 1.5;
    return a;
  }
  effDef(u){
    let d = u.def;
    if (u.row === 'front') d *= 1.10; // formasi: barisan depan DEF +10%
    if (u.fx.defUp) d *= 1.2;
    if (u.fx.defDown) d *= 0.8;
    return d;
  }
  buildArena(){
    this.arena = this.add.container(0, 0).setDepth(10);
    this.views = {};
    for (const u of this.units){
      const c = this.add.container(0, 0);
      let img;
      if (u.side === 'hero') img = this.add.image(0, 0,
        this.textures.exists(battleFigureKey(u.id)) ? battleFigureKey(u.id)
        : u.isMain ? 'fig-' + u.id : portraitKey(u.id));
      else img = this.add.image(0, 0, enemyTextureKey(u.id));
      // Kartu musuh: backdrop vignette + bingkai emas di belakang potret
      // (tekstur 'enemy-card' dari BootScene). Diterapkan ke SEMUA musuh
      // supaya tampilannya seragam — potret yang gagal chroma-key (cursed,
      // shadow-wisp, skeleton, hollow-king, thorn-king, bg/wisp) terbaca
      // sebagai kartu yang disengaja, bukan kotak yang tertinggal.
      const card = null; // v4.0 sprite transparan, tanpa kartu kotak
      const shadow = this.add.ellipse(0, 0, 90, 18, 0x070a1c, 0.42); // bayangan kontak inti
      const shadowSoft = this.add.ellipse(0, 0, 120, 24, 0x070a1c, 0.20); // sebaran lembut
      img.setOrigin(0.5, 1); // origin di KAKI: napas/pose tidak mengangkat kaki dari lantai
      // nama panjang (musuh Ch2/3, mis. "Serigala Bukit Pasir") dipotong agar
      // tidak keluar layar di tepi arena — nama lengkap tetap di log/state.
      // Pair Affinity: hero yang pasangannya aktif di party ini mendapat ♥
      // di belakang namanya (stat efektifnya sudah termasuk bonus affinity
      // lewat affinityStats() di buildUnits).
      const baseName = u.name + (u.side === 'hero' && u.affinity ? ' ♥' : '');
      const dispName = baseName.length > 16 ? baseName.slice(0, 15) + '…' : baseName;
      const name = this.add.text(0, 0, dispName, { fontFamily: 'Cinzel, Georgia, serif',
        fontSize: u.name.length > 12 ? '11px' : '13px', fontStyle: 'bold', color: COLORS.text, align: 'center' }).setOrigin(0.5, 0.5);
      name.setShadow(0, 2, '#000', 4, true, true);
      // v6.0 bar HP/MP premium: satu Graphics (frame emas, segmen, ghost
      // drain, shield overlay, gloss) + angka terbaca di tengah bar.
      const barG = this.add.graphics();
      // v6.6 badge level di sebelah bar HP (ala E7), menyatu ujung bar
      const lvlTxt = this.add.text(0, 0, String(u.lvl || 1), { fontFamily: 'Alegreya Sans, sans-serif',
        fontSize: '10.5px', fontStyle: 'bold', color: '#ffffff', align: 'center' }).setOrigin(0.5, 0.5);
      lvlTxt.setShadow(0, 1, '#000', 3, true, true);
      const hpTxt = this.add.text(0, 0, '', { fontFamily: 'Alegreya Sans, sans-serif',
        fontSize: '9.5px', fontStyle: 'bold', color: '#ffffff', align: 'center' }).setOrigin(0.5, 0.5);
      hpTxt.setShadow(0, 1, '#000', 3, true, true);
      const mpTxt = u.side === 'hero' ? this.add.text(0, 0, '', { fontFamily: 'Alegreya Sans, sans-serif',
        fontSize: '8px', fontStyle: 'bold', color: '#dbeafe', align: 'center' }).setOrigin(0.5, 0.5) : null;
      if (mpTxt) mpTxt.setShadow(0, 1, '#000', 3, true, true);
      const fxTxt = this.add.text(0, 0, '', { fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '11px', fontStyle: 'bold', color: COLORS.goldLight, align: 'center' }).setOrigin(0.5, 0.5);
      const shieldTxt = this.add.text(0, 0, '', { fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '12px', fontStyle: 'bold', color: '#7dd3fc', align: 'center' }).setOrigin(0.5, 0.5);
      // v3.6 B — Retak Mahkota + Resonansi Elemen (musuh saja; hero kosong):
      // weakTxt = ikon Kelemahan yang sudah ditemukan (? = belum), di baris
      // nama (kanan nama); pipsTxt = pip Perisai (⬢ terisi / ⬡ kosong),
      // menempel di bawah potret tepat di atas bar HP; auraTxt = aura
      // elemen + sisa giliran, atau "RETAK!" saat musuh Retak.
      const weakTxt = this.add.text(0, 0, '', { fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '10px', fontStyle: 'bold', color: '#ffd54f', align: 'center' }).setOrigin(0.5, 0.5);
      weakTxt.setShadow(0, 2, '#000', 4, true, true);
      const pipsTxt = this.add.text(0, 0, '', { fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '10px', fontStyle: 'bold', color: '#7dd3fc', align: 'center' }).setOrigin(0.5, 0.5);
      pipsTxt.setShadow(0, 2, '#000', 4, true, true);
      const auraTxt = this.add.text(0, 0, '', { fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '11px', fontStyle: 'bold', color: '#f0c75e', align: 'center' }).setOrigin(0.5, 0.5);
      auraTxt.setShadow(0, 2, '#000', 4, true, true);
      c.add([shadowSoft, shadow, img, name, barG, lvlTxt, hpTxt, fxTxt, shieldTxt, weakTxt, pipsTxt, auraTxt]);
      if (mpTxt) c.add(mpTxt);
      img.setInteractive({ useHandCursor: true });
      img.on('pointerdown', () => this.onUnitTap(u));
      this.arena.add(c);
      this.views[u.uid] = { c, img, card, shadow, shadowSoft, name, barG, lvlTxt, hpTxt, mpTxt, fxTxt, shieldTxt, weakTxt, pipsTxt, auraTxt, baseScale: 1, idleKey: img.texture.key, hpShown: null, hpGhost: null, mpShown: null, homeX: 0, homeY: 0 };
    }
    for (const u of this.units) if (u.side === 'hero') this.makeRigbyHero(u);
    this.layoutArena();
  }
  /* v7.1 hero battle = skeleton Rigby2D asli (bone+mesh+IK).
     Rig slice 4 lapis buatan sendiri DICABUT (perintah Zulfan 18:53). */
  makeRigbyHero(u){
    const v = this.views[u.uid]; if (!v || v.rigbyFig || !this.add.rigby) return;
    try {
      const bikiniBattle = equippedSkin(u.id) === 'bikini-' + u.id && BIKINI_ART.includes(u.id)
        && this.cache.custom.rigby2d.exists('rigby-bikini-' + u.id);
      const fig = this.add.rigby(0, 0, (bikiniBattle ? 'rigby-bikini-' : 'rigby-battle-') + u.id, 'idle');
      const idx = v.c.getIndex(v.img);
      v.c.addAt(fig, idx + 1);
      v.img.setAlpha(0.001); // tap target tetap
      let h = 0; for (const ch of u.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      fig.state.update(fig.skeleton, (h % 420) / 100);
      v.rigbyFig = fig;
    } catch (e) { v.rigbyFig = null; v.img.setAlpha(1); }
  }
  layoutRigby(v){
    if (!v.rigbyFig) return;
    v.rigbyFig.setScale((v.dispH * 1.32) / v.rigbyFig.localBounds.height);
    v.rigbyFig.setPosition(0, v.dispH / 2);
  }
  layoutArena(){
    const W = SW(this), H = SH(this), land = LAND(this);
    const nE = this.enemies.length, nH = this.heroes.length;
    // v4.1 NAPAK LANTAI: tiap unit berdiri di garis lantai arena (kaki di
    // groundY, bayangan kontak tepat di kaki). Barisan BELAKANG (slot 2/3)
    // di garis lantai jauh (lebih tinggi di layar, figur lebih kecil =
    // perspektif); barisan DEPAN (slot 0/1) di garis lantai dekat (lebih
    // rendah, figur lebih besar). Slot atas/bawah digeser sedikit supaya
    // dua figur sebarisan tidak segaris persis. Container tetap di tengah
    // figur (FX/damage), img origin bawah di +dispH/2 = kaki di groundY.
    const slotXY = (u, side) => {
      const front = u.row === 'front', top = (u.slot % 2) === 0;
      const fx = land ? 0.300 : 0.320, bx = land ? 0.155 : 0.165; // v4.8 jarak E7: gap tengah lebar
      const stagger = (top ? -1 : 1) * (land ? 38 : 20); // label depan/belakang tidak bertumpuk
      const x = (side === 'hero' ? W * (front ? fx : bx) : W * (1 - (front ? fx : bx)))
        + (side === 'hero' ? stagger : -stagger);
      // slot atas = garis lantai jauh, slot bawah = garis lantai dekat;
      // barisan depan/belakang menentukan x (dekat/jauh dari musuh)
      const groundY = land ? H * (top ? 0.595 : 0.725) : H * (top ? 0.555 : 0.675);
      const dispH = u.boss ? H * (land ? 0.26 : 0.21)
        : H * (land ? (top ? 0.165 : 0.195) : (top ? 0.135 : 0.160)); // v4.8 unit E7 12-20%H
      return { x, y: groundY - dispH / 2, groundY, dispH };
    };
    const enemyPos = (i) => slotXY(this.enemies[i], 'enemy');
    const heroPos = (i) => slotXY(this.heroes[i], 'hero');
    this.enemies.forEach((u, i) => {
      const v = this.views[u.uid]; const p = enemyPos(i);
      v.c.setPosition(p.x, p.y); v.c.setDepth(p.groundY);
      v.dispH = p.dispH; v.groundY = p.groundY;
      const sc = p.dispH / v.img.height;
      v.img.setScale(sc); v.img.setPosition(0, p.dispH / 2);
      v.baseScale = sc;
      // kartu mengikuti ukuran tampil potret (+16 lebar, +12 tinggi —
      // bar HP di dh/2+8 tetap di luar tepi bawah kartu)
      if (v.card) v.card.setDisplaySize(v.img.width * sc + 16, v.img.height * sc + 12);
      v.name.setPosition(0, -p.dispH / 2 - 54);
      v.homeX = p.x; v.homeY = p.y;
      // v3.6 B: ikon Kelemahan di baris nama (kanan nama — di atas figur,
      // tanpa menabrak tombol Crown Burst saat boss); pip Perisai menempel
      // di bawah potret (tepat di atas bar HP); aura di bawah bar status.
      v.weakTxt.setPosition(0, -p.dispH / 2 - 68);
      v.pipsTxt.setPosition(0, -p.dispH / 2 - 82);
      v.auraTxt.setPosition(0, p.dispH / 2 + 14);
      v.barG.setPosition(0, -p.dispH / 2 - 22);
      v.hpTxt.setPosition(0, -p.dispH / 2 - 22);
      if (v.lvlTxt) v.lvlTxt.setPosition(-(LAND(this) ? 52 : 46), -p.dispH / 2 - 22);
      if (v.shadow){ const sw2 = Math.max(52, v.img.width * sc * 0.86);
        v.shadow.setPosition(0, p.dispH / 2 + 1); v.shadow.setDisplaySize(sw2, Math.max(10, sw2 * 0.16));
        if (v.shadowSoft){ v.shadowSoft.setPosition(0, p.dispH / 2 + 2); v.shadowSoft.setDisplaySize(sw2 * 1.45, Math.max(14, sw2 * 0.24)); } }
      v.fxTxt.setPosition(0, p.dispH / 2 + 13);
      v.shieldTxt.setPosition(0, p.dispH / 2 + 27);
    });
    this.heroes.forEach((u, i) => {
      const v = this.views[u.uid]; const p = heroPos(i);
      v.c.setPosition(p.x, p.y); v.c.setDepth(p.groundY);
      v.dispH = p.dispH; v.groundY = p.groundY;
      // v6.1 kanvas figur 512x640 punya padding; skala 1,32 agar figur
      // terbaca setara musuh, kaki tetap di garis lantai (origin bawah).
      const sc = (p.dispH / v.img.height) * (v.img.texture.key.startsWith('battle-fig-') ? 1.32 : 1);
      v.img.setScale(sc); v.img.setPosition(0, p.dispH / 2);
      v.baseScale = sc;
      v.name.setPosition(0, -p.dispH / 2 - 54);
      v.barG.setPosition(0, -p.dispH / 2 - 22);
      v.hpTxt.setPosition(0, -p.dispH / 2 - 22);
      if (v.lvlTxt) v.lvlTxt.setPosition(-(LAND(this) ? 52 : 46), -p.dispH / 2 - 22);
      if (v.mpTxt) v.mpTxt.setPosition(0, -p.dispH / 2 - 11);
      if (v.shadow){ const sw2 = Math.max(52, v.img.width * sc * 0.86);
        v.shadow.setPosition(0, p.dispH / 2 + 1); v.shadow.setDisplaySize(sw2, Math.max(10, sw2 * 0.16));
        if (v.shadowSoft){ v.shadowSoft.setPosition(0, p.dispH / 2 + 2); v.shadowSoft.setDisplaySize(sw2 * 1.45, Math.max(14, sw2 * 0.24)); } }
      v.fxTxt.setPosition(0, p.dispH / 2 + 13);
      v.shieldTxt.setPosition(0, p.dispH / 2 + 27);
      this.layoutRigby(v);
    });
    if (this.arena.sort) this.arena.sort('depth'); // barisan depan menimpa belakang
    if (this.use3D){
      // container = titik kepala hasil proyeksi; nama/bar bertumpuk di atasnya
      for (const u of this.units){
        const v = this.views[u.uid];
        const labelDy = (u.slot % 2 === 0) ? -50 : -28;
        v.name.setPosition(0, labelDy); v.name.setScale(0.88);

        v.weakTxt.setPosition(v.name.width / 2 + 18, labelDy);
        v.pipsTxt.setPosition(0, labelDy + 14);
        v.barG.setPosition(0, labelDy + 22); v.hpTxt.setPosition(0, labelDy + 22);
        if (v.lvlTxt) v.lvlTxt.setPosition(-48, labelDy + 22);
        if (v.mpTxt) v.mpTxt.setPosition(0, labelDy + 33);
        v.fxTxt.setPosition(0, 8);
        v.shieldTxt.setPosition(0, 22);
        v.auraTxt.setPosition(0, 36);
      }
      return;
    }
    // idle breathing musuh & hero
    for (const u of this.units){
      const v = this.views[u.uid];
      if (v.breath) v.breath.stop();
      if (v.rigbyFig) continue; // v7.1 Rigby idle skeletal, bukan bobbing
      const ph = (u.id || '').split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
      const profI = poseProfile(u);
      v.imgBaseY = v.img.y;
      v.breath = this.tweens.add({ targets: v.img, scaleY: v.baseScale * 1.022, scaleX: v.baseScale * 0.994,
        y: v.imgBaseY - profI.idleAmp, angle: (ph % 2 ? 0.7 : -0.7),
        duration: profI.idleMs, delay: (ph % 9) * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  }
  burstY(){
    // D3: burst vs nama boss harus berjarak ≥4px di kedua viewport (terukur:
    // 390 burst y103–117 vs nama y108–123; 907 burst y49–63 vs nama y59–74).
    // Bar/teks digeser ke atas DAN baris musuh digeser ke bawah (enemyPos di
    // layoutArena) — tombol burst (190×30, berpusat di txt) ikut aman.
    return LAND(this) ? { bar: 32, txt: 48 } : { bar: 86, txt: 102 };
  }
  buildHud(){
    const W = SW(this), H = SH(this);
    // rail giliran (strip atas)
    this.rail = this.add.container(0, 0).setDepth(20);
    // gauge Crown Burst
    const by = this.burstY();
    this.burstBg = this.add.rectangle(W/2, by.bar, Math.min(W - 120, 360), 12, 0x141b36).setDepth(20).setOrigin(0.5, 0.5);
    this.burstFill = this.add.rectangle(W/2, by.bar, 0, 10, 0x9a8a5a).setDepth(21).setOrigin(0.5, 0.5);
    this.burstTxt = uiText(this, W/2, by.txt, '♛ ' + T('crownBurst') + ' 0%', 12, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' }).setDepth(20);
    this.burstBtn = uiButton(this, W/2, by.txt, 190, 30, '♛ ' + T('burstReady'), () => this.fireBurst(), { fontSize: 13 });
    this.burstBtn.setVisible(false).setDepth(22);
    // D4: log panjang terpotong di tepi 390 — wrap ke lebar layar (padding
    // 16px tiap sisi), rata tengah; posisi H-166 supaya log 3 baris pun tidak
    // menyentuh teks prompt di bawahnya (H-132).
    this.logTxt = uiText(this, W/2, H - 150, '', 14, COLORS.textDim,
      { origin: 0.5, wordWrap: { width: W - 32 }, align: 'center' }).setDepth(20);
    this.logTxt.setShadow(0, 2, '#000', 4, true, true);
    // command bar
    this.cmdBar = this.add.container(0, 0).setDepth(30);
    this.promptTxt = uiText(this, W/2, H - 128, '', 15, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' }).setDepth(31);
    this.render();
  }
  setLog(msg){ this.log = msg; if (this.logTxt) this.logTxt.setText(msg); this._wdMark(); } // D7
  render(){
    // v6.3 rail giliran premium ala Epic Seven: vertikal tepi kiri,
    // portrait melingkar, aktif besar cincin emas + mahkota, HP mini,
    // elemen sebagai cincin warna + label saat aktif. Tanpa kotak.
    if (this.rail){
      this.rail.removeAll(true);
      const order = this.queue ? this.queue.slice(Math.max(0, this.qi - 1)).filter(u => u.hp > 0) : [];
      const H = SH(this), land = LAND(this);
      const cx = land ? 34 : 30, topY = land ? 78 : 118, step = land ? 52 : 56;
      // v6.5: rail tanpa kotak, portrait saja (bayangan kontak lembut)
      // tanpa latar rail sama sekali
      const label = uiText(this, cx, topY - 22, T('turn').toUpperCase(), 9, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
      this.rail.add(label);
      order.slice(0, 8).forEach((u, idx) => {
        const active = this.current && u.uid === this.current.uid;
        const y = topY + idx * step + (active ? 4 : 0), r = active ? 23 : 18;
        const key = u.side === 'hero' ? portraitKey(u.id) : enemyTextureKey(u.id);
        // v7.9 rail tanpa potret kotak: alpha elips panggang canvas
        // (masker Phaser terbukti tidak memotong di renderer ini).
        const img = this.add.image(cx, y, bakeEllipseFig(this, key, u.id));
        const sc = (r * 2) / Math.max(img.width, img.height);
        img.setScale(sc);
        // v6.5: tanpa ring bulet; aktif = portrait lebih besar + mahkota.
        // HP mini = garis lengkung tipis di bawah portrait (bukan lingkaran).
        const ring = this.add.graphics();
        ring.fillStyle(0x000000, 0.45); ring.fillEllipse(cx, y + r + 3, r * 1.5, 7);
        ring.lineStyle(3, u.hp / u.maxHp > 0.5 ? 0x7fb069 : u.hp / u.maxHp > 0.25 ? 0xd9b36c : 0xb84a4a, 0.9);
        ring.lineBetween(cx - r * 0.7, y + r + 3, cx - r * 0.7 + r * 1.4 * Math.max(0.03, u.hp / u.maxHp), y + r + 3);
        const parts = [img, ring];
        if (active){
          const crown = uiText(this, cx, y - r - 9, '♛', 15, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
          const nm = uiText(this, cx + r + 8, y, (ELEM_NAME[u.el] || u.el || ''), 11, COLORS.text, { fontStyle: 'bold' }).setOrigin(0, 0.5);
          nm.setShadow(0, 2, '#000', 4, true, true);
          parts.push(crown, nm);
        }
        this.rail.add(parts);
        parts.forEach(o => { const ox = o.x; o.x = ox - 18; o.alpha = 0;
          this.tweens.add({ targets: o, x: ox, alpha: 1, duration: 260, delay: idx * 35, ease: 'Cubic.easeOut' }); });
      });
    }
    // v6.6 figur hero/musuh yang sedang turn besar di bawah kiri (ala E7)
    // + bar roh tim. Berganti mengikuti current; tanpa band kotak.
    {
      const W2 = SW(this), H2 = SH(this), land2 = LAND(this);
      if (!this.turnFig) this.turnFig = this.add.container(0, 0).setDepth(26);
      const cur = this.current;
      const key2 = cur ? cur.uid + ':' + Math.max(0, Math.round(cur.hp)) + ':' + Math.round(this.spirit || 0) : 'none';
      if (this._turnFigKey !== key2){
        this._turnFigKey = key2;
        this.turnFig.removeAll(true);
        if (cur && cur.hp > 0 && !this.over){
          const fh = land2 ? 176 : 186; // v7.9.3 setengah badan lebih besar
          // v7.9.2 (Zulfan 16 Des 08:47): panel hero aktif bawah kiri
          // TANPA kotak portrait. Hero memakai figur battle transparan
          // (battle-fig-*); fallback portrait dipanggang elips rapat.
          // Tanpa edge-fade persegi yang membentuk kotak semu.
          const tkey = cur.side === 'hero'
            ? (this.textures.exists(battleFigureKey(cur.id)) ? battleFigureKey(cur.id) : portraitKey(cur.id))
            : enemyTextureKey(cur.id);
          if (this.textures.exists(tkey)){
            const sh = this.add.graphics();
            sh.fillStyle(0x000000, 0.4); sh.fillEllipse(56, H2 - 12, 104, 18);
            // v7.9.3 setengah badan blend, tepi bawah fade ke arena
            const fig = this.add.image(2, H2 + 2, bakeHalfBodyFig(this, tkey, cur.id)).setOrigin(0, 1);
            fig.setScale(Math.min(fh / fig.height, (land2 ? 205 : 160) / fig.width));
            if (cur.side === 'enemy') fig.setFlipX(true);
            const tx = land2 ? 158 : 128;
            const nm = uiText(this, tx, H2 - 58, cur.name, 15, COLORS.text, { fontStyle: 'bold' });
            nm.setShadow(0, 2, '#000', 5, true, true);
            const sub = uiText(this, tx, H2 - 40,
              'Lv' + (cur.lvl || 1) + ' · ' + (ELEM_NAME[cur.el] || cur.el)
              + (cur.side === 'hero' && cur.hero ? ' · ' + cur.hero.class : ''), 11.5, COLORS.goldLight, { fontStyle: 'bold' });
            sub.setShadow(0, 2, '#000', 4, true, true);
            const bg2 = this.add.graphics();
            uiSoftBar(bg2, tx, H2 - 26, 106, 11, Math.max(0, cur.hp) / cur.maxHp,
              cur.side === 'enemy' ? 0xc96a84 : 0x7fb069, cur.side === 'enemy' ? 0x8e3550 : 0x4a7c59);
            const hpT = uiText(this, tx + 53, H2 - 20.5, Math.max(0, Math.round(cur.hp)) + '/' + cur.maxHp,
              9.5, '#ffffff', { origin: 0.5, fontStyle: 'bold' });
            hpT.setShadow(0, 1, '#000', 3, true, true);
            this.turnFig.add([sh, fig, nm, sub, bg2, hpT]);
          }
        }
        // bar roh: gauge tim 0-100, ikon roh + bar lembut ungu-biru
        const sp = Math.max(0, Math.min(100, this.spirit || 0));
        const sx = land2 ? W2 / 2 - 90 : 96, sy = land2 ? H2 - 24 : H2 - 96;
        const sg = this.add.graphics();
        if (this.textures.exists('item2-spirit-essence')){
          const si = this.add.image(sx - 16, sy + 5, 'item2-spirit-essence');
          si.setScale(30 / si.height);
          this.turnFig.add(si);
        }
        uiSoftBar(sg, sx, sy, 180, 11, sp / 100, 0x9a8ac4, 0x5a4a8e);
        const st2 = uiText(this, sx + 90, sy + 5.5,
          (HC.lang === 'id' ? 'Roh ' : 'Spirit ') + Math.round(sp) + '/100'
          + (sp >= 50 ? (HC.lang === 'id' ? ' · skill +10%' : ' · skill +10%') : ''),
          9.5, '#e8e0ff', { origin: 0.5, fontStyle: 'bold' });
        st2.setShadow(0, 1, '#000', 3, true, true);
        this.turnFig.add([sg, st2]);
      }
    }
    // burst gauge
    if (this.burstFill){
      const W = SW(this);
      const bw = Math.min(W - 120, 360);
      const by = this.burstY();
      this.burstBg.setPosition(W/2, by.bar); this.burstBg.width = bw;
      this.burstFill.width = Math.max(0, bw * (this.burst / 100) - 2);
      this.burstFill.setPosition(W/2, by.bar);
      if (!this._burstG) this._burstG = this.add.graphics().setDepth(21);
      this._burstG.clear();
      uiSoftBar(this._burstG, W/2 - bw/2, by.bar - 5, bw, 10, this.burst/100, 0xd9b36c, 0x9a7422);
      this.burstBg.setVisible(false); this.burstFill.setVisible(false);
      this.burstTxt.setPosition(W/2, by.txt);
      this.burstTxt.setText('♛ ' + T('crownBurst') + ' ' + Math.floor(this.burst) + '%');
      const ready = this.burst >= 100 && !this.over;
      this.burstBtn.setVisible(ready);
      this.burstBtn.setPosition(W/2, by.txt);
      if (ready) this.burstTxt.setVisible(false); else this.burstTxt.setVisible(true);
    }
    // unit views
    for (const u of this.units){
      const v = this.views[u.uid]; if (!v) continue;
      const hpFrac = Math.max(0, Math.min(1, u.hp / u.maxHp));
      if (v.hpShown == null){ v.hpShown = hpFrac; v.hpGhost = hpFrac; }
      if (hpFrac > v.hpGhost) v.hpGhost = hpFrac; // heal: ghost ikut naik
      v.hpTarget = hpFrac;
      if (u.side === 'hero'){
        const mpFrac = Math.max(0, Math.min(1, u.mp / Math.max(1, u.maxMp)));
        if (v.mpShown == null) v.mpShown = mpFrac;
        v.mpTarget = mpFrac;
        if (v.mpTxt) v.mpTxt.setText('MP ' + Math.max(0, Math.round(u.mp)) + '/' + u.maxMp);
      }
      v.hpTxt.setText(Math.max(0, Math.round(u.hp)) + ' / ' + u.maxHp);
      this.drawBars(u, v);
      const fx = [];
      if (u.fx.atkUp) fx.push('ATK↑');
      if (u.fx.atkDown) fx.push('ATK↓');
      if (u.fx.defUp) fx.push('DEF↑');
      if (u.fx.defDown) fx.push('DEF↓');
      if (u.fx.spdUp) fx.push('SPD↑');
      if (u.fx.spdDown) fx.push('SPD↓');
      if (u.fx.evasion) fx.push('EVA');
      if (u.fx.regen) fx.push('REGEN');
      if (u.fx.burn) fx.push('BURN');
      if (u.guard) fx.push('GUARD');
      if (u.fx.stun) fx.push('STUN');
      v.fxTxt.setText(fx.join(' '));
      v.shieldTxt.setText(u.shield > 0 ? '✦' + Math.round(u.shield) : '');
      // v3.6 B — Retak Mahkota + Resonansi Elemen (musuh saja; hero kosong).
      if (u.side === 'enemy' && v.weakTxt){
        // Kelemahan: ikon yang sudah ditemukan + '?' per yang belum.
        const known = bestiaryKnownWeak(u.id);
        const allW = u.weaknesses || [];
        // v6.3 label kata jelas (dulu ikon elemen + pip ⬢ tidak terbaca)
        v.weakTxt.setText(allW.length ? 'Weak: ' + allW.map(w => known.includes(w) ? (ELEM_NAME[w] || w) : '?').join('/') : '');
        const cur = Math.max(0, u.shieldCur || 0), mx = Math.max(0, u.shieldMax || 0);
        v.pipsTxt.setText(mx > 0 ? 'Shield ' + cur + '/' + mx : '');
        if (u.cracked) v.auraTxt.setText(T('crackedTxt'));
        else if (u.aura) v.auraTxt.setText('Aura ' + (ELEM_NAME[u.aura.el] || u.aura.el) + ' ' + u.aura.turns);
        else v.auraTxt.setText('');
      } else if (v.weakTxt){
        v.weakTxt.setText(''); v.pipsTxt.setText(''); v.auraTxt.setText('');
      }
      if (u.hp > 0){ v.img.setAlpha(1); if (!v.acting) v.img.setAngle(0); v.deadAnim = false; }
      else if (!v.deadAnim){ v.img.setAlpha(0.4); v.img.setAngle(10); }
      if (this.use3D) v.c.setAlpha(u.hp <= 0 ? 0.45 : 1);
      if (this.current && this.current.uid === u.uid && u.hp > 0){
        v.img.setTint(0xfff2b0);
      } else v.img.clearTint();
    }
  }
  // v6.0 bar HP/MP: frame emas gelap, isi gradasi + gloss, segmen tiap
  // 10%, ghost drain pucat sesudah kena hit, shield cyan di ujung isi,
  // warna hijau->kuning->merah berdenyut saat kritis. Musuh merah-magenta
  // segmented ala referensi. Angka HP/MP teks di tengah (layoutArena).
  drawBars(u, v){
    const g = v.barG; if (!g) return;
    const Wd = this.use3D ? 72 : (LAND(this) ? (u.side === 'hero' ? 88 : 80) : (u.side === 'hero' ? 70 : 66)), Hh = 12;
    const x0 = -Wd / 2, shown = Math.max(0, Math.min(1, v.hpShown == null ? 1 : v.hpShown));
    const ghost = Math.max(shown, Math.min(1, v.hpGhost == null ? shown : v.hpGhost));
    g.clear();
    // v6.6 tab level menyatu ujung kiri bar (bukan bulet kuning/kotak)
    const tabC = u.side === 'enemy' ? 0x8e3550 : 0x3a5a7c;
    g.fillStyle(0x0a0d18, 0.78);
    g.fillPoints([{x:x0-19,y:0},{x:x0-12,y:-8},{x:x0+2,y:-8},{x:x0+2,y:8},{x:x0-12,y:8}], true);
    g.fillStyle(tabC, 0.95);
    g.fillPoints([{x:x0-17,y:0},{x:x0-11,y:-6.5},{x:x0+1,y:-6.5},{x:x0+1,y:6.5},{x:x0-11,y:6.5}], true);
    // v6.5 bar lembut (Zulfan 15:48): tanpa frame emas, warna tidak ngejreng
    g.fillStyle(0x0a0d18, 0.72); g.fillRoundedRect(x0 - 2, -Hh/2 - 2, Wd + 4, Hh + 4, 6);
    g.fillStyle(0x141824, 0.92); g.fillRoundedRect(x0, -Hh/2, Wd, Hh, 5);
    if (ghost > shown + 0.002){ g.fillStyle(0xd8c8c8, 0.55);
      g.fillRect(x0 + Wd * shown, -Hh/2 + 1, Wd * (ghost - shown), Hh - 2); }
    let top, bot;
    if (u.side === 'enemy'){ top = 0xc96a84; bot = 0x8e3550; }
    else if (shown > 0.5){ top = 0x7fb069; bot = 0x4a7c59; }
    else if (shown > 0.25){ top = 0xd9b36c; bot = 0xb07d3c; }
    else { const pu = 0.5 + 0.5 * Math.sin(Date.now() / 240); top = pu > 0.5 ? 0xc96a5a : 0xb84a4a; bot = 0x8e3030; }
    if (shown > 0.003){
      g.fillGradientStyle(top, top, bot, bot, 1);
      g.fillRoundedRect(x0 + 1, -Hh/2 + 1, Math.max(3, Wd * shown - 2), Hh - 2, 3);
      g.fillStyle(0xffffff, 0.14);
      g.fillRoundedRect(x0 + 2, -Hh/2 + 1.5, Math.max(2, Wd * shown - 4), 3, 2);
    }
    // shield overlay cyan sesudah ujung HP
    if (u.shield > 0){
      const swd = Math.min(Wd * (1 - shown), Wd * u.shield / Math.max(1, u.maxHp));
      if (swd > 2){ g.fillStyle(0x7aa8c4, 0.75);
        g.fillRoundedRect(x0 + Wd * shown, -Hh/2 + 1, swd, Hh - 2, 3);
        g.fillStyle(0xffffff, 0.16); g.fillRect(x0 + Wd * shown + 1, -Hh/2 + 2, Math.max(1, swd - 2), 3); }
    }
    g.lineStyle(1, 0x000000, 0.30);
    for (let i = 1; i < 10; i++) g.lineBetween(x0 + Wd * i / 10, -Hh/2 + 1, x0 + Wd * i / 10, Hh/2 - 1);
    if (u.side === 'hero'){
      const my = 11, mh = 8, mp = Math.max(0, Math.min(1, v.mpShown == null ? 1 : v.mpShown));
      const ready = (u.skills || []).some((sk, i) => u.mp >= this.effMpCost(u, sk) && !(u.cd && u.cd[i] > 0));
      g.fillStyle(0x0a0d18, 0.72); g.fillRoundedRect(x0 - 2, my - mh/2 - 2, Wd + 4, mh + 4, 6);
      g.fillStyle(0x111826, 0.92); g.fillRoundedRect(x0, my - mh/2, Wd, mh, 5);
      if (mp > 0.003){
        g.fillGradientStyle(0x7d9fc4, 0x7d9fc4, 0x4a5f9e, 0x4a5f9e, 1);
        g.fillRoundedRect(x0 + 1, my - mh/2 + 1, Math.max(3, Wd * mp - 2), mh - 2, 3);
        g.fillStyle(0xffffff, 0.14);
        g.fillRoundedRect(x0 + 2, my - mh/2 + 1.5, Math.max(2, Wd * mp - 4), 2.5, 2);
      }
      g.lineStyle(1, 0x000000, 0.4);
      for (let i = 1; i < 5; i++) g.lineBetween(x0 + Wd * i / 5, my - mh/2 + 1, x0 + Wd * i / 5, my + mh/2 - 1);
    }
  }
  update(time, delta){
    if (!this.views || !this.units) return;
    // v7.1: pose battle dari animasi Rigby (atk/cast/hit), idle skeletal.
    for (const u of this.units){
      const v = this.views[u.uid]; if (!v || !v.rigbyFig) continue;
      const dead = u.hp <= 0;
      v.rigbyFig.setAlpha(dead ? 0.4 : 1);
      if (v.img.alpha > 0.01) v.img.setAlpha(0.001);
    }
    const dt = Math.min(50, delta || 16);
    for (const u of this.units){
      const v = this.views[u.uid]; if (!v || v.hpShown == null) continue;
      let dirty = false;
      const ht = v.hpTarget == null ? v.hpShown : v.hpTarget;
      if (Math.abs(ht - v.hpShown) > 0.0008){
        v.hpShown += (ht - v.hpShown) * Math.min(1, dt / 110); dirty = true;
      } else v.hpShown = ht;
      if (v.hpGhost > v.hpShown + 0.0008){
        v.hpGhost = Math.max(v.hpShown, v.hpGhost - dt / 1600); dirty = true;
      } else v.hpGhost = v.hpShown;
      if (u.side === 'hero' && v.mpShown != null){
        const mt = v.mpTarget == null ? v.mpShown : v.mpTarget;
        if (Math.abs(mt - v.mpShown) > 0.0008){
          v.mpShown += (mt - v.mpShown) * Math.min(1, dt / 130); dirty = true;
        } else v.mpShown = mt;
      }
      if (u.side === 'hero' && u.hp > 0 && u.hp / u.maxHp <= 0.25) dirty = true; // denyut kritis
      if (dirty) this.drawBars(u, v);
    }
  }
  startRound(){
    this.round++;
    // Estafet Fajar (v3.6 B): 1x per ronde — direset tiap ronde; bonus
    // Estafet yang belum dipakai (hero memakai buff/heal dulu) hangus.
    this.estafetUsed = false;
    this.actedThisRound = new Set();
    for (const h of this.heroes) if (h.fx) delete h.fx.estafetDmg;
    this.queue = this.units.filter(u => u.hp > 0).sort((a, b) => this.effSpd(b) - this.effSpd(a));
    this.qi = 0;
    this.advance();
  }
  alive(u){ return u.hp > 0; }
  advance(){
    if (this.over) return;
    this._wdMark(); // D7: ganti giliran = progres
    while (this.qi < this.queue.length && !this.alive(this.queue[this.qi])) this.qi++;
    if (this.qi >= this.queue.length){ this.startRound(); return; }
    const u = this.queue[this.qi++];
    this.current = u;
    this.render();
    // tick awal giliran: regen / burn
    if (u.fx.regen){
      const amt = Math.round(u.maxHp * u.fx.regen.pct);
      u.hp = Math.min(u.maxHp, u.hp + amt);
      this.floatText(u, '+' + amt, '#7ee081');
      u.fx.regen.turns--;
      if (u.fx.regen.turns <= 0) delete u.fx.regen;
    }
    if (u.fx.burn){
      u.hp -= u.fx.burn.dmg;
      this.floatText(u, '-' + u.fx.burn.dmg, '#ff7043');
      u.fx.burn.turns--;
      if (u.fx.burn.turns <= 0) delete u.fx.burn;
      if (!this.alive(u)){ u.fell = true; this.afterKill(u); }
    }
    if (!this.alive(u)){ if (!this.checkEnd()) this.time.delayedCall(400, () => this.advance()); return; }
    // Estafet Fajar (v3.6 B): hero yang sudah bertindak lewat Estafet
    // tidak mendapat giliran normal lagi di ronde ini — lewati slotnya.
    if (u.side === 'hero' && this.actedThisRound && this.actedThisRound.has(u.uid)){
      this.advance();
      return;
    }
    // Retak Mahkota / Badai Beku (v3.6 B): musuh yang Retak atau Beku
    // kehilangan giliran ini. Retak berakhir di sini — Perisai pulih
    // setengah (dibulatkan ke atas, min 1) supaya boss bisa di-Retak
    // berulang tapi tidak trivial.
    if (u.side === 'enemy' && u.fx.skipTurn){
      const kind = u.fx.skipTurn;
      delete u.fx.skipTurn;
      if (kind === 'retak'){
        u.cracked = false;
        u.shieldCur = Math.max(1, Math.ceil(u.shieldMax / 2));
        this.setLog(u.name + ' ' + T('crackedTxt') + ' — ' + (HC.lang === 'id' ? 'giliran hilang! Perisai pulih setengah.' : 'turn lost! Shield recovers by half.'));
      } else {
        this.setLog(u.name + ' ' + T('frozenTxt') + ' — ' + (HC.lang === 'id' ? 'giliran hilang!' : 'turn lost!'));
      }
      this.render();
      this.time.delayedCall(700, () => this.endTurn(u));
      return;
    }
    if (u.fx.stun){
      delete u.fx.stun;
      this.setLog(u.name + ' ' + (HC.lang === 'id' ? 'terikat akar — giliran hilang!' : 'root-bound — turn lost!'));
      this.render();
      this.time.delayedCall(700, () => this.endTurn(u));
      return;
    }
    if (u.side === 'hero'){
      u.guard = false;
      if (this.auto){ this.time.delayedCall(550, () => { if (!this.over) this.autoAct(u); }); }
      else this.playerTurn(u);
    } else {
      this.time.delayedCall(650, () => { if (!this.over) this.enemyAct(u); });
    }
  }
  endTurn(u, noAdvance){
    if (this.over) return;
    this._wdMark(); // D7: akhir giliran = progres
    // Estafet Fajar (v3.6 B): hero yang baru bertindak dicatat — giliran
    // normalnya di ronde ini sudah terpakai.
    if (u.side === 'hero'){
      if (!this.actedThisRound) this.actedThisRound = new Set();
      this.actedThisRound.add(u.uid);
    }
    // Resonansi Elemen (v3.6 B): aura musuh berkurang 1 tiap akhir
    // gilirannya (durasi 2 giliran musuh).
    if (u.side === 'enemy' && u.aura){
      u.aura.turns--;
      if (u.aura.turns <= 0) u.aura = null;
    }
    // cooldown skill hero turun tiap akhir gilirannya
    if (u.side === 'hero') for (let k = 0; k < u.cd.length; k++) if (u.cd[k] > 0) u.cd[k]--;
    for (const k of ['atkUp','defUp','spdUp','evasion']){
      if (u.fx[k] && typeof u.fx[k] === 'number'){ u.fx[k]--; if (u.fx[k] <= 0) delete u.fx[k]; }
    }
    for (const k of ['atkDown','defDown','spdDown']){
      if (u.fx[k] && typeof u.fx[k] === 'number'){ u.fx[k]--; if (u.fx[k] <= 0) delete u.fx[k]; }
    }
    this.render();
    // noAdvance (Estafet Fajar): jangan jadwalkan advance() — penerima
    // oper langsung bertindak; giliran normal dilanjutkan setelah
    // giliran penerima itu berakhir.
    if (!noAdvance) this.time.delayedCall(140, () => this.advance());
  }
  checkEnd(){
    if (this.over) return true;
    if (this.enemies.every(e => !this.alive(e))){ this.victory(); return true; }
    if (this.heroes.every(h => !this.alive(h))){ this.defeat(); return true; }
    return false;
  }
  afterKill(u){
    // (hook: efek saat musuh mati sudah di dealDamage)
  }
  /* ------------------------- aksi pemain ------------------------- */
  playerTurn(u){
    if (this.over) return;
    this._wdMark(); // D7: giliran pemain = progres (watchdog juga tidak menembak saat menunggu input)
    this.setLog(u.name + ' — ' + T('yourTurn'));
    this.showCommands(u);
  }
  showCommands(u){
    const W = SW(this), H = SH(this), land = LAND(this);
    this.cmdBar.removeAll(true);
    this.promptTxt.setText('');
    // v6.3 command melingkar ala Epic Seven kanan bawah: Attack besar,
    // skill bergambar asli tiap hero, Guard; Item/Auto pil kecil kiri bawah.
    const baseY = H - (land ? 58 : 64);
    const R = land ? 34 : 26;
    const mkCircle = (x, y, r, iconKey, label, sub, cb, disabled, ringColor) => {
      // v6.5: TANPA bulet kuning/ring/medali/kotak di skill (Zulfan 15:45).
      // Ikon = gambar efek asli feathered + bayangan kontak lembut saja.
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(0x000000, disabled ? 0.25 : 0.42);
      g.fillEllipse(0, r * 0.82, r * 1.65, r * 0.42);
      c.add(g);
      if (iconKey && this.textures.exists(iconKey)){
        const img = this.add.image(0, 0, iconKey);
        img.setDisplaySize(r * 2.15, r * 2.15);
        if (disabled) img.setTint(0x777788).setAlpha(0.75);
        c.add(img);
      }
      const lt = uiText(this, 0, land ? r + 14 : -r - 22, label, 11, disabled ? COLORS.textDim : COLORS.text,
        { origin: 0.5, fontStyle: 'bold', align: 'center', wordWrap: { width: r * 2 + 34 } });
      lt.setShadow(0, 2, '#000', 4, true, true);
      c.add(lt);
      if (sub){
        const st = uiText(this, 0, land ? r + 28 : -r - 8, sub, 10, disabled ? '#ff9a9a' : '#9be7ff', { origin: 0.5, fontStyle: 'bold' });
        st.setShadow(0, 2, '#000', 4, true, true);
        c.add(st);
      }
      const zone = this.add.zone(0, 0, (r + 8) * 2, (r + 8) * 2).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => { if (!disabled) { AudioMan.sfx(this, 'sfx-click'); cb(); } else cb(); });
      zone.on('pointerover', () => c.setScale(1.06));
      zone.on('pointerout', () => c.setScale(1));
      c.add(zone);
      this.cmdBar.add(c);
      return c;
    };
    const nSkills = u.skills.length;
    const totalW = (nSkills + 2) * (R * 2 + (land ? 18 : 14));
    let x = W - 24 - totalW + R;
    const _cls = ((u.hero && u.hero.class) || 'Attacker').toLowerCase();
    mkCircle(x, baseY, R, this.textures.exists('normal-' + _cls) ? 'normal-' + _cls : 'fxm-slash', T('attack'), '', () => this.beginTarget(u, 'attack'), false, null);
    x += R * 2 + (land ? 18 : 14);
    u.skills.forEach((sk, i) => {
      const cdLeft = u.cd[i] || 0;
      const cost = this.effMpCost(u, sk);
      const isInh = !!(u.inherited && i === u.inherited.idx);
      const inhUsed = isInh && !!u.inheritedUsed;
      const dis = u.mp < cost || cdLeft > 0 || inhUsed;
      const iconId = isInh ? u.inherited.fromId : u.id;
      const iconIdx = isInh ? 0 : i;
      const sub = cost + ' MP' + (cdLeft > 0 ? ' · CD ' + cdLeft : '') + (inhUsed ? ' · ' + T('bondInheritedUsed') : '');
      mkCircle(x, baseY - (i === nSkills - 1 ? 14 : 0), R, skillIconKey(iconId, iconIdx),
        sk.name + (isInh ? ' ♥' : ''), sub, () => {
          if (u.mp < cost){ uiToast(this, T('noMp')); return; }
          if (cdLeft > 0){ uiToast(this, T('onCooldown')); return; }
          if (inhUsed){ uiToast(this, T('bondInheritedUsed')); return; }
          this.beginSkill(u, i);
        }, dis, dis ? 0x8a8a9a : elemColorInt(sk.element || u.el));
      x += R * 2 + (land ? 18 : 14);
    });
    mkCircle(x, baseY, R - 6, this.textures.exists('normal-guardian') ? 'normal-guardian' : 'icon-shield', T('guard'), '', () => {
      u.guard = true;
      HC.save.stats.guards++;
      this.setLog(u.name + ' ' + T('guardUp'));
      this.cmdBar.removeAll(true);
      this.endTurn(u);
    }, false, 0x7dd3fc);
    // pil kecil kiri bawah: Item + Auto + hero aktif
    const heroTag = uiText(this, 16, land ? H - 86 : H - 196, u.name + ' · ' + (ELEM_NAME[u.el] || u.el) + ' · MP ' + Math.round(u.mp) + '/' + u.maxMp,
      12, COLORS.goldLight, { fontStyle: 'bold' });
    heroTag.setShadow(0, 2, '#000', 4, true, true);
    const itemB = uiButton(this, land ? 330 : 176, land ? H - 42 : H - 158, land ? 128 : 108, 38, T('item') + ' (' + Object.values(HC.save.inv).reduce((a,b)=>a+b,0) + ')',
      () => this.showItemMenu(u), { fontSize: 13 });
    const autoB = uiButton(this, land ? 466 : 292, land ? H - 42 : H - 158, land ? 128 : 108, 38, T('auto') + (this.auto ? ' ✓' : ''),
      () => { this.auto = true; this.autoUsed = true; this.cmdBar.removeAll(true); this.autoAct(u); }, { fontSize: 13 });
    heroTag.setVisible(false); this.cmdBar.add([itemB, autoB]);
    this.render();
  }
  autoAct(u){
    if (this.over || !this.alive(u)) return;
    this._wdMark(); // D7
    this.cmdBar.removeAll(true);
    const usable = u.skills.map((sk, i) => ({ sk, i })).filter(x => u.mp >= this.effMpCost(u, x.sk) && !(u.cd[x.i] > 0)
      // Skill Warisan 1×/battle (§24.9): yang sudah terpakai tidak dipilih auto.
      && !(u.inherited && x.i === u.inherited.idx && u.inheritedUsed));
    if (usable.length && Math.random() < 0.45){
      const pick = usable[Math.floor(Math.random() * usable.length)];
      const tgtKind = SKILL_TARGET[pick.sk.type] || 'enemy';
      if (tgtKind === 'none'){ this.executeSkill(u, pick.i, null); return; }
      if (tgtKind === 'enemy'){
        const es = this.enemies.filter(e => this.alive(e));
        if (es.length){ this.executeSkill(u, pick.i, es[Math.floor(Math.random() * es.length)]); return; }
      }
      if (tgtKind === 'ally'){
        const as = this.heroes.filter(h => this.alive(h)).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
        if (as.length){ this.executeSkill(u, pick.i, as[0]); return; }
      }
      if (tgtKind === 'dead'){
        const ds = this.heroes.filter(h => !this.alive(h));
        if (ds.length){ this.executeSkill(u, pick.i, ds[0]); return; }
      }
    }
    const targets = this.enemies.filter(e => this.alive(e));
    if (!targets.length) return;
    const t = targets[Math.floor(Math.random() * targets.length)];
    this.doAttack(u, t);
  }
  /* ------------------------- Estafet Fajar ------------------------- */
  /* Dipanggil setelah aksi hero yang menyerang (bukan item/buff/heal tanpa
     damage — aksi itu tidak pernah mengeset _weakHit/_crack). Bila aksi ini
     mengenai Kelemahan atau me-Retak musuh DAN Estafet belum dipakai ronde
     ini DAN ada rekan yang belum bertindak ronde ini, tawarkan oper giliran
     (+25% damage pada serangan pertama rekan itu). Auto-Battle memilih
     sendiri (rekan acak); pemain manual memilih lewat command bar. */
  afterHeroAction(hero){
    if (this.over) return;
    if (!this.alive(hero)){ this.endTurn(hero); return; }
    if (!HC.combatFlags.estafet || this.estafetUsed || (!this._weakHit && !this._crack)){
      this.endTurn(hero);
      return;
    }
    const allies = this.heroes.filter(h => this.alive(h) && h.uid !== hero.uid
      && !(this.actedThisRound && this.actedThisRound.has(h.uid)));
    if (!allies.length){ this.endTurn(hero); return; }
    if (this.auto){
      const pick = allies[Math.floor(Math.random() * allies.length)];
      this.doEstafet(hero, pick);
      return;
    }
    this.showEstafetChoice(hero, allies);
  }
  showEstafetChoice(hero, allies){
    const W = SW(this), H = SH(this);
    this.cmdBar.removeAll(true);
    this.promptTxt.setText(T('estafetPrompt'));
    const bw = Math.min(150, (W - 40) / Math.max(2, allies.length + 1) - 6);
    const bh = 52, y = H - 96;
    allies.forEach((al, i) => {
      const x = 20 + bw/2 + i * (bw + 6);
      const b = uiButton(this, x, y, bw, bh, '⇄ ' + al.name, () => {
        this.cmdBar.removeAll(true);
        this.promptTxt.setText('');
        this.doEstafet(hero, al);
      }, { fontSize: 12 });
      this.cmdBar.add(b);
    });
    const sx = 20 + bw/2 + allies.length * (bw + 6);
    const skipB = uiButton(this, sx, y, bw, bh, T('estafetSkip'), () => {
      this.cmdBar.removeAll(true);
      this.promptTxt.setText('');
      this.endTurn(hero);
    }, { fontSize: 12, fill: 0x141b36 });
    this.cmdBar.add(skipB);
    this.render();
  }
  doEstafet(fromHero, toHero){
    if (this.over || this.estafetUsed) return;
    this.estafetUsed = true;
    HC.save.stats.estafets = (HC.save.stats.estafets || 0) + 1;
    // +25% pada serangan pertama rekan (dikonsumsi di dealDamage).
    toHero.fx.estafetDmg = 0.25;
    this.setLog(T('estafet') + '! ' + fromHero.name + ' → ' + toHero.name + ' (+25%)');
    this.floatText(toHero, '⇄ +25%', '#f0c75e');
    AudioMan.sfx(this, 'sfx-click');
    // Giliran pemberi oper berakhir di sini (mereka sudah bertindak);
    // penerima langsung bertindak — giliran normalnya di ronde ini
    // dilewati advance() lewat actedThisRound. endTurn tanpa advance
    // supaya rantai giliran tidak melompat melewati penerima.
    this.endTurn(fromHero, true);
    if (this.over) return;
    this.current = toHero;
    this.render();
    if (this.auto){ this.time.delayedCall(550, () => { if (!this.over) this.autoAct(toHero); }); }
    else this.playerTurn(toHero);
  }
  effMpCost(u, sk){
    // Skill Enhancement: MP -1 di Lv2 (+ -1 lagi di Lv3 bila base CD 0).
    let c = (u.side === 'hero' && u.id) ? skillEffMpCost(u.id, sk, (u.skills || []).indexOf(sk)) : (sk.mp_cost || 0);
    // hollow-coin: diskon MP sesuai level relik (1/1/2/2), min 1
    if (u.relic === 'hollow-coin') c = Math.max(1, c - relicEffectValueAt('hollow-coin', u.relicLvl || 0));
    return c;
  }
  beginTarget(u, kind){
    this.cmdBar.removeAll(true);
    this.promptTxt.setText(T('chooseTarget'));
    this.targetMode = { hero: u, kind, skillIdx: -1 };
    this.highlightTargets(this.enemies.filter(e => this.alive(e)));
    this.showTargetCancel(u);
  }
  showTargetCancel(u){
    const W = SW(this), H = SH(this);
    const b = uiButton(this, W/2, H - 36, 170, 44, '✕ ' + (HC.lang === 'id' ? 'Batal' : 'Cancel'), () => {
      this.clearHighlight();
      this.targetMode = null;
      this.showCommands(u);
    }, { fontSize: 14 });
    this.cmdBar.add(b);
  }
  beginSkill(u, i, isAuto){
    const sk = u.skills[i];
    const tgt = SKILL_TARGET[sk.type] || 'enemy';
    if (tgt === 'none'){ this.executeSkill(u, i, null); return; }
    this.cmdBar.removeAll(true);
    this.promptTxt.setText(tgt === 'dead' ? T('chooseAlly') : tgt === 'ally' ? T('chooseAlly') : T('chooseTarget'));
    this.targetMode = { hero: u, kind: 'skill', skillIdx: i };
    if (tgt === 'enemy') this.highlightTargets(this.enemies.filter(e => this.alive(e)));
    else if (tgt === 'ally') this.highlightTargets(this.heroes.filter(h => this.alive(h)));
    else this.highlightTargets(this.heroes.filter(h => !this.alive(h)));
    this.showTargetCancel(u);
  }
  highlightTargets(units){
    for (const u of units){
      const v = this.views[u.uid];
      if (!v) continue;
      v.hl = this.tweens.add({ targets: v.img, scaleX: v.baseScale * 1.08, scaleY: v.baseScale * 1.08,
        duration: 320, yoyo: true, repeat: -1 });
    }
    this.highlighted = units;
  }
  clearHighlight(){
    if (this.highlighted) for (const u of this.highlighted){
      const v = this.views[u.uid];
      if (v && v.hl){ v.hl.stop(); v.img.setScale(v.baseScale); }
    }
    this.highlighted = null;
    this.promptTxt.setText('');
  }
  onUnitTap(u){
    if (!this.targetMode || this.over) return;
    const tm = this.targetMode;
    const valid = this.highlighted && this.highlighted.includes(u);
    if (!valid) return;
    this.clearHighlight();
    this.targetMode = null;
    if (tm.kind === 'attack') this.doAttack(tm.hero, u);
    else if (tm.kind === 'skill') this.executeSkill(tm.hero, tm.skillIdx, u);
    else if (tm.kind === 'item') this.useItem(tm.hero, tm.itemId, u);
  }
  /* ------------------------- eksekusi aksi ------------------------ */
  // v4.8 animasi sesuai class: warrior/guardian/swordsman/attacker maju
  // melee; mage/debuffer/support cast sihir TETAP di tempat; healer/cleric
  // cast cahaya di tempat; rogue/archer tembak panah jarak jauh di tempat.

  /* ================= v6.0 signature skill per hero =================
     Tiap hero+skill punya pola eksekusi deterministik dari class, elemen,
     keluarga/lore, rarity, dan hash id: motion, bentuk proyektil, jumlah,
     lengkung, putaran, stagger, dan bentuk impact berbeda. UR override
     sinematik bernama. Kosmetik murni: damage/balance tidak diubah. */
  skillSignature(hero, sk){
    const h = hero.hero || heroDef(hero.id) || {};
    const cls = h.class || '', rar = h.rarity || 'N';
    const el = (sk && sk.element) || hero.el || h.element || 'light';
    const seedStr = hero.id + ':' + ((sk && sk.id) || 'basic') + ':' + familyOf(hero.id);
    let seed = 2166136261;
    for (let i = 0; i < seedStr.length; i++){ seed ^= seedStr.charCodeAt(i); seed = Math.imul(seed, 16777619); }
    const rnd = (n) => { seed = Math.imul(seed ^ (seed >>> 13), 16777619); return Math.abs(seed) % n; };
    const motions = {
      Attacker: ['dashSlash','leapSlash','spinSlash','thrust'], Swordsman: ['dashSlash','leapSlash','thrust'],
      Guardian: ['shieldBash','guardWave','leapSlam'], Rogue: ['blinkStrike','fanThrow','arrowVolley'],
      Mage: ['orbVolley','pillar','meteor','beam'], Debuffer: ['hexSigil','drainTendril','curseRain'],
      Healer: ['lightPillar','petalRain','orbVolley'], Cleric: ['lightPillar','petalRain'],
      Support: ['bannerWave','runeRing','orbVolley'],
    };
    const shapes = { fire:'flame', water:'droplet', wind:'windblade', earth:'shard',
      light:'ray', shadow:'claw', void:'rift' };
    const counts = { UR: 5, SSR: 4, SR: 3, R: 2, N: 2 };
    const sig = {
      motion: (motions[cls] || ['dashSlash'])[rnd((motions[cls] || ['dashSlash']).length)],
      shape: shapes[el] || 'orb', el, cls, rar,
      count: counts[rar] || 2, arc: 24 + rnd(70), spin: (rnd(2) ? 1 : -1) * (140 + rnd(320)),
      stagger: 55 + rnd(85), speed: 300 + rnd(190), trail: 2 + rnd(4),
      impact: ['ring','cross','burst','pillar','sigil'][rnd(5)],
      hue: elemColorInt(el), special: null, darken: rar === 'UR',
      iconKey: skillIconKey(hero.id, Math.max(0,(hero.skills||[]).indexOf(sk))), skillName: (sk&&sk.name)||'',
      motif: fxMotifFor(hero, sk),
      // v6.6 ultimate megah semua hero (Zulfan 16:19): skill ke-2 = ultimate,
      // lapisan efek diskala rarity, motif kedua pendukung elemen/class.
      ult: (hero.skills||[]).indexOf(sk) >= 1,
      power: { UR: 1.35, SSR: 1.2, SR: 1.05, R: 0.95, N: 0.9 }[rar] || 0.9,
    };
    sig.motif2 = ({ fire:'explosion', water:'wave', wind:'windstorm', earth:'earthspike',
      light:'wings', shadow:'shadowdragon', void:'curse' })[el] || 'magiccircle';
    if (sig.motif2 === sig.motif)
      sig.motif2 = ({ Mage:'magiccircle', Healer:'healpillar', Cleric:'holy', Guardian:'shield',
        Rogue:'claw', Debuffer:'darkorb', Support:'wings', Attacker:'slash', Swordsman:'judgement' })[cls] || 'petal';
    if (sig.motif2 === sig.motif) sig.motif2 = 'petal';
    const UR_SIG = {
      elara:  { motion:'dashSlash', shape:'thorn', impact:'cross', special:'thornRend' },
      aldric: { motion:'leapSlam', shape:'ray', impact:'pillar', special:'judgementBlade' },
      aurel:  { motion:'meteor', shape:'flame', impact:'burst', special:'phoenix' },
      nyx:    { motion:'blinkStrike', shape:'rift', impact:'cross', special:'eclipse' },
      vex:    { motion:'hexSigil', shape:'claw', impact:'sigil', special:'curseField' },
      seraphine:{ motion:'meteor', shape:'rift', impact:'burst', special:'voidPhoenix' },
      morvain:{ motion:'drainTendril', shape:'thorn', impact:'sigil', special:'graspingDark' },
    };
    if (rar === 'UR' && UR_SIG[hero.id]) Object.assign(sig, UR_SIG[hero.id]);
    return sig;
  }
  /* v6.4 mainkan efek gambar asli di titik: sheet animasi CC0 atau motif
     generate blend ADD. size = diameter tampil px. */
  playFx(name, x, y, size, opts){
    const o = opts || {};
    if (FX_ATLASES.includes(name) && this.textures.exists('fx-' + name)){
      const key = 'fxanim-' + name;
      if (!this.anims.exists(key)) this.anims.create({ key,
        frames: [0,1,2,3,4,5].map(i => ({ key: 'fx-' + name, frame: name + '-' + i })),
        frameRate: o.fps || 13, repeat: 0 });
      const sp = this.add.sprite(x, y, 'fx-' + name, name + '-0').setDepth(o.depth || 58);
      sp.setDisplaySize(size, size * sp.height / Math.max(1, sp.width)); if (o.alpha != null) sp.setAlpha(o.alpha);
      if (o.angle) sp.setAngle(o.angle);
      if (o.flip) sp.setFlipX(true);
      if (o.tint) sp.setTint(o.tint);
      sp.play(key);
      sp.once('animationcomplete', () => sp.destroy());
      this.time.delayedCall(o.ms || 900, () => { if (sp.active) sp.destroy(); });
      return sp;
    }
    if (this.textures.exists('fxm-' + name)){
      const im = this.add.image(x, y, 'fxm-' + name).setDepth(o.depth || 58)
        .setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(size * 0.7, size * 0.7).setAlpha(o.alpha != null ? o.alpha : 1);
      if (o.angle) im.setAngle(o.angle);
      if (o.flip) im.setFlipX(true);
      this.tweens.add({ targets: im, displayWidth: size, displayHeight: size,
        alpha: 0, angle: im.angle + (o.spin || 0), duration: o.ms || 620,
        ease: 'Quad.easeOut', onComplete: () => im.destroy() });
      return im;
    }
    return null;
  }
  sigProjectile(x, y, sig, scale){
    // v6.4 proyektil gambar asli: bola api ya api, ombak ya air, dst.
    const m = sig.motif || 'magiccircle';
    const size = 92 * (scale || 1);
    if (FX_ATLASES.includes(m) && this.textures.exists('fx-' + m)){
      const sp = this.playFx(m, x, y, size, { depth: 57, ms: 4000 });
      if (sp) return sp;
    }
    if (this.textures.exists('fxm-' + m)){
      const im = this.add.image(x, y, 'fxm-' + m).setDepth(57)
        .setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(size, size);
      return im;
    }
    const g = this.add.graphics().setDepth(57);
    g.fillStyle(sig.hue, 0.95); g.fillCircle(0, 0, 12);
    g.fillStyle(0xffffff, 0.9); g.fillCircle(3, -3, 5);
    g.setPosition(x, y); g.setScale(scale || 1);
    return g;
  }
  sigImpact(def, sig, big){
    const v = this.views[def.uid]; if (!v) return;
    const x = v.c.x, y = v.c.y - 6;
    const ultBig = !!(sig.ult && big);
    const size = (v.dispH || 100) * (big ? 2.5 : 1.8) * (sig.ult ? sig.power : 1);
    const m = sig.motif || 'explosion';
    // lapisan 1: motif skill gambar asli (phoenix/duri/cakar/meteor...)
    this.playFx(m, x, y, size, { depth: 59, ms: big ? 780 : 620, spin: big ? 14 : 0 });
    // lapisan 2: ledakan/spark animasi CC0 sinkron impact
    const boom = ['slash','claw'].includes(m) ? 'slash'
      : m === 'lightning' ? 'lightning' : 'explosion'; // tanpa hitspark ring bintang
    this.playFx(boom, x, y, size * 0.92, { depth: 60, fps: 15,
      angle: (sig.spin % 60) - 30, flip: sig.spin < 0 });
    if (sig.ult){
      // v6.6 lapisan ultimate: motif kedua pendukung + ledakan kedua
      // berurutan + sapuan cahaya tanah menyebar (elips lembut, BUKAN
      // ring kuning/kotak) + partikel elemen lebih banyak (dibatasi).
      this.playFx(sig.motif2, x, y - size * 0.08, size * (ultBig ? 1.15 : 0.8),
        { depth: 58, ms: ultBig ? 900 : 650, alpha: 0.85, spin: sig.spin < 0 ? -18 : 18, flip: sig.spin < 0 });
      if (ultBig) this.time.delayedCall(130, () => {
        if (!this.sys.isActive()) return;
        this.playFx('explosion', x, y, size * 0.7,
          { depth: 61, fps: 16, angle: 24 - (sig.spin % 48), alpha: 0.9 });
        this.burstParticles(x, y, 0xffffff, 14, { spread: size * 0.42 });
      });
      const sweep = this.add.graphics().setDepth(53);
      sweep.fillStyle(sig.hue, 0.28);
      sweep.fillEllipse(x, y + (v.dispH || 100) * 0.52, size * 0.55, size * 0.13);
      this.tweens.add({ targets: sweep, scaleX: 2.4, scaleY: 1.7, alpha: 0,
        duration: ultBig ? 620 : 460, ease: 'Quad.easeOut', onComplete: () => sweep.destroy() });
    }
    this.burstParticles(x, y, sig.hue,
      Math.min(42, Math.round((big ? 26 : 16) * (sig.ult ? 1.6 * sig.power : 1))),
      { spread: (big ? 88 : 60) * (sig.ult ? sig.power : 1) });
    this.cameras.main.shake(big ? 190 : 100,
      (big ? 0.006 : 0.003) * (sig.ult ? sig.power : 1));
  }
  // proyektil melengkung + trail; onHit tepat saat tiba
  sigFly(att, def, sig, delay, onHit){
    const av = this.views[att.uid], dv = this.views[def.uid];
    if (!av || !dv){ if (onHit) onHit(); return; }
    const sx = av.c.x + (att.side === 'hero' ? 16 : -16), sy = av.c.y - 18;
    const tx = dv.c.x, ty = dv.c.y - 6;
    const p = this.sigProjectile(sx, sy, sig, (sig.rar === 'UR' ? 1.25 : 1) * (sig.ult ? sig.power : 1));
    p.setAlpha(0);
    // v6.6 proyektil pendamping motif kedua mengorbit proyektil utama
    let comp = null;
    if (sig.ult){
      comp = this.playFx(sig.motif2, sx, sy, 74 * sig.power, { depth: 56, ms: 4000, alpha: 0 });
    }
    const state = { t: 0 };
    let trailN = 0;
    this.tweens.add({ targets: state, t: 1, delay: delay || 0, duration: sig.speed,
      ease: 'Quad.easeIn',
      onUpdate: () => {
        const t = state.t;
        p.setAlpha(Math.min(1, t * 6));
        p.x = sx + (tx - sx) * t;
        p.y = sy + (ty - sy) * t - Math.sin(t * Math.PI) * sig.arc * 0.55;
        p.setAngle(Math.atan2(ty - sy, tx - sx) * 180 / Math.PI + sig.spin * t * 0.35);
        if (comp && comp.active){
          const oa = t * Math.PI * 4 + (sig.spin > 0 ? 0 : Math.PI);
          comp.setAlpha(Math.min(0.9, t * 5));
          comp.x = p.x + Math.cos(oa) * 30; comp.y = p.y + Math.sin(oa) * 20;
          comp.setAngle(comp.angle + 6);
        }
        if ((trailN++ % (sig.ult ? 2 : 3)) === 0){
          const tr = this.add.image(p.x, p.y, 'dotw').setDepth(55).setTint(sig.hue)
            .setScale(sig.ult ? 0.85 : 0.55).setAlpha(0.65);
          this.tweens.add({ targets: tr, alpha: 0, scale: 0.15, duration: 260, onComplete: () => tr.destroy() });
        }
      },
      onComplete: () => { p.destroy(); if (comp && comp.active) comp.destroy(); if (onHit) onHit(); } });
  }
  // gerakan tubuh: antisipasi -> dash/leap/blink -> follow-through -> pulang
  sigMove(att, def, sig, onStrike){
    if (!att || !def){ onStrike(); return; }
    const v = this.views[att.uid], dv = this.views[def.uid];
    if (!v || !dv){ onStrike(); return; }
    const ox = v.homeX || v.c.x, oy = v.homeY || v.c.y;
    const dir = att.side === 'hero' ? 1 : -1;
    const tx = dv.c.x - dir * 54, ty = dv.c.y + 4;
    v.acting = true;
    const home = (delay) => this.tweens.add({ targets: v.c, x: ox, y: oy, duration: 330,
      delay: delay || 60, ease: 'Sine.easeInOut',
      onComplete: () => { v.c.setPosition(ox, oy); v.acting = false; v.img.setAngle(0); } });
    const ghost = () => { const gh = this.add.image(v.c.x, v.c.y + (v.dispH || 90) / 2, v.img.texture.key)
      .setOrigin(0.5, 1).setScale(v.img.scaleX, v.img.scaleY).setAlpha(0.28).setTint(sig.hue).setDepth(9);
      this.tweens.add({ targets: gh, alpha: 0, duration: 300, onComplete: () => gh.destroy() }); };
    if (sig.motion === 'blinkStrike'){
      this.tweens.add({ targets: v.c, alpha: 0, x: ox - dir * 14, duration: 130, ease: 'Quad.easeIn',
        onComplete: () => { v.c.setPosition(dv.c.x + dir * 46, dv.c.y + 2); ghost();
          this.tweens.add({ targets: v.c, alpha: 1, x: dv.c.x + dir * 34, duration: 120, ease: 'Quad.easeOut',
            onComplete: () => { onStrike();
              this.time.delayedCall(150, () => this.tweens.add({ targets: v.c, alpha: 0, duration: 120,
                onComplete: () => { v.c.setPosition(ox, oy); v.c.setAlpha(1); v.acting = false; } })); } }); } });
      return;
    }
    const leap = sig.motion === 'leapSlash' || sig.motion === 'leapSlam';
    const spin = sig.motion === 'spinSlash';
    // antisipasi: mundur + crouch squash
    this.tweens.add({ targets: v.c, x: ox - dir * 12, duration: 120, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: v.img, scaleY: v.baseScale * 0.93, scaleX: v.baseScale * 1.05,
      duration: 120, ease: 'Sine.easeOut', onComplete: () => {
        ghost();
        const midY = leap ? Math.min(oy, ty) - 64 : oy + (ty - oy) * 0.4;
        this.tweens.add({ targets: v.c, x: (ox + tx) / 2, y: midY, duration: leap ? 190 : 130,
          ease: leap ? 'Quad.easeOut' : 'Cubic.easeIn', onUpdate: ghost,
          onComplete: () => this.tweens.add({ targets: v.c, x: tx, y: ty, duration: leap ? 150 : 110,
            ease: 'Quad.easeIn', onComplete: () => {
              v.img.setScale(v.baseScale * (spin ? 1.12 : 1.04), v.baseScale * 0.97);
              if (spin) this.tweens.add({ targets: v.img, angle: dir * 14, duration: 90, yoyo: true });
              onStrike();
              this.tweens.add({ targets: v.img, scaleX: v.baseScale, scaleY: v.baseScale,
                duration: 220, ease: 'Sine.easeOut' });
              home(leap ? 130 : 90);
            } }) });
      } });
  }
  // cast di tempat: aura cincin + partikel konvergen + rise
  sigCast(att, sig, done){
    const v = this.views[att.uid];
    if (!v){ done(); return; }
    this.setPose(att, 'cast', 900);
    const g = this.add.graphics().setDepth(54);
    // v6.5: cast tanpa cincin elips — bayangan kontak + partikel konvergen
    g.fillStyle(sig.hue, 0.30); g.fillEllipse(v.c.x, v.c.y + (v.dispH || 90) / 2, 74, 20);
    this.tweens.add({ targets: g, scaleX: 1.35, scaleY: 1.35, alpha: 0, duration: 560,
      ease: 'Quad.easeOut', onComplete: () => g.destroy() });
    if (sig.ult){
      // v6.6 cast ultimate: motif jurus + motif kedua mekar di caster,
      // sapuan cahaya tanah, afterimage figur.
      const cs = (v.dispH || 100) * 2.2 * sig.power;
      this.playFx(sig.motif, v.c.x, v.c.y - 10, cs, { depth: 52, ms: 760, alpha: 0.8 });
      this.playFx(sig.motif2, v.c.x, v.c.y - 26, cs * 0.75, { depth: 53, ms: 700, alpha: 0.75, spin: 16 });
      const sweep = this.add.graphics().setDepth(51);
      sweep.fillStyle(sig.hue, 0.30);
      sweep.fillEllipse(v.c.x, v.c.y + (v.dispH || 90) / 2, 90, 22);
      this.tweens.add({ targets: sweep, scaleX: 2.6, scaleY: 1.8, alpha: 0, duration: 640,
        ease: 'Quad.easeOut', onComplete: () => sweep.destroy() });
      for (let k = 1; k <= 3; k++){
        const gh = this.add.image(v.c.x - k * 14, v.c.y + (v.dispH || 90) / 2, v.img.texture.key)
          .setOrigin(0.5, 1).setScale(v.img.scaleX, v.img.scaleY)
          .setAlpha(0.30 - k * 0.07).setTint(sig.hue).setDepth(48);
        this.tweens.add({ targets: gh, alpha: 0, x: gh.x - 26, duration: 520,
          ease: 'Quad.easeOut', onComplete: () => gh.destroy() });
      }
    }
    const convN = sig.ult ? Math.min(24, Math.round(16 * sig.power)) : 10;
    for (let i = 0; i < convN; i++){
      const a = i / convN * Math.PI * 2;
      const p = this.add.image(v.c.x + Math.cos(a) * (sig.ult ? 76 : 52), v.c.y + Math.sin(a) * (sig.ult ? 48 : 34), 'dotw')
        .setDepth(55).setTint(sig.hue).setScale(0.7);
      this.tweens.add({ targets: p, x: v.c.x, y: v.c.y - 16, alpha: 0.15, duration: 300,
        delay: i * 18, ease: 'Quad.easeIn', onComplete: () => p.destroy() });
    }
    this.tweens.add({ targets: v.c, y: (v.homeY || v.c.y) - 8, duration: 230,
      ease: 'Sine.easeOut', yoyo: true });
    this.time.delayedCall(330, done);
  }
  skillBanner(hero, sk, sig){
    // v6.4 langsung nama skill besar font karakter, tanpa kotak/banner.
    const W = SW(this), H = SH(this);
    const sp = heroSpecies(hero.id);
    const t = this.add.text(sig.ult ? W / 2 : W - 20, sig.ult ? H * 0.20 : H * 0.15, sig.skillName, {
      fontFamily: speciesFont(sp, (hero.hero && hero.hero.class) || ''),
      fontSize: (sig.ult ? '56px' : '21px'), color: elemColor(sig.el), align: 'center' })
      .setOrigin(sig.ult ? 0.5 : 1, 0.5).setDepth(66).setAlpha(0).setScale(sig.ult ? 1.35 : 1.1);
    t.setStroke('#0a0618', 8); t.setShadow(0, 4, '#000000', 10, true, true);
    if (t.width > W * (sig.ult ? 0.86 : 0.42)) t.setScale(W * (sig.ult ? 0.86 : 0.42) / t.width * (sig.ult ? 1.35 : 1.1));
    const base = t.scaleX;
    this.tweens.add({ targets: t, alpha: 1, scaleX: base / (sig.ult ? 1.35 : 1.1), scaleY: base / (sig.ult ? 1.35 : 1.1),
      duration: 180, ease: 'Cubic.easeOut',
      onComplete: () => this.tweens.add({ targets: t, alpha: 0, y: t.y - 12,
        delay: sig.ult ? 620 : 420, duration: 260, onComplete: () => t.destroy() }) });
  }
  // eksekusi skill damage satu target sesuai signature
  sigStrike(hero, sk, def, onHit){
    if (!hero || !def){ onHit(); return; }
    const sig = this.skillSignature(hero, sk);
    this.skillBanner(hero, sk, sig);
    const melee = ['dashSlash','leapSlash','spinSlash','thrust','shieldBash','leapSlam','blinkStrike'].includes(sig.motion);
    const finish = () => { this.sigImpact(def, sig, sig.ult || sig.rar === 'UR' || sig.rar === 'SSR'); onHit(); };
    if (sig.darken || sig.ult){
      const dim = this.add.rectangle(0, 0, SW(this), SH(this), 0x05030d, 0).setOrigin(0, 0).setDepth(40);
      this.tweens.add({ targets: dim, alpha: sig.ult ? 0.34 * sig.power : 0.42, duration: 180, yoyo: true, hold: 300,
        onComplete: () => dim.destroy() });
      if (sig.ult){
        const flash = this.add.rectangle(0, 0, SW(this), SH(this), sig.hue, 0).setOrigin(0, 0)
          .setDepth(41).setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({ targets: flash, alpha: 0.16, duration: 130, yoyo: true, hold: 60,
          onComplete: () => flash.destroy() });
      }
    }
    if (melee){
      this.setPose(hero, 'atk', 900);
      this.sigMove(hero, def, sig, () => {
        // tebasan berlapis sesuai count rarity; ultimate +2 lapisan
        // motif kedua + spark berurutan (multi-hit terasa)
        const layers = Math.min(3, sig.count - 1) + (sig.ult ? 2 : 0);
        for (let i = 0; i < layers; i++)
          this.time.delayedCall(i * 80, () => {
            this.slashFx(def, sig);
            if (sig.ult){
              const dv = this.views[def.uid];
              if (dv) this.playFx(i % 2 ? sig.motif2 : sig.motif, dv.c.x, dv.c.y - 8,
                (dv.dispH || 100) * 1.7 * sig.power, { depth: 58, ms: 560, alpha: 0.85,
                  angle: (i - 1) * 22, flip: i % 2 === 1 });
            }
          });
        this.time.delayedCall(layers * 80, finish);
      });
      return;
    }
    this.sigCast(hero, sig, () => {
      let landed = 0;
      const total = sig.motion === 'beam' ? 1 : sig.count;
      for (let i = 0; i < total; i++){
        if (sig.motion === 'pillar' || sig.motion === 'meteor'){
          const dv = this.views[def.uid];
          const p = this.sigProjectile(dv.c.x + (i - (total - 1) / 2) * 26, dv.c.y - 190, sig, 1.15);
          p.setAngle(90);
          this.tweens.add({ targets: p, y: dv.c.y - 4, duration: 300, delay: i * sig.stagger,
            ease: 'Quad.easeIn', onComplete: () => { p.destroy();
              if (++landed === total) finish(); else this.sigImpact(def, sig, false); } });
        } else if (sig.motion === 'beam'){
          const av = this.views[hero.uid], dv = this.views[def.uid];
          const mx2 = (av.c.x + dv.c.x) / 2, my2 = (av.c.y + dv.c.y) / 2 - 12;
          const beam = this.playFx(sig.motif === 'lightning' ? 'lightning' : sig.motif,
            mx2, my2, Math.abs(dv.c.x - av.c.x) * 1.15, { depth: 58, ms: 560,
            angle: Math.atan2(dv.c.y - av.c.y, dv.c.x - av.c.x) * 180 / Math.PI - 90 });
          this.time.delayedCall(140, finish);
        } else {
          this.sigFly(hero, def, sig, i * sig.stagger, () => {
            if (++landed === total) finish(); else this.sigImpact(def, sig, false);
          });
        }
      }
    });
  }
  // area: signature per musuh berurutan, damage serentak di klimaks
  sigArea(hero, sk, targets, onHit){
    const sig = this.skillSignature(hero, sk);
    this.skillBanner(hero, sk, sig);
    if (sig.darken || sig.ult){
      const dim = this.add.rectangle(0, 0, SW(this), SH(this), 0x05030d, 0).setOrigin(0, 0).setDepth(40);
      this.tweens.add({ targets: dim, alpha: sig.ult ? 0.36 * sig.power : 0.42, duration: 180, yoyo: true, hold: 360,
        onComplete: () => dim.destroy() });
    }
    this.sigCast(hero, sig, () => {
      if (sig.ult && targets.length){
        // v6.6 gelombang pembuka ultimate area: motif kedua skala besar
        // di tengah barisan musuh + flash + shake sebelum proyektil tiba
        const xs = targets.map(t => this.views[t.uid] ? this.views[t.uid].c.x : 0);
        const ys = targets.map(t => this.views[t.uid] ? this.views[t.uid].c.y : 0);
        const cx = xs.reduce((a, b) => a + b, 0) / xs.length;
        const cy2 = ys.reduce((a, b) => a + b, 0) / ys.length;
        this.playFx(sig.motif2, cx, cy2 - 20, 300 * sig.power, { depth: 57, ms: 850, alpha: 0.8, spin: 12 });
        this.playFx(sig.motif, cx, cy2 - 34, 220 * sig.power, { depth: 58, ms: 760, alpha: 0.85 });
        this.burstParticles(cx, cy2, sig.hue, 26, { spread: 150 });
        const flash = this.add.rectangle(0, 0, SW(this), SH(this), sig.hue, 0).setOrigin(0, 0)
          .setDepth(41).setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({ targets: flash, alpha: 0.18, duration: 140, yoyo: true,
          onComplete: () => flash.destroy() });
        this.cameras.main.shake(220, 0.005 * sig.power);
      }
      let landed = 0;
      targets.forEach((def, i) => {
        const dv = this.views[def.uid];
        if (sig.motion === 'pillar' || sig.motion === 'meteor' || sig.motion === 'curseRain'){
          const p = this.sigProjectile(dv.c.x, dv.c.y - 200, sig, 1.3); p.setAngle(90);
          this.tweens.add({ targets: p, y: dv.c.y - 4, duration: 320, delay: i * 110,
            ease: 'Quad.easeIn', onComplete: () => { p.destroy(); this.sigImpact(def, sig, true);
              if (++landed === targets.length) onHit(); } });
        } else {
          this.sigFly(hero, def, sig, i * 110, () => { this.sigImpact(def, sig, true);
            if (++landed === targets.length) onHit(); });
        }
      });
      if (!targets.length) onHit();
    });
  }
  // support/heal/buff/debuff: aura signature di penerima
  sigSupport(hero, sk, targets, done){
    const sig = this.skillSignature(hero, sk);
    this.skillBanner(hero, sk, sig);
    this.sigCast(hero, sig, () => {
      for (const t of targets){
        const v = this.views[t.uid]; if (!v) continue;
        const size = (v.dispH || 100) * 2.1 * (sig.ult ? sig.power : 1);
        this.playFx(sig.motif, v.c.x, v.c.y - 8, size, { depth: 58, ms: sig.ult ? 1050 : 820 });
        if (sig.ult){
          // v6.6 ultimate support/debuff sama megahnya: motif kedua,
          // sapuan tanah, partikel naik lebih banyak, spark susulan
          this.playFx(sig.motif2, v.c.x, v.c.y - 30, size * 0.9,
            { depth: 57, ms: 950, alpha: 0.85, spin: -14 });
          this.time.delayedCall(180, () => { if (this.scene.isActive())
            this.playFx('holy', v.c.x, v.c.y - 14, size * 0.65, { depth: 60, fps: 15, alpha: 0.85 }); });
          const sweep = this.add.graphics().setDepth(53);
          sweep.fillStyle(sig.hue, 0.28);
          sweep.fillEllipse(v.c.x, v.c.y + (v.dispH || 100) * 0.52, size * 0.5, size * 0.12);
          this.tweens.add({ targets: sweep, scaleX: 2.4, scaleY: 1.7, alpha: 0, duration: 640,
            ease: 'Quad.easeOut', onComplete: () => sweep.destroy() });
          this.burstParticles(v.c.x, v.c.y - 10, sig.hue, 18, { spread: size * 0.4 });
        }
        if (sig.motif === 'healpillar' || sig.motif === 'wings')
          this.playFx('heal', v.c.x, v.c.y, size * 0.8, { depth: 59 });
        if (sig.motif === 'shield')
          this.playFx('shield', v.c.x, v.c.y - 6, size * 0.85, { depth: 59 });
        if (sig.motif === 'darkorb')
          this.playFx('smoke', v.c.x, v.c.y + 16, size * 0.9, { depth: 57 });
        this.riseParticles(t, sig.hue, sig.ult ? 22 : 10);
      }
      this.time.delayedCall(sig.ult ? 920 : 520, done);
    });
  }
  classAnimKind(att){
    const cls = (att.hero && att.hero.class) || '';
    if (['Mage','Debuffer','Support'].includes(cls)) return 'cast';
    if (['Healer','Cleric'].includes(cls)) return 'healcast';
    if (cls === 'Rogue') return 'shoot';
    return 'melee';
  }
  arrowFx(att, def, onHit){
    const av=this.views[att.uid], dv=this.views[def.uid];
    if(!av||!dv){ onHit(); return; }
    this.setPose(att,'atk',700);
    const sx=av.c.x+18, sy=av.c.y-24;
    const ang=Math.atan2(dv.c.y-sy, dv.c.x-sx);
    const shaft=this.add.rectangle(sx,sy,34,3,0xd8b98a).setDepth(56).setAngle(ang*180/Math.PI);
    const tip=this.add.triangle(sx+Math.cos(ang)*20,sy+Math.sin(ang)*20,0,-5,0,5,12,0,0xf5e6c8).setDepth(56).setAngle(ang*180/Math.PI);
    // busur ditarik halus: mundur sedikit lalu lepas
    this.tweens.add({targets:av.c,x:av.c.x-6,duration:120,ease:'Sine.easeOut',yoyo:true});
    this.tweens.add({targets:[shaft,tip],x:'+='+(dv.c.x-sx),y:'+='+(dv.c.y-sy),duration:300,delay:130,ease:'Quad.easeIn',
      onComplete:()=>{ shaft.destroy(); tip.destroy(); this.burstParticles(dv.c.x,dv.c.y,0xf0c75e,7,{spread:34}); onHit(); }});
  }
  // v4.8 realisasi jurus: bentuk FX sesuai elemen di target
  skillFxShape(def, el){
    const dv=this.views[def.uid]; if(!dv) return;
    const col=elemColorInt(el||def.el), x=dv.c.x, y=dv.c.y;
    const g=this.add.graphics().setDepth(57);
    if(el==='fire'){ for(let i=-1;i<2;i++){ g.fillStyle(i===0?0xffd54f:0xff7043,0.9); g.fillTriangle(x+i*24-11,y+34,x+i*24+11,y+34,x+i*24,y-44+Math.abs(i)*14); } }
    else if(el==='wind'){ g.lineStyle(4,col,0.95); for(let i=0;i<3;i++) g.beginPath(), g.arc(x,y,18+i*9,i*2.1,i*2.1+3.6,false), g.strokePath(); }
    else if(el==='light'){ g.fillStyle(0xfff3b0,0.55); g.fillTriangle(x-16,y+34,x+16,y+34,x,y-64); }
    else if(el==='shadow'||el==='void'){ g.lineStyle(6,0x7e57c2,0.95); g.lineBetween(x-30,y-34,x+30,y+34); g.lineBetween(x+30,y-34,x-30,y+34); }
    else if(el==='earth'){ g.fillStyle(0x7d8fc4,0.95); for(let i=-1;i<2;i++) g.fillTriangle(x+i*22-10,y+36,x+i*22+10,y+36,x+i*22,y-6-Math.abs(i)*8); }
    else if(el==='water'){ g.lineStyle(4,0x4fc3f7,0.95); for(let i=0;i<3;i++){ g.beginPath(); g.arc(x,y+16-i*14,26-i*5,Math.PI,0,false); g.strokePath(); } }
    else { g.lineStyle(4,col,0.95); g.lineBetween(x-30,y+30,x,y-38); g.lineBetween(x,y-38,x+30,y+30); g.lineBetween(x-38,y+34,x+38,y+34); }
    this.tweens.add({targets:g,scaleX:1.45,scaleY:1.45,alpha:0,duration:520,ease:'Quad.easeOut',onComplete:()=>g.destroy()});
    this.burstParticles(x,y,col,14,{spread:52});
  }
  castStayFx(att, def, el, onHit){
    // mage/healer tetap di tempat: pose cast + aura naik + orb melayang
    this.setPose(att,'cast',800);
    const v=this.views[att.uid];
    if(v) this.tweens.add({targets:v.c,y:v.c.y-7,duration:240,ease:'Sine.easeOut',yoyo:true});
    this.riseParticles(att, elemColorInt(el||att.el), 8);
    this.time.delayedCall(240, () => this.orbFx(att, def, el||att.el, () => { this.skillFxShape(def, el||att.el); onHit(); }));
  }
  doAttack(att, def){
    if (this.over) return;
    this._spiritBoost = false; if (att.side === 'hero') this.spirit = Math.min(100, (this.spirit || 0) + 8);
    this.cmdBar.removeAll(true);
    this._weakHit = false; this._crack = false;
    const v = this.views[att.uid];
    const basicSk = { id: 'basic', element: att.el, type: 'dmg' };
    const strike = (done) => this.sigStrike(att, basicSk, def, done);
    strike(() => {
      const dmg = this.dealDamage(att, def, 1, att.el, 0, false);
      // wolf-fang: serangan dasar memulihkan MP sesuai level relik (+2..+5)
      if (att.side === 'hero' && att.relic === 'wolf-fang') att.mp = Math.min(att.maxMp, att.mp + relicEffectValueAt('wolf-fang', att.relicLvl || 0));
      this.render();
      this.time.delayedCall(420, () => { if (!this.checkEnd()) this.afterHeroAction(att); });
    });
  }
  // v4.0 pose sprite: ganti tekstur figur utama sesaat, tinggi tampil tetap
  setPose(u, pose, ms){
    const v = this.views[u.uid];
    if (!v || u.side !== 'hero') return;
    const prof = poseProfile(u);
    v.poseProfile = prof;
    if (v.breath){ v.breath.stop(); v.breath = null; }
    if (u.isMain){
      const key = pose + '-' + u.id;
      if (this.textures.exists(key)){
        const dispH = v.img.height * v.baseScale;
        v.img.setTexture(key);
        const maxW = LAND(this) ? 250 : 165;
        v.img.setScale(Math.min(dispH / v.img.height, maxW / v.img.width));
      }
    }
    const dur = ms || 650;
    if (v.rigbyFig){ try { v.rigbyFig.play(pose, false, 0.05);
      v.rigbyFig.queue('idle', true, 0.15); } catch (e) {} return; }
    const bs = v.baseScale;
    const conf = pose === 'atk'
      ? { angle: prof.atkAngle, scaleX: bs * prof.atkStretch, scaleY: bs * 0.96 }
      : pose === 'cast'
      ? { angle: prof.castAngle, scaleX: bs * 0.98, scaleY: bs * 1.05 }
      : { angle: prof.hitAngle, scaleX: bs * 1.05, scaleY: bs * 0.94 };
    const anti = pose === 'atk' ? { angle: -conf.angle * 0.45, scaleX: bs * 0.96, scaleY: bs * 1.03 }
      : pose === 'cast' ? { angle: conf.angle * 0.4, scaleX: bs * 1.02, scaleY: bs * 0.97 }
      : { angle: conf.angle * 0.3, scaleX: bs * 0.98, scaleY: bs * 1.02 };
    this.tweens.chain({ targets: v.img, tweens: [
      { ...anti, duration: 130, ease: 'Sine.easeOut' },
      { ...conf, duration: 200, ease: 'Cubic.easeOut' },
      { angle: conf.angle * 0.35, scaleX: bs * 1.01, scaleY: bs * 0.995, duration: 240, ease: 'Sine.easeInOut' },
      { angle: 0, scaleX: bs, scaleY: bs, duration: 220, ease: 'Sine.easeInOut' } ] });
    v.poseUntil = Date.now() + dur;
    this.time.delayedCall(dur, () => {
      if (!this.scene.isActive() || Date.now() < v.poseUntil - 40) return;
      v.img.setTexture(v.idleKey);
      v.img.setScale(v.baseScale); v.img.setAngle(0);
      if (u.hp > 0) v.breath = this.tweens.add({ targets: v.img,
        scaleY: v.baseScale * (1 + prof.idleAmp / 220),
        duration: prof.idleMs, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    });
  }
  lunge(att, def, done){
    if (this.use3D && window.HC3D){
      HC3D.act(att.uid, this.actKind3D(att), def.uid, done, null, { color: elemColorInt(att.el) });
      return;
    }
    const v = this.views[att.uid], dv = this.views[def.uid];
    if (!v || !dv){ done(); return; }
    this.setPose(att, 'atk', 900);
    const dx = dv.c.x - v.c.x, dy = dv.c.y - v.c.y;
    const d = Math.hypot(dx, dy) || 1;
    const step = Math.min(110, d * 0.55);
    const ox = v.c.x, oy = v.c.y;
    // v4.8 melee halus: antisipasi mundur -> dash cepat -> impact -> pulang
    this.tweens.add({ targets: v.c, x: ox - dx/d*10, y: oy, duration: 110, ease: 'Sine.easeOut',
      onComplete: () => this.tweens.add({ targets: v.c, x: ox + dx/d*step, y: oy + dy/d*step*0.22,
        duration: 260, ease: 'Cubic.easeInOut', onComplete: () => {
          done();
          this.tweens.add({ targets: v.c, x: ox, y: oy, duration: 360, delay: 70, ease: 'Sine.easeInOut' });
        } }) });
  }
  /* ---- animasi skill & serangan (kosmetik murni — rumus/balance tidak diubah) ---- */
  // ledakan partikel di satu titik (dot putih di-tint warna elemen)
  burstParticles(x, y, colorInt, n, opts){
    const o = opts || {};
    const spread = o.spread || 46;
    for (let i = 0; i < n; i++){
      const p = this.add.image(x, y, 'dotw').setDepth(o.depth || 55);
      p.setTint(colorInt);
      p.setScale(Phaser.Math.FloatBetween(0.5, 1.1));
      const a = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const d = Phaser.Math.FloatBetween(spread * 0.4, spread);
      this.tweens.add({ targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.7,
        alpha: 0, scale: 0.2, duration: Phaser.Math.Between(350, 550), ease: 'Quad.easeOut',
        onComplete: () => p.destroy() });
    }
  }
  // partikel naik dari target (heal / regen / revive)
  riseParticles(u, colorInt, n){
    const v = this.views[u.uid]; if (!v) return;
    for (let i = 0; i < n; i++){
      const x = v.c.x + Phaser.Math.Between(-30, 30), y = v.c.y + Phaser.Math.Between(-6, 18);
      const p = this.add.image(x, y, 'dotw').setDepth(55);
      p.setTint(colorInt); p.setScale(Phaser.Math.FloatBetween(0.5, 1.0));
      this.tweens.add({ targets: p, y: y - Phaser.Math.Between(34, 62), x: x + Phaser.Math.Between(-10, 10),
        alpha: 0, duration: Phaser.Math.Between(500, 800), delay: i * 45, ease: 'Quad.easeOut',
        onComplete: () => p.destroy() });
    }
  }
  // cincin aura di target: buff = emas naik, debuff = ungu turun,
  // ward = biru, rage = merah
  auraFx(u, kind){
    const v = this.views[u.uid]; if (!v) return;
    const col = kind === 'debuff' ? 0x9575cd : kind === 'ward' ? 0x4fc3f5
      : kind === 'rage' ? 0xff5252 : 0xf0c75e;
    const g = this.add.graphics().setDepth(54);
    // v6.5: aura tanpa ring bulet — sapuan naik/turun di sisi figur
    g.lineStyle(4, col, 0.95);
    for (const d of [-1, 1]){
      g.beginPath(); g.moveTo(v.c.x + d * 30, v.c.y + 34);
      g.lineTo(v.c.x + d * 38, v.c.y); g.lineTo(v.c.x + d * 30, v.c.y - 34); g.strokePath();
    }
    const dy = kind === 'debuff' ? 14 : -14;
    this.tweens.add({ targets: g, scaleX: 1.5, scaleY: 1.5, y: dy, alpha: 0,
      duration: 550, ease: 'Quad.easeOut', onComplete: () => g.destroy() });
  }
  // garis tebas putih di target + getar target (serangan fisik)
  slashFx(def, sig){
    const v = this.views[def.uid]; if (!v) return;
    const size = (v.dispH || 100) * 1.9;
    this.playFx(sig && sig.motif === 'claw' ? 'claw' : 'slash', v.c.x, v.c.y - 4, size,
      { depth: 59, fps: 16, angle: sig ? (sig.spin % 50) - 25 : -20 });
    this.burstParticles(v.c.x, v.c.y, sig ? sig.hue : 0xffffff, 10, { spread: 44 });
  }
  // proyektil orb elemen: melayang dari penyerang ke target lalu meledak;
  // onHit dipanggil tepat saat orb sampai (damage number sinkron).
  orbFx(att, def, el, onHit){
    const av = this.views[att.uid], dv = this.views[def.uid];
    if (!av || !dv){ onHit(); return; }
    const col = elemColorInt(el || att.el);
    const orb = this.add.image(av.c.x, av.c.y - 10, 'dotw').setDepth(56);
    orb.setTint(col); orb.setScale(1.7);
    this.tweens.add({ targets: orb, scale: 1.1, duration: 260 });
    this.tweens.add({ targets: orb, x: dv.c.x, y: dv.c.y, duration: 340, ease: 'Sine.easeInOut',
      onComplete: () => {
        orb.destroy();
        this.burstParticles(dv.c.x, dv.c.y, col, 10, { spread: 44 });
        onHit();
      }});
  }
  /* ---- D7: watchdog anti-macet battle ----
     Battle 2-2 pernah macet total 1× dari 5 percobaan (302 dtk, 0 console
     error, tidak ter-reproduksi). Dugaan: race rantai tween onComplete atau
     hitStop yang meninggalkan tweens.timeScale = 0. Watchdog melacak
     timestamp progres terakhir (ganti giliran, damage masuk/keluar,
     victory/defeat — lihat _wdMark di titik-titik itu); bila 20 detik tanpa
     progres saat battle aktif dan BUKAN menunggu input pemain, pulihkan:
       - lunak: kembalikan timeScale ke 1 + bersihkan flag _hitStop (dugaan
         utama), lalu biarkan rantai tween jalan lagi sendiri;
       - keras (bila trip sebelumnya tidak mempan / timeScale sudah 1):
         batalkan semua tween yang menggantung, hancurkan cut-in yang
         tertinggal, kembalikan figur ke posisi arena, lalu paksa lanjut ke
         giliran berikutnya via advance().
     Pemulihan TIDAK menyentuh save dan TIDAK auto-menang/kalah — satu
     serangan yang sedang berjalan mungkin hilang, tapi hasil battle
     (HP/MP/round yang sudah terjadi) tidak diubah. Status live diekspos di
     HC.watchdog / window.__HC.watchdog = { trips, lastTripAt,
     lastProgressAt }. */
  _wdMark(){
    this._wdLast = Date.now();
    if (HC.watchdog) HC.watchdog.lastProgressAt = this._wdLast;
  }
  _wdCheck(){
    if (this.over || !this.scene.isActive()) return;
    // jangan ganggu saat menunggu input pemain (pilih aksi / target / item),
    // saat modal konfirmasi terbuka, atau saat overlay victory/defeat.
    const waitingInput = !this.auto && this.current && this.current.side === 'hero'
      && (this.targetMode || this._modalOpen || (this.cmdBar && this.cmdBar.length > 0));
    if (waitingInput || this._modalOpen){ this._wdMark(); return; }
    if (Date.now() - this._wdLast < 20000) return;
    this._wdTrips++;
    const stuckMs = Date.now() - this._wdLast;
    if (HC.watchdog){ HC.watchdog.trips = this._wdTrips; HC.watchdog.lastTripAt = Date.now(); }
    const frozen = this.tweens.timeScale !== 1 || this._hitStop;
    if (frozen){
      // lunak: kemungkinan besar hitStop macet — cukup bekukan-buka lagi.
      console.warn('[HC watchdog] battle macet ' + Math.round(stuckMs / 1000) + ' dtk tanpa progres (trip #' + this._wdTrips + ', stage ' + this.stageId + ', round ' + this.round + ', tweens.timeScale=' + this.tweens.timeScale + ') — pulih lunak: timeScale=1.');
      this.tweens.timeScale = 1;
      this._hitStop = false;
      this._wdMark();
      return;
    }
    // keras: rantai tween putus (onComplete hilang) — batalkan & lanjut.
    console.warn('[HC watchdog] battle macet ' + Math.round(stuckMs / 1000) + ' dtk tanpa progres (trip #' + this._wdTrips + ', stage ' + this.stageId + ', round ' + this.round + ') — pulih keras: killAll tween, lanjut giliran.');
    this.tweens.killAll();
    // killAll ikut mematikan tween napas & highlight — null-kan referensinya
    // supaya layoutArena/clearHighlight tidak memanggil .stop() pada tween
    // yang sudah mati, lalu bangun ulang napas idle.
    for (const u of this.units){
      const v = this.views[u.uid];
      if (v){ v.breath = null; v.hl = null; v.img.setScale(v.baseScale); }
    }
    this.highlighted = null;
    this.promptTxt.setText('');
    if (this._cutIn){ this._cutIn.destroy(); this._cutIn = null; }
    this.layoutArena();
    this._wdMark();
    if (!this.checkEnd()) this.advance();
  }
  // Hit-stop saat critical hit: bekukan semua tween ~100ms + flash putih
  // singkat di target. (README lama mengklaim "hit-stop singkat" sudah ada —
  // verifikasi 9 Des 2026: TIDAK ADA, dealDamage hanya shake kamera. Ini
  // implementasi pertamanya; guard _hitStop mencegah penumpukan.)
  hitStop(def){
    if (this._hitStop) return;
    this._hitStop = true;
    this.tweens.timeScale = 0;
    const v = def && this.views[def.uid];
    // Phaser 4: setTintFill dihapus — pakai setTint + TintModes.FILL;
    // clearTint() mengembalikan mode ke MULTIPLY.
    if (v){ v.img.setTint(0xffffff); v.img.setTintMode(Phaser.TintModes.FILL); }
    this.time.delayedCall(100, () => {
      this.tweens.timeScale = 1;
      this._hitStop = false;
      if (v) v.img.clearTint();
    });
  }
  /* ---- animasi serangan musuh per keluarga (onHit = saat animasi "kena") ---- */
  enemyAttackAnim(u, def, onHit){
    if (this.use3D && window.HC3D && def){
      HC3D.act(u.uid, this.actKind3D(u), def.uid, onHit, null, { color: elemColorInt(u.el) });
      return;
    }
    const v = this.views[u.uid], dv = def && this.views[def.uid];
    if (!v || !dv){ onHit(); return; }
    const fam = ENEMY_ANIM_FAMILY[u.id] || 'lunge';
    const ox = v.c.x, oy = v.c.y;
    if (fam === 'pounce'){
      // wolf/hound: lompatan menerkam (arc tinggi, mendarat di target)
      const dx = dv.c.x - ox, dy = dv.c.y - oy;
      const d = Math.hypot(dx, dy) || 1;
      this.tweens.add({ targets: v.c, x: ox + dx/d*46, y: oy + dy/d*46*0.35 - 26, duration: 190, ease: 'Quad.easeOut',
        onComplete: () => {
          this.tweens.add({ targets: v.c, x: ox + dx/d*64, y: oy + dy/d*64*0.35, duration: 130, ease: 'Quad.easeIn',
            onComplete: () => {
              this.burstParticles(dv.c.x, dv.c.y, 0xffffff, 5, { spread: 26 });
              onHit();
              this.tweens.add({ targets: v.c, x: ox, y: oy, duration: 200, ease: 'Quad.easeOut' });
            }});
        }});
      return;
    }
    if (fam === 'arrow'){
      // skeleton/thornarcher: proyektil panah melayang ke target
      const ang = Math.atan2(dv.c.y - oy, dv.c.x - ox) * 180 / Math.PI;
      const arr = this.add.rectangle(ox, oy, 26, 3, 0xe8e0c8).setDepth(56).setAngle(ang);
      const tip = this.add.image(ox, oy, 'dotw').setDepth(56).setTint(0xffffff).setScale(0.5);
      this.tweens.add({ targets: [arr, tip], x: dv.c.x, y: dv.c.y, duration: 260, ease: 'Quad.easeIn',
        onComplete: () => {
          arr.destroy(); tip.destroy();
          this.burstParticles(dv.c.x, dv.c.y, 0xffffff, 5, { spread: 24 });
          onHit();
        }});
      return;
    }
    if (fam === 'drain'){
      // wisp/shadowwisp/cursed: hisapan — partikel ungu mengalir hero → musuh
      for (let i = 0; i < 8; i++){
        const p = this.add.image(dv.c.x + Phaser.Math.Between(-14, 14), dv.c.y + Phaser.Math.Between(-14, 14), 'dotw').setDepth(56);
        p.setTint(0x9575cd); p.setScale(Phaser.Math.FloatBetween(0.5, 0.9));
        this.tweens.add({ targets: p, x: ox, y: oy, alpha: 0.2, duration: 340, delay: i * 40, ease: 'Quad.easeIn',
          onComplete: () => p.destroy() });
      }
      this.time.delayedCall(380, () => {
        this.burstParticles(ox, oy, 0x9575cd, 6, { spread: 26 });
        onHit();
      });
      return;
    }
    if (fam === 'blob'){
      // slime/moss: guncangan badan (wobble) + lendir hijau
      if (v.breath) v.breath.pause();
      this.tweens.add({ targets: v.img, scaleX: v.baseScale * 1.18, scaleY: v.baseScale * 0.82,
        duration: 150, yoyo: true, repeat: 1,
        onComplete: () => { v.img.setScale(v.baseScale); if (v.breath) v.breath.resume(); } });
      this.burstParticles(ox, oy + 10, 0x66bb6a, 6, { spread: 30 });
      this.time.delayedCall(300, onHit);
      return;
    }
    if (fam === 'fireRock'){
      // goblin/ember: lemparan batu api + percikan
      const rock = this.add.image(ox, oy - 10, 'dotw').setDepth(56);
      rock.setTint(0xff7043); rock.setScale(1.2);
      this.tweens.add({ targets: rock, x: dv.c.x, y: dv.c.y, duration: 260, ease: 'Quad.easeIn',
        onComplete: () => {
          rock.destroy();
          this.burstParticles(dv.c.x, dv.c.y, 0xff7043, 10, { spread: 34 });
          onHit();
        }});
      return;
    }
    if (fam === 'shadowSlash'){
      // scout: tebasan bayangan (lunge cepat + garis gelap)
      this.lunge(u, def, () => {
        const slash = this.add.rectangle(dv.c.x, dv.c.y, 80, 5, 0x4a3568).setDepth(56).setAngle(32);
        slash.setAlpha(0.95);
        this.tweens.add({ targets: slash, scaleX: 0.3, alpha: 0, duration: 200, ease: 'Quad.easeIn',
          onComplete: () => slash.destroy() });
        onHit();
      });
      return;
    }
    if (fam === 'root'){
      // warden: hantaman akar — tanah bergetar + partikel coklat dari bawah
      for (let i = 0; i < 7; i++){
        const p = this.add.image(dv.c.x + Phaser.Math.Between(-26, 26), dv.c.y + 16, 'dotw').setDepth(56);
        p.setTint(0x5b6b9e); p.setScale(Phaser.Math.FloatBetween(0.5, 1.0));
        this.tweens.add({ targets: p, y: dv.c.y - Phaser.Math.Between(20, 44), alpha: 0,
          duration: 320, delay: i * 35, ease: 'Quad.easeOut', onComplete: () => p.destroy() });
      }
      this.cameras.main.shake(90, 0.002);
      this.time.delayedCall(300, onHit);
      return;
    }
    if (fam === 'thorn'){
      // thornking: rentetan duri (4 proyektil berurutan)
      for (let i = 0; i < 4; i++){
        const th = this.add.image(ox, oy - 8, 'dotw').setDepth(56);
        th.setTint(0x66bb6a); th.setScale(0.8);
        const tx = dv.c.x + Phaser.Math.Between(-16, 16), ty = dv.c.y + Phaser.Math.Between(-14, 14);
        this.tweens.add({ targets: th, x: tx, y: ty, duration: 240, delay: i * 70, ease: 'Quad.easeIn',
          onComplete: () => { th.destroy(); this.burstParticles(tx, ty, 0x66bb6a, 3, { spread: 16 }); } });
      }
      this.time.delayedCall(420, onHit);
      return;
    }
    if (fam === 'void'){
      // hollowking: orb void + cincin ungu membesar
      this.orbFx(u, def, 'void', () => {
        const g = this.add.graphics().setDepth(54);
        g.lineStyle(5, 0xb39ddb, 0.9);
        g.lineBetween(dv.c.x - 26, dv.c.y + 26, dv.c.x, dv.c.y - 34);
        g.lineBetween(dv.c.x, dv.c.y - 34, dv.c.x + 26, dv.c.y + 26);
        this.tweens.add({ targets: g, scaleX: 2.6, scaleY: 2.6, alpha: 0, duration: 450,
          ease: 'Quad.easeOut', onComplete: () => g.destroy() });
        onHit();
      });
      return;
    }
    // default: lunge generik
    this.lunge(u, def, onHit);
  }
  // Animasi AoE musuh (warden Root Slam / thorn barrage / void wave):
  // onHit dipanggil sekali setelah semua proyektil sampai.
  enemyAoEAnim(u, targets, kind, onHit){
    if (this.use3D && window.HC3D){
      HC3D.act(u.uid, 'spin', targets && targets[0] ? targets[0].uid : null, onHit, null,
        { color: elemColorInt(u.el), targets: (targets || []).map(x => x.uid) });
      return;
    }
    const v = this.views[u.uid];
    if (!v || !targets.length){ onHit(); return; }
    if (kind === 'root'){
      for (const t of targets){
        const tv = this.views[t.uid]; if (!tv) continue;
        for (let i = 0; i < 5; i++){
          const p = this.add.image(tv.c.x + Phaser.Math.Between(-24, 24), tv.c.y + 14, 'dotw').setDepth(56);
          p.setTint(0x5b6b9e); p.setScale(Phaser.Math.FloatBetween(0.5, 0.9));
          this.tweens.add({ targets: p, y: tv.c.y - Phaser.Math.Between(18, 40), alpha: 0,
            duration: 300, delay: i * 30, ease: 'Quad.easeOut', onComplete: () => p.destroy() });
        }
      }
      this.cameras.main.shake(110, 0.003);
      this.time.delayedCall(320, onHit);
      return;
    }
    if (kind === 'void'){
      const g = this.add.graphics().setDepth(54);
      g.lineStyle(6, 0xb39ddb, 0.9);
      g.lineBetween(v.c.x - 38, v.c.y + 36, v.c.x, v.c.y - 48);
      g.lineBetween(v.c.x, v.c.y - 48, v.c.x + 38, v.c.y + 36);
      this.tweens.add({ targets: g, scaleX: 3.2, scaleY: 3.2, alpha: 0, duration: 500,
        ease: 'Quad.easeOut', onComplete: () => g.destroy() });
      for (const t of targets){
        const tv = this.views[t.uid]; if (!tv) continue;
        this.burstParticles(tv.c.x, tv.c.y, 0xb39ddb, 6, { spread: 30 });
      }
      this.time.delayedCall(460, onHit);
      return;
    }
    // thorn: 2 duri per hero, berurutan
    let k = 0;
    for (const t of targets){
      const tv = this.views[t.uid]; if (!tv) continue;
      for (let j = 0; j < 2; j++){
        const th = this.add.image(v.c.x, v.c.y - 8, 'dotw').setDepth(56);
        th.setTint(0x66bb6a); th.setScale(0.8);
        const tx = tv.c.x + Phaser.Math.Between(-14, 14), ty = tv.c.y + Phaser.Math.Between(-12, 12);
        this.tweens.add({ targets: th, x: tx, y: ty, duration: 240, delay: k * 60, ease: 'Quad.easeIn',
          onComplete: () => { th.destroy(); this.burstParticles(tx, ty, 0x66bb6a, 3, { spread: 16 }); } });
        k++;
      }
    }
    this.time.delayedCall(240 + k * 60, onHit);
  }
  executeSkill(hero, i, target){
    // v6.6 bar roh: skill +12 roh; ultimate (skill ke-2) bila roh >=50
    // memakai 50 roh untuk +10% efek (bonus kecil, jelas, terukur).
    this._spiritBoost = false;
    if (hero.side === 'hero'){
      if (i === 1 && (this.spirit || 0) >= 50){ this.spirit -= 50; this._spiritBoost = true;
        this.floatText(hero, HC.lang === 'id' ? 'Roh +10%' : 'Spirit +10%', '#c9b8ff'); }
      else this.spirit = Math.min(100, (this.spirit || 0) + 12);
    }
    if (this.over) return;
    this._wdMark(); // D7
    // Pertahanan dalam (§24.9): Skill Warisan 1×/battle — tolak pemakaian
    // ke-2 lewat jalur mana pun (UI sudah nonaktif + autoAct sudah
    // menyaring; ini jaring pengaman terakhir).
    if (hero.inherited && i === hero.inherited.idx && hero.inheritedUsed){
      this.setLog(hero.name + ': ' + T('bondInheritedUsed'));
      return;
    }
    // Estafet Fajar (v3.6 B): penanda aksi ini — direset tiap aksi hero.
    this._weakHit = false; this._crack = false;
    const sk = hero.skills[i];
    const cost = this.effMpCost(hero, sk);
    hero.mp -= cost;
    // Penyetelan balance (10 Des 2026, §24.9): Skill Warisan hanya 1×
    // per battle per hero — tandai terpakai di sini (satu-satunya titik
    // commit skill: autoAct, beginSkill 'none', dan onUnitTap semua
    // bermuara ke executeSkill).
    if (hero.inherited && i === hero.inherited.idx) hero.inheritedUsed = true;
    // Skill Enhancement: cooldown -1 di Lv3 (bila base cooldown > 0).
    const effCd = skillEffCooldown(hero.id, sk, i);
    if (effCd > 0) hero.cd[i] = effCd;
    HC.save.stats.skillsUsed++;
    this.cmdBar.removeAll(true);
    this.cutIn(hero, sk, () => {
      if (this.use3D && window.HC3D){
        // v3.8 sinkron skill: gerakan cast/attack + proyektil/FX dulu,
        // applySkill (damage/heal/buff) baru jalan saat onImpact visual.
        if (sk.type === 'revive' && target) HC3D.revive(target.uid);
        const fxT = this.skillFxTargets(hero, sk, target);
        HC3D.act(hero.uid, this.actKind3D(hero, sk.type),
          target ? target.uid : (fxT[0] || null),
          () => this.applySkill(hero, i, target), null,
          { color: elemColorInt(sk.element || hero.el), targets: fxT });
        return;
      }
      const supportTypes = ['heal','healBuff','cleanseHeal','ward','shieldSelf','shieldAll','buffAtk','buffSpd',
        'evasion','evasionSelf','debuffAll','regenParty','buffDefParty','healParty','mpParty','cleanseRegen',
        'regenOne','buffDefSelf','cleanse','debuffSpdOne','revive'];
      if (supportTypes.includes(sk.type)){
        const tgts = this.skillFxTargets(hero, sk, target)
          .map(uid => this.units.find(u => u.uid === uid)).filter(Boolean);
        this.sigSupport(hero, sk, tgts.length ? tgts : [hero], () => this.applySkill(hero, i, target));
      } else this.applySkill(hero, i, target);
    });
  }
  cutIn(hero, sk, done){
    // v6.3 entrance ultimate beda tiap hero: skill ke-2 = ULTIMATE penuh,
    // skill ke-1 = entrance pendek. Parameter deterministik dari hero:
    // arah masuk, sudut band, motif spesies/elemen, jumlah garis kecepatan,
    // pose figur, warna, durasi rarity. 200 hero tidak sama persis.
    const W = SW(this), H = SH(this);
    let _done=false; const doneOnce=()=>{if(_done)return;_done=true;done();};
    const idx = hero.skills.indexOf(sk);
    const ult = idx >= 1;
    const hdef = hero.hero || heroDef(hero.id) || {};
    const rar = hdef.rarity || 'N', sp = heroSpecies(hero.id);
    const el = sk.element || hero.el;
    let seed = 2166136261; const seedStr = hero.id + ':' + sk.id + ':' + sp + ':' + (hdef.class || '');
    for (let i = 0; i < seedStr.length; i++){ seed ^= seedStr.charCodeAt(i); seed = Math.imul(seed, 16777619); }
    const rnd = n => { seed = Math.imul(seed ^ (seed >>> 13), 16777619); return Math.abs(seed) % n; };
    const fromLeft = rnd(2) === 0, tilt = (rnd(7) - 3) * 0.012;
    const bandH = ult ? ({ UR: 212, SSR: 192, SR: 172, R: 158, N: 146 }[rar] || 146) : 104;
    const cy = H * (0.34 + rnd(12) / 100);
    const c = this.add.container(0, 0).setDepth(100);
    const dim = this.add.rectangle(0, 0, W, H, 0x05030d, ult ? ({ UR: 0.78, SSR: 0.72, SR: 0.66, R: 0.62, N: 0.58 }[rar] || 0.58) : 0.38).setOrigin(0, 0);
    // v6.5: TANPA band kotak/garis emas (Zulfan 15:46). Gelap layar +
    // figur besar + nama skill gede saja, menyatu dengan arena.
    const band = this.add.graphics();
    band.fillGradientStyle(0x05030d, 0x05030d, 0x05030d, 0x05030d, 0, 0, 0.55, 0.55);
    band.fillRect(0, cy - bandH * 0.9, W, bandH * 0.9);
    band.fillGradientStyle(0x05030d, 0x05030d, 0x05030d, 0x05030d, 0.55, 0.55, 0, 0);
    band.fillRect(0, cy, W, bandH * 0.9);
    const motif = this.add.graphics(); const lines = this.add.graphics(); // v6.5 tanpa motif/garis tempelan
    // v7.9.2 (Zulfan 16 Des 08:47): cut-in skill TANPA gambar kotak.
    // Figur battle transparan; fallback portrait elips panggang.
    // Masker geometry lama dibuang (tidak memotong di renderer ini).
    const figSrc = this.textures.exists(battleFigureKey(hero.id))
      ? battleFigureKey(hero.id) : portraitKey(hero.id);
    // v7.9.3 cut-in setengah badan seperti kiri bawah, lebih besar
    const figKey = bakeHalfBodyFig(this, figSrc, hero.id);
    const img = this.add.image(fromLeft ? W * 0.80 : W * 0.20, cy + bandH * 0.30, figKey);
    img.setScale(Math.min((bandH * (ult ? 2.05 : 1.55)) / img.height, (W * 0.42) / img.width));
    if (!fromLeft) img.setFlipX(true);
    applySkinTint(img, hero.id);
    const tx = fromLeft ? 28 : W - 28, org = fromLeft ? 0 : 1;
    // v6.6 entrance ultimate megah SEMUA hero: motif jurus skala besar
    // di belakang figur + motif kedua di sisi nama + afterimage figur +
    // partikel elemen beterbangan. Tanpa band kotak/bulet kuning.
    const ultLayers = [];
    if (ult){
      const sig = this.skillSignature(hero, sk);
      const addFxLayer = (name, x, y, size, alpha, angle) => {
        let o = null;
        if (this.textures.exists('fxm-' + name))
          o = this.add.image(x, y, 'fxm-' + name).setBlendMode(Phaser.BlendModes.ADD);
        else if (this.textures.exists('fx-' + name))
          o = this.add.sprite(x, y, 'fx-' + name, name + '-0').setBlendMode(Phaser.BlendModes.ADD);
        if (!o) return;
        o.setDisplaySize(size, size).setAlpha(alpha).setAngle(angle || 0);
        ultLayers.push(o);
        this.tweens.add({ targets: o, displayWidth: size * 1.22, displayHeight: size * 1.22,
          angle: (angle || 0) + (sig.spin < 0 ? -10 : 10), alpha: alpha * 0.55,
          duration: 1500, ease: 'Sine.easeOut' });
      };
      addFxLayer(sig.motif, img.x, cy - bandH * 0.1, bandH * 2.7, 0.52, 0);
      addFxLayer(sig.motif2, fromLeft ? W * 0.30 : W * 0.70, cy + bandH * 0.12, bandH * 1.9, 0.34, sig.spin < 0 ? -14 : 14);
      addFxLayer(sig.motif, img.x, cy + bandH * 0.55, bandH * 1.25, 0.4, 180);
      for (let k = 1; k <= 3; k++){
        const gh = this.add.image(img.x + (fromLeft ? -1 : 1) * k * 26, img.y, figKey)
          .setScale(img.scaleX, img.scaleY).setAlpha(0.20 - k * 0.05)
          .setTint(elemColorInt(el)).setFlipX(img.flipX);
        ultLayers.push(gh);
        this.tweens.add({ targets: gh, x: gh.x + (fromLeft ? -1 : 1) * 34, alpha: 0,
          duration: 900, delay: k * 90, ease: 'Quad.easeOut' });
      }
      const pN = Math.min(34, Math.round(24 * sig.power));
      for (let i = 0; i < pN; i++){
        const px = img.x + Phaser.Math.Between(-bandH, bandH);
        const py = cy + Phaser.Math.Between(-bandH * 0.7, bandH * 0.7);
        const dot = this.add.image(px, py, 'dotw').setTint(elemColorInt(el))
          .setScale(Phaser.Math.FloatBetween(0.6, 1.3)).setAlpha(0.9);
        ultLayers.push(dot);
        this.tweens.add({ targets: dot, y: py - Phaser.Math.Between(50, 130),
          x: px + Phaser.Math.Between(-36, 36), alpha: 0,
          duration: Phaser.Math.Between(900, 1700), delay: i * 36, ease: 'Quad.easeOut' });
      }
    }
    const tag = uiText(this, tx, cy - bandH / 2 + 24,
      rar + ' · ' + (ELEM_NAME[el] || el) + ' · ' + sp.replace(/-/g, ' '),
      11, COLORS.goldLight, { fontStyle: 'bold' }).setOrigin(org, 0.5);
    const nm = uiText(this, tx, cy - (ult ? 44 : 34), heroFullName(hero.id), 17, COLORS.text, { fontStyle: 'bold' }).setOrigin(org, 0.5);
    const cutLvl = skillLevel(hero.id, idx);
    // v6.4 nama skill GEDE font menggambarkan karakter, pusat entrance
    const sn = this.add.text(tx, cy + 8, sk.name, {
      fontFamily: speciesFont(sp, hdef.class || ''),
      fontSize: (ult ? 62 : 40) + 'px', color: elemColor(el) }).setOrigin(org, 0.5);
    sn.setStroke('#0a0618', 9);
    const maxSnW = W * 0.60;
    if (sn.width > maxSnW) sn.setScale(maxSnW / sn.width);
    const desc = uiText(this, tx, cy + bandH / 2 - 24,
      (HC.lang === 'id' ? (sk.desc_id || '') : (sk.desc_en || '')) + (cutLvl > 0 ? '  ·  Lv' + cutLvl : ''), 12, COLORS.textDim,
      { wordWrap: { width: Math.min(430, W * 0.58) }, align: org ? 'right' : 'left' }).setOrigin(org, 0.5);
    [tag, nm, sn, desc].forEach(t => t.setShadow(0, 2, '#000', 4, true, true));
    c.add([dim, band, ...ultLayers, motif, lines, img, tag, nm, sn, desc]);
    c.setAlpha(0); c.x = fromLeft ? -90 : 90; c.setAngle(tilt * 57);
    this._cutIn = c;
    AudioMan.sfx(this, 'sfx-skill');
    const hold = ult ? ({ UR: 4200, SSR: 3800, SR: 2500, R: 2000, N: 1700 }[rar] || 1700) : 360;
    this.tweens.add({ targets: c, alpha: 1, x: 0, duration: 230, ease: 'Cubic.easeOut',
      onComplete: () => this.time.delayedCall(hold, () =>
        this.tweens.add({ targets: c, alpha: 0, x: fromLeft ? 70 : -70, duration: 210,
          ease: 'Cubic.easeIn', onComplete: () => { c.destroy(); this._cutIn = null; doneOnce(); } })) });
    this.tweens.add({ targets: img, y: img.y - 10, duration: 420, yoyo: true, ease: 'Sine.inOut' });
    if (ult){
      // v6.6 sinematik semua rarity: figur zoom, kilatan elemen berurutan,
      // nama membesar. UR/SSR paling lama, SR/R/N lebih pendek tapi megah.
      // Ketuk layar = skip langsung eksekusi.
      const baseSc = img.scaleX;
      const zoom = { UR: 1.20, SSR: 1.17, SR: 1.13, R: 1.10, N: 1.08 }[rar] || 1.08;
      this.tweens.add({ targets: img, scaleX: baseSc * zoom, scaleY: baseSc * zoom,
        duration: Math.min(2600, hold), ease: 'Sine.inOut', yoyo: true });
      this.tweens.add({ targets: sn, scaleX: sn.scaleX * 1.10, scaleY: sn.scaleY * 1.10,
        duration: 800, yoyo: true, ease: 'Sine.inOut' });
      const flashes = { UR: 3, SSR: 3, SR: 2, R: 2, N: 1 }[rar] || 1;
      for (let k = 0; k < flashes; k++) this.time.delayedCall(450 + k * 950, () => {
        if (!c.active) return;
        const flash = this.add.rectangle(0, 0, W, H, elemColorInt(el), 0).setOrigin(0, 0).setDepth(101);
        this.tweens.add({ targets: flash, alpha: 0.22, duration: 150, yoyo: true,
          onComplete: () => flash.destroy() });
        this.burstParticles(img.x, cy, elemColorInt(el), 20, { spread: 110, depth: 103 });
        this.cameras.main.shake(120, 0.0035);
      });
      const skip = uiText(this, W - 18, H - 22, 'TAP TO SKIP ▸▸', 12, COLORS.textDim,
        { fontStyle: 'bold' }).setOrigin(1, 0.5);
      c.add(skip);
      let skipped = false;
      const zone = this.add.zone(W / 2, H / 2, W, H).setInteractive().setDepth(102);
      zone.on('pointerdown', () => {
        if (skipped || !c.active) return; skipped = true;
        this.tweens.killTweensOf(c);
        c.destroy(); zone.destroy(); this._cutIn = null; doneOnce();
      });
      c.once('destroy', () => { if (zone.active) zone.destroy(); });
    }
  }
  applySkill(hero, i, target){
    const sk = hero.skills[i];
    // Ikatan (v3.6 C): skill warisan dipakai apa adanya — tanpa bonus
    // Bond Lv2 (+10% skill pertama) dan tanpa potency Skill Enhancement
    // (pemakai belum meningkatkan skill pasangannya).
    const isInh = !!(hero.inherited && i === hero.inherited.idx);
    const bondMult = (!isInh && bondLv(hero.id) >= 2 && hero.skills[0] && hero.skills[0].id === sk.id) ? 1.1 : 1;
    let mult = (sk.multiplier || 1) * bondMult;
    // Skill Enhancement: potency +10%/level untuk damage/heal skill
    // (dmg/aoe/drain di sini; heal/shield/buff dihitung di tiap case).
    const slvl = isInh ? 0 : skillLevel(hero.id, i);
    const pot = skillPotency(slvl);
    if (['dmg', 'aoe', 'drain'].includes(sk.type)) mult *= pot;
    // dawn-ember / cinder-heart: bonus damage skill sesuai level relik (%)
    if (hero.relic === 'dawn-ember' && ['dmg','aoe','drain'].includes(sk.type)) mult *= 1 + relicEffectValueAt('dawn-ember', hero.relicLvl || 0) / 100;
    if (hero.relic === 'cinder-heart' && ['dmg','aoe','drain'].includes(sk.type)) mult *= 1 + relicEffectValueAt('cinder-heart', hero.relicLvl || 0) / 100;
    const fx = sk.effects || {};
    const aliveH = () => this.heroes.filter(h => this.alive(h));
    const aliveE = () => this.enemies.filter(e => this.alive(e));
    let finishDelay = i >= 1 ? 950 : 450; // v6.6 ultimate: beri waktu lapisan efek selesai
    const finish = () => {
      this.render();
      // Estafet Fajar (v3.6 B): skill yang mengenai Kelemahan / me-Retak
      // musuh membuka tawaran oper giliran — bukan langsung endTurn.
      this.time.delayedCall(finishDelay, () => { if (!this.checkEnd()) this.afterHeroAction(hero); });
    };
    const hitOne = (def, m, el, critB) => {
      if (this.use3D){ // impact 3D sudah sinkron di executeSkill
        this.dealDamage(hero, def, m, el || sk.element || hero.el, critB || 0, false, { ignoreDef: fx.ignoreDef || 0 });
        return;
      }
      // v4.8 skill per class: mage/healer cast di tempat, rogue panah,
      // warrior maju melee (elemen fisik tetap tebasan saat tiba).
      const deal = () => this.dealDamage(hero, def, m, el || sk.element || hero.el, critB || 0, false, { ignoreDef: fx.ignoreDef || 0 });
      this.sigStrike(hero, sk, def, deal);
    };
    switch (sk.type){
      case 'dmg': {
        this.setLog(hero.name + ': ' + sk.name + '!');
        if (fx.debuffDef) target.fx.defDown = 2;
        if (fx.debuffAtk) target.fx.atkDown = 2;
        if (fx.debuffSpd) target.fx.spdDown = 2;
        if (fx.burn) target.fx.burn = { dmg: fx.burn, turns: 2 };
        hitOne(target, mult, sk.element, fx.crit || 0);
        break;
      }
      case 'aoe': {
        this.setLog(hero.name + ': ' + sk.name + '!');
        const es = aliveE();
        if (this.use3D && es.length){
          es.forEach(e => {
            if (fx.burn) e.fx.burn = { dmg: fx.burn, turns: 2 };
            if (fx.debuffSpd) e.fx.spdDown = 2;
            this.dealDamage(hero, e, mult, sk.element || hero.el, 0, false);
          });
          AudioMan.sfx(this, 'sfx-hit');
        } else if (es.length){
          finishDelay = 900;
          this.sigArea(hero, sk, es, () => {
            es.forEach(e => {
              if (fx.burn) e.fx.burn = { dmg: fx.burn, turns: 2 };
              if (fx.debuffSpd) e.fx.spdDown = 2;
              this.dealDamage(hero, e, mult, sk.element || hero.el, 0, false);
            });
            AudioMan.sfx(this, 'sfx-hit');
          });
        }
        break;
      }
      case 'multiRandom': {
        this.setLog(hero.name + ': ' + sk.name + '!');
        const hits = fx.hits || 2;
        finishDelay = 520 + hits * 170;
        for (let k = 0; k < hits; k++){
          this.time.delayedCall(k * 170, () => {
            const es = aliveE(); if (!es.length) return;
            const e = es[Math.floor(Math.random() * es.length)];
            if (this.use3D){
              this.dealDamage(hero, e, (fx.mult2 || 1.2) * bondMult * pot, sk.element || hero.el, 0, false);
              return;
            }
            const msig = this.skillSignature(hero, sk);
            this.sigFly(hero, e, msig, 0, () => { this.sigImpact(e, msig, false);
              this.dealDamage(hero, e, (fx.mult2 || 1.2) * bondMult * pot, sk.element || hero.el, 0, false);
            });
          });
        }
        break;
      }
      case 'drain': {
        this.setLog(hero.name + ': ' + sk.name + '!');
        const drainHit = () => {
          const dealt = this.dealDamage(hero, target, mult, sk.element || hero.el, 0, false);
          const hm = Math.round(dealt / 2);
          hero.hp = Math.min(hero.maxHp, hero.hp + hm);
          if (hm > 0){ this.floatText(hero, '+' + hm, '#7ee081'); this.riseParticles(hero, 0x7ee081, 6); }
        };
        if (this.use3D) drainHit();
        else this.sigStrike(hero, sk, target, drainHit);
        break;
      }
      case 'heal': case 'healBuff': case 'cleanseHeal': {
        const amt = Math.round(target.maxHp * mult * pot);
        target.hp = Math.min(target.maxHp, target.hp + amt);
        if (sk.type === 'healBuff'){ target.fx.atkUp = 2; target.fx.atkPct = fx.buffPct || 0.15; }
        if (sk.type === 'cleanseHeal'){ target.fx.defDown = 0; target.fx.spdDown = 0; target.fx.burn = null; target.fx.atkDown = 0; }
        HC.save.stats.healTotal += amt;
        AudioMan.sfx(this, 'sfx-heal');
        this.setLog(hero.name + ': ' + sk.name + ' → ' + target.name + ' +' + amt + ' HP');
        this.floatText(target, '+' + amt, '#7ee081');
        this.riseParticles(target, 0x7ee081, 10);
        break;
      }
      case 'ward': {
        const shAmt = Math.round((fx.shield || sk.shield || 30) * pot);
        target.shield += shAmt;
        target.fx.defUp = 2;
        AudioMan.sfx(this, 'sfx-heal');
        this.setLog(hero.name + ': ' + sk.name + ' → ' + target.name + ' ✦' + shAmt);
        this.floatText(target, '✦' + shAmt, '#7dd3fc');
        this.auraFx(target, 'ward');
        break;
      }
      case 'shieldSelf': {
        const shAmt = Math.round((fx.shield || sk.shield || 30) * pot);
        hero.shield += shAmt; hero.fx.defUp = 2;
        if (fx.counter) hero.fx.counter = 1;
        AudioMan.sfx(this, 'sfx-heal');
        this.setLog(hero.name + ': ' + sk.name + '!');
        this.floatText(hero, '✦' + shAmt, '#7dd3fc');
        this.auraFx(hero, 'ward');
        break;
      }
      case 'shieldAll': {
        const shAmt = Math.round((fx.shield || sk.shield || 25) * pot);
        aliveH().forEach(u => { u.shield += shAmt; u.fx.defUp = 2; this.floatText(u, '✦' + shAmt, '#7dd3fc'); this.auraFx(u, 'ward'); });
        AudioMan.sfx(this, 'sfx-heal');
        this.setLog(hero.name + ': ' + sk.name + '!');
        break;
      }
      case 'buffAtk': {
        const atkPct = (fx.buffPct || 0.3) * pot;
        aliveH().forEach(u => { u.fx.atkUp = sk.cooldown ? 2 : 3; u.fx.atkPct = atkPct; this.floatText(u, 'ATK↑', '#f0c75e'); this.auraFx(u, 'buff'); });
        if (fx.shieldSelf) hero.shield += fx.shieldSelf;
        if (fx.mpGain) aliveH().forEach(u => { u.mp = Math.min(u.maxMp, u.mp + fx.mpGain + slvl); });
        this.setLog(hero.name + ': ' + sk.name + '! ATK +' + Math.round(atkPct * 100) + '%');
        break;
      }
      case 'buffSpd': {
        aliveH().forEach(u => { u.fx.spdUp = 2; u.fx.spdPct = (fx.buffPct || 0.25) * pot; u.mp = Math.min(u.maxMp, u.mp + (fx.mpGain || 0) + (fx.mpGain ? slvl : 0)); this.floatText(u, 'SPD↑', '#f0c75e'); this.auraFx(u, 'buff'); });
        this.setLog(hero.name + ': ' + sk.name + '!');
        break;
      }
      case 'evasion': {
        aliveH().forEach(u => { u.fx.evasion = 2; u.fx.evasionPct = (fx.evasionPct || 0.25) * pot; this.floatText(u, 'EVADE', '#f0c75e'); this.auraFx(u, 'buff'); });
        this.setLog(hero.name + ': ' + sk.name + '!');
        break;
      }
      case 'evasionSelf': {
        hero.fx.evasion = 2; hero.fx.evasionPct = (fx.evasionPct || 0.4) * pot;
        this.setLog(hero.name + ': ' + sk.name + '!');
        this.floatText(hero, 'EVADE', '#f0c75e');
        this.auraFx(hero, 'buff');
        break;
      }
      case 'debuffAll': {
        const dTurns = skillDuration(2, slvl);
        aliveE().forEach(u => { u.fx.defDown = dTurns; u.fx.spdDown = dTurns; this.floatText(u, 'DEF↓ SPD↓', '#ff6b6b'); this.auraFx(u, 'debuff'); });
        this.setLog(hero.name + ': ' + sk.name + '!');
        break;
      }
      case 'regenParty': {
        aliveH().forEach(u => { u.fx.regen = { pct: (fx.regenPct || 0.10) * pot, turns: 2 }; if (fx.mpGain) u.mp = Math.min(u.maxMp, u.mp + fx.mpGain + slvl); this.floatText(u, 'REGEN', '#7ee081'); this.riseParticles(u, 0x7ee081, 6); });
        AudioMan.sfx(this, 'sfx-heal');
        this.setLog(hero.name + ': ' + sk.name + '!');
        break;
      }
      case 'buffDefParty': {
        const dTurns = skillDuration(2, slvl);
        aliveH().forEach(u => { u.fx.defUp = dTurns; this.floatText(u, 'DEF↑', '#f0c75e'); this.auraFx(u, 'buff'); });
        this.setLog(hero.name + ': ' + sk.name + '!');
        break;
      }
      case 'healParty': {
        let tot = 0;
        aliveH().forEach(u => { const amt = Math.round(u.maxHp * (sk.multiplier || 0.10) * pot); u.hp = Math.min(u.maxHp, u.hp + amt); tot += amt; this.floatText(u, '+' + amt, '#7ee081'); this.riseParticles(u, 0x7ee081, 8); });
        HC.save.stats.healTotal += tot;
        if (fx.buffDef) aliveH().forEach(u => { u.fx.defUp = skillDuration(2, slvl); });
        AudioMan.sfx(this, 'sfx-heal');
        this.setLog(hero.name + ': ' + sk.name + '!');
        break;
      }
      case 'mpParty': {
        aliveH().forEach(u => { u.mp = Math.min(u.maxMp, u.mp + (fx.mpGain || 5) + slvl); this.floatText(u, 'MP+', '#7dd3fc'); this.riseParticles(u, 0x4fc3f5, 6); });
        this.setLog(hero.name + ': ' + sk.name + '!');
        break;
      }
      case 'cleanseRegen': {
        target.fx.defDown = 0; target.fx.spdDown = 0; target.fx.burn = null; target.fx.atkDown = 0;
        target.fx.regen = { pct: (fx.regenPct || 0.08) * pot, turns: 2 };
        AudioMan.sfx(this, 'sfx-heal');
        this.setLog(hero.name + ': ' + sk.name + ' → ' + target.name);
        this.floatText(target, 'CLEANSE', '#7ee081');
        this.riseParticles(target, 0x7ee081, 8);
        break;
      }
      case 'regenOne': {
        target.fx.regen = { pct: (fx.regenPct || 0.08) * pot, turns: 2 };
        if (fx.mpGain) target.mp = Math.min(target.maxMp, target.mp + fx.mpGain + slvl);
        AudioMan.sfx(this, 'sfx-heal');
        this.setLog(hero.name + ': ' + sk.name + ' → ' + target.name);
        this.floatText(target, 'REGEN', '#7ee081');
        this.riseParticles(target, 0x7ee081, 8);
        break;
      }
      case 'buffDefSelf': {
        hero.fx.defUp = skillDuration(2, slvl);
        this.setLog(hero.name + ': ' + sk.name + '!');
        this.floatText(hero, 'DEF↑', '#f0c75e');
        this.auraFx(hero, 'buff');
        break;
      }
      case 'cleanse': {
        target.fx.defDown = 0; target.fx.spdDown = 0; target.fx.burn = null; target.fx.atkDown = 0;
        AudioMan.sfx(this, 'sfx-heal');
        this.setLog(hero.name + ': ' + sk.name + ' → ' + target.name);
        this.floatText(target, 'CLEANSE', '#7ee081');
        this.riseParticles(target, 0xf0c75e, 8);
        break;
      }
      case 'debuffSpdOne': {
        target.fx.spdDown = skillDuration(2, slvl);
        this.setLog(hero.name + ': ' + sk.name + ' → ' + target.name + ' SPD↓');
        this.floatText(target, 'SPD↓', '#ff6b6b');
        this.auraFx(target, 'debuff');
        break;
      }
      case 'revive': {
        if (target){ target.hp = Math.round(target.maxHp * (fx.revivePct || 0.6) * pot); target.fell = false;
          AudioMan.sfx(this, 'sfx-heal');
          this.setLog(hero.name + ': ' + sk.name + ' → ' + target.name + '!');
          this.floatText(target, 'Revive', '#7ee081');
          this.riseParticles(target, 0xf0c75e, 12); this.auraFx(target, 'buff'); }
        break;
      }
      default: {
        this.setLog(hero.name + ': ' + sk.name + '!');
        if (target) hitOne(target, mult * pot, sk.element, 0);
      }
    }
    finish();
  }
  /* ------------------------- item ------------------------- */
  showItemMenu(u){
    const W = SW(this), H = SH(this);
    const c = this.add.container(0, 0).setDepth(80);
    const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0, 0).setInteractive();
    const w = Math.min(W - 48, 420), h = Math.min(H - 90, 92 + Math.min(6, HC.tuning.shop.consumables.length) * 56);
    const px = (W - w)/2, py = (H - h)/2;
    const panel = uiPanel(this, px, py, w, h);
    const title = uiText(this, W/2, py + 22, T('item'), 19, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    c.add([dim, panel, title]);
    const items = [...HC.tuning.shop.consumables]
      .sort((a, b) => ((HC.save.inv[b.id] || 0) > 0) - ((HC.save.inv[a.id] || 0) > 0)).slice(0, 6);
    items.forEach((it, i) => {
      const iy = py + 62 + i * 56;
      const iconKey = it.icon && it.icon.indexOf('icon-') === 0 ? it.icon
        : { potion: 'icon-potion', ether: 'icon-ether', feather: 'icon-feather' }[it.id];
      const med = uiMedallion(this, px + 36, iy + 16, iconKey, '✦', 21);
      const nm = uiText(this, px + 66, iy, (HC.lang === 'id' ? it.name_id : it.name_en) + ' ×' + (HC.save.inv[it.id] || 0),
        15, COLORS.text, { fontStyle: 'bold' });
      const ds = uiText(this, px + 66, iy + 20, HC.lang === 'id' ? it.desc_id : it.desc_en, 12, COLORS.textDim);
      c.add([med, nm, ds]);
      const b = uiButton(this, px + w - 66, iy + 12, 96, 40, T('use'), () => {
        if ((HC.save.inv[it.id] || 0) <= 0){ uiToast(this, T('noItem')); return; }
        c.destroy();
        this.cmdBar.removeAll(true);
        const needDead = it.id === 'feather';
        this.promptTxt.setText(T('chooseAlly'));
        this.targetMode = { hero: u, kind: 'item', itemId: it.id };
        this.highlightTargets(needDead ? this.heroes.filter(h => !this.alive(h)) : this.heroes.filter(h => this.alive(h)));
        this.showTargetCancel(u);
      }, { fontSize: 13, disabled: (HC.save.inv[it.id] || 0) <= 0 });
      c.add(b);
    });
    const closeB = uiButton(this, W/2, py + h - 28, 140, 40, T('close'), () => { c.destroy(); this.showCommands(u); }, { fontSize: 14 });
    c.add(closeB);
    dim.on('pointerdown', () => { c.destroy(); this.showCommands(u); });
  }
  useItem(hero, itemId, target){
    if ((HC.save.inv[itemId] || 0) <= 0) return;
    HC.save.inv[itemId]--;
    HC.save.stats.itemsUsed++;
    AudioMan.sfx(this, 'sfx-heal');
    if (itemId === 'potion'){
      target.hp = Math.min(target.maxHp, target.hp + 50);
      HC.save.stats.healTotal += 50;
      this.setLog(hero.name + ': Potion → ' + target.name + ' +50 HP');
      this.floatText(target, '+50', '#7ee081');
      this.riseParticles(target, 0x7ee081, 8);
    } else if (itemId === 'potion2'){
      target.hp = Math.min(target.maxHp, target.hp + 140);
      HC.save.stats.healTotal += 140;
      this.setLog(hero.name + ': ' + itemNameV49(itemDefV49(itemId)) + ' → ' + target.name + ' +140 HP');
      this.floatText(target, '+140', '#7ee081');
      this.riseParticles(target, 0x7ee081, 10);
    } else if (itemId === 'elixir'){
      target.hp = target.maxHp; target.mp = target.maxMp;
      this.setLog(hero.name + ': ' + itemNameV49(itemDefV49(itemId)) + ' → ' + target.name + ' HP/MP penuh');
      this.floatText(target, 'FULL', '#f0c75e');
      this.riseParticles(target, 0xf0c75e, 14); this.auraFx(target, 'buff');
    } else if (itemId === 'tonic-atk' || itemId === 'tonic-def' || itemId === 'smoke'){
      const key = itemId === 'tonic-atk' ? ['atkUp','atkPct',0.25,'ATK↑']
        : itemId === 'tonic-def' ? ['defUp','defPct',0.25,'DEF↑'] : ['spdUp','spdPct',0.30,'SPD↑'];
      this.heroes.filter(h2 => this.alive(h2)).forEach(u => {
        u.fx[key[0]] = 3; u.fx[key[1]] = key[2];
        this.floatText(u, key[3], '#f0c75e'); this.auraFx(u, 'buff');
      });
      this.setLog(hero.name + ': ' + itemNameV49(itemDefV49(itemId)) + ' → party ' + key[3]);
    } else if (itemId === 'ether'){
      target.mp = Math.min(target.maxMp, target.mp + 15);
      this.setLog(hero.name + ': Ether → ' + target.name + ' +15 MP');
      this.floatText(target, '+15 MP', '#7dd3fc');
      this.riseParticles(target, 0x4fc3f5, 8);
    } else {
      target.hp = Math.round(target.maxHp * 0.5); target.fell = false;
      this.setLog(hero.name + ': Phoenix Feather → ' + target.name + ' ✨');
      this.floatText(target, '✨', '#7ee081');
      this.riseParticles(target, 0xf0c75e, 12); this.auraFx(target, 'buff');
    }
    persist();
    this.render();
    this.time.delayedCall(450, () => { if (!this.checkEnd()) this.endTurn(hero); });
  }
  /* ------------------------- damage ------------------------- */
  /* Rumus dasar TIDAK berubah (lihat CONTENT-NOTES §7.2):
     dmg = max(1, round(atkEff × mult × elem × rand(0,9–1,1) × (crit?1,5:1) − defEff×0,5)).
     Yang ditambahkan v3.6 B (hanya hero → musuh): Perisai/Retak (chip 1 per
     serangan Kelemahan; Perisai 0 → Retak: skip giliran + kritikal 1,5x),
     Resonansi Elemen (aura 2 giliran + reaksi), Estafet Fajar (+25% pada
     serangan pertama setelah oper). ANTI-STACK (keras): serangan ke musuh
     Retak TIDAK memicu reaksi, dan hit pemicu reaksi TIDAK mendapat
     kritikal Retak — pengali reaksi menggantikan kritikal. */
  dealDamage(att, def, mult, el, critBonus, ignoreGuard, opts){
    this._wdMark(); // D7: damage masuk/keluar = progres
    opts = opts || {};
    if (def.fx.evasion > 0 && Math.random() < (def.fx.evasionPct || 0.25)){
      if (this.use3D && window.HC3D) HC3D.act(def.uid, 'dodge', null, null, null);
      this.setLog(def.name + ': ' + T('miss'));
      this.floatText(def, T('miss'), '#c3cdea');
      this.render();
      return 0;
    }
    // Estafet Fajar (v3.6 B): +25% pada serangan pertama setelah oper —
    // dikonsumsi di sini (sekali pakai, hit pertama saja).
    let estafetMult = 1;
    if (att.side === 'hero' && this._spiritBoost) mult *= 1.10; // v6.6 roh 50 -> +10% ultimate
    if (att.side === 'hero' && att.fx && att.fx.estafetDmg){
      estafetMult = 1 + att.fx.estafetDmg;
      delete att.fx.estafetDmg;
    }
    // Resonansi Elemen (v3.6 B): hit berelemen pada musuh beraura dengan
    // elemen pasangan memicu reaksi. Boss/miniboss Hard menahan sebagian
    // (pengali penguat dibatasi 1,25x — lihat reactionMultFor).
    let reaction = null, reactionMult = 1;
    const isHardBoss = !!(this.stage.hard && (def.boss || def.miniboss));
    const flags = HC.combatFlags;
    if (att.side === 'hero' && def.side === 'enemy' && el && flags.reactions && !opts.noReaction){
      if (!def.cracked && def.aura && def.aura.el !== el){
        const r = reactionFor(def.aura.el, el);
        if (r){ reaction = r; reactionMult = reactionMultFor(r, el, isHardBoss); }
      }
    }
    const atkEff = this.effAtk(att);
    let defEff = this.effDef(def);
    if (opts.ignoreDef) defEff *= 1 - opts.ignoreDef;
    const em = elemMult(el, def.el);
    let critCh = (att.side === 'hero' && att.crit != null ? att.crit : 0.10) + (critBonus || 0);
    // wisp-lantern: +crit vs Shadow sesuai level relik (+15/+20/+25/+30%)
    if (att.side === 'hero' && att.relic === 'wisp-lantern' && def.el === 'shadow') critCh += relicEffectValueAt('wisp-lantern', att.relicLvl || 0) / 100;
    // ANTI-STACK: hit pemicu reaksi TIDAK kritikal; serangan ke musuh Retak
    // SELALU kritikal 1,5x (kecuali hit pemicu reaksi — reaksi yang menang).
    let crit = false;
    if (opts.noCrit) crit = false;
    else if (reaction) crit = false;
    else if (def.side === 'enemy' && def.cracked && att.side === 'hero' && flags.breaks) crit = true;
    else crit = Math.random() < critCh;
    if (crit && att.side === 'hero'){ HC.save.stats.crits++; }
    let dmg = Math.max(1, Math.round(atkEff * mult * em * reactionMult * estafetMult * (0.9 + Math.random() * 0.2) * (crit ? 1.5 : 1) - defEff * 0.5));
    if (def.guard && !ignoreGuard) dmg = Math.max(1, Math.ceil(dmg / 2));
    // Frost Veil: semua damage yang diterima hero berkurang sesuai level relik (10/15/20/25%)
    if (def.side === 'hero' && def.relic === 'frost-veil') dmg = Math.max(1, Math.round(dmg * (1 - relicEffectValueAt('frost-veil', def.relicLvl || 0) / 100)));
    if (def.shield > 0){ const ab = Math.min(def.shield, dmg); def.shield -= ab; dmg -= ab; }
    def.hp -= dmg;
    if (dmg > 0) this.setPose(def, 'hit', 550);
    att.howl = false;
    if (def.hp <= 0){
      // Hollow Crown: bangkit 1x per battle dengan 50% HP saat tumbang
      if (def.side === 'hero' && def.relic === 'hollow-crown' && !this.hollowCrownUsed){
        this.hollowCrownUsed = true;
        def.hp = Math.round(def.maxHp * 0.5);
        this.floatText(def, 'Revive', '#7ee081');
      } else {
        def.hp = 0; if (def.side === 'hero') def.fell = true;
      }
    }
    AudioMan.sfx(this, 'sfx-hit');
    // Ikatan rank 10 (v3.6 C): sekali per battle per pasangan, saat hero
    // yang HP-nya <25% (masih hidup) punya pasangan rank 10 di party,
    // pasangannya memberi bantuan (lihat bondPassiveCheck). Tidak picu
    // saat hero tumbang (itu tugas Hollow Crown) atau saat damage 0
    // (mis. semua damage diserap perisai — def.hp tidak berubah).
    if (def.side === 'hero' && def.hp > 0 && def.hp < def.maxHp * 0.25 && dmg > 0) this.bondPassiveCheck(def);
    if (att.side === 'hero'){
      this.burst = Math.min(100, this.burst + Math.max(2, Math.round(dmg / 4)));
    } else {
      this.burst = Math.min(100, this.burst + Math.max(1, Math.round(dmg / 8)));
    }
    this.render();
    // v6.0 recoil realistis: knockback menjauhi penyerang + squash + flash,
    // kembali ke posisi rumah; mati = roboh miring + tenggelam + memudar.
    if (!this.use3D && dmg > 0){
      const dv2 = this.views[def.uid];
      if (dv2 && !dv2.acting){
        const dir2 = def.side === 'enemy' ? 1 : -1;
        const hx = dv2.homeX || dv2.c.x, hy = dv2.homeY || dv2.c.y;
        dv2.img.setTint(0xffffff); dv2.img.setTintMode(Phaser.TintModes.FILL);
        this.time.delayedCall(80, () => { if (this.current && this.current.uid === def.uid) dv2.img.setTint(0xfff2b0); else dv2.img.clearTint(); });
        this.tweens.add({ targets: dv2.c, x: hx + dir2 * (crit ? 17 : 11), y: hy - 3,
          duration: 140, ease: 'Sine.easeOut', yoyo: true, hold: 40,
          onComplete: () => dv2.c.setPosition(hx, hy) });
        this.tweens.add({ targets: dv2.img, scaleY: dv2.baseScale * 0.94, scaleX: dv2.baseScale * 1.05,
          duration: 90, ease: 'Quad.easeOut', yoyo: true });
      }
      if (def.hp <= 0 && dv2 && !dv2.deadAnim){
        dv2.deadAnim = true;
        if (dv2.breath){ dv2.breath.stop(); dv2.breath = null; }
        this.tweens.add({ targets: dv2.img, angle: def.side === 'enemy' ? 16 : -poseProfile(def).deathAngle,
          alpha: 0.38, y: '+=14', duration: 700, delay: 120, ease: 'Sine.easeInOut' });
        this.burstParticles(dv2.c.x, dv2.c.y + 18, 0x9aa7c7, 12, { spread: 44 });
      }
    }
    this.floatText(def, (crit ? T('critTxt') + ' ' : '') + '-' + dmg, crit ? '#ffb300' : '#ffffff', crit);
    if (crit){ this.cameras.main.shake(120, 0.006); this.hitStop(def); }
    if (em > 1) this.time.delayedCall(140, () => this.floatText(def, T('weak'), '#ff6b6b'));
    else if (em < 1) this.time.delayedCall(140, () => this.floatText(def, T('resisted'), '#c3cdea'));
    // --- v3.6 B: efek reaksi + aura + Perisai/Retak (hanya hero → musuh) ---
    if (att.side === 'hero' && def.side === 'enemy' && el){
      // (a) Reaksi terpicu: aura lama habis, efek reaksi jalan, lalu aura
      // baru = elemen pemicu (2 giliran) supaya reaksi bisa berantai.
      if (reaction){
        HC.save.stats.reactions = (HC.save.stats.reactions || 0) + 1;
        this.setLog(att.name + ': ' + reactionName(reaction) + '!');
        this.time.delayedCall(140, () => this.floatText(def, reactionName(reaction), '#f0c75e'));
        def.aura = null;
        if (reaction.kind === 'freeze'){
          if (isHardBoss){ def.fx.spdDown = 2; this.setLog(att.name + ': ' + reactionName(reaction) + '! ' + (HC.lang === 'id' ? '(boss menahan beku — SPD turun)' : '(boss resists the freeze — SPD down)')); }
          else def.fx.skipTurn = 'beku';
        } else if (reaction.kind === 'area'){
          const splashMult = isHardBoss ? 0.25 : (reaction.area_mult || 0.5);
          for (const o of this.enemies){
            if (o === def || !this.alive(o)) continue;
            this.dealDamage(att, o, splashMult, el, 0, false,
              { noReaction: true, noAura: true, noShield: true, noCrit: true });
          }
        } else if (reaction.kind === 'dispel'){
          for (const k of ['atkUp', 'defUp', 'spdUp', 'evasion']) delete def.fx[k];
          delete def.fx.atkPct; delete def.fx.spdPct; delete def.fx.evasionPct;
          def.fx.defDown = 2;
        } else if (reaction.kind === 'drain'){
          const hm = Math.round(dmg * (isHardBoss ? 0.125 : (reaction.heal_pct || 0.25)));
          if (hm > 0){ att.hp = Math.min(att.maxHp, att.hp + hm); this.floatText(att, '+' + hm, '#7ee081'); }
        }
        def.aura = { el, turns: 2 };
      } else if (flags.reactions && !opts.noAura){
        // (b) Tanpa reaksi: tempel/perbarui aura elemen serangan (2 giliran).
        // Musuh Retak tetap bisa ditempeli aura — yang dilarang hanya
        // MEMICU reaksi selagi Retak (anti-stack).
        if (def.aura && def.aura.el === el) def.aura.turns = 2;
        else def.aura = { el, turns: 2 };
      }
      // (c) Retak Mahkota: serangan Kelemahan mengikis 1 Perisai (bukan
      // percikan area). Perisai 0 → RETAK: skip giliran berikutnya +
      // kritikal 1,5x untuk semua serangan sampai giliran itu tiba.
      if (flags.breaks && !opts.noShield && def.hp > 0 && def.weaknesses && def.weaknesses.includes(el)){
        this._weakHit = true;
        bestiaryDiscover(def.id, el);
        def.shieldCur = Math.max(0, (def.shieldCur || 0) - 1);
        if (def.shieldCur <= 0 && !def.cracked){
          def.cracked = true;
          def.fx.skipTurn = 'retak';
          this._crack = true;
          HC.save.stats.retaks = (HC.save.stats.retaks || 0) + 1;
          this.setLog(def.name + ' ' + T('crackedTxt') + ' — ' + (HC.lang === 'id' ? 'Perisai pecah! Giliran berikutnya hilang, serangan KRITIKAL!' : 'Shield shattered! Next turn lost, attacks go CRITICAL!'));
          this.floatText(def, T('crackedTxt'), '#ffd54f');
          this.cameras.main.shake(140, 0.007);
        }
      }
    }
    if (this.use3D && window.HC3D){
      const dv = this.views[def.uid];
      if (def.hp <= 0 && !(dv && dv.dead3d)){ if (dv) dv.dead3d = true; HC3D.act(def.uid, 'death', null, null, null); }
      else if (def.hp > 0 && dmg > 0) HC3D.act(def.uid, def.guard ? 'block' : 'hit', null, null, null);
    }
    // refleksi Bramble Hound
    if (def.fx && def.fx.reflect && this.alive(att)){
      att.hp -= 5;
      this.floatText(att, '-5', '#ff6b6b');
      if (att.hp <= 0){ att.hp = 0; if (att.side === 'hero') att.fell = true; }
    }
    // counter
    if (def.fx && def.fx.counter && this.alive(def) && !opts.noCounter){
      def.fx.counter = 0;
      this.time.delayedCall(260, () => { if (!this.over && this.alive(att)) this.dealDamage(def, att, 0.5, def.el, 0, true, { noCounter: true }); });
    }
    // thorn-charm: sembuh HP saat mengalahkan musuh, sesuai level relik (8/12/16/20)
    if (def.hp <= 0 && def.side === 'enemy' && att.side === 'hero' && att.relic === 'thorn-charm'){
      const heal = relicEffectValueAt('thorn-charm', att.relicLvl || 0);
      att.hp = Math.min(att.maxHp, att.hp + heal);
      this.floatText(att, '+' + heal, '#7ee081');
    }
    this.render();
    return dmg;
  }
  /* Ikatan rank 10 (v3.6 C) — pasif pasangan, sekali per battle per
     pasangan. Dipanggil dari dealDamage saat hero yang masih hidup
     HP-nya <25%: pasangan rank 10 yang masih hidup memberi bantuan
     (perisai 30 / sembuh 15% HP maks / ATK +20% 2 giliran / evasion
     +25% 2 giliran — reuse mekanik yang sudah ada). Bila kedua hero
     pasangan sama-sama <25%, yang pertama diperiksa yang memicu. */
  bondPassiveCheck(def){
    if (this.over || !this.alive(def)) return;
    if (!this.bondPassiveUsed) this.bondPassiveUsed = new Set();
    // Penyetelan balance (10 Des 2026, §24.9): pasif rank 10 hanya
    // SEKALI per battle secara keseluruhan — bukan sekali per pasangan.
    // Sesuai "sekali per battle" di brief; sekali per pasangan membuat
    // 2–3 pasif menyala per battle dan boss Hard F-B 37% lebih cepat
    // (rank 10 vs rank 1, n=5/battle-cell). Hanya pasangan PERTAMA yang
    // memenuhi kondisi yang membantu; pasangan lain menunggu battle
    // berikutnya. bondPassiveUsed tetap mencatat pair id yang menyala
    // (untuk log/lastVictory), jadi size > 0 = sudah ada yang menyala.
    if (this.bondPassiveUsed.size > 0) return;
    const partyIds = this.heroes.map(h => h.id);
    for (const p of bondPairsInParty(partyIds)){
      if (p.a !== def.id && p.b !== def.id) continue;
      if (bondRank(p.id) < 10) continue;
      if (this.bondPassiveUsed.has(p.id)) continue;
      const partnerId = p.a === def.id ? p.b : p.a;
      const partner = this.heroes.find(h => h.id === partnerId);
      if (!partner || !this.alive(partner)) continue;
      this.bondPassiveUsed.add(p.id);
      const kind = bondPassiveKind(p.id);
      if (kind === 'perisai-fajar'){
        def.shield += 30;
        this.floatText(def, '✦30', '#7dd3fc');
      } else if (kind === 'pulih-embun'){
        const hm = Math.round(def.maxHp * 0.15);
        def.hp = Math.min(def.maxHp, def.hp + hm);
        this.floatText(def, '+' + hm, '#7ee081');
        this.riseParticles(def, 0x7ee081, 6);
      } else if (kind === 'nyala-balas'){
        def.fx.atkUp = 2; def.fx.atkPct = 0.2;
        this.floatText(def, 'ATK↑', '#f0c75e');
      } else if (kind === 'langkah-bayang'){
        def.fx.evasion = 2; def.fx.evasionPct = 0.25;
        this.floatText(def, 'EVADE', '#f0c75e');
      }
      this.setLog(T('bondPassive') + ': ' + partner.name + ' → ' + def.name + ' — ' + bondPassiveName(kind) + '!');
      if (HC.save && HC.save.stats) HC.save.stats.bondPassives = (HC.save.stats.bondPassives || 0) + 1;
      this._bondPassiveLast = { pair: p.id, kind, hero: def.id, from: partnerId, round: this.round };
      this.render();
      return;
    }
  }
  floatText(u, txt, color, big){
    const v = this.views[u.uid]; if (!v) return;
    const jx = Phaser.Math.Between(-12, 12);
    const t = this.add.text(v.c.x + jx, v.c.y - 44, txt, { fontFamily: 'Cinzel, Georgia, serif',
      fontSize: big ? '27px' : '20px', fontStyle: 'bold', color: color || '#ffffff',
      stroke: '#0b1026', strokeThickness: big ? 5 : 4 }).setOrigin(0.5, 0.5).setDepth(60);
    t.setShadow(0, 2, '#000', 4, true, true);
    t.setScale(0.6);
    this.tweens.add({ targets: t, scale: big ? 1.18 : 1.05, duration: 150, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, y: v.c.y - 96, alpha: 0, duration: 900, delay: 120,
      ease: 'Quad.easeOut', onComplete: () => t.destroy() });
  }
  fireBurst(){
    if (this.burst < 100 || this.over) return;
    this._wdMark(); // D7
    this.burst = 0;
    this.render();
    this.cameras.main.flash(300, 212, 175, 55);
    this.cameras.main.shake(200, 0.01);
    AudioMan.sfx(this, 'sfx-skill');
    const W = SW(this), H = SH(this);
    this.burstParticles(W/2, H*0.4, 0xf0c75e, 22, { spread: 120 });
    const t = uiText(this, W/2, H*0.4, '♛ ' + T('crownBurst') + '!', 34, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' }).setDepth(120);
    t.setShadow(0, 3, '#000', 8, true, true);
    const sub = uiText(this, W/2, H*0.4 + 40, T('burstCosmetic'), 13, COLORS.textDim, { origin: 0.5 }).setDepth(120);
    this.tweens.add({ targets: [t, sub], alpha: 0, duration: 900, delay: 700, onComplete: () => { t.destroy(); sub.destroy(); } });
    this.setLog('♛ ' + T('crownBurst') + '!');
  }
  /* ------------------------- AI musuh ------------------------- */
  enemyAct(u){
    if (this.over || !this.alive(u)) return;
    this._wdMark(); // D7
    u.turn++;
    const heroesAlive = () => this.heroes.filter(h => this.alive(h));
    const randHero = () => { const hs = heroesAlive(); if (!hs.length) return null;
      // formasi: barisan depan menanggung serangan — bobot target 3:1
      const pool = [];
      hs.forEach(h => { const w = h.row === 'front' ? 3 : 1; for (let k = 0; k < w; k++) pool.push(h); });
      return pool[Math.floor(Math.random() * pool.length)]; };
    const atk = (def, mult, el, critB, ignoreGuard) => {
      if (!def) return;
      // animasi serang per keluarga musuh (ENEMY_ANIM_FAMILY); damage
      // tetap dihitung di dealDamage saat animasi "kena".
      this.enemyAttackAnim(u, def, () => {
        this.dealDamage(u, def, mult || 1, el || u.el, critB || 0, !!ignoreGuard);
        this.render();
        this.time.delayedCall(420, () => { if (!this.checkEnd()) this.endTurn(u); });
      });
    };
    const done = () => this.time.delayedCall(420, () => { if (!this.checkEnd()) this.endTurn(u); });
    // Musuh baru Ch2/3/Final memakai pola AI musuh Ch1 yang sepadan
    // (pattern di chapters.json memang ditulis sejajar pola itu).
    const ENEMY_AI_ALIAS = { dunewolf: 'wolf', cinderspawn: 'ember', sandscout: 'scout',
      frostwisp: 'wisp', glacierbone: 'skeleton', frostwarden: 'warden',
      hollowwisp: 'wisp', hollowshade: 'cursed', hollowknight: 'scout',
      cinderking: 'thornking', frostqueen: 'thornking', hollowking: 'thornking' };
    switch (ENEMY_AI_ALIAS[u.id] || u.id){
      case 'wolf': {
        if (u.turn === 1){
          u.howl = true;
          this.setLog(u.name + ' ' + (HC.lang === 'id' ? 'melolong! Serangan berikutnya +20%.' : 'howls! Next attack +20%.'));
          this.floatText(u, 'HOWL', '#f0c75e');
          this.auraFx(u, 'buff');
          done(); return;
        }
        atk(randHero(), 1); return;
      }
      case 'slime': {
        if (u.turn % 3 === 0){
          const t = randHero();
          if (t){ t.fx.spdDown = 2; this.setLog(u.name + ': Sticky Goo → ' + t.name + ' SPD↓'); this.floatText(t, 'SPD↓', '#ff6b6b'); }
          done(); return;
        }
        atk(randHero(), 1); return;
      }
      case 'moss': {
        if (u.turn % 3 === 0){
          const t = randHero();
          if (t){ t.fx.spdDown = 2; t.fx.defDown = 2; this.setLog(u.name + ': Moss Wrap → ' + t.name + ' SPD↓ DEF↓'); this.floatText(t, 'SPD↓ DEF↓', '#ff6b6b'); }
          done(); return;
        }
        atk(randHero(), 1); return;
      }
      case 'skeleton': {
        if (Math.random() < 0.5){ atk(randHero(), 1, u.el, 0, true); }
        else { const t = randHero(); if (t){ t.fx.defDown = 2; this.setLog(u.name + ': Rattle → ' + t.name + ' DEF↓'); this.floatText(t, 'DEF↓', '#ff6b6b'); } done(); }
        return;
      }
      case 'goblin': { atk(randHero(), 1, u.el, 0.25); return; }
      case 'ember': {
        if (Math.random() < 0.5){
          const t = randHero();
          if (t){ this.enemyAttackAnim(u, t, () => { this.dealDamage(u, t, 1, u.el, 0.25, false); t.fx.burn = { dmg: 4, turns: 2 }; this.render(); this.time.delayedCall(420, () => { if (!this.checkEnd()) this.endTurn(u); }); }); }
          else done();
        } else atk(randHero(), 1, u.el, 0.25);
        return;
      }
      case 'wisp': case 'shadowwisp': {
        if (Math.random() < 0.5){
          const t = randHero();
          if (t){ this.enemyAttackAnim(u, t, () => { const d = this.dealDamage(u, t, 1, u.el, 0, false); u.hp = Math.min(u.maxHp, u.hp + Math.round(d / 2)); this.render(); this.time.delayedCall(420, () => { if (!this.checkEnd()) this.endTurn(u); }); }); }
          else done();
        } else {
          const t = randHero();
          if (t){ t.mp = Math.max(0, t.mp - 5); this.setLog(u.name + ': Hex → ' + t.name + ' MP -5'); this.floatText(t, 'MP -5', '#b39ddb'); }
          done();
        }
        return;
      }
      case 'cursed': {
        if (Math.random() < 0.5){
          const t = randHero();
          if (t){ this.enemyAttackAnim(u, t, () => { const d = this.dealDamage(u, t, 1, u.el, 0, false); u.hp = Math.min(u.maxHp, u.hp + Math.round(d / 2)); this.render(); this.time.delayedCall(420, () => { if (!this.checkEnd()) this.endTurn(u); }); }); }
          else done();
        } else {
          heroesAlive().forEach(h => { h.fx.atkDown = 2; this.floatText(h, 'ATK↓', '#ff6b6b'); });
          this.setLog(u.name + ': Wail — ATK party ↓');
          done();
        }
        return;
      }
      case 'thornarcher': {
        if (Math.random() < 0.5) atk(randHero(), 1, u.el, 0, true);
        else { const t = randHero(); if (t){ t.fx.spdDown = 2; this.setLog(u.name + ': Snare → ' + t.name + ' SPD↓'); this.floatText(t, 'SPD↓', '#ff6b6b'); } done(); }
        return;
      }
      case 'scout': {
        if (u.turn % 3 === 0){
          u.fx.evasion = 1; u.fx.evasionPct = 0.4;
          this.setLog(u.name + ': Vanish — EVA +40%');
          this.floatText(u, 'EVADE', '#f0c75e');
          this.auraFx(u, 'buff');
          done(); return;
        }
        atk(randHero(), 1); return;
      }
      case 'warden': {
        if (u.turn % 3 === 0){
          u.fx.defUp = 2;
          this.setLog(u.name + ': Bark Skin — DEF↑');
          this.floatText(u, 'DEF↑', '#f0c75e');
          this.auraFx(u, 'buff');
          done(); return;
        }
        const hsW = heroesAlive();
        this.enemyAoEAnim(u, hsW, 'root', () => {
          hsW.forEach(h => this.dealDamage(u, h, 0.7, u.el, 0, false));
          this.setLog(u.name + ': Root Slam!');
          AudioMan.sfx(this, 'sfx-hit');
          done();
        });
        return;
      }
      case 'thornking': {
        const cycle = u.turn % 4;
        // heal boss saat Regrow: Thorn King 40, Cinder King 60,
        // Frost Queen 80, Hollow King 120 (sesuai pattern chapters.json).
        const regrow = u.id === 'cinderking' ? 60 : u.id === 'frostqueen' ? 80 : u.id === 'hollowking' ? 120 : 40;
        if (cycle === 1){
          const hs = heroesAlive();
          const kind = u.id === 'hollowking' ? 'void' : 'thorn';
          this.enemyAoEAnim(u, hs, kind, () => {
            hs.forEach(h => this.dealDamage(u, h, 1, u.el, 0, false));
            this.setLog(u.name + (u.id === 'hollowking' ? ': Void Wave!' : ': Thorn Barrage!'));
            AudioMan.sfx(this, 'sfx-hit');
            done();
          });
          return;
        }
        if (cycle === 2){
          const t = randHero();
          if (t){ t.fx.stun = 1; this.setLog(u.name + ': Root Bind → ' + t.name + '!'); this.floatText(t, 'STUN', '#ff6b6b'); }
          done(); return;
        }
        if (cycle === 3){
          if (u.hp < u.maxHp * 0.5){
            u.hp = Math.min(u.maxHp, u.hp + regrow);
            this.setLog(u.name + ': Regrow +' + regrow + ' HP');
            this.floatText(u, '+' + regrow, '#7ee081');
            this.riseParticles(u, 0x7ee081, 8);
            done(); return;
          }
          const hs3 = heroesAlive();
          const kind3 = u.id === 'hollowking' ? 'void' : 'thorn';
          this.enemyAoEAnim(u, hs3, kind3, () => {
            hs3.forEach(h => this.dealDamage(u, h, 1, u.el, 0, false));
            this.setLog(u.name + (u.id === 'hollowking' ? ': Void Wave!' : ': Thorn Barrage!'));
            done();
          });
          return;
        }
        if (u.hp < u.maxHp * 0.3 && !u.enraged){
          u.enraged = true;
          this.setLog(u.name + ' ' + (HC.lang === 'id' ? 'MURKA! ATK +50%.' : 'is ENRAGED! ATK +50%.'));
          this.floatText(u, 'ENRAGE', '#ff5252');
          this.auraFx(u, 'rage');
        }
        atk(randHero(), 1); return;
      }
      default: atk(randHero(), 1); return;
    }
  }
  /* ------------------------- akhir battle ------------------------- */
  victory(){
    if (this.use3D && window.HC3D)
      for (const h of this.heroes) if (this.alive(h)) HC3D.act(h.uid, 'cheer', null, null, null);
    if (this.over) return;
    this.over = true;
    this._wdMark(); // D7
    AudioMan.stopMusic();
    AudioMan.sfx(this, 'sfx-victory');
    const st = this.stage;
    const flawless = this.heroes.every(h => !h.fell);
    const isBoss = st.boss || st.miniboss;
    // hadiah — Hard Mode: first-clear penuh (x2, sudah di hardStageDef);
    // ulangi Hard: gold 20%, gems 0, XP penuh (lihat hardRewardFor).
    const hardRw = st.hard ? hardRewardFor(st) : null;
    // v7.2 rebalance: first-clear penuh, repeat gold 35% / gems 0 / XP 70%
    const _firstNormal = !st.hard && !st.spireFloor && !st.huntId && !st.labyrinth && !HC.save.cleared[st.id];
    const _repeatNormal = !st.hard && !st.spireFloor && !st.huntId && !st.labyrinth && !_firstNormal;
    const rwGold = hardRw ? hardRw.gold : _repeatNormal ? Math.max(5, Math.round(st.gold_reward * 0.35)) : st.gold_reward;
    const rwGems = hardRw ? hardRw.gems : _repeatNormal ? 0 : st.gems_reward;
    const rwXp = hardRw ? hardRw.xp : _repeatNormal ? Math.round(st.xp_reward * 0.7) : st.xp_reward;
    const hardFirst = !!(hardRw && hardRw.first);
    const xpEach = Math.round(rwXp / Math.max(1, this.heroes.length));
    const levelUps = [];
    // Ikatan rank 3 (v3.6 C): hero yang pasangannya rank ≥3 dan ikut di
    // party battle ini mendapat +5% XP kemenangan (per hero).
    const partyIds = this.heroes.map(h => h.id);
    const bondXpHeroes = [];
    for (const h of this.heroes){
      let xpH = xpEach;
      if (bondExpPairFor(h.id, partyIds)){ xpH = Math.round(xpEach * 1.05); bondXpHeroes.push(h.name); }
      const ups = grantXp(h.id, xpH);
      if (ups.length) levelUps.push(h.name + ' → Lv' + HC.save.owned[h.id].lvl);
      HC.save.owned[h.id].battles = (HC.save.owned[h.id].battles || 0) + 1;
    }
    HC.save.gold += rwGold;
    HC.save.gems += rwGems;
    HC.save.stats.goldEarned += rwGold;
    HC.save.stats.wins++;
    if (flawless) HC.save.stats.flawlessWins++;
    if (isBoss) HC.save.stats.bossWins++;
    if (this.heroes.length >= 4) HC.save.stats.fullPartyWins++;
    if (this.autoUsed) HC.save.stats.autoWins++;
    HC.save.stats.maxGoldHeld = Math.max(HC.save.stats.maxGoldHeld, HC.save.gold);
    HC.save.stats.maxGemsHeld = Math.max(HC.save.stats.maxGemsHeld, HC.save.gems);
    const firstClear = !HC.save.cleared[st.id];
    if (st.huntId){
      // Hunt: TIDAK masuk cleared (bukan stage chapter) dan TIDAK ada relik.
      // Kemenangan hari ini +1 (cap 3/hari dihitung dari kemenangan, bukan
      // percobaan); kemenangan pertama per Hunt dicatat sekali selamanya
      // (gems pertama 10 sudah dibekukan di huntStageDef saat masuk).
      const hid = st.huntId;
      huntResetIfNeeded();
      HC.save.hunt.clears[hid] = (HC.save.hunt.clears[hid] || 0) + 1;
      if (st.huntFirst && !HC.save.hunt.firstClears[hid]) HC.save.hunt.firstClears[hid] = true;
      HC.save.stats.huntWins = (HC.save.stats.huntWins || 0) + 1;
      if (st.huntFirst) HC.save.stats.huntFirstClears = (HC.save.stats.huntFirstClears || 0) + 1;
    } else if (st.spireFloor){
      // Spire: TIDAK masuk cleared (bukan stage chapter) dan TIDAK ada relik.
      // Hadiah pertama hanya bila lantai ini belum pernah diklaim (gold/gems
      // sudah dibekukan di spireStageDef saat masuk); lantai tertinggi naik.
      const f = st.spireFloor;
      if (st.spireFirst && !HC.save.spire.claimed[f]) HC.save.spire.claimed[f] = true;
      if (f > HC.save.spire.highest) HC.save.spire.highest = f;
    } else if (st.hard){
      // Hard Mode: progres Hard terpisah — cleared Normal TIDAK disentuh
      // (sudah true sejak syarat buka Hard), clearedCount TIDAK naik,
      // shard TIDAK diberikan ulang. Hadiah first-clear hanya sekali.
      HC.save.clearedHard[st.id] = true;
      if (hardFirst) HC.save.stats.hardFirstClears = (HC.save.stats.hardFirstClears || 0) + 1;
      HC.save.stats.hardWins = (HC.save.stats.hardWins || 0) + 1;
    } else if (st.labyrinth){
      // Labyrinth: TIDAK masuk cleared (bukan stage chapter) dan TIDAK ada
      // relik (relicSourceForStage('L..'/'LB') = null). Progres run (HP +
      // hadiah + langkah / run selesai) dicatat di blok Labyrinth di bawah,
      // setelah materialGot dihitung.
    } else {
      HC.save.cleared[st.id] = true;
      if (firstClear) HC.save.clearedCount++;
      if (st.id === '1-B') HC.save.shard = true;
      if (st.hero_fragment_reward){
        const fr = st.hero_fragment_reward;
        HC.save.heroFragments[fr.hero] = (HC.save.heroFragments[fr.hero] || 0) + fr.qty;
        if (HC.save.owned[fr.hero]) HC.save.owned[fr.hero].bond =
          (HC.save.owned[fr.hero].bond || 0) + (st.bond_reward || 0);
      }
    }
    // relik (Ch1 dari tuning + Ch2/3/Final dari chapters.json; Spire tidak
    // memberi relik — relicSourceForStage('S..') = null)
    let relicGot = null;
    const relicId = relicSourceForStage(st.id);
    if (relicId && !HC.save.relics.includes(relicId)){ HC.save.relics.push(relicId); relicGot = relicId; }
    // gear drop
    let gearGot = null;
    // Ikatan rank 7 (v3.6 C): menang bersama pasangan rank ≥7 → peluang
    // gear drop +10% (0,6 → 0,7; boss tetap 1,0).
    const bondDrop = bondDropActive(partyIds);
    const dropChance = Math.min(1, (st.boss ? 0.5 : st.miniboss ? 0.35 : 0.25) + (bondDrop ? 0.05 : 0));
    if (Math.random() < dropChance){
      const tierMap = { early: ['N'], mid: ['R'], midboss: ['SR'], late: ['SR'], boss: ['SSR'] };
      const rarities = tierMap[st.drop_tier] || ['N'];
      const pool = HC.tuning.equipment.items.filter(g => rarities.includes(g.rarity));
      if (pool.length){
        const g = pool[Math.floor(Math.random() * pool.length)];
        HC.save.gearInv.push({ uid: HC.save.gearUidSeq++, id: g.id, lvl: 0 });
        gearGot = g;
      }
    }
    // Crafting (9 Des 2026): material menang stage — TAMBAHAN di atas gear
    // drop di atas (drop gear TIDAK berubah). Deterministik per tier.
    // Hard ulangi: material jumlah Normal (bukan x2) — salinan tanpa flag hard.
    // Labyrinth: material kustom per node/boss (st.labMaterial) — bukan
    // tabel tier crafting (lihat labStageDef/labBossDef).
    const materialGot = st.labMaterial ? st.labMaterial
      : (st.hard && !hardFirst)
      ? craftDropForStage(Object.assign({}, st, { hard: false }))
      : craftDropForStage(st);
    // Ikatan rank 7 (v3.6 C): +1 material chapter stage itu (bukan
    // dawn-ore; Labyrinth memakai material kustom — tidak ditambah).
    let bondExtraMaterial = null;
    if (bondDrop && !st.labMaterial){
      const chapEntry = materialGot.find(m => m.id !== 'dawn-ore');
      if (chapEntry){ chapEntry.qty += 1; bondExtraMaterial = { id: chapEntry.id, qty: 1 }; }
    }
    for (const m of materialGot)
      HC.save.materials[m.id] = materialCount(m.id) + m.qty;
    const itemGot = rollItemDropV49(st, _firstNormal);
    // Labyrinth: catat HP party (hero tumbang bangkit 30% HP maks setelah
    // menang) + hadiah run ini + maju ke langkah berikut; boss akhir =
    // run selesai (riwayat + counter boss). TIDAK masuk cleared (bukan
    // stage chapter) dan TIDAK ada relik.
    if (st.labyrinth){
      const run = labRun();
      if (run){
        run.hp = {};
        // Heal pasca-battle (10 Des 2026): menang battle node = party
        // pulih +25% HP maks (labVictoryHealPct) — penopang lawan atrisi
        // HP antar battle. Hero tumbang bangkit 30% dulu lalu ikut heal
        // ini (jadi 55%). Boss tidak di-heal (run berakhir).
        const vHeal = st.labyrinthBoss ? 0 : labVictoryHealPct();
        for (const h of this.heroes){
          let hp = h.fell ? Math.round(h.maxHp * 0.3) : h.hp;
          if (vHeal) hp = Math.min(h.maxHp, Math.round(hp + h.maxHp * vHeal));
          run.hp[h.id] = hp;
        }
        run.collected.gold += rwGold;
        run.collected.gems += rwGems;
        for (const m of materialGot) run.collected.materials[m.id] = (run.collected.materials[m.id] || 0) + m.qty;
        if (st.labyrinthBoss){
          HC.save.stats.labyrinthBossWins = (HC.save.stats.labyrinthBossWins || 0) + 1;
          labEndRun('win');
        } else {
          labResolveNode(st.labStep, 'battle');
        }
      }
    }
    // Ikatan (v3.6 C): poin battle bersama (menang +10) + antrean naik
    // rank (dirayakan di Hub). Ringkasan disimpan untuk __HC + overlay.
    const bondAward = bondAwardBattle(partyIds, true);
    HC.lastBondVictory = { won: true, stage: st.id, points: bondAward.points,
      pairs: bondPairsInParty(partyIds).map(p => ({ id: p.id, points: bondPointsFor(p.id), rank: bondRank(p.id) })),
      xpHeroes: bondXpHeroes, dropBonus: bondDrop, extraMaterial: bondExtraMaterial,
      rankUps: bondAward.rankUps,
      passivesUsed: [...(this.bondPassiveUsed || [])] };
    persist();
    const endInfo = { xpEach, levelUps, relicGot, gearGot, materialGot, itemGot, flawless,
      spireFloor: st.spireFloor || 0, spireFirst: !!st.spireFirst,
      huntId: st.huntId || null, huntFirst: !!st.huntFirst,
      hardFirst, rwGold, rwGems,
      bondXpHeroes, bondDrop, bondRankUps: bondAward.rankUps,
      // Polish (cacat e): shard hanya di first-clear Normal — dulu baris
      // "♛ Dawn Shard I didapat!" muncul di SETIAP kemenangan 1-B
      // (Normal repeat + Hard repeat). firstClear dihitung SEBELUM
      // cleared[st.id] di-set di atas; Hard selalu false karena Normal
      // sudah clear (syarat buka Hard).
      shardNew: firstClear && !!shardForStage(st.id),
      labStep: st.labStep != null ? st.labStep : 0, labFloor: st.labFloor || 0,
      labyrinthBoss: !!st.labyrinthBoss };
    if (st.post_dialogue && st.post_dialogue.length && firstClear && !st.hard){
      showDialogLines(this, { title: '♛ ' + (st.story_title || st.id),
        bg: stageBgKey(st) || 'bg/lobby', lines: st.post_dialogue, skip: true,
        onDone: () => this.showEndOverlay(true, endInfo) });
    } else this.showEndOverlay(true, endInfo);
  }
  defeat(){
    if (this.over) return;
    this.over = true;
    this._wdMark(); // D7
    AudioMan.stopMusic();
    AudioMan.sfx(this, 'sfx-defeat');
    // Labyrinth: kalah di battle mana pun = run BERAKHIR; hadiah yang sudah
    // didapat TETAP dibawa pulang (sudah masuk save saat node dimenangkan).
    if (this.stage.labyrinth) labEndRun('lose');
    // Ikatan (v3.6 C): kalah bersama tetap memberi poin (+4) — progres
    // tidak berhenti hanya karena kalah.
    const bondAwardLose = bondAwardBattle(this.heroes.map(h => h.id), false);
    HC.lastBondVictory = { won: false, stage: this.stageId, points: bondAwardLose.points,
      pairs: bondPairsInParty(this.heroes.map(h => h.id)).map(p => ({ id: p.id, points: bondPointsFor(p.id), rank: bondRank(p.id) })),
      xpHeroes: [], dropBonus: false, extraMaterial: null, rankUps: bondAwardLose.rankUps,
      passivesUsed: [...(this.bondPassiveUsed || [])] };
    persist();
    this.showEndOverlay(false, {});
  }
  showEndOverlay(win, info){
    const W = SW(this), H = SH(this);
    const c = this.add.container(0, 0).setDepth(200);
    const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.72).setOrigin(0, 0);
    const w = Math.min(W - 40, 440);
    const lines = [];
    if (win){
      lines.push('+' + info.xpEach + ' XP / hero');
      lines.push('+' + (info.rwGold != null ? info.rwGold : this.stage.gold_reward) + ' ' + T('gold') + '   +' + (info.rwGems != null ? info.rwGems : this.stage.gems_reward) + ' ◆');
      if (info.levelUps.length) lines.push('★ ' + info.levelUps.join(', '));
      if (info.relicGot) lines.push('✦ ' + T('relicFound') + ' ' + relicName(relicDef(info.relicGot)));
      if (info.gearGot) lines.push('⬡ ' + T('gearDrop') + ' ' + gearName(info.gearGot) + ' (' + info.gearGot.rarity + ')');
      for (const m of (info.materialGot || [])){
        const md = materialDef(m.id);
        if (md) lines.push(md.icon + ' +' + m.qty + ' ' + materialName(md));
      }
      if (info.itemGot){
        const idf = itemDefV49(info.itemGot.id);
        if (idf) lines.push('✦ +' + info.itemGot.qty + ' ' + itemNameV49(idf) + ' (' + idf.rarity + ')');
      }
      // Spire: tandai jelas apakah ini hadiah pertama atau ulangi.
      if (this.stage.spireFloor){
        lines.push(info.spireFirst
          ? '✦ ' + T('spireFirstClear') + ' ' + this.stage.spireFloor + '!'
          : '↻ ' + T('spireRepeatWin'));
      }
      // Hunt: tandai jelas apakah ini kemenangan pertama (dapat 10◆)
      // atau ulangi (tanpa gems).
      if (this.stage.huntId){
        lines.push(info.huntFirst
          ? '✦ ' + T('huntFirstClear')
          : '↻ ' + T('huntRepeatWin'));
      }
      // Labyrinth: tandai jelas apakah ini kemenangan boss akhir (run
      // selesai + hadiah boss) atau battle node biasa (lanjut langkah
      // + heal pasca-battle +25% HP maks).
      if (this.stage.labyrinth){
        lines.push(info.labyrinthBoss
          ? '✦ ' + T('labyrinthBossWin')
          : '🌀 ' + T('labyrinthStepDone') + ' · ' + T('labyrinthVictoryHeal'));
      }
      // Hard Mode: tandai jelas apakah ini hadiah pertama Hard atau ulangi.
      if (this.stage.hard){
        lines.push(info.hardFirst
          ? '✦ ' + T('hardFirstClear')
          : '↻ ' + T('hardRepeatWin'));
      }
      // Polish (cacat e): baris shard hanya bila info.shardNew (first-clear
      // Normal 1-B) — dulu tampil di setiap kemenangan 1-B.
      if (info.shardNew){
        const shardGot = shardForStage(this.stage.id);
        if (shardGot) lines.push('♛ ' + shardGot + ' ' + (HC.lang === 'id' ? 'didapat!' : 'obtained!'));
      }
      // Ikatan (v3.6 C): bonus XP bersama, bonus drop, dan naik rank.
      if (info.bondXpHeroes && info.bondXpHeroes.length)
        lines.push('♥ ' + T('bondExpBonus') + ': ' + info.bondXpHeroes.join(', '));
      if (info.bondDrop) lines.push('♥ ' + T('bondDropBonus'));
      if (info.bondRankUps && info.bondRankUps.length)
        lines.push('♥ ' + T('bondRankUpLine') + ': ' + info.bondRankUps.map(u => {
          const p = affinityPairById(u.pair);
          return p ? affinityPairName(p) + ' → Lv' + u.to : u.pair + ' → Lv' + u.to;
        }).join(', '));
    }
    const h = 210 + lines.length * 26;
    const px = (W - w)/2, py = (H - h)/2;
    const panel = uiPanel(this, px, py, w, h);
    const title = uiText(this, W/2, py + 34, win ? T('victory') : T('defeat'), 32,
      win ? COLORS.goldLight : '#ff6b6b', { origin: 0.5, fontStyle: 'bold' });
    c.add([dim, panel, title]);
    lines.forEach((ln, i) => {
      c.add(uiText(this, W/2, py + 84 + i * 26, ln, 15, COLORS.text, { origin: 0.5 }));
    });
    const by = py + h - 52;
    // tombol selebar panel: dua tombol berdampingan dengan margin 16px dari tepi panel
    const btnW = Math.min(170, (w - 44) / 2);
    const bx1 = px + 16 + btnW / 2, bx2 = px + w - 16 - btnW / 2;
    // Posisi overlay untuk smoke test (dibaca window.__HC lewat scene).
    this._endOverlayInfo = { win, lines: lines.length, h, py, by, bx1, bx2, btnW };
    if (win){
      if (this.stage.labyrinth){
        // Labyrinth: Lanjut = kembali ke layar Labyrinth (langkah berikut /
        // ringkasan run selesai); TIDAK ada Ulangi (node sudah selesai dan
        // run sudah maju — ulangi akan memberi hadiah dua kali).
        c.add(uiButton(this, bx1, by, btnW, 48, T('next'), () => {
          this.scene.start('Labyrinth');
        }, { fontSize: 15 }));
      } else if (this.stage.spireFloor){
        // Spire: Lanjut = lantai berikutnya (selalu terbuka setelah menang),
        // Ulangi = lantai yang sama (hadiah ulangi, tanpa hadiah pertama).
        const f = this.stage.spireFloor;
        c.add(uiButton(this, bx1, by, btnW, 48, T('next') + ' · ' + T('spireFloor') + ' ' + (f + 1), () => {
          tryEnterSpire(this, f + 1);
        }, { fontSize: 15 }));
      } else if (this.stage.huntId){
        // Hunt: tidak ada "Lanjut" (bukan stage chapter) — tombol kiri =
        // Ulangi Hunt yang sama (percobaan baru → potong energy lagi, bila
        // cap harian belum tercapai; toast bila sudah 3/3).
        c.add(uiButton(this, bx1, by, btnW, 48, T('replay'), () => {
          tryEnterHunt(this, this.stage.huntId);
        }, { fontSize: 15 }));
      } else {
        const all = allStages();
        const nextIdx = all.findIndex(s => s.id === this.stageId) + 1;
        const nextStage = all[nextIdx];
        if (nextStage){
          c.add(uiButton(this, bx1, by, btnW, 48, T('next') + ' · ' + nextStage.id, () => {
            // Masuk stage berikut = percobaan baru → potong energy-nya (bila
            // kurang, dialog refill; bukan hard lock). Tetap di mode yang
            // sama (Hard → Hard; bila Hard stage berikut terkunci, toast
            // syarat muncul dari tryEnterStage).
            tryEnterStage(this, nextStage.id, { hard: !!this.stage.hard });
          }, { fontSize: 15 }));
        }
      }
      c.add(uiButton(this, bx2, by, btnW, 48, T('hub'), () => {
        AudioMan.ensureMusic(this, 'music-hub');
        this.scene.start('Hub');
      }, { fontSize: 15 }));
      if (this.stage.spireFloor){
        c.add(uiButton(this, W/2, by - 60, 150, 40, T('replay'), () => {
          tryEnterSpire(this, this.stage.spireFloor);
        }, { fontSize: 13, fill: 0x141b36 }));
      } else if (!this.stage.huntId && !this.stage.labyrinth){
        c.add(uiButton(this, W/2, by - 60, 150, 40, T('replay'), () => {
          // Ulangi stage yang sama = percobaan baru → potong energy lagi.
          // Tetap di mode yang sama (Hard → Hard).
          tryEnterStage(this, this.stageId, { hard: !!this.stage.hard });
        }, { fontSize: 13, fill: 0x141b36 }));
      }
    } else {
      if (this.stage.labyrinth){
        // Labyrinth: kalah = run BERAKHIR (tidak ada Retry — node sudah
        // hilang); tombol kiri kembali ke layar Labyrinth (ringkasan run).
        c.add(uiButton(this, bx1, by, btnW, 48, T('labyrinth'), () => {
          this.scene.start('Labyrinth');
        }, { fontSize: 15 }));
      } else if (this.stage.spireFloor){
        c.add(uiButton(this, bx1, by, btnW, 48, T('retry'), () => {
          // Retry Spire dari layar defeat GRATIS (seperti stage).
          tryEnterSpire(this, this.stage.spireFloor, { free: true });
        }, { fontSize: 15 }));
      } else if (this.stage.huntId){
        c.add(uiButton(this, bx1, by, btnW, 48, T('retry'), () => {
          // Retry Hunt dari layar defeat GRATIS (seperti stage/Spire) —
          // percobaan ini sudah dibayar saat masuk pertama.
          tryEnterHunt(this, this.stage.huntId, { free: true });
        }, { fontSize: 15 }));
      } else {
        c.add(uiButton(this, bx1, by, btnW, 48, T('retry'), () => {
          // Retry dari layar defeat GRATIS (free:true) — percobaan ini sudah
          // dibayar saat masuk pertama; jangan potong energy dua kali.
          // Tetap di mode yang sama (Hard → Hard).
          tryEnterStage(this, this.stageId, { free: true, hard: !!this.stage.hard });
        }, { fontSize: 15 }));
      }
      c.add(uiButton(this, bx2, by, btnW, 48, T('hub'), () => {
        AudioMan.ensureMusic(this, 'music-hub');
        this.scene.start('Hub');
      }, { fontSize: 15 }));
    }
  }
}

/* ================== Dialog berurutan (Prologue & Bond) ================== */
function speakerName(who){
  if (who === 'narr') return T('narrator');
  if (who === 'hollowking') return HC.lang === 'id' ? 'Raja Hollow' : 'Hollow King';
  const h = heroDef(who);
  return h ? h.name : who;
}
/* Menampilkan lines story.json satu per satu di scene `s`.
   opts: { title, bg, lines, skip, onDone }.
   Ketuk di mana saja = baris berikutnya; SKIP = langsung selesai. */
function showDialogLines(s, opts){
  const W = SW(s), H = SH(s);
  const land = LAND(s);
  // v5.2 poster mode: background per orientasi, dim tipis saja, panel di
  // area aman poster (landscape kanan-bawah, portrait bawah) supaya wajah
  // dan pose subjek utama tidak tertutup kotak dialog.
  const poster = !!opts.poster;
  const bgKey = poster
    ? (land ? (opts.bgLand || opts.bg) : (opts.bgPortrait || opts.bg))
    : (opts.bg || 'bg/title');
  uiCover(s, bgKey || 'bg/title');
  uiDim(s, poster ? 0.16 : 0.55);
  const lines = opts.lines || [];
  // D2: judul panjang ("♡ Sumpah Sang Penjaga") di-wrap maks. 2 baris dengan
  // lebar W-150 dan berjangkar atas (y=34) — tidak lagi mencapai tombol
  // LEWATI; tombol LEWATI dipindah ke bawah baris judul (y=116) supaya
  // judul tampil utuh di 390 portrait maupun 907 landscape.
  // Poster: judul kecil di kiri atas, Skip kanan atas (area aman poster).
  if (poster){
    s.add.text(24, 22, opts.title || '', { fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '20px', fontStyle: 'bold', color: COLORS.goldLight,
      wordWrap: { width: W - 170 }, align: 'left' }).setOrigin(0, 0)
      .setShadow(2, 2, 'rgba(0,0,0,0.85)', 4);
  } else {
    s.add.text(W/2, 34, opts.title || '', { fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '22px', fontStyle: 'bold', color: COLORS.goldLight,
      wordWrap: { width: W - 150 }, align: 'center' }).setOrigin(0.5, 0);
  }
  const pw = poster ? (land ? Math.min(470, W * 0.54) : W - 32) : Math.min(W - 32, 640);
  const px = poster && land ? W - pw - 24 : (W - pw)/2;
  const ph = poster ? (land ? 152 : 178) : (land ? 168 : 216);
  const py = H - ph - (poster ? 20 : 24);
  uiPanel(s, px, py, pw, ph, null, poster ? 0.84 : undefined);
  const whoTxt = uiText(s, px + 20, py + 16, '', 16, COLORS.goldLight, { fontStyle: 'bold' });
  const bodyTxt = s.add.text(px + 20, py + 46, '', { fontFamily: 'Cinzel, Georgia, serif',
    fontSize: poster ? '15px' : '16px', color: COLORS.text, wordWrap: { width: pw - 40 }, lineSpacing: 6 });
  const progTxt = uiText(s, px + pw - 20, py + ph - 14, '', 12, COLORS.textDim, { origin: 1 });
  uiText(s, px + pw/2, py - 26, T('tapContinue'), 13, COLORS.textDim, { origin: 0.5 })
    .setShadow(1, 1, 'rgba(0,0,0,0.9)', 3);
  let idx = -1;
  let finished = false;
  const finish = () => { if (finished) return; finished = true; s.input.off('pointerdown', advance); if (opts.onDone) opts.onDone(); };
  const advance = () => {
    idx++;
    if (idx >= lines.length){ finish(); return; }
    const ln = lines[idx];
    whoTxt.setText(speakerName(ln.who));
    bodyTxt.setText(HC.lang === 'id' ? ln.id : ln.en);
    progTxt.setText((idx + 1) + ' / ' + lines.length);
  };
  if (opts.skip){
    uiButton(s, W - 62, poster ? 42 : 116, 100, 40, T('skip'), finish, { fontSize: 14 });
  }
  s.input.on('pointerdown', advance);
  advance();
  return { finish };
}

/* ============================ PrologueScene ============================= */
class PrologueScene extends Phaser.Scene {
  constructor(){ super('Prologue'); }
  create(data){
    HC.scene = this;
    ensureSave();
    const replay = !!(data && data.replay);
    this._nextStage = data && data.nextStage;
    this._nextHard = !!(data && data.hard);
    this._storyOnly = !!(data && data.storyOnly);
    const lines = (data && data.lines) ? data.lines : (data && data.intro) ? [
      { who:'narr', en:'Before the dawn was stolen, one knight stood alone before the Hollow King — Elara Thornvale, the UR thornbound core of Eldoria.', id:'Sebelum fajar dicuri, satu ksatria berdiri sendiri di hadapan Hollow King — Elara Thornvale, hero inti UR thornbound Eldoria.' },
      { who:'elara', en:'Take the crown, Hollow King. You will never take my name again.', id:'Ambil mahkotanya, Hollow King. Kau tak akan pernah mengambil namaku lagi.' },
      { who:'hollowking', en:'Brave. Broken. Come back when your party is worthy of the final stage.', id:'Berani. Patah. Kembalilah saat partymu layak untuk stage akhir.' },
      { who:'narr', en:'Elara fell that night — but she lived. Her oath became your quest: grow stronger, gather your party, and face the Hollow King again at the final stage. First, learn to fight.', id:'Elara tumbang malam itu — tapi ia hidup. Sumpahnya jadi misimu: jadi lebih kuat, kumpulkan party, hadapi Hollow King lagi di stage akhir. Pertama, belajar bertarung.' },
    ] : ((HC.storyData && HC.storyData.prologue) || []);
    if (!lines.length){ this.time.delayedCall(50, () => this.finishPrologue(replay)); return; }
    AudioMan.ensureMusic(this, 'music-title');
    showDialogLines(this, {
      title: (data && data.title) || ('♛ ' + T('prologue')),
      // v5.2 poster baru: Elara Thornvale utuh vs Hollow King, full-screen
      // tanpa kotak, area aman dialog per orientasi.
      poster: !(data && data.storyOnly),
      bgLand: 'bg/introElaraL',
      bgPortrait: 'bg/introElaraP',
      bg: (data && data.bg) || 'bg/introElaraL',
      lines,
      skip: true,
      onDone: () => this.finishPrologue(replay),
    });
  }
  finishPrologue(replay){
    ensureSave();
    if (!this._storyOnly){ HC.save.prologueSeen = true; HC.save.introSeen = true; }
    persist();
    if (this._nextStage){
      AudioMan.ensureMusic(this, 'music-battle');
      this.scene.start('Battle', { stageId: this._nextStage, hard: this._nextHard });
      return;
    }
    AudioMan.ensureMusic(this, 'music-hub');
    this.scene.start(replay ? 'Title' : 'Hub');
  }
}

/* ============================== BondScene =============================== */
class BondScene extends Phaser.Scene {
  constructor(){ super('Bond'); }
  create(data){
    HC.scene = this;
    ensureSave();
    const heroId = (data && data.heroId) || 'kael';
    const from = (data && data.from) || 'HeroDetail';
    const fromData = (data && data.fromData) || { heroId, from: 'Hub', tab: 'skill' };
    const scene = bondSceneFor(heroId);
    const hero = heroDef(heroId);
    if (!scene || !scene.lines || !scene.lines.length){ this.scene.start(from, fromData); return; }
    const title = (HC.lang === 'id' ? scene.title_id : scene.title_en) || hero.name;
    AudioMan.ensureMusic(this, 'music-hub');
    showDialogLines(this, {
      title: '♡ ' + title,
      bg: 'bg/lobby',
      lines: scene.lines,
      skip: true,
      onDone: () => this.showBondReward(heroId, scene, from, fromData),
    });
  }
  showBondReward(heroId, scene, from, fromData){
    const W = SW(this), H = SH(this);
    const claimed = !!(HC.save.bondClaimed && HC.save.bondClaimed[heroId]);
    const rw = scene.reward || {};
    let rewardTxt;
    if (!claimed){
      HC.save.bondClaimed = HC.save.bondClaimed || {};
      HC.save.bondClaimed[heroId] = true;
      if (rw.gold) HC.save.gold += rw.gold;
      if (rw.gems) HC.save.gems += rw.gems;
      persist();
      AudioMan.sfx(this, 'sfx-coin');
      const parts = [];
      if (rw.gold) parts.push('+' + rw.gold + ' ' + T('gold'));
      if (rw.gems) parts.push('+' + rw.gems + ' ◆');
      rewardTxt = T('bondReward') + ': ' + (parts.join('  ') || '—');
    } else {
      rewardTxt = T('bondReward') + ' ' + T('bondClaimedNote');
    }
    const c = this.add.container(0, 0).setDepth(900);
    const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0, 0);
    const w = Math.min(W - 48, 420), h = 200;
    const px = (W - w)/2, py = (H - h)/2;
    const panel = uiPanel(this, px, py, w, h);
    const t1 = uiText(this, W/2, py + 40, '♡ ' + heroDef(heroId).name, 22, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    const t2 = uiText(this, W/2, py + 84, rewardTxt, 15, COLORS.text, { origin: 0.5, align: 'center', wordWrap: { width: w - 40 } });
    const backB = uiButton(this, W/2, py + h - 40, 180, 44, T('back'), () => {
      this.scene.start(from, fromData);
    }, { fontSize: 15 });
    c.add([dim, panel, t1, t2, backB]);
  }
}

/* ============================== CraftScene ============================== */
/* Tempa ala Steel Workshop (E7 audit #17, 9 Des 2026). Pola layar mengikuti
   ShopScene/QuestsScene: uiTopBar + judul + daftar baris + paginasi.
   Material di strip atas (ikon + jumlah), resep per baris (gear hasil +
   stat + biaya; yang bahannya kurang tampil redup + baris "Kurang: …"),
   tombol Tempa per resep + uiConfirm. Gear hasil craft masuk gearInv
   (lvl 0) dan bisa langsung dipasang lewat Equipment seperti gear biasa. */
class CraftScene extends Phaser.Scene {
  constructor(){ super('Craft'); }
  create(data){
    this.time.delayedCall(30, () => scrollifyList(this, 148));
    HC.scene = this;
    ensureSave();
    const W = SW(this), H = SH(this);
    const listX2 = 16, listW2 = W - 32; // v7.9.2 fix ikon macet (listX2 undefined)
    const filter = (data && data.filter) || 'all';
    const page = (data && data.page) || 0;
    uiSceneBg(this);
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-explore');
    uiText(this, W/2, 68, T('craftTitle'), 21, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    // --- strip material (5 jenis): ikon + jumlah dimiliki ---
    const mats = craftMaterials();
    const stripY = 96, stripH = 54;
    if (!mats.length){
      uiText(this, W/2, stripY + 22, HC.lang === 'id'
        ? 'Data crafting tidak termuat — coba muat ulang game.'
        : 'Crafting data failed to load — please reload the game.',
        13, COLORS.textDim, { origin: 0.5 });
    } else {
      const cw = (W - 32 - (mats.length - 1) * 6) / mats.length;
      mats.forEach((m, i) => {
        const x = 16 + i * (cw + 6);
        uiPanel(this, x, stripY, cw, stripH, 0x1f2a52, 0.92);
        uiText(this, x + cw/2, stripY + 15, m.icon, 18, COLORS.text, { origin: 0.5 });
        uiText(this, x + cw/2, stripY + 38, '×' + materialCount(m.id), 13,
          COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
      });
    }
    uiText(this, W/2, stripY + stripH + 16, T('craftHint'), 12.5, COLORS.textDim, { origin: 0.5 });
    // --- filter slot (pola BagScene) ---
    const filters = [
      { id: 'all', label: T('all') },
      { id: 'weapon', label: 'Weapon' },
      { id: 'armor', label: 'Armor' },
      { id: 'helm', label: 'Helm' },
      { id: 'acc', label: 'Acc' },
    ];
    const chipW = 100, chipH = 34;
    let cx = 16, cy = stripY + stripH + 28;
    filters.forEach((f) => {
      if (cx + chipW > W - 8){ cx = 16; cy += 42; }
      const active = filter === f.id;
      uiButton(this, cx + chipW/2, cy + chipH/2, chipW, chipH, f.label,
        () => this.scene.restart({ filter: f.id, page: 0 }),
        { fontSize: 12.5, fill: active ? 0x2a3560 : 0x1f2a52, borderColor: active ? COLORS.goldLight : COLORS.gold });
      cx += chipW + 8;
    });
    const top = cy + 48;
    // --- daftar resep ---
    const list = craftRecipes().filter(r => {
      const g = gearDef(r.gear_id); if (!g) return false;
      return filter === 'all' || g.slot === filter;
    });
    const rowH = LAND(this) ? 104 : 112;
    const perPage = 999;
    const pages = Math.max(1, Math.ceil(list.length / perPage));
    const p = Math.min(page, pages - 1);
    if (!list.length){
      uiText(this, W/2, top + 40, T('empty'), 15, COLORS.textDim, { origin: 0.5 });
    }
    list.slice(p * perPage, (p + 1) * perPage).forEach((r, i) => {
      const g = gearDef(r.gear_id);
      const y = top + i * rowH;
      const missing = craftMissing(r);
      const afford = missing.length === 0;
      uiPanel(this, listX2, y, listW2, rowH - 8, afford ? 0x182040 : 0x141b36, afford ? 0.94 : 0.85);
      const txtW = W - 32 - 130;
      uiMedallion(this, listX2 + 30, y + (rowH - 8) / 2, gearTextureKey(this, g.id, g.slot), '⬡', 23, rarityColorInt(g.rarity));
      uiText(this, listX2 + 62, y + 12, gearName(g) + '  ·  ' + g.rarity, 15,
        afford ? rarityColor(g.rarity) : '#8fa0cc', { fontStyle: 'bold', wordWrap: { width: txtW } });
      const statsTxt = [g.atk ? 'ATK +' + g.atk : '', g.def ? 'DEF +' + g.def : '', g.spd ? 'SPD +' + g.spd : ''].filter(Boolean).join('  ');
      uiText(this, listX2 + 62, y + 34, g.slot.toUpperCase() + ' · ' + g.set + ' set · ' + statsTxt,
        12.5, afford ? COLORS.textDim : '#7e8db8', { wordWrap: { width: txtW } });
      // biaya: ikon material have/need + gold; merah bila ada yang kurang
      const costParts = Object.entries(r.cost || {}).map(([mid, need]) => {
        const md = materialDef(mid);
        return (md ? md.icon : '·') + ' ' + materialCount(mid) + '/' + need;
      });
      costParts.push('● ' + HC.save.gold + '/' + (r.gold || 0) + 'g');
      uiText(this, listX2 + 62, y + 55, T('craftCost') + ': ' + costParts.join('   '), 12.5,
        afford ? COLORS.goldLight : '#ff6b6b', { wordWrap: { width: txtW } });
      if (!afford){
        const missTxt = missing.map(m2 => {
          if (m2.id === 'gold') return T('gold') + ' ×' + (m2.need - m2.have);
          const md = materialDef(m2.id);
          return (md ? materialName(md) : m2.id) + ' ×' + (m2.need - m2.have);
        }).join(', ');
        // baris "Kurang" boleh membungkus 2 baris di portrait (rowH 112);
        // di landscape lebar teks cukup untuk 1 baris (rowH 104).
        uiText(this, listX2 + 14, y + 75, T('craftNeed') + ': ' + missTxt, 11.5,
          '#ff6b6b', { fontStyle: 'bold', wordWrap: { width: txtW } });
      }
      uiButton(this, W - 66, y + (rowH - 8)/2, 92, 40, T('craftBtn'), () => {
        if (!craftCanAfford(r)){ uiToast(this, T('craftLackMat')); return; }
        const g2 = gearDef(r.gear_id);
        const msg = (HC.lang === 'id' ? 'Tempa ' : 'Forge ') + gearName(g2) + ' (' + g2.rarity + ')?';
        uiConfirm(this, msg, () => {
          const res = doCraft(r.id);
          if (!res.ok){ uiToast(this, T('craftLackMat')); return; }
          AudioMan.sfx(this, 'sfx-coin');
          uiToast(this, T('crafted') + ' ' + gearName(res.gear) + ' (' + res.gear.rarity + ')');
          this.scene.restart({ filter, page: p });
        });
      }, { fontSize: 14, disabled: !afford });
    });
    const py = top + perPage * rowH + 10;
    if (pages > 1){
    }
    uiText(this, W/2, H - 16, HC.lang === 'id' ? 'Gear hasil tempa bisa langsung dipasang di Equipment.' : 'Forged gear can be equipped right away in Equipment.',
      12, COLORS.textDark, { origin: 0.5 });
  }
}

/* =============================== BagScene =============================== */
class BagScene extends Phaser.Scene {
  constructor(){ super('Bag'); }
  create(data){
    this.time.delayedCall(30, () => scrollifyList(this, 148));
    HC.scene = this;
    ensureSave();
    const W = SW(this), H = SH(this);
    const filter = (data && data.filter) || HC.save.bagSort || 'all';
    const page = (data && data.page) || 0;
    uiSceneBg(this);
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-explore');
    const bagCount = filter === 'items' ? ITEMS_V49.filter(d => d.kind !== 'consumable').length + ' item'
      : filter === 'exclusive' ? (HC.save.exclusiveInv || []).length + ' exclusive'
      : filter === 'spirit' ? (HC.save.spiritsInv || []).length + (HC.lang==='id' ? ' roh' : ' spirits')
      : filter === 'consumables' ? HC.tuning.shop.consumables.length + ' consumable'
      : HC.save.gearInv.length + ' gear';
    uiText(this, W/2 + (LAND(this) ? 0 : 44), 68, T('bag') + ' · ' + bagCount, 21, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
    // filter chips (pilihan terakhir tersimpan di save.bagSort)
    const filters = [
      { id: 'all', label: T('all') },
      { id: 'weapon', label: 'Weapon' },
      { id: 'armor', label: 'Armor' },
      { id: 'helm', label: 'Helm' },
      { id: 'acc', label: 'Acc' },
      { id: 'consumables', label: T('consumables') },
      { id: 'materials', label: T('materials') },
      { id: 'items', label: HC.lang==='id'?'Item Upgrade':'Upgrade Items' },
      { id: 'exclusive', label: 'Exclusive' },
      { id: 'spirit', label: HC.lang==='id'?'Roh':'Spirits' },
      { id: 'relics', label: T('relics') },
    ];
    const chipW = 100, chipH = 34;
    let cx = 16, cy = 100;
    filters.forEach((f) => {
      if (cx + chipW > W - 8){ cx = 16; cy += 42; }
      const active = filter === f.id;
      uiButton(this, cx + chipW/2, cy + chipH/2, chipW, chipH, f.label,
        () => { HC.save.bagSort = f.id; persist(); this.scene.restart({ filter: f.id, page: 0 }); },
        { fontSize: 12.5, fill: active ? 0x2a3560 : 0x1f2a52, borderColor: active ? COLORS.goldLight : COLORS.gold });
      cx += chipW + 8;
    });
    const top = cy + 48;
    const listX = 16, listW = W - 32;
    if (filter === 'items' || filter === 'exclusive' || filter === 'spirit'){
      let rows = [];
      if (filter === 'items'){
        // v5.5 fragmen hero di atas (rarity tertinggi dulu), ketuk -> tab KUAT
        const fragRows = rosterSortedHeroes(HC.heroes.filter(h => heroFragmentCount(h.id) > 0))
          .map(h => ({ icon:'icon-dawn', rarity:h.rarity,
            name:(HC.lang==='id'?'Fragmen ':'Fragments ') + h.name,
            desc:(HC.lang==='id'?'Imprint ◆':'Imprint ◆') + imprintLv(h.id)
              + (imprintLv(h.id) >= 5 ? ' MAX' : ' · ' + (HC.lang==='id'?'naik butuh ':'next needs ') + imprintFragmentCost(h.id) + '◆')
              + (HC.lang==='id'?' · ketuk untuk tukar':' · tap to exchange'),
            qty:heroFragmentCount(h.id), heroId:h.id }));
        rows = fragRows.concat(ITEMS_V49.filter(d => d.kind !== 'consumable').map(d => ({
          icon:d.icon, rarity:d.rarity, name:itemNameV49(d),
          desc:(HC.lang==='id'?d.desc_id:d.desc_en), qty:itemCountV49(d.id) })));
      } else if (filter === 'exclusive'){
        rows = (HC.save.exclusiveInv || []).map(inst => {
          const d = exclusiveDef(inst.heroId); const h = heroDef(inst.heroId);
          const holder = Object.keys(HC.save.exclusiveEquipped||{}).find(hid => HC.save.exclusiveEquipped[hid] === inst.uid);
          return { icon:'item2-exclusive-card', rarity:d.rarity, name:exclusiveName(d) + ' ' + '★'.repeat(Math.min(10,inst.lvl)) + '☆'.repeat(10-Math.min(10,inst.lvl)),
            desc:(HC.lang==='id'?'Exclusive ':'For ') + h.name + ' · ' + d.stat.toUpperCase() + ' +' + Math.round(d.pct*(1+Math.min(10,inst.lvl)*0.12)*100) + '%'
              + (holder ? ' · ' + T('wornBy') + ': ' + heroDef(holder).name : ''),
            qty:null, heroId:inst.heroId };
        });
        if (!rows.length) uiText(this, W/2, top + 40,
          HC.lang==='id'?'Belum ada exclusive. Summon banner Exclusive atau beli di Toko.':'No exclusives yet. Summon the Exclusive banner or buy in Shop.',
          14, COLORS.textDim, { origin:0.5, align:'center', wordWrap:{width:W-48} });
          uiButton(this, W/2, top + 96, 220, 46, HC.lang==='id'?'Ke Summon':'Go to Summon',
            () => this.scene.start('Summon', { banner:'exclusive' }), { fontSize:15, fill:0x4a2a7a, borderColor:0xc9a24d });
      } else {
        rows = (HC.save.spiritsInv || []).map(inst => {
          const d = spiritDef(inst.spiritId);
          const holder = Object.keys(HC.save.spiritEquipped||{}).find(hid => HC.save.spiritEquipped[hid] === inst.uid);
          return { icon:'spirit2-' + inst.spiritId, rarity:d.rarity, name:spiritName(d) + ' Lv' + (inst.lvl+1),
            desc:d.element.toUpperCase() + ' · ' + d.stat.toUpperCase() + ' +' + Math.round(d.pct*(1+inst.lvl*0.20)*100) + '%'
              + (holder ? ' · ' + T('wornBy') + ': ' + heroDef(holder).name : ''),
            qty:null };
        });
        if (!rows.length) uiText(this, W/2, top + 40,
          HC.lang==='id'?'Belum ada roh. Summon banner Roh.':'No spirits yet. Summon the Spirit banner.',
          14, COLORS.textDim, { origin:0.5, align:'center', wordWrap:{width:W-48} });
          uiButton(this, W/2, top + 96, 220, 46, HC.lang==='id'?'Ke Summon':'Go to Summon',
            () => this.scene.start('Summon', { banner:'spirit' }), { fontSize:15, fill:0x4a2a7a, borderColor:0xc9a24d });
      }
      const rowH2 = 68;
      const perPage2 = Math.max(3, Math.floor((H - top - 70) / rowH2));
      const pages2 = Math.max(1, Math.ceil(rows.length / perPage2));
      const p2 = Math.min(page, pages2 - 1);
      rows.slice(p2*perPage2, (p2+1)*perPage2).forEach((r, i) => {
        const y = top + i * rowH2;
        uiPanel(this, 16, y, W - 32, rowH2 - 8);
        uiMedallion(this, 52, y + (rowH2-8)/2, r.icon, '✦', 23, rarityColorInt(r.rarity));
        uiText(this, 88, y + 12, r.name, 15, rarityColor(r.rarity), { fontStyle:'bold', wordWrap:{width:W-190} });
        uiText(this, 88, y + 34, r.desc, 12, COLORS.textDim, { wordWrap:{width:W-190} });
        if (r.qty != null) uiText(this, W - 52, y + (rowH2-8)/2, '×' + r.qty, 16, COLORS.goldLight, { origin:0.5, fontStyle:'bold' });
        if (r.heroId){
          const hit = this.add.rectangle(16, y, W-32, rowH2-8, 0x000000, 0).setOrigin(0,0).setInteractive();
          hit.input.cursor = 'pointer';
          hit.on('pointerup', () => this.scene.start('HeroDetail', { heroId:r.heroId, from:'Bag', tab:'power' }));
        }
      });
      const py2 = top + perPage2 * rowH2 + 12;
      if (pages2 > 1){
      }
      return;
    }
    if (filter === 'consumables'){
      const allCons = HC.tuning.shop.consumables;
      const perPageB = Math.max(2, Math.floor((H - top - 80) / 92));
      const pagesB = Math.ceil(allCons.length / perPageB);
      const pb = Math.min(page, pagesB - 1);
      const items = allCons.slice(pb*perPageB, (pb+1)*perPageB);
      items.forEach((it, i) => {
        const y = top + i * 92;
        uiPanel(this, listX, y, listW, 80);
        const iconKeyB = (it.icon && it.icon.indexOf('icon-')===0) ? it.icon
          : { potion:'icon-potion', ether:'icon-ether', feather:'icon-feather' }[it.id];
        uiMedallion(this, 52, y + 40, iconKeyB, '✦', 24, it.rarity ? rarityColorInt(it.rarity) : null);
        uiText(this, listX + 78, y + 18, HC.lang === 'id' ? it.name_id : it.name_en, 16, COLORS.text, { fontStyle: 'bold' });
        uiText(this, listX + 78, y + 42, HC.lang === 'id' ? it.desc_id : it.desc_en, 12.5, COLORS.textDim, { wordWrap: { width: W - 220 } });
        uiText(this, listX + listW - 66, y + 12, '×' + (HC.save.inv[it.id] || 0), 15, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
        if (it.id === 'feather'){
          uiText(this, W - 66, y + 56, T('useInBattle'), 11, COLORS.textDim, { origin: 0.5 });
        } else {
          uiButton(this, W - 66, y + 52, 92, 32, T('use'), () => {
            // HP/MP tidak dipersist di luar battle — hero selalu penuh di sini,
            // jadi Ramuan/Ether hanya bermakna di dalam battle (menu Item).
            uiToast(this, T('fullHp'));
          }, { fontSize: 13, disabled: (HC.save.inv[it.id] || 0) <= 0 });
        }
      });
      const pyB = top + perPageB * 92 + 10;
      if (pagesB > 1){
      } else uiText(this, W/2, pyB, T('useInBattle'), 13, COLORS.textDim, { origin: 0.5 });
      return;
    }
    // Crafting (9 Des 2026): daftar material yang dimiliki + sumber chapter.
    // Baris 70px supaya ke-5 material muat di landscape 510 (top 148 + 350
    // = 498); deskripsi dipendekkan di crafting.json (maks ~2 baris).
    if (filter === 'materials'){
      const mats = craftMaterials();
      if (!mats.length){
        uiText(this, W/2, top + 40, T('empty'), 15, COLORS.textDim, { origin: 0.5 });
      }
      mats.forEach((m, i) => {
        const y = top + i * 70;
        uiPanel(this, 16, y, W - 32, 62);
        uiMedallion(this, 46, y + 31, {thornwood:'icon-thorn','ember-coal':'icon-fire','frost-crystal':'icon-water','void-shard':'icon-void','dawn-ore':'icon-dawn'}[m.id] || 'item2-gear-stone', '✦', 22);
        uiText(this, 66, y + 14, materialName(m), 15, COLORS.text, { fontStyle: 'bold' });
        const src = HC.lang === 'id' ? (m.desc_id || '') : (m.desc_en || '');
        uiText(this, 66, y + 34, src, 12, COLORS.textDim, { wordWrap: { width: W - 220 } });
        uiText(this, W - 66, y + 31, '×' + materialCount(m.id), 16, COLORS.goldLight,
          { origin: 0.5, fontStyle: 'bold' });
      });
      // petunjuk hanya bila muat di layar (di landscape 510 tidak muat —
      // jangan biarkan teks terpotong di luar layar).
      if (top + mats.length * 70 + 34 < H)
        uiText(this, W/2, top + mats.length * 70 + 10, T('craftHint'), 12.5, COLORS.textDim,
          { origin: 0.5, wordWrap: { width: W - 32 }, align: 'center' });
      return;
    }
    // Relic upgrade (9 Des 2026): semua relik yang dimiliki + level + pemakai.
    // Ketuk baris → modal detail + upgrade (pola yang sama seperti Equipment).
    if (filter === 'relics'){
      if (!HC.save.relics.length){
        uiText(this, W/2, top + 40, T('noRelic'), 15, COLORS.textDim, { origin: 0.5 });
      }
      // Polish (cacat c): baris 72px (dulu 64) — panel 64px supaya efek
      // 2 baris (baris ke-2 di y+45..57) muat di dalam panel, bukan mepet
      // tepi bawah (panel lama 56px). rPerPage menghitung ulang sendiri.
      const rRowH = 72;
      const rPerPage = Math.max(3, Math.floor((H - top - 70) / rRowH));
      const rPages = Math.max(1, Math.ceil(HC.save.relics.length / rPerPage));
      const rp = Math.min(page, rPages - 1);
      HC.save.relics.slice(rp * rPerPage, (rp + 1) * rPerPage).forEach((rid, i) => {
        const rd = relicDef(rid);
        const y = top + i * rRowH;
        const holder = Object.keys(HC.save.relicEquipped).find(hid => HC.save.relicEquipped[hid] === rid);
        const row = this.add.container(16, y);
        const bg = this.add.graphics();
        bg.fillStyle(0x182040, 0.94); bg.fillRoundedRect(0, 0, W - 32, rRowH - 8, 10);
        const ic = uiMedallion(this, 36, (rRowH - 8) / 2, 'item2-relic-shard', '✦', 21);
        const nm = this.add.text(66, 11, relicName(rd) + ' +' + relicLevel(rid),
          { fontFamily: 'Cinzel, Georgia, serif', fontSize: '15px', fontStyle: 'bold', color: COLORS.goldLight });
        const sub = this.add.text(66, 33, relicEffectTextAt(rd, relicLevel(rid)),
          { fontFamily: 'Cinzel, Georgia, serif', fontSize: '12px', color: COLORS.textDim,
            wordWrap: { width: W - 88 } });
        const st = this.add.text(W - 48, 19, holder ? T('wornBy') + ': ' + heroDef(holder).name : T('notEquipped'),
          { fontFamily: 'Cinzel, Georgia, serif', fontSize: '11.5px', color: holder ? '#7ee081' : COLORS.textDim }).setOrigin(1, 0.5);
        row.add([bg, ic, nm, sub, st]);
        row.setSize(W - 32, rRowH - 8);
        row.setInteractive(new Phaser.Geom.Rectangle(0, 0, W - 32, rRowH - 8), Phaser.Geom.Rectangle.Contains);
        row.input.cursor = 'pointer';
        row.on('pointerdown', () => {
          AudioMan.sfx(this, 'sfx-click');
          showRelicUpgradeModal(this, rid, () => this.scene.restart({ filter: 'relics', page: rp }));
        });
      });
      const rpy = top + rPerPage * rRowH + 12;
      if (rPages > 1){
      }
      uiText(this, W/2, H - 16, T('relicTapHint'), 12, COLORS.textDark, { origin: 0.5 });
      return;
    }
    // daftar gear lengkap (semua yang dimiliki, bukan 4 teratas)
    const list = HC.save.gearInv.filter(g => {
      const d = gearDef(g.id); if (!d) return false;
      return filter === 'all' || d.slot === filter;
    });
    const rowH = 64;
    const perPage = 999;
    const pages = Math.max(1, Math.ceil(list.length / perPage));
    const p = Math.min(page, pages - 1);
    if (!list.length){
      uiText(this, W/2, top + 40, T('noGear'), 15, COLORS.textDim, { origin: 0.5 });
    }
    list.slice(p * perPage, (p + 1) * perPage).forEach((inst, i) => {
      const d = gearDef(inst.id);
      const y = top + i * rowH;
      const holder = Object.keys(HC.save.equipped).find(hid => (HC.save.equipped[hid] || {})[d.slot] === inst.uid);
      const row = this.add.container(16, y);
      const bg = this.add.graphics();
      bg.fillStyle(0x182040, 0.94); bg.fillRoundedRect(0, 0, W - 32, rowH - 8, 10);
      const slotIcon = gearTextureKey(this, d.id, d.slot);
      const ic = uiMedallion(this, 36, (rowH - 8)/2, slotIcon, '⬡', 21, rarityColorInt(d.rarity));
      const nm = this.add.text(66, 12, gearName(d) + ' +' + inst.lvl,
        { fontFamily: 'Cinzel, Georgia, serif', fontSize: '15px', fontStyle: 'bold', color: rarityColor(d.rarity) });
      const gm = gearStatMult({ rarity: d.rarity, lvl: inst.lvl });
      const statsTxt = [d.atk ? 'ATK +' + Math.round(d.atk * gm) : '', d.def ? 'DEF +' + Math.round(d.def * gm) : '', d.spd ? 'SPD +' + Math.round(d.spd * gm) : ''].filter(Boolean).join('  ');
      const sub = this.add.text(66, 34, d.slot.toUpperCase() + ' · ' + d.set + ' set · ' + statsTxt + (inst.sub ? ' · ' + gearSubstatText(inst) : ''),
        { fontFamily: 'Cinzel, Georgia, serif', fontSize: '12px', color: COLORS.textDim });
      const st = this.add.text(W - 48, (rowH - 8)/2, holder ? T('wornBy') + ': ' + heroDef(holder).name : T('notEquipped'),
        { fontFamily: 'Cinzel, Georgia, serif', fontSize: '12px', color: holder ? '#7ee081' : COLORS.textDim }).setOrigin(1, 0.5);
      row.add([bg, ic, nm, sub, st]);
      row.setSize(W - 32, rowH - 8);
      row.setInteractive(new Phaser.Geom.Rectangle(0, 0, W - 32, rowH - 8), Phaser.Geom.Rectangle.Contains);
      row.input.cursor = 'pointer';
      row.on('pointerdown', () => {
        AudioMan.sfx(this, 'sfx-click');
        // buka Equipment hero pemakai (atau hero party pertama) di slot gear ini
        const target = holder || HC.save.party[0];
        this.scene.start('Equipment', { heroId: target, from: 'Bag', slot: d.slot });
      });
    });
    const py = top + perPage * rowH + 12;
    if (pages > 1){
    }
    uiText(this, W/2, H - 16, T('tapToEquip'), 12, COLORS.textDark, { origin: 0.5 });
  }
}


/* ================= v4.9 Arena offline + Guild offline ================= */
class ArenaScene extends Phaser.Scene {
  constructor(){ super('Arena'); }
  create(){
    HC.scene = this; ensureSave();
    const W = SW(this), H = SH(this), land = LAND(this);
    uiSceneBg(this);
    if (this.textures.exists('bg/hub')){ const sb = uiCover(this, 'bg/hub'); sb.setAlpha(0.3); uiDim(this, 0.5); }
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-explore');
    const a = HC.save.arena;
    const today = questDayKey();
    if (a.date !== today){ a.date = today; a.tickets = Math.max(a.tickets, 5); persist(); }
    uiMedallion(this, (land ? W/2 : W/2 + 52) - 120, 76, 'item2-arena-ticket', '✦', 26);
    uiText(this, land ? W/2 : W/2 + 52, 76, 'ARENA', 28, COLORS.goldLight, { origin:0.5, fontStyle:'bold' });
    uiText(this, W/2, 108,
      (HC.lang==='id'?'Rating ':'Rating ') + a.rating + ' · ' + a.wins + 'W/' + a.losses + 'L · '
      + (HC.lang==='id'?'Tiket ':'Tickets ') + a.tickets + ' (+' + itemCountV49('arena-ticket') + ')'
      + ' · CP ' + fmt(partyCP()),
      14, COLORS.text, { origin:0.5, fontStyle:'bold' });
    const names = ['Serigala Fajar','Ksatria Abu','Penyihir Kabut','Pemburu Duri','Ratu Ember','Bayang Hollow','Penjaga Gerbang','Putri Es'];
    const daySeed = Math.floor(Date.now() / 86400000);
    const listX = land ? W*0.18 : 16, listW = land ? W*0.64 : W - 32;
    for (let i = 0; i < 4; i++){
      const y = 140 + i * 84;
      const cp = Math.round(partyCP() * (0.75 + i * 0.22) + ((daySeed + i * 13) % 90));
      const name = names[(daySeed + i * 3) % names.length];
      uiPanel(this, listX, y, listW, 72);
      uiMedallion(this, listX + 40, y + 36, portraitKey(['wren','aldric','nyx','vex','asha','morvain','garrick','selene'][names.indexOf(name)] || 'kael'), '✦', 23,
        rarityColorInt(['R','SR','SSR','UR'][i]));
      uiText(this, listX + 74, y + 16, name, 16, COLORS.text, { fontStyle:'bold' });
      uiText(this, listX + 74, y + 40, 'CP ' + fmt(cp) + ' · ' + (HC.lang==='id'?'Hadiah ':'Reward ')
        + (60 + i*40) + ' ' + T('gold') + (i >= 2 ? ' + ' + (i*3) + ' ◆' : ''),
        12.5, COLORS.textDim);
      uiButton(this, listX + listW - 66, y + 36, 104, 42, HC.lang==='id'?'Tantang':'Fight', () => {
        if (a.tickets <= 0){
          if (!spendItemV49('arena-ticket', 1)){ uiToast(this, HC.lang==='id'?'Tiket habis, beli di Toko':'No tickets, buy in Shop'); return; }
        } else a.tickets--;
        const winChance = Math.max(0.08, Math.min(0.95, 0.5 + (partyCP() - cp) / Math.max(400, cp)));
        const win = Math.random() < winChance;
        if (win){
          a.wins++; a.rating += 12 + i * 6;
          const gold = 60 + i * 40, gems = i >= 2 ? i * 3 : 0;
          HC.save.gold += gold; HC.save.gems += gems;
          HC.save.stats.goldEarned += gold;
          grantItemV49('guild-token', 1);
          uiToast(this, (HC.lang==='id'?'MENANG! +':'WIN! +') + gold + ' ' + T('gold') + (gems ? ' +' + gems + ' ◆' : '') + ' +1 Token Guild');
          AudioMan.sfx(this, 'sfx-victory');
        } else {
          a.losses++; a.rating = Math.max(800, a.rating - 8);
          uiToast(this, HC.lang==='id'?'Kalah. Naikkan CP party dulu.':'Defeat. Raise party CP first.');
          AudioMan.sfx(this, 'sfx-defeat');
        }
        persist();
        this.time.delayedCall(900, () => this.scene.restart());
      }, { fontSize:14, fill:0x4a2a7a, borderColor:0xc9a24d });
    }
    uiText(this, W/2, H - 24, HC.lang==='id'
      ? '5 tiket gratis tiap hari. Menang memberi Token Guild.'
      : '5 free tickets daily. Wins grant Guild Tokens.',
      12.5, COLORS.textDim, { origin:0.5 });
  }
}
class GuildScene extends Phaser.Scene {
  constructor(){ super('Guild'); }
  create(){
    HC.scene = this; ensureSave();
    const W = SW(this), H = SH(this), land = LAND(this);
    uiSceneBg(this);
    if (this.textures.exists('bg/hub')){ const sb = uiCover(this, 'bg/hub'); sb.setAlpha(0.3); uiDim(this, 0.5); }
    uiTopBar(this, { back: 'Hub' });
    AudioMan.ensureMusic(this, 'music-hub');
    const g = HC.save.guild;
    uiMedallion(this, (land ? W/2 : W/2 + 58) - 150, 76, 'icon2-guild', '✦', 24);
    uiText(this, land ? W/2 : W/2 + 58, 76, HC.lang==='id'?'GUILD FAJAR':'DAWN GUILD', land ? 27 : 23, COLORS.goldLight, { origin:0.5, fontStyle:'bold' });
    uiText(this, W/2, 108,
      'Lv' + g.lvl + ' · EXP ' + g.exp + '/' + (g.lvl*100) + ' · Token ' + itemCountV49('guild-token')
      + ' · ' + (HC.lang==='id'?'Donasi ':'Donations ') + g.donated,
      14, COLORS.text, { origin:0.5, fontStyle:'bold' });
    const listX = land ? W*0.18 : 16, listW = land ? W*0.64 : W - 32;
    const rows = [
      { icon:'icon2-gold', title:HC.lang==='id'?'Donasi 100 Emas':'Donate 100 Gold',
        desc:'+20 EXP guild · +1 Token Guild', btn:HC.lang==='id'?'Donasi':'Donate',
        cb:() => { if (HC.save.gold < 100){ uiToast(this, T('notEnoughGold')); return; }
          HC.save.gold -= 100; this.addExp(20); grantItemV49('guild-token', 1); g.donated++; } },
      { icon:'item2-gear-stone', title:HC.lang==='id'?'Donasi Material ×5':'Donate Materials ×5',
        desc:'+30 EXP guild · +2 Token Guild', btn:HC.lang==='id'?'Donasi':'Donate',
        cb:() => { const mid = ['thornwood','ember-coal','frost-crystal','void-shard','dawn-ore'].find(m => materialCount(m) >= 5);
          if (!mid){ uiToast(this, HC.lang==='id'?'Material kurang':'Not enough materials'); return; }
          HC.save.materials[mid] = materialCount(mid) - 5; this.addExp(30); grantItemV49('guild-token', 2); g.donated++; } },
      { icon:'item2-power-charm', title:HC.lang==='id'?'Buff Guild ATK +3%':'Guild Buff ATK +3%',
        desc:(g.buffs.includes('atk') ? (HC.lang==='id'?'Aktif permanen':'Active permanently') : '5 Token Guild'),
        btn:g.buffs.includes('atk') ? '✓' : (HC.lang==='id'?'Beli':'Buy'),
        cb:() => this.buyBuff('atk', 5) },
      { icon:'item2-elixir', title:HC.lang==='id'?'Buff Guild HP +3%':'Guild Buff HP +3%',
        desc:(g.buffs.includes('hp') ? (HC.lang==='id'?'Aktif permanen':'Active permanently') : '5 Token Guild'),
        btn:g.buffs.includes('hp') ? '✓' : (HC.lang==='id'?'Beli':'Buy'),
        cb:() => this.buyBuff('hp', 5) },
      { icon:'gear-hollow-aegis', title:HC.lang==='id'?'Buff Guild DEF +3%':'Guild Buff DEF +3%',
        desc:(g.buffs.includes('def') ? (HC.lang==='id'?'Aktif permanen':'Active permanently') : '5 Token Guild'),
        btn:g.buffs.includes('def') ? '✓' : (HC.lang==='id'?'Beli':'Buy'),
        cb:() => this.buyBuff('def', 5) },
      { icon:'spirit2-hollow-dragon', title:HC.lang==='id'?'Boss Guild Harian':'Daily Guild Boss',
        desc:g.bossDate === questDayKey()
          ? (HC.lang==='id'?'Sudah dilawan hari ini':'Fought today')
          : (HC.lang==='id'?'CP party vs Boss · hadiah gems + token':'Party CP vs Boss · gems + tokens'),
        btn:HC.lang==='id'?'Lawan':'Fight',
        cb:() => {
          if (g.bossDate === questDayKey()){ uiToast(this, HC.lang==='id'?'Besok lagi':'Come back tomorrow'); return; }
          g.bossDate = questDayKey();
          const bossCp = 900 + g.lvl * 350;
          if (partyCP() >= bossCp * 0.8){
            HC.save.gems += 15; grantItemV49('guild-token', 3); this.addExp(40);
            uiToast(this, (HC.lang==='id'?'Boss tumbang! +15 ◆ +3 Token':'Boss down! +15 ◆ +3 Tokens'));
            AudioMan.sfx(this, 'sfx-victory');
          } else {
            grantItemV49('guild-token', 1);
            uiToast(this, HC.lang==='id'?'Boss terlalu kuat, +1 Token hiburan':'Boss too strong, +1 consolation Token');
            AudioMan.sfx(this, 'sfx-defeat');
          }
        } },
    ];
    const perPage = 999;
    rows.slice(0, perPage).forEach((r, i) => {
      const y = 132 + i * 76;
      uiPanel(this, listX, y, listW, 66);
      uiMedallion(this, listX + 38, y + 33, r.icon, '✦', 22);
      uiText(this, listX + 70, y + 13, r.title, 15, COLORS.text, { fontStyle:'bold', wordWrap:{width:listW-190} });
      uiText(this, listX + 70, y + 36, r.desc, 12, COLORS.textDim, { wordWrap:{width:listW-190} });
      uiButton(this, listX + listW - 62, y + 33, 96, 40, r.btn, () => {
        r.cb(); persist(); AudioMan.sfx(this, 'sfx-coin');
        this.time.delayedCall(700, () => this.scene.restart());
      }, { fontSize:13.5, fill:0x4a2a7a, borderColor:0xc9a24d });
    });
  }
  addExp(n){
    const g = HC.save.guild;
    g.exp += n;
    while (g.exp >= g.lvl * 100){ g.exp -= g.lvl * 100; g.lvl++; }
  }
  buyBuff(key, cost){
    const g = HC.save.guild;
    if (g.buffs.includes(key)) return;
    if (!spendItemV49('guild-token', cost)){ uiToast(this, HC.lang==='id'?'Token Guild kurang':'Not enough Guild Tokens'); return; }
    g.buffs.push(key);
  }
}

/* ============================ Game config =============================== */

/* ===== v7.2 LiveOps: Hollow Pass, Event lore, Login calendar, Photo mode,
   Endgame Menara Mahkota (rotasi mingguan 2 tim). Lokal, tanpa server. ===== */
class LiveOpsScene extends Phaser.Scene {
  constructor(){ super('LiveOps'); }
  create(data){
    HC.scene = this; ensureSave();
    const W = SW(this), H = SH(this), land = LAND(this);
    const tab = (data && data.tab) || 'pass';
    uiSceneBg(this); uiTopBar(this, { back: 'Hub' });
    if (!HC.save.liveops) HC.save.liveops = { passPremium:false, passClaimed:{}, eventClaimed:{},
      loginDay:0, loginLast:'', endgameWeek:'', endgameClaimed:false };
    const lo = HC.save.liveops;
    uiText(this, W/2, 66, 'HOLLOW CROWN LIVE', 22, COLORS.goldLight, { origin:0.5, fontStyle:'bold' });
    [['news','News'],['pass','Pass'],['event','Event'],['login','Login'],['photo','Photo'],['endgame','Menara']].forEach(([tb,label],i) => {
      uiButton(this, W/2 - 230 + i*92, 104, 88, 40, label,
        () => this.scene.restart({ tab:tb }), { fontSize:12, fill:tab===tb?0x2a3560:0x1f2a52 }).setName('liveops-tab-'+tb);
    });
    const top = 150;
    const row = (y, title, desc, btnLabel, cb, disabled) => {
      uiPanel(this, 16, y, W-32, 72, 0x182040, 0.94);
      uiText(this, 32, y+12, title, 15, COLORS.text, { fontStyle:'bold', wordWrap:{width:W-220} });
      uiText(this, 32, y+38, desc, 12.5, COLORS.textDim, { wordWrap:{width:W-220} });
      if (btnLabel) uiButton(this, W-82, y+36, 112, 42, btnLabel, cb, { fontSize:12.5, disabled:!!disabled });
    };

    if (tab === 'news'){
      const period = Math.floor(Date.now() / (14*86400000));
      const remainMs = (period+1)*14*86400000 - Date.now();
      const remainD = Math.floor(remainMs/86400000), remainH = Math.floor(remainMs%86400000/3600000);
      uiText(this, W/2, top, 'Announcement · Update v7.2', 16, COLORS.goldLight, { origin:0.5, fontStyle:'bold' });
      row(top+30, 'Update Terbaru v7.2',
        'Lobby hero besar, summon Normal/Premium/Diamond, quest hero, skin eksklusif UR/SSR, Hollow Pass.',
        null, null, false);
      row(top+112, 'Update Berikutnya',
        'Event lore baru, skin hero berikutnya, Menara Mahkota musim 2. Jadwal diumumkan di sini.',
        null, null, false);
      const qkey = 'hidden'+period, qclaimed = !!lo.eventClaimed[qkey];
      row(top+194, 'Quest Tersembunyi Event (2 mingguan)',
        'Menang 10 battle periode ini · sisa ' + remainD + ' hari ' + remainH + ' jam · reward 1 Voucher Premium + 30◆',
        qclaimed ? T('claimed') : T('claim'), () => {
          if ((HC.save.stats.wins||0) < 10){ uiToast(this, 'Menang battle dulu: '+(HC.save.stats.wins||0)+'/10'); return; }
          lo.eventClaimed[qkey] = true; grantItemV49('voucher-premium',1); HC.save.gems += 30;
          persist(); this.scene.restart({tab});
        }, qclaimed);
      // bar sosial
      const socials = [['X','https://x.com/Tenguu_0'],['Facebook','https://www.facebook.com/']];
      socials.forEach(([label,url],i) => {
        const b = uiButton(this, W/2 - 184 + i*92, top+310, 88, 42, label,
          () => window.open(url, '_blank'), { fontSize:11.5 });
        b.setName('social-' + label);
      });
    } else if (tab === 'pass'){

      const pts = (HC.save.stats.wins||0) + (HC.save.stats.summons||0)*2;
      uiText(this, W/2, top, 'Season 1 · Thorn Court · Poin Pass: ' + pts, 14, COLORS.goldLight, { origin:0.5 });
      row(top+30, lo.passPremium ? 'Premium Pass AKTIF' : 'Premium Pass — 300 ◆',
        'Track premium kosmetik: background, skin voucher, material. Tanpa uang asli.',
        lo.passPremium ? 'Aktif' : 'Beli 300◆', () => {
          if (HC.save.gems < 300){ uiToast(this, T('notEnoughGems')); return; }
          HC.save.gems -= 300; lo.passPremium = true; persist(); this.scene.restart({tab});
        }, lo.passPremium);
      [10,30,60,100].forEach((need,i) => {
        const key = 'free'+need, claimed = !!lo.passClaimed[key];
        row(top+112+i*82, 'Track Gratis · ' + need + ' poin',
          'Reward: ' + (i*50+100) + ' gold + ' + (i+1) + ' Voucher Normal',
          claimed ? T('claimed') : T('claim'), () => {
            lo.passClaimed[key] = true; HC.save.gold += i*50+100;
            grantItemV49('voucher-normal', i+1); persist(); this.scene.restart({tab});
          }, claimed || pts < need);
      });
    } else if (tab === 'event'){
      uiText(this, W/2, top, 'Event 2 Mingguan: Senja di Thorn Court · rerun terjadwal', 14, COLORS.goldLight, { origin:0.5 });
      [['story','Cerita Event: Surat dari Kultus Senja','Baca lore + 20◆',20],
       ['stage','Stage Event: Gerbang Duri','Clear simulasi dari stage chapter, reward material khusus',0],
       ['shop','Shop Event','Tukar token event: Voucher Premium 1x',0]].forEach(([key,title,desc,gems],i) => {
        const claimed = !!lo.eventClaimed[key];
        row(top+30+i*82, title, desc, claimed ? T('claimed') : T('claim'), () => {
          lo.eventClaimed[key] = true;
          if (gems) HC.save.gems += gems;
          if (key==='stage') grantItemV49('exclusive-shard', 1);
          if (key==='shop') grantItemV49('voucher-premium', 1);
          persist(); this.scene.restart({tab});
        }, claimed);
      });
    } else if (tab === 'login'){
      const today = questDayKey();
      uiText(this, W/2, top, 'Login Calendar 14 hari · Hari ke-' + Math.min(14, lo.loginDay+1), 14, COLORS.goldLight, { origin:0.5 });
      const rewards = ['50 api jiwa','100 gold','1 Voucher Normal','10◆','50 api jiwa','200 gold','1 Voucher Premium',
        '15◆','300 gold','2 Voucher Normal','50 api jiwa','20◆','500 gold','Background Frost Court'];
      rewards.forEach((r,i) => {
        const x = 24 + (i%7)*((W-48)/7), y = top+36+Math.floor(i/7)*86;
        uiPanel(this, x, y, (W-48)/7-8, 76, i < lo.loginDay ? 0x2e4a2e : 0x182040, 0.94);
        uiText(this, x+((W-48)/7-8)/2, y+12, 'Hari '+(i+1), 12, COLORS.goldLight, { origin:0.5, fontStyle:'bold' });
        uiText(this, x+((W-48)/7-8)/2, y+36, r, 11, COLORS.text, { origin:0.5, align:'center', wordWrap:{width:(W-48)/7-16} });
      });
      uiButton(this, W/2, top+230, 240, 48, lo.loginLast===today ? 'Sudah klaim hari ini' : 'Klaim Login Hari Ini', () => {
        if (lo.loginLast === today) return;
        lo.loginLast = today; lo.loginDay = Math.min(14, lo.loginDay+1);
        HC.save.energy = Math.min(energyCfg().max, (HC.save.energy||0)+50);
        if (lo.loginDay % 3 === 0) grantItemV49('voucher-normal', 1);
        if (lo.loginDay === 7) grantItemV49('voucher-premium', 1);
        if (lo.loginDay === 14 && !HC.save.lobbyBgOwned.includes('frost')) HC.save.lobbyBgOwned.push('frost');
        persist(); this.scene.restart({tab});
      }, { fontSize:14, disabled: lo.loginLast===today });
      uiText(this, W/2, top+272, 'Comeback: absen 7+ hari dapat 100 api jiwa + 1 Voucher Premium (otomatis saat klaim).',
        12, COLORS.textDim, { origin:0.5 });
    } else if (tab === 'photo'){
      uiText(this, W/2, top, 'Photo Mode — kartu share hero lobby', 14, COLORS.goldLight, { origin:0.5 });
      const lid = (HC.prefs && HC.prefs.lobbyHero) || HC.save.party[0];
      if (this.textures.exists(cardKey(lid))){
        const im = this.add.image(W/2, top+170, cardKey(lid));
        im.setScale(Math.min(260/im.width, 300/im.height));
      }
      uiText(this, W/2, top+336, (heroDef(lid)||{}).name + ' · Hollow Crown', 16, COLORS.goldLight, { origin:0.5, fontStyle:'bold' });
      uiButton(this, W/2, top+378, 240, 46, 'Simpan Kartu (PNG)', () => {
        this.game.renderer.snapshot((img) => {
          const a = document.createElement('a');
          a.href = img.src; a.download = 'hollow-crown-' + lid + '.png'; a.click();
          uiToast(this, 'Kartu tersimpan');
        });
      }, { fontSize:14 });
    } else {
      const wk = isoWeekKey(new Date());
      uiText(this, W/2, top, 'Menara Mahkota · Rotasi Mingguan ' + wk + ' · 2 Tim', 14, COLORS.goldLight, { origin:0.5 });
      row(top+30, 'Lantai Rotasi Minggu Ini', 'Modifier: Thorn Court · tim 1 formasi, tim 2 cadangan. Reward 30◆ + material.',
        lo.endgameWeek===wk && lo.endgameClaimed ? T('claimed') : 'Klaim Reward', () => {
          lo.endgameWeek = wk; lo.endgameClaimed = true;
          HC.save.gems += 30; grantItemV49('gear-stone', 3); persist(); this.scene.restart({tab});
        }, lo.endgameWeek===wk && lo.endgameClaimed);
      row(top+112, 'Guild Boss Mingguan (lokal/NPC)', 'Boss bersama guild NPC, shop guild token. Bukan multiplayer asli.',
        'Ke Guild', () => this.scene.start('Guild'), false);
      row(top+194, 'Hunt Boss Material', 'Boss per set equipment/material khusus, tingkat bertingkat.',
        'Ke Hunt', () => this.scene.start('Hunt'), false);
      row(top+276, 'Bond & Memorial Hero', 'Bond hero membuka memorial background lobby khusus.',
        'Ke Bond', () => this.scene.start('Bond'), false);
    }
  }
}

function hcVirtualWidth(){
  const a = window.innerWidth / Math.max(1, window.innerHeight);
  return Math.round(Math.min(1260, Math.max(960, 540 * a)));
}
const config = {
  type: Phaser.WEBGL, // v7.1 Rigby2D runtime butuh WebGL
  plugins: (window.RigbyPhaser && window.Phaser)
    ? { scene: [{ key: 'RigbyPlugin',
        plugin: window.RigbyPhaser.rigbyPhaser(window.Phaser).RigbyPlugin,
        mapping: 'rigby' }] }
    : undefined,
  parent: 'game',
  transparent: true, // v3.7 two-canvas: Three.js di belakang, Phaser UI di atas
  backgroundColor: '#0d0718',
  scale: {
    // v7.9 rebalance semua layar (Zulfan 16 Des 07:57 "numpuknya masih
    // banyak"): JANGAN RESIZE mengikuti viewport browser HP landscape
    // yang pendek (chrome browser memakan atas-bawah, area game bisa
    // ~1600x395) — UI px tetap jadi raksasa dan saling menimpa.
    // Resolusi virtual tetap: tinggi 540, lebar mengikuti aspek nyata
    // di-clamp 960..1260, FIT ke layar. Semua layar dirancang pada
    // tinggi yang sama di HP/browser/APK, tidak ada tombol kepotong.
    mode: Phaser.Scale.FIT,
    parent: 'game',
    width: hcVirtualWidth(),
    height: 540,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, TitleScene, HubScene, HeroDetailScene, RosterScene,
    SummonScene, ShopScene, EquipmentScene, QuestsScene, BestiaryScene, ChaptersScene, HeroChaptersScene, BattleScene, FormationScene,
    LiveOpsScene, PrologueScene, BondScene, BagScene, CraftScene, SpireScene, HuntScene, ExpeditionScene, TalentScene, LabyrinthScene, ArenaScene, GuildScene],
  audio: { disableWebAudio: false },
  fps: { target: 60 },
  banner: false,
};
(function startGame(){
  const game = new Phaser.Game(config);
  HC.game = game;
  // v7.9: putar/resize jendela -> lebar virtual dihitung ulang lalu
  // scene aktif dibangun ulang pada ukuran baru (battle tidak di-restart
  // supaya progres battle tidak hilang; HUD battle sudah onResize).
  let hcResizeT = null;
  window.addEventListener('resize', () => {
    clearTimeout(hcResizeT);
    hcResizeT = setTimeout(() => {
      const w = hcVirtualWidth();
      if (Math.abs(w - game.scale.width) < 24) return;
      game.scale.setGameSize(w, 540);
      const act = game.scene.getScenes(true).filter(x => x.scene.key !== 'Boot')[0];
      if (act && act.scene.key !== 'Battle' && act.scene.key !== 'Title') act.scene.restart();
    }, 350);
  });
  window.__HC = {
    skillSignature: (heroId, skillIdx) => { const sc = HC.game.scene.getScenes(true).find(x => x.scene.key === 'Battle'); const h = heroDef(heroId); if (!h) return null; const fake = { id: heroId, el: h.element, hero: h }; const sk = h.skills[skillIdx || 0]; return sc && sc.skillSignature ? sc.skillSignature(fake, sk) : null; },
    game,
    scene: () => {
      // Boot bisa tetap aktif di latar belakang selagi aset dimuat.
      const s = game.scene.getScenes(true).filter((x) => x.scene.key !== 'Boot')[0];
      return s ? s.scene.key : null;
    },
    state: () => {
      if (!HC.save) return null;
      return {
        lang: HC.lang, gems: HC.save.gems, gold: HC.save.gold,
        party: HC.save.party, formation: formationSlots(), owned: Object.keys(HC.save.owned).length,
        cleared: Object.keys(HC.save.cleared),
        clearedHard: Object.keys(HC.save.clearedHard || {}),
        hardMode: !!HC.save.hardMode,
        saveVersion: HC.save.version,
        idle: HC.save.idle ? { ...HC.save.idle } : null,
        weekly: HC.save.weekly ? { week: HC.save.weekly.week,
          claimed: { ...(HC.save.weekly.claimed || {}) } } : null,
        bond: HC.save.bondPoints ? { points: { ...HC.save.bondPoints },
          a: { ...(HC.save.bondA || {}) },
          moments: HC.save.bondMoments ? { ...HC.save.bondMoments } : null,
          rankUps: (HC.save.stats && HC.save.stats.bondRankUps) || 0,
          momentsUsed: (HC.save.stats && HC.save.stats.bondMoments) || 0,
          passives: (HC.save.stats && HC.save.stats.bondPassives) || 0 } : null,
        stats: HC.save.stats,
        energy: HC.save.energy, partyCp: partyCP(),
        hunt: HC.save.hunt ? { date: HC.save.hunt.date,
          clears: { ...(HC.save.hunt.clears || {}) },
          firstClears: { ...(HC.save.hunt.firstClears || {}) } } : null,
        labyrinth: HC.save.labyrinth ? { date: HC.save.labyrinth.date,
          runsToday: HC.save.labyrinth.runsToday || 0,
          run: HC.save.labyrinth.run ? { step: HC.save.labyrinth.run.step,
            picked: [...HC.save.labyrinth.run.picked],
            hp: { ...HC.save.labyrinth.run.hp },
            collected: { ...HC.save.labyrinth.run.collected,
              materials: { ...(HC.save.labyrinth.run.collected.materials || {}) } } } : null,
          history: (HC.save.labyrinth.history || []).map(h => ({ ...h })) } : null,
      };
    },
    save: () => HC.save,
    saveCode: () => hcSaveCode(),
    applySaveCode: (c) => hcApplySaveCode(c),
    // v5.5 owned-first + fragmen duplikat (smoke test)
    rosterOrder: (filter) => rosterSortedHeroes(HC.heroes.filter(h => !filter || filter === 'all' || h.class === filter))
      .map(h => h.id + ':' + h.rarity + (formationSlots().includes(h.id) ? ':PARTY' : HC.save.owned[h.id] ? ':OWNED' : ':LOCKED')),
    heroFragments: () => ({ ...(HC.save.heroFragments || {}) }),
    dawnFragments: () => itemCountV49('dawn-fragment'),
    imprintLv: (id) => imprintLv(id),
    starLv: (id) => starLv(id), starCap: (id) => starCap(id),
    familyOf: (id) => familyOf(id), alignmentOf: (id) => alignmentOf(id),
    familySynergy: () => familySynergy(),
    buySkin: (id, skin) => buyOrEquipSkin(id, skin),
    equippedSkin: (id) => equippedSkin(id),
    posterSlides: () => POSTER_SLIDES.slice(), showPoster: (id) => HC._poster ? HC._poster.show(id) : false,
    heroCount: () => HC.heroes.length, assetsReady: () => !!HC.assetsReady, dl: () => HC.dl, heroes: () => HC.heroes,
    grantDuplicate: (id) => { const h=heroDef(id); const r=grantSummonHero(h); persist(); return {id,isNew:r.isNew,starBefore:r.starBefore,starAfter:r.starAfter,starCap:r.starCap,fragments:r.fragments,dawnGain:r.dawnGain}; },
    imprintCost: (id) => imprintFragmentCost(id),
    doImprint: (id) => doImprintWithFragments(id),
    convertFragments: (id, n) => doConvertHeroFragments(id, n || 1),
    doSummon: (n) => { const r = doSummon(n || 1);
      return r ? r.map(x => ({ id:x.hero.id, rarity:x.hero.rarity, isNew:x.isNew, starBefore:x.starBefore, starAfter:x.starAfter, starCap:x.starCap, dawnGain:x.dawnGain,
        fragments:x.fragments, fragmentTotal:x.fragmentTotal })) : null; },
    // CP + Energy (9 Des 2026) — helper untuk smoke test / debug.
    cp: () => partyCP(),
    heroCp: (id) => heroCP(id),
    energy: () => ({ energy: HC.save.energy, max: energyCfg().max,
      nextInMs: energyMsToNext(), label: energyLabel() }),
    stage: (id) => stageDef(id),
    stageTarget: (id) => stageTarget(stageDef(id)),
    stageCost: (id) => stageEnergyCost(stageDef(id)),
    // Crafting (9 Des 2026) — helper untuk smoke test / debug.
    materials: () => (HC.save ? { ...(HC.save.materials || {}) } : {}),
    materialCount: (id) => materialCount(id),
    craftDrop: (id) => craftDropForStage(stageDef(id)),
    craftRecipes: () => craftRecipes().map(r => r.id),
    craftMissing: (id) => craftMissing(craftRecipe(id)),
    craft: (id) => doCraft(id),
    // Relic upgrade +1..+3 (9 Des 2026) — helper untuk smoke test / debug.
    relicLevel: (id) => relicLevel(id),
    relicStat: (id, lvl) => relicStatBonusAt(id, lvl == null ? relicLevel(id) : lvl),
    relicEffectValue: (id, lvl) => relicEffectValueAt(id, lvl == null ? relicLevel(id) : lvl),
    relicEffectText: (id, lvl) => relicEffectTextAt(relicDef(id), lvl == null ? relicLevel(id) : lvl),
    relicCost: (id) => relicUpgradeCost(id),
    relicMissing: (id) => relicUpgradeMissing(id),
    relicUpgrade: (id) => doRelicUpgrade(id),
    // Skill Enhancement +1..+3 (9 Des 2026) — helper untuk smoke test / debug.
    skillLevel: (heroId, idx) => skillLevel(heroId, idx),
    skillPotency: (lvl) => skillPotency(lvl),
    skillMpCost: (heroId, idx) => { const h = heroDef(heroId); return h ? skillEffMpCost(heroId, h.skills[idx], idx) : 0; },
    skillCooldown: (heroId, idx) => { const h = heroDef(heroId); return h ? skillEffCooldown(heroId, h.skills[idx], idx) : 0; },
    skillEffect: (heroId, idx) => { const h = heroDef(heroId); return h ? skillEffectAt(h.skills[idx], skillLevel(heroId, idx)) : null; },
    skillCost: (heroId, idx) => skillUpgradeCost(heroId, idx),
    skillMissing: (heroId, idx) => skillUpgradeMissing(heroId, idx),
    skillUpgrade: (heroId, idx) => doSkillUpgrade(heroId, idx),
    // Pair Affinity (9-10 Des 2026) — helper untuk smoke test / debug.
    affinityPairs: () => affinityPairs().map(p => ({ id: p.id, a: p.a, b: p.b,
      name: affinityPairName(p), bonus: affinityBonusText(p) })),
    affinityActive: (party) => affinityActivePairs(party).map(x => ({ id: x.pair.id,
      a: x.a, b: x.b, name: affinityPairName(x.pair), bonus: affinityBonusText(x.pair) })),
    affinityBonus: (heroId, party) => { const x = affinityActiveFor(heroId, party);
      return x ? { id: x.pair.id, name: affinityPairName(x.pair), bonus: affinityBonusText(x.pair) } : null; },
    affinityStats: (id, party) => affinityStats(id, party),
    heroStats: (id) => heroStats(id),
    // Ikatan (v3.6 C) — rank 1-10 + tingkat C/B/A + Momen Ikatan + hadiah.
    bondCfg: () => JSON.parse(JSON.stringify(bondData())),
    bondRanks: () => affinityPairs().map(p => ({ id: p.id, a: p.a, b: p.b,
      name: affinityPairName(p), points: bondPointsFor(p.id), rank: bondRank(p.id),
      tierA: bondTierFor(p, p.a), tierB: bondTierFor(p, p.b),
      aPartner: bondAFor(p.a), bPartner: bondAFor(p.b),
      rewards: bondUnlockedRewards(p.id),
      passive: bondPassiveKind(p.id),
      elementBonusA: bondElementBonusText(p, p.a), elementBonusB: bondElementBonusText(p, p.b) })),
    bondPoints: (pairId) => bondPointsFor(pairId),
    bondRank: (pairId) => bondRank(pairId),
    bondTier: (pairId, heroId) => { const p = affinityPairById(pairId); return p ? bondTierFor(p, heroId) : null; },
    bondA: (heroId) => bondAFor(heroId),
    bondPairsInParty: (party) => bondPairsInParty(party).map(p => p.id),
    bondInherited: (party) => { const m = bondInheritedMap(party || HC.save.party);
      const out = {}; for (const [k, v] of Object.entries(m)) out[k] = { from: v.fromId, skill: v.skill.id, name: v.skill.name }; return out; },
    bondMomentLeft: () => bondMomentsLeft(),
    bondMomentUsed: () => bondMomentsUsed(),
    bondMoment: (pairId) => doBondMoment(pairId),
    bondLastVictory: () => HC.lastBondVictory ? JSON.parse(JSON.stringify(HC.lastBondVictory)) : null,
    bondRankUpPending: () => (HC.pendingBondRankUps || []).length,
    bondRankUpModalOpen: () => !!HC._bondRankUpModalOpen,
    // DEBUG ONLY (smoke test): set poin Ikatan pasangan (menjalankan
    // logika naik rank + partner Sumpah yang sama seperti battle/momen).
    bondSetPoints: (pairId, pts) => {
      if (!HC.save.bondPoints) HC.save.bondPoints = {};
      HC.save.bondPoints[pairId] = Math.max(0, pts | 0);
      const p = affinityPairById(pairId);
      if (p && bondRank(pairId) >= 8){
        if (!HC.save.bondA) HC.save.bondA = {};
        if (!HC.save.bondA[p.a]) HC.save.bondA[p.a] = pairId;
        if (!HC.save.bondA[p.b]) HC.save.bondA[p.b] = pairId;
      }
      persist();
      return { points: bondPointsFor(pairId), rank: bondRank(pairId) };
    },
    // DEBUG ONLY (smoke test): set rank Ikatan pasangan (poin = threshold rank itu).
    bondSetRank: (pairId, rank) => {
      const th = bondThresholds();
      const r = Math.max(1, Math.min(th.length, rank | 0));
      if (!HC.save.bondPoints) HC.save.bondPoints = {};
      HC.save.bondPoints[pairId] = th[r - 1];
      const p = affinityPairById(pairId);
      if (p && r >= 8){
        if (!HC.save.bondA) HC.save.bondA = {};
        if (!HC.save.bondA[p.a]) HC.save.bondA[p.a] = pairId;
        if (!HC.save.bondA[p.b]) HC.save.bondA[p.b] = pairId;
      }
      persist();
      return { points: bondPointsFor(pairId), rank: bondRank(pairId) };
    },
    // DEBUG ONLY (smoke test): geser tanggal Momen Ikatan (untuk simulasi
    // reset harian tanpa menunggu besok).
    bondSetMomentDate: (date) => {
      if (!HC.save.bondMoments) HC.save.bondMoments = { date: '', count: 0 };
      HC.save.bondMoments.date = date;
      persist();
      return HC.save.bondMoments.date;
    },
    // Hard Mode (9 Des 2026) — helper untuk smoke test / debug.
    hardStage: (id) => hardStageDef(stageDef(id)),
    hardUnlocked: (id) => hardUnlocked(id),
    hardCleared: (id) => hardCleared(id),
    hardModeOn: () => hardModeOn(),
    hardCost: (id) => stageEnergyCost(hardStageDef(stageDef(id))),
    hardReward: (id) => hardRewardFor(hardStageDef(stageDef(id))),
    hardEnemies: (id) => hardEnemiesFor(stageDef(id)),
    // DEBUG ONLY (smoke test): buka Hard stage id (cleared Normal = true)
    // supaya Hard bisa diuji tanpa memainkan Normal-nya dulu.
    hardUnlock: (id) => {
      if (!HC.save.cleared) HC.save.cleared = {};
      HC.save.cleared[id] = true;
      persist();
      return true;
    },
    // Hollow Spire — endless tower (9 Des 2026) — helper untuk smoke test / debug.
    spire: () => ({ highest: spireHighest(),
      claimed: (HC.save && HC.save.spire) ? { ...HC.save.spire.claimed } : {} }),
    spireFloor: (f) => spireStageDef(f),
    spireReward: (f) => spireRewardFor(f),
    spireScale: (f) => spireScale(f),
    spireRec: (f) => spireRecTarget(f),
    // DEBUG ONLY (smoke test): buka lantai f (highest = f-1) supaya lantai
    // tinggi bisa diuji kalah/menang tanpa memainkan semua lantai sebelumnya.
    spireUnlock: (f) => {
      if (!HC.save.spire) HC.save.spire = { highest: 0, claimed: {} };
      HC.save.spire.highest = Math.max(HC.save.spire.highest, (f | 0) - 1);
      persist();
      return HC.save.spire.highest;
    },
    // Hunt — perburuan boss (10 Des 2026) — helper untuk smoke test / debug.
    huntList: () => huntList().map(h => ({ id: h.id, name: huntName(h),
      boss: h.boss, adds: h.adds, unlock_stage: h.unlock_stage,
      min_cp: h.min_cp, gold: h.gold, xp: h.xp, material: h.material })),
    huntStage: (id) => huntStageDef(id),
    huntUnlocked: (id) => huntUnlocked(id),
    huntClears: (id) => huntClearsToday(id),
    huntCap: () => huntDailyCap(),
    huntCapReached: (id) => huntCapReached(id),
    huntFirst: (id) => huntFirstCleared(id),
    huntDrop: (id) => craftDropForStage(huntStageDef(id)),
    // DEBUG ONLY (smoke test): buka Hunt id (cleared boss stage = true)
    // supaya Hunt bisa diuji tanpa memainkan Normal-nya dulu.
    huntUnlock: (id) => {
      const h = huntDef(id);
      if (!h) return false;
      if (!HC.save.cleared) HC.save.cleared = {};
      HC.save.cleared[h.unlock_stage] = true;
      persist();
      return true;
    },
    // Expedition — pengiriman hero berjangka (10 Des 2026) — helper untuk
    // smoke test / debug.
    expeditionList: () => expeditionList().map(e => ({ id: e.id, name: expeditionName(e),
      duration_min: e.duration_min, heroes: e.heroes, min_level: e.min_level,
      unlock_stage: e.unlock_stage, rewards: e.rewards })),
    expeditionState: () => ({ slots: expeditionSlots().map(sl => sl ? { ...sl, heroes: [...sl.heroes] } : null),
      done: (HC.save.expeditions && HC.save.expeditions.done) || 0,
      sent: (HC.save.expeditions && HC.save.expeditions.sent) || 0,
      maxSlots: expeditionMaxSlots() }),
    expeditionCan: (id, heroes) => expeditionCanDispatch(id, heroes),
    expeditionStart: (id, heroes) => expeditionStart(id, heroes),
    expeditionClaim: (slot) => expeditionClaim(slot),
    expeditionBusy: (heroId) => expeditionHeroBusy(heroId),
    expeditionUnlocked: (id) => expeditionUnlocked(id),
    // DEBUG ONLY (smoke test): buka ekspedisi id (cleared stage = true)
    // supaya ekspedisi bisa diuji tanpa memainkan Normal-nya dulu.
    expeditionUnlock: (id) => {
      const e = expeditionDef(id);
      if (!e) return false;
      if (!e.unlock_stage) return true;
      if (!HC.save.cleared) HC.save.cleared = {};
      HC.save.cleared[e.unlock_stage] = true;
      persist();
      return true;
    },
    // DEBUG ONLY (smoke test): geser endsAt slot (ms relatif ke sekarang;
    // negatif = sudah selesai) untuk simulasi timer offline.
    expeditionSetEndsAt: (slot, ms) => {
      const slots = expeditionSlots();
      if (!slots[slot]) return false;
      slots[slot].endsAt = Date.now() + (ms | 0);
      HC.save.expeditions.slots = slots;
      persist();
      return true;
    },
    // Talent Tree — pohon bakat permanen account-wide (10 Des 2026) —
    // helper untuk smoke test / debug.
    talentNodes: () => talentNodes().map(n => ({ id: n.id, branch: n.branch,
      cost: n.cost, bonus: talentBonusText(n), requires: n.requires || null,
      bought: talentBought(n.id) })),
    talentPoints: () => talentPoints(),
    talentEarned: () => talentEarned(),
    talentSpent: () => talentSpent(),
    talentBonus: () => talentBonus(),
    talentBonusText: () => talentBonusTextTotal(),
    talentStats: (id, party) => talentStats(id, party),
    talentCanBuy: (id) => talentCanBuy(id),
    talentBuy: (id) => talentBuy(id),
    talentBought: (id) => talentBought(id),
    talentAchievementsDone: () => talentAchievementsDone(),
    // DEBUG ONLY (smoke test): buka sumber poin (cleared stage/boss) supaya
    // Talent bisa diuji tanpa memainkan Normal-nya dulu.
    talentUnlock: (stageId) => {
      if (!HC.save.cleared) HC.save.cleared = {};
      HC.save.cleared[stageId] = true;
      HC.save.clearedCount = Object.keys(HC.save.cleared).length;
      persist();
      return talentEarned();
    },
    // Reforging — reroll substat gear (10 Des 2026) — helper untuk
    // smoke test / debug.
    reforgePool: () => reforgePool().map(p => ({ id: p.id, stat: p.stat, kind: p.kind,
      weight: p.weight, chance: reforgePoolChance(p.id) })),
    reforgeRange: (rarity, subId) => reforgeRange(rarity, subId),
    reforgeCost: (uid) => { const inst = HC.save.gearInv.find(g => g.uid === uid); return inst ? reforgeCostFor(inst) : null; },
    reforgeMissing: (uid) => { const inst = HC.save.gearInv.find(g => g.uid === uid); return inst ? reforgeCostMissing(inst) : null; },
    reforgeCan: (uid) => { const inst = HC.save.gearInv.find(g => g.uid === uid); return inst ? reforgeCan(inst) : { ok: false, reason: 'unknown' }; },
    reforge: (uid) => { const inst = HC.save.gearInv.find(g => g.uid === uid); return inst ? doReforge(inst) : { ok: false, reason: 'unknown' }; },
    reforgeSub: (uid) => { const inst = HC.save.gearInv.find(g => g.uid === uid); return inst ? (inst.sub ? { ...inst.sub } : null) : null; },
    reforgeSubText: (uid) => { const inst = HC.save.gearInv.find(g => g.uid === uid); return inst ? gearSubstatText(inst) : ''; },
    reforgeStats: (id, party) => reforgeStats(id, party),
    reforgeText: (id) => heroReforgeText(id),
    reforges: () => (HC.save.stats && HC.save.stats.reforges) || 0,
    // DEBUG ONLY (smoke test): paksa substat tertentu pada satu gear
    // instance (tanpa biaya, tanpa RNG) supaya bukti battle bisa diukur
    // dengan substat yang diketahui persis. Mengganti substat lama.
    reforgeSet: (uid, subId, value) => {
      const inst = HC.save.gearInv.find(g => g.uid === uid);
      if (!inst || !reforgePoolEntry(subId)) return false;
      inst.sub = { id: subId, value: value | 0 };
      persist();
      return true;
    },
    // Labyrinth — penjelajahan labirin bercabang (10 Des 2026) — helper
    // untuk smoke test / debug.
    labyrinth: () => {
      const lb = HC.save && HC.save.labyrinth;
      if (!lb) return null;
      return { date: lb.date, runsToday: lb.runsToday || 0,
        run: lb.run ? { step: lb.run.step, seed: lb.run.seed,
          map: lb.run.map.map(st => ({ step: st.step, floor: st.floor,
            options: st.options.map(o => ({ type: o.type, enemies: o.enemies || null })) })),
          picked: [...lb.run.picked], hp: { ...lb.run.hp },
          collected: { ...lb.run.collected, materials: { ...(lb.run.collected.materials || {}) } } } : null,
        history: (lb.history || []).map(h => ({ ...h })) };
    },
    labyrinthUnlocked: () => labUnlocked(),
    labyrinthStage: (step, nodeIdx) => labStageDef(step, nodeIdx),
    labyrinthBoss: () => labBossDef(),
    labyrinthEntry: () => labEntryCfg(),
    // HP maks hero (reforgeStats: sudah termasuk affinity/talent/substat —
    // heroStats saja TIDAK termasuk affinity, jadi tidak cocok untuk
    // menghitung heal istirahat Labyrinth).
    labyrinthMaxHp: (id) => reforgeStats(id).hp,
    labyrinthStart: () => labStartRun(),
    labyrinthCap: () => labEntryCfg().daily_cap,
    // DEBUG ONLY (smoke test): buka Labyrinth (cleared 1-B = true) supaya
    // Labyrinth bisa diuji tanpa memainkan Normal-nya dulu.
    labyrinthUnlock: () => {
      if (!HC.save.cleared) HC.save.cleared = {};
      HC.save.cleared['1-B'] = true;
      persist();
      return true;
    },
    // DEBUG ONLY (smoke test): atur HP party run aktif (untuk membuktikan
    // HP persist antar battle + istirahat memulihkan). hpMap = {heroId: hp}.
    labyrinthSetHp: (hpMap) => {
      const run = labRun();
      if (!run || !hpMap) return false;
      for (const [id, v] of Object.entries(hpMap)) run.hp[id] = Math.max(1, v | 0);
      persist();
      return true;
    },
    // DEBUG ONLY (smoke test): lompat ke langkah s (0..9) supaya boss
    // akhir bisa diuji tanpa memainkan 9 langkah dulu. Peta tetap yang
    // sudah dibuat (langkah yang dilewati dicatat sebagai 'battle').
    labyrinthJump: (s) => {
      const run = labRun();
      if (!run) return false;
      s = Math.max(0, Math.min(9, s | 0));
      while (run.step < s){ run.picked.push({ step: run.step, type: 'battle' }); run.step++; }
      persist();
      return run.step;
    },
    // v3.6 retention — Upah Peristirahatan / Misi Mingguan / Serbuan Kilat.
    idlePending: () => idlePending(),
    idleClaim: () => doIdleClaim(),
    idleCfg: () => idleCfg(),
    highestStage: () => { const st = highestClearedStage(); return st ? st.id : null; },
    // DEBUG ONLY (smoke test): geser lastSeenAt (ms relatif ke sekarang;
    // negatif = sudah pergi selama itu) untuk simulasi upah offline.
    idleSetLastSeen: (ms) => {
      if (!HC.save.idle) HC.save.idle = { lastSeenAt: Date.now(), lastClaimAt: 0 };
      HC.save.idle.lastSeenAt = Date.now() + (ms | 0);
      persist();
      return HC.save.idle.lastSeenAt;
    },
    weekKey: () => isoWeekKey(new Date()),
    weeklyIds: () => weeklyQuestIds(),
    weeklyDefs: () => weeklyQuestDefs().map(d => ({ id: d.id, name: questName(d.key),
      target: weeklyTarget(d.id), progress: weeklyProgressText(d), done: weeklyDone(d),
      claimed: !!(HC.save.weekly && HC.save.weekly.claimed[d.id]) })),
    weeklyReward: () => weeklyReward(),
    weeklyClaim: (id) => doWeeklyClaim(id),
    sweep: (id, times, hard) => doSweep(id, times, hard),
    sweepPreview: (id, hard) => {
      const st = stageDef(id);
      if (!st) return null;
      if (hard){
        const rw = hardRewardFor(hardStageDef(st));
        return { cost: stageEnergyCost(hardStageDef(st)), gold: rw.gold, gems: rw.gems, xp: rw.xp,
          materials: craftDropForStage(Object.assign({}, st, { hard: false })) };
      }
      return { cost: stageEnergyCost(st), gold: st.gold_reward, gems: st.gems_reward, xp: st.xp_reward,
        materials: craftDropForStage(st) };
    },
    // v3.6 B — Retak Mahkota + Resonansi Elemen + Estafet Fajar.
    reactions: () => reactionsData().map(r => ({ id: r.id, name: reactionName(r),
      a: r.a_el, b: r.b_el, kind: r.kind, strong_trigger: r.strong_trigger || null,
      mult_strong: r.mult_strong || null, mult_weak: r.mult_weak || null,
      area_mult: r.area_mult || null, mult: r.mult || null, heal_pct: r.heal_pct || null,
      desc: reactionDesc(r) })),
    reactionFor: (a, b) => { const r = reactionFor(a, b); return r ? { id: r.id, name: reactionName(r), kind: r.kind } : null; },
    enemyShield: (id) => { const e = enemyDef(id); return e ? { shield: enemyShieldMax(e), weaknesses: enemyWeaknesses(e) } : null; },
    bestiary: () => (HC.save && HC.save.bestiary) ? JSON.parse(JSON.stringify(HC.save.bestiary)) : {},
    combatFlags: () => ({ ...HC.combatFlags }),
    // DEBUG ONLY (smoke test / A-B balance): matikan sebagian sistem
    // combat baru untuk mengukur baseline v3.5 dalam build yang sama.
    // { breaks, reactions, estafet } — default semua true.
    setCombatFlags: (f) => { Object.assign(HC.combatFlags, f || {}); return { ...HC.combatFlags }; },
    breakState: () => {
      const s = game.scene.getScene('Battle');
      if (!s || !s.sys.isActive()) return null;
      return s.enemies.map(e => ({ id: e.id, name: e.name, hp: e.hp, maxHp: e.maxHp,
        shieldCur: e.shieldCur, shieldMax: e.shieldMax, weaknesses: [...(e.weaknesses || [])],
        knownWeak: bestiaryKnownWeak(e.id), cracked: !!e.cracked,
        skipTurn: e.fx.skipTurn || null }));
    },
    auraState: () => {
      const s = game.scene.getScene('Battle');
      if (!s || !s.sys.isActive()) return null;
      return s.enemies.map(e => ({ id: e.id, name: e.name,
        aura: e.aura ? { el: e.aura.el, turns: e.aura.turns } : null }));
    },
    estafetState: () => {
      const s = game.scene.getScene('Battle');
      if (!s || !s.sys.isActive()) return null;
      return { usedThisRound: !!s.estafetUsed, round: s.round,
        weakHit: !!s._weakHit, crack: !!s._crack,
        acted: [...(s.actedThisRound || [])],
        allies: s.heroes.map(h => ({ id: h.id, name: h.name, hp: h.hp,
          estafetDmg: h.fx ? (h.fx.estafetDmg || 0) : 0 })) };
    },
    // D7: status watchdog anti-macet battle (objek live — trips naik tiap
    // kali watchdog memulihkan battle yang macet).
    watchdog: HC.watchdog,
    hc3d: () => (window.HC3D ? HC3D.debug() : null),
    battle: () => {
      const s = game.scene.getScene('Battle');
      if (!s || !s.sys.isActive()) return null;
      return { over: s.over, round: s.round, burst: Math.round(s.burst),
        current: s.current ? s.current.name : null,
        heroes: s.heroes.map(h => ({ name: h.name, hp: h.hp, mp: h.mp,
          maxHp: h.maxHp, atk: h.atk, def: h.def, spd: h.spd, crit: h.crit,
          affinity: h.affinity ? h.affinity.id : null,
          inherited: h.inherited ? { from: h.inherited.fromId,
            skill: h.skills[h.inherited.idx] ? h.skills[h.inherited.idx].id : null,
            // §24.9: 1×/battle — false sebelum dipakai, true sesudahnya.
            used: !!h.inheritedUsed } : null })),
        enemies: s.enemies.map(e => ({ name: e.name, hp: e.hp,
          shieldCur: e.shieldCur, shieldMax: e.shieldMax, cracked: !!e.cracked,
          aura: e.aura ? { el: e.aura.el, turns: e.aura.turns } : null,
          skipTurn: e.fx.skipTurn || null })),
        estafetUsed: !!s.estafetUsed, weakHit: !!s._weakHit, crack: !!s._crack,
        bondPassivesUsed: [...(s.bondPassiveUsed || [])],
        bondPassiveLast: s._bondPassiveLast || null };
    },
    newGame: () => { HC.save = newSave(); persist(); return HC.save; },
  };
})();
