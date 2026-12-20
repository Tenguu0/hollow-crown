/* scan898 part B — 15 features + 3 reserves. Additive local systems only:
   state lives in ctx.S (save.scan898), costs/rewards go through ctx.spend /
   ctx.reward, NPC or simulated parts are labelled as such in the UI.
   Owned hero shape (main.js): save.owned[id] = {lvl, xp, bond, battles, star}.
   Gear shape: save.gearInv = [{uid, id, lvl}], save.equipped[heroId] = {slot: uid}. */
'use strict';
(function () {
  const F = window.__hc898Features = window.__hc898Features || [];

  /* ---------- shared helpers ---------- */
  function st(ctx, key, def) {
    if (!ctx.S[key] || typeof ctx.S[key] !== 'object') ctx.S[key] = def;
    return ctx.S[key];
  }
  function cells(items) {
    return '<div class="hc898-grid">' + items.map(function (c) {
      return '<div class="hc898-cell">' + c + '</div>';
    }).join('') + '</div>';
  }
  function row(inner) { return '<div class="hc898-row">' + inner + '</div>'; }
  function note(t) { return '<p>' + t + '</p>'; }
  function daysBetween(a, b) { // b - a, in whole days, dates are YYYY-MM-DD
    if (!a || !b) return 9999;
    return Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  }
  function weekKey(ctx) {
    const d = new Date(ctx.today + 'T00:00:00Z');
    const onejan = Date.UTC(d.getUTCFullYear(), 0, 1);
    const wk = Math.ceil((((d - onejan) / 86400000) + 1) / 7);
    return d.getUTCFullYear() + '-W' + wk;
  }
  function own(ctx, id) { return (ctx.save.owned && ctx.save.owned[id]) || null; }
  function lvlOf(ctx, id) { const o = own(ctx, id); return o ? (o.lvl || 1) : 0; }
  function starOf(ctx, id) { const o = own(ctx, id); return o ? (o.star || 0) : 0; }
  const STAR_CAP = { UR: 10, SSR: 8, SR: 6, R: 5, N: 4 };
  function starCap(ctx, id) {
    const h = ctx.heroes.find(function (x) { return x.id === id; });
    return h ? (STAR_CAP[h.rarity] || 3) : 3;
  }
  function gearDef(ctx, gid) {
    const items = (window.HC && HC.tuning && HC.tuning.equipment && HC.tuning.equipment.items) || [];
    return items.find(function (g) { return g.id === gid; }) || null;
  }
  function gearName(ctx, inst) {
    const d = gearDef(ctx, inst.id);
    return (d && (d.name_en || d.name)) || inst.id;
  }
  function gearList(ctx) {
    if (Array.isArray(ctx.save.gearInv) && ctx.save.gearInv.length) return ctx.save.gearInv;
    const s = st(ctx, 'sampleGear', { list: [
      { uid: 'sample-1', id: 'sample-oathblade', lvl: 2, sample: true },
      { uid: 'sample-2', id: 'sample-thornbow', lvl: 1, sample: true },
      { uid: 'sample-3', id: 'sample-dawnrobe', lvl: 0, sample: true }
    ] });
    return s.list;
  }
  function gearSelect(ctx, name) {
    return '<select class="hc898-sel" data-sel="' + name + '">' + gearList(ctx).map(function (g) {
      return '<option value="' + ctx.esc(g.uid) + '">' + ctx.esc(gearName(ctx, g)) +
        ' +' + (g.lvl || 0) + (g.sample ? ' (sample)' : '') + '</option>';
    }).join('') + '</select>';
  }
  function findGear(ctx, uid) {
    return gearList(ctx).find(function (g) { return String(g.uid) === String(uid); }) || null;
  }
  function noHeroes(ctx) {
    return ctx.owned.length ? '' :
      note('No owned heroes yet. Summon or recruit a hero first, then return here.');
  }
  // Deterministic pseudo-random from a string seed (stable per day/week).
  function seeded(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
  }

  /* ================================================================
     1. advance-screening [Chronicle]
     Jump to the newest chapter: read recap panels, unlock flag,
     older chapters stay marked unfinished, one-time reward.
     ================================================================ */
  const RECAPS = [
    { ch: 1, title: 'Thornwood', text: 'The crown shattered over Thornwood. You gathered the first shards and met the guild of the Dawn.' },
    { ch: 2, title: 'Ember Road', text: 'The Ember Road burned behind you. A rival claimant seized the coal mines and named himself regent.' },
    { ch: 3, title: 'Frost Chapel', text: 'In the Frost Chapel the choir sang the old oath backwards. One verse is still missing.' },
    { ch: 4, title: 'Void Hollow', text: 'The Void Hollow swallowed a whole banner of knights. Their standard still waves where no wind blows.' },
    { ch: 5, title: 'Glass Court', text: 'The Glass Court judged every claimant and found all of them wanting. You were judged last, and not dismissed.' },
    { ch: 6, title: 'The Hollow Crown', text: 'The newest chapter. The crown is whole enough to wear, and heavy enough to fear. The court waits for your first decree.' }
  ];
  F.push({
    id: 'advance-screening', title: 'Advance Screening', cat: 'Chronicle',
    desc: 'Jump straight to the newest chapter. Read the recap panels first; older chapters you skipped stay marked unfinished and can still be played later.',
    render: function (ctx) {
      const s = st(ctx, 'adv', { read: {}, unlocked: false, claimed: false });
      const readCount = RECAPS.filter(function (r) { return s.read[r.ch]; }).length;
      let h = note('Chapter progress on this save: ' + (ctx.save.clearedCount || 0) +
        ' stages cleared. Advance screening unlocks Chapter 6 without erasing older progress.');
      h += ctx.bar(readCount, RECAPS.length, 'Recap panels read');
      h += cells(RECAPS.map(function (r) {
        const status = r.ch === 6
          ? (s.unlocked ? 'Unlocked by screening' : 'Locked until screening is done')
          : (s.unlocked ? 'Unfinished - still playable' : 'Not screened yet');
        return '<b>Chapter ' + r.ch + ' - ' + ctx.esc(r.title) + '</b><br>' +
          (s.read[r.ch] ? ctx.esc(r.text) : 'Recap not read yet.') +
          '<br><span>' + status + '</span><br>' +
          ctx.btn('read', s.read[r.ch] ? 'Read again' : 'Read recap', r.ch);
      }));
      h += row(
        ctx.btn('unlock', s.unlocked ? 'Chapter 6 already unlocked' : 'Unlock Chapter 6 (needs 4 recaps)',
          '', s.unlocked || readCount < 4) +
        ctx.btn('claim', s.claimed ? 'Screening reward claimed' : 'Claim screening reward',
          '', !s.unlocked || s.claimed)
      );
      if (s.unlocked) {
        h += note('Unfinished chapters kept open: Chapters 1-5. Nothing was auto-completed; ' +
          'their stages, first-clear rewards and story scenes remain exactly as they were.');
      }
      return h;
    },
    actions: {
      read: function (ctx, arg) {
        const s = st(ctx, 'adv', { read: {}, unlocked: false, claimed: false });
        const r = RECAPS.find(function (x) { return String(x.ch) === String(arg); });
        if (!r) return 'Unknown chapter.';
        s.read[r.ch] = true;
        return 'Chapter ' + r.ch + ' recap read: ' + r.title + '.';
      },
      unlock: function (ctx) {
        const s = st(ctx, 'adv', { read: {}, unlocked: false, claimed: false });
        const readCount = RECAPS.filter(function (r) { return s.read[r.ch]; }).length;
        if (s.unlocked) return 'Chapter 6 is already unlocked.';
        if (readCount < 4) return 'Read at least 4 recap panels first (' + readCount + '/4).';
        s.unlocked = true;
        ctx.S.advChapterUnlocked = 6;
        ctx.log('Advance screening: Chapter 6 unlocked, Chapters 1-5 left unfinished.');
        return 'Chapter 6 unlocked. Chapters 1-5 remain unfinished and playable.';
      },
      claim: function (ctx) {
        const s = st(ctx, 'adv', { read: {}, unlocked: false, claimed: false });
        if (!s.unlocked) return 'Unlock Chapter 6 first.';
        if (s.claimed) return 'Screening reward already claimed.';
        s.claimed = true;
        const got = ctx.reward({ gold: 1500, gems: 30, essence: 2, mat: 'chapter-seal', matQty: 1 });
        ctx.log('Advance screening reward claimed.');
        return 'Screening reward: ' + got + '.';
      }
    }
  });

  /* ================================================================
     2. title-music-change [QoL]
     Title screen theme changes as chapters are finished; choose any
     unlocked theme, stored, with a preview note.
     ================================================================ */
  const THEMES = [
    { id: 'dawn', name: 'Dawn Tavern', need: 0, note: 'Warm strings and a low drum, the tavern at first light.' },
    { id: 'thorn', name: 'Thornwood March', need: 10, note: 'Woodwind over marching snare. Unlocks at 10 stages cleared.' },
    { id: 'ember', name: 'Ember Road', need: 25, note: 'Distant forge hammers under a solo cello. Unlocks at 25 stages cleared.' },
    { id: 'frost', name: 'Frost Chapel Choir', need: 50, note: 'A slow choir, one verse missing. Unlocks at 50 stages cleared.' },
    { id: 'crown', name: 'The Hollow Crown', need: 100, note: 'Full court orchestra, crown theme. Unlocks at 100 stages cleared or by advance screening.' }
  ];
  function themeUnlocked(ctx, t) {
    if ((ctx.save.clearedCount || 0) >= t.need) return true;
    if (t.id === 'crown' && ctx.S.advChapterUnlocked) return true;
    return false;
  }
  F.push({
    id: 'title-music-change', title: 'Title Themes', cat: 'QoL',
    desc: 'The title screen and its music change as you finish chapters. Pick any unlocked theme; your choice is stored on this save.',
    render: function (ctx) {
      const s = st(ctx, 'titleTheme', { chosen: 'dawn', previewed: '' });
      let h = note('Stages cleared: ' + (ctx.save.clearedCount || 0) +
        '. Current title theme: <b>' + ctx.esc((THEMES.find(function (t) { return t.id === s.chosen; }) || THEMES[0]).name) + '</b>.');
      h += cells(THEMES.map(function (t) {
        const un = themeUnlocked(ctx, t);
        return '<b>' + ctx.esc(t.name) + '</b><br>' + ctx.esc(t.note) + '<br>' +
          (un ? (s.chosen === t.id ? 'Currently playing on the title screen.' : 'Unlocked.')
              : 'Locked - needs ' + t.need + ' stages cleared.') + '<br>' +
          ctx.btn('preview', 'Preview note', t.id) + ' ' +
          ctx.btn('choose', s.chosen === t.id ? 'In use' : 'Use this theme', t.id, !un || s.chosen === t.id);
      }));
      if (s.previewed) {
        const t = THEMES.find(function (x) { return x.id === s.previewed; });
        if (t) h += note('Preview note for ' + ctx.esc(t.name) + ': ' + ctx.esc(t.note) +
          ' (Text preview only - this panel does not play audio.)');
      }
      return h;
    },
    actions: {
      preview: function (ctx, arg) {
        const s = st(ctx, 'titleTheme', { chosen: 'dawn', previewed: '' });
        const t = THEMES.find(function (x) { return x.id === arg; });
        if (!t) return 'Unknown theme.';
        s.previewed = t.id;
        return 'Preview: ' + t.name + ' - ' + t.note;
      },
      choose: function (ctx, arg) {
        const s = st(ctx, 'titleTheme', { chosen: 'dawn', previewed: '' });
        const t = THEMES.find(function (x) { return x.id === arg; });
        if (!t) return 'Unknown theme.';
        if (!themeUnlocked(ctx, t)) return t.name + ' is still locked (needs ' + t.need + ' stages cleared).';
        s.chosen = t.id;
        ctx.log('Title theme set to ' + t.name + '.');
        return 'Title theme set to ' + t.name + '. It will greet you on the title screen.';
      }
    }
  });

  /* ================================================================
     3. level-swap [Heroes]
     Swap level and star rank of two owned heroes. Gear stays put.
     Gold cost, 7-day cooldown, two-step preview then confirm.
     ================================================================ */
  const SWAP_COST = 2000, SWAP_CD = 7;
  F.push({
    id: 'level-swap', title: 'Throne Swap', cat: 'Heroes',
    desc: 'Swap the level and star rank of two owned heroes. Their gear, bond and battles stay where they are. Costs ' +
      SWAP_COST + ' Gold, once every ' + SWAP_CD + ' days, with a preview before you confirm.',
    render: function (ctx) {
      const s = st(ctx, 'swap', { last: '', pending: null });
      let h = noHeroes(ctx);
      if (ctx.owned.length < 2) return h + note('You need at least two owned heroes to swap.');
      const cdLeft = s.last ? Math.max(0, SWAP_CD - daysBetween(s.last, ctx.today)) : 0;
      h += note(cdLeft > 0
        ? 'Throne Swap is resting: ' + cdLeft + ' day(s) of cooldown left (last swap ' + s.last + ').'
        : 'Throne Swap is ready. Cost ' + SWAP_COST + ' Gold.');
      h += row('<span>Hero A</span>' + ctx.heroSelect('swapA') +
               '<span>Hero B</span>' + ctx.heroSelect('swapB') +
               ctx.btn('preview', 'Preview swap', '', cdLeft > 0));
      if (s.pending) {
        const p = s.pending;
        h += cells([
          '<b>' + ctx.esc(ctx.heroName(p.a)) + '</b><br>Level ' + p.aLvl + ' -&gt; ' + p.bLvl +
            '<br>Star rank ' + p.aStar + ' -&gt; ' + p.newAStar +
            (p.newAStar !== p.bStar ? ' (clamped to this hero rarity cap)' : '') +
            '<br>Gear, bond and battles unchanged.',
          '<b>' + ctx.esc(ctx.heroName(p.b)) + '</b><br>Level ' + p.bLvl + ' -&gt; ' + p.aLvl +
            '<br>Star rank ' + p.bStar + ' -&gt; ' + p.newBStar +
            (p.newBStar !== p.aStar ? ' (clamped to this hero rarity cap)' : '') +
            '<br>Gear, bond and battles unchanged.'
        ]);
        h += note('Preview only - nothing has changed yet. Confirming costs ' + SWAP_COST +
          ' Gold and starts the ' + SWAP_CD + '-day cooldown. XP progress resets to 0 on both heroes.');
        h += row(ctx.btn('confirm', 'Confirm swap (' + SWAP_COST + ' Gold)') +
                 ctx.btn('cancel', 'Cancel preview'));
      }
      return h;
    },
    actions: {
      preview: function (ctx) {
        const s = st(ctx, 'swap', { last: '', pending: null });
        const a = ctx.selVal('swapA'), b = ctx.selVal('swapB');
        if (!a || !b) return 'Pick two heroes first.';
        if (a === b) return 'Pick two different heroes.';
        if (!own(ctx, a) || !own(ctx, b)) return 'Both heroes must be owned.';
        if (s.last && daysBetween(s.last, ctx.today) < SWAP_CD) {
          return 'Cooldown: ' + (SWAP_CD - daysBetween(s.last, ctx.today)) + ' day(s) left.';
        }
        s.pending = {
          a: a, b: b,
          aLvl: lvlOf(ctx, a), bLvl: lvlOf(ctx, b),
          aStar: starOf(ctx, a), bStar: starOf(ctx, b),
          newAStar: Math.min(starOf(ctx, b), starCap(ctx, a)),
          newBStar: Math.min(starOf(ctx, a), starCap(ctx, b))
        };
        return 'Preview ready: ' + ctx.heroName(a) + ' Lv' + s.pending.aLvl + ' <-> ' +
          ctx.heroName(b) + ' Lv' + s.pending.bLvl + '. Confirm below to apply.';
      },
      cancel: function (ctx) {
        const s = st(ctx, 'swap', { last: '', pending: null });
        s.pending = null;
        return 'Swap preview cancelled. Nothing changed.';
      },
      confirm: function (ctx) {
        const s = st(ctx, 'swap', { last: '', pending: null });
        const p = s.pending;
        if (!p) return 'Preview a swap first.';
        const oa = own(ctx, p.a), ob = own(ctx, p.b);
        if (!oa || !ob) { s.pending = null; return 'One of those heroes is no longer owned.'; }
        if (lvlOf(ctx, p.a) !== p.aLvl || lvlOf(ctx, p.b) !== p.bLvl) {
          s.pending = null; return 'Levels changed since the preview. Preview again.';
        }
        if (s.last && daysBetween(s.last, ctx.today) < SWAP_CD) return 'Still on cooldown.';
        const err = ctx.spend({ gold: SWAP_COST });
        if (err) return err;
        oa.lvl = p.bLvl; ob.lvl = p.aLvl;
        oa.star = p.newAStar; ob.star = p.newBStar;
        oa.xp = 0; ob.xp = 0;
        s.last = ctx.today; s.pending = null;
        ctx.log('Throne Swap: ' + ctx.heroName(p.a) + ' and ' + ctx.heroName(p.b) + ' exchanged level and star rank.');
        return 'Swap done. ' + ctx.heroName(p.a) + ' is now Lv' + oa.lvl + ', ' +
          ctx.heroName(p.b) + ' is now Lv' + ob.lvl + '. Gear stayed with its owner.';
      }
    }
  });

  /* ================================================================
     4. arena-fatigue [Modes]
     Defense wins tire the guard: each win adds a fatigue stack
     (-5% defense power, max 5). Resets daily or on formation change.
     ================================================================ */
  const FORMATIONS = ['Dawn Wall', 'Thorn Screen', 'Ember Wedge'];
  function fatigueState(ctx) {
    const s = st(ctx, 'fatigue', { date: ctx.today, wins: 0, stacks: 0, formation: 0, last: '', changedOn: '' });
    if (s.date !== ctx.today) { s.date = ctx.today; s.wins = 0; s.stacks = 0; s.last = ''; }
    return s;
  }
  F.push({
    id: 'arena-fatigue', title: 'Arena Guard Fatigue', cat: 'Modes',
    desc: 'Every successful defense tires your arena guard: each win adds a fatigue stack worth -5% defense power, up to 5 stacks. Fatigue resets daily, or when you change formation.',
    render: function (ctx) {
      const s = fatigueState(ctx);
      const base = ctx.power();
      const eff = Math.round(base * (1 - 0.05 * s.stacks));
      let h = note('Formation: <b>' + FORMATIONS[s.formation] + '</b>. Defense wins today: ' + s.wins +
        '. Fatigue stacks: ' + s.stacks + '/5 (-' + (s.stacks * 5) + '% defense power).');
      h += ctx.bar(s.stacks, 5, 'Fatigue');
      h += cells([
        '<b>Before an attacker strikes</b><br>Base party power ' + base +
          '<br>Effective defense power <b>' + eff + '</b>' +
          '<br>Fatigue penalty -' + (base - eff) + ' power.'
      ]);
      if (s.last) h += note('Last simulated defense: ' + ctx.esc(s.last));
      h += row(ctx.btn('defend', 'Simulate a defense (local NPC attacker)') +
               ctx.btn('formation', 'Change formation (clears fatigue)'));
      h += note('Attackers here are simulated locally by the game; no other player is involved. ' +
        'A held defense pays Gold and adds one fatigue stack.');
      return h;
    },
    actions: {
      defend: function (ctx) {
        const s = fatigueState(ctx);
        const base = ctx.power();
        if (!base) return 'Field a party first - defense power is 0.';
        const eff = Math.round(base * (1 - 0.05 * s.stacks));
        const rnd = seeded('fatigue' + ctx.today + ':' + (s.wins + s.stacks) + ':' + Math.floor(Date.now() / 1000))();
        const attacker = Math.round(base * (0.72 + rnd * 0.55));
        if (eff >= attacker) {
          s.wins += 1;
          s.stacks = Math.min(5, s.stacks + 1);
          const got = ctx.reward({ gold: 220 + s.wins * 30 });
          s.last = 'Held against a simulated attacker of power ' + attacker +
            ' with effective defense ' + eff + '. Fatigue now ' + s.stacks + '/5.';
          ctx.log('Arena defense held. Fatigue ' + s.stacks + '/5.');
          return 'Defense held (' + eff + ' vs ' + attacker + '). ' + got +
            '. Fatigue rises to ' + s.stacks + '/5.';
        }
        s.last = 'Overrun by a simulated attacker of power ' + attacker +
          ' against effective defense ' + eff + '. Fatigue eased to ' +
          Math.max(0, s.stacks - 1) + '/5 after the loss.';
        s.stacks = Math.max(0, s.stacks - 1);
        return 'Defense overrun (' + eff + ' vs ' + attacker + '). No reward; fatigue eases by one stack.';
      },
      formation: function (ctx) {
        const s = fatigueState(ctx);
        s.formation = (s.formation + 1) % FORMATIONS.length;
        const cleared = s.stacks;
        s.stacks = 0; s.changedOn = ctx.today;
        ctx.log('Arena formation changed to ' + FORMATIONS[s.formation] + '; fatigue cleared.');
        return 'Formation changed to ' + FORMATIONS[s.formation] +
          '. Fatigue cleared (' + cleared + ' stack(s) removed). Fresh guard, full defense power.';
      }
    }
  });

  /* ================================================================
     5. season-refund [Economy]
     Seasonal spend ledger: forge spending is recorded, and closing
     the season refunds part of it, itemized, once per season.
     ================================================================ */
  function refundState(ctx) {
    return st(ctx, 'refund', { season: 1, entries: [], claimedSeason: 0 });
  }
  function ledgerAdd(ctx, label, gold, gems) {
    const s = refundState(ctx);
    s.entries.push({ date: ctx.today, label: label, gold: gold || 0, gems: gems || 0 });
    if (s.entries.length > 60) s.entries = s.entries.slice(-60);
  }
  F.push({
    id: 'season-refund', title: 'Season Refund Ledger', cat: 'Economy',
    desc: 'Seasonal forge spending is written into this ledger. When you close the season, half of the recorded Gold and Diamond forge spend comes back, itemized, once per season.',
    render: function (ctx) {
      const s = refundState(ctx);
      const totGold = s.entries.reduce(function (a, e) { return a + e.gold; }, 0);
      const totGems = s.entries.reduce(function (a, e) { return a + e.gems; }, 0);
      let h = note('Season ' + s.season + '. Recorded entries: ' + s.entries.length +
        '. Spend on record: ' + totGold + ' Gold, ' + totGems + ' Diamond. ' +
        'Refund due at season close: ' + Math.floor(totGold / 2) + ' Gold, ' + Math.floor(totGems / 2) + ' Diamond.');
      h += row(ctx.btn('forgeGold', 'Seasonal forge (300 Gold, recorded)') +
               ctx.btn('forgeGems', 'Seasonal masterwork (10 Diamond, recorded)'));
      if (s.entries.length) {
        h += cells(s.entries.slice(-12).map(function (e) {
          return '<b>' + ctx.esc(e.label) + '</b><br>' + ctx.esc(e.date) + '<br>' +
            (e.gold ? e.gold + ' Gold' : '') + (e.gems ? e.gems + ' Diamond' : '') +
            '<br>Refund share: ' + (e.gold ? Math.floor(e.gold / 2) + ' Gold' : Math.floor(e.gems / 2) + ' Diamond');
        }));
      } else {
        h += note('Ledger is empty. Forge something seasonal above and it will be recorded here.');
      }
      const claimed = s.claimedSeason === s.season;
      h += row(ctx.btn('claim', claimed ? 'Season refund already claimed' : 'Close season and claim refund',
        '', claimed || !s.entries.length));
      h += note('Closing the season is your choice and cannot be undone; the next season starts with an empty ledger.');
      return h;
    },
    actions: {
      forgeGold: function (ctx) {
        const err = ctx.spend({ gold: 300 });
        if (err) return err;
        ledgerAdd(ctx, 'Seasonal forge', 300, 0);
        const got = ctx.reward({ mat: 'season-ember', matQty: 1 });
        return 'Forged for 300 Gold and recorded in the ledger. ' + got + '.';
      },
      forgeGems: function (ctx) {
        const err = ctx.spend({ gems: 10 });
        if (err) return err;
        ledgerAdd(ctx, 'Seasonal masterwork', 0, 10);
        const got = ctx.reward({ essence: 1, mat: 'season-ember', matQty: 2 });
        return 'Masterwork forged for 10 Diamond and recorded. ' + got + '.';
      },
      claim: function (ctx) {
        const s = refundState(ctx);
        if (s.claimedSeason === s.season) return 'This season refund was already claimed.';
        if (!s.entries.length) return 'Nothing on the ledger to refund.';
        const totGold = s.entries.reduce(function (a, e) { return a + e.gold; }, 0);
        const totGems = s.entries.reduce(function (a, e) { return a + e.gems; }, 0);
        const lines = s.entries.length;
        s.claimedSeason = s.season;
        const got = ctx.reward({ gold: Math.floor(totGold / 2), gems: Math.floor(totGems / 2) });
        ctx.log('Season ' + s.season + ' closed: refund claimed over ' + lines + ' ledger entries.');
        s.season += 1; s.entries = [];
        return 'Season closed. Refund over ' + lines + ' itemized entries: ' + got +
          '. Season ' + s.season + ' begins with an empty ledger.';
      }
    }
  });

  /* ================================================================
     6. crown-rift [Modes]
     Ten rift tiers. Clearing a tier drops a gear token; a token is
     spent to open the next tier.
     ================================================================ */
  function riftReq(tier) { return Math.round(600 * Math.pow(tier, 1.55)); }
  F.push({
    id: 'crown-rift', title: 'Crown Rift', cat: 'Modes',
    desc: 'Ten tiers of the Crown Rift. Each tier costs Energy and tests your party power. Clearing a tier drops a Rift Gear Token, and opening the next tier spends one token.',
    render: function (ctx) {
      const s = st(ctx, 'rift', { cleared: 0, tokens: 0 });
      const next = s.cleared + 1;
      let h = note('Party power ' + ctx.power() + '. Rift Gear Tokens held: ' + s.tokens +
        '. Tiers cleared: ' + s.cleared + '/10.');
      h += ctx.bar(s.cleared, 10, 'Rift tiers cleared');
      h += cells([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (t) {
        const state = t <= s.cleared ? 'Cleared' : (t === next ? 'Next - open' : 'Sealed');
        return '<b>Tier ' + t + '</b><br>' + state + '<br>Power needed ' + riftReq(t) +
          '<br>Energy ' + (8 + t * 2) + (t > 1 ? '<br>Opens with 1 Rift Gear Token' : '');
      }));
      if (next <= 10) {
        h += row(ctx.btn('attempt', 'Attempt tier ' + next + ' (' + (8 + next * 2) + ' Energy' +
          (next > 1 ? ' + 1 token' : '') + ')'));
      } else {
        h += note('All ten tiers cleared. The rift is quiet - for now.');
      }
      return h;
    },
    actions: {
      attempt: function (ctx) {
        const s = st(ctx, 'rift', { cleared: 0, tokens: 0 });
        const tier = s.cleared + 1;
        if (tier > 10) return 'All ten rift tiers are already cleared.';
        if (tier > 1 && s.tokens < 1) return 'Tier ' + tier + ' needs a Rift Gear Token to open. You hold none.';
        if (ctx.power() < riftReq(tier)) {
          return 'Party power ' + ctx.power() + ' is below tier ' + tier + ' requirement ' +
            riftReq(tier) + '. No Energy or token spent.';
        }
        const err = ctx.spend({ energy: 8 + tier * 2 });
        if (err) return err;
        if (tier > 1) s.tokens -= 1;
        s.cleared = tier; s.tokens += 1;
        const got = ctx.reward({ gold: 400 * tier, essence: tier >= 5 ? 2 : 1, mat: 'rift-shard', matQty: tier });
        ctx.log('Crown Rift tier ' + tier + ' cleared.');
        return 'Tier ' + tier + ' cleared. ' + got + ' and +1 Rift Gear Token (held: ' + s.tokens + ').';
      }
    }
  });

  /* ================================================================
     7. boss-blitz-stop [Modes]
     Ten blitz waves. Stars are locked at the best you have earned;
     stop early or skip the rest once three stars are locked.
     ================================================================ */
  function blitzReq(wave) { return Math.round(500 * Math.pow(wave, 1.4)); }
  F.push({
    id: 'boss-blitz-stop', title: 'Boss Blitz - Early Stop', cat: 'Modes',
    desc: 'Ten waves against the blitz boss. Your star rating is locked at the best you earn and never drops. Stop early for partial rewards, or skip the remaining waves once three stars are locked.',
    render: function (ctx) {
      const s = st(ctx, 'blitz', { active: false, wave: 0, stars: 0, best: 0, runs: 0 });
      let h = note('Party power ' + ctx.power() + '. Best rating so far: ' + s.best +
        ' star(s). Blitz runs finished: ' + s.runs + '.');
      if (!s.active) {
        h += row(ctx.btn('start', 'Start blitz (20 Energy, 10 waves)'));
        h += cells([1, 4, 7, 10].map(function (w) {
          return '<b>Wave ' + w + '</b><br>Power needed ' + blitzReq(w) +
            '<br>Three stars at ' + Math.round(blitzReq(w) * 1.35) + ' power';
        }));
        return h;
      }
      h += ctx.bar(s.wave, 10, 'Waves cleared');
      h += note('Locked rating: <b>' + s.stars + ' star(s)</b> - it cannot drop, whatever happens next. ' +
        'Next wave ' + (s.wave + 1) + ' needs ' + blitzReq(s.wave + 1) + ' power.');
      h += row(ctx.btn('fight', 'Fight wave ' + (s.wave + 1)) +
               ctx.btn('skip', 'Skip remaining waves (three stars locked)', '', s.stars < 3) +
               ctx.btn('stop', 'Stop now and claim', '', s.wave < 1));
      h += note('Stopping now pays by waves cleared and locked stars. Skipping needs three locked stars and pays the full clear.');
      return h;
    },
    actions: {
      start: function (ctx) {
        const s = st(ctx, 'blitz', { active: false, wave: 0, stars: 0, best: 0, runs: 0 });
        if (s.active) return 'A blitz run is already in progress.';
        const err = ctx.spend({ energy: 20 });
        if (err) return err;
        s.active = true; s.wave = 0; s.stars = 0;
        return 'Blitz started. Wave 1 needs ' + blitzReq(1) + ' power; yours is ' + ctx.power() + '.';
      },
      fight: function (ctx) {
        const s = st(ctx, 'blitz', { active: false, wave: 0, stars: 0, best: 0, runs: 0 });
        if (!s.active) return 'Start a blitz run first.';
        const wave = s.wave + 1, req = blitzReq(wave), p = ctx.power();
        if (p < req) {
          return 'Wave ' + wave + ' holds: power ' + p + ' below ' + req +
            '. Your locked ' + s.stars + ' star(s) are safe - stop and claim, or grow stronger.';
        }
        s.wave = wave;
        const earned = p >= req * 1.35 ? 3 : (p >= req * 1.15 ? 2 : 1);
        s.stars = Math.max(s.stars, earned);
        if (s.wave >= 10) return blitzClaim(ctx, s, true);
        return 'Wave ' + wave + ' cleared. Rating locked at ' + s.stars + ' star(s).' +
          (s.stars >= 3 ? ' You may now skip the remaining waves.' : '');
      },
      skip: function (ctx) {
        const s = st(ctx, 'blitz', { active: false, wave: 0, stars: 0, best: 0, runs: 0 });
        if (!s.active) return 'No blitz run in progress.';
        if (s.stars < 3) return 'Skipping needs three locked stars. Current rating: ' + s.stars + '.';
        s.wave = 10;
        return blitzClaim(ctx, s, true);
      },
      stop: function (ctx) {
        const s = st(ctx, 'blitz', { active: false, wave: 0, stars: 0, best: 0, runs: 0 });
        if (!s.active) return 'No blitz run in progress.';
        if (s.wave < 1) return 'Clear at least one wave before stopping for rewards.';
        return blitzClaim(ctx, s, false);
      }
    }
  });
  function blitzClaim(ctx, s, full) {
    const gold = s.wave * 180 + s.stars * 400;
    const got = ctx.reward({ gold: gold, essence: s.stars, mat: 'blitz-coin', matQty: s.wave });
    s.best = Math.max(s.best, s.stars);
    s.runs += 1;
    const msg = (full ? 'Blitz complete. ' : 'Blitz stopped early at wave ' + s.wave + '. ') +
      s.stars + ' star(s) locked. Rewards: ' + got + '.';
    ctx.log('Boss Blitz finished at wave ' + s.wave + ' with ' + s.stars + ' star(s).');
    s.active = false; s.wave = 0; s.stars = 0;
    return msg;
  }

  /* ================================================================
     8. gear-popup-heroes [Heroes]
     Inspect a piece of gear and see which owned heroes it suits,
     with contextual help for its slot.
     ================================================================ */
  const SLOT_HELP = {
    weapon: 'Weapons carry the main attack stat. Give the strongest weapon to the hero who strikes most often.',
    armor: 'Armor keeps front-line heroes standing. Guardians and warriors gain the most from it.',
    helm: 'Helms often mix health and critical stats. Fragile damage dealers benefit quietly.',
    boots: 'Boots raise speed. A faster healer or support acts before the enemy burst lands.',
    ring: 'Rings lean into one stat hard. Match the ring stat to the hero who scales with it.',
    amulet: 'Amulets are flexible. Use them to patch a hero weakest stat or push a strength further.'
  };
  const SLOT_CLASSES = {
    weapon: ['warrior', 'swordsman', 'attacker', 'rogue', 'archer', 'mage'],
    armor: ['guardian', 'warrior', 'knight', 'paladin'],
    helm: ['guardian', 'warrior', 'mage', 'healer'],
    boots: ['rogue', 'archer', 'healer', 'support', 'mage'],
    ring: ['mage', 'attacker', 'rogue', 'archer'],
    amulet: ['healer', 'support', 'mage', 'guardian']
  };
  F.push({
    id: 'gear-popup-heroes', title: 'Gear Fit Finder', cat: 'Heroes',
    desc: 'Pick a piece of gear and see which of your owned heroes it suits best, with help text for its slot. Sample gear is labelled when your bag is empty.',
    render: function (ctx) {
      const s = st(ctx, 'gearPopup', { sel: '' });
      let h = row('<span>Gear</span>' + gearSelect(ctx, 'gearPick') + ctx.btn('inspect', 'Inspect gear'));
      const inst = s.sel ? findGear(ctx, s.sel) : gearList(ctx)[0];
      if (!inst) return h + note('No gear available to inspect.');
      const d = gearDef(ctx, inst.id) || {};
      const slot = String(d.slot || inst.slot || 'weapon').toLowerCase();
      const wanted = SLOT_CLASSES[slot] || [];
      const holder = Object.keys(ctx.save.equipped || {}).find(function (hid) {
        return Object.values(ctx.save.equipped[hid] || {}).some(function (uid) {
          return String(uid) === String(inst.uid);
        });
      });
      h += cells([
        '<b>' + ctx.esc(gearName(ctx, inst)) + ' +' + (inst.lvl || 0) + '</b>' +
        (inst.sample ? '<br>Sample gear (your bag is empty)' : '') +
        '<br>Slot: ' + ctx.esc(slot) + (d.rarity ? '<br>Rarity: ' + ctx.esc(d.rarity) : '') +
        '<br>' + (holder ? 'Currently worn by ' + ctx.esc(ctx.heroName(holder)) + '.' : 'Not equipped by anyone.')
      ]);
      h += note('Help: ' + (SLOT_HELP[slot] || SLOT_HELP.weapon));
      if (!ctx.owned.length) return h + noHeroes(ctx);
      const matches = ctx.owned.slice().sort(function (a, b) {
        const am = wanted.indexOf(String(a.class || '').toLowerCase()) >= 0 ? 1 : 0;
        const bm = wanted.indexOf(String(b.class || '').toLowerCase()) >= 0 ? 1 : 0;
        if (am !== bm) return bm - am;
        return lvlOf(ctx, b.id) - lvlOf(ctx, a.id);
      }).slice(0, 6);
      h += note('Owned heroes who suit this ' + slot + ', best fit first:');
      h += cells(matches.map(function (hero) {
        const fit = wanted.indexOf(String(hero.class || '').toLowerCase()) >= 0;
        return '<b>' + ctx.esc(hero.name) + '</b><br>' + ctx.esc(hero.rarity || '') + ' ' +
          ctx.esc(hero.class || '') + '<br>Level ' + lvlOf(ctx, hero.id) +
          ', star rank ' + starOf(ctx, hero.id) + '<br>' +
          (fit ? 'Strong class fit for this slot.' : 'Usable, but not a class specialty.');
      }));
      return h;
    },
    actions: {
      inspect: function (ctx) {
        const s = st(ctx, 'gearPopup', { sel: '' });
        const uid = ctx.selVal('gearPick');
        const inst = uid ? findGear(ctx, uid) : null;
        if (!inst) return 'Pick a piece of gear first.';
        s.sel = String(inst.uid);
        return 'Inspecting ' + gearName(ctx, inst) + ' +' + (inst.lvl || 0) +
          '. Matching owned heroes are listed below.';
      }
    }
  });

  /* ================================================================
     9. guild-excavation [Guild]
     Layered guild ruin dig. NPC guildmates are simulated locally
     and labelled as such; your digs cost Energy.
     ================================================================ */
  const NPC_DIGGERS = ['NPC guildmate Bram (simulated)', 'NPC guildmate Sella (simulated)', 'NPC guildmate Odo (simulated)'];
  F.push({
    id: 'guild-excavation', title: 'Guild Ruin Excavation', cat: 'Guild',
    desc: 'Dig through eight layers of guild ruins. Your digs cost Energy and earn contribution; NPC guildmates dig alongside you in a local simulation, labelled honestly.',
    render: function (ctx) {
      const s = st(ctx, 'excavation', { layer: 1, progress: 0, mine: 0, npc: 0, digs: 0, done: false });
      let h = note('Layer ' + Math.min(s.layer, 8) + ' of 8. Your contribution: ' + s.mine +
        '. Simulated NPC guildmate contribution: ' + s.npc + '. Your digs: ' + s.digs + '.');
      if (s.done) return h + note('All eight layers excavated. The ruin gives up its last secret: a quiet vault and your name carved by the door.');
      h += ctx.bar(s.progress, 100, 'Layer ' + s.layer + ' progress');
      h += cells([1, 2, 3, 4, 5, 6, 7, 8].map(function (l) {
        return '<b>Layer ' + l + '</b><br>' +
          (l < s.layer ? 'Excavated' : (l === s.layer ? 'Digging now' : 'Buried')) +
          '<br>Layer reward: ' + (300 * l) + ' Gold, ' + l + ' Crown Essence';
      }));
      h += row(ctx.btn('dig', 'Dig (8 Energy)'));
      h += note('Guildmates here are simulated locally by the game - no real players dig with you in this panel.');
      return h;
    },
    actions: {
      dig: function (ctx) {
        const s = st(ctx, 'excavation', { layer: 1, progress: 0, mine: 0, npc: 0, digs: 0, done: false });
        if (s.done) return 'The excavation is complete.';
        const err = ctx.spend({ energy: 8 });
        if (err) return err;
        const rnd = seeded('dig' + s.digs + ':' + Math.floor(Date.now() / 1000));
        const myDig = 10 + Math.floor(rnd() * 9);
        const npcDig = 6 + Math.floor(rnd() * 10);
        const who = NPC_DIGGERS[s.digs % NPC_DIGGERS.length];
        s.digs += 1; s.mine += myDig; s.npc += npcDig;
        s.progress += myDig + npcDig;
        let msg = 'You dug +' + myDig + ' progress. ' + who + ' added +' + npcDig + '.';
        if (s.progress >= 100) {
          const layer = s.layer;
          const got = ctx.reward({ gold: 300 * layer, essence: layer, mat: 'ruin-relic', matQty: 1 });
          msg += ' Layer ' + layer + ' excavated. Layer reward: ' + got + '.';
          ctx.log('Guild excavation layer ' + layer + ' complete.');
          s.layer += 1; s.progress = 0;
          if (s.layer > 8) { s.done = true; msg += ' The whole ruin is excavated.'; }
        } else {
          msg += ' Layer ' + s.layer + ' at ' + s.progress + '/100.';
        }
        return msg;
      }
    }
  });

  /* ================================================================
     10. forge-festival [Economy]
     Enhancing gear during the festival pays bonus material.
     ================================================================ */
  function festivalActive(ctx) {
    const s = st(ctx, 'festival', { litOn: '', enhances: 0 });
    if (s.litOn === ctx.today) return true;
    const day = Math.floor(Date.parse(ctx.today) / 86400000);
    return (day % 7) < 4; // festival runs four days in every seven
  }
  F.push({
    id: 'forge-festival', title: 'Forge Festival', cat: 'Economy',
    desc: 'While the forge festival burns, enhancing gear also pays bonus festival material. The festival runs four days in every seven; on quiet days you can light the lanterns with Crown Essence.',
    render: function (ctx) {
      const s = st(ctx, 'festival', { litOn: '', enhances: 0 });
      const active = festivalActive(ctx);
      let h = note(active
        ? 'The forge festival is burning today. Enhancements pay bonus material. Festival enhancements so far: ' + s.enhances + '.'
        : 'The festival is quiet today. Light the lanterns for 3 Crown Essence to open it for today.');
      if (!active) h += row(ctx.btn('light', 'Light the lanterns (3 Crown Essence)'));
      h += row('<span>Gear</span>' + gearSelect(ctx, 'festGear') +
               ctx.btn('enhance', 'Enhance gear (Gold by level)', '', !active));
      h += note('Enhancing raises the gear level by one (maximum +15) and pays bonus festival material while the festival burns. ' +
        'Sample gear is used only when your bag is empty, and is labelled.');
      return h;
    },
    actions: {
      light: function (ctx) {
        const s = st(ctx, 'festival', { litOn: '', enhances: 0 });
        if (festivalActive(ctx)) return 'The festival is already burning today.';
        const err = ctx.spend({ essence: 3 });
        if (err) return err;
        s.litOn = ctx.today;
        ctx.log('Forge festival lanterns lit for today.');
        return 'Lanterns lit. The forge festival is open for today.';
      },
      enhance: function (ctx) {
        const s = st(ctx, 'festival', { litOn: '', enhances: 0 });
        if (!festivalActive(ctx)) return 'The festival is quiet. Light the lanterns first.';
        const uid = ctx.selVal('festGear');
        const inst = uid ? findGear(ctx, uid) : null;
        if (!inst) return 'Pick a piece of gear first.';
        if ((inst.lvl || 0) >= 15) return gearName(ctx, inst) + ' is already at +15, the maximum.';
        const cost = 200 * ((inst.lvl || 0) + 1);
        const err = ctx.spend({ gold: cost });
        if (err) return err;
        inst.lvl = (inst.lvl || 0) + 1;
        s.enhances += 1;
        ledgerAdd(ctx, 'Festival enhancement', cost, 0);
        const got = ctx.reward({ mat: 'festival-ember', matQty: 2, essence: 1 });
        ctx.log('Festival enhancement: ' + gearName(ctx, inst) + ' to +' + inst.lvl + '.');
        return gearName(ctx, inst) + ' enhanced to +' + inst.lvl + ' for ' + cost +
          ' Gold. Festival bonus: ' + got + '. Spend recorded in the season ledger.';
      }
    }
  });

  /* ================================================================
     11. background-repeat [QoL]
     Queue repeat runs, browse elsewhere, claim finished runs.
     One run completes per minute of real time.
     ================================================================ */
  const REPEAT_ENERGY = 6, REPEAT_MS = 60000;
  function repeatDone(s) {
    if (!s.active) return s.claimed;
    const elapsed = Math.floor((Date.now() - s.startedAt) / REPEAT_MS);
    return Math.min(s.runs, elapsed);
  }
  F.push({
    id: 'background-repeat', title: 'Background Repeat', cat: 'QoL',
    desc: 'Queue repeat battle runs and keep browsing. Energy is paid up front, one run finishes per minute, and finished runs wait here until you claim them. Each run can be claimed only once.',
    render: function (ctx) {
      const s = st(ctx, 'repeat', { active: false, runs: 0, claimed: 0, startedAt: 0, earned: 0 });
      if (!s.active) {
        return note('No repeat queue running. Total Gold earned from repeats: ' + s.earned + '.') +
          row(ctx.btn('start', 'Queue 3 runs (' + (3 * REPEAT_ENERGY) + ' Energy)', 3) +
              ctx.btn('start', 'Queue 5 runs (' + (5 * REPEAT_ENERGY) + ' Energy)', 5) +
              ctx.btn('start', 'Queue 10 runs (' + (10 * REPEAT_ENERGY) + ' Energy)', 10));
      }
      const done = repeatDone(s);
      const claimable = done - s.claimed;
      let h = note('Queue: ' + s.runs + ' runs. Finished: ' + done + '. Claimed: ' + s.claimed +
        '. Ready to claim: ' + claimable + '.');
      h += ctx.bar(done, s.runs, 'Runs finished');
      h += row(ctx.btn('claim', 'Claim ' + claimable + ' finished run(s)', '', claimable < 1) +
               ctx.btn('cancel', 'Cancel queue (refund unfinished Energy)'));
      h += note('Cancelling refunds Energy for runs that have not finished. Finished but unclaimed runs are paid out on cancel, never lost, never doubled.');
      return h;
    },
    actions: {
      start: function (ctx, arg) {
        const s = st(ctx, 'repeat', { active: false, runs: 0, claimed: 0, startedAt: 0, earned: 0 });
        if (s.active) return 'A repeat queue is already running.';
        const runs = Math.max(1, Math.min(10, parseInt(arg, 10) || 3));
        const err = ctx.spend({ energy: runs * REPEAT_ENERGY });
        if (err) return err;
        s.active = true; s.runs = runs; s.claimed = 0; s.startedAt = Date.now();
        ctx.log('Background repeat queued: ' + runs + ' runs.');
        return runs + ' repeat runs queued. One finishes each minute; browse freely and claim here.';
      },
      claim: function (ctx) {
        const s = st(ctx, 'repeat', { active: false, runs: 0, claimed: 0, startedAt: 0, earned: 0 });
        if (!s.active) return 'No repeat queue running.';
        const claimable = repeatDone(s) - s.claimed;
        if (claimable < 1) return 'No finished runs yet. The first finishes one minute after queueing.';
        s.claimed += claimable;
        const gold = claimable * 260;
        s.earned += gold;
        const got = ctx.reward({ gold: gold, mat: 'repeat-token', matQty: claimable });
        let msg = 'Claimed ' + claimable + ' run(s): ' + got + '.';
        if (s.claimed >= s.runs) { s.active = false; msg += ' Queue complete.'; }
        return msg;
      },
      cancel: function (ctx) {
        const s = st(ctx, 'repeat', { active: false, runs: 0, claimed: 0, startedAt: 0, earned: 0 });
        if (!s.active) return 'No repeat queue running.';
        const done = repeatDone(s);
        const unclaimed = done - s.claimed;
        const unfinished = s.runs - done;
        let msg = 'Queue cancelled.';
        if (unclaimed > 0) {
          const gold = unclaimed * 260;
          s.earned += gold;
          msg += ' Paid out ' + unclaimed + ' finished run(s): ' +
            ctx.reward({ gold: gold, mat: 'repeat-token', matQty: unclaimed }) + '.';
        }
        if (unfinished > 0) {
          msg += ' Refunded ' + ctx.reward({ energy: unfinished * REPEAT_ENERGY }) +
            ' for ' + unfinished + ' unfinished run(s).';
        }
        s.active = false; s.runs = 0; s.claimed = 0;
        ctx.log('Background repeat queue cancelled.');
        return msg;
      }
    }
  });

  /* ================================================================
     12. borrowed-aide [Modes]
     Borrow a hero you do not own as a raid aide. Clearly labelled,
     and the aide earns no rewards.
     ================================================================ */
  const RARITY_POWER = { UR: 4200, SSR: 3200, SR: 2200, R: 1400, N: 800 };
  F.push({
    id: 'borrowed-aide', title: 'Borrowed Raid Aide', cat: 'Modes',
    desc: 'Borrow a hero you do not own to aid a raid. The aide is labelled not owned, fights beside your party, and earns no rewards - everything goes to your own heroes.',
    render: function (ctx) {
      const s = st(ctx, 'aide', { sel: '', date: ctx.today, uses: 0, raids: 0 });
      if (s.date !== ctx.today) { s.date = ctx.today; s.uses = 0; }
      const notOwned = ctx.heroes.filter(function (h) { return !own(ctx, h.id); });
      let h = note('Raids aided so far: ' + s.raids + '. Aide uses today: ' + s.uses + '/3. Your party power: ' + ctx.power() + '.');
      if (!notOwned.length) {
        h += note('You own every hero on the roster, so there is nobody left to borrow. A local NPC aide stands in instead.');
        h += row(ctx.btn('raidNpc', 'Raid with NPC aide (15 Energy)', '', s.uses >= 3));
        return h;
      }
      h += row('<span>Aide (not owned)</span>' + ctx.heroSelect('aidePick', notOwned) +
               ctx.btn('choose', 'Choose aide'));
      const aide = ctx.heroes.find(function (x) { return x.id === s.sel; });
      if (aide && !own(ctx, aide.id)) {
        const aidePower = RARITY_POWER[aide.rarity] || 1000;
        const req = 2500 + s.raids * 900;
        h += cells([
          '<b>' + ctx.esc(aide.name) + '</b> - NOT OWNED (borrowed aide)<br>' +
          ctx.esc(aide.rarity || '') + ' ' + ctx.esc(aide.class || '') +
          '<br>Aide power ' + aidePower + '<br>Combined raid power ' + (ctx.power() + aidePower) +
          '<br>Raid requirement ' + req +
          '<br>The aide earns no XP, bond or loot.'
        ]);
        h += row(ctx.btn('raid', 'Start raid (15 Energy)', '', s.uses >= 3));
      } else {
        h += note('Choose an aide above. Borrowed heroes are never added to your roster.');
      }
      return h;
    },
    actions: {
      choose: function (ctx) {
        const s = st(ctx, 'aide', { sel: '', date: ctx.today, uses: 0, raids: 0 });
        const id = ctx.selVal('aidePick');
        const aide = ctx.heroes.find(function (x) { return x.id === id; });
        if (!aide) return 'Pick an aide first.';
        if (own(ctx, aide.id)) return aide.name + ' is already owned - aides must be heroes you do not own.';
        s.sel = aide.id;
        return aide.name + ' will aid your next raid. Not owned, and earns no rewards.';
      },
      raid: function (ctx) {
        const s = st(ctx, 'aide', { sel: '', date: ctx.today, uses: 0, raids: 0 });
        if (s.date !== ctx.today) { s.date = ctx.today; s.uses = 0; }
        const aide = ctx.heroes.find(function (x) { return x.id === s.sel; });
        if (!aide || own(ctx, aide.id)) return 'Choose a borrowed aide first.';
        if (s.uses >= 3) return 'Aide limit reached for today (3/3). Borrow again tomorrow.';
        const req = 2500 + s.raids * 900;
        const combined = ctx.power() + (RARITY_POWER[aide.rarity] || 1000);
        if (combined < req) {
          return 'Combined power ' + combined + ' is below the raid requirement ' + req +
            '. No Energy spent.';
        }
        const err = ctx.spend({ energy: 15 });
        if (err) return err;
        s.uses += 1; s.raids += 1;
        const got = ctx.reward({ gold: 900 + s.raids * 150, essence: 2, mat: 'raid-emblem', matQty: 1 });
        ctx.log('Raid cleared with borrowed aide ' + aide.name + ' (not owned).');
        return 'Raid cleared with ' + aide.name + ' aiding. Rewards to your party only: ' + got +
          '. The aide earned nothing and returns home.';
      },
      raidNpc: function (ctx) {
        const s = st(ctx, 'aide', { sel: '', date: ctx.today, uses: 0, raids: 0 });
        if (s.date !== ctx.today) { s.date = ctx.today; s.uses = 0; }
        if (s.uses >= 3) return 'Aide limit reached for today (3/3).';
        const req = 2500 + s.raids * 900;
        const combined = ctx.power() + 1800;
        if (combined < req) return 'Combined power ' + combined + ' below requirement ' + req + '. No Energy spent.';
        const err = ctx.spend({ energy: 15 });
        if (err) return err;
        s.uses += 1; s.raids += 1;
        const got = ctx.reward({ gold: 900 + s.raids * 150, essence: 2, mat: 'raid-emblem', matQty: 1 });
        return 'Raid cleared with the local NPC aide (simulated). Rewards: ' + got + '.';
      }
    }
  });

  /* ================================================================
     13. hero-hub [Heroes]
     One doorway page per hero: ownership, level, bond, story and
     gear state gathered in one place.
     ================================================================ */
  F.push({
    id: 'hero-hub', title: 'Hero Doorway', cat: 'Heroes',
    desc: 'One page for one hero: ownership, level, star rank, bond, battles, equipped gear and where their other systems live.',
    render: function (ctx) {
      const s = st(ctx, 'hub', { sel: '', trainedOn: '', restedOn: '' });
      const list = ctx.owned.concat(ctx.heroes.filter(function (h) { return !own(ctx, h.id); }));
      let h = row('<span>Hero</span>' + ctx.heroSelect('hubPick', list) + ctx.btn('open', 'Open doorway'));
      const hero = ctx.heroes.find(function (x) { return x.id === s.sel; }) || ctx.owned[0];
      if (!hero) return h + note('No heroes on the roster yet.');
      const o = own(ctx, hero.id);
      const eq = (ctx.save.equipped && ctx.save.equipped[hero.id]) || {};
      const gearLines = Object.keys(eq).map(function (slot) {
        const inst = (ctx.save.gearInv || []).find(function (g) { return String(g.uid) === String(eq[slot]); });
        return slot + ': ' + (inst ? gearName(ctx, inst) + ' +' + (inst.lvl || 0) : 'unknown piece');
      });
      const skills = (ctx.save.skillLevels && ctx.save.skillLevels[hero.id]) || [];
      const inParty = (ctx.save.party || []).indexOf(hero.id) >= 0;
      const inFormation = (ctx.save.formation || []).indexOf(hero.id) >= 0;
      h += cells([
        '<b>' + ctx.esc(hero.name) + '</b><br>' + ctx.esc(hero.rarity || '') + ' ' + ctx.esc(hero.class || '') +
          (hero.element ? ' - ' + ctx.esc(hero.element) : '') +
          '<br>' + (o ? 'Owned. Level ' + (o.lvl || 1) + ', XP ' + (o.xp || 0) +
            ', star rank ' + (o.star || 0) + '/' + starCap(ctx, hero.id) +
            '<br>Bond points ' + (o.bond || 0) + ', battles fought ' + (o.battles || 0)
            : 'Not owned yet. Summon or recruit to open the rest of this doorway.'),
        '<b>Gear worn</b><br>' + (gearLines.length ? gearLines.map(ctx.esc).join('<br>') : 'Nothing equipped.') +
          '<br><b>Skill levels</b><br>' + (skills.length ? skills.join(' / ') : 'All at base level.'),
        '<b>Where this hero stands</b><br>Party: ' + (inParty ? 'yes' : 'no') +
          '<br>Formation: ' + (inFormation ? 'yes' : 'no') +
          '<br>Bond reward claimed: ' + ((ctx.save.heroBondClaimed && ctx.save.heroBondClaimed[hero.id]) ? 'yes' : 'no') +
          '<br>Related systems: Throne Swap, Gear Fit Finder, Catch-up XP, Borrowed Raid Aide (Chronicle tabs).'
      ]);
      if (o) {
        h += row(ctx.btn('train', 'Train (400 Gold, +60 XP)', hero.id) +
                 ctx.btn('rest', 'Rest together (6 Energy, +1 bond, daily)', hero.id,
                   s.restedOn === ctx.today && s.sel === hero.id));
      }
      return h;
    },
    actions: {
      open: function (ctx) {
        const s = st(ctx, 'hub', { sel: '', trainedOn: '', restedOn: '' });
        const id = ctx.selVal('hubPick');
        const hero = ctx.heroes.find(function (x) { return x.id === id; });
        if (!hero) return 'Pick a hero first.';
        s.sel = hero.id;
        return 'Doorway open for ' + hero.name + (own(ctx, hero.id) ? ' (owned).' : ' (not owned).');
      },
      train: function (ctx, arg) {
        const o = own(ctx, arg);
        if (!o) return 'That hero is not owned.';
        const err = ctx.spend({ gold: 400 });
        if (err) return err;
        o.xp = (o.xp || 0) + 60;
        let ups = 0;
        while (o.xp >= (o.lvl || 1) * 100 && (o.lvl || 1) < 60) {
          o.xp -= (o.lvl || 1) * 100; o.lvl = (o.lvl || 1) + 1; ups += 1;
        }
        return ctx.heroName(arg) + ' trained: +60 XP' +
          (ups ? ', level up to Lv' + o.lvl + '.' : '. XP now ' + o.xp + '.');
      },
      rest: function (ctx, arg) {
        const s = st(ctx, 'hub', { sel: '', trainedOn: '', restedOn: '' });
        const o = own(ctx, arg);
        if (!o) return 'That hero is not owned.';
        if (s.restedOn === ctx.today && s.sel === arg) return 'You already rested with this hero today.';
        const err = ctx.spend({ energy: 6 });
        if (err) return err;
        o.bond = (o.bond || 0) + 1;
        s.restedOn = ctx.today; s.sel = arg;
        return 'A quiet hour with ' + ctx.heroName(arg) + '. Bond points now ' + o.bond + '.';
      }
    }
  });

  /* ================================================================
     14. challenge-tiles [Modes]
     Rotating weekly side sites; clearing them switches on
     modifiers for the main site.
     ================================================================ */
  const TILES = [
    { id: 'gold', name: 'Gilded Steps', mod: '+50% Gold on the main site', req: 1800 },
    { id: 'essence', name: 'Essence Spring', mod: '+2 Crown Essence on the main site', req: 2600 },
    { id: 'mat', name: 'Shard Quarry', mod: '+3 tile shards on the main site', req: 2200 },
    { id: 'energy', name: 'Resting Shrine', mod: 'Main site costs no Energy', req: 1500 },
    { id: 'gems', name: 'Diamond Vein', mod: '+10 Diamond on the main site', req: 3400 },
    { id: 'xp', name: 'Training Yard', mod: '+40 XP to your lowest hero from the main site', req: 2000 }
  ];
  function activeTiles(ctx) {
    const rnd = seeded('tiles' + weekKey(ctx));
    return TILES.slice().sort(function () { return rnd() - 0.5; }).slice(0, 3);
  }
  F.push({
    id: 'challenge-tiles', title: 'Rotating Challenge Tiles', cat: 'Modes',
    desc: 'Three side sites rotate in each week. Clear a side site to switch its modifier on for the main site, then claim the main site with every active modifier applied.',
    render: function (ctx) {
      const s = st(ctx, 'tiles', { week: weekKey(ctx), cleared: {}, mainClaimed: false });
      if (s.week !== weekKey(ctx)) { s.week = weekKey(ctx); s.cleared = {}; s.mainClaimed = false; }
      const act = activeTiles(ctx);
      let h = note('Week ' + s.week + '. Party power ' + ctx.power() +
        '. Side sites cleared: ' + act.filter(function (t) { return s.cleared[t.id]; }).length + '/3.');
      h += cells(act.map(function (t) {
        return '<b>' + ctx.esc(t.name) + '</b><br>Modifier: ' + ctx.esc(t.mod) +
          '<br>Power needed ' + t.req + '<br>' + (s.cleared[t.id] ? 'Cleared - modifier ON' : 'Not cleared') +
          '<br>' + ctx.btn('clear', s.cleared[t.id] ? 'Cleared' : 'Clear side site (10 Energy)', t.id, !!s.cleared[t.id]);
      }));
      const modsOn = act.filter(function (t) { return s.cleared[t.id]; });
      h += note('Main site: base reward 800 Gold' +
        (modsOn.length ? ', with modifiers: ' + modsOn.map(function (t) { return t.mod; }).join('; ') + '.' : ', no modifiers active yet.'));
      h += row(ctx.btn('main', s.mainClaimed ? 'Main site claimed this week' : 'Claim main site',
        '', s.mainClaimed));
      return h;
    },
    actions: {
      clear: function (ctx, arg) {
        const s = st(ctx, 'tiles', { week: weekKey(ctx), cleared: {}, mainClaimed: false });
        if (s.week !== weekKey(ctx)) { s.week = weekKey(ctx); s.cleared = {}; s.mainClaimed = false; }
        const t = activeTiles(ctx).find(function (x) { return x.id === arg; });
        if (!t) return 'That side site is not in this week rotation.';
        if (s.cleared[t.id]) return t.name + ' is already cleared this week.';
        if (ctx.power() < t.req) {
          return 'Party power ' + ctx.power() + ' below ' + t.name + ' requirement ' + t.req + '. No Energy spent.';
        }
        const err = ctx.spend({ energy: 10 });
        if (err) return err;
        s.cleared[t.id] = true;
        ctx.log('Challenge tile cleared: ' + t.name + ' (' + t.mod + ').');
        return t.name + ' cleared. Modifier ON: ' + t.mod + '.';
      },
      main: function (ctx) {
        const s = st(ctx, 'tiles', { week: weekKey(ctx), cleared: {}, mainClaimed: false });
        if (s.week !== weekKey(ctx)) { s.week = weekKey(ctx); s.cleared = {}; s.mainClaimed = false; }
        if (s.mainClaimed) return 'Main site already claimed this week. New tiles rotate in next week.';
        const on = function (id) { return !!s.cleared[id]; };
        if (!on('energy')) {
          const err = ctx.spend({ energy: 12 });
          if (err) return err;
        }
        s.mainClaimed = true;
        const got = ctx.reward({
          gold: on('gold') ? 1200 : 800,
          essence: on('essence') ? 2 : 0,
          gems: on('gems') ? 10 : 0,
          mat: 'tile-shard', matQty: on('mat') ? 4 : 1
        });
        let extra = '';
        if (on('xp') && ctx.owned.length) {
          const lowest = ctx.owned.slice().sort(function (a, b) { return lvlOf(ctx, a.id) - lvlOf(ctx, b.id); })[0];
          const o = own(ctx, lowest.id);
          o.xp = (o.xp || 0) + 40;
          extra = ' ' + lowest.name + ' gained 40 XP.';
        }
        ctx.log('Challenge tiles main site claimed.');
        return 'Main site claimed: ' + got + '.' + extra;
      }
    }
  });

  /* ================================================================
     15. territory-roguelite [Modes]
     Node run with a visible boss, pick 1 of 3 upgrades mid-run,
     retreat keeps partial rewards.
     ================================================================ */
  const UPGRADES = [
    { id: 'blade', name: 'Sharpened Banners', text: '+12% run power', power: 0.12 },
    { id: 'shield', name: 'Oathbound Shields', text: 'Survive one failed node', shield: true },
    { id: 'greed', name: 'Gilded Map', text: '+40% Gold from this run', gold: 0.4 },
    { id: 'vigor', name: 'Second Wind', text: '+8% run power and +1 essence at the end', power: 0.08, essence: 1 },
    { id: 'scout', name: 'Scout Network', text: 'Boss requirement shown reduced by 10%', bossCut: 0.10 }
  ];
  function runPower(ctx, s) {
    let mult = 1;
    s.upgrades.forEach(function (id) {
      const u = UPGRADES.find(function (x) { return x.id === id; });
      if (u && u.power) mult += u.power;
    });
    return Math.round(ctx.power() * mult);
  }
  function nodeReq(node) { return Math.round(700 * Math.pow(node + 1, 1.45)); }
  F.push({
    id: 'territory-roguelite', title: 'Territory Conquest Run', cat: 'Modes',
    desc: 'A nine-node conquest run with the boss visible from the start. After some nodes you pick 1 of 3 upgrades. Retreating keeps partial rewards; the boss pays in full.',
    render: function (ctx) {
      const s = st(ctx, 'rogue', { active: false, node: 0, upgrades: [], choice: null, shieldUsed: false, runs: 0 });
      let h = note('Party power ' + ctx.power() + '. Conquest runs finished: ' + s.runs + '.');
      h += cells([0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (n) {
        const label = n === 8 ? 'BOSS - Crown Warden' : 'Node ' + (n + 1);
        const state = !s.active ? 'Waiting' : (n < s.node ? 'Taken' : (n === s.node ? 'You are here' : 'Ahead'));
        return '<b>' + label + '</b><br>' + state + '<br>Power needed ' + nodeReq(n);
      }));
      if (!s.active) {
        h += row(ctx.btn('start', 'Start conquest run (20 Energy)'));
        return h;
      }
      h += note('Run power with upgrades: ' + runPower(ctx, s) +
        '. Upgrades held: ' + (s.upgrades.length
          ? s.upgrades.map(function (id) {
              const u = UPGRADES.find(function (x) { return x.id === id; });
              return u ? u.name : id;
            }).join(', ')
          : 'none yet') + '.');
      if (s.choice) {
        h += note('Choose 1 of 3 upgrades to continue:');
        h += cells(s.choice.map(function (id, i) {
          const u = UPGRADES.find(function (x) { return x.id === id; });
          return '<b>' + ctx.esc(u.name) + '</b><br>' + ctx.esc(u.text) + '<br>' +
            ctx.btn('pick', 'Take this upgrade', i);
        }));
      } else {
        h += row(ctx.btn('advance', s.node >= 8 ? 'Face the Crown Warden' : 'Advance to node ' + (s.node + 1)) +
                 ctx.btn('retreat', 'Retreat with partial rewards', '', s.node < 1));
      }
      return h;
    },
    actions: {
      start: function (ctx) {
        const s = st(ctx, 'rogue', { active: false, node: 0, upgrades: [], choice: null, shieldUsed: false, runs: 0 });
        if (s.active) return 'A conquest run is already under way.';
        const err = ctx.spend({ energy: 20 });
        if (err) return err;
        s.active = true; s.node = 0; s.upgrades = []; s.choice = null; s.shieldUsed = false;
        return 'Conquest started. The Crown Warden waits at node 9, needing ' + nodeReq(8) + ' power.';
      },
      advance: function (ctx) {
        const s = st(ctx, 'rogue', { active: false, node: 0, upgrades: [], choice: null, shieldUsed: false, runs: 0 });
        if (!s.active) return 'Start a conquest run first.';
        if (s.choice) return 'Choose an upgrade first.';
        let req = nodeReq(s.node);
        if (s.node === 8 && s.upgrades.indexOf('scout') >= 0) req = Math.round(req * 0.9);
        const p = runPower(ctx, s);
        if (p < req) {
          if (s.upgrades.indexOf('shield') >= 0 && !s.shieldUsed) {
            s.shieldUsed = true; s.node += 1;
            return 'The node held (' + p + ' vs ' + req + '), but Oathbound Shields carried you through. Node taken.';
          }
          const partial = roguePayout(ctx, s, false);
          return 'Defeated at node ' + (s.node + 1) + ' (' + p + ' vs ' + req + '). ' + partial;
        }
        const taken = s.node;
        s.node += 1;
        if (taken === 8) {
          return 'The Crown Warden falls. ' + roguePayout(ctx, s, true);
        }
        if (taken === 1 || taken === 3 || taken === 5) {
          const rnd = seeded('rogue' + Date.now());
          s.choice = UPGRADES.slice().sort(function () { return rnd() - 0.5; })
            .slice(0, 3).map(function (u) { return u.id; });
          return 'Node ' + (taken + 1) + ' taken. Choose 1 of 3 upgrades below.';
        }
        return 'Node ' + (taken + 1) + ' taken. Next needs ' + nodeReq(s.node) + ' power; run power is ' + p + '.';
      },
      pick: function (ctx, arg) {
        const s = st(ctx, 'rogue', { active: false, node: 0, upgrades: [], choice: null, shieldUsed: false, runs: 0 });
        if (!s.choice) return 'No upgrade choice is waiting.';
        const id = s.choice[parseInt(arg, 10)];
        const u = UPGRADES.find(function (x) { return x.id === id; });
        if (!u) return 'Unknown upgrade.';
        s.upgrades.push(u.id); s.choice = null;
        return 'Upgrade taken: ' + u.name + ' (' + u.text + '). Run power now ' + runPower(ctx, s) + '.';
      },
      retreat: function (ctx) {
        const s = st(ctx, 'rogue', { active: false, node: 0, upgrades: [], choice: null, shieldUsed: false, runs: 0 });
        if (!s.active) return 'No conquest run under way.';
        if (s.node < 1) return 'Take at least one node before retreating with rewards.';
        return 'Orderly retreat. ' + roguePayout(ctx, s, false);
      }
    }
  });
  function roguePayout(ctx, s, full) {
    const goldMult = s.upgrades.indexOf('greed') >= 0 ? 1.4 : 1;
    const gold = Math.round((s.node * 220 + (full ? 1500 : 0)) * goldMult);
    const essence = (full ? 4 : Math.floor(s.node / 3)) + (s.upgrades.indexOf('vigor') >= 0 ? 1 : 0);
    const got = ctx.reward({ gold: gold, essence: essence, mat: 'territory-banner', matQty: Math.max(1, s.node) });
    s.runs += 1;
    ctx.log('Territory conquest ' + (full ? 'completed' : 'ended at node ' + s.node) + '.');
    const msg = (full ? 'Territory conquered. ' : 'Partial rewards kept for ' + s.node + ' node(s). ') +
      'Rewards: ' + got + '.';
    s.active = false; s.node = 0; s.upgrades = []; s.choice = null;
    return msg;
  }

  /* ================================================================
     Reserve 1. catchup-xp [Heroes]
     XP for heroes below the roster average, capped at the average.
     ================================================================ */
  F.push({
    id: 'catchup-xp', title: 'Catch-up XP', cat: 'Heroes', reserve: true,
    desc: 'Heroes below your roster average level can be fed catch-up XP, never past the average itself. One feeding per hero per day.',
    render: function (ctx) {
      const s = st(ctx, 'catchup', { fed: {} });
      let h = noHeroes(ctx);
      if (!ctx.owned.length) return h;
      const avg = Math.floor(ctx.owned.reduce(function (a, x) { return a + lvlOf(ctx, x.id); }, 0) / ctx.owned.length);
      const below = ctx.owned.filter(function (x) { return lvlOf(ctx, x.id) < avg; });
      h += note('Roster average level: ' + avg + '. Heroes below average: ' + below.length +
        '. Feeding costs 250 Gold and grants 80 XP, capped at level ' + avg + '.');
      if (!below.length) return h + note('Nobody is behind. The whole roster stands at or above the average.');
      h += cells(below.map(function (hero) {
        const fedToday = s.fed[hero.id] === ctx.today;
        return '<b>' + ctx.esc(hero.name) + '</b><br>Level ' + lvlOf(ctx, hero.id) +
          ' (average ' + avg + ')<br>' +
          ctx.btn('feed', fedToday ? 'Fed today' : 'Feed 80 XP (250 Gold)', hero.id, fedToday);
      }));
      return h;
    },
    actions: {
      feed: function (ctx, arg) {
        const s = st(ctx, 'catchup', { fed: {} });
        const o = own(ctx, arg);
        if (!o) return 'That hero is not owned.';
        const avg = Math.floor(ctx.owned.reduce(function (a, x) { return a + lvlOf(ctx, x.id); }, 0) / ctx.owned.length);
        if ((o.lvl || 1) >= avg) return ctx.heroName(arg) + ' is already at the roster average.';
        if (s.fed[arg] === ctx.today) return ctx.heroName(arg) + ' was already fed today.';
        const err = ctx.spend({ gold: 250 });
        if (err) return err;
        s.fed[arg] = ctx.today;
        o.xp = (o.xp || 0) + 80;
        while ((o.lvl || 1) < avg && o.xp >= (o.lvl || 1) * 100) {
          o.xp -= (o.lvl || 1) * 100; o.lvl = (o.lvl || 1) + 1;
        }
        if ((o.lvl || 1) >= avg) o.xp = Math.min(o.xp, avg * 100 - 1);
        ctx.log('Catch-up XP fed to ' + ctx.heroName(arg) + '.');
        return ctx.heroName(arg) + ' gained 80 catch-up XP and stands at Lv' + o.lvl +
          ' (average ' + avg + ').';
      }
    }
  });

  /* ================================================================
     Reserve 2. lobby-season [QoL]
     Manual lobby season choice, stored, with decor notes.
     ================================================================ */
  const SEASONS = [
    { id: 'spring', name: 'Spring', decor: 'Thornwood blossoms on the tavern beams, green banners, morning light.' },
    { id: 'summer', name: 'Summer', decor: 'Open shutters, festival lanterns unlit until dusk, long golden evenings.' },
    { id: 'autumn', name: 'Autumn', decor: 'Ember-leaf garlands, harvest barrels by the door, amber window light.' },
    { id: 'winter', name: 'Winter', decor: 'Frost on the glass, the hearth roaring, choir candles on every table.' }
  ];
  F.push({
    id: 'lobby-season', title: 'Lobby Season', cat: 'QoL', reserve: true,
    desc: 'Set the lobby season by hand, whatever the calendar says. Your choice is stored on this save and dresses the tavern lobby.',
    render: function (ctx) {
      const s = st(ctx, 'lobbySeason', { chosen: 'spring', changes: 0 });
      let h = note('Current lobby season: <b>' +
        ctx.esc((SEASONS.find(function (x) { return x.id === s.chosen; }) || SEASONS[0]).name) +
        '</b>. Season changes made: ' + s.changes + '.');
      h += cells(SEASONS.map(function (x) {
        return '<b>' + x.name + '</b><br>' + ctx.esc(x.decor) + '<br>' +
          ctx.btn('choose', s.chosen === x.id ? 'In the lobby now' : 'Set lobby to ' + x.name,
            x.id, s.chosen === x.id);
      }));
      h += note('This is a local display choice on your save; it changes no rewards and no other player sees it.');
      return h;
    },
    actions: {
      choose: function (ctx, arg) {
        const s = st(ctx, 'lobbySeason', { chosen: 'spring', changes: 0 });
        const x = SEASONS.find(function (v) { return v.id === arg; });
        if (!x) return 'Unknown season.';
        if (s.chosen === x.id) return 'The lobby is already dressed for ' + x.name + '.';
        s.chosen = x.id; s.changes += 1;
        ctx.log('Lobby season set to ' + x.name + '.');
        return 'Lobby season set to ' + x.name + '. ' + x.decor;
      }
    }
  });

  /* ================================================================
     Reserve 3. poison-kit [Heroes]
     Two-sided poison kit design record plus a trial battle log
     against a local training dummy.
     ================================================================ */
  F.push({
    id: 'poison-kit', title: 'Poison Kit Design', cat: 'Heroes', reserve: true,
    desc: 'A two-sided design record: how your heroes apply poison, and how they cleanse it. Tune both sides, then run a trial battle against a local training dummy.',
    render: function (ctx) {
      const s = st(ctx, 'poison', { apply: 'thorn', cleanse: 'dawn', trials: 0, wins: 0, lastLog: [] });
      let h = note('Design record - apply side: <b>' + ctx.esc(s.apply) + '</b>; cleanse side: <b>' +
        ctx.esc(s.cleanse) + '</b>. Trials: ' + s.trials + ', dummy beaten: ' + s.wins + '.');
      h += cells([
        '<b>Apply side</b><br>' +
          ctx.btn('apply', 'Thorn venom (slow, heavy)', 'thorn') + ' ' +
          ctx.btn('apply', 'Ember venom (fast, light)', 'ember'),
        '<b>Cleanse side</b><br>' +
          ctx.btn('cleanse', 'Dawn antidote (full cleanse)', 'dawn') + ' ' +
          ctx.btn('cleanse', 'Frost salve (halves stacks)', 'frost')
      ]);
      h += row(ctx.btn('trial', 'Run trial battle (6 Energy, local dummy)'));
      if (s.lastLog.length) {
        h += note('Last trial log:<br>' + s.lastLog.map(ctx.esc).join('<br>'));
      }
      h += note('The dummy is a local simulation for design testing; no real opponent is involved.');
      return h;
    },
    actions: {
      apply: function (ctx, arg) {
        const s = st(ctx, 'poison', { apply: 'thorn', cleanse: 'dawn', trials: 0, wins: 0, lastLog: [] });
        if (arg !== 'thorn' && arg !== 'ember') return 'Unknown venom.';
        s.apply = arg;
        return 'Apply side set to ' + arg + ' venom. Recorded in the design.';
      },
      cleanse: function (ctx, arg) {
        const s = st(ctx, 'poison', { apply: 'thorn', cleanse: 'dawn', trials: 0, wins: 0, lastLog: [] });
        if (arg !== 'dawn' && arg !== 'frost') return 'Unknown antidote.';
        s.cleanse = arg;
        return 'Cleanse side set to ' + arg + '. Recorded in the design.';
      },
      trial: function (ctx) {
        const s = st(ctx, 'poison', { apply: 'thorn', cleanse: 'dawn', trials: 0, wins: 0, lastLog: [] });
        const err = ctx.spend({ energy: 6 });
        if (err) return err;
        const rnd = seeded('poison' + s.trials + ':' + Math.floor(Date.now() / 1000));
        const perStack = s.apply === 'thorn' ? 90 : 45;
        const stacksPerRound = s.apply === 'thorn' ? 1 : 2;
        let dummyHp = 900 + s.trials * 60, stacks = 0, heroHp = 1000;
        const logLines = [];
        for (let round = 1; round <= 8 && dummyHp > 0 && heroHp > 0; round++) {
          stacks += stacksPerRound;
          const tick = stacks * perStack;
          dummyHp -= tick;
          logLines.push('Round ' + round + ': ' + stacks + ' poison stack(s) tick for ' + tick +
            '. Dummy HP ' + Math.max(0, dummyHp) + '.');
          if (dummyHp <= 0) break;
          const dummyHit = 70 + Math.floor(rnd() * 60);
          heroHp -= dummyHit;
          logLines.push('Round ' + round + ': dummy strikes back for ' + dummyHit +
            ' and splashes venom. Hero HP ' + Math.max(0, heroHp) + '.');
          if (round === 4) {
            logLines.push(s.cleanse === 'dawn'
              ? 'Dawn antidote used: hero fully cleansed, +150 HP.'
              : 'Frost salve used: splash stacks halved, +60 HP.');
            heroHp += s.cleanse === 'dawn' ? 150 : 60;
          }
        }
        s.trials += 1;
        const won = dummyHp <= 0;
        if (won) s.wins += 1;
        s.lastLog = logLines.slice(-10);
        let msg = won
          ? 'Trial won: the dummy fell to ' + s.apply + ' venom. '
          : 'Trial lost: the dummy outlasted the kit. Tune the design and retry. ';
        if (won) msg += 'Reward: ' + ctx.reward({ gold: 180, mat: 'venom-sample', matQty: 1 }) + '.';
        ctx.log('Poison kit trial ' + (won ? 'won' : 'lost') + ' (' + s.apply + '/' + s.cleanse + ').');
        return msg;
      }
    }
  });
})();
