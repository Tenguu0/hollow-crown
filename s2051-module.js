
/* ===== Scan 20:51 (17 Des 2026): Serangan Balik+Susulan anti-loop,
   Jejak Rantai, Pengawal Mahkota, Medan Mahkota, Arsip Permainan.
   Lokal v828, belum deploy. State arsip di save.crown.s2051.
   Gerbang QC 113-115: label bentuk+angka, cap anti-loop, medan
   terbaca di formasi dan sama di battle. ===== */
function s2051_id(){ return HC.lang === 'id'; }
function s2051_t(id, en){ return s2051_id() ? id : en; }
function s2051_hash(str){ let h = 2166136261; const s = String(str);
  for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h); }
function s2051_state(){
  const c = crownEnsure();
  if (!c.s2051 || typeof c.s2051 !== 'object') c.s2051 = {};
  const s = c.s2051;
  if (!s.archive || typeof s.archive !== 'object') s.archive = {};
  for (const k of ['cards','dice','lore','chest']){
    if (!s.archive[k] || typeof s.archive[k] !== 'object')
      s.archive[k] = { plays:0, best:0, claimed:false };
  }
  if (!s.stats || typeof s.stats !== 'object')
    s.stats = { counter:0, followup:0, guardian:0, jejakMax:0, forced:0 };
  return s;
}
/* Pola resmi per hero (deterministik, bukan semua hero):
   balas = Guardian/Attacker/Swordsman terpilih; susulan =
   Rogue terpilih; penjaga = Guardian/Support terpilih. */
