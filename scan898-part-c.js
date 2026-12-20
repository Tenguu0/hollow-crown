/* scan898 part C — 15 main features + 4 reserves.
   Local playable systems only: NPC opponents are labelled NPC, rewards are
   local save rewards, no live guild / arena / server state is claimed. */
'use strict';
(function () {
var F = window.__hc898Features = window.__hc898Features || [];

/* ---------- shared helpers ---------- */
function D(ctx, key, init) {
  if (!ctx.S[key] || typeof ctx.S[key] !== 'object') ctx.S[key] = init || {};
  return ctx.S[key];
}
function spendEn(ctx, r) {
  var e = ctx.spend(r);
  return e ? e.replace('tidak cukup', 'is not enough') : null;
}
function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function sel(ctx, name, opts, cur) {
  return '<select class="hc898-sel" data-sel="' + name + '">' + opts.map(function (o) {
    var v = Array.isArray(o) ? o[0] : o, label = Array.isArray(o) ? o[1] : o;
    return '<option value="' + ctx.esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + ctx.esc(label) + '</option>';
  }).join('') + '</select>';
}
function heroSel(ctx, name, curId) {
  var list = ctx.owned.slice();
  list.sort(function (a, b) { return (b.id === curId ? 1 : 0) - (a.id === curId ? 1 : 0); });
  if (!list.length) return '<span>No owned heroes yet.</span>';
  return ctx.heroSelect(name, list);
}
function heroId(ctx, name, fallback) {
  var v = ctx.selVal(name);
  if (v && ctx.owned.some(function (h) { return h.id === v; })) return v;
  if (fallback && ctx.owned.some(function (h) { return h.id === fallback; })) return fallback;
  return ctx.owned.length ? ctx.owned[0].id : null;
}
function heroOf(ctx, id) { return ctx.heroes.find(function (h) { return h.id === id; }) || null; }
function heroPow(ctx) { return ctx.owned.length ? Math.max(40, Math.round(ctx.power / ctx.owned.length)) : 40; }
function grid(cells) { return '<div class="hc898-grid">' + cells.map(function (c) { return '<div class="hc898-cell">' + c + '</div>'; }).join('') + '</div>'; }
function row(inner) { return '<div class="hc898-row">' + inner + '</div>'; }
function addDays(dateStr, n) {
  var d = new Date(dateStr + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function dayDiff(from, to) {
  return Math.round((new Date(to + 'T00:00:00Z') - new Date(from + 'T00:00:00Z')) / 86400000);
}
function weekKey(dateStr) {
  var d = new Date(dateStr + 'T00:00:00Z');
  var day = (d.getUTCDay() + 6) % 7; /* Monday = 0 */
  d.setUTCDate(d.getUTCDate() - day);
  return d.toISOString().slice(0, 10);
}
function noHero() { return 'You need at least one owned hero first. Summon or claim a hero, then return here.'; }

/* ================= 1. Storied Gear ================= */
var GEAR_NAMES = ['Oathkeeper', 'Widowmaker of the Hollow', 'Dawnbreaker', 'The Patient Blade',
  'Stormledger', 'Gravebell', 'Ember of the Ninth Court', 'Silent Verdict'];
F.push({
  id: 'storied-gear', title: 'Storied Gear', cat: 'Heroes',
  desc: 'A hero weapon earns a history. Win gear trials to raise its win counter and level; at 10 wins it may be given a true name, kept in your save.',
  render: function (ctx) {
    var st = D(ctx, 'c_storiedGear', { byHero: {}, last: null });
    var id = heroId(ctx, 'gearHero', st.last);
    var g = id ? (st.byHero[id] || { wins: 0, level: 1, name: null }) : null;
    var need = g ? g.level * 5 : 5;
    var html = row(heroSel(ctx, 'gearHero', id) + ctx.btn('trial', 'Gear trial · 6 Energy') +
      ctx.btn('level', 'Level up gear · ' + (g ? g.level * 400 : 400) + ' Gold', '', !g || g.wins < need));
    if (g) {
      html += '<p><b>' + ctx.esc(ctx.heroName(id)) + '</b> carries ' +
        (g.name ? '<b>' + ctx.esc(g.name) + '</b>' : 'an unnamed weapon') +
        ' · Gear level ' + g.level + ' · Trial wins ' + g.wins + '.</p>' +
        ctx.bar(Math.min(g.wins, need), need, 'Wins toward next gear level') +
        ctx.bar(Math.min(g.wins, 10), 10, 'Wins toward earning a name');
      if (g.wins >= 10 && !g.name) {
        html += row(sel(ctx, 'gearName', GEAR_NAMES, GEAR_NAMES[0]) + ctx.btn('name', 'Bestow this name'));
      } else if (!g.name) {
        html += '<p>Reach 10 trial wins with this hero to name the weapon.</p>';
      } else {
        html += row(sel(ctx, 'gearName', GEAR_NAMES, g.name) + ctx.btn('name', 'Rename · 200 Gold'));
      }
    }
    var named = Object.keys(st.byHero).filter(function (k) { return st.byHero[k].name; });
    html += '<p><b>Named gear in your hall:</b> ' + (named.length
      ? named.map(function (k) { return ctx.esc(st.byHero[k].name) + ' (' + ctx.esc(ctx.heroName(k)) + ', Lv ' + st.byHero[k].level + ', ' + st.byHero[k].wins + ' wins)'; }).join(' · ')
      : 'none yet.') + '</p>';
    return html;
  },
  actions: {
    trial: function (ctx) {
      var st = D(ctx, 'c_storiedGear', { byHero: {}, last: null });
      var id = heroId(ctx, 'gearHero', st.last); if (!id) return noHero();
      var e = spendEn(ctx, { energy: 6 }); if (e) return e;
      st.last = id;
      var g = st.byHero[id] = st.byHero[id] || { wins: 0, level: 1, name: null };
      var foe = 60 + g.level * 45 + g.wins * 4;
      if (heroPow(ctx) + ri(0, 90) >= foe) {
        g.wins++;
        var r = ctx.reward({ gold: 120 + g.level * 30 });
        ctx.log('Storied Gear: ' + ctx.heroName(id) + ' won a gear trial (' + g.wins + ' wins).');
        return 'Trial won. ' + (g.name || 'The weapon') + ' now holds ' + g.wins + ' wins. ' + r;
      }
      return 'Trial lost against a foe rated ' + foe + '. No win recorded; the weapon keeps its ' + g.wins + ' wins.';
    },
    level: function (ctx) {
      var st = D(ctx, 'c_storiedGear', { byHero: {}, last: null });
      var id = heroId(ctx, 'gearHero', st.last); if (!id) return noHero();
      var g = st.byHero[id]; if (!g) return 'Win a gear trial first.';
      if (g.wins < g.level * 5) return 'Needs ' + (g.level * 5) + ' wins for the next level; currently ' + g.wins + '.';
      var e = spendEn(ctx, { gold: g.level * 400 }); if (e) return e;
      g.level++; st.last = id;
      ctx.log('Storied Gear: ' + (g.name || ctx.heroName(id) + ' weapon') + ' reached level ' + g.level + '.');
      return (g.name || 'The weapon') + ' rises to gear level ' + g.level + '.';
    },
    name: function (ctx) {
      var st = D(ctx, 'c_storiedGear', { byHero: {}, last: null });
      var id = heroId(ctx, 'gearHero', st.last); if (!id) return noHero();
      var g = st.byHero[id]; if (!g || g.wins < 10) return 'A name is earned at 10 trial wins.';
      var name = ctx.selVal('gearName'); if (!name) return 'Choose a name first.';
      if (g.name) { var e = spendEn(ctx, { gold: 200 }); if (e) return e; }
      g.name = name; st.last = id;
      ctx.log('Storied Gear: ' + ctx.heroName(id) + ' named their weapon ' + name + '.');
      return 'From this day it is called ' + name + '. The name is stored with ' + ctx.heroName(id) + '.';
    }
  }
});

/* ================= 2. Rival Guild ================= */
var RIVALS = [
  { name: 'Order of the Ashen Bell', style: 'steady patrols and early donations' },
  { name: 'The Gilded Ledger', style: 'heavy gold donations, weak patrols' },
  { name: 'Wolves of the Ninth Ford', style: 'fast patrols, thin treasury' }
];
function rivalState(ctx) {
  var st = D(ctx, 'c_rivalGuild', { week: null, score: 0, npc: 0, rival: 0, settled: false, trophies: [] });
  var wk = weekKey(ctx.today);
  if (st.week !== wk) {
    st.week = wk; st.score = 0; st.settled = false;
    st.rival = Math.abs(wk.split('-').join('').split('').reduce(function (a, c) { return a + c.charCodeAt(0); }, 0)) % RIVALS.length;
    st.npc = 300 + (st.rival * 70);
  }
  if (!Array.isArray(st.trophies)) st.trophies = [];
  return st;
}
F.push({
  id: 'rival-guild', title: 'Rival Guild', cat: 'Guild',
  desc: 'A rival guild (NPC, local simulation — no live guilds) sends a challenge letter each week. Outscore them before the week ends to take the trophy.',
  render: function (ctx) {
    var st = rivalState(ctx), r = RIVALS[st.rival];
    var html = '<p><b>Challenge letter — week of ' + ctx.esc(st.week) + '</b><br>' +
      '&quot;To the keepers of the Hollow Crown: we of the ' + ctx.esc(r.name) +
      ' contest this week by ' + ctx.esc(r.style) + '. Match us, or yield the hall.&quot; — signed, an NPC rival guild.</p>' +
      ctx.bar(st.score, Math.max(st.score, st.npc, 1), 'Your guild score vs NPC ' + st.npc) +
      '<p>Your score <b>' + st.score + '</b> · ' + ctx.esc(r.name) + ' (NPC) <b>' + st.npc + '</b>' +
      (st.settled ? ' · This week is settled.' : '') + '</p>' +
      row(ctx.btn('patrol', 'Guild patrol · 5 Energy', '', st.settled) +
          ctx.btn('donate', 'Donate 300 Gold', '', st.settled) +
          ctx.btn('settle', 'Settle this week now', '', st.settled)) +
      '<p>Patrols and donations also stir the NPC rival to answer. Settling early is allowed; the result is final for the week.</p>' +
      '<p><b>Trophy hall:</b> ' + (st.trophies.length
        ? st.trophies.map(function (t) { return ctx.esc(t.week) + ' vs ' + ctx.esc(t.rival) + ' — ' + ctx.esc(t.result) + ' (' + t.score + ' to ' + t.npc + ')'; }).join('<br>')
        : 'no trophies yet.') + '</p>';
    return html;
  },
  actions: {
    patrol: function (ctx) {
      var st = rivalState(ctx); if (st.settled) return 'This week is already settled. A new rival arrives next week.';
      var e = spendEn(ctx, { energy: 5 }); if (e) return e;
      var gain = ri(40, 80), answer = ri(15, 55);
      st.score += gain; st.npc += answer;
      return 'Patrol complete: +' + gain + ' guild score. The NPC rival answers with +' + answer + '. Score ' + st.score + ' to ' + st.npc + '.';
    },
    donate: function (ctx) {
      var st = rivalState(ctx); if (st.settled) return 'This week is already settled.';
      var e = spendEn(ctx, { gold: 300 }); if (e) return e;
      var gain = 60, answer = ri(10, 45);
      st.score += gain; st.npc += answer;
      return 'Donation recorded: +' + gain + ' guild score. The NPC rival answers with +' + answer + '. Score ' + st.score + ' to ' + st.npc + '.';
    },
    settle: function (ctx) {
      var st = rivalState(ctx); if (st.settled) return 'Already settled this week.';
      if (st.score === 0) return 'Score at least once before settling the week.';
      st.settled = true;
      var win = st.score > st.npc, draw = st.score === st.npc;
      var result = win ? 'Won' : (draw ? 'Drawn' : 'Lost');
      st.trophies.unshift({ week: st.week, rival: RIVALS[st.rival].name, result: result, score: st.score, npc: st.npc });
      st.trophies = st.trophies.slice(0, 12);
      var r = win ? ctx.reward({ gold: 800, essence: 3 }) : (draw ? ctx.reward({ gold: 300 }) : '');
      ctx.log('Rival Guild: week of ' + st.week + ' ' + result.toLowerCase() + ' vs NPC ' + RIVALS[st.rival].name + ' (' + st.score + ' to ' + st.npc + ').');
      return 'Week settled: ' + result + ' against the NPC ' + RIVALS[st.rival].name + ', ' + st.score + ' to ' + st.npc + '.' + (r ? ' ' + r : ' No trophy this week.');
    }
  }
});

/* ================= 3. Hero Chronicle ================= */
function chronTitle(c) {
  if (c.wins >= 40) return 'Legend of the Hollow';
  if (c.wins >= 25) return 'Champion';
  if (c.wins >= 12) return 'Veteran';
  if (c.wins >= 5) return 'Proven Blade';
  if (c.wins >= 1) return 'Blooded';
  if (c.battles >= 1) return 'Unbowed';
  return 'Unwritten';
}
function chronTraits(ctx, h, c) {
  var t = [];
  var cls = String(h.class || h.role || 'Wanderer');
  t.push(cls + ' of the court');
  if (h.element) t.push(String(h.element) + '-touched');
  if (h.faction) t.push('Sworn to ' + String(h.faction));
  if (c.battles >= 5) t.push(c.wins * 2 >= c.battles ? 'Wins more than they lose' : 'Keeps standing after defeats');
  if (c.battles >= 15) t.push('Seasoned campaigner');
  if (String(h.rarity).toUpperCase().indexOf('SSR') >= 0 || String(h.rarity) === '5') t.push('Rarely seen, never forgotten');
  return t;
}
F.push({
  id: 'hero-chronicle', title: 'Hero Chronicle', cat: 'Heroes',
  desc: 'Each hero keeps a chronicle page: title, traits and relations derived from their recorded battles and wins. Record local bouts to write their story.',
  render: function (ctx) {
    var st = D(ctx, 'c_heroChronicle', { byHero: {}, page: null });
    var id = heroId(ctx, 'chronHero', st.page);
    var html = row(heroSel(ctx, 'chronHero', id) + ctx.btn('page', 'Open chronicle page') +
      ctx.btn('battle', 'Record a bout · 4 Energy') + ctx.btn('win', 'Record a victory · 4 Energy'));
    if (!id) return html + '<p>No owned heroes to chronicle yet.</p>';
    var h = heroOf(ctx, id), c = st.byHero[id] || { battles: 0, wins: 0 };
    var others = ctx.owned.filter(function (x) { return x.id !== id; });
    var ally = others.find(function (x) { return (x.class || x.role) === (h.class || h.role); }) || others[0];
    var rival = others.find(function (x) { return ally && x.id !== ally.id && (x.class || x.role) !== (h.class || h.role); }) || others[1];
    html += '<p><b>' + ctx.esc(h.name) + ', ' + ctx.esc(chronTitle(c)) + '</b> · ' +
      ctx.esc(String(h.rarity || '')) + ' · ' + ctx.esc(String(h.class || h.role || '')) + '</p>' +
      ctx.bar(Math.min(c.wins, 40), 40, 'Wins toward Legend of the Hollow') +
      grid([
        '<b>Record</b><br>' + c.battles + ' battles · ' + c.wins + ' wins · ' + Math.max(0, c.battles - c.wins) + ' defeats',
        '<b>Traits</b><br>' + chronTraits(ctx, h, c).map(ctx.esc).join('<br>'),
        '<b>Relations</b><br>' + (ally ? 'Trusted ally: ' + ctx.esc(ally.name) + '<br>' : '') +
          (rival ? 'Friendly rival: ' + ctx.esc(rival.name) : 'No rival named yet'),
        '<b>Next title</b><br>' + (c.wins >= 40 ? 'The highest title is held.' :
          'Win ' + ([1, 5, 12, 25, 40].find(function (n) { return c.wins < n; }) - c.wins) + ' more bout(s).')
      ]);
    var all = Object.keys(st.byHero);
    if (all.length) html += '<p><b>All chronicles:</b> ' + all.map(function (k) {
      var cc = st.byHero[k]; return ctx.esc(ctx.heroName(k)) + ' — ' + ctx.esc(chronTitle(cc)) + ' (' + cc.wins + '/' + cc.battles + ')';
    }).join(' · ') + '</p>';
    return html;
  },
  actions: {
    page: function (ctx) {
      var st = D(ctx, 'c_heroChronicle', { byHero: {}, page: null });
      var id = heroId(ctx, 'chronHero', st.page); if (!id) return noHero();
      st.page = id;
      return 'Chronicle opened for ' + ctx.heroName(id) + '.';
    },
    battle: function (ctx) { return chronRecord(ctx, false); },
    win: function (ctx) { return chronRecord(ctx, true); }
  }
});
function chronRecord(ctx, forceWin) {
  var st = D(ctx, 'c_heroChronicle', { byHero: {}, page: null });
  var id = heroId(ctx, 'chronHero', st.page); if (!id) return noHero();
  var e = spendEn(ctx, { energy: 4 }); if (e) return e;
  st.page = id;
  var c = st.byHero[id] = st.byHero[id] || { battles: 0, wins: 0 };
  c.battles++;
  var won = forceWin || (heroPow(ctx) + ri(0, 120) >= 130);
  if (won) c.wins++;
  var r = won ? ctx.reward({ gold: 90 }) : '';
  if (c.wins === 1 || c.wins === 5 || c.wins === 12 || c.wins === 25 || c.wins === 40) {
    ctx.log('Hero Chronicle: ' + ctx.heroName(id) + ' earned the title ' + chronTitle(c) + '.');
  }
  return ctx.heroName(id) + (won ? ' won the bout' : ' lost the bout but stood back up') +
    '. Record: ' + c.wins + ' wins in ' + c.battles + ' battles — ' + chronTitle(c) + '.' + (r ? ' ' + r : '');
}

/* ================= 4. Drop Pity ================= */
F.push({
  id: 'drop-pity', title: 'Drop Pity', cat: 'Economy',
  desc: 'Bad luck has a floor. A rare drop is expected once in 10 farms, and one is guaranteed before twice that wait — by the 19th farm at the latest.',
  render: function (ctx) {
    var st = D(ctx, 'c_dropPity', { farms: 0, rares: 0, since: 0 });
    var left = Math.max(1, 19 - st.since);
    return grid([
      '<b>Rare drops seen</b><br>' + st.rares + ' rare drop(s) in ' + st.farms + ' farm(s)',
      '<b>Expected spacing</b><br>1 rare drop in 10 farms',
      '<b>Current wait</b><br>' + st.since + ' farm(s) since the last rare drop',
      '<b>Guarantee</b><br>A rare drop is guaranteed within ' + left + ' more farm(s)'
    ]) + ctx.bar(st.since, 19, 'Farms toward the guarantee') +
      row(ctx.btn('farm', 'Farm the Hollow Fields · 6 Energy')) +
      '<p>Counts are shown as counts, never as odds dressed up. The guarantee lands before twice the expected wait, every time.</p>';
  },
  actions: {
    farm: function (ctx) {
      var st = D(ctx, 'c_dropPity', { farms: 0, rares: 0, since: 0 });
      var e = spendEn(ctx, { energy: 6 }); if (e) return e;
      st.farms++; st.since++;
      var guaranteed = st.since >= 19;
      var rare = guaranteed || ri(1, 10) === 1;
      if (rare) {
        st.rares++; var waited = st.since; st.since = 0;
        var r = ctx.reward({ essence: 2, gold: 250, mat: 'Hollow Shard', matQty: 1 });
        ctx.log('Drop Pity: rare drop after ' + waited + ' farm(s)' + (guaranteed ? ' (guarantee)' : '') + '.');
        return (guaranteed ? 'The guarantee delivers: ' : 'A rare drop! ') + r + ' (waited ' + waited + ' farm(s)).';
      }
      var r2 = ctx.reward({ gold: ri(40, 90) });
      return 'Common harvest. ' + r2 + ' · ' + st.since + ' farm(s) since the last rare drop; guaranteed within ' + (19 - st.since) + ' more.';
    }
  }
});

/* ================= 5. Maxed Pool Exit ================= */
var POOL_ITEMS = [
  { name: 'Ember Sigil', max: 3 }, { name: 'Tide Sigil', max: 3 }, { name: 'Thorn Sigil', max: 3 },
  { name: 'Gale Sigil', max: 3 }, { name: 'Stone Sigil', max: 3 }, { name: 'Moon Sigil', max: 3 },
  { name: 'Crown Sigil', max: 2 }, { name: 'Void Sigil', max: 2 }
];
F.push({
  id: 'maxed-pool-exit', title: 'Maxed Pool Exit', cat: 'Economy',
  desc: 'Finished items leave the pool. Once a sigil reaches its maximum copies it can never be pulled again, so every pull moves you forward.',
  render: function (ctx) {
    var st = D(ctx, 'c_maxedPool', { counts: {}, pulls: 0 });
    var inPool = POOL_ITEMS.filter(function (it) { return (st.counts[it.name] || 0) < it.max; });
    var out = POOL_ITEMS.filter(function (it) { return (st.counts[it.name] || 0) >= it.max; });
    var html = '<p>Pulls made: <b>' + st.pulls + '</b> · Items still in the pool: <b>' + inPool.length + ' of ' + POOL_ITEMS.length + '</b></p>' +
      grid(POOL_ITEMS.map(function (it) {
        var n = st.counts[it.name] || 0, maxed = n >= it.max;
        return '<b>' + ctx.esc(it.name) + '</b><br>' + n + ' / ' + it.max + ' copies<br>' +
          (maxed ? 'Maxed — excluded from the pool' : 'In the pool');
      })) +
      '<p><b>Excluded (maxed):</b> ' + (out.length ? out.map(function (it) { return ctx.esc(it.name); }).join(', ') : 'none yet') + '</p>' +
      row(ctx.btn('pull', 'Pull from pool · 300 Gold', '', !inPool.length) +
          ctx.btn('season', 'Open a new season pool', '', inPool.length > 0));
    if (!inPool.length) html += '<p>The pool is empty because everything is maxed. Open a new season pool to pull again.</p>';
    return html;
  },
  actions: {
    pull: function (ctx) {
      var st = D(ctx, 'c_maxedPool', { counts: {}, pulls: 0 });
      var inPool = POOL_ITEMS.filter(function (it) { return (st.counts[it.name] || 0) < it.max; });
      if (!inPool.length) return 'Everything is maxed and excluded. Open a new season pool first.';
      var e = spendEn(ctx, { gold: 300 }); if (e) return e;
      var it = pick(inPool);
      st.counts[it.name] = (st.counts[it.name] || 0) + 1; st.pulls++;
      var r = ctx.reward({ mat: it.name, matQty: 1 });
      var nowMaxed = st.counts[it.name] >= it.max;
      if (nowMaxed) ctx.log('Maxed Pool Exit: ' + it.name + ' maxed and left the pool.');
      return 'Pulled ' + it.name + ' (' + st.counts[it.name] + ' / ' + it.max + '). ' + r +
        (nowMaxed ? ' It is now maxed and excluded from future pulls.' : '');
    },
    season: function (ctx) {
      var st = D(ctx, 'c_maxedPool', { counts: {}, pulls: 0 });
      var left = POOL_ITEMS.some(function (it) { return (st.counts[it.name] || 0) < it.max; });
      if (left) return 'A new season opens only once every item is maxed and out of the pool.';
      st.counts = {}; st.pulls = 0;
      ctx.log('Maxed Pool Exit: a new season pool opened.');
      return 'A new season pool is open. Every sigil is pullable again.';
    }
  }
});

/* ================= 6. Boss Map, Partial Retreat ================= */
var BOSS_NODES = ['Gate of Roots', 'Sunken Stair', 'Hall of Bells', 'Thorn Gallery',
  'Drowned Chapel', 'Ashen Bridge', 'Vault of Teeth', 'Throne of the Hollow King (Boss)'];
F.push({
  id: 'boss-map-partial', title: 'Boss Map · Partial Retreat', cat: 'Modes',
  desc: 'The whole route is visible, boss included. Rewards pile up as you advance; retreat at any node and keep most of what you have gathered.',
  render: function (ctx) {
    var st = D(ctx, 'c_bossMap', { depth: 0, pendingGold: 0, pendingEssence: 0, best: 0, clears: 0, retreats: 0 });
    var nodes = BOSS_NODES.map(function (n, i) {
      var mark = i < st.depth ? 'Cleared' : (i === st.depth ? (st.depth >= BOSS_NODES.length ? 'Done' : 'You are here — next') : 'Ahead');
      if (i === BOSS_NODES.length - 1) mark += ' · Boss';
      return '<b>' + (i + 1) + '. ' + ctx.esc(n) + '</b><br>' + mark;
    });
    var keepGold = Math.floor(st.pendingGold * 0.75), keepEss = Math.floor(st.pendingEssence * 0.75);
    return '<p>Run depth <b>' + st.depth + ' / ' + BOSS_NODES.length + '</b> · Gathered so far: <b>' +
      st.pendingGold + ' Gold, ' + st.pendingEssence + ' Crown Essence</b> (not yet banked) · Best depth ' +
      st.best + ' · Boss clears ' + st.clears + ' · Retreats ' + st.retreats + '</p>' +
      grid(nodes) +
      row(ctx.btn('advance', st.depth === BOSS_NODES.length - 1 ? 'Face the boss · 10 Energy' : 'Advance one node · 6 Energy', '', st.depth >= BOSS_NODES.length) +
          ctx.btn('retreat', 'Retreat and keep ' + keepGold + ' Gold, ' + keepEss + ' Essence', '', st.depth === 0 && st.pendingGold === 0)) +
      '<p>Retreating banks three quarters of the gathered rewards (rounded down). Clearing the boss banks everything plus a bonus. Losing a node drops you back one node and spills a quarter of the pile.</p>';
  },
  actions: {
    advance: function (ctx) {
      var st = D(ctx, 'c_bossMap', { depth: 0, pendingGold: 0, pendingEssence: 0, best: 0, clears: 0, retreats: 0 });
      if (st.depth >= BOSS_NODES.length) return 'This run is complete. Retreat to bank and start a new run.';
      var boss = st.depth === BOSS_NODES.length - 1;
      var e = spendEn(ctx, { energy: boss ? 10 : 6 }); if (e) return e;
      var foe = 90 + st.depth * 55 + (boss ? 160 : 0);
      if (ctx.power / 4 + heroPow(ctx) + ri(0, 160) >= foe) {
        st.depth++; st.best = Math.max(st.best, st.depth);
        var g = boss ? 600 : ri(90, 180), es = boss ? 4 : (st.depth % 3 === 0 ? 1 : 0);
        st.pendingGold += g; st.pendingEssence += es;
        if (boss) {
          st.clears++;
          var total = ctx.reward({ gold: st.pendingGold, essence: st.pendingEssence });
          ctx.log('Boss Map: the Hollow King fell. Banked the full run pile.');
          st.depth = 0; st.pendingGold = 0; st.pendingEssence = 0;
          return 'The boss falls. The whole pile is banked: ' + total + '. A new run awaits.';
        }
        return 'Node cleared: ' + BOSS_NODES[st.depth - 1] + '. Gathered +' + g + ' Gold' +
          (es ? ', +' + es + ' Crown Essence' : '') + ' (unbanked). Depth ' + st.depth + ' / ' + BOSS_NODES.length + '.';
      }
      st.pendingGold = Math.floor(st.pendingGold * 0.75);
      st.pendingEssence = Math.floor(st.pendingEssence * 0.75);
      if (st.depth > 0) st.depth--;
      return 'Driven back at ' + BOSS_NODES[st.depth] + ' (foe rated ' + foe + '). A quarter of the pile spilled; depth is now ' + st.depth + '. Retreat to bank the rest, or push again.';
    },
    retreat: function (ctx) {
      var st = D(ctx, 'c_bossMap', { depth: 0, pendingGold: 0, pendingEssence: 0, best: 0, clears: 0, retreats: 0 });
      if (st.depth === 0 && st.pendingGold === 0 && st.pendingEssence === 0) return 'Nothing gathered yet — advance at least one node first.';
      var keepGold = Math.floor(st.pendingGold * 0.75), keepEss = Math.floor(st.pendingEssence * 0.75);
      var r = ctx.reward({ gold: keepGold, essence: keepEss });
      ctx.log('Boss Map: retreated at depth ' + st.depth + ', kept partial rewards.');
      st.depth = 0; st.pendingGold = 0; st.pendingEssence = 0; st.retreats++;
      return 'Retreated in good order. Partial rewards banked: ' + (r || 'nothing') + '. The boss remains on the map for the next run.';
    }
  }
});

/* ================= 7. Random Formation ================= */
var KEYWORD_NOTES = {
  Knight: 'Knights hold the front line and shield allies behind them.',
  Mage: 'Mages strike rows at once and punish clustered foes.',
  Archer: 'Archers pick off the back line before it can act.',
  Healer: 'Healers keep a long fight winnable.',
  Assassin: 'Assassins finish wounded targets quickly.',
  Tank: 'Tanks absorb the first storm of blows.',
  Support: 'Supports turn average heroes into a machine.',
  Warrior: 'Warriors trade blows and win wars of attrition.',
  Priest: 'Priests cleanse curses and restore the fallen.',
  Rogue: 'Rogues open fights with a decisive strike.'
};
function formationSynergy(ctx, ids) {
  var counts = {}, lines = [], score = 0;
  ids.forEach(function (id) {
    var h = heroOf(ctx, id); if (!h) return;
    [h.class || h.role, h.element, h.faction].forEach(function (k) {
      if (k) counts[String(k)] = (counts[String(k)] || 0) + 1;
    });
  });
  Object.keys(counts).forEach(function (k) {
    if (counts[k] >= 2) {
      score += (counts[k] - 1) * 10;
      lines.push(k + ' x' + counts[k] + ' — ' + (KEYWORD_NOTES[k] || 'shared keyword strengthens the line.'));
    }
  });
  if (!lines.length) lines.push('No shared keywords: a varied line with no keyword bonus, but no shared weakness either.');
  return { score: score, lines: lines };
}
F.push({
  id: 'random-formation', title: 'Random Formation', cat: 'Modes',
  desc: 'Draw five owned heroes at random, read the keyword synergy in plain words, and save the line as a mode team if it sings.',
  render: function (ctx) {
    var st = D(ctx, 'c_randomFormation', { ids: [], savedTo: null, rolls: 0 });
    st.ids = (st.ids || []).filter(function (id) { return ctx.owned.some(function (h) { return h.id === id; }); });
    var html = '<p>Owned heroes: <b>' + ctx.owned.length + '</b>' +
      (ctx.owned.length < 5 ? ' — fewer than five, so the draw uses everyone you own.' : '') +
      ' · Draws made: ' + st.rolls + (st.savedTo ? ' · Last saved to: ' + ctx.esc(st.savedTo) : '') + '</p>' +
      row(ctx.btn('roll', 'Draw a random formation', '', !ctx.owned.length) +
          ctx.btn('saveTeam', 'Save as mode team', '', !st.ids.length));
    if (st.ids.length) {
      var syn = formationSynergy(ctx, st.ids);
      html += grid(st.ids.map(function (id, i) {
        var h = heroOf(ctx, id);
        return '<b>Slot ' + (i + 1) + ' · ' + ctx.esc(h.name) + '</b><br>' + ctx.esc(String(h.rarity || '')) +
          ' · ' + ctx.esc(String(h.class || h.role || '')) +
          (h.element ? ' · ' + ctx.esc(String(h.element)) : '') + (h.faction ? ' · ' + ctx.esc(String(h.faction)) : '');
      })) + '<p><b>Keyword synergy +' + syn.score + '</b><br>' + syn.lines.map(ctx.esc).join('<br>') + '</p>';
    } else {
      html += '<p>No formation drawn yet.</p>';
    }
    return html;
  },
  actions: {
    roll: function (ctx) {
      var st = D(ctx, 'c_randomFormation', { ids: [], savedTo: null, rolls: 0 });
      if (!ctx.owned.length) return noHero();
      st.ids = shuffle(ctx.owned).slice(0, Math.min(5, ctx.owned.length)).map(function (h) { return h.id; });
      st.rolls++;
      var syn = formationSynergy(ctx, st.ids);
      return 'Drawn: ' + st.ids.map(function (id) { return ctx.heroName(id); }).join(', ') +
        '. Keyword synergy +' + syn.score + '.';
    },
    saveTeam: function (ctx) {
      var st = D(ctx, 'c_randomFormation', { ids: [], savedTo: null, rolls: 0 });
      if (!st.ids.length) return 'Draw a formation first.';
      var where;
      if (ctx.save && ctx.save.modeTeams846 && typeof ctx.save.modeTeams846 === 'object') {
        if (Array.isArray(ctx.save.modeTeams846)) {
          ctx.save.modeTeams846.push({ name: 'Random Formation', heroes: st.ids.slice() });
        } else {
          ctx.save.modeTeams846.randomFormation = st.ids.slice();
        }
        where = 'mode teams';
      } else {
        st.savedTeam = st.ids.slice();
        where = 'this chronicle (no mode-team store found)';
      }
      st.savedTo = where;
      ctx.log('Random Formation saved to ' + where + ': ' + st.ids.map(function (id) { return ctx.heroName(id); }).join(', ') + '.');
      return 'Formation saved to ' + where + '.';
    }
  }
});

/* ================= 8. Guild Tie Rule ================= */
F.push({
  id: 'guild-tie-rule', title: 'Guild War Tie Rule', cat: 'Guild',
  desc: 'One rule, no arguments: if guild war scores are tied, the guild with the higher attack score wins. Try it in the simulator.',
  render: function (ctx) {
    var st = D(ctx, 'c_guildTie', { ours: 1200, theirs: 1200, ourAtk: 640, theirAtk: 610, results: [] });
    if (!Array.isArray(st.results)) st.results = [];
    function stepper(label, key) {
      return '<div class="hc898-cell"><b>' + label + '</b><br><span style="font-size:20px">' + st[key] + '</span><br>' +
        ctx.btn('adj', '-100', key + ':-100') + ' ' + ctx.btn('adj', '+100', key + ':100') + '</div>';
    }
    return '<p><b>The rule:</b> when the final guild war scores are equal, the guild with the higher attack score takes the war.</p>' +
      grid([stepper('Our war score', 'ours'), stepper('Rival war score (NPC)', 'theirs'),
            stepper('Our attack score', 'ourAtk'), stepper('Rival attack score (NPC)', 'theirAtk')]) +
      row(ctx.btn('resolve', 'Resolve the war') + ctx.btn('reset', 'Reset simulator')) +
      '<p>Resolving records the result and resets the simulator, so a win cannot be claimed twice. A win pays a small local reward.</p>' +
      '<p><b>Recorded results:</b> ' + (st.results.length ? st.results.map(ctx.esc).join('<br>') : 'none yet.') + '</p>';
  },
  actions: {
    adj: function (ctx, arg) {
      var st = D(ctx, 'c_guildTie', { ours: 1200, theirs: 1200, ourAtk: 640, theirAtk: 610, results: [] });
      var parts = String(arg || '').split(':');
      var key = parts[0], delta = parseInt(parts[1], 10) || 0;
      if (['ours', 'theirs', 'ourAtk', 'theirAtk'].indexOf(key) < 0) return 'Unknown score.';
      st[key] = Math.max(0, st[key] + delta);
      return 'Simulator updated: ' + st.ours + ' to ' + st.theirs + ' (attack ' + st.ourAtk + ' to ' + st.theirAtk + ').';
    },
    reset: function (ctx) {
      var st = D(ctx, 'c_guildTie', { ours: 1200, theirs: 1200, ourAtk: 640, theirAtk: 610, results: [] });
      st.ours = 1200; st.theirs = 1200; st.ourAtk = 640; st.theirAtk = 610;
      return 'Simulator reset to a tied war, attack 640 to 610.';
    },
    resolve: function (ctx) {
      var st = D(ctx, 'c_guildTie', { ours: 1200, theirs: 1200, ourAtk: 640, theirAtk: 610, results: [] });
      if (!Array.isArray(st.results)) st.results = [];
      var verdict, why;
      if (st.ours !== st.theirs) {
        verdict = st.ours > st.theirs ? 'Victory' : 'Defeat';
        why = 'decided on war score ' + st.ours + ' to ' + st.theirs;
      } else if (st.ourAtk !== st.theirAtk) {
        verdict = st.ourAtk > st.theirAtk ? 'Victory' : 'Defeat';
        why = 'scores tied ' + st.ours + ' to ' + st.theirs + ', broken by attack score ' + st.ourAtk + ' to ' + st.theirAtk;
      } else {
        verdict = 'Draw';
        why = 'scores and attack scores both tied (' + st.ours + ', attack ' + st.ourAtk + ') — the defender keeps the hall';
      }
      var line = ctx.today + ' · ' + verdict + ' — ' + why + '.';
      st.results.unshift(line); st.results = st.results.slice(0, 10);
      var r = verdict === 'Victory' ? ctx.reward({ gold: 400 }) : '';
      ctx.log('Guild Tie Rule: ' + line);
      st.ours = 1200; st.theirs = 1200; st.ourAtk = 640; st.theirAtk = 610;
      return verdict + ': ' + why + '.' + (r ? ' ' + r : '') + ' Simulator reset.';
    }
  }
});

/* ================= 9. Card State Marks ================= */
var CARD_STATES = ['Ready', 'Injured', 'Resting', 'On expedition'];
F.push({
  id: 'card-state-marks', title: 'Card State Marks', cat: 'QoL',
  desc: 'Every mark has one fixed home: status top-left, level top-right, rarity frame label bottom-left, class bottom-right. Toggle the demo states and watch nothing move.',
  render: function (ctx) {
    var st = D(ctx, 'c_cardMarks', { demo: {} });
    var heroes = (ctx.owned.length ? ctx.owned : ctx.heroes).slice(0, 4);
    if (!heroes.length) return '<p>No heroes available to demo.</p>';
    var cards = heroes.map(function (h) {
      var d = st.demo[h.id] || { status: 0, level: 1 };
      var status = CARD_STATES[d.status % CARD_STATES.length];
      var frame = String(h.rarity || 'Common');
      return '<div style="position:relative;min-height:150px;padding:34px 12px 34px;background:linear-gradient(180deg,rgba(38,28,48,.96),rgba(20,14,28,.96));' +
        'border:2px solid rgba(201,162,77,.75);border-radius:8px;text-align:center">' +
        '<span style="position:absolute;top:8px;left:10px;font-size:12px;color:#ffe9b0">' + ctx.esc(status) + '</span>' +
        '<span style="position:absolute;top:8px;right:10px;font-size:12px;color:#ffe9b0">Lv ' + d.level + '</span>' +
        '<b style="font-family:Cinzel,Georgia,serif;font-size:16px;color:#f3e9d2">' + ctx.esc(h.name) + '</b>' +
        '<span style="position:absolute;bottom:8px;left:10px;font-size:12px;color:#cbbd97">' + ctx.esc(frame) + ' frame</span>' +
        '<span style="position:absolute;bottom:8px;right:10px;font-size:12px;color:#cbbd97">' + ctx.esc(String(h.class || h.role || '')) + '</span></div>';
    }).join('');
    return '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin:10px">' + cards + '</div>' +
      row(heroSel(ctx, 'cardHero', heroes[0].id) +
        ctx.btn('cycle', 'Cycle status mark') + ctx.btn('level', 'Raise level mark') + ctx.btn('reset', 'Reset demo marks')) +
      '<p>Legend — top-left: status · top-right: level · bottom-left: rarity frame label · bottom-right: class. Marks never change corners, so a glance is enough.</p>';
  },
  actions: {
    cycle: function (ctx) {
      var st = D(ctx, 'c_cardMarks', { demo: {} });
      var id = heroId(ctx, 'cardHero', null) || (ctx.heroes[0] && ctx.heroes[0].id);
      if (!id) return noHero();
      var d = st.demo[id] = st.demo[id] || { status: 0, level: 1 };
      d.status = (d.status + 1) % CARD_STATES.length;
      return ctx.heroName(id) + ' status mark (top-left) is now: ' + CARD_STATES[d.status] + '.';
    },
    level: function (ctx) {
      var st = D(ctx, 'c_cardMarks', { demo: {} });
      var id = heroId(ctx, 'cardHero', null) || (ctx.heroes[0] && ctx.heroes[0].id);
      if (!id) return noHero();
      var d = st.demo[id] = st.demo[id] || { status: 0, level: 1 };
      d.level = d.level >= 60 ? 1 : d.level + 1;
      return ctx.heroName(id) + ' level mark (top-right) is now Lv ' + d.level + '.';
    },
    reset: function (ctx) {
      var st = D(ctx, 'c_cardMarks', { demo: {} });
      st.demo = {};
      return 'Demo marks reset. Every mark is back in its fixed corner.';
    }
  }
});

/* ================= 10. Lobby One-Glance Audit ================= */
var RETURNING_ITEMS = [
  { id: 'daily', label: 'Daily reward', info: 'A daily reward waits once per day.', reward: { gold: 300 } },
  { id: 'mail', label: 'Mail', info: 'Unread mail is checked from the lobby, not buried in menus.', reward: { gold: 120 } },
  { id: 'event', label: 'Event banner', info: 'The current event is visible without opening a submenu.', reward: { essence: 1 } },
  { id: 'guild', label: 'Guild notice', info: 'Guild notices surface on the lobby for returning players.', reward: { energy: 10 } }
];
F.push({
  id: 'lobby-one-glance', title: 'Lobby One-Glance Audit', cat: 'QoL',
  desc: 'A returning player should read the lobby in one glance: the hero, the currencies, one clear Play button, and four things waiting for them.',
  render: function (ctx) {
    var st = D(ctx, 'c_lobbyAudit', { checked: {}, claimed: {}, audits: [] });
    if (!Array.isArray(st.audits)) st.audits = [];
    var main = ctx.owned[0];
    var items = [
      { id: 'hero', label: 'Hero on stage', detail: main ? main.name + ' stands in the lobby (' + ctx.owned.length + ' owned)' : 'No hero owned yet — the stage is empty', ok: !!main },
      { id: 'currency', label: 'Currencies visible', detail: 'Gold ' + (ctx.save.gold || 0) + ' · Diamond ' + (ctx.save.gems || 0) + ' · Energy ' + (ctx.save.energy || 0) + '/150', ok: true },
      { id: 'play', label: 'One Play button', detail: 'A single obvious way into battle, not five competing doors', ok: true }
    ].concat(RETURNING_ITEMS.map(function (it) {
      return { id: it.id, label: it.label, detail: it.info + (st.claimed[it.id] === ctx.today ? ' Claimed today.' : ' Waiting today.'), ok: st.claimed[it.id] !== ctx.today };
    }));
    var done = items.filter(function (it) { return st.checked[it.id]; }).length;
    return ctx.bar(done, items.length, 'Checklist verified') +
      grid(items.map(function (it) {
        return '<b>' + (st.checked[it.id] ? '[x] ' : '[ ] ') + ctx.esc(it.label) + '</b><br>' + ctx.esc(it.detail) +
          '<br>' + ctx.btn('check', st.checked[it.id] ? 'Unverify' : 'Verify', it.id) +
          (RETURNING_ITEMS.some(function (r) { return r.id === it.id; })
            ? ' ' + ctx.btn('claim', 'Collect', it.id, st.claimed[it.id] === ctx.today) : '');
      })) +
      row(ctx.btn('play', 'Play') + ctx.btn('audit', 'Run and store audit')) +
      '<p>Play is the one door: it points you to Modes for battle. Collect pays each returning-player item once per day.</p>' +
      '<p><b>Stored audits:</b> ' + (st.audits.length ? st.audits.map(ctx.esc).join('<br>') : 'none yet.') + '</p>';
  },
  actions: {
    check: function (ctx, arg) {
      var st = D(ctx, 'c_lobbyAudit', { checked: {}, claimed: {}, audits: [] });
      st.checked[arg] = !st.checked[arg];
      return (st.checked[arg] ? 'Verified: ' : 'Unverified: ') + arg + '.';
    },
    claim: function (ctx, arg) {
      var st = D(ctx, 'c_lobbyAudit', { checked: {}, claimed: {}, audits: [] });
      var it = RETURNING_ITEMS.find(function (r) { return r.id === arg; });
      if (!it) return 'Unknown lobby item.';
      if (st.claimed[it.id] === ctx.today) return it.label + ' already collected today. Come back tomorrow.';
      st.claimed[it.id] = ctx.today; st.checked[it.id] = true;
      var r = ctx.reward(it.reward);
      return it.label + ' collected. ' + r;
    },
    play: function (ctx) {
      ctx.log('Lobby One-Glance: Play pressed from the audit.');
      return 'One Play button, one door: choose a battle under Modes. No submenu maze.';
    },
    audit: function (ctx) {
      var st = D(ctx, 'c_lobbyAudit', { checked: {}, claimed: {}, audits: [] });
      if (!Array.isArray(st.audits)) st.audits = [];
      var total = 7, done = Object.keys(st.checked).filter(function (k) { return st.checked[k]; }).length;
      var waiting = RETURNING_ITEMS.filter(function (it) { return st.claimed[it.id] !== ctx.today; }).length;
      var line = ctx.today + ' · verified ' + done + '/' + total + ' · ' + waiting + ' returning item(s) waiting · hero ' +
        (ctx.owned[0] ? ctx.owned[0].name : 'none');
      st.audits.unshift(line); st.audits = st.audits.slice(0, 10);
      ctx.log('Lobby audit stored: ' + line);
      return 'Audit stored: ' + line + '.';
    }
  }
});

/* ================= 11. Three-Team Drill ================= */
var DRILL_ARENAS = [
  { name: 'Arena of Embers', tiers: [300, 600, 1000, 1500] },
  { name: 'Arena of Tides', tiers: [400, 800, 1300, 1900] },
  { name: 'Arena of Thorns', tiers: [500, 1000, 1600, 2400] }
];
var TIER_NAMES = ['Unranked', 'Bronze', 'Silver', 'Gold', 'Crown'];
function drillTier(arena, score) {
  var t = 0;
  arena.tiers.forEach(function (need, i) { if (score >= need) t = i + 1; });
  return t;
}
F.push({
  id: 'three-team-drill', title: 'Three-Team Drill', cat: 'Modes',
  desc: 'Three mock arenas, three teams, no energy cost. A time-attack score earns a tier; failing a drill never locks your heroes.',
  render: function (ctx) {
    var st = D(ctx, 'c_threeTeamDrill', { best: [0, 0, 0], runs: 0, order: [] });
    if (!Array.isArray(st.best)) st.best = [0, 0, 0];
    var teams = [[], [], []];
    ctx.owned.forEach(function (h, i) { teams[i % 3].push(h); });
    return '<p>Mock drills are free (no energy). Heroes are dealt across the three teams by roster order. Runs: <b>' + st.runs + '</b></p>' +
      grid(DRILL_ARENAS.map(function (a, i) {
        var best = st.best[i] || 0, tier = drillTier(a, best);
        var next = tier < 4 ? 'Next tier ' + TIER_NAMES[tier + 1] + ' at ' + a.tiers[tier] + ' — ' + (a.tiers[tier] - best) + ' points away' : 'Highest tier held';
        return '<b>' + ctx.esc(a.name) + '</b><br>Team: ' +
          (teams[i].length ? teams[i].map(function (h) { return ctx.esc(h.name); }).join(', ') : 'no heroes dealt') +
          '<br>Best score ' + best + ' · ' + TIER_NAMES[tier] + '<br>' + next +
          '<br>Tiers: ' + a.tiers.map(function (n, j) { return TIER_NAMES[j + 1] + ' ' + n; }).join(' · ') +
          '<br>' + ctx.btn('run', 'Run mock drill (free)', String(i), !teams[i].length);
      })) +
      row(ctx.btn('runAll', 'Run all three drills (free)', '', !ctx.owned.length)) +
      '<p>A failed drill costs nothing and locks nobody: every hero stays available for real battles.</p>';
  },
  actions: {
    run: function (ctx, arg) { return drillRun(ctx, parseInt(arg, 10) || 0); },
    runAll: function (ctx) {
      if (!ctx.owned.length) return noHero();
      return [0, 1, 2].map(function (i) { return drillRun(ctx, i); }).join(' ');
    }
  }
});
function drillRun(ctx, i) {
  var st = D(ctx, 'c_threeTeamDrill', { best: [0, 0, 0], runs: 0, order: [] });
  if (!Array.isArray(st.best)) st.best = [0, 0, 0];
  var team = ctx.owned.filter(function (h, idx) { return idx % 3 === i; });
  if (!team.length) return DRILL_ARENAS[i].name + ': no heroes dealt to this team.';
  st.runs++;
  var score = Math.round(team.length * heroPow(ctx) * (0.8 + Math.random() * 0.9)) + ri(0, 150);
  var tier = drillTier(DRILL_ARENAS[i], score);
  var isBest = score > (st.best[i] || 0);
  if (isBest) st.best[i] = score;
  var r = tier >= 1 ? ctx.reward({ gold: tier * 60 }) : '';
  var next = tier < 4 ? ' ' + (DRILL_ARENAS[i].tiers[tier] - score) + ' points from ' + TIER_NAMES[tier + 1] + '.' : ' Highest tier.';
  return DRILL_ARENAS[i].name + ': score ' + score + ' (' + TIER_NAMES[tier] + ')' +
    (isBest ? ', a new best' : '') + '.' + next + (r ? ' ' + r : ' Below Bronze — no reward, and no hero is locked.');
}

/* ================= 12. Rotating Test Sites ================= */
var TEST_SITES = [
  { name: 'Site of First Sparks', offset: 0, foe: 140, modifier: 'Arena criteria: Ember trials count double toward rating' },
  { name: 'Site of the Long Rain', offset: 2, foe: 260, modifier: 'Arena criteria: Tide trials count double toward rating' },
  { name: 'Site of Iron Roots', offset: 4, foe: 400, modifier: 'Arena criteria: Thorn trials count double toward rating' },
  { name: 'Site of the Ninth Bell', offset: 7, foe: 580, modifier: 'Arena criteria: every trial counts toward the Crown tier' }
];
F.push({
  id: 'test-sites', title: 'Rotating Test Sites', cat: 'Modes',
  desc: 'Four test sites open on staggered dates. Clear one to unlock its arena criteria modifier for good.',
  render: function (ctx) {
    var st = D(ctx, 'c_testSites', { firstSeen: ctx.today, cleared: {} });
    if (!st.firstSeen) st.firstSeen = ctx.today;
    return '<p>Sites opened from your first visit on <b>' + ctx.esc(st.firstSeen) + '</b>. Today is ' + ctx.esc(ctx.today) + '.</p>' +
      grid(TEST_SITES.map(function (s, i) {
        var opens = addDays(st.firstSeen, s.offset);
        var open = ctx.today >= opens, cleared = !!st.cleared[i];
        return '<b>' + ctx.esc(s.name) + '</b><br>' +
          (cleared ? 'Cleared — modifier active' : open ? 'Open now · foe rated ' + s.foe : 'Opens ' + opens + ' (' + dayDiff(ctx.today, opens) + ' day(s) away)') +
          '<br>' + ctx.esc(s.modifier) +
          '<br>' + ctx.btn('clear', cleared ? 'Cleared' : 'Attempt site · 8 Energy', String(i), cleared || !open);
      })) +
      '<p><b>Active arena criteria modifiers:</b> ' +
      (TEST_SITES.filter(function (s, i) { return st.cleared[i]; }).map(function (s) { return ctx.esc(s.modifier); }).join(' · ') || 'none yet') + '</p>';
  },
  actions: {
    clear: function (ctx, arg) {
      var st = D(ctx, 'c_testSites', { firstSeen: ctx.today, cleared: {} });
      var i = parseInt(arg, 10) || 0, s = TEST_SITES[i];
      if (!s) return 'Unknown site.';
      if (st.cleared[i]) return s.name + ' is already cleared; its modifier stays active.';
      var opens = addDays(st.firstSeen || ctx.today, s.offset);
      if (ctx.today < opens) return s.name + ' opens on ' + opens + '. The stagger is by date, not by spending.';
      var e = spendEn(ctx, { energy: 8 }); if (e) return e;
      if (ctx.power / 3 + heroPow(ctx) + ri(0, 180) >= s.foe) {
        st.cleared[i] = ctx.today;
        var r = ctx.reward({ gold: 350 + i * 150, essence: 1 });
        ctx.log('Test Sites: cleared ' + s.name + '; modifier unlocked.');
        return s.name + ' cleared. Modifier unlocked: ' + s.modifier + '. ' + r;
      }
      return 'Turned back at ' + s.name + ' (foe rated ' + s.foe + '). Grow stronger and retry; the site stays open.';
    }
  }
});

/* ================= 13. Talent Plan Mode ================= */
var TALENT_NODES = [
  { id: 'roots', name: 'Deep Roots', gold: 200, essence: 0, effect: 'Sturdier stance in long fights' },
  { id: 'edge', name: 'Keen Edge', gold: 300, essence: 0, effect: 'Sharper opening strikes', needs: 'roots' },
  { id: 'ward', name: 'Thorn Ward', gold: 300, essence: 1, effect: 'Answers attackers in kind', needs: 'roots' },
  { id: 'stride', name: 'Long Stride', gold: 450, essence: 1, effect: 'Reaches the back line sooner', needs: 'edge' },
  { id: 'bloom', name: 'Second Bloom', gold: 450, essence: 1, effect: 'Recovers once when felled', needs: 'ward' },
  { id: 'crown', name: 'Hollow Crown', gold: 800, essence: 3, effect: 'The court itself takes notice', needs: 'stride' }
];
F.push({
  id: 'talent-plan', title: 'Talent Plan Mode', cat: 'Heroes',
  desc: 'Plan first, pay later. Click nodes in sequence to draft a build, see the full cost up front, then apply it when you can afford it.',
  render: function (ctx) {
    var st = D(ctx, 'c_talentPlan', { plan: {}, applied: {}, last: null });
    var id = heroId(ctx, 'talentHero', st.last);
    var plan = id ? (st.plan[id] || []) : [];
    var applied = id ? (st.applied[id] || []) : [];
    var cost = planCost(plan.filter(function (n) { return applied.indexOf(n) < 0; }));
    var html = row(heroSel(ctx, 'talentHero', id) +
      ctx.btn('apply', 'Apply plan · ' + cost.gold + ' Gold, ' + cost.essence + ' Essence', '', !plan.length) +
      ctx.btn('reset', 'Reset plan', '', !plan.length));
    if (!id) return html + '<p>No owned heroes to plan for yet.</p>';
    html += '<p><b>' + ctx.esc(ctx.heroName(id)) + '</b> · Planned in order: ' +
      (plan.length ? plan.map(function (n, i) { return (i + 1) + '. ' + ctx.esc(nodeName(n)); }).join(' → ') : 'nothing yet') +
      '<br>Already applied: ' + (applied.length ? applied.map(function (n) { return ctx.esc(nodeName(n)); }).join(', ') : 'none') +
      '<br><b>Total cost to apply:</b> ' + cost.gold + ' Gold, ' + cost.essence + ' Crown Essence (pay later, all at once)</p>' +
      grid(TALENT_NODES.map(function (n) {
        var inPlan = plan.indexOf(n.id), isApplied = applied.indexOf(n.id) >= 0;
        return '<b>' + ctx.esc(n.name) + '</b><br>' + ctx.esc(n.effect) + '<br>Cost ' + n.gold + ' Gold' +
          (n.essence ? ', ' + n.essence + ' Essence' : '') +
          (n.needs ? '<br>Needs ' + ctx.esc(nodeName(n.needs)) + ' planned or applied first' : '') +
          '<br>' + (isApplied ? 'Applied' : inPlan >= 0 ? 'Planned at step ' + (inPlan + 1) : 'Not planned') +
          '<br>' + ctx.btn('toggle', isApplied ? 'Applied' : inPlan >= 0 ? 'Remove from plan' : 'Add to plan', n.id, isApplied);
      }));
    return html;
  },
  actions: {
    toggle: function (ctx, arg) {
      var st = D(ctx, 'c_talentPlan', { plan: {}, applied: {}, last: null });
      var id = heroId(ctx, 'talentHero', st.last); if (!id) return noHero();
      var node = TALENT_NODES.find(function (n) { return n.id === arg; });
      if (!node) return 'Unknown talent node.';
      st.last = id;
      var plan = st.plan[id] = st.plan[id] || [];
      var applied = st.applied[id] || [];
      var at = plan.indexOf(node.id);
      if (at >= 0) {
        var dependents = TALENT_NODES.filter(function (n) { return n.needs === node.id && plan.indexOf(n.id) >= 0; });
        if (dependents.length) return 'Remove ' + dependents.map(function (n) { return n.name; }).join(', ') + ' first — they build on ' + node.name + '.';
        plan.splice(at, 1);
        return node.name + ' removed from the plan. Nothing was paid.';
      }
      if (node.needs && plan.indexOf(node.needs) < 0 && applied.indexOf(node.needs) < 0) {
        return node.name + ' needs ' + nodeName(node.needs) + ' planned or applied first.';
      }
      plan.push(node.id);
      var cost = planCost(plan.filter(function (n) { return applied.indexOf(n) < 0; }));
      return node.name + ' planned at step ' + plan.length + '. Total to apply later: ' + cost.gold + ' Gold, ' + cost.essence + ' Essence.';
    },
    reset: function (ctx) {
      var st = D(ctx, 'c_talentPlan', { plan: {}, applied: {}, last: null });
      var id = heroId(ctx, 'talentHero', st.last); if (!id) return noHero();
      st.plan[id] = []; st.last = id;
      return 'Plan cleared for ' + ctx.heroName(id) + '. Applied talents are untouched and nothing was charged.';
    },
    apply: function (ctx) {
      var st = D(ctx, 'c_talentPlan', { plan: {}, applied: {}, last: null });
      var id = heroId(ctx, 'talentHero', st.last); if (!id) return noHero();
      var plan = st.plan[id] || [], applied = st.applied[id] = st.applied[id] || [];
      var fresh = plan.filter(function (n) { return applied.indexOf(n) < 0; });
      if (!fresh.length) return 'Nothing new to apply. Plan a node first.';
      var cost = planCost(fresh);
      var e = spendEn(ctx, { gold: cost.gold, essence: cost.essence }); if (e) return e + ' The plan is kept for later.';
      fresh.forEach(function (n) { applied.push(n); });
      st.plan[id] = []; st.last = id;
      ctx.log('Talent Plan: applied ' + fresh.map(nodeName).join(', ') + ' to ' + ctx.heroName(id) + '.');
      return 'Applied to ' + ctx.heroName(id) + ': ' + fresh.map(nodeName).join(', ') +
        ' for ' + cost.gold + ' Gold, ' + cost.essence + ' Essence.';
    }
  }
});
function nodeName(id) { var n = TALENT_NODES.find(function (x) { return x.id === id; }); return n ? n.name : id; }
function planCost(ids) {
  return ids.reduce(function (a, id) {
    var n = TALENT_NODES.find(function (x) { return x.id === id; });
    if (n) { a.gold += n.gold; a.essence += n.essence; }
    return a;
  }, { gold: 0, essence: 0 });
}

/* ================= 14. Guild Charter ================= */
var CHARTERS = [
  { id: 'harvest', name: 'Charter of the Harvest', bonus: 'Daily tithe of 400 Gold', reward: { gold: 400 } },
  { id: 'study', name: 'Charter of the Study', bonus: 'Daily grant of 2 Crown Essence', reward: { essence: 2 } },
  { id: 'vanguard', name: 'Charter of the Vanguard', bonus: 'Daily ration of 30 Energy', reward: { energy: 30 } },
  { id: 'merchant', name: 'Charter of the Merchant', bonus: 'Daily parcel of 2 Hollow Shards', reward: { mat: 'Hollow Shard', matQty: 2 } }
];
F.push({
  id: 'guild-charter', title: 'Guild Charter', cat: 'Guild',
  desc: 'Choose one of four guild charters. Each daily bonus is worth the same, so pick the shape your roster needs. Changing charter has a 3-day cooldown.',
  render: function (ctx) {
    var st = D(ctx, 'c_guildCharter', { charter: null, since: null, claimed: null });
    var cool = st.since ? Math.max(0, 3 - dayDiff(st.since, ctx.today)) : 0;
    var cur = CHARTERS.find(function (c) { return c.id === st.charter; });
    return '<p>Current charter: <b>' + (cur ? ctx.esc(cur.name) + ' since ' + ctx.esc(st.since) : 'none chosen') + '</b>' +
      (cool ? ' · Changing is on cooldown for ' + cool + ' more day(s).' : '') +
      (st.claimed === ctx.today ? ' · Today bonus claimed.' : '') + '</p>' +
      grid(CHARTERS.map(function (c) {
        var isCur = st.charter === c.id;
        return '<b>' + ctx.esc(c.name) + '</b><br>' + ctx.esc(c.bonus) + '<br>Value: equal to every other charter' +
          '<br>' + ctx.btn('choose', isCur ? 'Current charter' : (st.charter ? 'Change to this charter' : 'Adopt this charter'), c.id, isCur || cool > 0);
      })) +
      row(ctx.btn('claim', 'Claim daily charter bonus', '', !cur || st.claimed === ctx.today)) +
      '<p>All four bonuses carry the same value by design; the choice is about what your account is short of, not about a stronger charter.</p>';
  },
  actions: {
    choose: function (ctx, arg) {
      var st = D(ctx, 'c_guildCharter', { charter: null, since: null, claimed: null });
      var c = CHARTERS.find(function (x) { return x.id === arg; });
      if (!c) return 'Unknown charter.';
      if (st.charter === c.id) return c.name + ' is already your charter.';
      if (st.since) {
        var left = 3 - dayDiff(st.since, ctx.today);
        if (left > 0) return 'Charter changes cool down for 3 days. ' + left + ' day(s) remain.';
      }
      var first = !st.charter;
      st.charter = c.id; st.since = ctx.today;
      ctx.log('Guild Charter: ' + (first ? 'adopted ' : 'changed to ') + c.name + '.');
      return (first ? 'Adopted ' : 'Changed to ') + c.name + '. Daily bonus: ' + c.bonus + '. Next change in 3 days.';
    },
    claim: function (ctx) {
      var st = D(ctx, 'c_guildCharter', { charter: null, since: null, claimed: null });
      var c = CHARTERS.find(function (x) { return x.id === st.charter; });
      if (!c) return 'Adopt a charter first.';
      if (st.claimed === ctx.today) return 'Today charter bonus is already claimed.';
      st.claimed = ctx.today;
      return c.name + ' pays its daily bonus. ' + ctx.reward(c.reward);
    }
  }
});

/* ================= 15. Diegetic Screens ================= */
var DIEGETIC_TABS = [
  { id: 'stone', label: 'Quest Stone', bg: 'linear-gradient(180deg,#3a3630,#26231f)', ink: '#f0e6d2', edge: '#8a7f68' },
  { id: 'scroll', label: 'Map Scroll', bg: 'linear-gradient(180deg,#e8d9b0,#d9c48e)', ink: '#3a2c14', edge: '#a98d55' },
  { id: 'anvil', label: 'Forge Anvil', bg: 'linear-gradient(180deg,#2e2a30,#1c1a20)', ink: '#f3e2c8', edge: '#7a5a3a' }
];
F.push({
  id: 'diegetic-screens', title: 'Diegetic Screens', cat: 'QoL',
  desc: 'Menus that live inside the world: quests carved on a stone book, routes inked on a map scroll, work done at the forge anvil. Text stays readable on every surface.',
  render: function (ctx) {
    var st = D(ctx, 'c_diegetic', { tab: 'stone', quests: 0, routes: 0, forge: 0 });
    var tab = DIEGETIC_TABS.find(function (t) { return t.id === st.tab; }) || DIEGETIC_TABS[0];
    var body = '';
    if (tab.id === 'stone') {
      body = '<b>Quest Stone</b><br>Carved deep, read at a glance:<br>' +
        '· Cull the thorn wolves at the ford (quests done: ' + st.quests + ')<br>' +
        '· Carry the bell-metal to the chapel<br>· Name what waits under the stair<br>' +
        ctx.btn('quest', 'Take a carved quest · 6 Energy');
    } else if (tab.id === 'scroll') {
      body = '<b>Map Scroll</b><br>Inked routes, honest distances:<br>' +
        '· Ford to chapel: half a day (routes charted: ' + st.routes + ')<br>' +
        '· Chapel to ash bridge: one day, toll of 150 Gold<br>· Beyond the bridge the ink runs out<br>' +
        ctx.btn('route', 'Chart the ash bridge route · 150 Gold');
    } else {
      body = '<b>Forge Anvil</b><br>Iron remembers every hammer:<br>' +
        '· Forge level ' + st.forge + ' — each level tempers the next blade<br>' +
        '· Next tempering: ' + (200 + st.forge * 150) + ' Gold<br>' +
        ctx.btn('forge', 'Temper at the anvil · ' + (200 + st.forge * 150) + ' Gold');
    }
    return row(DIEGETIC_TABS.map(function (t) {
      return ctx.btn('tab', (t.id === tab.id ? '[ ' : '') + t.label + (t.id === tab.id ? ' ]' : ''), t.id);
    }).join('')) +
      '<div style="margin:10px;padding:18px;border:2px solid ' + tab.edge + ';border-radius:8px;background:' + tab.bg +
      ';color:' + tab.ink + ';font-size:15px;line-height:1.65">' + body + '</div>' +
      '<p>Three surfaces, one rule: the theme serves the text, never the other way round.</p>';
  },
  actions: {
    tab: function (ctx, arg) {
      var st = D(ctx, 'c_diegetic', { tab: 'stone', quests: 0, routes: 0, forge: 0 });
      var t = DIEGETIC_TABS.find(function (x) { return x.id === arg; });
      if (!t) return 'Unknown surface.';
      st.tab = t.id;
      return 'Now reading the ' + t.label + '.';
    },
    quest: function (ctx) {
      var st = D(ctx, 'c_diegetic', { tab: 'stone', quests: 0, routes: 0, forge: 0 });
      var e = spendEn(ctx, { energy: 6 }); if (e) return e;
      st.quests++;
      var r = ctx.reward({ gold: ri(140, 260) });
      return 'Quest carved, quest done (' + st.quests + ' total). ' + r;
    },
    route: function (ctx) {
      var st = D(ctx, 'c_diegetic', { tab: 'stone', quests: 0, routes: 0, forge: 0 });
      var e = spendEn(ctx, { gold: 150 }); if (e) return e;
      st.routes++;
      var r = ctx.reward({ essence: 1, mat: 'Hollow Shard', matQty: 1 });
      return 'Route charted in fresh ink (' + st.routes + ' total). The far bank yields: ' + r;
    },
    forge: function (ctx) {
      var st = D(ctx, 'c_diegetic', { tab: 'stone', quests: 0, routes: 0, forge: 0 });
      var cost = 200 + st.forge * 150;
      var e = spendEn(ctx, { gold: cost }); if (e) return e;
      st.forge++;
      var r = ctx.reward({ mat: 'Tempered Steel', matQty: 1 });
      ctx.log('Diegetic Screens: forge reached level ' + st.forge + '.');
      return 'The anvil rings true. Forge level ' + st.forge + '. ' + r;
    }
  }
});

/* ================= Reserve: Compendium Notes ================= */
var COMPENDIUM = [
  { topic: 'The Hollow King', note: 'He counts his teeth each night. One is always missing.' },
  { topic: 'Thorn Wolves', note: 'They hunt by bell-sound, not by scent.' },
  { topic: 'The Sunken Stair', note: 'Every third step is a lie; the water knows which.' },
  { topic: 'Bell-Metal', note: 'Cast only on nights when the chapel bell stays silent.' },
  { topic: 'Ashen Bridge', note: 'The toll is paid in coin, or in a remembered name.' },
  { topic: 'Crown Essence', note: 'It condenses where oaths were broken kindly.' }
];
F.push({
  id: 'compendium-notes', title: 'Compendium Notes', cat: 'Chronicle', reserve: true,
  desc: 'Reserve: a field compendium. Spend energy to research entries, bookmark the ones that matter, and fill the book.',
  render: function (ctx) {
    var st = D(ctx, 'c_compendium', { known: {}, marks: {} });
    var knownCount = COMPENDIUM.filter(function (e) { return st.known[e.topic]; }).length;
    return ctx.bar(knownCount, COMPENDIUM.length, 'Entries researched') +
      grid(COMPENDIUM.map(function (e) {
        var known = !!st.known[e.topic], marked = !!st.marks[e.topic];
        return '<b>' + ctx.esc(e.topic) + '</b>' + (marked ? ' · bookmarked' : '') + '<br>' +
          (known ? ctx.esc(e.note) : 'Not yet researched.') + '<br>' +
          (known ? ctx.btn('mark', marked ? 'Remove bookmark' : 'Bookmark', e.topic)
                 : ctx.btn('research', 'Research · 5 Energy', e.topic));
      }));
  },
  actions: {
    research: function (ctx, arg) {
      var st = D(ctx, 'c_compendium', { known: {}, marks: {} });
      var e = COMPENDIUM.find(function (x) { return x.topic === arg; });
      if (!e) return 'Unknown entry.';
      if (st.known[e.topic]) return e.topic + ' is already in the compendium.';
      var err = spendEn(ctx, { energy: 5 }); if (err) return err;
      st.known[e.topic] = ctx.today;
      var r = ctx.reward({ gold: 80 });
      return 'Researched: ' + e.topic + ' — ' + e.note + ' ' + r;
    },
    mark: function (ctx, arg) {
      var st = D(ctx, 'c_compendium', { known: {}, marks: {} });
      if (!st.known[arg]) return 'Research the entry before bookmarking it.';
      st.marks[arg] = !st.marks[arg];
      return arg + (st.marks[arg] ? ' bookmarked.' : ' bookmark removed.');
    }
  }
});

/* ================= Reserve: Relic Upgrade Run ================= */
var RELICS = [
  { id: 'lantern', name: 'Grave Lantern', effect: 'Lights one extra node of warning' },
  { id: 'bell', name: 'Small Bell', effect: 'Startles foes at the first blow' },
  { id: 'key', name: 'Tooth Key', effect: 'Opens one locked cache per run' }
];
F.push({
  id: 'relic-upgrade-run', title: 'Relic Upgrade Run', cat: 'Modes', reserve: true,
  desc: 'Reserve: relics grow inside the run. Earn run shards node by node and spend them mid-run; upgrades last until you retreat or fall.',
  render: function (ctx) {
    var st = D(ctx, 'c_relicRun', { depth: 0, shards: 0, levels: {}, best: 0, runs: 0 });
    return '<p>Run depth <b>' + st.depth + '</b> · Run shards <b>' + st.shards + '</b> · Best depth ' + st.best +
      ' · Runs finished ' + st.runs + '</p>' +
      grid(RELICS.map(function (r) {
        var lv = st.levels[r.id] || 0, cost = 2 + lv;
        return '<b>' + ctx.esc(r.name) + '</b> · Lv ' + lv + '<br>' + ctx.esc(r.effect) +
          '<br>' + ctx.btn('upgrade', 'Upgrade mid-run · ' + cost + ' shards', r.id, st.shards < cost);
      })) +
      row(ctx.btn('advance', 'Advance one node · 6 Energy') +
          ctx.btn('retreat', 'Retreat and bank shards as gold', '', st.depth === 0)) +
      '<p>Deeper nodes pay more shards and hit harder. Relic levels reset when the run ends; banked gold does not.</p>';
  },
  actions: {
    advance: function (ctx) {
      var st = D(ctx, 'c_relicRun', { depth: 0, shards: 0, levels: {}, best: 0, runs: 0 });
      var e = spendEn(ctx, { energy: 6 }); if (e) return e;
      var relicBonus = RELICS.reduce(function (a, r) { return a + (st.levels[r.id] || 0) * 35; }, 0);
      var foe = 110 + st.depth * 70;
      if (heroPow(ctx) + relicBonus + ri(0, 150) >= foe) {
        st.depth++; st.best = Math.max(st.best, st.depth);
        var gain = 1 + Math.floor(st.depth / 3);
        st.shards += gain;
        return 'Node ' + st.depth + ' cleared. +' + gain + ' run shard(s) (holding ' + st.shards + '). Upgrade a relic now, or push deeper.';
      }
      var kept = Math.floor(st.shards / 2);
      var r = kept ? ctx.reward({ gold: kept * 40 }) : '';
      ctx.log('Relic Run: fell at depth ' + st.depth + '.');
      st.depth = 0; st.shards = 0; st.levels = {}; st.runs++;
      return 'The run ends at depth ' + (st.best) + ' best. Relics cool to level 0.' + (r ? ' Half the shards were salvaged: ' + r : '');
    },
    upgrade: function (ctx, arg) {
      var st = D(ctx, 'c_relicRun', { depth: 0, shards: 0, levels: {}, best: 0, runs: 0 });
      var relic = RELICS.find(function (r) { return r.id === arg; });
      if (!relic) return 'Unknown relic.';
      if (st.depth === 0) return 'Relics upgrade mid-run. Advance at least one node first.';
      var lv = st.levels[relic.id] || 0, cost = 2 + lv;
      if (st.shards < cost) return 'Needs ' + cost + ' run shards; holding ' + st.shards + '.';
      st.shards -= cost; st.levels[relic.id] = lv + 1;
      return relic.name + ' rises to level ' + (lv + 1) + ' for this run. ' + st.shards + ' shard(s) left.';
    },
    retreat: function (ctx) {
      var st = D(ctx, 'c_relicRun', { depth: 0, shards: 0, levels: {}, best: 0, runs: 0 });
      if (st.depth === 0) return 'No run in progress.';
      var r = ctx.reward({ gold: st.shards * 60, essence: st.depth >= 6 ? 1 : 0 });
      ctx.log('Relic Run: retreated at depth ' + st.depth + '.');
      st.depth = 0; st.shards = 0; st.levels = {}; st.runs++;
      return 'Retreated with the relics cooling. Banked: ' + (r || 'nothing') + '.';
    }
  }
});

/* ================= Reserve: Power Saving ================= */
F.push({
  id: 'power-saving', title: 'Power Saving Idle', cat: 'QoL', reserve: true,
  desc: 'Reserve: a dim idle screen for long sessions. This local toggle dims this panel and tracks idle rewards; it does not change your device settings.',
  render: function (ctx) {
    var st = D(ctx, 'c_powerSaving', { on: false, dim: 'Soft', idleMinutes: 0, claimed: 0 });
    var wrap = st.on
      ? 'margin:10px;padding:16px;border:1px solid rgba(201,162,77,.4);border-radius:8px;background:#0a0810;color:#b8ab8c'
      : 'margin:10px;padding:16px;border:1px solid rgba(201,162,77,.4);border-radius:8px';
    return '<div style="' + wrap + '"><b>Idle screen: ' + (st.on ? 'ON (' + ctx.esc(st.dim) + ' dim)' : 'OFF') + '</b><br>' +
      'Idle time banked: ' + st.idleMinutes + ' minute(s) · Rewards claimed ' + st.claimed + ' time(s)<br>' +
      'While idle, the court gathers 20 Gold per 10 idle minutes, capped at 200 Gold per claim.</div>' +
      row(ctx.btn('toggle', st.on ? 'Turn idle screen off' : 'Turn idle screen on') +
        sel(ctx, 'dimLevel', ['Soft', 'Deep', 'Near-dark'], st.dim) + ctx.btn('dim', 'Set dim level') +
        ctx.btn('idle', 'Idle 10 minutes', '', !st.on) +
        ctx.btn('claim', 'Claim idle rewards', '', st.idleMinutes < 10)) +
      '<p>Honest scope: this dims the game panel and tracks idle time locally. Battery use on the device itself is unchanged.</p>';
  },
  actions: {
    toggle: function (ctx) {
      var st = D(ctx, 'c_powerSaving', { on: false, dim: 'Soft', idleMinutes: 0, claimed: 0 });
      st.on = !st.on;
      return 'Idle screen ' + (st.on ? 'on (' + st.dim + ' dim). The court gathers quietly.' : 'off. Full light restored.');
    },
    dim: function (ctx) {
      var st = D(ctx, 'c_powerSaving', { on: false, dim: 'Soft', idleMinutes: 0, claimed: 0 });
      st.dim = ctx.selVal('dimLevel') || st.dim;
      return 'Dim level set to ' + st.dim + '.';
    },
    idle: function (ctx) {
      var st = D(ctx, 'c_powerSaving', { on: false, dim: 'Soft', idleMinutes: 0, claimed: 0 });
      if (!st.on) return 'Turn the idle screen on first.';
      st.idleMinutes += 10;
      return 'Ten quiet minutes pass. Idle bank: ' + st.idleMinutes + ' minute(s).';
    },
    claim: function (ctx) {
      var st = D(ctx, 'c_powerSaving', { on: false, dim: 'Soft', idleMinutes: 0, claimed: 0 });
      if (st.idleMinutes < 10) return 'Idle at least 10 minutes before claiming.';
      var gold = Math.min(200, Math.floor(st.idleMinutes / 10) * 20);
      st.idleMinutes = 0; st.claimed++;
      return 'Idle rewards claimed. ' + ctx.reward({ gold: gold });
    }
  }
});

/* ================= Reserve: Fair Arena ================= */
F.push({
  id: 'fair-arena', title: 'Fair Arena', cat: 'Modes', reserve: true,
  desc: 'Reserve: an equalized arena (NPC opponents, local simulation). Power is levelled, attempts and rating are shown up front, and test-site modifiers count.',
  render: function (ctx) {
    var st = D(ctx, 'c_fairArena', { rating: 1000, wins: 0, losses: 0, day: null, attempts: 5 });
    if (st.day !== ctx.today) { st.day = ctx.today; st.attempts = 5; }
    var sites = (ctx.S.c_testSites && ctx.S.c_testSites.cleared) || {};
    var modCount = Object.keys(sites).length;
    return grid([
      '<b>Rating</b><br>' + st.rating,
      '<b>Record vs NPC</b><br>' + st.wins + ' wins · ' + st.losses + ' losses',
      '<b>Attempts today</b><br>' + st.attempts + ' of 5 left',
      '<b>Equalized power</b><br>Both sides fight at 500 · your test-site modifiers: ' + modCount
    ]) +
      row(ctx.btn('fight', 'Fight an NPC rival · 1 attempt', '', st.attempts <= 0)) +
      '<p>Equal footing means roster size and gear do not decide this — the draw and your modifiers do. Attempts refill tomorrow.</p>';
  },
  actions: {
    fight: function (ctx) {
      var st = D(ctx, 'c_fairArena', { rating: 1000, wins: 0, losses: 0, day: null, attempts: 5 });
      if (st.day !== ctx.today) { st.day = ctx.today; st.attempts = 5; }
      if (st.attempts <= 0) return 'No attempts left today. They refill tomorrow.';
      if (!ctx.owned.length) return noHero();
      st.attempts--;
      var sites = (ctx.S.c_testSites && ctx.S.c_testSites.cleared) || {};
      var modBonus = Object.keys(sites).length * 12;
      var mine = 500 + modBonus + ri(0, 160), theirs = 500 + ri(0, 160);
      if (mine >= theirs) {
        st.wins++; st.rating += 18;
        var r = ctx.reward({ gold: 220 });
        return 'Victory over the NPC rival, ' + mine + ' to ' + theirs + ' on equal footing. Rating ' + st.rating + ' (+18). ' + r +
          ' Attempts left: ' + st.attempts + '.';
      }
      st.losses++; st.rating = Math.max(100, st.rating - 12);
      return 'Defeat to the NPC rival, ' + mine + ' to ' + theirs + ' on equal footing. Rating ' + st.rating + ' (-12). Attempts left: ' + st.attempts + '.';
    }
  }
});
})();