function s2051_pattern(heroId){
  const h = heroDef(heroId); if (!h) return null;
  const cls = h.class, n = s2051_hash('s2051|' + heroId) % 3;
  if ((cls === 'Guardian' || cls === 'Attacker' || cls === 'Swordsman') && n !== 2) return 'balas';
  if (cls === 'Rogue' && n !== 2) return 'susulan';
  if ((cls === 'Guardian' || cls === 'Support') && n === 2) return 'penjaga';
  return null;
}
function s2051_patternLabel(p){
  return { balas: s2051_t('Balas Duri','Thorn Counter'),
    susulan: s2051_t('Susulan','Follow-up'),
    penjaga: s2051_t('Penjaga','Guardian') }[p] || '';
}
/* ---- Medan Mahkota: 2 slot per chapter, permanen per tempat ---- */
const S2051_MEDAN = [
  { id:'duri', name_id:'Tanah Duri', name_en:'Thorn Ground', color:0x7fb069,
    desc_id:'Hero Thorn Court ATK +15%; penyerang slot ini kena duri 5.',
    desc_en:'Thorn Court heroes ATK +15%; attackers of this slot take 5 thorn damage.' },
  { id:'api', name_id:'Api Jiwa', name_en:'Soulfire Ground', color:0xe07a4a,
    desc_id:'Skill api +15%; skill air -10%.',
    desc_en:'Fire skills +15%; water skills -10%.' },
  { id:'senja', name_id:'Bayangan Senja', name_en:'Dusk Shadow', color:0x8a7fd6,
    desc_id:'Hero Rogue mendapat Bayangan ronde pertama.',
    desc_en:'Rogue heroes gain Shadow on round one.' },
  { id:'fajar', name_id:'Cahaya Fajar', name_en:'Dawnlight Ground', color:0xd9b36c,
    desc_id:'Skill cahaya +15%; skill bayangan -10%.',
    desc_en:'Light skills +15%; shadow skills -10%.' },
  { id:'beku', name_id:'Tanah Beku', name_en:'Frost Ground', color:0x7dd3fc,
    desc_id:'Skill air +15%; skill api -10%.',
    desc_en:'Water skills +15%; fire skills -10%.' },
  { id:'kabut', name_id:'Kabut Hollow', name_en:'Hollow Mist', color:0xb39ddb,
    desc_id:'Skill bayangan/void +15%; skill cahaya -10%.',
    desc_en:'Shadow/void skills +15%; light skills -10%.' },
];
function s2051_chapterOf(stage){
  if (!stage) return 1;
  if (stage.chapter) return stage.chapter;
  const m = String(stage.id || '').match(/^(\d+)-/);
  if (m) return parseInt(m[1], 10);
  if (String(stage.id || '').indexOf('F-') === 0) return 18;
  return 1;
}
function s2051_medanForChapter(ch){
  const c = Math.max(1, ch || 1);
  const a = S2051_MEDAN[(c - 1) % S2051_MEDAN.length];
  const b = S2051_MEDAN[(c + 2) % S2051_MEDAN.length];
  return [ { slot: c % 4, medan:a }, { slot: (c + 2) % 4, medan:b } ];
}
function s2051_medanName(m){ return s2051_id() ? m.name_id : m.name_en; }
function s2051_medanDesc(m){ return s2051_id() ? m.desc_id : m.desc_en; }
function s2051_nextChapter(){
  try {
    const st = allStages().find(s => s && s.id && !HC.save.cleared[s.id] && !s.hero_chapter);
    return st ? s2051_chapterOf(st) : 1;
  } catch(e){ return 1; }
}
function s2051_formationMedan(scene, land, W, H, slotPos){
  const ch = s2051_nextChapter();
  const list = s2051_medanForChapter(ch);
  const slots = formationSlots();
  list.forEach(({ slot, medan }) => {
    const p = slotPos[slot]; if (!p) return;
    const g = scene.add.graphics().setDepth(3).setName('s2051-medan-floor-' + slot);
    g.fillStyle(medan.color, 0.20); g.fillEllipse(p.x, p.y + 62, 132, 26);
    g.fillStyle(medan.color, 0.10); g.fillEllipse(p.x, p.y + 62, 168, 34);
    const heroId = slots[slot];
    const t = uiText(scene, p.x, p.y + 82,
      s2051_medanName(medan) + (heroId ? ' · ' + (heroDef(heroId) || {}).name : ''),
      11, COLORS.goldLight, { origin:0.5, fontStyle:'bold',
        wordWrap:{ width:150 }, align:'center' });
    t.setName('s2051-medan-label-' + slot); t.setDepth(30);
    t.setShadow(0, 2, '#000', 4, true, true);
  });
  const head = uiText(scene, land ? 345 : W / 2, land ? H - 42 : 122,
    s2051_t('Medan Chapter ' + ch + ': ', 'Chapter ' + ch + ' ground: ')
    + list.map(x => s2051_t('slot ','slot ') + (x.slot + 1) + ' '
      + s2051_medanName(x.medan) + ' (' + s2051_medanDesc(x.medan) + ')').join(' · '),
    10.5, COLORS.textDim, { origin:0.5, wordWrap:{ width: land ? 620 : W - 36 },
      align:'center' });
  head.setName('s2051-medan-head'); head.setDepth(30);
  head.setShadow(0, 2, '#000', 4, true, true);
}
/* ---- Battle init / ronde / akhir giliran ---- */
function s2051_battleInit(scene){
  scene._s2051Log = [];
  scene._s2051Queue = [];
  const ch = s2051_chapterOf(scene.stage);
  scene._s2051Chapter = ch;
  scene._s2051Medan = (scene.stage && (scene.stage.arena || scene.stage.training))
    ? [] : s2051_medanForChapter(ch);
  for (const u of scene.units){
    u._s2051Pattern = (u.hero || u.side === 'hero') ? s2051_pattern(u.id) : null;
    u._s2051UsedRound = -1;
    u._s2051GuardReadyRound = 0;
    u._jejak = 0;
    u._s2051Medan = null;
  }
  for (const { slot, medan } of scene._s2051Medan){
    const u = scene.heroes.find(h => h.slot === slot);
    if (!u) continue;
    u._s2051Medan = medan;
    if (medan.id === 'duri' && typeof loreField === 'function'
        && /thorn/i.test(loreField(u.id, 'faction') || ''))
      u.atk = Math.round(u.atk * 1.15);
    if (medan.id === 'senja' && u.hero && u.hero.class === 'Rogue')
      u.fx.bayangan = 2;
  }
  if (scene._s2051Medan.length){
    const msg = s2051_t('Medan Chapter ' + ch + ': ', 'Chapter ' + ch + ' ground: ')
      + scene._s2051Medan.map(x => s2051_t('slot ','slot ') + (x.slot + 1)
        + ' ' + s2051_medanName(x.medan)).join(' · ');
    scene._s2051Log.push(msg);
    if (scene.setLog) scene.setLog(msg);
  }
  const hardBoss = scene.enemies.find(e => e.boss && scene.stage && scene.stage.hard);
  if (hardBoss) hardBoss._jejakImmune = true;
}
function s2051_roundReset(scene){
  for (const e of scene.enemies) e._jejak = 0;
  scene._s2051LastHit = null;
}
function s2051_endTurn(scene, u){
  if (!u || !u.fx) return;
  for (const k of ['kawal','bayangan']){
    if (u.fx[k] && typeof u.fx[k] === 'number'){
      u.fx[k]--; if (u.fx[k] <= 0) delete u.fx[k];
    }
  }
  if (u.fx.tantangan){
    u.fx.tantangan.turns--;
    if (u.fx.tantangan.turns <= 0) delete u.fx.tantangan;
  }
}
/* ---- Pengawal: prioritas Kawal > Tantangan > Bayangan ---- */
function s2051_pickEnemyTarget(scene, enemy, preferred){
  const alive = scene.heroes.filter(h => scene.alive(h));
  if (!alive.length) return null;
  const kawal = alive.find(h => h.fx && h.fx.kawal);
  if (kawal){
    if (!preferred || preferred.uid !== kawal.uid)
      scene._s2051Forced = { kind:'kawal', target:kawal, enemy };
    return kawal;
  }
  const tan = enemy && enemy.fx && enemy.fx.tantangan
    ? alive.find(h => h.uid === enemy.fx.tantangan.uid) : null;
  if (tan){
    if (!preferred || preferred.uid !== tan.uid)
      scene._s2051Forced = { kind:'tantangan', target:tan, enemy };
    return tan;
  }
  let pool = alive.filter(h => !(h.fx && h.fx.bayangan));
  if (!pool.length) pool = alive;
  if (preferred && pool.some(h => h.uid === preferred.uid)) return preferred;
  const front = pool.filter(h => h.row === 'front');
  const use = front.length ? front : pool;
  return use[Math.floor(Math.random() * use.length)];
}
function s2051_forcedLog(scene, enemy, target){
  const f = scene._s2051Forced;
  if (!f || !target || f.target.uid !== target.uid) return;
  scene._s2051Forced = null;
  s2051_state().stats.forced++;
  const label = f.kind === 'kawal'
    ? s2051_t('terkawal menyerang ', 'escorted to attack ')
    : s2051_t('terprovokasi menyerang ', 'provoked to attack ');
  scene.setLog(enemy.name + ' ' + label + target.name + '!');
  scene.floatText(target, f.kind === 'kawal'
    ? s2051_t('KAWAL','ESCORT') : s2051_t('TANTANGAN','PROVOKE'), '#7dd3fc');
  scene._s2051Log.push(enemy.name + ' ' + label + target.name);
}
function s2051_replan(scene){ if (typeof crownPlanIntents === 'function') crownPlanIntents(scene); }
function s2051_onGuard(scene, u){
  if (u._s2051Pattern === 'penjaga' || (u.hero && u.hero.class === 'Guardian')){
    u.fx.kawal = 2;
    scene.floatText(u, s2051_t('KAWAL','ESCORT'), '#7dd3fc');
    scene.setLog(u.name + s2051_t(': Kawal — serangan tunggal musuh dipaksa ke dirinya (prioritas tertinggi).',
      ': Escort — enemy single attacks are forced onto them (highest priority).'));
    scene._s2051Log.push(u.name + ' Kawal');
    s2051_replan(scene);
  }
}
function s2051_onSkill(scene, hero, i, target){
  const sk = hero.skills[i]; if (!sk) return;
  const cls = hero.hero && hero.hero.class;
  if (cls === 'Guardian' && ['shieldSelf','buffDefSelf','shieldAll','ward'].includes(sk.type)){
    for (const e of scene.enemies) if (scene.alive(e))
      e.fx.tantangan = { uid: hero.uid, turns: 2 };
    scene.floatText(hero, s2051_t('TANTANGAN','PROVOKE'), '#ffb300');
    scene._s2051Log.push(hero.name + ' Tantangan');
    s2051_replan(scene);
  }
  if (sk.type === 'evasionSelf' && cls === 'Rogue'){
    hero.fx.bayangan = 2;
    scene.floatText(hero, s2051_t('BAYANGAN','SHADOW'), '#b39ddb');
    scene._s2051Log.push(hero.name + ' Bayangan');
    s2051_replan(scene);
  }
  if (sk.type === 'evasion' && (cls === 'Support' || cls === 'Rogue')){
    for (const h of scene.heroes) if (scene.alive(h)) h.fx.bayangan = 2;
    scene._s2051Log.push(hero.name + ' Bayangan party');
    s2051_replan(scene);
  }
}
/* ---- Jejak + Medan damage multiplier (jujur di ramalan) ---- */
function s2051_damageMult(scene, att, def, el, opts){
  let m = 1;
  if (att.side === 'hero' && def.side === 'enemy' && !def._jejakImmune){
    const stacks = Math.min(10, def._jejak || 0);
    const per = (att.hero && att.hero.class === 'Support') ? 0.07 : 0.05;
    m *= 1 + stacks * per;
  }
  if (att.side === 'hero' && att._s2051Medan && el){
    const id = att._s2051Medan.id;
    if (id === 'api') m *= el === 'fire' ? 1.15 : el === 'water' ? 0.90 : 1;
    if (id === 'fajar') m *= el === 'light' ? 1.15 : el === 'shadow' ? 0.90 : 1;
    if (id === 'beku') m *= el === 'water' ? 1.15 : el === 'fire' ? 0.90 : 1;
    if (id === 'kabut') m *= (el === 'shadow' || el === 'void') ? 1.15 : el === 'light' ? 0.90 : 1;
  }
  return m;
}
function s2051_jejakLabel(def){
  if (def._jejakImmune) return s2051_t('JEJAK KEBAL','TRACE IMMUNE');
  const n = Math.min(10, def._jejak || 0);
  return n > 0 ? s2051_t('JEJAK x','TRACE x') + n + ' +' + (n * 5) + '%' : '';
}
/* ---- Serangan di luar giliran: antrean + cap anti-loop ---- */
function s2051_reactionAttack(scene, actor, target, mult, kind){
  if (!scene.alive(actor) || !scene.alive(target) || scene.over) return;
  actor._s2051UsedRound = scene.round;
  const label = s2051_patternLabel(kind === 'guardian' ? 'penjaga' : actor._s2051Pattern);
  scene.setLog(actor.name + ': ' + label + ' → ' + target.name + '!');
  scene.floatText(actor, label.toUpperCase(), '#7ee081');
  scene._s2051Log.push(actor.name + ' ' + label + ' -> ' + target.name
    + ' (round ' + scene.round + ')');
  if (scene.setPose) scene.setPose(actor, 'atk', 600);
  scene.time.delayedCall(280, () => {
    if (scene.over || !scene.alive(actor) || !scene.alive(target)) return;
    scene.dealDamage(actor, target, mult, actor.el, 0, true,
      { noCounter:true, s2051Reaction:true, noReaction:true });
    scene.render();
    if (scene.checkEnd) scene.checkEnd();
  });
}
function s2051_afterDamage(scene, att, def, dmg, opts, crit){
  opts = opts || {};
  scene._s2051LastHit = { att, def, dmg, crit: !!crit,
    killed: def.hp <= 0, round: scene.round };
  if (dmg <= 0 || scene.over) return;
  /* Jejak: hit hero ke musuh menaikkan stack sesudah damage dihitung. */
  if (att.side === 'hero' && def.side === 'enemy' && !opts.s2051Reaction){
    if (!def._jejakImmune && scene.alive(def)){
      const before = def._jejak || 0;
      def._jejak = Math.min(10, before + 1 + (opts.jejakExtra || 0));
      const st = s2051_state().stats;
      st.jejakMax = Math.max(st.jejakMax, def._jejak);
      if (def._jejak > before)
        scene.floatText(def, s2051_jejakLabel(def), '#f0c75e');
    }
  }
  /* Medan duri: penyerang slot duri kena 5 (tidak memicu reaksi). */
  if (def.side === 'hero' && def._s2051Medan && def._s2051Medan.id === 'duri'
      && att.side === 'enemy' && scene.alive(att) && !opts.aoe){
    att.hp = Math.max(0, att.hp - 5);
    if (att.hp <= 0 && att.side === 'hero') att.fell = true;
    scene.floatText(att, s2051_t('DURI -5','THORN -5'), '#7fb069');
    scene._s2051Log.push('Medan duri -> ' + att.name + ' -5');
  }
  if (opts.s2051Reaction || opts.noCounter || opts.aoe) return;
  if (att.side === def.side) return;
  /* Balas Duri: yang diserang membalas serangan tunggal. */
  if (def._s2051Pattern === 'balas' && scene.alive(def) && scene.alive(att)
      && def._s2051UsedRound !== scene.round){
    s2051_state().stats.counter++;
    s2051_reactionAttack(scene, def, att, 0.65, 'counter');
    return;
  }
  /* Penjaga: sekutu diserang, cooldown 2 ronde. */
  if (def.side === 'hero' && att.side === 'enemy'){
    const g = scene.heroes.find(h => h.uid !== def.uid && scene.alive(h)
      && h._s2051Pattern === 'penjaga'
      && h._s2051UsedRound !== scene.round
      && scene.round >= (h._s2051GuardReadyRound || 0));
    if (g && scene.alive(att)){
      g._s2051GuardReadyRound = scene.round + 2;
      s2051_state().stats.guardian++;
      s2051_reactionAttack(scene, g, att, 0.60, 'guardian');
    }
  }
}
function s2051_maybeFollowup(scene, hero, skillIdx, done){
  const last = scene._s2051LastHit;
  const ok = skillIdx === 0 && hero._s2051Pattern === 'susulan'
    && hero._s2051UsedRound !== scene.round && scene.alive(hero)
    && last && last.att === hero && last.round === scene.round
    && (last.killed || last.crit);
  if (!ok){ done(); return; }
  const target = (last.def && scene.alive(last.def)) ? last.def
    : scene.enemies.find(e => scene.alive(e));
  if (!target){ done(); return; }
  s2051_state().stats.followup++;
  s2051_reactionAttack(scene, hero, target, 0.70, 'followup');
  scene.time.delayedCall(620, () => { if (!scene.over) done(); });
}
/* ---- Label status battle (bentuk kata + angka, bukan warna saja) ---- */
function s2051_fxLabels(u, fx){
  if (u.fx && u.fx.kawal) fx.push(s2051_t('KAWAL','ESCORT'));
  if (u.fx && u.fx.bayangan) fx.push(s2051_t('BAYANGAN','SHADOW'));
  if (u.fx && u.fx.tantangan) fx.push(s2051_t('TANTANGAN','PROVOKE'));
  if (u.side === 'enemy'){
    const j = s2051_jejakLabel(u); if (j) fx.push(j);
  }
  if (u._s2051Pattern && u._s2051UsedRound !== (window.__hcRound || -1))
    fx.push(s2051_patternLabel(u._s2051Pattern).toUpperCase());
  if (u._s2051Medan) fx.push(s2051_medanName(u._s2051Medan).toUpperCase());
}
function s2051_statusEntries(u){
  const out = [];
  if (u.fx && u.fx.kawal) out.push({ icon:'crown-intent-guard',
    name:s2051_t('Kawal','Escort'), turns:u.fx.kawal,
    desc:s2051_t('Serangan tunggal musuh dipaksa ke hero ini. Prioritas: Kawal > Tantangan > Bayangan.',
      'Enemy single attacks are forced here. Priority: Escort > Provoke > Shadow.') });
  if (u.fx && u.fx.bayangan) out.push({ icon:'crown-intent-guard',
    name:s2051_t('Bayangan','Shadow'), turns:u.fx.bayangan,
    desc:s2051_t('Tidak dipilih serangan tunggal selama sekutu lain hidup. AoE tetap kena.',
      'Not chosen by single attacks while allies live. AoE still hits.') });
  if (u.fx && u.fx.tantangan) out.push({ icon:'crown-intent-attack',
    name:s2051_t('Tantangan','Provoke'), turns:u.fx.tantangan.turns,
    desc:s2051_t('Musuh ini menyerang penantang. Prioritas di bawah Kawal.',
      'This enemy attacks the provoker. Priority below Escort.') });
  if (u.side === 'enemy' && (u._jejak || 0) > 0) out.push({ icon:'crown-intent-ult',
    name:s2051_jejakLabel(u), turns:u._jejak,
    desc:s2051_t('Hit berikutnya +5% per Jejak (Support +7%), maks 10, reset tiap ronde.',
      'Next hit +5% per Trace (Support +7%), max 10, resets each round.') });
  if (u._s2051Medan) out.push({ icon:'crown-intent-buff',
    name:s2051_medanName(u._s2051Medan), turns:1,
    desc:s2051_medanDesc(u._s2051Medan) });
  if (u._s2051Pattern) out.push({ icon:'crown-intent-attack',
    name:s2051_patternLabel(u._s2051Pattern), turns:1,
    desc:s2051_t('Maks 1 serangan di luar giliran per ronde; tidak memicu reaksi lain.',
      'Max 1 off-turn attack per round; never triggers another reaction.') });
  return out;
}
/* ---- Arsip Permainan Istana ---- */
function s2051_archiveReward(key, score){
  const a = s2051_state().archive[key];
  a.plays++; a.best = Math.max(a.best, score || 0);
  let reward = '';
  if (!a.claimed && score > 0){
    a.claimed = true;
    HC.save.gold += 200;
    if (HC.save.stats) HC.save.stats.goldEarned += 200;
    reward = s2051_t('Achievement arsip sekali: +200 gold.','One-time archive achievement: +200 gold.');
  }
  persist();
  return reward;
}
function s2051_showArchive(scene, view){
  view = view || 'home';
  const ov = s1851_overlay(scene, 's2051-archive',
    s2051_t('Arsip Permainan Istana','Palace Game Archive'));
  const { px, py, pw, ph } = ov;
  const st = s2051_state().archive;
  const games = [
    { key:'cards', name:s2051_t('Kartu Mahkota 3x3','Crown Cards 3x3'),
      desc:s2051_t('Mini-game kartu hero. Skor terbaik = kemenangan NPC tertinggi yang pernah dicapai.',
        'Hero card mini-game. Best score tracks your table wins.') },
    { key:'dice', name:s2051_t('Papan Dadu Istana','Palace Dice Board'),
      desc:s2051_t('Balapan dadu 20 petak melawan Pelayan. Skor = petak akhir kamu.',
        'Dice race over 20 tiles against the Servant. Score is your final tile.') },
    { key:'lore', name:s2051_t('Tebak Lore Hero','Hero Lore Quiz'),
      desc:s2051_t('5 soal class/elemen/faksi hero. Skor = jawaban benar.',
        '5 questions on hero class/element/faction. Score is correct answers.') },
    { key:'chest', name:s2051_t('Peti Harta Arsip','Archive Treasure Chest'),
      desc:s2051_t('Pilih 1 dari 3 peti, 3 ronde. Skor = poin harta terkumpul. Tanpa taruhan.',
        'Pick 1 of 3 chests, 3 rounds. Score is treasure points. No wagering.') },
  ];
  if (view === 'home'){
    s1851_txt(scene, ov, px + 26, py + 52,
      s2051_t('Mini-game event lama tidak hilang: main kapan saja tanpa energy. Hadiah hanya achievement sekali per permainan, sesudah itu skor terbaik saja — bukan farm.',
        'Past event mini-games stay playable forever, no energy. Rewards are a one-time achievement per game, then best score only — no farming.'),
      13, COLORS.textDim, { wordWrap:{ width: pw - 52 } })
      .setName('s2051-archive-note');
    const cols = ov.land ? 2 : 1;
    const cw = (pw - 52 - (cols - 1) * 14) / cols;
    const chh = ov.land ? 128 : 104;
    games.forEach((g, i) => {
      const x = px + 26 + (i % cols) * (cw + 14);
      const y = py + 104 + Math.floor(i / cols) * (chh + 12);
      const panel = uiPanel(scene, x, y, cw, chh, 0x17121f, 0.97);
      panel.setName('s2051-archive-panel-' + g.key); ov.c.add(panel);
      s1851_txt(scene, ov, x + 18, y + 12, g.name, 16, COLORS.goldLight,
        { fontStyle:'bold' }).setName('s2051-archive-name-' + g.key);
      s1851_txt(scene, ov, x + 18, y + 38, g.desc, 12, COLORS.textDim,
        { wordWrap:{ width: cw - 150 } });
      const a = st[g.key];
      s1851_txt(scene, ov, x + 18, y + chh - 30,
        s2051_t('Main ','Plays ') + a.plays + s2051_t(' · Terbaik ',' · Best ')
        + a.best + (a.claimed ? s2051_t(' · achievement sudah',' · achievement done')
          : s2051_t(' · achievement +200 gold',' · achievement +200 gold')),
        12, COLORS.text, { fontStyle:'bold' })
        .setName('s2051-archive-best-' + g.key);
      const b = s1851_btn(scene, ov, x + cw - 62, y + chh / 2, 104, 44,
        s2051_t('Main','Play'), () => {
          if (g.key === 'cards'){
            const wins = Object.values(s1851_state().cards.wins || {})
              .reduce((s2, n) => s2 + n, 0);
            s2051_archiveReward('cards', Math.max(1, wins));
            s1851_showCards(scene, 'home');
          } else s2051_showArchive(scene, g.key);
        }, { fontSize:14 });
      b.setName('s2051-archive-play-' + g.key);
    });
    return;
  }
  const back = s1851_btn(scene, ov, px + 86, py + ph - 34, 150, 42,
    s2051_t('Kembali','Back'), () => s2051_showArchive(scene, 'home'), { fontSize:13 });
  back.setName('s2051-archive-back');
  if (view === 'dice'){
    if (!scene._s2051dice || scene._s2051dice.done)
      scene._s2051dice = { you:0, npc:0, turn:0, done:false, msg:'' };
    const d = scene._s2051dice;
    s1851_txt(scene, ov, px + 26, py + 56,
      s2051_t('Papan Dadu Istana — capai petak 20 duluan. Lempar dadu, Pelayan ikut melempar.',
        'Palace Dice Board — reach tile 20 first. Roll, then the Servant rolls.'),
      13, COLORS.textDim, { wordWrap:{ width: pw - 52 } });
    for (let i = 0; i < 20; i++){
      const cols = 10, cw2 = Math.min(64, (pw - 80) / cols);
      const x = px + 40 + (i % cols) * cw2, y = py + 130 + Math.floor(i / cols) * 74;
      const g2 = scene.add.graphics(); ov.c.add(g2);
      g2.fillStyle(i === 19 ? 0x3a2a12 : 0x17121f, 0.95);
      g2.fillRoundedRect(x, y, cw2 - 6, 58, 8);
      g2.lineStyle(1, 0xc9a24d, 0.45); g2.strokeRoundedRect(x, y, cw2 - 6, 58, 8);
      s1851_txt(scene, ov, x + (cw2 - 6) / 2, y + 8, String(i + 1), 12,
        COLORS.textDim, { origin:0.5, fontStyle:'bold' });
      if (d.you === i + 1) s1851_txt(scene, ov, x + (cw2 - 6) / 2, y + 28,
        s2051_t('KAMU','YOU'), 11, '#7ee081', { origin:0.5, fontStyle:'bold' })
        .setName('s2051-dice-you');
      if (d.npc === i + 1) s1851_txt(scene, ov, x + (cw2 - 6) / 2, y + 44,
        s2051_t('PELAYAN','SERVANT'), 10, '#ff9a9a', { origin:0.5, fontStyle:'bold' })
        .setName('s2051-dice-npc');
    }
    s1851_txt(scene, ov, px + 26, py + 292,
      d.msg || s2051_t('Kamu di petak ','You are on tile ') + d.you
        + s2051_t(' · Pelayan di petak ',' · Servant on tile ') + d.npc,
      14, COLORS.text, { fontStyle:'bold', wordWrap:{ width: pw - 52 } })
      .setName('s2051-dice-msg');
    const roll = s1851_btn(scene, ov, px + pw / 2, py + ph - 34, 220, 44,
      d.done ? s2051_t('Main Lagi','Play Again') : s2051_t('Lempar Dadu','Roll Dice'),
      () => {
        if (d.done){ scene._s2051dice = null; s2051_showArchive(scene, 'dice'); return; }
        const r1 = 1 + Math.floor(Math.random() * 6);
        d.you = Math.min(20, d.you + r1); d.turn++;
        let msg = s2051_t('Kamu melempar ','You rolled ') + r1
          + s2051_t(' → petak ',' → tile ') + d.you + '. ';
        if (d.you >= 20){
          d.done = true;
          msg += s2051_t('MENANG! ','YOU WIN! ') + s2051_archiveReward('dice', 20);
        } else {
          const r2 = 1 + Math.floor(Math.random() * 6);
          d.npc = Math.min(20, d.npc + r2);
          msg += s2051_t('Pelayan melempar ','Servant rolled ') + r2
            + s2051_t(' → petak ',' → tile ') + d.npc + '.';
          if (d.npc >= 20){
            d.done = true;
            msg += ' ' + s2051_t('Pelayan menang. Skor kamu ','Servant wins. Your score ')
              + d.you + '. ' + s2051_archiveReward('dice', d.you);
          }
        }
        d.msg = msg;
        s2051_showArchive(scene, 'dice');
      }, { fontSize:14 });
    roll.setName('s2051-dice-roll');
    return;
  }
  if (view === 'lore'){
    if (!scene._s2051lore || scene._s2051lore.done){
      const pool = HC.heroes.filter(h => h && h.class && h.element);
      const qs = [];
      const used = new Set();
      while (qs.length < 5 && used.size < pool.length){
        const h = pool[Math.floor(Math.random() * pool.length)];
        if (used.has(h.id)) continue;
        used.add(h.id);
        const kind = qs.length % 3;
        let q, answer, options;
        if (kind === 0){ q = h.name + s2051_t(' class-nya apa?',' — what class?');
          answer = h.class;
          options = [...new Set([h.class, ...pool.map(x => x.class)
            .filter(c => c !== h.class).slice(0, 8)])].slice(0, 4);
        } else if (kind === 1){ q = h.name + s2051_t(' elemennya apa?',' — what element?');
          answer = ELEM_NAME[h.element] || h.element;
          options = [...new Set([answer, ...Object.values(ELEM_NAME)
            .filter(c => c !== answer)])].slice(0, 4);
        } else { const fac = (typeof loreField === 'function' && loreField(h.id,'faction')) || h.class;
          q = h.name + s2051_t(' dari faksi/kelompok apa?',' — which faction/group?');
          answer = fac;
          options = [...new Set([fac, 'Thorn Court','Dawn Archive','Ember Court','Frostmere']
            .filter(c => c !== fac))].slice(0, 4);
        }
        options.sort(() => Math.random() - 0.5);
        qs.push({ q, answer, options });
      }
      scene._s2051lore = { qs, i:0, score:0, done:false, msg:'' };
    }
    const L = scene._s2051lore;
    if (L.i >= L.qs.length){
      L.done = true;
      s1851_txt(scene, ov, px + 26, py + 70,
        s2051_t('Selesai! Skor ','Done! Score ') + L.score + '/5. '
        + (L.reward || (L.reward = s2051_archiveReward('lore', L.score))),
        16, COLORS.goldLight, { fontStyle:'bold', wordWrap:{ width: pw - 52 } })
        .setName('s2051-lore-result');
      const again = s1851_btn(scene, ov, px + pw / 2, py + ph - 34, 220, 44,
        s2051_t('Main Lagi','Play Again'),
        () => { scene._s2051lore = null; s2051_showArchive(scene, 'lore'); },
        { fontSize:14 });
      again.setName('s2051-lore-again');
      return;
    }
    const q = L.qs[L.i];
    s1851_txt(scene, ov, px + 26, py + 56,
      s2051_t('Soal ','Question ') + (L.i + 1) + '/5 · '
      + s2051_t('Skor ','Score ') + L.score, 13, COLORS.textDim)
      .setName('s2051-lore-progress');
    s1851_txt(scene, ov, px + 26, py + 92, q.q, 19, COLORS.text,
      { fontStyle:'bold', wordWrap:{ width: pw - 52 } }).setName('s2051-lore-q');
    if (L.msg) s1851_txt(scene, ov, px + 26, py + 132, L.msg, 13, '#7ee081',
      { fontStyle:'bold' }).setName('s2051-lore-msg');
    q.options.forEach((opt, i) => {
      const b = s1851_btn(scene, ov, px + pw / 2, py + 190 + i * 58,
        Math.min(460, pw - 80), 46, opt, () => {
          if (opt === q.answer){ L.score++; L.msg = s2051_t('Benar!','Correct!'); }
          else L.msg = s2051_t('Salah — jawabannya ','Wrong — answer: ') + q.answer;
          L.i++;
          s2051_showArchive(scene, 'lore');
        }, { fontSize:14 });
      b.setName('s2051-lore-opt-' + i);
    });
    return;
  }
  if (view === 'chest'){
    if (!scene._s2051chest || scene._s2051chest.done)
      scene._s2051chest = { round:0, score:0, done:false, msg:'', values:null };
    const C = scene._s2051chest;
    if (!C.values) C.values = [0,1,2].map(() =>
      [10,20,30,50,80][Math.floor(Math.random() * 5)]);
    s1851_txt(scene, ov, px + 26, py + 56,
      s2051_t('Peti Harta Arsip — ronde ','Archive Chest — round ')
      + Math.min(3, C.round + 1) + '/3 · ' + s2051_t('Poin ','Points ') + C.score
      + s2051_t('. Tanpa taruhan, tanpa energy.','. No wagering, no energy.'),
      14, COLORS.text, { fontStyle:'bold', wordWrap:{ width: pw - 52 } })
      .setName('s2051-chest-head');
    if (C.msg) s1851_txt(scene, ov, px + 26, py + 96, C.msg, 14, COLORS.goldLight,
      { fontStyle:'bold', wordWrap:{ width: pw - 52 } }).setName('s2051-chest-msg');
    for (let i = 0; i < 3; i++){
      const x = px + pw / 2 + (i - 1) * Math.min(190, pw / 3.4);
      const y = py + 220;
      if (scene.textures.exists('item2-exclusive-card')){
        const im = scene.add.image(x, y - 40, 'item2-exclusive-card');
        im.setScale(72 / Math.max(im.width, im.height)); ov.c.add(im);
      }
      const b = s1851_btn(scene, ov, x, y + 40, 150, 46,
        C.done ? s2051_t('Peti ','Chest ') + (i + 1) + ' · ' + C.values[i]
          : s2051_t('Buka Peti ','Open Chest ') + (i + 1),
        () => {
          if (C.done) return;
          const got = C.values[i];
          C.score += got; C.round++;
          let msg = s2051_t('Peti ','Chest ') + (i + 1) + ': +' + got
            + s2051_t(' poin. Peti lain: ',' points. Others held: ')
            + C.values.filter((v, j) => j !== i).join(' / ') + '.';
          if (C.round >= 3){
            C.done = true;
            msg += ' ' + s2051_t('Selesai, skor ','Done, score ') + C.score + '. '
              + s2051_archiveReward('chest', C.score);
          } else C.values = null;
          C.msg = msg;
          s2051_showArchive(scene, 'chest');
        }, { fontSize:13 });
      b.setName('s2051-chest-' + i);
    }
    if (C.done){
      const again = s1851_btn(scene, ov, px + pw / 2, py + ph - 34, 220, 44,
        s2051_t('Main Lagi','Play Again'),
        () => { scene._s2051chest = null; s2051_showArchive(scene, 'chest'); },
        { fontSize:14 });
      again.setName('s2051-chest-again');
    }
    return;
  }
}
