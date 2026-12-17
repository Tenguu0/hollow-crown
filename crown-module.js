/* ===== Crown batch 17 Des 2026: 25 usulan scan 02:51+03:51+04:51+05:51+06:51 + poles =====
   Modul aditif: state di save.crown (migrasi aman, save lama terbaca),
   scene generik 'Crown' untuk permukaan baru, hook battle dipanggil dari
   titik patch kecil di main.js. Inggris default, ikut HC.lang. */
/* ===== Fix B 17 Des 2026: ekspor PNG + clipboard fallback HP robust =====
   Masalah lama: a.click() download di HP/WebView sering diam-diam
   diabaikan tapi toast bilang "tersimpan"; clipboard writeText tanpa
   catch bilang "Copied" padahal ditolak. Sekarang: PNG dibuka sebagai
   overlay pratinjau dengan tombol Share/Save (Web Share file),
   Download, Copy PNG, dan long-press — tiap aksi dari tap langsung
   pemain (gesture asli, syarat share/clipboard di Safari/Android).
   Teks: execCommand sinkron dalam gesture -> async clipboard ->
   overlay manual terpilih. Toast hanya bilang sukses bila benar. */
function hcCopyText(scene, text, opts){
  opts = opts || {};
  const idn = (typeof HC !== 'undefined' && HC.lang === 'id');
  const okMsg = opts.okMsg || (idn ? 'Tersalin ke clipboard.' : 'Copied to clipboard.');
  const done = (ok, manual) => {
    if (opts.onResult) opts.onResult(ok, manual);
    if (scene && typeof uiToast === 'function')
      uiToast(scene, ok ? okMsg
        : (idn ? 'Clipboard diblokir — salin manual dari kotak teks.'
               : 'Clipboard blocked — copy manually from the text box.'));
  };
  const manual = () => {
    if (opts.fallbackEl){
      try { opts.fallbackEl.focus(); opts.fallbackEl.select();
        if (opts.fallbackEl.setSelectionRange)
          opts.fallbackEl.setSelectionRange(0, String(text).length);
      } catch(e){}
      done(false, true); return;
    }
    try {
      const old = document.getElementById('hc-copy-manual'); if (old) old.remove();
      const wrap = document.createElement('div');
      wrap.id = 'hc-copy-manual';
      wrap.setAttribute('role', 'dialog');
      wrap.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(8,5,3,.88);'
        + 'display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box';
      const box = document.createElement('div');
      box.style.cssText = 'width:min(94vw,540px);background:linear-gradient(180deg,#241812,#17100b);'
        + 'border:2px solid #c9a24d;border-radius:16px;padding:18px;color:#f5e9c8;'
        + 'font-family:Georgia,serif;box-sizing:border-box';
      const label = document.createElement('div');
      label.textContent = idn
        ? 'Clipboard diblokir di browser ini. Teks sudah terpilih — tahan lalu Salin:'
        : 'Clipboard is blocked in this browser. The text is selected — long-press, then Copy:';
      label.style.cssText = 'font-size:14px;margin-bottom:10px;line-height:1.45';
      const ta = document.createElement('textarea');
      ta.value = text; ta.readOnly = true; ta.rows = 4;
      ta.style.cssText = 'width:100%;box-sizing:border-box;padding:10px;border-radius:10px;'
        + 'border:1px solid #c9a24d;background:#0f0a07;color:#fff;font-size:16px;word-break:break-all';
      const btn = document.createElement('button');
      btn.textContent = idn ? 'Tutup' : 'Close';
      btn.style.cssText = 'margin-top:12px;padding:12px 26px;border-radius:12px;border:1px solid #c9a24d;'
        + 'background:#2a2118;color:#f5e9c8;font-size:16px;cursor:pointer;min-height:48px';
      btn.onclick = () => wrap.remove();
      box.appendChild(label); box.appendChild(ta); box.appendChild(btn);
      wrap.appendChild(box); document.body.appendChild(wrap);
      ta.focus(); ta.select();
      if (ta.setSelectionRange) ta.setSelectionRange(0, String(text).length);
    } catch(e){}
    done(false, true);
  };
  /* 1) Sinkron dalam gesture tap: paling andal di Android WebView. */
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.readOnly = true;
    ta.style.cssText = 'position:fixed;top:0;left:0;width:2px;height:2px;opacity:0;font-size:16px';
    document.body.appendChild(ta);
    ta.focus(); ta.select();
    if (ta.setSelectionRange) ta.setSelectionRange(0, String(text).length);
    const ok = document.execCommand && document.execCommand('copy');
    ta.remove();
    if (ok){ done(true, false); return; }
  } catch(e){}
  /* 2) Async clipboard (secure context), dengan timeout anti-gantung. */
  if (typeof navigator !== 'undefined' && navigator.clipboard
      && navigator.clipboard.writeText && window.isSecureContext){
    let settled = false;
    const timer = setTimeout(() => { if (!settled){ settled = true; manual(); } }, 1800);
    navigator.clipboard.writeText(text).then(() => {
      if (!settled){ settled = true; clearTimeout(timer); done(true, false); }
    }, () => {
      if (!settled){ settled = true; clearTimeout(timer); manual(); }
    });
    return;
  }
  /* 3) Manual terpilih — tidak pernah gagal diam-diam. */
  manual();
}
function hcDataUrlToBlob(dataUrl){
  const parts = String(dataUrl).split(',');
  const mime = ((parts[0] || '').match(/:(.*?);/) || [])[1] || 'image/png';
  const bin = atob(parts[1] || '');
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}
function hcPngOverlay(scene, blob, filename, opts){
  opts = opts || {};
  const idn = (typeof HC !== 'undefined' && HC.lang === 'id');
  if (!blob){
    if (scene && typeof uiToast === 'function')
      uiToast(scene, idn ? 'Ekspor PNG gagal di browser ini.'
                          : 'PNG export failed in this browser.');
    return;
  }
  let saved = false;
  const markSaved = (how) => {
    if (!saved){ saved = true; if (opts.onSaved) opts.onSaved(how); }
  };
  const old = document.getElementById('hc-png-export'); if (old) old.remove();
  const url = URL.createObjectURL(blob);
  const wrap = document.createElement('div');
  wrap.id = 'hc-png-export';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-label', opts.title || 'PNG export');
  wrap.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(8,5,3,.92);'
    + 'display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;'
    + 'overflow:auto';
  const box = document.createElement('div');
  box.style.cssText = 'width:min(94vw,520px);max-height:96vh;overflow:auto;'
    + 'background:linear-gradient(180deg,#241812,#17100b);border:2px solid #c9a24d;'
    + 'border-radius:16px;padding:16px;color:#f5e9c8;font-family:Georgia,serif;'
    + 'box-sizing:border-box;text-align:center';
  const title = document.createElement('div');
  title.textContent = opts.title || (idn ? 'Simpan PNG' : 'Save PNG');
  title.style.cssText = 'font-size:19px;font-weight:bold;color:#f0c75e;margin-bottom:10px';
  const im = document.createElement('img');
  im.src = url; im.alt = filename;
  im.style.cssText = 'max-width:100%;max-height:52vh;border:1px solid #c9a24d;border-radius:8px';
  const msg = document.createElement('div');
  msg.id = 'hc-png-msg';
  msg.textContent = idn
    ? 'Pilih Share/Save, Download, atau Copy PNG. Bila unduhan tidak muncul di HP, tahan gambar ini lalu Simpan gambar.'
    : 'Choose Share/Save, Download, or Copy PNG. If no download appears on your phone, long-press this image and Save image.';
  msg.style.cssText = 'font-size:13.5px;line-height:1.45;margin:10px 0;opacity:.92';
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center';
  const mkBtn = (label, primary) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.style.cssText = 'flex:1 1 42%;min-height:50px;padding:12px 10px;border-radius:12px;'
      + 'font-size:15px;font-weight:bold;cursor:pointer;'
      + (primary ? 'border:0;background:linear-gradient(180deg,#58b368,#2e7d46);color:#fff'
                 : 'border:1px solid #c9a24d;background:#2a2118;color:#f5e9c8');
    row.appendChild(b); return b;
  };
  const file = (typeof File !== 'undefined')
    ? new File([blob], filename, { type: 'image/png' }) : null;
  const canShareFile = !!(file && navigator.share && navigator.canShare
    && navigator.canShare({ files: [file] }));
  if (canShareFile){
    const b = mkBtn(idn ? 'Share / Save' : 'Share / Save', true);
    b.id = 'hc-png-share';
    b.onclick = () => {
      navigator.share({ files: [file], title: opts.title || 'Hollow Crown' })
        .then(() => { markSaved('share');
          msg.textContent = idn ? 'PNG dibagikan/disimpan lewat menu share.'
                                : 'PNG shared/saved through the share sheet.'; })
        .catch((e) => {
          msg.textContent = (e && e.name === 'AbortError')
            ? (idn ? 'Share dibatalkan — PNG belum disimpan. Coba Download atau tahan gambar.'
                   : 'Share cancelled — PNG not saved yet. Try Download or long-press the image.')
            : (idn ? 'Share gagal di browser ini — coba Download atau tahan gambar.'
                   : 'Share failed in this browser — try Download or long-press the image.');
        });
    };
  }
  const dl = mkBtn(idn ? 'Download PNG' : 'Download PNG', !canShareFile);
  dl.id = 'hc-png-download';
  dl.onclick = () => {
    try {
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      markSaved('download');
      msg.textContent = idn
        ? 'Unduhan dimulai. Bila tidak ada file masuk, tahan gambar di atas lalu Simpan gambar, atau pakai Share/Copy PNG.'
        : 'Download started. If no file arrives, long-press the image above and Save image, or use Share/Copy PNG.';
    } catch(e){
      msg.textContent = idn ? 'Download diblokir — tahan gambar di atas lalu Simpan gambar.'
                            : 'Download blocked — long-press the image above and Save image.';
    }
  };
  if (navigator.clipboard && navigator.clipboard.write
      && typeof ClipboardItem !== 'undefined'){
    const b = mkBtn(idn ? 'Copy PNG' : 'Copy PNG', false);
    b.id = 'hc-png-copy';
    b.onclick = () => {
      let item;
      try { item = new ClipboardItem({ 'image/png': blob }); }
      catch(e){ try { item = new ClipboardItem({ 'image/png': Promise.resolve(blob) }); }
                catch(e2){ item = null; } }
      if (!item){
        msg.textContent = idn ? 'Copy gambar tidak didukung — pakai Share/Download/tahan gambar.'
                              : 'Image copy is not supported — use Share/Download/long-press.';
        return;
      }
      navigator.clipboard.write([item]).then(() => {
        markSaved('copy');
        msg.textContent = idn ? 'PNG tersalin — tempel di aplikasi tujuan.'
                              : 'PNG copied — paste it in the target app.';
      }).catch(() => {
        msg.textContent = idn ? 'Copy PNG ditolak browser — pakai Share/Download/tahan gambar.'
                              : 'PNG copy was refused — use Share/Download/long-press the image.';
      });
    };
  }
  const close = mkBtn(idn ? 'Tutup' : 'Close', false);
  close.id = 'hc-png-close';
  close.onclick = () => {
    wrap.remove(); URL.revokeObjectURL(url);
    if (opts.onClose) opts.onClose(saved);
  };
  box.appendChild(title); box.appendChild(im); box.appendChild(msg); box.appendChild(row);
  wrap.appendChild(box); document.body.appendChild(wrap);
}

function crownEnsure(){
  const s = HC.save; if (!s) return {};
  if (!s.crown || typeof s.crown !== 'object') s.crown = {};
  const c = s.crown;
  const dflt = { bagLocked:{}, bagSeen:{}, bagUi:{rarity:'All',newOnly:false,scroll:0,sel:''},
    classTalents:{}, classBoard:{}, sealDust:0, resonance:{core:[],slots:[]},
    event:{hero:'',missions:{},forgeStat:'atk',forgeDone:false,discountUsed:false,started:''},
    freeSummonDate:'', mirror:{threads:{}}, theater:{month:'',done:{},used:{},claimed:{}},
    trialClaimed:{}, presets:[], oaths:{sel:{},best:{},bounty:{}}, storyBlessing:{on:true,stacks:0},
    welfare:{tokens:0,milestones:{},claimed:{},archive:{}},
    downloads:{pkgs:{}}, shopStock:{}, loginModals:{}, dualAttack:true,
    rental:{vouchers:1,active:null,usedSeason:{}}, keepsakes:{owned:['seal-crown'],slots:['seal-crown',null,null]},
    attendance:{days:{},redeemed:0,claimed:{}}, comeback:{lastSeen:Date.now(),activeUntil:0,uses:{},missions:{},claimed:{}},
    album:{stickers:{},medal:false,codex:[]}, curseSeen:{}, delegation:null, pin:null,
    eventWallet:{season:'',converted:{}}, aide:{used:{}}, vault:{season:'',opened:{},keysSpent:0,winsBase:null},
    mileage:{season:'',points:0}, rebirth:{claimed:{}}, bossGallery:{season:'',scores:{},attendance:{}},
    academy:null, academyDone:{}, academyBonus:{}, vote:{season:'',votes:{},votedDate:'',winner:''},
    labyrinthRun:null, labyrinthBest:0, guildWar:{season:'',honor:0,honorDate:'',honorToday:0,prelimDone:false,finalWins:0,boxClaimed:{}},
    draftBan:{wins:0,losses:0}, lotto:{season:'',tickets:6,box:1,opened:0,claimedKey:{}}, raid:{season:'',pool:{},contrib:{},claimed:{}},
    district:{lvl:{},lastClaim:{}}, rerun:{tokens:0,cleared:{},exchanged:{}}, mutator:{week:'',score:0,best:{}} };
  for (const k of Object.keys(dflt)) if (c[k] === undefined) c[k] = dflt[k];
  if (typeof CROWN15_ALL !== 'undefined') crown15Ensure(c);
  if (!c.bagUi) c.bagUi = dflt.bagUi;
  return c;
}
function crownLang(en, id){ return HC.lang === 'id' ? id : en; }
function wibFmt(ms){ return new Date(ms).toLocaleString('en-GB',{timeZone:'Asia/Jakarta',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}) + ' WIB'; }
function crownToday(){ return new Date().toISOString().slice(0,10); }
function crownSeason(){ const d=new Date(); return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0'); }

/* ---- 02:51#2 badge jujur + anggaran modal login ---- */
function crownClaimableCount(){
  try{
    let n = 0; const s = HC.save;
    questResetIfNeeded();
    const pts = questPtsTotal();
    for (const ch of ((HC.tuning.daily_quests && HC.tuning.daily_quests.chests) || []))
      if (pts >= ch.pts && !s.quests.claimed[ch.pts]) n++;
    for (const d of weeklyQuestDefs())
      if (weeklyDone(d) && !(s.weekly && s.weekly.claimed[d.id])) n++;
    for (const a of (HC.tuning.achievements || []))
      if (achDone(a) && !(s.achievements && s.achievements.claimed[a.id])) n++;
    if (s.mailbox && s.mailbox.some(m => !m.claimed)) n++;
    return n;
  }catch(e){ return 0; }
}
function crownModalBudgetOk(kind){
  const c = crownEnsure(), today = crownToday();
  if (!c.loginModals[today]) c.loginModals = { [today]: [] };
  const list = c.loginModals[today];
  if (list.includes(kind)) return false;
  if (list.length >= 3) return false;
  list.push(kind); persist(); return true;
}

/* ---- 02:51#4 talent bercabang per class (Guardian + Mage pola) ---- */
const CLASS_TALENTS = {
  Guardian: [
    { branch:'Oathwall', nodes:[['Bulwark I','DEF +4%',{def:.04}],['Bulwark II','DEF +4%',{def:.04}],['Rooted','HP +5%',{hp:.05}],['Shield Oath','Guard also cleanses 1 debuff',{}],['Bulwark III','DEF +6%',{def:.06}],['Last Wall','HP +8% below half HP',{}],['KEYSTONE: Living Rampart','Guard protects the whole party',{}]] },
    { branch:'Thorn Retort', nodes:[['Thorns I','ATK +3%',{atk:.03}],['Thorns II','ATK +3%',{atk:.03}],['Retort','Counter chance +10%',{}],['Briar Skin','Reflect 8% damage',{}],['Thorns III','ATK +5%',{atk:.05}],['Vengeance','ATK +10% after ally falls',{}],['KEYSTONE: Crown of Thorns','Every hit taken strikes back',{}]] },
    { branch:'Dawn Standard', nodes:[['Banner I','Party HP +2%',{hp:.02}],['Banner II','SPD +3%',{spd:.03}],['Rally','Skill grants party ATK up',{}],['Standard','MP +10%',{mp:.10}],['Banner III','Party DEF +3%',{def:.03}],['Inspire','Ultimate charges faster',{}],['KEYSTONE: Standard of Dawn','Party starts with a shield',{}]] },
  ],
  Mage: [
    { branch:'Ember Court', nodes:[['Ember I','ATK +4%',{atk:.04}],['Ember II','ATK +4%',{atk:.04}],['Kindling','Skill MP cost -1',{}],['Wildfire','Burn lasts +1 turn',{}],['Ember III','ATK +6%',{atk:.06}],['Overchannel','Ultimate +10% damage',{}],['KEYSTONE: Living Pyre','Skills ignite every enemy',{}]] },
    { branch:'Frost Archive', nodes:[['Frost I','DEF +3%',{def:.03}],['Frost II','HP +4%',{hp:.04}],['Cold Logic','Debuff chance up',{}],['Glacier','Slow lasts +1 turn',{}],['Frost III','ATK +5%',{atk:.05}],['Still Mind','MP +15%',{mp:.15}],['KEYSTONE: Absolute Archive','First debuff always lands',{}]] },
    { branch:'Void Chapel', nodes:[['Void I','SPD +4%',{spd:.04}],['Void II','ATK +3%',{atk:.03}],['Echo','Skill may echo at 30%',{}],['Hollow Step','Evasion +8%',{}],['Void III','SPD +5%',{spd:.05}],['Null Prayer','Cleanse on ultimate',{}],['KEYSTONE: Chapel of Null','Ultimate dispels all buffs',{}]] },
  ],
};
function classTalentState(cls){
  const c = crownEnsure();
  if (!c.classTalents[cls]) c.classTalents[cls] = { nodes:{} };
  return c.classTalents[cls];
}
function classTalentPoints(cls){
  let total = 0;
  for (const h of HC.heroes) if (h.class === cls && HC.save.owned[h.id])
    total += Math.max(0, (HC.save.owned[h.id].lvl || 1) - 1);
  const spent = Object.keys(classTalentState(cls).nodes).length;
  return { total, spent, left: Math.max(0, total - spent) };
}
function classTalentBonus(cls){
  const b = { atk:0, def:0, hp:0, spd:0, mp:0 };
  const defs = CLASS_TALENTS[cls]; if (!defs) return b;
  const st = classTalentState(cls).nodes;
  defs.forEach((br, bi) => br.nodes.forEach((nd, ni) => {
    if (st[bi + '-' + ni]) for (const k of Object.keys(nd[2])) b[k] += nd[2][k];
  }));
  return b;
}
function classTalentPip(heroId){
  const h = heroDef(heroId); if (!h || !CLASS_TALENTS[h.class]) return 0;
  return classTalentPoints(h.class).left;
}

/* ---- 06:51#3 papan segel class ---- */
const CLASS_BOARD_NODES = [
  ['Seal of Vigor','HP +2% (class)',{hp:.02}],['Seal of Edge','ATK +2% (class)',{atk:.02}],
  ['Seal of Guard','DEF +2% (class)',{def:.02}],['Seal of Swiftness','SPD +2% (class)',{spd:.02}],
  ['Seal of Memory','Bond EXP +5% (class)',{}],['Seal of Resistance','Debuff resist +5% (class)',{}],
  ['Seal of Plenty','Class stage material +1',{}],['Seal of the Crown','All stats +1% (class)',{atk:.01,def:.01,hp:.01,spd:.01}],
];
function classBoardBonus(cls){
  const c = crownEnsure(), b = { atk:0, def:0, hp:0, spd:0, mp:0 };
  const owned = (c.classBoard[cls] || {});
  CLASS_BOARD_NODES.forEach((nd, i) => { if (owned[i]) for (const k of Object.keys(nd[2])) b[k] += nd[2][k]; });
  return b;
}

/* ---- 03:51#2 sinergi keluarga/faksi + resonansi ---- */
function synergyInfo(partyIds){
  const ids = (partyIds || formationSlots()).filter(id => HC.save.owned[id]);
  const fam = {}, fac = {};
  for (const id of ids){ fam[familyOf(id)] = (fam[familyOf(id)]||0)+1;
    const f = loreField(id,'faction') || loreField(id,'org') || 'Guild'; fac[f] = (fac[f]||0)+1; }
  const lines = []; let pct = 0;
  const famCounts = Object.entries(fam).sort((a,b)=>b[1]-a[1]);
  if (famCounts.length && famCounts[0][1] >= 4){ pct += .10; lines.push({kind:'family',name:famCounts[0][0],n:4,pct:.10}); }
  else if (famCounts.length >= 2 && famCounts[0][1] >= 3 && famCounts[1][1] >= 2){ pct += .09;
    lines.push({kind:'family',name:famCounts[0][0],n:3,pct:.06},{kind:'family',name:famCounts[1][0],n:2,pct:.03}); }
  else if (famCounts.length && famCounts[0][1] >= 3){ pct += .06; lines.push({kind:'family',name:famCounts[0][0],n:3,pct:.06}); }
  else if (famCounts.length && famCounts[0][1] >= 2){ pct += .03; lines.push({kind:'family',name:famCounts[0][0],n:2,pct:.03}); }
  const facCounts = Object.entries(fac).sort((a,b)=>b[1]-a[1]);
  if (facCounts.length && facCounts[0][1] >= 3){ pct += .04; lines.push({kind:'faction',name:facCounts[0][0],n:facCounts[0][1],pct:.04}); }
  return { lines, pct, fam, fac };
}
function resonanceLevel(){
  const c = crownEnsure(), core = (c.resonance.core || []).filter(id => HC.save.owned[id]);
  if (core.length < 5) return 0;
  return Math.min(...core.map(id => HC.save.owned[id].lvl || 1));
}
function effectiveLevel(heroId){
  const own = (HC.save.owned[heroId] || {}).lvl || 1;
  const c = crownEnsure();
  if ((c.resonance.slots || []).includes(heroId)){
    const rl = resonanceLevel(); if (rl > own) return rl;
  }
  return own;
}

/* ---- 03:51#4 kalender double + free summon ---- */
const DOUBLE_ROTATION = ['material','gold','exp'];
function doubleRewardFor(dateMs){
  const day = Math.floor((dateMs || Date.now()) / 86400000);
  return DOUBLE_ROTATION[((day % 3) + 3) % 3];
}
function doubleRewardLabel(kind){
  return kind === 'gold' ? crownLang('Double Gold','Gold Dobel')
    : kind === 'exp' ? crownLang('Double EXP','EXP Dobel')
    : crownLang('Double Materials','Material Dobel');
}

/* ---- 03:51#3 template event rilis hero ---- */
function crownEventHero(){
  const c = crownEnsure();
  if (!c.event.hero || !heroDef(c.event.hero)){
    const pool = HC.heroes.filter(h => h.rarity === 'UR' || h.rarity === 'SSR');
    c.event.hero = pool[Math.floor(Date.now() / (14*86400000)) % pool.length].id;
    c.event.started = crownToday();
  }
  return c.event.hero;
}

/* ---- 06:51#4 kode formasi ---- */
function formationCodeEncode(){
  const slots = formationSlots();
  const payload = { v:1, slots,
    gear: slots.map(id => (HC.save.equipped && HC.save.equipped[id]) || null),
    spirit: slots.map(id => (HC.save.relicEquipped && HC.save.relicEquipped[id]) || null) };
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
    .replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  let sum = 0; for (const ch of b64) sum = (sum * 31 + ch.charCodeAt(0)) >>> 0;
  return 'HC-FORM.' + b64 + '.' + sum.toString(36);
}
function formationCodeDecode(code){
  try{
    const parts = String(code || '').trim().split('.');
    if (parts.length !== 3 || parts[0] !== 'HC-FORM') return { ok:false, err:'Bad prefix' };
    let sum = 0; for (const ch of parts[1]) sum = (sum * 31 + ch.charCodeAt(0)) >>> 0;
    if (sum.toString(36) !== parts[2]) return { ok:false, err:'Checksum mismatch' };
    const payload = JSON.parse(decodeURIComponent(escape(atob(parts[1].replace(/-/g,'+').replace(/_/g,'/')))));
    if (payload.v !== 1 || !Array.isArray(payload.slots)) return { ok:false, err:'Unsupported version' };
    return { ok:true, payload };
  }catch(e){ return { ok:false, err:'Unreadable code' }; }
}

/* ---- 06:51#5 hero kutukan Nil (template pada 2 Debuffer SSR) ---- */
function curseHeroIds(){
  return HC.heroes.filter(h => h.class === 'Debuffer' && (h.rarity === 'SSR' || h.rarity === 'UR'))
    .slice(0, 2).map(h => h.id);
}
function isCurseHero(id){ return curseHeroIds().includes(id); }

/* ---- 04:51#3 sumpah + berkah cerita ---- */
const OATHS = [
  { id:'no-healer', name:'Oath of the Empty Chalice', desc:'Clear with no Healer in party', pts:2 },
  { id:'underlevel', name:'Oath of the Small Crown', desc:'Party average level at or below stage level', pts:3 },
  { id:'no-ult', name:'Oath of Silence', desc:'Clear without using any ultimate', pts:3 },
  { id:'flawless', name:'Oath of Unbroken Glass', desc:'Clear with no hero falling', pts:2 },
];
function storyBlessingPct(){
  const c = crownEnsure();
  return c.storyBlessing.on ? Math.min(30, (c.storyBlessing.stacks || 0) * 5) : 0;
}

/* ---- 04:51#5 paket aset opsional (manifest nyata dari aset game) ---- */
const DOWNLOAD_PACKAGES = [
  { id:'voice', name:'Hero Voices', desc:'Ultimate voice lines (32 heroes)', mb:0.4, keys:'voice' },
  { id:'ult-half', name:'Ultimate Portraits', desc:'Full shouting portraits, 200 heroes', mb:25, keys:'ult' },
  { id:'cards-hd', name:'HD Hero Cards', desc:'Full-size card art', mb:9.8, keys:'cards' },
  { id:'music', name:'Soundtrack', desc:'15 dark-fantasy tracks', mb:4.1, keys:'music' },
];
/* Revisi 17 Des: paket unduhan NYATA via Cache Storage per paket.
   Download/pause/resume/hapus benar-benar berpengaruh; hapus paket
   tidak menyentuh save. Batas arsitektur jujur: tekstur yang sudah
   terlanjur dimuat sesi ini tetap di memori sampai reload — cache
   file-nya yang terhapus, jadi unduhan berikutnya dari jaringan. */
function pkgFileList(id){
  const heroes=(HC.heroes||[]).map(h=>h.id);
  if(id==='voice') return ['aldric','asha','aurel','aurelia','baldric','cassian','corvin','dain','dorian','elara','garrick','ilya','isolde','kael','kaida','lyra','malachar','maren','mira','morvain','nyx','ryn','sable','selene','sella','seraphine','seren','theron','vesper','vex','wren','yuna']
    .map(h=>'assets/audio/voice/ult-'+h+'.ogg?v=809');
  if(id==='ult-half') return heroes.map(h=>'assets/ult-half/'+h+'.webp?v=797');
  if(id==='cards-hd') return heroes.map(h=>'assets/cards/'+h+'.webp?v=797');
  if(id==='music') return ['music-lobby-1','music-lobby-2','music-lobby-3','music-lobby-4','music-lobby-5',
    'music-battle','music-boss','music-summon','music-arena','music-hunt','music-labyrinth','music-expedition']
    .map(m=>'assets/audio/'+m+'.ogg?v=796');
  return [];
}
function pkgState(c,id){
  let st=c.downloads.pkgs[id];
  if(!st || typeof st==='string'){ st={st:st||'missing',got:0,total:pkgFileList(id).length,bytes:0};
    c.downloads.pkgs[id]=st; }
  return st;
}
const _pkgAbort={};
async function pkgDownload(scene,p){
  const c=crownEnsure(), st=pkgState(c,p.id), files=pkgFileList(p.id);
  st.total=files.length; st.st='downloading'; persist();
  const ctrl=new AbortController(); _pkgAbort[p.id]=ctrl;
  try{
    const cache=await caches.open('hc-pkg-'+p.id);
    let got=0, bytes=0;
    for(const url of files){
      if(ctrl.signal.aborted){ st.st='paused'; st.got=got; st.bytes=bytes; persist(); return st; }
      let res=await cache.match(url);
      if(!res){
        res=await fetch(url,{signal:ctrl.signal});
        if(!res.ok) throw new Error('HTTP '+res.status+' '+url);
        await cache.put(url,res.clone());
      }
      const buf=await res.clone().arrayBuffer(); bytes+=buf.byteLength; got++;
      st.got=got; st.bytes=bytes;
      if(got%8===0){ persist(); if(scene&&scene.scene.isActive()&&scene._mode==='downloads')
        scene.scene.restart({mode:'downloads'}); }
    }
    st.st='ready'; st.got=got; st.bytes=bytes; st.checksum=bytes; persist();
  }catch(e){
    if(ctrl.signal.aborted){ st.st='paused'; }
    else { st.st='error'; st.err=String(e&&e.message||e); }
    persist();
  }
  if(scene&&scene.scene.isActive()&&scene._mode==='downloads')
    scene.scene.restart({mode:'downloads'});
  return st;
}
async function pkgDelete(scene,p){
  const c=crownEnsure(), st=pkgState(c,p.id);
  if(_pkgAbort[p.id]) _pkgAbort[p.id].abort();
  try{ await caches.delete('hc-pkg-'+p.id); }catch(e){}
  // tekstur paket yang sedang tidak dipakai scene aktif dilepas
  try{ const tex=scene.textures;
    if(p.id==='ult-half') for(const h of HC.heroes){ const k='ult-half-'+h.id;
      if(tex.exists(k)) tex.remove(k); }
    if(p.id==='cards-hd') for(const h of HC.heroes){ const k='card-'+h.id;
      if(tex.exists(k)) tex.remove(k); }
  }catch(e){}
  st.st='missing'; st.got=0; st.bytes=0; delete st.checksum; persist();
  if(scene&&scene.scene.isActive()) scene.scene.restart({mode:'downloads'});
}

/* ---- 05:51 rental / keepsake / attendance / comeback / album ---- */
const KEEPSAKES = [
  { id:'seal-crown', name:'Cracked Crown Seal', lore:'The first seal pressed the night the Crown split.' },
  { id:'seal-rose', name:'Thorn Rose Seal', lore:'Thorn Court couriers still smell of roses and iron.' },
  { id:'seal-key', name:'Tower Key Seal', lore:'It opens a door that no longer stands.' },
  { id:'seal-lantern', name:'Wisp Lantern Seal', lore:'A wisp once guided the court home through fog.' },
  { id:'seal-cup', name:'Cracked Cup Seal', lore:'The queen drank last from this cup. It never healed.' },
  { id:'seal-goblet', name:'Goblet Seal', lore:'Raised at every dawn oath, empty since the fall.' },
];
const ALBUM_SEALS = ['seal-crown','seal-rose','seal-key','seal-lantern','seal-cup','seal-sun',
  'seal-moon','seal-wing','seal-hourglass','seal-quill','seal-shield','seal-goblet'];
function attendanceTouch(){
  const c = crownEnsure(), today = crownToday();
  if (!c.attendance.days[today]){ c.attendance.days[today] = true; persist(); }
  const last = c.comeback.lastSeen || Date.now();
  const absentDays = Math.floor((Date.now() - last) / 86400000);
  if (absentDays >= 14 && (c.comeback.uses[new Date().getUTCFullYear()] || 0) < 2
      && Date.now() > (c.comeback.activeUntil || 0)){
    c.comeback.activeUntil = Date.now() + 7 * 86400000;
    c.comeback.uses[new Date().getUTCFullYear()] = (c.comeback.uses[new Date().getUTCFullYear()] || 0) + 1;
    HC.save.energy = Math.min(energyCfg().max, (HC.save.energy || 0) + 100);
    HC.save.gems += 60; persist();
  }
  c.comeback.lastSeen = Date.now();
}
function comebackActive(){ return Date.now() < (crownEnsure().comeback.activeUntil || 0); }
function materialDropMult(){
  let m = 1;
  if (doubleRewardFor() === 'material') m = Math.max(m, 2);
  if (comebackActive()) m = Math.max(m, 1.5);
  return m;
}
function rentalActive(){
  const c = crownEnsure();
  if (c.rental.active && Date.now() > c.rental.active.until) c.rental.active = null;
  return c.rental.active;
}


/* ---- Scan 07:51: delegasi, pin, konversi event, aide, peti harta ---- */
function crownSeasonRollover(){
  const c=crownEnsure(), season=crownSeason();
  if(!c.eventWallet.season){ c.eventWallet.season=season; return null; }
  if(c.eventWallet.season===season) return null;
  const old=c.eventWallet.season;
  if(c.eventWallet.converted[old]){ c.eventWallet.season=season; return null; }
  const tokens=c.welfare.tokens||0;
  const mileage=(c.mileage&&c.mileage.points)||0;
  const gold=tokens*10+mileage*5;
  if(tokens>0) c.welfare.tokens=0;
  if(mileage>0) c.mileage.points=0;
  if(gold>0) HC.save.gold+=gold;
  c.mileage={season,points:0};
  if(c.vault.season && c.vault.season!==season)
    c.vault={season,opened:{},keysSpent:0,winsBase:HC.save.stats.wins||0};
  c.eventWallet.converted[old]={tokens,mileage,gold,at:Date.now()};
  c.eventWallet.season=season; persist();
  return {tokens,mileage,gold};
}
function grantSummonMileage(n){
  try{
    const c=crownEnsure(), season=crownSeason();
    if(!c.mileage || c.mileage.season!==season){
      if(c.mileage && c.mileage.season && c.mileage.points>0 && !c.eventWallet.converted[c.mileage.season]){
        const gold=c.mileage.points*5; HC.save.gold+=gold;
        c.eventWallet.converted[c.mileage.season]={tokens:0,mileage:c.mileage.points,gold,at:Date.now()};
      }
      c.mileage={season,points:0};
    }
    c.mileage.points+=Math.max(0,n|0);
  }catch(e){}
}
function delegationState(){
  const c=crownEnsure(), d=c.delegation;
  if(!d) return null;
  const done=Math.min(d.runs, Math.floor((Date.now()-d.startedAt)/60000));
  return {...d, done, finished:done>=d.runs};
}
function delegationLoot(stageId,runs){
  const st=stageDef(stageId); if(!st) return {gold:0,xp:0};
  return { gold:Math.max(5,Math.round((st.gold_reward||0)*0.35))*runs,
    xp:Math.round((st.xp_reward||0)*0.7)*runs };
}
function pinCatalog(){
  const month=new Date().getUTCMonth();
  const skin=SKINS[month%SKINS.length];
  const bg=LOBBY_BGS.filter(x=>x.price>0)[month%LOBBY_BGS.filter(x=>x.price>0).length];
  const next=new Date(Date.UTC(new Date().getUTCFullYear(),month+1,1));
  return {skin,bg,next:next.toISOString().slice(0,10)};
}
function pinProgress(){
  const c=crownEnsure(), p=c.pin; if(!p) return null;
  if(p.kind==='hero'){
    const h=heroDef(p.id); if(!h) return null;
    if(HC.save.owned[p.id]) return {label:h.name+' — owned', cur:1, target:1, done:true};
    const pity=pityState();
    const target=h.rarity==='UR'?250:100;
    const cur=Math.min(target, h.rarity==='UR'?(pity.ur||0):(pity.ssr||0));
    return {label:'Pin: '+h.name+' ('+h.rarity+' pity)', cur, target, done:cur>=target,
      note:(target-cur)+' pulls to guaranteed '+h.rarity+' · fragments '+heroFragmentCount(p.id)+'/60 also count.'};
  }
  if(p.kind==='skin'){
    const sk=skinDef(p.id); if(!sk) return null;
    const target=sk.gems, cur=Math.min(target, HC.save.gems||0);
    return {label:'Pin: '+(sk.name_en||p.id)+' skin', cur, target, done:cur>=target,
      note:'Catalog price '+target+' gems · short by exactly '+(target-cur)+' · rotation changes '+pinCatalog().next+'.'};
  }
  if(p.kind==='bg'){
    const bg=lobbyBgDef(p.id); if(!bg||!bg.price) return null;
    const owned=(HC.save.lobbyBgOwned||[]).includes(bg.id);
    const target=bg.price, cur=owned?target:Math.min(target, HC.save.gems||0);
    return {label:'Pin: '+bg.name+' background', cur, target, done:cur>=target,
      note:owned?'Already owned.':'Catalog price '+target+' gems · short by exactly '+(target-cur)+' · rotation changes '+pinCatalog().next+'.'};
  }
  const target=p.target||300, cur=Math.min(target, HC.save.gems||0);
  return {label:'Pin: '+(p.label||'Skin / Background'), cur, target, done:cur>=target,
    note:'Short by exactly '+(target-cur)+' gems. No pressure, no timer.'};
}
function crownPinLine(scene,x,y,w){
  try{
    const pp=pinProgress(); if(!pp) return;
    uiPanel(scene,x,y,w,44,0x12151c,0.92);
    uiText(scene,x+12,y+6,pp.label+'  '+pp.cur+'/'+pp.target,12,COLORS.goldLight,{fontStyle:'bold'});
    const bw=w-24, ratio=Math.max(0,Math.min(1,pp.cur/pp.target));
    const g=scene.add.graphics().setDepth(61);
    g.fillStyle(0x2a2f3a,1); g.fillRoundedRect(x+12,y+28,bw,7,3);
    g.fillStyle(0xc9a44a,1); if(ratio>0) g.fillRoundedRect(x+12,y+28,Math.max(7,bw*ratio),7,3);
  }catch(e){}
}
function vaultPrizes(){
  const season=crownSeason();
  let seed=0; for(const ch of season) seed=(seed*31+ch.charCodeAt(0))>>>0;
  const rnd=()=>{ seed=(seed*1103515245+12345)>>>0; return seed/4294967296; };
  const pool=[['gold',300],['gold',500],['gems',15],['sealDust',3],['gold',800],
    ['gems',30],['sealDust',5],['gold',400],['gems',20],['gold',600]];
  const prizes=[]; for(let i=0;i<20;i++) prizes.push(pool[Math.floor(rnd()*pool.length)]);
  prizes[7]=['gems',150]; // grand prize, silhouette shown
  return prizes;
}
function vaultKeys(){
  const c=crownEnsure(), wins=HC.save.stats.wins||0;
  if(c.vault.season!==crownSeason())
    c.vault={season:crownSeason(),opened:{},keysSpent:0,winsBase:wins};
  if(c.vault.winsBase==null){ // migrasi: kemenangan lama tidak jadi kunci retroaktif
    c.vault.winsBase=wins; c.vault.keysSpent=0;
  }
  const seasonWins=Math.max(0,wins-c.vault.winsBase);
  const earned=1+Math.floor(seasonWins/5); // 1 kunci pembuka musim + 1 per 5 menang musim ini
  return Math.max(0, earned-(c.vault.keysSpent||0));
}
function vaultSeasonWins(){
  const c=crownEnsure(); vaultKeys();
  return Math.max(0,(HC.save.stats.wins||0)-(c.vault.winsBase||0));
}
function aideCandidates(){
  return HC.heroes.filter(h=>(h.rarity==='UR'||h.rarity==='SSR')&&!HC.save.owned[h.id]);
}
function aideUsedToday(){ return crownEnsure().aide.used[crownToday()]||null; }
function aideBattleData(aideId){
  if(!aideId||aideUsedToday()) return {};
  const team=formationSlots().filter(id=>HC.save.owned[id]).slice(0,3).concat([aideId]);
  const locked={}; locked[aideId]=8;
  return {aide:aideId,partyOverride:team,lockedBuild:locked};
}
function aideCycleButton(scene,x,y,w,label){
  const used=aideUsedToday(), cands=aideCandidates();
  const cur=scene._aideSel||null;
  const curHero=cur?heroDef(cur):null;
  const txt=used?('Raid Aide used today ('+(heroDef(used)||{}).name+')')
    :(label||'Raid Aide')+': '+(curHero?curHero.name+' ('+curHero.rarity+' Lv8)':'None')+' — tap to change';
  const b=uiButton(scene,x,y,w,34,txt,()=>{
    if(used||!cands.length) return;
    const ids=[null].concat(cands.map(h=>h.id));
    const i=ids.indexOf(scene._aideSel||null);
    scene._aideSel=ids[(i+1)%ids.length];
    scene.scene.restart(scene._aideRestartData||{});
  },{fontSize:12,disabled:!!used||!cands.length});
  b.setName('aide-cycle-btn');
  return b;
}

/* ---- Scan 08:51 helpers ---- */
function nextSeason(season){
  const [y,m]=season.split('-').map(Number);
  const d=new Date(Date.UTC(y,m,1));
  return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0');
}
function rebirthHeroes(season){
  const rank={N:0,R:1,SR:2,SSR:3,UR:4};
  const pool=(HC.heroes||[]).filter(h=>(rank[h.rarity]??9)<=2)
    .slice().sort((a,b)=>(rank[a.rarity]-rank[b.rarity])||a.id.localeCompare(b.id));
  if(!pool.length) return (HC.heroes||[]).slice(0,4);
  const [y,m]=season.split('-').map(Number);
  const start=((y*12+m)*4)%pool.length;
  return [0,1,2,3].map(i=>pool[(start+i)%pool.length]);
}
function empowermentName(h){
  return {Guardian:'Oathwall Renewed',Mage:'Second Dawn Formula',Healer:'Mercy Rewritten',
    Cleric:'Mercy Rewritten',Attacker:'Old Blade, New Edge',Swordsman:'Old Blade, New Edge',
    Rogue:'Shadow Remembered',Support:'Banner of Return',Debuffer:'Curse Unbound'}[h.class]||'Crown Renewal';
}
function empowermentDesc(h){
  return {Guardian:'Guard also cleanses the party',Mage:'Skill echoes at 30% power',
    Healer:'Heal also grants a shield',Cleric:'Heal also grants a shield',
    Attacker:'Normal attack strikes twice at half power',Swordsman:'Normal attack strikes twice at half power',
    Rogue:'First hit each battle always crits',Support:'Battle starts with party ATK up',
    Debuffer:'Debuffs last one extra turn'}[h.class]||'Skill gains a crown blessing effect';
}
function crownHeroBonusPct(heroId){
  try{
    const c=crownEnsure(); let pct=0;
    if(c.rebirth&&c.rebirth.claimed[heroId]) pct+=0.05;
    const ab=c.academyBonus&&c.academyBonus[heroId];
    if(ab) pct+=Math.min(0.05,((ab.atk||0)+(ab.def||0)+(ab.hp||0)+(ab.spd||0))*0.001);
    return pct;
  }catch(e){ return 0; }
}
function voteRound(){
  const d=new Date().getUTCDate();
  return d<=7?0:d<=14?1:d<=21?2:3;
}
function voteCandidates(season,round,votes){
  const pool=(HC.heroes||[]).filter(h=>h.rarity==='UR'||h.rarity==='SSR')
    .slice().sort((a,b)=>a.id.localeCompare(b.id));
  const [y,m]=season.split('-').map(Number);
  const start=((y*12+m)*7)%Math.max(1,pool.length);
  const rotated=pool.slice(start).concat(pool.slice(0,start));
  const sizes=[16,8,4,2];
  const prev=round===0?rotated.slice(0,16)
    :rotated.slice(0,sizes[round-1]).slice()
      .sort((a,b)=>((votes[b.id]||0)-(votes[a.id]||0))||a.id.localeCompare(b.id))
      .slice(0,sizes[round]);
  return prev.length?prev:rotated.slice(0,sizes[round]);
}


function arenaLineupFor(tier){
  const pool=HC.heroes.filter(h=>h.rarity==='UR'||h.rarity==='SSR').slice().sort((a,b)=>a.id.localeCompare(b.id));
  const start=tier==='A'?0:tier==='B'?4:8;
  return {name:'Simulated Tier '+tier+' Guild',rating:tier==='A'?1400:tier==='B'?1200:1000,
    cp:partyCP(),level:tier==='A'?10:tier==='B'?8:6,
    lineup:[0,1,2,3].map(i=>pool[(start+i)%pool.length].id)};
}

/* ---- Fix 17 Des 10:27: labirin peta bercabang + lotto acak jujur ---- */
function labyrinthGenMap(){
  const kinds=['battle','battle','battle','elite','event','shop','rest','rest'];
  const map=[];
  for(let f=0;f<4;f++){
    const floor=[];
    for(let lane=0;lane<3;lane++)
      floor.push({kind:kinds[Math.floor(Math.random()*kinds.length)],lane,links:[]});
    if(!floor.some(n=>n.kind==='battle'||n.kind==='elite')) floor[1].kind='battle';
    map.push(floor);
  }
  map.push([{kind:'boss',lane:1,links:[]}]);
  for(let f=0;f<4;f++){
    const next=map[f+1];
    for(const n of map[f]){
      const cand=next.map((m,i)=>i).filter(i=>Math.abs(next[i].lane-n.lane)<=1);
      const shuffled=cand.sort(()=>Math.random()-0.5);
      n.links=shuffled.slice(0,Math.random()<0.55?2:1).sort((a,b)=>a-b);
    }
    next.forEach((m,i)=>{
      if(!map[f].some(n=>n.links.includes(i))){
        const near=map[f].slice().sort((a,b)=>Math.abs(a.lane-m.lane)-Math.abs(b.lane-m.lane))[0];
        near.links.push(i); near.links.sort((a,b)=>a-b);
      }
    });
  }
  return map;
}
function labyrinthEnsureMap(run){
  if(!run.map||!Array.isArray(run.map)||run.map.length!==5){
    run.map=labyrinthGenMap(); run.pos=null;
    run.floor=Math.min(5,Math.max(1,run.floor||1));
  }
  return run;
}
function labyrinthChoices(run){
  labyrinthEnsureMap(run);
  const f=(run.floor||1)-1;
  if(f<0||f>4) return [];
  if(!run.pos) return run.map[0].map((n,i)=>i);
  if(run.pos[0]!==f-1) return run.map[f].map((n,i)=>i);
  return (run.map[f-1][run.pos[1]].links||[]).slice();
}
function lottoBoxContents(box){
  const prizes=[];
  if(box<=5) prizes.push('key');
  for(let i=0;i<4;i++) prizes.push('gems');
  for(let i=0;i<8;i++) prizes.push('dust');
  while(prizes.length<30) prizes.push('gold');
  for(let i=prizes.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [prizes[i],prizes[j]]=[prizes[j],prizes[i]];
  }
  return prizes;
}
function lottoEnsureContents(c){
  const l=c.lotto;
  if(!Array.isArray(l.contents)||!l.contents.length){
    const left=30-(l.opened%30||0);
    let contents=lottoBoxContents(l.box).slice(0,Math.max(1,left));
    if(l.claimedKey[l.box]) contents=contents.filter(p=>p!=='key');
    if(l.box<=5&&!l.claimedKey[l.box]&&!contents.includes('key')) contents[0]='key';
    l.contents=contents;
  }
  return l.contents;
}
function lottoOpenOne(c){
  const l=c.lotto, contents=lottoEnsureContents(c);
  const idx=Math.floor(Math.random()*contents.length);
  const prize=contents.splice(idx,1)[0];
  l.opened++;
  let label;
  if(prize==='key'){ l.claimedKey[l.box]=true; HC.save.gems+=50; label='KEY PRIZE: skin/background token (+50 gems)'; }
  else if(prize==='gems'){ HC.save.gems+=10; label='+10 gems'; }
  else if(prize==='dust'){ c.sealDust+=2; label='+2 Seal Dust'; }
  else { HC.save.gold+=250; label='+250 gold'; }
  if(!contents.length){ l.box++; l.contents=lottoBoxContents(l.box); }
  return label;
}

function crownBattleResult(scene,win){
  try{
    const c=crownEnsure(), cd=scene._crownData||{};
    if(cd.labyrinthRunNode&&c.labyrinthRun){
      const run=c.labyrinthRun;
      if(win){ run.hope+=2;
        const f=(cd.labyrinthRunNode.floor||run.floor)-1;
        run.pos=[f,cd.labyrinthRunNode.idx||0]; run.node=cd.labyrinthRunNode.idx||0;
        run.floor=f+2;
        c.labyrinthBest=Math.max(c.labyrinthBest,Math.min(5,run.floor));
        if(cd.labyrinthRunNode.kind==='boss'||run.floor>5){ c.labyrinthRun=null; HC.save.gems+=40; } }
      else { run.lp--; if(run.lp<=0){ c.labyrinthBest=Math.max(c.labyrinthBest,run.floor); c.labyrinthRun=null; } }
    }
    if(cd.guildWar==='prelim'&&win){ const g=c.guildWar;
      const gain=Math.min(60,Math.max(0,200-(g.honorToday||0)));
      g.honor+=gain; g.honorToday=(g.honorToday||0)+gain;
      if(g.honor>=150) g.prelimDone=true; }
    if(cd.guildWar==='final'&&win) c.guildWar.finalWins++;
    if(cd.draftBan){ if(win)c.draftBan.wins++; else c.draftBan.losses++; }
    if(cd.lottoTickets&&win) c.lotto.tickets+=cd.lottoTickets;
    if(cd.raidPillar&&win){ const r=c.raid, id=cd.raidPillar;
      const dmg=8000+Math.floor(Math.random()*4000);
      r.contrib[id]=(r.contrib[id]||0)+dmg;
      r.pool[id]=Math.max(0,(r.pool[id]==null?100000:r.pool[id])-dmg-12000); }
    crown1251BattleResult(scene, win);
    persist();
  }catch(e){}
}

/* ---- Scene generik permukaan Crown ---- */
class CrownScene extends Phaser.Scene {
  constructor(){ super('Crown'); }
  preload(){
    for (const m of ["planner", "studio", "reforge", "replay", "seeddaily", "tactics", "mailbox", "wardrobe", "tower3", "forgequeue", "ugc", "gate", "kitchen", "ember", "chess"])
      if (!this.textures.exists('crown-mode-' + m)) this.load.image('crown-mode-' + m, 'assets/crown-icons/mode-' + m + '.webp?v=810');
    for (const n of ['hero','boss','bg','skin'])
      if (!this.textures.exists('crown-ember-' + n)) this.load.image('crown-ember-' + n, 'assets/crown-ember/ember-' + n + '.webp?v=810');
  }
  create(data){
    HC.scene = this; ensureSave(); crownEnsure(); attendanceTouch();
    const W = SW(this), H = SH(this);
    const mode = (data && data.mode) || 'home';
    this._mode = mode; this._data = data || {};
    uiSceneBg(this); uiTopBar(this, { back: mode === 'home' ? 'Hub' : null });
    if (mode !== 'home') uiButton(this, 64, 34, 96, 40, crownLang('Back','Kembali'),
      () => this.scene.restart({ mode:'home' }), { fontSize:13 }).setName('crown-back');
    const titles = { home:'Crown Chronicle', calendar:'Double-Reward Calendar', event:'Hero Release Event',
      mirror:'Mirror Messages', thread:'Mirror Message', theater:'Crown Theater', classboard:'Class Seal Board',
      classtalent:'Class Talents', trial:'Hero Trial Stage', welfare:'Welfare Hero', downloads:'Downloads',
      oaths:'Difficulty Oaths', resonance:'Crown Resonance', rental:'Skin Rental', keepsake:'Keepsakes',
      attendance:'Attendance', comeback:'The Crown Awaits You', album:'Sticker Album', formationcode:'Formation Code',
      delegation:'Envoy Delegation', pin:'Crown Goal Pin', aide:'Raid Aide Envoy', vault:'Palace Treasure Vault',
      rebirth:'Old Hero Rebirth', bossgallery:'Annual Boss Gallery', academy:'Crown Academy 30 Days',
      itemfind:'Where Is My Item', vote:'Palace Favorite Vote', labyrinth:'Crown Labyrinth',
      guildwar:'Guild Honor War', draftban:'Draft Ban Arena', lotto:'Palace Lottery Box', raid:'Shared Raid Bosses',
      district:'Palace District', rerun:'BokGak Palace Rerun', mutator:'Weekly Mutator', hollow:'Hollow Element' };
    if (typeof CROWN15_ALL !== 'undefined') Object.assign(titles, CROWN15_ALL.titles);
    uiText(this, W/2, 66, titles[mode] || 'Crown', 21, COLORS.goldLight,
      { origin:0.5, fontStyle:'bold' }).setName('crown-title');
    this._y = 112;
    const fn = this['mode_' + mode] || ((typeof CROWN15_ALL !== 'undefined' && CROWN15_ALL.modes[mode]) ? function(W,H){ CROWN15_ALL.modes[mode](this,W,H); } : null);
    if (fn) fn.call(this, W, H);
    scrollifyList(this, 96);
  }
  row(title, desc, btn, cb, disabled, iconKey){
    const W = SW(this), y = this._y; this._y += 76;
    uiPanel(this, 16, y, W - 32, 68, 0x12151c, 0.94);
    let tx = 32;
    if (iconKey && this.textures.exists(iconKey)){
      const im = this.add.image(52, y + 34, iconKey);
      im.setScale(Math.min(52/im.width, 52/im.height)); tx = 88;
    }
    uiText(this, tx, y + 10, title, 14.5, COLORS.text, { fontStyle:'bold', wordWrap:{ width: W - tx - 190 } });
    uiText(this, tx, y + 34, desc, 12, COLORS.textDim, { wordWrap:{ width: W - tx - 190 } });
    if (btn) uiButton(this, W - 92, y + 34, 132, 42, btn, cb, { fontSize:12, disabled: !!disabled })
      .setName('crown-row-btn');
    return y;
  }
  note(text){
    const W = SW(this);
    uiText(this, W/2, this._y + 4, text, 12.5, COLORS.textDim,
      { origin:0.5, align:'center', wordWrap:{ width: W - 80 } });
    this._y += 52;
  }
  mode_home(W, H){
    const c = crownEnsure();
    const _del=delegationState(), _pin=pinProgress();
    const items = [...((typeof CROWN15_ALL !== 'undefined') ? CROWN15_ALL.home : []),
      ['district','Palace District', '6 buildings · upgrade with stage materials · claim small production by hand'],
      ['rerun','BokGak Palace Rerun', rerunWindow().eventOpen ? ('Event open · ' + countdownHonest(rerunWindow().eventEnd)) : 'Scheduled rerun · Hard tier · exchange +7 days'],
      ['mutator','Weekly Mutator', mutatorCurrent().mut.name + ' on stage ' + mutatorCurrent().mut.stage + ' · curse always paired with bonus'],
      ['hollow','Hollow Element', 'Strong vs Light/Shadow · weak to basic elements · 3 heroes + final boss'],
      ['labyrinth','Crown Labyrinth', c.labyrinthRun ? ('Floor '+c.labyrinthRun.floor+'/5 · Hope '+c.labyrinthRun.hope+' · LP '+c.labyrinthRun.lp) : 'Roguelike run · no energy · draft with Hope'],
      ['guildwar','Guild Honor War', 'Honor '+c.guildWar.honor+' · prelim then tier finals (simulated guilds, labelled)'],
      ['draftban','Draft Ban Arena', 'Pre-ban, protected pick, post-ban · W '+c.draftBan.wins+' / L '+c.draftBan.losses],
      ['lotto','Palace Lottery Box', 'Tickets '+c.lotto.tickets+' · box '+c.lotto.box+' · opened '+c.lotto.opened],
      ['raid','Shared Raid Bosses', 'Pillars of the Crown · shared pool (simulated, labelled)'],
      ['rebirth','Old Hero Rebirth', rebirthHeroes(crownSeason()).map(h=>h.name).join(', ')],
      ['bossgallery','Annual Boss Gallery', 'Best score per element · daily attendance'],
      ['academy','Crown Academy 30 Days', c.academy ? ('Day '+c.academy.day+'/30 · '+((heroDef(c.academy.heroId)||{}).name||'')) : 'Train one hero for 30 days'],
      ['itemfind','Where Is My Item', 'Owned, worn by, and where it drops'],
      ['vote','Palace Favorite Vote', 'Local vote · round '+(['Preliminary','Main','Semifinal','Final'][voteRound()])],
      ['delegation','Envoy Delegation', _del ? ('Stage '+_del.stageId+' · '+_del.done+'/'+_del.runs+' runs'+(_del.finished?' · loot ready':'')) : 'Farm a cleared stage in the background'],
      ['pin','Crown Goal Pin', _pin ? (_pin.label+' '+_pin.cur+'/'+_pin.target) : 'Pin one hero, skin, or background goal'],
      ['aide','Raid Aide Envoy', 'Borrow one unowned hero for hard modes'],
      ['vault','Palace Treasure Vault', 'Keys: '+vaultKeys()+' · opened '+Object.keys(c.vault.opened||{}).length+'/20'],
      ['calendar','Double-Reward Calendar', doubleRewardLabel(doubleRewardFor()) + ' today · free summon'],
      ['event','Hero Release Event', (heroDef(crownEventHero())||{}).name + ' · 7-day missions'],
      ['mirror','Mirror Messages', 'Letters from your heroes'],
      ['theater','Crown Theater', 'Monthly restricted-element stages'],
      ['classtalent','Class Talents', 'Guardian & Mage branching trees'],
      ['classboard','Class Seal Board', 'Seal Dust: ' + c.sealDust],
      ['resonance','Crown Resonance', '5 core heroes lift the rest'],
      ['formationcode','Formation Code', 'Share a team as a short code'],
      ['oaths','Difficulty Oaths', 'Story Blessing: +' + storyBlessingPct() + '% resistance'],
      ['welfare','Welfare Hero', 'Event tokens: ' + c.welfare.tokens],
      ['rental','Skin Rental', 'Vouchers: ' + c.rental.vouchers + ' / 3'],
      ['keepsake','Keepsakes', 'Display up to 3 in the lobby'],
      ['attendance','Attendance', Object.keys(c.attendance.days).length + ' total days (never resets)'],
      ['comeback','The Crown Awaits You', comebackActive() ? 'Active until ' + wibFmt(c.comeback.activeUntil) : 'For returning heirs'],
      ['album','Sticker Album', Object.keys(c.album.stickers).length + ' / 12 seals'],
      ['downloads','Downloads', 'Optional asset packages'],
    ];
    const modeIcons={labyrinth:'crown-mode-labyrinth',guildwar:'crown-mode-guildwar',draftban:'crown-mode-draftban',lotto:'crown-mode-lotto',raid:'crown-mode-raid',planner:'crown-mode-planner',studio:'crown-mode-studio',reforge:'crown-mode-reforge',replay:'crown-mode-replay',seeddaily:'crown-mode-seeddaily',tactics:'crown-mode-tactics',mailbox:'crown-mode-mailbox',wardrobe:'crown-mode-wardrobe',tower3:'crown-mode-tower3',forgequeue:'crown-mode-forgequeue',ugc:'crown-mode-ugc',gate:'crown-mode-gate',kitchen:'crown-mode-kitchen',ember:'crown-mode-ember',chess:'crown-mode-chess'};
    for (const [m, t, d] of items)
      this.row(t, d, crownLang('Open','Buka'), () => this.scene.restart({ mode:m }), false,
        modeIcons[m] && this.textures.exists(modeIcons[m]) ? modeIcons[m] : null);
  }

  /* ---- Scan 08:51: 5 usulan (Zulfan gas 09:21) ---- */
  mode_rebirth(W,H){
    const c=crownEnsure(), season=crownSeason(), heroes=rebirthHeroes(season);
    this.note('Old Hero Rebirth '+season+': four early heroes gain an empowerment kit (a new skill effect, not just numbers) and a free Portrait of the Past. Next rotation is announced a month ahead: '+rebirthHeroes(nextSeason(season)).map(h=>h.name).join(', ')+'. Preview works even before you own them.');
    for(const h of heroes){
      const owned=!!HC.save.owned[h.id], claimed=!!c.rebirth.claimed[h.id];
      const battles=owned?(HC.save.owned[h.id].battles||0):0, bond=owned?(HC.save.owned[h.id].bond||0):0;
      const ready=owned&&(battles>=3||bond>=20);
      this.row(h.name+' ('+h.rarity+' '+h.class+') — '+empowermentName(h),
        empowermentDesc(h)+' · Portrait of the Past: '+(claimed?'unlocked':ready?'quest complete':owned?('quest: 3 battles or bond 20 (now '+battles+' battles, bond '+bond+')'):'not owned yet — preview only'),
        claimed?'Empowered':ready?'Claim':'Preview',()=>{
          if(claimed){ uiToast(this,h.name+' is already empowered'); return; }
          if(!ready){ uiToast(this,owned?'Finish the hero quest first':'Summon '+h.name+' to start the quest'); return; }
          c.rebirth.claimed[h.id]=season; c.sealDust=(c.sealDust||0)+20; persist();
          uiToast(this,h.name+' empowered: '+empowermentName(h)+' + Portrait of the Past');
          this.scene.restart({mode:'rebirth'});
        },false,this.textures.exists(portraitKey(h.id))?portraitKey(h.id):null);
    }
  }
  mode_bossgallery(W,H){
    const c=crownEnsure(), season=crownSeason();
    if(c.bossGallery.season!==season){ c.bossGallery={season,scores:c.bossGallery.scores||{},attendance:{}}; }
    const today=crownToday(), attended=!!c.bossGallery.attendance[today];
    let total=0;
    this.note('Annual Boss Gallery '+season+': every Hunt boss returns. Your score is the best score per element (not every boss), earlier Hunt clears carry in as starting score, and daily attendance pays even with small damage. Other competitive modes rest during the gallery.');
    this.row('Daily attendance', attended?'Claimed today':'20 gems for showing up, damage does not matter',
      attended?'Claimed':'Claim 20',()=>{
        if(attended) return;
        c.bossGallery.attendance[today]=true; HC.save.gems+=20; persist();
        uiToast(this,'Gallery attendance: +20 gems'); this.scene.restart({mode:'bossgallery'});
      });
    for(const hunt of huntList()){
      const carry=(huntFirstCleared(hunt.id)?10000:0)+((HC.save.hunt&&HC.save.hunt.totalClears&&HC.save.hunt.totalClears[hunt.id])||huntClearsToday(hunt.id))*1000;
      const score=Math.max(c.bossGallery.scores[hunt.element]||0,carry);
      c.bossGallery.scores[hunt.element]=score; total+=score;
      this.row(huntName(hunt)+' ('+hunt.element+')','Best '+hunt.element+' score: '+score.toLocaleString()+' (Hunt clears carried in) · unlock '+hunt.unlock_stage,
        'Fight',()=>{ tryEnterHunt(this,hunt.id,{}); });
    }
    this.row('Gallery total','Sum of best score per element: '+total.toLocaleString(),'OK',()=>{});
    persist();
  }
  mode_academy(W,H){
    const c=crownEnsure(), run=c.academy;
    this.note('Crown Academy 30 Days: train one owned hero through 30 short days of class, training, and rest. Choices shape temporary stats and a family lore ending. Normal and Hard progress are separate; Hard adds extra dialogue.');
    if(!run){
      const owned=HC.heroes.filter(h=>HC.save.owned[h.id]).slice(0,12);
      if(!owned.length) this.row('No hero yet','Summon a hero first','Summon',()=>this.scene.start('Summon'));
      for(const h of owned){
        const hardDone=!!(c.academyDone[h.id]&&c.academyDone[h.id].normal);
        this.row('Train '+h.name,'30 days · '+(hardDone?'Hard unlocked':'Normal')+' · family '+(h.family||h.class),
          'Start',()=>{
            c.academy={heroId:h.id,day:1,mode:hardDone?'hard':'normal',stats:{atk:0,def:0,hp:0,spd:0},log:[]};
            persist(); this.scene.restart({mode:'academy'});
          },false,this.textures.exists(portraitKey(h.id))?portraitKey(h.id):null);
      }
      return;
    }
    const h=heroDef(run.heroId)||{name:run.heroId,family:''};
    this.row(h.name+' — Day '+run.day+'/30 ('+run.mode+')',
      'ATK +'+run.stats.atk+' · DEF +'+run.stats.def+' · HP +'+run.stats.hp+' · SPD +'+run.stats.spd+(run.mode==='hard'?' · Hard dialogue: "'+h.name+' remembers the old court."':''),
      'Abandon',()=>{ c.academy=null; persist(); this.scene.restart({mode:'academy'}); });
    const choices=[['Class','Study the family chronicle: DEF +1, lore scene','def'],
      ['Training','Drill until dusk: ATK +1','atk'],
      ['Rest','Tea and starlight: HP +2, bond grows','hp']];
    for(const [label,desc,key] of choices){
      this.row(label,desc,'Choose',()=>{
        run.stats[key]+=key==='hp'?2:1; run.log.push(label);
        if(run.day>=30){
          c.academyDone[run.heroId]=c.academyDone[run.heroId]||{};
          c.academyDone[run.heroId][run.mode]=true;
          c.academyBonus=c.academyBonus||{}; c.academyBonus[run.heroId]=run.stats;
          if(HC.save.owned[run.heroId]) HC.save.owned[run.heroId].bond=(HC.save.owned[run.heroId].bond||0)+30;
          HC.save.materials['dawn-ore']=(HC.save.materials['dawn-ore']||0)+5;
          c.academy=null; persist();
          uiToast(this,'Academy ending: '+h.name+' graduates (+30 bond, +5 Dawn Ore, frame earned)');
        } else { run.day++; persist(); }
        this.scene.restart({mode:'academy'});
      });
    }
    if(run.log.length) this.note('Recent days: '+run.log.slice(-6).join(' · '));
  }
  mode_itemfind(W,H){
    const sel=(this._data&&this._data.sel)||'';
    this.note('Where is my item: owned count first, then who wears it, then where it drops — with a jump button to that place.');
    const mats=(typeof craftMaterials==='function'?craftMaterials():[]);
    for(const m of mats){
      const id=m.id||m, name=m.name_en||m.name||id, count=materialCount(id);
      const hunt=huntList().find(x=>x.material===id);
      const source=hunt?('Hunt: '+huntName(hunt)):'Stage drops (boss stages drop more)';
      this.row(name+' x'+count,(sel===id?'Owned '+count+' · in Materials bag · source: '+source:source),
        hunt?'Go Hunt':'Chapters',()=>{ if(hunt) this.scene.start('Hunt'); else this.scene.start('Chapters'); });
    }
    const gearCount=(HC.save.gearInv||[]).length;
    const worn=Object.entries(HC.save.equipped||{}).filter(([,eq])=>eq&&Object.keys(eq).length)
      .map(([hid])=>(heroDef(hid)||{}).name||hid);
    this.row('Equipment x'+gearCount,'In Bag: '+gearCount+' pieces · worn by: '+(worn.join(', ')||'nobody yet')+' · source: stage and Hunt drops',
      'Open Bag',()=>this.scene.start('Bag'));
    const items=Object.entries(HC.save.items||{}).filter(([,n])=>n>0).slice(0,10);
    for(const [id,n] of items)
      this.row(id+' x'+n,'In Items bag · source: quests, events, and shop','Open Bag',()=>this.scene.start('Bag'));
  }
  mode_vote(W,H){
    const c=crownEnsure(), season=crownSeason();
    if(c.vote.season!==season) c.vote={season,votes:{},votedDate:'',winner:''};
    const round=voteRound(), cands=voteCandidates(season,round,c.vote.votes);
    const today=crownToday(), voted=c.vote.votedDate===today;
    this.note('Palace Favorite Vote '+season+' — '+['Preliminary','Main','Semifinal','Final'][round]+' round. One vote a day from daily play, never diamonds. Honest local vote: your own votes decide which skin/background opens next on this account; this is not a global tally.');
    if(c.vote.winner){
      const w=heroDef(c.vote.winner);
      this.row('Winner: '+((w&&w.name)||c.vote.winner),'Next skin/background slot + rerun banner pinned for you · finalists earn a frame/title','Pin Goal',
        ()=>this.scene.restart({mode:'pin'}));
    }
    for(const h of cands){
      const v=c.vote.votes[h.id]||0;
      this.row(h.name+' ('+h.rarity+')','Your votes: '+v+(voted?' · voted today, come back tomorrow':''),
        voted?'Voted':'Vote',()=>{
          if(voted){ uiToast(this,'One vote a day'); return; }
          c.vote.votes[h.id]=v+1; c.vote.votedDate=today;
          if(round===3) c.vote.winner=h.id;
          persist(); uiToast(this,'Vote cast for '+h.name);
          this.scene.restart({mode:'vote'});
        },false,this.textures.exists(portraitKey(h.id))?portraitKey(h.id):null);
    }
  }


  /* ---- Scan 09:51: 5 usulan (Zulfan gas 10:04) ---- */
  mode_labyrinth(W,H){
    const c=crownEnsure(), run=c.labyrinthRun;
    this.note('Crown Labyrinth: a permanent roguelike run, 5 floors of branching nodes (battle, elite, event, shop, rest, boss). Pick your path on the map — every run rolls a new branching map. Draft heroes from your own roster with Hope — N/R cheap, UR dear. No energy: play it when energy is empty. The run pauses safely and resumes here.');
    if(!run){
      this.row('Start a new run','Hope 12 · LP 3 · draft up to 4 heroes · best floor reached: '+c.labyrinthBest+'/5','Start Run',()=>{
        c.labyrinthRun={floor:1,hope:12,lp:3,team:[],relics:[],node:0,started:crownToday(),map:labyrinthGenMap(),pos:null};
        persist(); this.scene.restart({mode:'labyrinth'});
      },false,'crown-mode-labyrinth');
      return;
    }
    labyrinthEnsureMap(run);
    const cost={N:1,R:2,SR:4,SSR:7,UR:11};
    const choices=labyrinthChoices(run);
    const curFloor=(run.floor||1)-1;
    const kindMeta={battle:['Battle','crown-intent-attack','Win: +2 Hope, gold and XP'],
      elite:['Elite','crown-intent-ult','Harder fight, better rewards'],
      event:['Event','crown-intent-buff','Thorn shrine: +4 Hope'],
      shop:['Shop','emoji-gold-coins','Buy a relic for 3 Hope'],
      rest:['Rest','crown-intent-heal','Restore 1 LP'],
      boss:['Boss','crown-mode-labyrinth','Floor 5 boss — clear the run for +40 gems']};
    const enterNode=(idx)=>{
      const node=run.map[curFloor][idx], kind=node.kind;
      const advance=()=>{ run.pos=[curFloor,idx]; run.floor=curFloor+2; run.node=idx; };
      if(kind==='rest'){ run.lp=Math.min(3,run.lp+1); advance(); persist();
        uiToast(this,'Rest node: LP restored to '+run.lp); this.scene.restart({mode:'labyrinth'}); return; }
      if(kind==='shop'){ if(run.hope>=3){ run.hope-=3; run.relics.push('Thorn Relic +ATK / -DEF'); }
        advance(); persist(); uiToast(this,run.hope>=0?'Shop node: relic bought with 3 Hope':'Shop node'); this.scene.restart({mode:'labyrinth'}); return; }
      if(kind==='event'){ run.hope+=4; advance(); persist();
        uiToast(this,'Event node: +4 Hope from a thorn shrine'); this.scene.restart({mode:'labyrinth'}); return; }
      if(!run.team.length){ uiToast(this,'Draft at least one hero first'); return; }
      const enemies=kind==='boss'?['thornking','scout','scout']:kind==='elite'?['warden','cursed','ember']:['scout','ember','cursed'];
      this.scene.start('Battle',{crownStage:{id:'LAB-'+run.floor+'-'+idx,enemies,boss:kind==='boss',miniboss:kind==='elite',gold_reward:120*run.floor,gems_reward:kind==='boss'?15:3,xp_reward:60*run.floor,drop_tier:'mid'},
        partyOverride:run.team.slice(0,4),labyrinthRunNode:{floor:run.floor,kind,idx}});
    };
    /* Peta bercabang visual: 5 lantai, jalur digambar, node pilihan
       berdenyut dan bisa diklik langsung di peta. */
    const mapY=this._y, mapH=198;
    uiPanel(this,16,mapY,W-32,mapH,0x12151c,0.94);
    const fx=f=>92+f*((W-184)/4), ly=lane=>mapY+52+lane*56;
    const g=this.add.graphics().setName('labyrinth-map-lines');
    for(let f=0;f<4;f++) run.map[f].forEach((n,i)=>{
      for(const li of n.links){
        const m=run.map[f+1][li];
        const active=(run.pos&&run.pos[0]===f&&run.pos[1]===i&&choices.includes(li))
          ||(!run.pos&&f===0);
        g.lineStyle(active?3:2,active?0x9fe8a8:0xc9a24d,active?0.95:0.34);
        g.lineBetween(fx(f),ly(n.lane),fx(f+1),ly(m.lane));
      }
    });
    for(let f=0;f<5;f++){
      uiText(this,fx(f),mapY+14,'Floor '+(f+1),11,COLORS.textDim,{origin:0.5,fontStyle:'bold'});
      run.map[f].forEach((n,i)=>{
        const x=fx(f),y=ly(n.lane),meta=kindMeta[n.kind];
        const cleared=run.pos&&(f<run.pos[0]||(f===run.pos[0]&&i===run.pos[1]));
        const isPos=run.pos&&f===run.pos[0]&&i===run.pos[1];
        const reachable=f===curFloor&&choices.includes(i);
        if(this.textures.exists(meta[1])){
          const im=this.add.image(x,y,meta[1]).setDisplaySize(reachable?46:38,reachable?46:38)
            .setAlpha(cleared&&!isPos?0.4:reachable?1:0.62)
            .setName('labyrinth-node-'+f+'-'+i);
          if(isPos) im.setTint(0x9fe8a8);
          if(reachable){
            im.setInteractive({useHandCursor:true});
            im.on('pointerdown',()=>enterNode(i));
            this.tweens.add({targets:im,scaleX:im.scaleX*1.14,scaleY:im.scaleY*1.14,
              duration:520,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
          }
        }
        uiText(this,x,y+26,meta[0],10.5,reachable?COLORS.goldLight:COLORS.textDim,
          {origin:0.5,fontStyle:reachable?'bold':'normal'});
      });
    }
    this._y+=mapH+10;
    this.row('Run in progress — Floor '+run.floor+'/5','Hope '+run.hope+' · LP '+run.lp+' · team: '+(run.team.map(id=>(heroDef(id)||{}).name).join(', ')||'none drafted yet')+' · relics: '+(run.relics.join(', ')||'none')+' · tap a glowing node on the map or pick below',
      run.team.length?'Pick Path':'Draft First',()=>{
        if(!run.team.length){ uiToast(this,'Draft at least one hero first'); return; }
        if(choices.length) enterNode(choices[0]);
      });
    for(const idx of choices){
      const node=run.map[curFloor][idx],meta=kindMeta[node.kind];
      this.row('Path: '+meta[0]+' (Floor '+run.floor+')',meta[2],'Enter',()=>enterNode(idx),false,
        this.textures.exists(meta[1])?meta[1]:null);
    }
    const pool=HC.heroes.filter(h=>HC.save.owned[h.id]&&!run.team.includes(h.id))
      .sort((a,b)=>(cost[a.rarity]-cost[b.rarity])||a.id.localeCompare(b.id)).slice(0,12);
    for(const h of pool){
      const price=cost[h.rarity]||4, afford=run.hope>=price&&run.team.length<4;
      this.row('Draft '+h.name+' ('+h.rarity+' '+h.class+')','Hope cost '+price+(run.team.length>=4?' · team full (4)':afford?'':' · not enough Hope'),
        afford?'Draft':'Locked',()=>{
          if(!afford) return; run.hope-=price; run.team.push(h.id); persist();
          uiToast(this,h.name+' drafted for '+price+' Hope');
          this.scene.restart({mode:'labyrinth'});
        },!afford,this.textures.exists(portraitKey(h.id))?portraitKey(h.id):null);
    }
    this.row('Abandon run','Rewards already won stay yours. The draft and relics end with the run.','Abandon',()=>{
      c.labyrinthBest=Math.max(c.labyrinthBest,run.floor); c.labyrinthRun=null; persist();
      this.scene.restart({mode:'labyrinth'});
    });
  }
  mode_guildwar(W,H){
    const c=crownEnsure(), g=c.guildWar, season=crownSeason();
    if(g.season!==season) c.guildWar={season,honor:0,honorDate:'',honorToday:0,prelimDone:false,finalWins:0,boxClaimed:{}};
    const today=crownToday();
    if(g.honorDate!==today){ g.honorDate=today; g.honorToday=0; }
    const tier=g.honor>=300?'A':g.honor>=150?'B':'C';
    const capLeft=Math.max(0,200-g.honorToday);
    this.note('Guild Honor War: prelim day gathers Honor from the guild boss, then finals match guilds of the same tier. Honest label: rival guilds are simulated lineups until the guild server is live — they are not claimed as real players. Daily Honor counted to the guild score is capped; extra wins pay personal rewards only. Top prize is cosmetic, never exclusive power.');
    this.row('Prelim — Guild Boss','Honor '+g.honor+' · tier '+tier+' · today counted '+g.honorToday+'/200'+(g.prelimDone?' · prelim complete':''),
      capLeft>0?'Fight Boss':'Cap Reached',()=>{
        if(capLeft<=0) return;
        this.scene.start('Battle',{crownStage:{id:'GW-PRELIM',enemies:['thornking','scout','scout'],boss:true,gold_reward:200,gems_reward:5,xp_reward:80,drop_tier:'mid'},guildWar:'prelim'});
      },capLeft<=0,'crown-mode-guildwar');
    this.row('Final — Tier '+tier+' guild (simulated)','Asynchronous lineup war · final wins '+g.finalWins+(g.prelimDone?'':' · finish prelim first (150 Honor)'),
      g.prelimDone?'Fight Final':'Locked',()=>{
        if(!g.prelimDone){ uiToast(this,'Reach 150 Honor in prelim first'); return; }
        const opp=arenaLineupFor(tier);
        this.scene.start('Battle',{arena:opp,guildWar:'final'});
      },!g.prelimDone);
    for(const [need,label] of [[100,'Contribution Box I — 300 gold'],[300,'Contribution Box II — guild background token'],[600,'Contribution Box III — honor outfit frame']]){
      const claimed=!!g.boxClaimed[need], ready=g.honor>=need;
      this.row(label,'Needs '+need+' Honor (now '+g.honor+')',claimed?'Claimed':ready?'Claim':'Locked',()=>{
        if(claimed||!ready) return; g.boxClaimed[need]=true;
        if(need===100) HC.save.gold+=300; else HC.save.gems+=20;
        persist(); uiToast(this,label+' claimed'); this.scene.restart({mode:'guildwar'});
      },claimed||!ready);
    }
  }
  mode_draftban(W,H){
    const c=crownEnsure(), d=c.draftBan;
    const st=this._draft||(this._draft={step:'preban',mine:[],opp:[],banned:[],protectedPick:null});
    this.note('Draft Ban Arena: secret pre-ban, alternating draft 1-2-2-2-2-1, your third pick is protected, then one post-ban removes an enemy hero — 4v4 battle. 30 seconds per decision: when the timer runs out the strongest legal hero is auto-picked for you. Crown Fury rises every long round (damage up, healing down) so nobody stalls. Honest label: the rival lineup is simulated until live arena opens.');
    this.row('Draft state — '+st.step,'Your team: '+(st.mine.map(id=>(heroDef(id)||{}).name).join(', ')||'—')+' · Rival: '+(st.opp.map(id=>(heroDef(id)||{}).name).join(', ')||'—')+' · Banned: '+(st.banned.map(id=>(heroDef(id)||{}).name).join(', ')||'—')+' · Record W '+d.wins+' / L '+d.losses,
      st.step==='battle'?'Start Battle':'Reset Draft',()=>{
        if(st.step!=='battle'){ this._draft=null; this.scene.restart({mode:'draftban'}); return; }
        const opp={name:'Simulated Rival',rating:1000,cp:partyCP(),level:8,lineup:st.opp.slice(0,4)};
        this.scene.start('Battle',{arena:opp,partyOverride:st.mine.slice(0,4),draftBan:true});
      },false,'crown-mode-draftban');
    if(st.step==='battle') return;
    const owned=HC.heroes.filter(h=>HC.save.owned[h.id]&&!st.mine.includes(h.id)&&!st.banned.includes(h.id))
      .sort((a,b)=>a.id.localeCompare(b.id)).slice(0,10);
    const rivalPool=HC.heroes.filter(h=>(h.rarity==='UR'||h.rarity==='SSR')&&!st.opp.includes(h.id)&&!st.banned.includes(h.id)&&!st.mine.includes(h.id));
    const act=(h)=>{
      if(st.step==='preban'){ st.banned.push(h.id); st.step='draft'; }
      else if(st.step==='postban'){ st.banned.push(h.id); st.opp=st.opp.filter(id=>id!==h.id);
        while(st.opp.length<4&&rivalPool.length) st.opp.push(rivalPool.shift().id);
        st.step='battle'; }
      else { st.mine.push(h.id); if(st.mine.length===3) st.protectedPick=h.id;
        while(st.opp.length<Math.min(4,st.mine.length+1)&&rivalPool.length) st.opp.push(rivalPool.shift().id);
        if(st.mine.length>=4){ while(st.opp.length<5&&rivalPool.length) st.opp.push(rivalPool.shift().id); st.step='postban'; } }
      persist(); this.scene.restart({mode:'draftban'});
    };
    /* Timer keputusan 30 detik + auto-pick terkuat yang legal. */
    const rank={UR:5,SSR:4,SR:3,R:2,N:1};
    const strongest=list=>list.slice().sort((a,b)=>((rank[b.rarity]||0)-(rank[a.rarity]||0))||a.id.localeCompare(b.id))[0];
    const autoPick=()=>{
      let h=null;
      if(st.step==='postban') h=strongest(st.opp.map(id=>heroDef(id)).filter(Boolean));
      else h=strongest(owned);
      if(!h) return;
      uiToast(this,'Time up — auto-'+(st.step==='draft'?'picked ':'banned ')+h.name);
      act(h);
    };
    const secs=(typeof window!=='undefined'&&window.__hcDraftSeconds)||30;
    let left=secs;
    const timerY=this._y; this._y+=34;
    const timerTxt=uiText(this,W/2,timerY+4,'Decision timer: '+left+'s — auto-pick when it runs out',13.5,COLORS.goldLight,
      {origin:0.5,fontStyle:'bold'}).setName('draft-timer');
    const barG=this.add.graphics().setName('draft-timer-bar');
    const drawBar=()=>{ barG.clear();
      barG.fillStyle(0x2a2f3a,0.9); barG.fillRoundedRect(W/2-150,timerY+24,300,7,3);
      barG.fillStyle(left<=5?0xe86a5a:0xd9b36c,0.95);
      barG.fillRoundedRect(W/2-150,timerY+24,Math.max(0,300*left/secs),7,3); };
    drawBar();
    this.time.addEvent({delay:1000,repeat:secs-1,callback:()=>{
      left--; if(left<0) return;
      timerTxt.setText('Decision timer: '+left+'s — auto-pick when it runs out');
      drawBar();
      if(left<=0) autoPick();
    }});
    const candidates=st.step==='postban'
      ? st.opp.map(id=>heroDef(id)).filter(Boolean)
      : owned;
    for(const h of candidates){
      const label=st.step==='preban'?'Pre-ban':st.step==='postban'?'Post-ban':'Pick';
      this.row(h.name+' ('+h.rarity+' '+h.class+')',
        st.step==='preban'?'Secretly ban this hero from the rival pool':st.step==='postban'?'Remove this rival hero before battle':'Draft into your team'+(st.mine.length===2?' — this third pick is PROTECTED':''),
        label,()=>act(h),false,this.textures.exists(portraitKey(h.id))?portraitKey(h.id):null);
    }
  }
  mode_lotto(W,H){
    const c=crownEnsure(), l=c.lotto, season=crownSeason();
    if(l.season!==season){ l.season=season; if(l.tickets==null)l.tickets=6; }
    const contents=lottoEnsureContents(c);
    const count=k=>contents.filter(p=>p===k).length;
    this.note('Palace Lottery Box — Crown Feast event: event stages and daily event quests drop tickets (never farm-only). Each box holds 30 prizes shuffled at random; the first 5 boxes hide one key prize (skin/background token) somewhere inside — it can drop on any open, not just the last. Remaining contents are shown honestly below. Reset a box whenever you like. Repeat battles are supported.');
    this.row('Box '+l.box+' — '+contents.length+' prizes left',
      'Tickets '+l.tickets+' · opened total '+l.opened+' · still inside: key x'+count('key')+', +10 gems x'+count('gems')+', Seal Dust x'+count('dust')+', gold x'+count('gold'),
      l.tickets>0?'Open 1 (1 ticket)':'No Tickets',()=>{
        if(l.tickets<=0) return; l.tickets--;
        const prize=lottoOpenOne(c);
        persist(); uiToast(this,'Lottery: '+prize); this.scene.restart({mode:'lotto'});
      },l.tickets<=0,'crown-mode-lotto');
    this.row('Open 10 at once','Uses 10 tickets, 10 random prizes drawn without replacement',l.tickets>=10?'Open 10':'Need 10',()=>{
      if(l.tickets<10) return;
      const got=[];
      for(let i=0;i<10;i++){ l.tickets--; got.push(lottoOpenOne(c)); }
      persist(); uiToast(this,'Lottery x10: '+got.join(' · ')); this.scene.restart({mode:'lotto'});
    },l.tickets<10);
    this.row('Reset box','Skip the rest of box '+l.box+' and start box '+(l.box+1)+' (key prize of this box is forfeited if unclaimed)','Reset',()=>{
      l.box++; l.contents=lottoBoxContents(l.box); persist();
      uiToast(this,'Box reset to '+l.box); this.scene.restart({mode:'lotto'});
    });
    this.row('Earn tickets — Feast Stage','Win the event stage: +3 tickets. Daily event quest also pays tickets.','Fight',()=>{
      this.scene.start('Battle',{crownStage:{id:'LOTTO-FEAST',enemies:['warden','ember','scout'],miniboss:true,gold_reward:150,gems_reward:3,xp_reward:70,drop_tier:'mid'},lottoTickets:3});
    });
  }
  mode_raid(W,H){
    const c=crownEnsure(), r=c.raid, season=crownSeason();
    if(r.season!==season){ r.season=season; r.pool=r.pool||{}; r.contrib=r.contrib||{}; r.claimed=r.claimed||{}; }
    for(const pid of ['thorn','hollow','wisp']) if(r.pool[pid]==null) r.pool[pid]=100000;
    const pillars=[['thorn','Pillar of Thorns','thornking'],['hollow','Pillar of the Hollow','hollowking'],['wisp','Pillar of Wisps','shadowwisp']];
    const alive=pillars.filter(([id])=>(r.pool[id]==null?100000:r.pool[id])>0);
    this.note('Shared Raid Bosses — Pillars of the Crown: each pillar has a shared HP pool drained by every clear. Honest label: until the server is live the pool drains from your clears plus a labelled guild simulation. A living pillar curses other battles; when it falls the curse lifts. Main rewards stay earnable later by quest — only the title/medal is exclusive, so late players lose no power.');
    for(const [id,name,enemy] of pillars){
      if(r.pool[id]==null) r.pool[id]=100000;
      const hp=r.pool[id], dead=hp<=0, claimed=!!r.claimed[id];
      this.row(name+(dead?' — FALLEN':''),'Shared pool HP '+Math.max(0,hp).toLocaleString()+'/100,000 · your contribution '+(r.contrib[id]||0)+(dead?' · curse lifted':' · curse active in other battles'),
        dead?(claimed?'Claimed':'Claim Title'):'Raid',()=>{
          if(dead){ if(claimed) return; r.claimed[id]=true; HC.save.gems+=30; persist();
            uiToast(this,name+' title claimed (+30 gems)'); this.scene.restart({mode:'raid'}); return; }
          this.scene.start('Battle',{crownStage:{id:'RAID-'+id,enemies:[enemy,'scout','scout'],boss:true,gold_reward:250,gems_reward:8,xp_reward:100,drop_tier:'boss'},raidPillar:id});
        },dead&&claimed,'crown-mode-raid');
    }
    this.row('Curse status',alive.length?alive.length+' pillar(s) standing: enemy ATK +10% in other battles until they fall':'All pillars fallen — no curse','Understood',()=>uiToast(this,'Curse status noted'));
  }

  mode_delegation(W,H){
    const c=crownEnsure(), d=delegationState();
    this.note('Delegate any cleared stage. Envoys farm in the background (1 run per minute) while you play anything else. Energy is pay-as-you-go: only the first run is charged up front, later runs are charged when you claim them. Loot is sweep-rate, no rare drops.');
    if(d){
      const st=stageDef(d.stageId), cost=st?stageEnergyCost(st):8;
      const prepaid=d.prepaid||1;
      const loot=delegationLoot(d.stageId,d.done);
      const due=Math.max(0,d.done-prepaid)*cost;
      this.row('Delegation: Stage '+d.stageId, d.done+'/'+d.runs+' runs done · loot so far '+loot.gold+' gold, '+loot.xp+' XP'+(d.finished?' · finished':' · still farming')+' · energy due on claim: '+due,
        d.done>0?'Claim Loot':'Farming', ()=>{
          if(d.done<=0) return;
          applyEnergyRegen();
          const affordable=prepaid+Math.floor(HC.save.energy/cost);
          const claimRuns=Math.min(d.done,affordable);
          if(claimRuns<=0){ uiToast(this,'Not enough energy for finished runs'); return; }
          const charge=Math.max(0,claimRuns-prepaid)*cost;
          HC.save.energy-=charge; HC.save.energyUpdatedAt=Date.now();
          const l=delegationLoot(d.stageId,claimRuns);
          HC.save.gold+=l.gold;
          HC.save.stats.goldEarned=(HC.save.stats.goldEarned||0)+l.gold;
          HC.save.stats.sweeps=(HC.save.stats.sweeps||0)+claimRuns;
          const party=HC.save.party.filter(id=>HC.save.owned[id]);
          const xpEach=party.length?Math.round(l.xp/party.length):0;
          party.forEach(id=>grantXp(id,xpEach));
          const left=d.runs-claimRuns;
          if(left<=0) c.delegation=null;
          else c.delegation={stageId:d.stageId,runs:left,startedAt:Date.now(),prepaid:0};
          persist(); uiToast(this,'Delegation loot claimed ('+claimRuns+' runs, '+charge+' energy)');
          this.scene.restart({mode:'delegation'});
        }, d.done<=0);
      this.row('Cancel delegation','Unfinished runs stop and are never charged. '+(d.done<=0?'The prepaid first run is refunded.':'Finished unclaimed runs are forfeited.'),
        'Cancel',()=>{
          if(d.done<=0){ applyEnergyRegen(); HC.save.energy=Math.min(150,HC.save.energy+cost*(d.prepaid||1)); }
          c.delegation=null; persist(); this.scene.restart({mode:'delegation'});
        });
      return;
    }
    const runsChoice=this._delRuns||5;
    [1,5,10].forEach(n=>{
      this.row('Runs per delegation: x'+n, n===runsChoice?'Selected — energy charged per finished run, not all up front':'Tap to select x'+n,
        n===runsChoice?'Selected':'Select',()=>{ this._delRuns=n; this.scene.restart({mode:'delegation'}); }, n===runsChoice);
    });
    const cleared=allStages().filter(st=>st&&st.id&&HC.save.cleared[st.id]&&!st.boss&&!st.miniboss&&!st.hard).slice().reverse();
    if(!cleared.length) this.note('Clear a stage first, then delegate it.');
    else this.note(cleared.length+' cleared stages available — scroll to pick any of them.');
    for(const st of cleared){
      const cost=stageEnergyCost(st), n=runsChoice;
      this.row('Stage '+st.id+' x'+n, 'Energy '+cost+'/run (first run now, rest on claim) · about '+n+' min · loot '+delegationLoot(st.id,n).gold+' gold',
        'Delegate',()=>{
          applyEnergyRegen();
          if(HC.save.energy<cost){ uiToast(this,'Not enough energy for the first run'); return; }
          HC.save.energy-=cost; HC.save.energyUpdatedAt=Date.now();
          c.delegation={stageId:st.id,runs:n,startedAt:Date.now(),prepaid:1};
          persist(); uiToast(this,'Envoys dispatched (1 run prepaid)');
          this.scene.restart({mode:'delegation'});
        }, HC.save.energy<cost);
    }
  }
  mode_pin(W,H){
    const c=crownEnsure(), pp=pinProgress(), cat=pinCatalog();
    this.note('Pin one goal. Hero pins track summon pity, skin/background pins track the exact catalog item and price. Featured rotation changes '+cat.next+'. Changing the pin is free and progress is never lost.');
    if(pp) this.row(pp.label, pp.cur+'/'+pp.target+' · '+(pp.note||'Goal reached'),
      'Unpin',()=>{ c.pin=null; persist(); this.scene.restart({mode:'pin'}); });
    const featSkin=cat.skin, featBg=cat.bg;
    this.row('Featured skin: '+featSkin.name_en+' ('+featSkin.gems+' gems)','This month rotation · catalog price '+featSkin.gems+' gems · you have '+(HC.save.gems||0),
      c.pin&&c.pin.kind==='skin'&&c.pin.id===featSkin.id?'Pinned':'Pin',()=>{
        c.pin={kind:'skin',id:featSkin.id}; persist(); this.scene.restart({mode:'pin'});
      }, !!(c.pin&&c.pin.kind==='skin'&&c.pin.id===featSkin.id));
    this.row('Featured background: '+featBg.name+' ('+featBg.price+' gems)','This month rotation · catalog price '+featBg.price+' gems · you have '+(HC.save.gems||0),
      c.pin&&c.pin.kind==='bg'&&c.pin.id===featBg.id?'Pinned':'Pin',()=>{
        c.pin={kind:'bg',id:featBg.id}; persist(); this.scene.restart({mode:'pin'});
      }, !!(c.pin&&c.pin.kind==='bg'&&c.pin.id===featBg.id));
    for(const sk of SKINS){
      const pinned=c.pin&&c.pin.kind==='skin'&&c.pin.id===sk.id;
      this.row('Pin skin: '+sk.name_en,'Catalog price '+sk.gems+' gems'+(sk.id===featSkin.id?' · featured this month':''),
        pinned?'Pinned':'Pin',()=>{ c.pin={kind:'skin',id:sk.id}; persist(); this.scene.restart({mode:'pin'}); }, pinned);
    }
    for(const bg of LOBBY_BGS.filter(x=>x.price>0)){
      const pinned=c.pin&&c.pin.kind==='bg'&&c.pin.id===bg.id;
      const owned=(HC.save.lobbyBgOwned||[]).includes(bg.id);
      this.row('Pin background: '+bg.name, owned?'Already owned':'Catalog price '+bg.price+' gems'+(bg.id===featBg.id?' · featured this month':''),
        owned?'Owned':pinned?'Pinned':'Pin',()=>{ c.pin={kind:'bg',id:bg.id}; persist(); this.scene.restart({mode:'pin'}); }, owned||pinned);
    }
    const pity=pityState();
    const heroes=HC.heroes.filter(h=>(h.rarity==='UR'||h.rarity==='SSR')&&!HC.save.owned[h.id]).slice(0,16);
    for(const h of heroes){
      const pinned=c.pin&&c.pin.kind==='hero'&&c.pin.id===h.id;
      const target=h.rarity==='UR'?250:100, cur=h.rarity==='UR'?(pity.ur||0):(pity.ssr||0);
      this.row('Pin: '+h.name+' ('+h.rarity+')',h.rarity+' pity '+cur+'/'+target+' · fragments '+heroFragmentCount(h.id)+'/60',
        pinned?'Pinned':'Pin',()=>{
          c.pin={kind:'hero',id:h.id}; persist(); this.scene.restart({mode:'pin'});
        }, pinned, this.textures.exists(battleFigureKey(h.id))?battleFigureKey(h.id):null);
    }
  }
  mode_aide(W,H){
    const c=crownEnsure();
    this.note('One aide slot for hard modes: a fixed-build hero you do not own yet. Use the aide here, or pick the same aide on top-tier Hunts and upper Labyrinth floors. The aide opens no codex or skin. One aide battle per day.');
    const usedToday=c.aide.used[crownToday()];
    const aides=HC.heroes.filter(h=>(h.rarity==='UR'||h.rarity==='SSR')&&!HC.save.owned[h.id]).slice(0,12);
    if(!aides.length) this.note('You own every UR and SSR hero. No aide needed.');
    for(const h of aides){
      this.row(h.name+' ('+h.rarity+' '+h.element+')','Fixed build Lv8 · joins your first 3 formation heroes · reward 10 gems',
        usedToday?'Used Today':'Raid',()=>{
          if(usedToday){ uiToast(this,'Aide already used today'); return; }
          const team=formationSlots().filter(id=>HC.save.owned[id]).slice(0,3).concat([h.id]);
          const locked={}; locked[h.id]=8;
          this.scene.start('Battle',{ aide:h.id, partyOverride:team, lockedBuild:locked,
            crownStage:{ id:'AIDE-'+h.id, enemies:['warden','cursed','ember','scout'],
              miniboss:true, crownTitle:'Raid Aide' } });
        }, !!usedToday, this.textures.exists(battleFigureKey(h.id))?battleFigureKey(h.id):null);
    }
  }
  mode_vault(W,H){
    const c=crownEnsure();
    if(!this.textures.exists('crown-vault-bg')){
      this.load.image('crown-vault-bg','assets/crown-vault/vault-bg.webp?v=798');
      this.load.image('crown-vault-chest','assets/crown-vault/chest.webp?v=798');
      this.load.once('complete',()=>this.scene.restart({mode:'vault'}));
      this.load.start();
      this.note('Opening the vault doors...');
      return;
    }
    const bg=this.add.image(W/2,H/2,'crown-vault-bg').setDepth(1);
    bg.setScale(Math.max(W/bg.width,H/bg.height)); bg.setAlpha(0.85);
    const prizes=vaultPrizes(), keys=vaultKeys();
    this.note('Palace Treasure Vault · Keys: '+keys+' (1 starter key each season + 1 per 5 wins this season: '+vaultSeasonWins()+' wins, never sold) · Leftover welfare tokens and summon mileage convert to gold when the season ends — nothing expires to zero.');
    const cols=5, cw=160, chh=86, x0=W/2-(cols*cw)/2+cw/2, y0=this._y+52;
    prizes.forEach((pz,i)=>{
      const x=x0+(i%cols)*cw, y=y0+Math.floor(i/cols)*chh;
      const opened=c.vault.opened[i];
      const _vp=uiPanel(this,x-cw/2+6,y-chh/2+4,cw-12,chh-8,0x12151c,0.72); if(_vp&&_vp.setDepth)_vp.setDepth(2);
      if(opened){
        uiText(this,x,y-8,(pz[0]==='gems'?pz[1]+' Gems':pz[0]==='sealDust'?pz[1]+' Seal Dust':pz[1]+' Gold'),
          15,COLORS.goldLight,{origin:0.5,fontStyle:'bold'});
        uiText(this,x,y+18,'Opened',11,COLORS.textDim,{origin:0.5});
      }else{
        const im=this.add.image(x,y-12,'crown-vault-chest').setDepth(3);
        im.setScale(Math.min(130/im.width,64/im.height));
        if(i===7){ im.setTint(0xffe9a8); uiText(this,x,y+30,'Grand Prize',12,COLORS.goldLight,{origin:0.5,fontStyle:'bold'}); }
        else uiText(this,x,y+30,'1 Key',11,COLORS.textDim,{origin:0.5});
        const zone=this.add.zone(x,y,cw-12,chh-12).setInteractive({useHandCursor:true});
        zone.setName('vault-slot-'+i);
        zone.on('pointerup',()=>{
          if(vaultKeys()<=0){ uiToast(this,'No keys — win battles to earn keys'); return; }
          c.vault.keysSpent=(c.vault.keysSpent||0)+1;
          c.vault.opened[i]=true;
          if(pz[0]==='gems') HC.save.gems+=pz[1];
          else if(pz[0]==='sealDust') c.sealDust+=pz[1];
          else HC.save.gold+=pz[1];
          persist(); uiToast(this,'Vault prize claimed');
          this.scene.restart({mode:'vault'});
        });
      }
    });
    this._y=y0+4*chh+30;
    this.row('Event token conversion','Season '+crownSeason()+' · welfare tokens: '+(c.welfare.tokens||0)+' (10 gold each) · summon mileage: '+((c.mileage&&c.mileage.points)||0)+' pts (5 gold each) · both convert automatically at season end.',
      null,null,false);
  }
  mode_calendar(W, H){
    const c = crownEnsure();
    for (let i = 0; i < 14; i++){
      const ms = Date.now() + i * 86400000, kind = doubleRewardFor(ms);
      const d = new Date(ms);
      this.row((i === 0 ? 'Today · ' : '') + d.toLocaleDateString('en-GB',{timeZone:'Asia/Jakarta',weekday:'short',day:'2-digit',month:'short'}),
        doubleRewardLabel(kind) + ' · 00:00–23:59 WIB · Energy cap stays 150', null, null, false,
        kind === 'gold' ? 'emoji-gold-coins' : kind === 'exp' ? 'emoji-ether' : 'emoji-chest');
    }
    const claimed = c.freeSummonDate === crownToday();
    this.row('Seasonal Free Summon', '1 free summon daily on the seasonal banner. Pity still counts.',
      claimed ? 'Claimed' : 'Free Summon', () => {
        c.freeSummonDate = crownToday(); persist();
        this.scene.start('Summon', { banner:'seasonal', freeSummon:true });
      }, claimed);
  }
  mode_event(W, H){
    const c = crownEnsure(), hid = crownEventHero(), h = heroDef(hid);
    const owned = !!HC.save.owned[hid];
    this.note((h ? h.name : hid) + ' (' + (h ? h.rarity : '') + ') · 7-day release event · ' +
      (owned ? 'You own this hero.' : 'A trial copy fights beside you in missions.'));
    const missions = [
      ['win3','Win 3 battles with ' + h.name + ' (or trial)', 3, HC.save.stats.wins || 0],
      ['stage5','Clear 5 stages this event', 5, HC.save.clearedCount || 0],
      ['bond','Raise any bond', 1, Object.keys(HC.save.bond || {}).length],
    ];
    for (const [id, label, target, prog] of missions){
      const done = !!c.event.missions[id];
      this.row(label, 'Progress ' + Math.min(prog, target) + '/' + target + ' · Reward 30 gems + 2 Seal Dust',
        done ? 'Claimed' : 'Claim', () => {
          if (prog < target){ uiToast(this, 'Not finished yet'); return; }
          c.event.missions[id] = true; HC.save.gems += 30; c.sealDust += 2; persist();
          this.scene.restart({ mode:'event' });
        }, done);
    }
    this.row('Event Forge', 'Forge 1 equipment. Main stat you choose: ' + c.event.forgeStat.toUpperCase(),
      c.event.forgeDone ? 'Forged' : 'Forge', () => {
        if (c.event.forgeDone) return;
        const pool = HC.tuning.equipment.items.filter(g => g.rarity === 'SSR');
        const g = pool[Math.floor(Math.random() * pool.length)];
        HC.save.gearInv.push({ uid: HC.save.gearUidSeq++, id: g.id, lvl: 0, mainStat: c.event.forgeStat });
        c.event.forgeDone = true; persist(); uiToast(this, 'Forged: ' + g.name);
        this.scene.restart({ mode:'event' });
      }, c.event.forgeDone);
    ['atk','hp','def','spd'].forEach(st =>
      this.row('Forge stat: ' + st.toUpperCase(), c.event.forgeStat === st ? 'Selected' : 'Tap to select',
        c.event.forgeStat === st ? 'Selected' : 'Select',
        () => { c.event.forgeStat = st; persist(); this.scene.restart({ mode:'event' }); },
        c.event.forgeStat === st));
    this.row('First-Summon Discount', 'First summon on this banner costs 15 gems instead of 30. Rates & pity are on the banner.',
      c.event.discountUsed ? 'Used' : 'To Banner',
      () => this.scene.start('Summon', { banner:'event', discount:!c.event.discountUsed }),
      c.event.discountUsed);
  }
  mode_mirror(W, H){
    const c = crownEnsure();
    const heroes = HC.heroes.filter(h => (h.rarity === 'UR' || h.rarity === 'SSR') && HC.save.owned[h.id]);
    if (!heroes.length) this.note('Summon a UR or SSR hero and they will write to you here.');
    for (const h of heroes.slice(0, 24)){
      const th = c.mirror.threads[h.id] || {};
      this.row(h.name, th.replied ? 'Replied · bond grows quietly' : 'A letter waits in the mirror',
        'Open', () => this.scene.restart({ mode:'thread', hero:h.id }), false,
        this.textures.exists(battleFigureKey(h.id)) ? battleFigureKey(h.id) : null);
    }
  }
  mode_thread(W, H){
    const c = crownEnsure(), hid = this._data.hero, h = heroDef(hid);
    if (this.textures.exists(battleFigureKey(hid))){
      const im = this.add.image(120, 250, battleFigureKey(hid));
      im.setScale(Math.min(170/im.width, 300/im.height));
    }
    const fam = familyOf(hid);
    const lines = [
      h.name + ': "The mirror fogged when you cleared that stage. I watched."',
      '"House ' + fam + ' remembers its own. So do I."',
      '"When the Crown is whole again, walk with me at dawn."',
    ];
    lines.forEach((l, i) => uiText(this, 230, 130 + i * 52, l, 14, COLORS.text,
      { wordWrap:{ width: W - 280 } }));
    this._y = 320;
    const th = c.mirror.threads[hid] || (c.mirror.threads[hid] = {});
    [['I will.','A small gift: +20 bond points.'],['Tell me more.','Lore unlocked in the codex.'],['Rest now.','Energy +10.']]
      .forEach(([label, eff], i) => {
        this.row('Reply: ' + label, eff, th.replied ? 'Sent' : 'Send', () => {
          if (th.replied) return;
          th.replied = true;
          if (i === 0 && typeof addHeroBond === 'function') addHeroBond(hid, 20);
          if (i === 2) HC.save.energy = Math.min(energyCfg().max, (HC.save.energy||0) + 10);
          if (i === 1) grantItemV49('feather', 1);
          persist(); this.scene.restart({ mode:'thread', hero:hid });
        }, !!th.replied);
      });
  }
  mode_theater(W, H){
    const c = crownEnsure(), month = crownSeason();
    if (c.theater.month !== month){ c.theater = { month, done:{}, used:{}, claimed:{} }; persist(); }
    const elems = ['fire','water','wind','earth','light','shadow','void'];
    const seed = month.split('').reduce((a,ch)=>a+ch.charCodeAt(0),0);
    const allowed = [elems[seed % 7], elems[(seed + 3) % 7]];
    this.note('Season ' + month + ' · Allowed elements: ' + allowed.join(' + ') +
      ' · 4 trial heroes open the cast · each hero at most 2 acts');
    const trial = HC.heroes.filter(h => allowed.includes(h.element) && h.rarity === 'SSR').slice(0, 4);
    this.row('Trial Cast', trial.map(h=>h.name).join(', '), null, null, false);
    [8, 12, 16].forEach((need, di) => {
      const acts = 6 + di * 2, doneActs = Object.keys(c.theater.done).filter(k=>k.startsWith('d'+di)).length;
      const distinct = new Set(Object.values(c.theater.used).flat()).size + trial.length;
      this.row('Difficulty ' + (di+1) + ' · ' + acts + ' acts',
        'Needs ' + need + ' distinct heroes (you field ' + distinct + ' with trial cast) · Acts done ' + doneActs + '/' + acts,
        doneActs >= acts ? 'Cleared' : 'Play Act', () => {
          if (distinct < need){ uiToast(this, 'Need ' + need + ' distinct heroes'); return; }
          const act = doneActs;
          const team = trial.map(h=>h.id).concat(formationSlots().filter(id=>HC.save.owned[id] && !trial.some(t=>t.id===id))).slice(0,4);
          // Revisi: arena teater khusus + party override; party asli
          // pemain tidak ditimpa.
          const foes = [['scout','ember','thornarcher'],['warden','cursed','ember','scout'],
            ['thornking','cursed','warden']][di];
          const locked = {}; team.forEach(id => locked[id] = 8 + di * 2);
          this.scene.start('Battle', { theater:{ diff:di, act }, partyOverride: team,
            lockedBuild: locked,
            crownStage:{ id:'THEATER-' + di + '-' + act, enemies: foes,
              boss: di === 2, miniboss: di === 1, crownTitle:'Crown Theater' } });
        }, doneActs >= acts);
    });
    this.row('Season Reward', 'Clear difficulty 1 for 60 gems + Crown Theater frame',
      c.theater.claimed.d0 ? 'Claimed' : 'Claim', () => {
        if (Object.keys(c.theater.done).filter(k=>k.startsWith('d0')).length < 6){
          uiToast(this, 'Clear difficulty 1 first'); return; }
        c.theater.claimed.d0 = true; HC.save.gems += 60; persist();
        this.scene.restart({ mode:'theater' });
      }, !!c.theater.claimed.d0);
  }
  mode_classtalent(W, H){
    const cls = this._data.cls || 'Guardian';
    ['Guardian','Mage'].forEach(cl => {
      const p = classTalentPoints(cl);
      this.row(cl + ' Talents', 'Points ' + p.left + ' left / ' + p.total + ' earned from ' + cl + ' hero levels',
        cls === cl ? 'Viewing' : 'View', () => this.scene.restart({ mode:'classtalent', cls:cl }), cls === cl);
    });
    const p = classTalentPoints(cls), st = classTalentState(cls).nodes;
    CLASS_TALENTS[cls].forEach((br, bi) => {
      this.note('— ' + br.branch + ' —');
      br.nodes.forEach((nd, ni) => {
        const key = bi + '-' + ni, owned = !!st[key];
        const locked = ni > 0 && !st[bi + '-' + (ni - 1)];
        const state = owned ? 'Purchased' : locked ? 'Locked' : p.left > 0 ? 'Available' : 'No points';
        this.row((ni === br.nodes.length - 1 ? '' : '') + nd[0],
          nd[1] + ' · ' + state, owned ? 'Owned' : locked ? 'Locked' : 'Learn (1 pt)', () => {
            if (owned || locked) return;
            if (classTalentPoints(cls).left <= 0){ uiToast(this, 'Level up ' + cls + ' heroes for points'); return; }
            st[key] = true; persist(); this.scene.restart({ mode:'classtalent', cls });
          }, owned || locked, ni === br.nodes.length - 1 ? 'crown-intent-seal' : 'talent-atk-1');
      });
    });
    this.row('Respec ' + cls, 'Refund all points for 200 gold',
      'Respec', () => {
        if (HC.save.gold < 200){ uiToast(this, 'Not enough gold'); return; }
        HC.save.gold -= 200; classTalentState(cls).nodes = {}; persist();
        this.scene.restart({ mode:'classtalent', cls });
      }, p.spent === 0);
  }
  mode_classboard(W, H){
    const c = crownEnsure(), cls = this._data.cls || 'Guardian';
    this.note('Seal Dust: ' + c.sealDust + ' · earned in weekly class stages and events · permanent account progress');
    ['Guardian','Mage','Attacker','Healer','Rogue','Support'].forEach(cl =>
      this.row(cl + ' Board', Object.keys(c.classBoard[cl] || {}).length + '/8 seals lit',
        cls === cl ? 'Viewing' : 'View', () => this.scene.restart({ mode:'classboard', cls:cl }), cls === cl));
    CLASS_BOARD_NODES.forEach((nd, i) => {
      const owned = !!(c.classBoard[cls] && c.classBoard[cls][i]);
      const cost = 2 + i;
      this.row(nd[0], nd[1] + ' · Cost ' + cost + ' Seal Dust', owned ? 'Lit' : 'Light', () => {
        if (owned) return;
        if (c.sealDust < cost){ uiToast(this, 'Need ' + cost + ' Seal Dust'); return; }
        c.sealDust -= cost;
        (c.classBoard[cls] = c.classBoard[cls] || {})[i] = true; persist();
        this.scene.restart({ mode:'classboard', cls });
      }, owned, 'crown-' + ALBUM_SEALS[i % 12]);
    });
    this.row('Weekly Class Stage', 'Win with a ' + cls + ' in party for 3 Seal Dust (once per week)',
      'Fight', () => this.scene.start('Battle', { stageId:'1-10', classStage:cls }), false);
  }
  mode_resonance(W, H){
    const c = crownEnsure();
    const owned = HC.heroes.filter(h => HC.save.owned[h.id])
      .sort((a,b)=>(HC.save.owned[b.id].lvl||1)-(HC.save.owned[a.id].lvl||1));
    this.note('Core (5): ' + (c.resonance.core.map(id=>(heroDef(id)||{}).name).join(', ') || 'none') +
      ' · Resonance level: ' + (resonanceLevel() || '—') +
      ' · Slotted heroes copy the lowest core level; gear and bond stay their own.');
    for (const h of owned.slice(0, 20)){
      const inCore = c.resonance.core.includes(h.id), inSlot = c.resonance.slots.includes(h.id);
      this.row(h.name + ' Lv' + (HC.save.owned[h.id].lvl||1) + (inSlot ? ' → Lv' + effectiveLevel(h.id) : ''),
        inCore ? 'Core hero' : inSlot ? 'Resonating' : h.rarity + ' ' + h.class,
        inCore ? 'Remove Core' : inSlot ? 'Remove Slot' : c.resonance.core.length < 5 ? 'Add Core' : 'Add Slot',
        () => {
          if (inCore) c.resonance.core = c.resonance.core.filter(x=>x!==h.id);
          else if (inSlot) c.resonance.slots = c.resonance.slots.filter(x=>x!==h.id);
          else if (c.resonance.core.length < 5) c.resonance.core.push(h.id);
          else c.resonance.slots.push(h.id);
          persist(); this.scene.restart({ mode:'resonance' });
        }, false, this.textures.exists(battleFigureKey(h.id)) ? battleFigureKey(h.id) : null);
    }
  }
  mode_formationcode(W, H){
    const code = formationCodeEncode();
    this.note('Your formation code (hero + position + gear set + spirit):');
    uiText(this, W/2, this._y, code, 12, COLORS.goldLight,
      { origin:0.5, align:'center', wordWrap:{ width: W - 60 } }).setName('formation-code');
    this._y += 70;
    this.row('Copy Code', 'Copy to clipboard', 'Copy', () => {
      hcCopyText(this, code, { okMsg: 'Formation code copied' });
    });
    this.row('Paste a Code', 'Preview before applying. Missing heroes are marked, never swapped silently.',
      'Paste', () => {
        const input = window.prompt ? window.prompt('Paste formation code') : '';
        const dec = formationCodeDecode(input);
        if (!dec.ok){ uiToast(this, 'Invalid code: ' + dec.err); return; }
        this.scene.restart({ mode:'formationcode', preview: dec.payload });
      });
    const pv = this._data.preview;
    if (pv){
      pv.slots.forEach((id, i) => {
        const h = heroDef(id), have = !!HC.save.owned[id];
        this.row('Slot ' + (i+1) + ': ' + (h ? h.name : id),
          have ? 'Owned' : 'NOT owned — summon to complete this team',
          have ? null : 'Summon', have ? null : () => this.scene.start('Summon', {}), false,
          h && this.textures.exists(battleFigureKey(id)) ? battleFigureKey(id) : null);
      });
      this.row('Apply as Preset', 'Owned heroes take their slots; missing slots stay empty',
        'Apply', () => {
          HC.save.party = pv.slots.filter(id => HC.save.owned[id]);
          crownEnsure().presets.push(pv); persist(); uiToast(this, 'Preset saved');
          this.scene.restart({ mode:'formationcode' });
        });
    }
  }
  mode_oaths(W, H){
    const c = crownEnsure();
    const cleared = allStages().filter(s => HC.save.cleared[s.id] && !s.hard).slice(0, 12);
    this.note('Story Blessing: ' + (c.storyBlessing.on ? 'ON' : 'OFF') + ' · +' + storyBlessingPct() +
      '% resistance after story defeats. Rewards and story are never reduced. Arena/tower unaffected.');
    this.row('Story Blessing', 'Toggle the blessing', c.storyBlessing.on ? 'Turn Off' : 'Turn On', () => {
      c.storyBlessing.on = !c.storyBlessing.on; persist(); this.scene.restart({ mode:'oaths' });
    });
    if (!cleared.length) this.note('Clear a story stage, then repeat it under oaths for chapter bounty.');
    for (const st of cleared){
      const sel = c.oaths.sel[st.id] || [];
      const pts = sel.reduce((a,id)=>a+((OATHS.find(o=>o.id===id)||{}).pts||0),0);
      this.row('Stage ' + st.id, 'Oaths: ' + (sel.join(', ') || 'none') + ' · ' + pts + ' pts · Best ' + (c.oaths.best[st.id]||0),
        'Fight', () => this.scene.start('Battle', { stageId: st.id, oaths: sel.slice() }));
      for (const o of OATHS)
        this.row('  ' + o.name + ' (' + o.pts + ' pts)', o.desc,
          sel.includes(o.id) ? 'Sworn' : 'Swear', () => {
            const cur = c.oaths.sel[st.id] || (c.oaths.sel[st.id] = []);
            const ix = cur.indexOf(o.id);
            if (ix >= 0) cur.splice(ix,1); else cur.push(o.id);
            persist(); this.scene.restart({ mode:'oaths' });
          }, false);
    }
    this.row('Chapter Bounty', 'Reach 6 oath points in a chapter: cosmetic frame + materials (no exclusive power)',
      c.oaths.bounty.ch1 ? 'Claimed' : 'Claim', () => {
        const total = Object.values(c.oaths.best).reduce((a,b)=>a+b,0);
        if (total < 6){ uiToast(this, 'Oath points: ' + total + '/6'); return; }
        c.oaths.bounty.ch1 = true; grantItemV49('gear-stone', 5); HC.save.gems += 30; persist();
        this.scene.restart({ mode:'oaths' });
      }, !!c.oaths.bounty.ch1);
  }
  mode_welfare(W, H){
    const c = crownEnsure();
    const pool = HC.heroes.filter(h => h.rarity === 'SSR' && h.class === 'Support');
    const hero = pool[Math.floor(Date.now()/(30*86400000)) % pool.length];
    this.note('Welfare SSR: ' + hero.name + ' — a rare niche support. Full potential and bond without summoning. ' +
      'After the event she enters the permanent archive at a higher token price.');
    const milestones = [[10,'Win 10 battles'],[25,'Win 25 battles'],[50,'Win 50 battles']];
    for (const [need,label] of milestones){
      const done = !!c.welfare.milestones[need];
      this.row(label, 'Reward 40 event tokens', done ? 'Claimed' : 'Claim', () => {
        if ((HC.save.stats.wins||0) < need){ uiToast(this, 'Wins: ' + (HC.save.stats.wins||0) + '/' + need); return; }
        c.welfare.milestones[need] = true; c.welfare.tokens += 40; persist();
        this.scene.restart({ mode:'welfare' });
      }, done);
    }
    const owned = !!HC.save.owned[hero.id];
    this.row(hero.name + ' (SSR)', 'Price 100 tokens · You have ' + c.welfare.tokens,
      owned ? 'Owned' : 'Exchange', () => {
        if (c.welfare.tokens < 100){ uiToast(this, 'Need 100 tokens'); return; }
        c.welfare.tokens -= 100;
        HC.save.owned[hero.id] = { lvl:1, xp:0, star:1, battles:0 };
        persist(); this.scene.restart({ mode:'welfare' });
      }, owned, this.textures.exists(battleFigureKey(hero.id)) ? battleFigureKey(hero.id) : null);
    this.row(hero.name + ' Fragments x20', 'Price 30 tokens · toward full potential',
      'Exchange', () => {
        if (c.welfare.tokens < 30){ uiToast(this, 'Need 30 tokens'); return; }
        c.welfare.tokens -= 30; grantHeroFragments(hero.id, 20); persist();
        this.scene.restart({ mode:'welfare' });
      });
    this.row('Archive', 'Past welfare heroes stay exchangeable here at 150 tokens. Nothing is lost forever.',
      null, null, false);
  }
  mode_downloads(W, H){
    const c = crownEnsure();
    this.note('Core game stays light. Packages download on demand into their own cache; deleting a package never touches your save. Textures already loaded this session stay in memory until reload.');
    for (const p of DOWNLOAD_PACKAGES){
      const st = pkgState(c, p.id);
      const prog = st.total ? (' · ' + st.got + '/' + st.total + ' files' +
        (st.bytes ? ' · ' + (st.bytes/1048576).toFixed(2) + ' MB cached' : '')) : '';
      this.row(p.name + ' · ~' + p.mb + ' MB', p.desc + ' · Status: ' + st.st + prog +
        (st.st === 'ready' ? ' · checksum ' + st.checksum : '') +
        (st.st === 'error' ? ' · ' + (st.err||'') : ''),
        st.st === 'ready' ? 'Delete' : st.st === 'downloading' ? 'Pause'
          : st.st === 'paused' ? 'Resume' : 'Download', () => {
          if (st.st === 'ready'){ pkgDelete(this, p); return; }
          if (st.st === 'downloading'){
            if (_pkgAbort[p.id]) _pkgAbort[p.id].abort();
            st.st = 'paused'; persist(); this.scene.restart({ mode:'downloads' }); return; }
          uiToast(this, 'Downloading ' + p.name + '…');
          pkgDownload(this, p);
          this.scene.restart({ mode:'downloads' });
        });
    }
    this.note('Missing packages show a blended placeholder with the package name — never a broken box.');
  }
  mode_rental(W, H){
    const c = crownEnsure(), act = rentalActive();
    this.note('Vouchers: ' + c.rental.vouchers + '/3 · from weekly quests and events · 24 hours per rental · ' +
      'once per skin per season · the rented art shows in lobby, battle and cards · expiry returns your own skin, no forced purchase.');
    if (act) this.row('Now renting: ' + act.name, 'Until ' + wibFmt(act.until) + ' · shown in lobby, battle and cards',
      'End Early', () => { c.rental.active = null; persist(); this.scene.restart({ mode:'rental' }); },
      false, 'skin-exclusive-' + act.heroId);
    // katalog = art Exclusive Ceremony sungguhan (generate tool),
    // hero owned + punya art, party duluan.
    const party = HC.save.party || [];
    const ids = EXCLUSIVE_ART.filter(id => HC.save.owned[id])
      .sort((a,b) => (party.includes(b)?1:0) - (party.includes(a)?1:0));
    const list = (ids.length ? ids : EXCLUSIVE_ART.slice(0,6)).slice(0, 12);
    for (const hid of list){
      const h = heroDef(hid); if (!h) continue;
      const skinId = 'exclusive-' + hid;
      const used = !!(c.rental.usedSeason[crownSeason() + ':' + skinId]);
      const own = ownsSkin(hid, skinId);
      if (!this.textures.exists('skin-exclusive-' + hid)){
        this.load.image('skin-exclusive-' + hid, 'assets/skins-v72/' + hid + '.webp?v=797');
        this.load.once('complete', () => { if (this.scene.isActive() && this._mode==='rental')
          this.scene.restart({ mode:'rental' }); });
        this.load.start();
      }
      this.row(h.name + ' — Exclusive Ceremony',
        own ? 'You already own this skin' : used ? 'Already rented this season' : 'Try the real art for 24 hours',
        own ? 'Owned' : used ? 'Used' : 'Rent (1 voucher)', () => {
          if (c.rental.vouchers <= 0){ uiToast(this, 'No rental vouchers'); return; }
          c.rental.vouchers--; c.rental.usedSeason[crownSeason() + ':' + skinId] = true;
          c.rental.active = { heroId: hid, skinId, name: h.name + ' — Exclusive Ceremony',
            until: Date.now() + 86400000 };
          persist(); this.scene.restart({ mode:'rental' });
        }, used || own || !!act, 'skin-exclusive-' + hid);
    }
  }
  mode_keepsake(W, H){
    const c = crownEnsure();
    this.note('Up to 3 keepsakes rest beside your lobby hero. Tap one in the lobby to read its lore.');
    for (const k of KEEPSAKES){
      const owned = c.keepsakes.owned.includes(k.id);
      const slot = c.keepsakes.slots.indexOf(k.id);
      this.row(k.name, owned ? k.lore : 'From events, bond, or 40 gems',
        !owned ? 'Buy 40' : slot >= 0 ? 'Remove (slot ' + (slot+1) + ')' : 'Display', () => {
          if (!owned){
            if (HC.save.gems < 40){ uiToast(this, 'Not enough gems'); return; }
            HC.save.gems -= 40; c.keepsakes.owned.push(k.id);
          } else if (slot >= 0) c.keepsakes.slots[slot] = null;
          else {
            const free = c.keepsakes.slots.indexOf(null);
            if (free < 0){ uiToast(this, 'All 3 slots full'); return; }
            c.keepsakes.slots[free] = k.id;
          }
          persist(); this.scene.restart({ mode:'keepsake' });
        }, false, 'crown-' + k.id);
    }
  }
  mode_attendance(W, H){
    const c = crownEnsure();
    const total = Object.keys(c.attendance.days).length;
    this.note('Cumulative attendance: ' + total + ' total days. Missing a day never resets progress.');
    [7,14,21,30].forEach(m => {
      const done = !!c.attendance.claimed[m];
      this.row('Milestone ' + m + ' days', 'Reward ' + (m*5) + ' gems + rental voucher',
        done ? 'Claimed' : 'Claim', () => {
          if (total < m){ uiToast(this, total + '/' + m + ' days'); return; }
          c.attendance.claimed[m] = true; HC.save.gems += m*5;
          c.rental.vouchers = Math.min(3, c.rental.vouchers + 1); persist();
          this.scene.restart({ mode:'attendance' });
        }, done);
    });
    this.row('Redeem a Missed Day', 'Free, up to 3 per season (redeemed: ' + c.attendance.redeemed + '/3)',
      'Redeem', () => {
        if (c.attendance.redeemed >= 3){ uiToast(this, 'Season limit reached'); return; }
        c.attendance.redeemed++;
        c.attendance.days['redeemed-' + Date.now()] = true; persist();
        this.scene.restart({ mode:'attendance' });
      }, c.attendance.redeemed >= 3);
  }
  mode_comeback(W, H){
    const c = crownEnsure();
    if (!comebackActive()){
      this.note('Away 14+ days? The Crown waits: welcome energy and gems, 7-day material buff ' +
        '(never stacks — the largest applies), and light daily missions for a summon ticket. Max 2x per year.');
      return;
    }
    this.note('Welcome back. Buff and missions end ' + wibFmt(c.comeback.activeUntil) + '.');
    for (let d = 1; d <= 7; d++){
      const done = !!c.comeback.claimed[d];
      this.row('Day ' + d + ' mission', 'Win 1 battle · Reward ' + (d === 7 ? '1 Premium Voucher' : '20 gems'),
        done ? 'Claimed' : 'Claim', () => {
          if ((HC.save.stats.wins||0) < d){ uiToast(this, 'Win a battle first'); return; }
          c.comeback.claimed[d] = true;
          if (d === 7) grantItemV49('voucher-premium', 1); else HC.save.gems += 20;
          persist(); this.scene.restart({ mode:'comeback' });
        }, done);
    }
  }
  mode_album(W, H){
    const c = crownEnsure();
    const have = Object.keys(c.album.stickers).length;
    this.note('Thorn Court wax-seal album: ' + have + '/12. Full album grants a profile medal + small background. ' +
      'Duplicates become materials. Old albums stay in the codex.');
    ALBUM_SEALS.forEach((id, i) => {
      const got = !!c.album.stickers[id];
      this.row('Seal ' + (i+1), got ? 'Collected' : 'From event missions',
        got ? 'In Album' : 'Earn', () => {
          if (got){ grantItemV49('gear-stone', 1); uiToast(this, 'Duplicate became material'); return; }
          if ((HC.save.stats.wins||0) < (i+1) * 2){ uiToast(this, 'Win ' + ((i+1)*2) + ' battles total'); return; }
          c.album.stickers[id] = true; persist(); this.scene.restart({ mode:'album' });
        }, false, 'crown-' + id);
    });
    this.row('Album Medal', 'Complete all 12 seals', c.album.medal ? 'Earned' : 'Claim', () => {
      if (have < 12){ uiToast(this, have + '/12 seals'); return; }
      c.album.medal = true; HC.save.gems += 50; persist(); this.scene.restart({ mode:'album' });
    }, !!c.album.medal, 'crown-seal-crown');
  }
  mode_trial(W, H){
    const hid = this._data.hero || crownEventHero(), h = heroDef(hid), c = crownEnsure();
    this.note('Trial Stage: ' + h.name + ' at locked level/build (shown honestly), fixed support team, ' +
      'enemies chosen so the ultimate shines. No energy. Repeat freely; reward once.');
    this.row(h.name + ' Trial', 'Locked build Lv10 · support team fixed · reward 20 gems once',
      'Start Trial', () => {
        const support = HC.heroes.filter(x => x.rarity === 'SSR' && x.id !== hid).slice(0, 3).map(x=>x.id);
        const team = [hid].concat(support);
        const locked = {}; team.forEach(id => locked[id] = 10);
        // Revisi: arena teater khusus, build dikunci Lv10 persis,
        // party asli tidak ditimpa walau hero trial belum dimiliki.
        this.scene.start('Battle', { trial: hid, partyOverride: team, lockedBuild: locked,
          crownStage:{ id:'TRIAL-' + hid, enemies:['warden','ember','scout'],
            miniboss:true, crownTitle:'Hero Trial' } });
      }, false, this.textures.exists(battleFigureKey(hid)) ? battleFigureKey(hid) : null);
    this.row('After the Trial', 'Jump straight to this hero banner',
      'To Banner', () => this.scene.start('Summon', { banner:'event' }));
  }
}

/* ===== Scan 12:51 (Zulfan setujui 17 Des 2026 12:56 WIB) =====
   1 Formasi dua baris (targeting di Battle/Formation), 2 elemen Hollow,
   3 rerun BokGak Istana, 4 Distrik Istana, 5 mutator mingguan.
   State di save.crown (migrasi aman). Inggris default. */
const HOLLOW_HEROES = ['nyx', 'seraphine', 'morvain'];
function hollowElementOf(heroId, fallback){
  return HOLLOW_HEROES.includes(heroId) ? 'hollow' : fallback;
}
/* Gerbang 77: satu formatter angka untuk permukaan baru (K/M sama,
   pemisah ribuan sama) + ikon mata uang yang sama (icon-gold/gems/energy). */
function fmtNum(n){
  n = Math.floor(n || 0);
  if (Math.abs(n) >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (Math.abs(n) >= 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return fmt(n);
}
/* Gerbang 79: countdown jujur — hari untuk deadline berhari-hari
   (tanggal+jam WIB), jam untuk hitungan jam, menit di bawah 1 jam. */
function countdownHonest(endMs){
  const left = endMs - Date.now();
  if (left <= 0) return 'ended ' + wibFmt(endMs);
  const h = left / 3600000;
  if (h >= 48) return Math.ceil(h / 24) + ' days left · ends ' + wibFmt(endMs);
  if (h >= 1) return Math.floor(h) + 'h ' + Math.floor((h % 1) * 60) + 'm left · ends ' + wibFmt(endMs);
  return Math.max(1, Math.ceil(left / 60000)) + 'm left · ends ' + wibFmt(endMs);
}
function crown1251Ensure(){
  const c = crownEnsure();
  if (!c.district || typeof c.district !== 'object') c.district = { lvl: {}, lastClaim: {} };
  if (!c.district.lvl) c.district.lvl = {};
  if (!c.district.lastClaim) c.district.lastClaim = {};
  if (!c.rerun || typeof c.rerun !== 'object') c.rerun = { tokens: 0, cleared: {}, exchanged: {} };
  if (!c.rerun.cleared) c.rerun.cleared = {};
  if (!c.rerun.exchanged) c.rerun.exchanged = {};
  if (typeof c.rerun.tokens !== 'number') c.rerun.tokens = 0;
  if (!c.mutator || typeof c.mutator !== 'object') c.mutator = { week: '', score: 0, best: {} };
  if (!c.mutator.best) c.mutator.best = {};
  return c;
}

/* ---- 4. Distrik Istana: 6 bangunan produksi permanen ---- */
const DISTRICT_BUILDINGS = [
  { id:'kitchen', name:'Royal Kitchen', mat:'thornwood', out:'gold', rate:2, label:'gold' },
  { id:'library', name:'Library Tower', mat:'dawn-ore', out:'item:spirit-essence', rate:0.1, label:'Spirit Essence' },
  { id:'forge', name:'Palace Forge', mat:'ember-coal', out:'item:gear-stone', rate:0.1, label:'Gear Stone' },
  { id:'garden', name:'Moon Garden', mat:'thornwood', out:'energy', rate:0.15, label:'energy (cap 150)' },
  { id:'treasury', name:'Royal Treasury', mat:'dawn-ore', out:'gold', rate:3, label:'gold' },
  { id:'observatory', name:'Observatory', mat:'void-shard', out:'sealDust', rate:0.08, label:'Seal Dust' },
];
const DISTRICT_MAX_LVL = 5, DISTRICT_CAP_H = 12;
function districtLvl(id){ return crown1251Ensure().district.lvl[id] || 0; }
function districtCost(b){
  const lvl = districtLvl(b.id);
  return { gold: 150 + lvl * 220, mat: b.mat, qty: 2 + lvl * 2 };
}
function districtPending(b){
  const c = crown1251Ensure(), lvl = districtLvl(b.id);
  if (!lvl) return 0;
  const last = c.district.lastClaim[b.id] || Date.now();
  const hours = Math.min(DISTRICT_CAP_H, Math.max(0, (Date.now() - last) / 3600000));
  let amt = Math.floor(b.rate * lvl * hours);
  if (b.out === 'energy') amt = Math.min(5, amt);
  return amt;
}
function districtClaim(scene, b){
  const c = crown1251Ensure(), amt = districtPending(b);
  if (amt <= 0){ uiToast(scene, b.name + ': nothing stored yet (production is small and capped at 12h)'); return false; }
  if (b.out === 'gold'){ HC.save.gold += amt; HC.save.stats.goldEarned = (HC.save.stats.goldEarned || 0) + amt; }
  else if (b.out === 'energy'){ applyEnergyRegen(); HC.save.energy = Math.min(150, (HC.save.energy || 0) + amt); HC.save.energyUpdatedAt = Date.now(); }
  else if (b.out === 'sealDust'){ c.sealDust = (c.sealDust || 0) + amt; }
  else if (b.out.indexOf('item:') === 0){ grantItemV49(b.out.slice(5), amt); }
  c.district.lastClaim[b.id] = Date.now();
  persist();
  uiToast(scene, b.name + ': claimed ' + fmtNum(amt) + ' ' + b.label);
  return true;
}
function districtUpgrade(scene, b){
  const c = crown1251Ensure(), lvl = districtLvl(b.id);
  if (lvl >= DISTRICT_MAX_LVL){ uiToast(scene, b.name + ' is at max level'); return false; }
  const cost = districtCost(b);
  if ((HC.save.gold || 0) < cost.gold || materialCount(cost.mat) < cost.qty){
    uiToast(scene, 'Need ' + fmtNum(cost.gold) + ' gold + ' + cost.qty + ' ' + cost.mat +
      ' (have ' + fmtNum(HC.save.gold || 0) + ' gold, ' + materialCount(cost.mat) + ' ' + cost.mat + ')');
    return false;
  }
  HC.save.gold -= cost.gold;
  HC.save.materials[cost.mat] = materialCount(cost.mat) - cost.qty;
  c.district.lvl[b.id] = lvl + 1;
  if (!lvl) c.district.lastClaim[b.id] = Date.now() - 2 * 3600000; // starter stores, still small
  persist();
  uiToast(scene, b.name + ' is now Lv' + (lvl + 1) + (lvl + 1 >= 3 ? ' — grand facade unlocked' : ''));
  return true;
}

/* ---- 3. Rerun BokGak Istana: terjadwal, Hard, token lama berlaku ---- */
const RERUN_ANCHOR = Date.UTC(2026, 11, 14, 0, 0, 0); // 14 Des 2026 07:00 WIB
const RERUN_CYCLE_D = 42, RERUN_EVENT_D = 14, RERUN_EXCHANGE_EXTRA_D = 7;
function rerunWindow(nowMs){
  const now = nowMs || Date.now(), day = 86400000;
  const cycle = Math.floor((now - RERUN_ANCHOR) / (RERUN_CYCLE_D * day));
  const start = RERUN_ANCHOR + cycle * RERUN_CYCLE_D * day;
  const eventEnd = start + RERUN_EVENT_D * day;
  const exchangeEnd = eventEnd + RERUN_EXCHANGE_EXTRA_D * day;
  return { cycle, start, eventEnd, exchangeEnd,
    eventOpen: now >= start && now < eventEnd,
    exchangeOpen: now >= start && now < exchangeEnd,
    nextStart: start + RERUN_CYCLE_D * day };
}
const RERUN_STAGES = [
  { id:'feast', name:'Thorn Feast (rerun)', enemies:['scout', 'ember', 'warden'], tokens:12, firstGems:30 },
  { id:'archive', name:'Frost Archive (rerun)', enemies:['frostwisp', 'hollowshade', 'frostwarden'], tokens:16, firstGems:40 },
  { id:'throne', name:'Empty Throne (rerun)', enemies:['hollowknight', 'hollowshade', 'hollowking'], tokens:24, firstGems:60 },
];
const RERUN_EXCHANGE = [
  { id:'gems30', name:'30 gems', cost:40, give:() => { HC.save.gems += 30; } },
  { id:'gold800', name:'800 gold', cost:25, give:() => { HC.save.gold += 800; } },
  { id:'seal10', name:'10 Seal Dust', cost:30, give:() => { const c = crown1251Ensure(); c.sealDust = (c.sealDust || 0) + 10; } },
  { id:'essence3', name:'3 Spirit Essence', cost:35, give:() => grantItemV49('spirit-essence', 3) },
];
function rerunEnter(scene, st, hard){
  const w = rerunWindow();
  if (!w.eventOpen){ uiToast(scene, 'Rerun event is closed. Next rerun ' + wibFmt(w.nextStart)); return; }
  applyEnergyRegen();
  const cost = hard ? 12 : 8;
  if ((HC.save.energy || 0) < cost){ uiToast(scene, 'Not enough energy (' + (HC.save.energy || 0) + '/' + cost + ')'); return; }
  HC.save.energy -= cost; HC.save.energyUpdatedAt = Date.now(); persist();
  const scaled = hard ? st.enemies.map(eid => {
    const e = enemyDef(eid) || { hp:500, atk:50, def:10, spd:10 };
    return { hp: Math.round(e.hp * 1.6), atk: Math.round(e.atk * 1.35), def: Math.round(e.def * 1.3), spd: e.spd };
  }) : null;
  scene.scene.start('Battle', { rerun: { stage: st.id, hard: !!hard },
    crownStage: { id:'RERUN-' + st.id + (hard ? '-H' : ''), enemies: st.enemies,
      miniboss: true, crownTitle: st.name + (hard ? ' Hard' : ''),
      hardScaled: scaled, gold_reward: hard ? 120 : 70, xp_reward: hard ? 140 : 80 } });
}

/* ---- 5. Mutator Mingguan: 1 mutator, selalu berpasangan bonus ---- */
const MUTATORS = [
  { id:'swift', name:'Swift Curse', stage:'1-12',
    curse:'Enemies +20% SPD', bonus:'Bonus: +6 Thornwood and +400 gold on victory',
    apply:(scene) => { scene.enemies.forEach(e => { e.spd = Math.round(e.spd * 1.2); }); },
    reward:() => { HC.save.materials.thornwood = materialCount('thornwood') + 6; HC.save.gold += 400; } },
  { id:'ember', name:'Ember Blessing', stage:'1-16',
    curse:'Enemies +10% HP', bonus:'Bonus: Fire heroes +25% ATK, +600 gold on victory',
    apply:(scene) => { scene.enemies.forEach(e => { e.maxHp = Math.round(e.maxHp * 1.1); e.hp = e.maxHp; });
      scene.heroes.forEach(h => { if (h.el === 'fire') h.atk = Math.round(h.atk * 1.25); }); },
    reward:() => { HC.save.gold += 600; } },
  { id:'glass', name:'Glass Crown', stage:'2-8',
    curse:'Heroes -15% DEF', bonus:'Bonus: heroes +15% ATK, +8 gems on victory',
    apply:(scene) => { scene.heroes.forEach(h => { h.def = Math.round(h.def * 0.85); h.atk = Math.round(h.atk * 1.15); }); },
    reward:() => { HC.save.gems += 8; } },
  { id:'thorn', name:'Thorn Tax', stage:'2-12',
    curse:'Enemies +10% ATK', bonus:'Bonus: heroes +10% SPD, +4 Seal Dust on victory',
    apply:(scene) => { scene.enemies.forEach(e => { e.atk = Math.round(e.atk * 1.1); });
      scene.heroes.forEach(h => { h.spd = Math.round(h.spd * 1.1); }); },
    reward:() => { const c = crown1251Ensure(); c.sealDust = (c.sealDust || 0) + 4; } },
];
function mutatorCurrent(){
  const wk = isoWeekKey(new Date());
  let hash = 0; for (const ch of wk) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return { week: wk, mut: MUTATORS[hash % MUTATORS.length] };
}
function crown1251BattleInit(scene){
  const { week, mut } = mutatorCurrent();
  scene._mutator = null;
  if (scene.stage && scene.stage.id === mut.stage && !scene.stage.arena){
    mut.apply(scene);
    scene._mutator = { week, id: mut.id, name: mut.name };
    scene._mutatorBanner = mut.name + ' — ' + mut.curse + ' · ' + mut.bonus;
  }
}
function crown1251BattleResult(scene, win){
  const c = crown1251Ensure(), cd = scene._crownData || {};
  if (win && cd.rerun){
    const st = RERUN_STAGES.find(s => s.id === cd.rerun.stage);
    if (st){
      const key = st.id + (cd.rerun.hard ? '-hard' : '');
      const first = !c.rerun.cleared[key];
      c.rerun.cleared[key] = true;
      c.rerun.tokens += st.tokens + (cd.rerun.hard ? 8 : 0);
      if (first) HC.save.gems += cd.rerun.hard ? Math.round(st.firstGems / 2) : st.firstGems;
      scene._rerunReward = { tokens: st.tokens + (cd.rerun.hard ? 8 : 0), first };
    }
  }
  if (win && scene._mutator){
    const { mut } = mutatorCurrent();
    if (mut.id === scene._mutator.id) mut.reward();
    const alive = scene.heroes.filter(h => scene.alive(h)).length;
    const score = Math.max(100, 1000 + alive * 100 - (scene.round || 0) * 10);
    if (c.mutator.week !== scene._mutator.week){ c.mutator.week = scene._mutator.week; c.mutator.score = 0; }
    c.mutator.score = Math.max(c.mutator.score || 0, score);
    c.mutator.best[scene._mutator.week] = c.mutator.score;
    scene._mutatorScore = score;
  }
}

/* ---- Permukaan Crown: district / rerun / mutator ---- */
CrownScene.prototype.preload = function(){
  for (const b of DISTRICT_BUILDINGS) for (const t of [1, 2]){
    const key = 'district-' + b.id + '-t' + t;
    if (!this.textures.exists(key)) this.load.image(key, 'assets/district/' + b.id + '-t' + t + '.webp?v=806');
  }
  // icon-hollow dimuat ICON_ART di Hub (hindari texture dobel)
};
CrownScene.prototype.mode_district = function(W, H){
  const c = crown1251Ensure();
  this.note('Palace District: permanent buildings upgraded with stage materials. Production is small, ' +
    'stores up to 12 hours, claimed by hand — never replaces the 150 energy cap.');
  DISTRICT_BUILDINGS.forEach((b, i) => {
    const col = i % 3, rowI = Math.floor(i / 3);
    const x = W * (0.19 + col * 0.31), top = 142 + rowI * 188;
    const lvl = districtLvl(b.id), tier = lvl >= 3 ? 2 : 1;
    const key = 'district-' + b.id + '-t' + tier;
    uiPanel(this, x - 140, top, 280, 180, 0x12151c, 0.92);
    if (this.textures.exists(key)){
      const im = this.add.image(x, top + 112, key).setOrigin(0.5, 1).setName('district-img-' + b.id);
      const targetH = 100 + lvl * 3;
      im.setScale(Math.min(targetH / im.height, 230 / im.width));
      if (!lvl) im.setTint(0x8a8fa8).setAlpha(0.8);
      this.tweens.add({ targets: im, y: top + 109, duration: 1800 + i * 160, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      if (lvl >= 3 && this.add.particles){
        try { this.add.particles(x, top + 26, 'dotw', { speed: { min: 4, max: 16 }, lifespan: 1600,
          quantity: 1, frequency: 420, scale: { start: 0.5, end: 0 }, tint: 0xf0c75e, alpha: { start: 0.8, end: 0 } }); } catch(e){}
      }
    }
    uiText(this, x, top + 124, b.name + '  Lv' + lvl + '/' + DISTRICT_MAX_LVL, 13.5, COLORS.goldLight,
      { origin: 0.5, fontStyle: 'bold' }).setName('district-name-' + b.id);
    const pend = districtPending(b);
    uiText(this, x, top + 140, lvl ? ('Stored ' + fmtNum(pend) + ' ' + b.label + ' · ' + String(Math.round(b.rate * lvl * 100) / 100) + '/h')
      : 'Not built yet', 11, COLORS.textDim, { origin: 0.5 }).setName('district-stored-' + b.id);
    const cost = districtCost(b);
    const upB = uiButton(this, x - 63, top + 162, 120, 32,
      lvl >= DISTRICT_MAX_LVL ? 'Max Lv' : (lvl ? 'Upgrade' : 'Build') + ' ' + fmtNum(cost.gold) + 'g+' + cost.qty,
      () => { if (districtUpgrade(this, b)) this.scene.restart({ mode: 'district' }); },
      { fontSize: 11, disabled: lvl >= DISTRICT_MAX_LVL }).setName('district-upgrade-' + b.id);
    const clB = uiButton(this, x + 63, top + 162, 120, 32, 'Claim ' + fmtNum(pend),
      () => { if (districtClaim(this, b)) this.scene.restart({ mode: 'district' }); },
      { fontSize: 11, disabled: pend <= 0 }).setName('district-claim-' + b.id);
    upB.setDepth(6); clB.setDepth(6);
  });
  this._y = 142 + 188 + 188;
};
CrownScene.prototype.mode_rerun = function(W, H){
  const c = crown1251Ensure(), w = rerunWindow();
  this.note('BokGak Palace Rerun: a past seasonal event returns on schedule. Hard tier is new, ' +
    'first-clear gems only if you never cleared it, old tokens stay valid, and the exchange ' +
    'stays open 7 days after the event ends so tokens never burn.');
  this.row('Rerun schedule', w.eventOpen
      ? 'Event open · ' + countdownHonest(w.eventEnd) + ' · exchange ' + countdownHonest(w.exchangeEnd)
      : w.exchangeOpen
        ? 'Event ended · exchange still open · ' + countdownHonest(w.exchangeEnd)
        : 'Next rerun starts ' + wibFmt(w.nextStart),
    'Tokens ' + fmtNum(c.rerun.tokens), () => uiToast(this, 'Rerun tokens carry to the next rerun'));
  for (const st of RERUN_STAGES){
    const clearedN = !!c.rerun.cleared[st.id], clearedH = !!c.rerun.cleared[st.id + '-hard'];
    this.row(st.name + ' — Normal', 'Energy 8 · +' + st.tokens + ' tokens · first-clear ' +
      (clearedN ? 'already claimed' : st.firstGems + ' gems'),
      w.eventOpen ? 'Fight' : 'Closed', () => rerunEnter(this, st, false), !w.eventOpen);
    this.row(st.name + ' — Hard', 'Energy 12 · +' + (st.tokens + 8) + ' tokens · first-clear ' +
      (clearedH ? 'already claimed' : Math.round(st.firstGems / 2) + ' gems') + ' · enemies scaled up',
      w.eventOpen ? 'Fight Hard' : 'Closed', () => rerunEnter(this, st, true), !w.eventOpen);
  }
  this.row('Exchange shop', w.exchangeOpen
      ? 'Open · ' + countdownHonest(w.exchangeEnd) + ' · your tokens ' + fmtNum(c.rerun.tokens)
      : 'Exchange closed · tokens kept for the next rerun (' + fmtNum(c.rerun.tokens) + ')',
    'Info', () => uiToast(this, 'Tokens never expire between reruns'));
  for (const ex of RERUN_EXCHANGE){
    this.row(ex.name, 'Cost ' + ex.cost + ' rerun tokens · repeatable while exchange is open',
      w.exchangeOpen ? 'Exchange' : 'Closed', () => {
        if (!rerunWindow().exchangeOpen){ uiToast(this, 'Exchange is closed; tokens kept'); return; }
        if (c.rerun.tokens < ex.cost){ uiToast(this, 'Need ' + ex.cost + ' tokens (have ' + c.rerun.tokens + ')'); return; }
        c.rerun.tokens -= ex.cost; ex.give(); persist();
        uiToast(this, 'Exchanged: ' + ex.name);
        this.scene.restart({ mode: 'rerun' });
      }, !w.exchangeOpen);
  }
};
CrownScene.prototype.mode_mutator = function(W, H){
  const c = crown1251Ensure(), { week, mut } = mutatorCurrent();
  const st = stageDef(mut.stage);
  const unlocked = !!(HC.save.cleared && (HC.save.cleared[mut.stage] || mut.stage === '1-12'));
  this.note('Weekly Mutator (' + week + '): one curse on a chosen old stage, always paired with a bonus. ' +
    'Shown in full before you enter. Weekly score is optional and pays no exclusive power.');
  this.row(mut.name + ' — Stage ' + mut.stage, mut.curse + ' · ' + mut.bonus,
    unlocked ? 'Fight' : 'Locked', () => {
      if (!unlocked){ uiToast(this, 'Clear stage ' + mut.stage + ' first'); return; }
      applyEnergyRegen();
      if ((HC.save.energy || 0) < 10){ uiToast(this, 'Not enough energy (' + (HC.save.energy || 0) + '/10)'); return; }
      HC.save.energy -= 10; HC.save.energyUpdatedAt = Date.now(); persist();
      this.scene.start('Battle', { stageId: mut.stage, mutatorWeek: week });
    }, !unlocked, this.textures.exists('icon-hollow') ? 'icon-hollow' : null);
  this.row('Your weekly score', (c.mutator.week === week && c.mutator.score)
      ? 'Best this week: ' + fmtNum(c.mutator.score) + ' · score only, no power reward'
      : 'No score yet this week · win the mutator stage to set one',
    'Info', () => uiToast(this, 'Score = 1000 + 100 per hero standing - 10 per round'));
  this.row('Next week', 'A different mutator and stage rotate in on Monday. Nothing stacks.',
    'Info', () => uiToast(this, 'Mutators rotate out; they never accumulate'));
  if (st) this.row('Stage ' + mut.stage + ' enemies', (st.enemies || []).join(', ') +
    ' · mutator applies here and from Chapters too, banner shown in battle',
    'Chapters', () => this.scene.start('Chapters'));
};
CrownScene.prototype.mode_hollow = function(W, H){
  this.note('Hollow element: strong against Light and Shadow (x1.5), neutral against the basic ' +
    'elements, and weak when basic elements strike it (x1.5 taken). Only a few Empty-Crown ' +
    'heroes and the final boss carry it — the old roster is unchanged.');
  for (const hid of HOLLOW_HEROES){
    const h = heroDef(hid); if (!h) continue;
    const owned = !!HC.save.owned[hid];
    this.row(h.name + ' — HOLLOW', h.rarity + ' ' + h.class + ' · ' +
      (owned ? 'owned Lv' + (HC.save.owned[hid].lvl || 1) : 'not owned yet') +
      ' · forecast shows Hollow advantage honestly',
      owned ? 'Formation' : 'Summon',
      () => this.scene.start(owned ? 'Formation' : 'Summon'),
      false, this.textures.exists('icon-hollow') ? 'icon-hollow' : null);
  }
  this.row('Hollow King — final boss', 'HOLLOW element · basic elements strike it for x1.5, Light/Shadow are resisted',
    'Chapters', () => this.scene.start('Chapters'),
    false, this.textures.exists('icon-hollow') ? 'icon-hollow' : null);
};

/* ---- Battle hooks: segel, SP, niat, ramalan, dual, kutukan, status ---- */
function crownBattleInit(scene){
  scene.skillPoints = 3; scene.skillPointsMax = 5;
  scene._ultInterrupt = null; scene._curseStacks = {};
  const st = scene.stage;
  const early = st.chapter === 1 && /^1-([1-9]|10)$/.test(st.id || '');
  for (const e of scene.enemies){
    e.sealMax = (!early && (e.boss || e.miniboss)) ? Math.max(4, e.shieldMax || 6) : 0;
    e.sealCur = e.sealMax; e.sealBroken = false;
    if (e.sealMax && (!e.weaknesses || e.weaknesses.length < 2))
      e.weaknesses = [e.el, e.el === 'fire' ? 'water' : 'fire'];
    e.intent = null;
  }
  // sinergi diterapkan ke stat hero battle
  const syn = synergyInfo(scene.heroes.map(h=>h.id));
  scene._synergy = syn;
  const facPct = syn.lines.filter(l=>l.kind==='faction').reduce((a,l)=>a+l.pct,0);
  if (facPct) for (const h of scene.heroes){
    h.atk = Math.round(h.atk * (1 + facPct)); h.maxHp = Math.round(h.maxHp * (1 + facPct)); h.hp = h.maxHp;
  }
  // berkah cerita: resistansi party naik (stage cerita saja)
  const bless = (!st.arena && !st.spireFloor) ? storyBlessingPct() : 0;
  if (bless) for (const h of scene.heroes) h.def = Math.round(h.def * (1 + bless / 100));
  for (const h of scene.heroes) if (HOLLOW_HEROES.includes(h.id)){
    h.el = 'hollow';
    h.skills = h.skills.map(sk => (sk.element === 'void' || sk.element === 'shadow') ? Object.assign({}, sk, { element:'hollow' }) : sk);
  }
  for (const e of scene.enemies) if (e.id === 'hollowking') e.el = 'hollow';
  crown1251BattleInit(scene);
  crownPlanIntents(scene);
}
function crownIntentFor(scene, u){
  const turn = (u.turn || 0) + 1;
  const heroes = scene.heroes.filter(h => scene.alive(h));
  const front = heroes.filter(h => h.row === 'front');
  const pool = front.length ? front : heroes;
  const target = pool.length ? pool[(turn + scene.enemies.indexOf(u)) % pool.length] : null;
  const alias = { dunewolf:'wolf', cinderspawn:'ember', sandscout:'scout', frostwisp:'wisp',
    glacierbone:'skeleton', frostwarden:'warden', hollowwisp:'wisp', hollowshade:'cursed',
    hollowknight:'scout', cinderking:'thornking', frostqueen:'thornking', hollowking:'thornking' };
  const kind = alias[u.id] || u.id;
  let intent = { kind:'attack', label:'Attack', mult:1, targetUid: target && target.uid };
  if (kind === 'wolf' && turn === 1) intent = { kind:'buff', label:'Howl (ATK up)', targetUid:u.uid };
  else if ((kind === 'slime' || kind === 'moss') && turn % 3 === 0)
    intent = { kind:'debuff', label: kind === 'slime' ? 'Sticky Goo (SPD down)' : 'Moss Wrap (SPD/DEF down)', targetUid: target && target.uid };
  else if (kind === 'scout' && turn % 3 === 0) intent = { kind:'buff', label:'Vanish (evasion)', targetUid:u.uid };
  else if (kind === 'warden' && turn % 3 === 0) intent = { kind:'buff', label:'Bark Skin (DEF up)', targetUid:u.uid };
  else if (kind === 'warden') intent = { kind:'aoe', label:'Root Slam (all)', mult:0.7, targetUid:null };
  else if (kind === 'thornking'){
    const cycle = turn % 4;
    if (cycle === 1 || cycle === 3) intent = { kind:'aoe', label: u.id === 'hollowking' ? 'Void Wave (all)' : 'Thorn Barrage (all)', mult:1, targetUid:null };
    else if (cycle === 2) intent = { kind:'debuff', label:'Root Bind (stun)', targetUid: target && target.uid };
    else intent = { kind:'ult', label:'Royal Strike', mult:1.4, targetUid: target && target.uid };
  }
  else if (u.miniboss && turn % 3 === 0) intent = { kind:'aoe', label:'Sweep (all)', mult:0.7, targetUid:null };
  else if (turn % 4 === 0) intent = { kind:'guard', label:'Guarding', targetUid:u.uid };
  const backAlive = heroes.filter(h => h.row === 'back');
  if ((kind === 'scout' || kind === 'wisp' || kind === 'shadowwisp') && turn % 3 === 0 && backAlive.length){
    const bt = backAlive[(turn + scene.enemies.indexOf(u)) % backAlive.length];
    intent = { kind:'vault', label:'Vault Strike (back row)', mult:1.1, targetUid: bt.uid };
  }
  if ((intent.kind === 'attack' || intent.kind === 'ult' || intent.kind === 'vault') && target){
    const ft = scene.units.find(x => x.uid === intent.targetUid) || target;
    intent.dmg = crownForecast(scene, u, ft, intent.mult).mid;
  }
  u.intent = intent;
  return intent;
}
function crownPlanIntents(scene){
  for (const e of scene.enemies) if (scene.alive(e)) crownIntentFor(scene, e);
}
function crownForecast(scene, att, def, mult, el){
  const atkEff = scene.effAtk(att), defEff = scene.effDef(def);
  const em = elemMult(el || att.el, def.el);
  const rowF = (att.side === 'enemy' && def.side === 'hero' && def.row === 'back' && mult <= 1) ? 0.9 : 1;
  const base = (atkEff * mult * em - defEff * 0.5) * rowF;
  const lo = Math.max(1, Math.round((atkEff * mult * em * 0.9 - defEff * 0.5) * rowF));
  const hi = Math.max(1, Math.round((atkEff * mult * em * 1.1 - defEff * 0.5) * rowF));
  let mid = Math.max(1, Math.round(base));
  if (def.guard) mid = Math.max(1, Math.ceil(mid / 2));
  if (def.shield > 0) mid = Math.max(0, mid - def.shield);
  const critCh = att.side === 'hero' && att.crit != null ? att.crit : 0.10;
  return { lo, hi, mid, em, critCh, ko: lo >= def.hp + (def.shield||0),
    resist: em < 1, weak: em > 1 };
}
function crownEnemyAct(scene, u){
  // Jalankan persis niat yang ditampilkan (gerbang 47: angka = hasil).
  const intent = u.intent || crownIntentFor(scene, u);
  u.turn++;
  const target = scene.units.find(x => x.uid === intent.targetUid && scene.alive(x))
    || scene.heroes.find(h => scene.alive(h) && h.row === 'front')
    || scene.heroes.find(h => scene.alive(h));
  const done = () => scene.time.delayedCall(420, () => { if (!scene.checkEnd()) scene.endTurn(u); });
  const hit = (def, mult, exact) => {
    scene.enemyAttackAnim(u, def, () => {
      scene.dealDamage(u, def, mult || 1, u.el, 0, false, exact != null ? { exact } : {});
      scene.render(); done();
    });
  };
  switch (intent.kind){
    case 'buff':
      if (u.id === 'wolf' || (u.turn === 1 && intent.label.indexOf('Howl') >= 0)) u.howl = true;
      else if (intent.label.indexOf('Vanish') >= 0){ u.fx.evasion = 1; u.fx.evasionPct = 0.4; }
      else u.fx.defUp = 2;
      scene.setLog(u.name + ': ' + intent.label);
      scene.floatText(u, intent.label.split(' ')[0].toUpperCase(), '#f0c75e');
      scene.auraFx(u, 'buff'); done(); return true;
    case 'guard':
      u.guard = true; scene.setLog(u.name + ' guards.');
      scene.floatText(u, 'GUARD', '#c3cdea'); done(); return true;
    case 'debuff':
      if (target){
        if (intent.label.indexOf('stun') >= 0) target.fx.stun = 1;
        else { target.fx.spdDown = 2; if (intent.label.indexOf('DEF') >= 0) target.fx.defDown = 2; }
        scene.setLog(u.name + ': ' + intent.label + ' → ' + target.name);
        scene.floatText(target, 'DEBUFF', '#ff6b6b');
      }
      done(); return true;
    case 'aoe': {
      const hs = scene.heroes.filter(h => scene.alive(h));
      scene.enemyAoEAnim(u, hs, u.id === 'hollowking' ? 'void' : 'thorn', () => {
        hs.forEach(h => scene.dealDamage(u, h, intent.mult || 0.7, u.el, 0, false, { aoe:true }));
        scene.setLog(u.name + ': ' + intent.label); done();
      });
      return true;
    }
    default:
      if (target) hit(target, intent.mult || 1, intent.dmg);
      else done();
      return true;
  }
}
function crownSealHit(scene, att, def, el){
  if (!def.sealMax || def.sealBroken || def.hp <= 0) return;
  if (!(def.weaknesses || []).includes(el)) return;
  def.sealCur = Math.max(0, def.sealCur - 1);
  scene.floatText(def, 'SEAL ' + def.sealCur + '/' + def.sealMax, '#f0c75e');
  if (def.sealCur <= 0){
    def.sealBroken = true; def.cracked = true;
    def.fx.defDown = 2;
    scene.setLog(def.name + ': Crown Seal broken! Turn delayed, damage taken up.');
    scene.floatText(def, 'SEAL BREAK', '#ffb300');
    // giliran musuh mundur di rel: geser ke akhir antrean ronde ini
    if (scene.queue){
      const ix = scene.queue.indexOf(def);
      if (ix > 0){ scene.queue.splice(ix, 1); scene.queue.push(def); }
    }
    if (scene.burstParticles){
      const v = scene.views[def.uid];
      if (v) scene.burstParticles(v.c.x, v.c.y - 40, elemColorInt(el), 26, { spread: 60 });
    }
  }
}
function crownDualChance(scene, att){
  if (!crownEnsure().dualAttack) return 0;
  let ch = 0.15;
  const allies = scene.heroes.filter(h => h !== att && scene.alive(h));
  if (allies.some(h => familyOf(h.id) === familyOf(att.id))) ch += 0.15;
  if (allies.some(h => (loreField(h.id,'faction')||'') === (loreField(att.id,'faction')||'x'))) ch += 0.10;
  return Math.min(0.6, ch);
}
function crownDualAttack(scene, att, def){
  const allies = scene.heroes.filter(h => h !== att && scene.alive(h));
  if (!allies.length || !scene.alive(def)) return;
  const support = att.hero && att.hero.class === 'Support';
  const ch = support ? 1 : crownDualChance(scene, att);
  if (Math.random() >= ch) return;
  const partner = support
    ? allies.slice().sort((a,b)=>b.atk-a.atk)[0]
    : allies[Math.floor(Math.random() * allies.length)];
  const v = scene.views[partner.uid];
  if (v && v.rigbyFig){ try { (typeof rigPlay==='function'?rigPlay(v.rigbyFig,'atk',false):(v.rigbyFig.play('atk',false,0.05),v.rigbyFig.queue('idle',true,0.15))); } catch(e){} }
  else if (v) scene.tweens.add({ targets: v.c, x: v.c.x + 46, duration: 160, yoyo: true, ease:'Quad.easeOut' });
  scene.floatText(partner, 'DUAL', '#7ee081');
  scene.time.delayedCall(220, () => {
    if (scene.alive(def)) scene.dealDamage(partner, def, 0.6, partner.el, 0, false, { noReaction:true });
    scene.render();
  });
}
function crownCurseTick(scene, hero){
  if (!isCurseHero(hero.id)) return;
  // Kutukan Nil: kabut menurunkan ATK semua pihak, hero kutukan menumpuk kuasa.
  scene._curseStacks[hero.id] = (scene._curseStacks[hero.id] || 0) + 1;
  const stacks = scene._curseStacks[hero.id];
  hero.atk = Math.round(hero.atk * 1.04);
  for (const u of scene.units) if (u !== hero && scene.alive(u) && stacks % 2 === 0)
    u.fx.atkDown = Math.max(u.fx.atkDown || 0, 1);
  scene.floatText(hero, 'CURSE x' + stacks, '#b39ddb');
}
function crownStatusList(u){
  const out = [], fx = u.fx || {};
  const add = (icon, name, turns, desc) => out.push({ icon, name, turns: turns || 1, desc });
  if (fx.atkUp) add('crown-intent-buff','ATK Up',fx.atkUp,'Attack raised');
  if (fx.atkDown) add('crown-intent-debuff','ATK Down',fx.atkDown,'Attack lowered');
  if (fx.defUp) add('crown-intent-guard','DEF Up',fx.defUp,'Defense raised');
  if (fx.defDown) add('crown-intent-debuff','DEF Down',fx.defDown,'Defense lowered');
  if (fx.spdUp) add('crown-intent-buff','SPD Up',fx.spdUp,'Speed raised');
  if (fx.spdDown) add('crown-intent-delay','SPD Down',fx.spdDown,'Speed lowered');
  if (fx.evasion) add('crown-intent-guard','Evasion',fx.evasion,'May dodge attacks');
  if (fx.regen) add('crown-intent-heal','Regen',fx.regen.turns || fx.regen,'Heals each turn');
  if (fx.burn) add('crown-intent-ult','Burn',fx.burn.turns || 1,'Burning each turn');
  if (fx.stun) add('crown-intent-delay','Stun',fx.stun,'Skips next turn');
  if (fx.skipTurn) add('crown-intent-delay','Frozen',1,'Skips next turn');
  if (u.guard) add('crown-intent-guard','Guard',1,'Damage halved');
  if (u.sealMax && !u.sealBroken) add('crown-intent-seal','Crown Seal',u.sealCur,'Weak: ' + (u.weaknesses||[]).join(', '));
  return out;
}
function crownBattleOverlay(scene){
  // SP + segel + niat + status + ult interrupt, digambar ulang tiap render.
  if (scene._crownLayer) scene._crownLayer.destroy();
  const W = SW(scene), H = SH(scene);
  const layer = scene.add.container(0, 0).setDepth(70).setName('crown-battle-overlay');
  scene._crownLayer = layer;
  const sp = scene.skillPoints != null ? scene.skillPoints : 3;
  const spTxt = scene.add.text(W/2, H - 118, 'Skill Points ' + ''.repeat(sp) + '\u2606'.repeat(5 - sp) + ' ' + sp + '/5',
    { fontFamily:'Alegreya Sans, sans-serif', fontSize:'13px', fontStyle:'bold', color:'#f0c75e' })
    .setOrigin(0.5).setName('crown-sp');
  spTxt.setShadow(0,2,'#000',4,true,true); layer.add(spTxt);
  if (scene._mutatorBanner){
    const mb = scene.add.text(W/2, 56, scene._mutatorBanner, { fontFamily:'Alegreya Sans, sans-serif',
      fontSize:'12.5px', fontStyle:'bold', color:'#f0c75e', backgroundColor:'rgba(10,6,20,0.82)',
      padding:{ x:10, y:4 } }).setOrigin(0.5).setName('mutator-banner');
    layer.add(mb);
  }
  for (const u of scene.units){
    const v = scene.views[u.uid]; if (!v || !scene.alive(u)) continue;
    const topY = v.c.y - (v.dispH || 150) - 34;
    if (u.side === 'enemy' && u.intent){
      const iconKey = { attack:'crown-intent-attack', guard:'crown-intent-guard', buff:'crown-intent-buff',
        debuff:'crown-intent-debuff', aoe:'crown-intent-ult', ult:'crown-intent-ult' }[u.intent.kind];
      if (scene.textures.exists(iconKey)){
        const im = scene.add.image(v.c.x - 26, topY, iconKey).setInteractive({ useHandCursor:true });
        im.setScale(Math.min(30/im.width, 30/im.height)); im.setName('crown-intent-' + u.uid);
        im.on('pointerup', () => {
          const tgt = scene.units.find(x=>x.uid===u.intent.targetUid);
          uiToast(scene, u.name + ': ' + u.intent.label + (tgt ? ' → ' + tgt.name : '') +
            (u.intent.dmg ? ' · ' + u.intent.dmg + ' dmg' : ''));
        });
        layer.add(im);
      }
      const label = u.intent.dmg ? String(u.intent.dmg) : u.intent.label.split(' ')[0];
      const t = scene.add.text(v.c.x + 8, topY, label,
        { fontFamily:'Alegreya Sans, sans-serif', fontSize:'12px', fontStyle:'bold', color:'#ffd9d9' }).setOrigin(0,0.5);
      t.setShadow(0,2,'#000',4,true,true); layer.add(t);
    }
    if (u.sealMax && !u.sealBroken){
      const bw = 92, bx = v.c.x - bw/2, by = topY - 22;
      const g = scene.add.graphics();
      g.fillStyle(0x12081f, 0.9); g.fillRoundedRect(bx, by, bw, 9, 4);
      g.fillStyle(0xf0c75e, 1); g.fillRoundedRect(bx, by, bw * (u.sealCur / u.sealMax), 9, 4);
      g.lineStyle(1, 0x8a6d2f, 1); g.strokeRoundedRect(bx, by, bw, 9, 4);
      layer.add(g);
      (u.weaknesses || []).slice(0,3).forEach((el, i) => {
        const t = scene.add.text(bx + bw + 6 + i * 30, by + 4, el.slice(0,4).toUpperCase(),
          { fontFamily:'Alegreya Sans, sans-serif', fontSize:'9px', fontStyle:'bold',
            color: elemColorCss(el) }).setOrigin(0,0.5);
        t.setShadow(0,1,'#000',3,true,true); layer.add(t);
      });
    }
    crownStatusList(u).slice(0,5).forEach((st, i) => {
      if (!scene.textures.exists(st.icon)) return;
      const im = scene.add.image(v.c.x - 44 + i * 24, v.c.y + 16, st.icon)
        .setInteractive({ useHandCursor:true });
      im.setScale(Math.min(20/im.width, 20/im.height));
      im.setName('crown-status-' + u.uid + '-' + i);
      im.on('pointerup', () => uiToast(scene, st.name + ' · ' + st.turns + ' turn(s) · ' + st.desc));
      const n = scene.add.text(im.x + 8, im.y + 6, String(st.turns),
        { fontFamily:'Alegreya Sans, sans-serif', fontSize:'10px', fontStyle:'bold', color:'#fff' }).setOrigin(0.5);
      n.setShadow(0,1,'#000',3,true,true);
      layer.add([im, n]);
    });
    if (u.side === 'hero'){
      const ult = u.skills[1];
      const ready = ult && u.mp >= scene.effMpCost(u, ult) && !(u.cd && u.cd[1] > 0);
      if (ready && scene.current && scene.current.uid !== u.uid && !scene.over){
        const b = uiButton(scene, v.c.x, v.c.y + 44, 92, 34, 'ULT READY', () => {
          scene._ultInterrupt = u;
          uiToast(scene, u.name + ' ultimate will interrupt after this turn');
        }, { fontSize:11 });
        b.setName('crown-ult-interrupt-' + u.uid);
        layer.add(b);
      }
    }
  }
}
function elemColorCss(el){
  return { fire:'#ff8a65', water:'#64b5f6', wind:'#81c784', earth:'#d7a86e',
    light:'#ffe082', shadow:'#b39ddb', void:'#ce93d8', hollow:'#d8b4fe' }[el] || '#ffffff';
}
function crownForecastPanel(scene, hero, skillIdx, target, confirm){
  const sk = skillIdx < 0 ? { name:'Attack', multiplier:1, element:hero.el, type:'dmg' } : hero.skills[skillIdx];
  const f = crownForecast(scene, hero, target, sk.multiplier || 1, sk.element || hero.el);
  const W = SW(scene), H = SH(scene);
  if (scene._forecastLayer) scene._forecastLayer.destroy();
  const layer = scene.add.container(0,0).setDepth(120).setName('crown-forecast');
  scene._forecastLayer = layer;
  const panel = uiPanel(scene, W/2 - 230, H - 210, 460, 118, 0x12151c, 0.97);
  const debuffTypes = ['debuffAll','debuffSpdOne','cleanseRegen'];
  const lines = [
    sk.name + ' → ' + target.name,
    'Damage ' + f.lo + '–' + f.hi + (f.ko ? ' · KO' : '') + (f.weak ? ' · Weakness' : f.resist ? ' · Resisted' : '') +
      ' · Crit ' + Math.round(f.critCh*100) + '%' + (debuffTypes.includes(sk.type) ? ' · Debuff 100%' : ''),
    'Cancel costs nothing.',
  ];
  lines.forEach((l,i)=>{
    const t = uiText(scene, W/2, H - 192 + i*24, l, i===0?15:13, i===0?COLORS.goldLight:COLORS.text, { origin:0.5 });
    layer.add(t);
  });
  layer.add(panel); layer.sendToBack(panel);
  const ok = uiButton(scene, W/2 - 86, H - 112, 150, 40, 'Confirm', () => {
    layer.destroy(); scene._forecastLayer = null; confirm();
  }, { fontSize:13 }); ok.setName('crown-forecast-confirm');
  const no = uiButton(scene, W/2 + 86, H - 112, 150, 40, 'Cancel', () => {
    layer.destroy(); scene._forecastLayer = null;
    if (scene.showCommands) scene.showCommands(hero);
  }, { fontSize:13 }); no.setName('crown-forecast-cancel');
  layer.add([ok, no]);
}

/* ---- Shop jujur: konfirmasi ---- */
function crownShopConfirm(scene, item){
  // item: {name, lines[], priceLabel, balanceAfter, onBuy}
  const W = SW(scene), H = SH(scene);
  const layer = scene.add.container(0,0).setDepth(150).setName('crown-shop-confirm');
  const dim = scene.add.rectangle(0,0,W,H,0x000000,0.62).setOrigin(0,0).setInteractive();
  layer.add(dim);
  const panel = uiPanel(scene, W/2-240, H/2-130, 480, 260, 0x12151c, 0.98);
  layer.add(panel);
  const title = uiText(scene, W/2, H/2-104, item.name, 17, COLORS.goldLight, { origin:0.5, fontStyle:'bold' });
  layer.add(title);
  item.lines.forEach((l,i)=>{
    layer.add(uiText(scene, W/2, H/2-70+i*24, l, 13.5, COLORS.text, { origin:0.5 }));
  });
  layer.add(uiText(scene, W/2, H/2+52, 'Price: ' + item.priceLabel + ' · Balance after: ' + item.balanceAfter,
    13.5, COLORS.goldLight, { origin:0.5, fontStyle:'bold' }));
  const buy = uiButton(scene, W/2-92, H/2+98, 160, 44, 'Buy', () => { layer.destroy(); item.onBuy(); }, { fontSize:14 });
  buy.setName('crown-shop-buy');
  const cancel = uiButton(scene, W/2+92, H/2+98, 160, 44, 'Cancel', () => layer.destroy(), { fontSize:14 });
  cancel.setName('crown-shop-cancel');
  layer.add([buy, cancel]);
  dim.on('pointerup', () => layer.destroy());
}

/* ---- Scan 13:51 (17 Des 2026): 5 usulan ----
   1 Build Planner · 2 Palace Portrait Studio · 3 Substat Reforge
   (modification, one line) · 4 Battle Replay Code + arena defence log
   · 5 Daily Seed Challenge.
   Fragment: parent pastes this after class CrownScene in main.js and
   merges CROWN15_1351.defaults into save.crown, titles into the Crown
   title map, home rows into mode_home, and dispatches
   CROWN15_1351.modes[mode](scene, W, H). Parent also preloads
   assets/crown-icons/mode-{planner,studio,reforge,replay,seeddaily}.webp
   as crown-mode-<mode> (same pattern as mode-raid etc.).
   Honest labels: replay/arena/seed battles are deterministic local
   simulations (seed + semantic actions, no video, no server); planner
   drop figures are estimates shown as ranges. English default. */

var S1351_REPLAY_VERSION = 1;
var S1351_REPLAY_BUILD = 'crown-1351';
var S1351_REFORGE_LIMIT = 10;      // modification rolls per piece
var S1351_REFORGE_PITY = 5;        // fails before upper-range guarantee
var S1351_MAT_NAMES = { 'thornwood':'Thornwood', 'ember-coal':'Ember Coal',
  'frost-crystal':'Frost Crystal', 'void-shard':'Void Shard', 'dawn-ore':'Dawn Ore' };
var S1351_MAT_CHAPTER = { 'thornwood':'1', 'ember-coal':'2', 'frost-crystal':'3',
  'void-shard':'F', 'dawn-ore':'' };
/* Deterministic stage material drops per win (data/crafting.json
   drop_table.by_tier, replicated so the planner works even if the
   crafting helpers are not in scope). */
var S1351_DROP_TABLE = { early:{chapter:2,'dawn-ore':1}, mid:{chapter:3,'dawn-ore':1},
  late:{chapter:3,'dawn-ore':2}, midboss:{chapter:5,'dawn-ore':2},
  boss:{chapter:8,'dawn-ore':3} };
/* Substat ranges + normal reforge costs (data/reforge.json). */
var S1351_SUB_RANGES = {
  N:{atk_pct:[2,3],def_pct:[2,3],hp_pct:[2,3],hp_flat:[8,12],spd_flat:[1,1],crit_pct:[1,2]},
  R:{atk_pct:[3,4],def_pct:[3,4],hp_pct:[3,4],hp_flat:[10,18],spd_flat:[1,1],crit_pct:[2,2]},
  SR:{atk_pct:[3,5],def_pct:[3,5],hp_pct:[3,5],hp_flat:[12,22],spd_flat:[1,2],crit_pct:[2,2]},
  SSR:{atk_pct:[4,5],def_pct:[4,5],hp_pct:[4,5],hp_flat:[15,25],spd_flat:[1,2],crit_pct:[2,3]},
  UR:{atk_pct:[4,6],def_pct:[4,6],hp_pct:[4,6],hp_flat:[18,30],spd_flat:[2,2],crit_pct:[3,3]} };
var S1351_SUB_LABEL = { atk_pct:'ATK', def_pct:'DEF', hp_pct:'HP',
  hp_flat:'HP flat', spd_flat:'SPD flat', crit_pct:'Crit' };
var S1351_MODIFY_COST = {  /* rare-material modification cost by rarity */
  SR:{ gold:300, materials:{ 'ember-coal':6, 'dawn-ore':3 } },
  SSR:{ gold:500, materials:{ 'frost-crystal':8, 'dawn-ore':4 } },
  UR:{ gold:800, materials:{ 'void-shard':10, 'dawn-ore':5 } } };
var S1351_MUTATORS = [
  { id:'ember-wind', name:'Ember Wind', desc:'Enemy ATK +20%, party ATK +10%',
    eAtk:1.2, pAtk:1.1 },
  { id:'frost-veil', name:'Frost Veil', desc:'Enemy HP +25%, healing +30%',
    eHp:1.25, heal:1.3 },
  { id:'hollow-echo', name:'Hollow Echo', desc:'Party SPD -2, enemy DEF -20%',
    pSpd:-2, eDef:0.8 },
  { id:'dawn-surge', name:'Dawn Surge', desc:'Party ATK +15%, enemy SPD +2',
    pAtk:1.15, eSpd:2 },
  { id:'thorn-mist', name:'Thorn Mist', desc:'Healing -40%, enemy HP -15%',
    heal:0.6, eHp:0.85 },
  { id:'crown-weight', name:'Crown Weight', desc:'Enemy DEF +30%, party HP +15%',
    eDef:1.3, pHp:1.15 },
  { id:'void-pulse', name:'Void Pulse', desc:'Enemy ATK +10% and HP +10%, party crit luck up',
    eAtk:1.1, eHp:1.1, crit:0.1 },
  { id:'quiet-court', name:'Quiet Court', desc:'No stat change — pure seed, pure roster',
    } ];
var S1351_ENEMY_POOL = ['slime','wolf','goblin','skeleton','wisp','moss',
  'hound','ember','cursed','thornarcher'];
var S1351_MINIBOSS_POOL = ['scout','warden'];

/* ---------- pure helpers (node-testable, integer math only) ---------- */
function s1351_hash(str){
  var h = 0x811c9dc5;
  for (var i = 0; i < str.length; i++){
    h ^= str.charCodeAt(i) & 0xff;
    h = Math.imul(h, 0x01000193);
    h ^= (str.charCodeAt(i) >> 8) & 0xff;
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
function s1351_rng(seed){ /* mulberry32, 32-bit integer stream */
  var a = seed >>> 0;
  return function(){
    a = (a + 0x6D2B79F5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function s1351_b64e(str){
  var b = (typeof btoa === 'function')
    ? btoa(unescape(encodeURIComponent(str)))
    : Buffer.from(str, 'utf8').toString('base64');
  return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function s1351_b64d(str){
  var b = str.replace(/-/g, '+').replace(/_/g, '/');
  while (b.length % 4) b += '=';
  if (typeof atob === 'function') return decodeURIComponent(escape(atob(b)));
  return Buffer.from(b, 'base64').toString('utf8');
}
function s1351_checksum(payloadStr){
  return ('0000000' + s1351_hash(payloadStr).toString(16)).slice(-8);
}
function s1351_replayEncode(payload){
  var body = s1351_b64e(JSON.stringify(payload));
  return 'HC' + S1351_REPLAY_VERSION + '.' + body + '.' + s1351_checksum(body);
}
function s1351_replayDecode(code){
  if (!code || typeof code !== 'string') return { ok:false, err:'empty code' };
  var parts = code.trim().split('.');
  if (parts.length !== 3) return { ok:false, err:'code must have 3 parts (HC<version>.<data>.<checksum>)' };
  var ver = parseInt(parts[0].replace(/^HC/i, ''), 10);
  if (!isFinite(ver)) return { ok:false, err:'missing version tag' };
  if (ver !== S1351_REPLAY_VERSION)
    return { ok:false, err:'replay version ' + ver + ' is not supported by this build (v'
      + S1351_REPLAY_VERSION + ') — balance may have changed, replay refused' };
  if (s1351_checksum(parts[1]) !== parts[2].toLowerCase())
    return { ok:false, err:'checksum mismatch — code is damaged or edited' };
  var payload;
  try { payload = JSON.parse(s1351_b64d(parts[1])); }
  catch (e){ return { ok:false, err:'payload is not readable' }; }
  if (!payload || payload.v !== S1351_REPLAY_VERSION)
    return { ok:false, err:'payload version mismatch' };
  if (typeof payload.seed !== 'number' || !Array.isArray(payload.team)
      || !Array.isArray(payload.actions))
    return { ok:false, err:'payload is missing seed/team/actions' };
  return { ok:true, payload:payload };
}
/* Daily seed: integer from the official reset date (Asia/Jakarta,
   the game's WIB clock), never from local midnight. Branched streams
   so one extra draw cannot shift the rest (QC gate 84). */
function s1351_resetDateKey(nowMs){
  try {
    var parts = new Intl.DateTimeFormat('en-CA', { timeZone:'Asia/Jakarta',
      year:'numeric', month:'2-digit', day:'2-digit' }).format(new Date(nowMs || Date.now()));
    return parts; /* YYYY-MM-DD */
  } catch (e){
    return new Date(nowMs || Date.now()).toISOString().slice(0, 10);
  }
}
function s1351_dailySeed(dateKey){
  return parseInt(String(dateKey).replace(/-/g, ''), 10) >>> 0;
}
function s1351_dailyChallenge(dateKey){
  var seed = s1351_dailySeed(dateKey);
  var rEnemy = s1351_rng(seed ^ 0x9E3779B9);
  var rMut = s1351_rng(seed ^ 0x85EBCA6B);
  var count = 3 + Math.floor(rEnemy() * 2); /* 3-4 regulars */
  var enemies = [], used = {};
  for (var i = 0; i < count; i++){
    var id = S1351_ENEMY_POOL[Math.floor(rEnemy() * S1351_ENEMY_POOL.length)];
    enemies.push(id); used[id] = (used[id] || 0) + 1;
  }
  if (rEnemy() < 0.6)
    enemies.push(S1351_MINIBOSS_POOL[Math.floor(rEnemy() * S1351_MINIBOSS_POOL.length)]);
  var mut = S1351_MUTATORS[Math.floor(rMut() * S1351_MUTATORS.length)];
  return { dateKey:dateKey, seed:seed, enemies:enemies, mutator:mut };
}
function s1351_cpBracket(cp){
  if (cp < 40000) return { id:'bronze', name:'Bronze bracket (CP under 40,000)', scale:0.7 };
  if (cp < 70000) return { id:'silver', name:'Silver bracket (CP 40,000-69,999)', scale:1.0 };
  return { id:'crown', name:'Crown bracket (CP 70,000+)', scale:1.35 };
}
function s1351_subText(sub){
  if (!sub) return 'none';
  var pct = /_pct$/.test(sub.id) ? '%' : '';
  return (S1351_SUB_LABEL[sub.id] || sub.id) + ' +' + sub.value + pct;
}
/* One modification roll. failStreak >= pity forces the upper third of
   the rarity range. rngFn injectable for tests. */
function s1351_modifyRoll(rarity, subId, failStreak, rngFn){
  var range = (S1351_SUB_RANGES[rarity] || S1351_SUB_RANGES.N)[subId] || [0, 0];
  var lo = range[0], hi = range[1];
  var guaranteed = failStreak >= S1351_REFORGE_PITY;
  var effLo = guaranteed ? Math.ceil(lo + (2 / 3) * (hi - lo)) : lo;
  var r = (rngFn || Math.random)();
  var value = effLo + Math.floor(r * (hi - effLo + 1));
  if (value > hi) value = hi;
  return { id:subId, value:value, guaranteed:guaranteed, range:[lo, hi] };
}
/* Planner maths, pure: input is plain data gathered from the save.
   in: {curLvl, curXp, targetLvl, xpPerRun, energyPerRun,
        talentPointsHave, talentPointsNeed,
        gear:[{rarity, lvl}], targetTier, upgradeCosts:[gold by level],
        bag:{matId:count}, dropPerRun:{matId:qty} (farm stage),
        matSource:{matId:{stage, perRun, energy}}}
   Fixed costs are exact; farming days are ranges (+-20%). */
function s1351_plannerCalc(inp){
  var xpNeed = 0;
  for (var l = inp.curLvl; l < inp.targetLvl; l++) xpNeed += 100 * l;
  xpNeed = Math.max(0, xpNeed - (inp.curXp || 0));
  var xpRuns = xpNeed > 0 && inp.xpPerRun > 0
    ? Math.ceil(xpNeed / inp.xpPerRun) : 0;
  var goldNeed = 0, matNeed = {};
  (inp.gear || []).forEach(function(g){
    for (var t = (g.lvl || 0) + 1; t <= inp.targetTier; t++)
      goldNeed += (inp.upgradeCosts && inp.upgradeCosts[t]) || 0;
    var rc = S1351_MODIFY_COST[g.rarity];
    if (rc){ /* one substat modification per high-rarity piece */
      goldNeed += rc.gold;
      Object.keys(rc.materials).forEach(function(m){
        matNeed[m] = (matNeed[m] || 0) + rc.materials[m];
      });
    }
  });
  var mats = [], extraRuns = 0, extraEnergy = 0;
  Object.keys(matNeed).sort().forEach(function(m){
    var have = (inp.bag && inp.bag[m]) || 0;
    var fromFarm = ((inp.dropPerRun && inp.dropPerRun[m]) || 0) * xpRuns;
    var short = Math.max(0, matNeed[m] - have - fromFarm);
    var src = (inp.matSource && inp.matSource[m]) || null;
    var runs = 0;
    if (short > 0 && src && src.perRun > 0){
      runs = Math.ceil(short / src.perRun);
      extraRuns += runs; extraEnergy += runs * (src.energy || 8);
    }
    mats.push({ id:m, need:matNeed[m], have:have,
      short:Math.max(0, matNeed[m] - have), shortAfterFarm:short,
      stage:src ? src.stage : null, perRun:src ? src.perRun : 0, runs:runs });
  });
  var totalRuns = xpRuns + extraRuns;
  var totalEnergy = xpRuns * (inp.energyPerRun || 8) + extraEnergy;
  function dayRange(perDay){
    if (totalEnergy <= 0) return [0, 0];
    var mid = totalEnergy / perDay;
    return [Math.max(1, Math.floor(mid * 0.8)), Math.max(1, Math.ceil(mid * 1.2))];
  }
  return { xpNeed:xpNeed, xpRuns:xpRuns, goldNeed:goldNeed, mats:mats,
    talentShort:Math.max(0, (inp.talentPointsNeed || 0) - (inp.talentPointsHave || 0)),
    totalRuns:totalRuns, totalEnergy:totalEnergy,
    casualDays:dayRange(150),        /* one full 150 cap per day */
    pushDays:dayRange(390) };        /* cap 150 + regen 10/h x 24h */
}
/* Deterministic local battle simulation (replay / seed / arena log).
   team: [{id,name,hp,atk,def,spd,healer}], foes: same shape.
   Integer seeded RNG only — same seed+inputs = same actions/hash. */
function s1351_simBattle(team, foes, seed, mut){
  mut = mut || {};
  var rng = s1351_rng(seed >>> 0);
  var heroes = team.map(function(h, i){
    return { idx:i, id:h.id, name:h.name || h.id, healer:!!h.healer,
      maxHp:Math.max(1, Math.round(h.hp * (mut.pHp || 1))),
      hp:Math.max(1, Math.round(h.hp * (mut.pHp || 1))),
      atk:Math.max(1, Math.round(h.atk * (mut.pAtk || 1))),
      def:h.def || 0, spd:Math.max(1, (h.spd || 5) + (mut.pSpd || 0)),
      dmg:0, heal:0 };
  });
  var enemies = foes.map(function(e, i){
    return { idx:i, id:e.id, name:e.name || e.id,
      maxHp:Math.max(1, Math.round(e.hp * (mut.eHp || 1))),
      hp:Math.max(1, Math.round(e.hp * (mut.eHp || 1))),
      atk:Math.max(1, Math.round(e.atk * (mut.eAtk || 1))),
      def:Math.round((e.def || 0) * (mut.eDef || 1)),
      spd:Math.max(1, (e.spd || 5) + (mut.eSpd || 0)) };
  });
  var actions = [], turn = 0;
  function alive(list){ return list.filter(function(u){ return u.hp > 0; }); }
  while (alive(heroes).length && alive(enemies).length && turn < 30){
    turn++;
    var order = heroes.filter(function(u){ return u.hp > 0; })
      .map(function(u){ return { u:u, side:'H' }; })
      .concat(enemies.filter(function(u){ return u.hp > 0; })
        .map(function(u){ return { u:u, side:'E' }; }))
      .sort(function(a, b){ return b.u.spd - a.u.spd
        || (a.side < b.side ? -1 : 1) || a.u.idx - b.u.idx; });
    for (var k = 0; k < order.length; k++){
      var actor = order[k].u, side = order[k].side;
      if (actor.hp <= 0) continue;
      if (!alive(heroes).length || !alive(enemies).length) break;
      if (side === 'H' && actor.healer && turn % 3 === 0){
        var hurt = alive(heroes).sort(function(a, b){
          return a.hp / a.maxHp - b.hp / b.maxHp; })[0];
        if (hurt && hurt.hp < hurt.maxHp){
          var amount = Math.round(actor.atk * 1.6 * (mut.heal || 1)
            * (0.9 + rng() * 0.2));
          amount = Math.min(amount, hurt.maxHp - hurt.hp);
          hurt.hp += amount; actor.heal += amount;
          actions.push('H' + actor.idx + ':heal>H' + hurt.idx + ':' + amount);
          continue;
        }
      }
      var targets = side === 'H' ? alive(enemies) : alive(heroes);
      if (!targets.length) break;
      var target = targets[Math.floor(rng() * targets.length)];
      var crit = rng() < 0.1 + (side === 'H' ? (mut.crit || 0) : 0);
      var dmg = Math.max(1, Math.round((actor.atk - target.def * 0.5)
        * (0.9 + rng() * 0.2) * (crit ? 1.5 : 1)));
      target.hp = Math.max(0, target.hp - dmg);
      if (side === 'H') actor.dmg += dmg;
      actions.push(side + actor.idx + (crit ? ':crit>' : ':atk>')
        + (side === 'H' ? 'E' : 'H') + target.idx + ':' + dmg);
    }
  }
  var win = alive(enemies).length === 0 && alive(heroes).length > 0;
  var hpPct = heroes.length ? Math.round(100 * heroes.reduce(function(a, h){
    return a + h.hp; }, 0) / heroes.reduce(function(a, h){
    return a + h.maxHp; }, 0)) : 0;
  var foeHpPct = enemies.length ? Math.round(100 * enemies.reduce(function(a, e){
    return a + e.hp; }, 0) / enemies.reduce(function(a, e){
    return a + e.maxHp; }, 0)) : 0;
  return { win:win, turns:turn, actions:actions, hpPct:hpPct,
    foeHpPct:foeHpPct,
    perHero:heroes.map(function(h){
      return { id:h.id, name:h.name, dmg:h.dmg, heal:h.heal,
        hpLeft:h.hp, maxHp:h.maxHp }; }),
    hash:s1351_checksum(actions.join('|') + ':' + win + ':' + turn) };
}

/* ---------- save state ---------- */
function s1351_state(){
  var c = crownEnsure();
  if (!c.planner1351 || typeof c.planner1351 !== 'object')
    c.planner1351 = { hero:'', lvl:10, talentNodes:0, tier:5 };
  if (!c.studio1351 || typeof c.studio1351 !== 'object')
    c.studio1351 = { hero:'', bg:'tavern', pose:'portrait', frame:'gold', exports:0 };
  if (!c.reforge1351 || typeof c.reforge1351 !== 'object')
    c.reforge1351 = { selUid:0, pieces:{} };
  if (!c.reforge1351.pieces) c.reforge1351.pieces = {};
  if (!c.replay1351 || typeof c.replay1351 !== 'object')
    c.replay1351 = { stage:'', lastCode:'', lastSummary:null, defenseLog:[] };
  if (!Array.isArray(c.replay1351.defenseLog)) c.replay1351.defenseLog = [];
  if (!c.seed1351 || typeof c.seed1351 !== 'object')
    c.seed1351 = { history:{}, claimed:{} };
  if (!c.seed1351.history) c.seed1351.history = {};
  if (!c.seed1351.claimed) c.seed1351.claimed = {};
  return c;
}
function s1351_ownedIds(){
  var save = HC.save || {}, owned = save.owned || {};
  var party = (save.party || []).filter(function(id){ return owned[id]; });
  var rest = Object.keys(owned).filter(function(id){
    return party.indexOf(id) < 0; }).sort(function(a, b){
    return ((owned[b] || {}).lvl || 1) - ((owned[a] || {}).lvl || 1); });
  return party.concat(rest);
}
function s1351_heroName(id){
  var h = (typeof heroDef === 'function') ? heroDef(id) : null;
  return h ? h.name : id;
}
function s1351_cycle(list, cur){
  if (!list.length) return cur;
  var i = list.indexOf(cur);
  return list[(i + 1) % list.length];
}
function s1351_teamIds(){
  var save = HC.save || {};
  var ids = [];
  if (typeof formationSlots === 'function'){
    try { ids = formationSlots().filter(Boolean); } catch (e){ ids = []; }
  }
  if (!ids.length) ids = (save.party || []).filter(function(id){
    return save.owned && save.owned[id]; });
  if (!ids.length) ids = s1351_ownedIds().slice(0, 4);
  return ids.slice(0, 4);
}
function s1351_heroUnit(id){
  var h = (typeof heroDef === 'function') ? heroDef(id) : null;
  var st = null;
  if (typeof heroStats === 'function'){ try { st = heroStats(id); } catch (e){} }
  if (!st){
    var base = { UR:520, SSR:460, SR:390, R:320, N:260 }[(h && h.rarity) || 'R'] || 320;
    var lvl = ((HC.save.owned || {})[id] || {}).lvl || 1;
    st = { hp:base + lvl * 40, atk:40 + lvl * 6, def:18 + lvl * 2, spd:9 };
  }
  return { id:id, name:h ? h.name : id, hp:st.hp, atk:st.atk, def:st.def,
    spd:st.spd, healer:!!h && (h.class === 'Healer' || h.class === 'Cleric'
      || h.class === 'Support') };
}
function s1351_enemyUnit(id, scale){
  var e = (typeof enemyDef === 'function') ? enemyDef(id) : null;
  scale = scale || 1;
  if (!e) e = { name_en:id, hp:220, atk:22, def:6, spd:8 };
  return { id:id, name:e.name_en || id,
    hp:Math.round(e.hp * scale), atk:Math.round(e.atk * scale),
    def:Math.round((e.def || 0) * scale), spd:e.spd || 8 };
}
function s1351_stageList(){
  if (typeof allStages === 'function'){
    try { return allStages().filter(function(s){ return s && s.id && !s.hero_chapter; }); }
    catch (e){}
  }
  return [{ id:'1-1', xp_reward:80, drop_tier:'early', enemies:['slime','wolf'] }];
}
function s1351_stageEnergy(st){
  if (typeof stageEnergyCost === 'function' && st){
    try { return stageEnergyCost(st); } catch (e){}
  }
  return (st && (st.boss || st.miniboss)) ? 16 : 8;
}
function s1351_chapterMat(stageId){
  if (stageId.indexOf('2-') === 0) return 'ember-coal';
  if (stageId.indexOf('3-') === 0) return 'frost-crystal';
  if (stageId.indexOf('F-') === 0 || stageId.indexOf('4-') === 0) return 'void-shard';
  return 'thornwood';
}
function s1351_stageDrops(st){
  var row = S1351_DROP_TABLE[st.drop_tier] || S1351_DROP_TABLE.early;
  var out = {};
  if (row.chapter) out[s1351_chapterMat(st.id)] = row.chapter;
  if (row['dawn-ore']) out['dawn-ore'] = row['dawn-ore'];
  return out;
}
/* Copy with visible feedback + textarea fallback (QC gate 89). Fix B: delegasi hcCopyText. */
function s1351_copy(scene, text){ hcCopyText(scene, text, { okMsg: 'Code copied to clipboard' }); }
function s1351_summaryRows(scene, summary){
  (summary || []).forEach(function(p){
    scene.row(p.name, 'Damage ' + p.dmg + ' · Heal ' + p.heal
      + ' · HP left ' + p.hpLeft + '/' + p.maxHp, null, null);
  });
}

/* ---------- 1. Build Planner ---------- */
function s1351_modePlanner(scene, W, H){
  var c = s1351_state(), st = c.planner1351;
  var owned = s1351_ownedIds();
  if (!owned.length){ scene.note('Summon a hero first — the planner needs an owned hero.'); return; }
  if (owned.indexOf(st.hero) < 0) st.hero = owned[0];
  var save = HC.save, o = save.owned[st.hero] || { lvl:1, xp:0 };
  var hero = (typeof heroDef === 'function') ? heroDef(st.hero) : null;
  scene.note('Pick a target build. Fixed costs are exact; farming time is an '
    + 'estimate range. Energy cap 150, regen 10/hour.');
  scene.row((hero ? hero.name : st.hero) + ' — Lv' + (o.lvl || 1),
    (hero ? hero.rarity + ' ' + hero.class : '') + ' · tap Change to cycle owned heroes',
    'Change', function(){
      st.hero = s1351_cycle(owned, st.hero); persist();
      scene.scene.restart({ mode:'planner' });
    }, false, scene.textures && scene.textures.exists('portrait-' + st.hero)
      ? 'portrait-' + st.hero : 'crown-mode-planner');
  scene.row('Target level: Lv' + st.lvl,
    'Now Lv' + (o.lvl || 1) + ' (' + (o.xp || 0) + ' XP) · max Lv10',
    'Change', function(){
      st.lvl = st.lvl >= 10 ? Math.min(10, (o.lvl || 1) + 1) : st.lvl + 1;
      persist(); scene.scene.restart({ mode:'planner' });
    });
  var nodes = (typeof talentNodes === 'function') ? talentNodes() : [];
  var bought = ((save.talents || {}).bought || []).length;
  if (st.talentNodes < bought) st.talentNodes = bought;
  scene.row('Target talent nodes: ' + st.talentNodes + '/' + nodes.length,
    'Account-wide tree · ' + bought + ' bought now',
    'Change', function(){
      st.talentNodes = st.talentNodes >= nodes.length ? bought : st.talentNodes + 1;
      persist(); scene.scene.restart({ mode:'planner' });
    });
  scene.row('Target equipment tier: +' + st.tier,
    'Every equipped piece of this hero, plus one substat modification '
    + 'per SR/SSR/UR piece',
    'Change', function(){
      st.tier = st.tier >= 5 ? 0 : st.tier + 1;
      persist(); scene.scene.restart({ mode:'planner' });
    });
  /* talent points needed: cheapest legal path to N bought nodes */
  var boughtSet = {};
  ((save.talents || {}).bought || []).forEach(function(id){ boughtSet[id] = true; });
  var simBought = Object.assign({}, boughtSet), pointsNeed = 0, guard = 0;
  while (Object.keys(simBought).length < st.talentNodes && guard++ < 200){
    var cand = nodes.filter(function(n){
      return !simBought[n.id] && (!n.requires || simBought[n.requires]);
    }).sort(function(a, b){ return (a.cost || 0) - (b.cost || 0); })[0];
    if (!cand) break;
    simBought[cand.id] = true; pointsNeed += cand.cost || 0;
  }
  var pointsHave = (typeof talentPoints === 'function') ? talentPoints() : 0;
  /* best XP farm stage among cleared normal stages */
  var stages = s1351_stageList();
  var cleared = stages.filter(function(s){ return save.cleared && save.cleared[s.id]; });
  var farmPool = (cleared.length ? cleared : stages).filter(function(s){
    return !s.boss && !s.miniboss; });
  var farm = farmPool.slice().sort(function(a, b){
    return (b.xp_reward || 0) / s1351_stageEnergy(b)
      - (a.xp_reward || 0) / s1351_stageEnergy(a); })[0] || stages[0];
  var partySize = Math.max(1, s1351_teamIds().length);
  var eq = (save.equipped || {})[st.hero] || {};
  var gear = ['weapon','armor','helm','acc'].map(function(slot){
    var inst = eq[slot] ? (save.gearInv || []).find(function(g){
      return g.uid === eq[slot]; }) : null;
    if (!inst) return null;
    var def = (typeof gearDef === 'function') ? gearDef(inst.id) : null;
    return { rarity:def ? def.rarity : 'N', lvl:inst.lvl || 0 };
  }).filter(Boolean);
  var bag = {};
  Object.keys(S1351_MAT_NAMES).forEach(function(m){
    bag[m] = (typeof materialCount === 'function') ? materialCount(m)
      : ((save.materials || {})[m] || 0);
  });
  var matSource = {};
  Object.keys(S1351_MAT_NAMES).forEach(function(m){
    var pool = stages.filter(function(s){
      return s1351_stageDrops(s)[m] > 0 && !s.boss; });
    var best = pool.slice().sort(function(a, b){
      var ca = save.cleared && save.cleared[a.id] ? 1 : 0;
      var cb = save.cleared && save.cleared[b.id] ? 1 : 0;
      return cb - ca || (s1351_stageDrops(b)[m] / s1351_stageEnergy(b))
        - (s1351_stageDrops(a)[m] / s1351_stageEnergy(a)); })[0];
    if (best) matSource[m] = { stage:best.id,
      perRun:s1351_stageDrops(best)[m], energy:s1351_stageEnergy(best),
      cleared:!!(save.cleared && save.cleared[best.id]) };
  });
  var calc = s1351_plannerCalc({
    curLvl:o.lvl || 1, curXp:o.xp || 0, targetLvl:st.lvl,
    xpPerRun:Math.max(1, Math.round((farm.xp_reward || 80) / partySize)),
    energyPerRun:s1351_stageEnergy(farm),
    talentPointsHave:pointsHave, talentPointsNeed:pointsNeed,
    gear:gear, targetTier:st.tier,
    upgradeCosts:(HC.tuning && HC.tuning.equipment
      && HC.tuning.equipment.upgrade_cost_gold_by_level) || [0,20,40,70,110,160],
    bag:bag, dropPerRun:s1351_stageDrops(farm), matSource:matSource });
  scene.row('XP needed: ' + calc.xpNeed,
    calc.xpRuns + ' runs of stage ' + farm.id + ' (best cleared XP/energy, '
    + 'XP split across ' + partySize + ' heroes)',
    'Go ' + farm.id, function(){
      tryEnterStage(scene, farm.id, { skipStory:true });
    });
  scene.row('Gold needed: ' + calc.goldNeed,
    'You have ' + (save.gold || 0) + ' gold · gear upgrades + modifications',
    calc.goldNeed <= (save.gold || 0) ? 'Covered' : 'Short',
    function(){ uiToast(scene, calc.goldNeed <= (save.gold || 0)
      ? 'Gold is covered' : 'Farm gold on any cleared stage'); });
  if (calc.talentShort > 0)
    scene.row('Talent points short: ' + calc.talentShort,
      'Earn points from boss clears (+2), achievements (1 per 5) and '
      + 'cleared stages (1 per 10) — about ' + (calc.talentShort * 10)
      + ' more stage clears at worst', 'Info', function(){
        uiToast(scene, 'Talent points come from progress, not farming one stage');
      });
  else if (st.talentNodes > bought)
    scene.row('Talent target reachable', pointsHave + ' points in hand, '
      + pointsNeed + ' needed', 'Covered', function(){});
  if (!gear.length)
    scene.note('No equipment on this hero yet — equip pieces to plan tier costs.');
  calc.mats.forEach(function(m){
    var src = matSource[m.id];
    scene.row(S1351_MAT_NAMES[m.id] + ': need ' + m.need + ', bag ' + m.have,
      m.short <= 0 ? 'Covered by your bag'
        : 'Short ' + m.short + (m.shortAfterFarm < m.short
            ? ' (' + m.shortAfterFarm + ' after XP farming)' : '')
          + ' · source stage ' + (m.stage || '?') + ' (+' + m.perRun
          + '/win, deterministic)' + (src && !src.cleared ? ' · not cleared yet' : ''),
      m.stage ? 'Go ' + m.stage : null,
      m.stage ? function(){ tryEnterStage(scene, m.stage, { skipStory:true }); }
        : null, false, 'emoji-' + m.id);
  });
  scene.row('Total farming: ~' + calc.totalRuns + ' runs, ~' + calc.totalEnergy + ' energy',
    'Casual (150/day): about ' + calc.casualDays[0] + '-' + calc.casualDays[1]
    + ' days · Push (cap + regen, ~390/day): about ' + calc.pushDays[0]
    + '-' + calc.pushDays[1] + ' days · estimate +-20%',
    'Info', function(){
      uiToast(scene, 'Estimate only — drops here are deterministic, your pace is not');
    }, false, 'crown-mode-planner');
}

/* ---------- 2. Palace Portrait Studio ---------- */
var S1351_STUDIO_BGS = [
  { id:'tavern', name:'Thorn Tavern', price:0, top:'#3a2417', bottom:'#17100b' },
  { id:'academy', name:'Dawn Academy', price:0, top:'#2c2a3d', bottom:'#12101c' },
  { id:'ember', name:'Ember Fields', price:120, top:'#472016', bottom:'#1c0d08' },
  { id:'frost', name:'Frost Court', price:180, top:'#1d2f45', bottom:'#0b1220' },
  { id:'abyss', name:'Abyss Gate', price:240, top:'#2a1d47', bottom:'#100a20' },
  { id:'throne', name:'Hollow Throne', price:300, top:'#33204d', bottom:'#140c24' } ];
var S1351_STUDIO_POSES = [
  { id:'portrait', name:'Portrait', path:function(id){
      return (typeof MAIN_HEROES !== 'undefined' && (MAIN_HEROES.includes(id) || id === 'elara'))
        ? 'assets/heroes/' + id + '.webp'
        : 'assets/heroes-cut/' + id + '.webp'; } },
  { id:'figure', name:'Battle figure', path:function(id){ return 'assets/battle-figures/' + id + '.webp'; } },
  { id:'ultimate', name:'Ultimate frame', path:function(id){ return 'assets/ult-half/' + id + '.webp'; } } ];
var S1351_STUDIO_FRAMES = [
  { id:'gold', name:'Antique gold', color:'#c9a24d' },
  { id:'violet', name:'Void violet', color:'#8f7bff' },
  { id:'ivory', name:'Ivory court', color:'#e8dcc0' },
  { id:'none', name:'No frame', color:null } ];
function s1351_studioExport(scene, st, bg, ownedBg){
  if (!ownedBg){
    uiToast(scene, bg.name + ' is a locked preview — own it to export');
    return;
  }
  var pose = S1351_STUDIO_POSES.find(function(p){ return p.id === st.pose; })
    || S1351_STUDIO_POSES[0];
  var frame = S1351_STUDIO_FRAMES.find(function(f){ return f.id === st.frame; })
    || S1351_STUDIO_FRAMES[0];
  var hero = (typeof heroDef === 'function') ? heroDef(st.hero) : null;
  var img = new Image();
  img.onload = function(){
    try {
      var cv = document.createElement('canvas');
      cv.width = 1080; cv.height = 1350;
      var ctx = cv.getContext('2d');
      var grad = ctx.createLinearGradient(0, 0, 0, 1350);
      grad.addColorStop(0, bg.top); grad.addColorStop(1, bg.bottom);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1350);
      /* owned lobby background texture, if the game has it loaded */
      var bgKey = 'lobby-bg-' + bg.id;
      if (scene.textures && scene.textures.exists(bgKey)){
        var src = scene.textures.get(bgKey).getSourceImage();
        var sc = Math.max(1080 / src.width, 1350 / src.height);
        ctx.drawImage(src, (1080 - src.width * sc) / 2,
          (1350 - src.height * sc) / 2, src.width * sc, src.height * sc);
        ctx.fillStyle = 'rgba(10,8,16,0.25)'; ctx.fillRect(0, 0, 1080, 1350);
      }
      var hs = Math.min(980 / img.width, 1080 / img.height);
      ctx.drawImage(img, (1080 - img.width * hs) / 2,
        1150 - img.height * hs, img.width * hs, img.height * hs);
      if (frame.color){
        ctx.strokeStyle = frame.color; ctx.lineWidth = 10;
        ctx.strokeRect(28, 28, 1024, 1294);
        ctx.lineWidth = 3; ctx.strokeRect(52, 52, 976, 1246);
      }
      /* name plate at the bottom — never over the face, no personal data */
      ctx.fillStyle = 'rgba(10,8,16,0.72)'; ctx.fillRect(0, 1150, 1080, 200);
      ctx.fillStyle = '#f2e8d5'; ctx.textAlign = 'center';
      ctx.font = 'bold 64px Georgia, serif';
      ctx.fillText(hero ? hero.name : st.hero, 540, 1232);
      ctx.font = '34px Georgia, serif'; ctx.fillStyle = '#c9a24d';
      ctx.fillText((hero ? hero.rarity + ' ' + hero.class + ' · ' : '')
        + 'Hollow Crown', 540, 1290);
      /* Fix B: overlay Share/Download/Copy/long-press dari tap
         langsung; exports hanya naik bila benar tersimpan/dibagikan,
         bukan saat a.click() yang di HP bisa diabaikan diam-diam. */
      var openOverlay = function(blob){
        hcPngOverlay(scene, blob, 'hollow-crown-' + st.hero + '.png', {
          title: 'Export PNG 1080x1350',
          onSaved: function(){
            st.exports = (st.exports || 0) + 1; persist();
            uiToast(scene, 'Portrait exported: 1080x1350 PNG');
          },
          onClose: function(){ scene.scene.restart({ mode:'studio' }); }
        });
      };
      if (cv.toBlob){
        cv.toBlob(function(blob){
          if (!blob){ /* gate 82: never fail silently */
            try { openOverlay(hcDataUrlToBlob(cv.toDataURL('image/png'))); }
            catch(e){ uiToast(scene, 'Export failed on this browser'); }
            return;
          }
          openOverlay(blob);
        }, 'image/png');
      } else {
        try { openOverlay(hcDataUrlToBlob(cv.toDataURL('image/png'))); }
        catch(e){ uiToast(scene, 'Export failed on this browser'); }
      }
    } catch (e){
      uiToast(scene, 'Export failed: ' + (e && e.message ? e.message : 'canvas blocked'));
    }
  };
  img.onerror = function(){
    uiToast(scene, 'Hero art for this pose is not downloaded yet — try Portrait pose');
  };
  img.src = pose.path(st.hero);
}
function s1351_studioFallback(cv){
  try { hcPngOverlay(null, hcDataUrlToBlob(cv.toDataURL('image/png')), 'hollow-crown-portrait.png', { title: 'Save PNG' }); }
  catch(e){}
}
function s1351_modeStudio(scene, W, H){
  var c = s1351_state(), st = c.studio1351;
  var owned = s1351_ownedIds();
  if (!owned.length){ scene.note('Summon a hero first — the studio needs an owned hero.'); return; }
  if (owned.indexOf(st.hero) < 0) st.hero = owned[0];
  var ownedBgs = (HC.save.lobbyBgOwned && HC.save.lobbyBgOwned.length)
    ? HC.save.lobbyBgOwned : ['tavern', 'academy'];
  var bg = S1351_STUDIO_BGS.find(function(b){ return b.id === st.bg; })
    || S1351_STUDIO_BGS[0];
  var ownedBg = ownedBgs.indexOf(bg.id) >= 0;
  var pose = S1351_STUDIO_POSES.find(function(p){ return p.id === st.pose; })
    || S1351_STUDIO_POSES[0];
  var frame = S1351_STUDIO_FRAMES.find(function(f){ return f.id === st.frame; })
    || S1351_STUDIO_FRAMES[0];
  scene.note('Compose a 1080x1350 portrait card. Locked backgrounds can be '
    + 'previewed, not exported. No account data is baked into the image.');
  if (scene.textures && scene.textures.exists('portrait-' + st.hero)){
    var im = scene.add.image(W / 2, scene._y + 92, 'portrait-' + st.hero);
    im.setScale(Math.min(180 / im.width, 180 / im.height));
    scene._y += 196;
  }
  scene.row(s1351_heroName(st.hero), 'Owned hero · tap Change to cycle',
    'Change', function(){
      st.hero = s1351_cycle(owned, st.hero); persist();
      scene.scene.restart({ mode:'studio' });
    }, false, 'crown-mode-studio');
  scene.row('Background: ' + bg.name,
    ownedBg ? 'Owned' : 'Locked preview — ' + bg.price + ' gems in the lobby picker',
    'Change', function(){
      st.bg = s1351_cycle(S1351_STUDIO_BGS.map(function(b){ return b.id; }), st.bg);
      persist(); scene.scene.restart({ mode:'studio' });
    });
  scene.row('Pose: ' + pose.name, 'Portrait / battle figure / ultimate frame',
    'Change', function(){
      st.pose = s1351_cycle(S1351_STUDIO_POSES.map(function(p){ return p.id; }), st.pose);
      persist(); scene.scene.restart({ mode:'studio' });
    });
  scene.row('Frame: ' + frame.name, 'Dark-fantasy card frame',
    'Change', function(){
      st.frame = s1351_cycle(S1351_STUDIO_FRAMES.map(function(f){ return f.id; }), st.frame);
      persist(); scene.scene.restart({ mode:'studio' });
    });
  scene.row('Export PNG 1080x1350',
    ownedBg ? 'Downloads a PNG card · exports so far: ' + (st.exports || 0)
      : 'Locked background — preview only until owned',
    ownedBg ? 'Export' : 'Locked',
    function(){ s1351_studioExport(scene, st, bg, ownedBg); }, !ownedBg,
    'crown-mode-studio');
}

/* ---------- 3. Substat Reforge (modification) ---------- */
function s1351_modeReforge(scene, W, H){
  var c = s1351_state(), st = c.reforge1351, save = HC.save;
  scene.note('Modification rerolls the VALUE of the one substat on a maxed '
    + '(+5) SR/SSR/UR piece. Other stats stay locked. Material is spent on '
    + 'the roll; you then accept or reject the result. Limit '
    + S1351_REFORGE_LIMIT + ' rolls per piece. After ' + S1351_REFORGE_PITY
    + ' rolls without improvement, the next roll is guaranteed in the '
    + 'upper third of the range.');
  var eligible = (save.gearInv || []).filter(function(inst){
    var def = (typeof gearDef === 'function') ? gearDef(inst.id) : null;
    return def && S1351_MODIFY_COST[def.rarity] && (inst.lvl || 0) >= 5 && inst.sub;
  });
  if (!eligible.length){
    scene.note('No eligible piece yet. You need SR/SSR/UR equipment at +5 '
      + 'with a substat — get the first substat from the normal reforge '
      + 'in Equipment, then come back.');
    return;
  }
  var inst = eligible.find(function(g){ return g.uid === st.selUid; }) || eligible[0];
  st.selUid = inst.uid;
  var def = gearDef(inst.id);
  var piece = st.pieces[inst.uid] || (st.pieces[inst.uid] = { n:0, fail:0, pending:null });
  var holder = Object.keys(save.equipped || {}).find(function(hid){
    return Object.values(save.equipped[hid] || {}).indexOf(inst.uid) >= 0; });
  scene.row(((typeof gearName === 'function') ? gearName(def) : def.id)
      + ' +' + inst.lvl + ' (' + def.rarity + ')',
    'Substat: ' + s1351_subText(inst.sub) + ' · range '
    + (S1351_SUB_RANGES[def.rarity][inst.sub.id] || []).join('-')
    + (holder ? ' · worn by ' + s1351_heroName(holder) : ' · in bag')
    + ' · rolls used ' + piece.n + '/' + S1351_REFORGE_LIMIT,
    eligible.length > 1 ? 'Next piece' : 'Only piece', function(){
      var uids = eligible.map(function(g){ return g.uid; });
      st.selUid = s1351_cycle(uids, st.selUid); persist();
      scene.scene.restart({ mode:'reforge' });
    }, eligible.length <= 1, 'crown-mode-reforge');
  if (piece.pending){
    var p = piece.pending;
    scene.row('Current: ' + s1351_subText(inst.sub),
      'Kept if you reject — material already spent', null, null);
    scene.row('New roll: ' + s1351_subText(p.sub)
        + (p.guaranteed ? ' (upper-range guarantee)' : ''),
      p.sub.value > inst.sub.value ? 'Improvement'
        : p.sub.value === inst.sub.value ? 'Same value' : 'Worse — reject is free',
      null, null);
    scene.row('Accept new substat', 'Replaces ' + s1351_subText(inst.sub)
        + ' with ' + s1351_subText(p.sub), 'Accept', function(){
        inst.sub = { id:p.sub.id, value:p.sub.value };
        piece.pending = null; persist();
        uiToast(scene, 'Substat updated: ' + s1351_subText(inst.sub));
        scene.scene.restart({ mode:'reforge' });
      });
    scene.row('Reject new substat', 'Keep ' + s1351_subText(inst.sub)
        + ' · spent material is not refunded', 'Reject', function(){
        piece.pending = null; persist();
        uiToast(scene, 'Kept ' + s1351_subText(inst.sub));
        scene.scene.restart({ mode:'reforge' });
      });
    return;
  }
  var cost = S1351_MODIFY_COST[def.rarity];
  var costText = cost.gold + ' gold + ' + Object.keys(cost.materials).map(function(m){
    var have = (typeof materialCount === 'function') ? materialCount(m)
      : ((save.materials || {})[m] || 0);
    return S1351_MAT_NAMES[m] + ' ' + have + '/' + cost.materials[m];
  }).join(' · ');
  var afford = (save.gold || 0) >= cost.gold && Object.keys(cost.materials)
    .every(function(m){
      var have = (typeof materialCount === 'function') ? materialCount(m)
        : ((save.materials || {})[m] || 0);
      return have >= cost.materials[m];
    });
  var left = S1351_REFORGE_LIMIT - piece.n;
  var pityNext = piece.fail >= S1351_REFORGE_PITY;
  scene.row('Modify substat value',
    costText + ' · rolls left ' + left + ' · fail streak ' + piece.fail
    + (pityNext ? ' · NEXT ROLL GUARANTEED UPPER RANGE' : ''),
    left <= 0 ? 'Limit reached' : afford ? 'Roll' : 'Need material',
    function(){
      if (left <= 0){ uiToast(scene, 'This piece reached its modification limit'); return; }
      if (!afford){ uiToast(scene, 'Not enough rare material — farm its chapter stage'); return; }
      save.gold -= cost.gold;
      Object.keys(cost.materials).forEach(function(m){
        save.materials[m] = ((save.materials || {})[m] || 0) - cost.materials[m];
      });
      var roll = s1351_modifyRoll(def.rarity, inst.sub.id, piece.fail);
      piece.n++;
      if (roll.value > inst.sub.value) piece.fail = 0; else piece.fail++;
      piece.pending = { sub:{ id:roll.id, value:roll.value },
        guaranteed:roll.guaranteed };
      if (save.stats) save.stats.reforges = (save.stats.reforges || 0) + 1;
      persist();
      uiToast(scene, 'Rolled ' + s1351_subText(piece.pending.sub)
        + ' — accept or reject');
      scene.scene.restart({ mode:'reforge' });
    }, left <= 0 || !afford, 'crown-mode-reforge');
  scene.note('Modification gems are never sold for gems — rare material '
    + 'comes from Hunt/raid/stage farming only.');
}

/* ---------- 4. Battle Replay Code + arena defence log ---------- */
function s1351_replayPayload(stageId, teamIds, seed){
  var st = s1351_stageList().find(function(s){ return s.id === stageId; });
  var foes = ((st && st.enemies) || ['slime', 'wolf']).map(function(id){
    return s1351_enemyUnit(id, 1); });
  var sim = s1351_simBattle(teamIds.map(s1351_heroUnit), foes, seed, {});
  return { payload:{ v:S1351_REPLAY_VERSION, build:S1351_REPLAY_BUILD,
      seed:seed, stage:stageId, team:teamIds, actions:sim.actions,
      result:{ win:sim.win, turns:sim.turns, hpPct:sim.hpPct, hash:sim.hash } },
    sim:sim };
}
function s1351_modeReplay(scene, W, H){
  var c = s1351_state(), st = c.replay1351;
  var team = s1351_teamIds();
  var stages = s1351_stageList().filter(function(s){ return !s.boss; });
  if (!st.stage || !stages.find(function(s){ return s.id === st.stage; }))
    st.stage = stages[0] ? stages[0].id : '1-1';
  scene.note('A replay code carries seed + semantic actions + version + '
    + 'checksum (never video). Battles here are a deterministic local '
    + 'simulation of your formation — same code always replays the same '
    + 'result. Codes from another version are refused, not mis-played.');
  scene.row('Formation: ' + team.map(s1351_heroName).join(', '),
    'Stage for the code: ' + st.stage, 'Change stage', function(){
      st.stage = s1351_cycle(stages.map(function(s){ return s.id; }), st.stage);
      persist(); scene.scene.restart({ mode:'replay' });
    }, false, 'crown-mode-replay');
  scene.row('Create replay code',
    st.lastCode ? 'Last code is saved below' : 'From current formation + stage',
    'Create', function(){
      var seed = s1351_hash(team.join(',') + ':' + st.stage + ':'
        + s1351_resetDateKey() + ':' + Math.floor(Math.random() * 1e9));
      var made = s1351_replayPayload(st.stage, team, seed);
      st.lastCode = s1351_replayEncode(made.payload);
      st.lastSummary = made.sim.perHero;
      st.lastResult = made.payload.result;
      persist();
      uiToast(scene, 'Replay code created (' + (made.sim.win ? 'win' : 'loss')
        + ', ' + made.sim.turns + ' turns, simulation)');
      scene.scene.restart({ mode:'replay' });
    });
  if (st.lastCode){
    scene.note(st.lastCode);
    scene.row('Copy replay code', 'Clipboard with manual fallback',
      'Copy', function(){ s1351_copy(scene, st.lastCode); });
    if (st.lastResult)
      scene.row('Last simulation: ' + (st.lastResult.win ? 'Victory' : 'Defeat'),
        st.lastResult.turns + ' turns · party HP ' + st.lastResult.hpPct
        + '% · state hash ' + st.lastResult.hash, null, null);
    s1351_summaryRows(scene, st.lastSummary);
  }
  scene.row('Paste a replay code', 'Version and checksum are validated first',
    'Paste', function(){
      var input = (typeof window !== 'undefined' && window.prompt)
        ? window.prompt('Paste replay code') : '';
      if (!input){ uiToast(scene, 'No code pasted'); return; }
      var dec = s1351_replayDecode(input);
      if (!dec.ok){ uiToast(scene, 'Invalid code: ' + dec.err); return; }
      var p = dec.payload;
      var missing = p.team.filter(function(id){ return !HC.save.owned[id]; });
      var made = s1351_replayPayload(p.stage, p.team, p.seed);
      var match = made.sim.hash === (p.result && p.result.hash)
        && made.sim.actions.join('|') === p.actions.join('|');
      st.lastCode = input.trim();
      st.lastSummary = made.sim.perHero;
      st.lastResult = made.payload.result;
      persist();
      uiToast(scene, match
        ? 'Replay verified: identical result (' + made.sim.turns + ' turns)'
          + (missing.length ? ' · heroes not owned: ' + missing.join(', ') : '')
        : 'Replay diverged from its code — balance or roster changed');
      scene.scene.restart({ mode:'replay' });
    });
  /* simulated arena defence log, labelled */
  var defense = ((HC.save.arena || {}).defense || team)
    .filter(function(id){ return HC.save.owned[id]; });
  if (!defense.length) defense = team;
  scene.row('Arena defence log (simulated)',
    'No server yet — attackers are simulated from today\'s seed against '
    + defense.map(s1351_heroName).join(', '),
    'Refresh', function(){
      var daySeed = s1351_dailySeed(s1351_resetDateKey());
      var names = ['Thorn Rival', 'Ember Duelist', 'Frost Challenger',
        'Void Raider', 'Dawn Knight'];
      st.defenseLog = names.slice(0, 3).map(function(name, i){
        var seed = s1351_hash('defense:' + daySeed + ':' + i);
        var rng = s1351_rng(seed);
        var pool = s1351_ownedIds();
        var attackers = [];
        for (var k = 0; k < Math.min(4, pool.length); k++)
          attackers.push(pool[Math.floor(rng() * pool.length)]);
        var sim = s1351_simBattle(attackers.map(s1351_heroUnit),
          defense.map(function(id){
            var u = s1351_heroUnit(id);
            return { id:id, name:u.name, hp:u.hp, atk:u.atk, def:u.def, spd:u.spd };
          }), seed, {});
        var code = s1351_replayEncode({ v:S1351_REPLAY_VERSION,
          build:S1351_REPLAY_BUILD, seed:seed, stage:'ARENA-DEF',
          team:attackers, actions:sim.actions,
          result:{ win:sim.win, turns:sim.turns, hpPct:sim.hpPct, hash:sim.hash } });
        return { name:name, attackers:attackers, held:!sim.win,
          turns:sim.turns, code:code,
          dmg:sim.perHero.reduce(function(a, p){ return a + p.dmg; }, 0),
          heal:sim.perHero.reduce(function(a, p){ return a + p.heal; }, 0) };
      });
      persist(); scene.scene.restart({ mode:'replay' });
    }, false, 'crown-mode-replay');
  (st.defenseLog || []).forEach(function(log){
    scene.row(log.name + ' — ' + (log.held ? 'defence held' : 'defence broken')
        + ' (simulated)',
      log.attackers.map(s1351_heroName).join(', ') + ' · ' + log.turns
      + ' turns · attacker damage ' + log.dmg + ' · heal ' + log.heal,
      'Copy code', function(){ s1351_copy(scene, log.code); });
  });
}

/* ---------- 5. Daily Seed Challenge ---------- */
function s1351_modeSeedDaily(scene, W, H){
  var c = s1351_state(), st = c.seed1351;
  var dateKey = s1351_resetDateKey();
  var daily = s1351_dailyChallenge(dateKey);
  var team = s1351_teamIds();
  var cp = (typeof partyCP === 'function') ? partyCP() : 0;
  var bracket = s1351_cpBracket(cp);
  var today = st.history[dateKey] || { best:0, attempts:0, win:false };
  scene.note('Seed ' + daily.seed + ' for ' + dateKey + ' (WIB reset). '
    + 'Every player faces the same enemies and mutator today; enemy stats '
    + 'scale to your CP bracket. No energy, no paid extra attempts — '
    + 'best score counts. Board below is local to this device only.');
  scene.row('Enemies: ' + daily.enemies.map(function(id){
      var e = s1351_enemyUnit(id, bracket.scale); return e.name; }).join(', '),
    'Mutator: ' + daily.mutator.name + ' — ' + daily.mutator.desc,
    null, null, false, 'crown-mode-seeddaily');
  scene.row(bracket.name, 'Party CP ' + cp + ' · enemy scale x' + bracket.scale
    + ' · your roster, no borrowed heroes', null, null);
  scene.row('Today: best ' + today.best + ' · attempts ' + today.attempts
      + (today.win ? ' · cleared' : ''),
    'Score = 1000 win + 40 per turn under 30 + 5 per party HP % left; '
    + 'a loss scores by enemy HP removed',
    'Challenge', function(){
      var foes = daily.enemies.map(function(id){
        return s1351_enemyUnit(id, bracket.scale); });
      var sim = s1351_simBattle(team.map(s1351_heroUnit), foes,
        daily.seed ^ s1351_hash(team.join(',')), daily.mutator);
      var score = sim.win
        ? 1000 + Math.max(0, 30 - sim.turns) * 40 + sim.hpPct * 5
        : Math.round((100 - sim.foeHpPct) * 5);
      var entry = st.history[dateKey]
        || (st.history[dateKey] = { best:0, attempts:0, win:false });
      entry.attempts++;
      entry.best = Math.max(entry.best, score);
      entry.win = entry.win || sim.win;
      entry.last = { win:sim.win, turns:sim.turns, hpPct:sim.hpPct,
        score:score, perHero:sim.perHero };
      var reward = '';
      if (sim.win && !st.claimed[dateKey]){
        st.claimed[dateKey] = true;
        HC.save.materials = HC.save.materials || {};
        HC.save.materials['dawn-ore'] = (HC.save.materials['dawn-ore'] || 0) + 3;
        reward = ' · first clear today: +3 Dawn Ore';
      }
      persist();
      uiToast(scene, (sim.win ? 'Victory' : 'Defeat') + ' — score ' + score
        + ' in ' + sim.turns + ' turns (simulation)' + reward);
      scene.scene.restart({ mode:'seeddaily' });
    }, false, 'crown-mode-seeddaily');
  if (today.last){
    scene.row('Last attempt: ' + (today.last.win ? 'Victory' : 'Defeat'),
      today.last.turns + ' turns · party HP ' + today.last.hpPct
      + '% · score ' + today.last.score, null, null);
    s1351_summaryRows(scene, today.last.perHero);
  }
  scene.note('Local board — your daily bests this week (not a global ranking):');
  var days = Object.keys(st.history).sort().slice(-7).reverse();
  if (!days.length) scene.note('No attempts yet this week.');
  days.forEach(function(d){
    var e = st.history[d];
    scene.row(d + (d === dateKey ? ' (today)' : ''),
      'Best ' + e.best + ' · attempts ' + e.attempts
      + (e.win ? ' · cleared' : ' · not cleared'), null, null);
  });
  var weekBest = days.reduce(function(a, d){
    return Math.max(a, st.history[d].best || 0); }, 0);
  scene.row('Weekly local best: ' + weekBest,
    'Resets with the WIB date seed · moving the phone clock only changes '
    + 'your own local board, rewards stay small', null, null);
}

var CROWN15_1351 = {
  defaults: {
    planner1351: { hero:'', lvl:10, talentNodes:0, tier:5 },
    studio1351: { hero:'', bg:'tavern', pose:'portrait', frame:'gold', exports:0 },
    reforge1351: { selUid:0, pieces:{} },
    replay1351: { stage:'', lastCode:'', lastSummary:null, defenseLog:[] },
    seed1351: { history:{}, claimed:{} }
  },
  titles: { planner:'Build Planner', studio:'Palace Portrait Studio',
    reforge:'Substat Reforge', replay:'Battle Replay Code',
    seeddaily:'Daily Seed Challenge' },
  home: [
    ['planner', 'Build Planner',
      'Target level/talent/gear tier -> material shortage, farm stage, energy and days'],
    ['studio', 'Palace Portrait Studio',
      'Owned hero + background + pose + frame -> export a 1080x1350 PNG card'],
    ['reforge', 'Substat Reforge',
      'Reroll one substat value on a +5 SR/SSR/UR piece, accept or reject'],
    ['replay', 'Battle Replay Code',
      'Seed + actions + version + checksum code, plus simulated arena defence log'],
    ['seeddaily', 'Daily Seed Challenge',
      'Same seeded enemies and mutator for everyone today, no energy, local board']
  ],
  modes: {
    planner: s1351_modePlanner,
    studio: s1351_modeStudio,
    reforge: s1351_modeReforge,
    replay: s1351_modeReplay,
    seeddaily: s1351_modeSeedDaily
  }
};

if (typeof module !== 'undefined' && module.exports){
  module.exports = { CROWN15_1351:CROWN15_1351, s1351_hash:s1351_hash,
    s1351_rng:s1351_rng, s1351_replayEncode:s1351_replayEncode,
    s1351_replayDecode:s1351_replayDecode, s1351_dailySeed:s1351_dailySeed,
    s1351_dailyChallenge:s1351_dailyChallenge, s1351_resetDateKey:s1351_resetDateKey,
    s1351_cpBracket:s1351_cpBracket, s1351_modifyRoll:s1351_modifyRoll,
    s1351_plannerCalc:s1351_plannerCalc, s1351_simBattle:s1351_simBattle };
}

/* Scan 14:51 — 5 usulan: Crown Tactics Board, Palace Mailbox,
   Equipment Wardrobe, Tower of Three Squads, Forge Queue.
   Fragment ditempel parent sesudah class CrownScene; integrasi
   (defaults/titles/home/modes + preload ikon crown-mode-*) di parent.
   Ikon: assets/crown-icons/mode-{tactics,mailbox,wardrobe,tower3,forgequeue}.webp
   Semua label jujur: simulasi taktik di layar, surat lokal, kosmetik
   tanpa power, timer jam perangkat. Inggris default, tanpa emoji. */

function s1451_c(){
  const c = crownEnsure();
  if (!c.tacticsBoard) c.tacticsBoard = { cleared:{}, fails:{}, hints:{} };
  if (!c.palaceMail) c.palaceMail = { seeded:'', archiveRead:{} };
  if (!c.wardrobe) c.wardrobe = { registered:{}, look:{} };
  if (!c.tower3) c.tower3 = { squads:[[],[],[]], cleared:{}, missions:{}, run:null };
  if (!c.forgeQueue) c.forgeQueue = { jobs:[], claimedDate:'', claimedToday:0, seq:1 };
  return c;
}
function s1451_icon(scene, name){
  const k = 'crown-mode-' + name;
  return (scene.textures && scene.textures.exists(k)) ? k : null;
}
function s1451_restart(scene, data){ scene.scene.restart(data); }

/* ================= 1. Crown Tactics Board =================
   Puzzle roster tetap ternormalkan (hero ditentukan game, termasuk
   yang belum dimiliki; level/equip tidak berpengaruh). Simulasi
   battle taktik deterministik di layar: urutan aksi, posisi
   depan/belakang, skill ber-cooldown. Ulang tanpa energy, hadiah
   pertama saja, petunjuk gratis sesudah 3 gagal. */
const S1451_CLASS_STAT = {
  Guardian:{ hp:340, atk:34, melee:true }, Mage:{ hp:200, atk:58, melee:false },
  Healer:{ hp:220, atk:30, melee:false }, Rogue:{ hp:230, atk:54, melee:true },
  Attacker:{ hp:250, atk:52, melee:true }, Swordsman:{ hp:260, atk:50, melee:true },
  Support:{ hp:230, atk:36, melee:false }, Debuffer:{ hp:210, atk:46, melee:false },
  Cleric:{ hp:220, atk:30, melee:false }
};
const S1451_PUZZLES = [
  { id:'t1', name:'First Drill: Two Thorn Sentinels', roster:['Guardian','Mage','Healer'],
    foes:[{ name:'Thorn Sentinel', hp:170, atk:24 }, { name:'Thorn Sentinel', hp:150, atk:22 }],
    goal:{ type:'rounds', n:4 }, goalText:'Win within 4 rounds',
    hint:'The Mage skill hits both sentinels. Strike focus also works — several paths win.',
    hint2:'Round 1 Mage skill, then focus strikes on the weaker sentinel. Guard the Guardian only if a hero drops low.' },
  { id:'t2', name:'Kill the Hexer First', roster:['Rogue','Mage','Support'],
    foes:[{ name:'Thorn Hexer', hp:190, atk:30, priority:true }, { name:'Thorn Brute', hp:300, atk:26 }],
    goal:{ type:'priority', n:4 }, goalText:'The Hexer must fall first, within 4 rounds',
    hint:'Every strike goes to the Hexer until it falls. The Support buff makes the Rogue skill lethal.',
    hint2:'Buff round 1, Rogue skill on the Hexer round 2, Mage skill cleans up. Do not split damage.' },
  { id:'t3', name:'Nobody Falls', roster:['Guardian','Healer','Attacker','Mage'],
    foes:[{ name:'Ember Hound', hp:220, atk:38 }, { name:'Ember Hound', hp:220, atk:38 },
          { name:'Ember Alpha', hp:340, atk:44, boss:true }],
    goal:{ type:'nodeath', n:8 }, goalText:'Win with no ally defeated (max 8 rounds)',
    hint:'The Alpha breathes on everyone every 3rd round. Guard or heal before round 3 and 6.',
    hint2:'Keep the Healer in back, heal the lowest ally, and burn one Hound down before the first breath.' },
  { id:'t4', name:'Back Line Lesson', roster:['Guardian','Rogue','Mage'],
    foes:[{ name:'Frost Revenant', hp:260, atk:40 }, { name:'Frost Revenant', hp:260, atk:40 }],
    goal:{ type:'rounds', n:5 }, goalText:'Win within 5 rounds',
    hint:'Melee heroes lose strike power from the back line; the Mage does not. Position is a choice, not a rule.',
    hint2:'Guardian front soaking hits, Rogue front for full strikes, Mage back. Skill on cooldown, strikes focused.' },
  { id:'t5', name:'The Warden and the Bell', roster:['Attacker','Support','Healer','Debuffer'],
    foes:[{ name:'Bell Warden', hp:520, atk:42, boss:true, priority:true },
          { name:'Bell Acolyte', hp:180, atk:28 }, { name:'Bell Acolyte', hp:180, atk:28 }],
    goal:{ type:'priority', n:7 }, goalText:'The Bell Warden must fall first, within 7 rounds',
    hint:'Area skills are a trap here: an Acolyte falling first fails the drill. Single-target everything.',
    hint2:'Buff, then every skill and strike into the Warden. Heal through the bell tolls on rounds 3 and 6.' },
  { id:'t6', name:'Glass Cannon Drill', roster:['Mage','Rogue'],
    foes:[{ name:'Void Stalker', hp:300, atk:46 }, { name:'Void Stalker', hp:240, atk:42 }],
    goal:{ type:'rounds', n:4 }, goalText:'Win within 4 rounds with only 2 heroes',
    hint:'No healer, no tank: the drill is pure sequencing. Guard is a real option when a hero is about to fall.',
    hint2:'Mage skill first, Rogue skill on the weaker Stalker, then focus. Guard the Mage if both Stalkers live to round 3.' },
  { id:'t7', name:'Crown Examination', roster:['Guardian','Attacker','Mage','Healer'],
    foes:[{ name:'Hollow Examiner', hp:640, atk:48, boss:true },
          { name:'Thorn Sentinel', hp:240, atk:32 }, { name:'Thorn Sentinel', hp:240, atk:32 }],
    goal:{ type:'nodeath', n:9 }, goalText:'Win with no ally defeated (max 9 rounds)',
    hint:'Clear the Sentinels before the second exam toll, or guard through it. Both paths can pass.',
    hint2:'Area skill round 1, focus one Sentinel, heal before round 3 toll, then single-target the Examiner.' }
];
function s1451_tacticsHero(cls, used){
  const pool = (HC.heroes || []).filter(h => h.class === cls && !used[h.id]);
  const h = pool[0] || null;
  if (h) used[h.id] = true;
  const st = S1451_CLASS_STAT[cls] || S1451_CLASS_STAT.Attacker;
  return { id: h ? h.id : cls.toLowerCase(), name: h ? h.name : cls, cls: cls,
    hp: st.hp, max: st.hp, atk: st.atk, melee: st.melee,
    pos: (cls === 'Guardian' || cls === 'Attacker' || cls === 'Swordsman' || cls === 'Rogue') ? 'front' : 'back',
    cd: 0, guard: false, moved: false, buff: 0 };
}
function s1451_tacticsNew(puzzle){
  const used = {};
  return { pid: puzzle.id, round: 1, turn: 0, done: '', reason: '', firstKill: '',
    heroes: puzzle.roster.map(cls => s1451_tacticsHero(cls, used)),
    foes: puzzle.foes.map(f => ({ name: f.name, hp: f.hp, max: f.hp, atk: f.atk,
      priority: !!f.priority, boss: !!f.boss })),
    log: ['Drill started. Normalized roster — level and equipment do not matter here.'] };
}
function s1451_tacticsPuzzle(pid){
  return S1451_PUZZLES.find(p => p.id === pid) || S1451_PUZZLES[0];
}
function s1451_tacticsDaily(){
  const day = Math.floor(Date.parse(crownToday() + 'T00:00:00Z') / 86400000);
  return S1451_PUZZLES[Math.abs(day) % S1451_PUZZLES.length];
}
function s1451_tacticsDamage(sim, hero, foe, mult){
  let dmg = hero.atk * mult;
  if (hero.pos === 'back' && hero.melee) dmg *= 0.7;
  if (hero.buff > 0) dmg *= 1.3;
  dmg = Math.round(dmg);
  foe.hp = Math.max(0, foe.hp - dmg);
  if (foe.hp === 0 && !sim.firstKill) sim.firstKill = foe.name;
  return dmg;
}
function s1451_tacticsCheck(sim, puzzle){
  const foesAlive = sim.foes.some(f => f.hp > 0);
  const heroesAlive = sim.heroes.some(h => h.hp > 0);
  if (puzzle.goal.type === 'priority' && sim.firstKill &&
      !sim.foes.some(f => f.priority && f.name === sim.firstKill && f.hp === 0)){
    sim.done = 'fail'; sim.reason = sim.firstKill + ' fell first — the priority target had to fall first.';
    return;
  }
  if (!foesAlive){
    if (puzzle.goal.type === 'nodeath' && sim.heroes.some(h => h.hp <= 0)){
      sim.done = 'fail'; sim.reason = 'Victory, but an ally fell — the drill asked for nobody to fall.';
    } else if (sim.round > puzzle.goal.n){
      sim.done = 'fail'; sim.reason = 'Won in round ' + sim.round + ', past the ' + puzzle.goal.n + '-round target.';
    } else { sim.done = 'win'; sim.reason = 'Drill cleared in round ' + sim.round + '.'; }
    return;
  }
  if (!heroesAlive){ sim.done = 'fail'; sim.reason = 'The whole drill team fell.'; return; }
  if (puzzle.goal.type === 'nodeath' && sim.heroes.some(h => h.hp <= 0)){
    sim.done = 'fail'; sim.reason = 'An ally fell — the drill asked for nobody to fall.'; return;
  }
  if (sim.round > puzzle.goal.n){
    sim.done = 'fail'; sim.reason = 'Round ' + sim.round + ' — past the ' + puzzle.goal.n + '-round target.';
  }
}
/* Satu aksi hero aktif. action: {kind:'strike'|'skill'|'guard'|'move', target:foeIndex} */
function s1451_tacticsStep(sim, action){
  const puzzle = s1451_tacticsPuzzle(sim.pid);
  if (sim.done) return sim;
  const hero = sim.heroes[sim.turn];
  if (!hero || hero.hp <= 0){ s1451_tacticsAdvance(sim, puzzle); return sim; }
  if (action.kind === 'move'){
    if (!hero.moved){
      hero.pos = hero.pos === 'front' ? 'back' : 'front'; hero.moved = true;
      sim.log.push(hero.name + ' moves to the ' + hero.pos + ' line (free, once per round).');
    }
    return sim;
  }
  const foesAlive = sim.foes.map((f, i) => [f, i]).filter(([f]) => f.hp > 0);
  const target = (sim.foes[action.target] && sim.foes[action.target].hp > 0)
    ? sim.foes[action.target] : (foesAlive[0] && foesAlive[0][0]);
  if (action.kind === 'guard'){
    hero.guard = true;
    const heal = Math.round(hero.max * 0.05);
    hero.hp = Math.min(hero.max, hero.hp + heal);
    sim.log.push(hero.name + ' guards (damage halved, +' + heal + ' HP).');
  } else if (action.kind === 'skill' && hero.cd <= 0){
    hero.cd = 3;
    if (hero.cls === 'Mage' || hero.cls === 'Debuffer'){
      const parts = foesAlive.map(([f]) => f.name + ' -' + s1451_tacticsDamage(sim, hero, f, 1.3));
      sim.log.push(hero.name + ' skill hits all foes: ' + parts.join(', ') + '.');
    } else if (hero.cls === 'Healer' || hero.cls === 'Cleric'){
      const ally = sim.heroes.filter(h => h.hp > 0).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
      const heal = Math.min(ally.max - ally.hp, 95);
      ally.hp += heal;
      sim.log.push(hero.name + ' skill heals ' + ally.name + ' +' + heal + ' HP.');
    } else if (hero.cls === 'Guardian'){
      sim.heroes.forEach(h => { if (h.hp > 0) h.guard = true; });
      const dmg = target ? s1451_tacticsDamage(sim, hero, target, 0.8) : 0;
      sim.log.push(hero.name + ' skill shields the party and strikes ' + (target ? target.name : '') + ' -' + dmg + '.');
    } else if (hero.cls === 'Support'){
      sim.heroes.forEach(h => { if (h.hp > 0) h.buff = 2; });
      const dmg = target ? s1451_tacticsDamage(sim, hero, target, 0.6) : 0;
      sim.log.push(hero.name + ' skill buffs party ATK +30% (2 rounds), strikes -' + dmg + '.');
    } else {
      const dmg = target ? s1451_tacticsDamage(sim, hero, target, 2.2) : 0;
      sim.log.push(hero.name + ' skill strikes ' + (target ? target.name : '') + ' -' + dmg + '.');
    }
  } else if (target){
    const dmg = s1451_tacticsDamage(sim, hero, target, 1);
    sim.log.push(hero.name + ' strikes ' + target.name + ' -' + dmg + '.');
  }
  s1451_tacticsCheck(sim, puzzle);
  if (!sim.done) s1451_tacticsAdvance(sim, puzzle);
  return sim;
}
function s1451_tacticsAdvance(sim, puzzle){
  sim.turn++;
  while (sim.turn < sim.heroes.length && sim.heroes[sim.turn].hp <= 0) sim.turn++;
  if (sim.turn < sim.heroes.length) return;
  /* Fase musuh: deterministik, tanpa RNG. */
  for (const foe of sim.foes){
    if (foe.hp <= 0) continue;
    if (foe.boss && sim.round % 3 === 0){
      const parts = [];
      for (const h of sim.heroes){
        if (h.hp <= 0) continue;
        let dmg = Math.round(foe.atk * 0.6 * (h.pos === 'back' ? 0.5 : 1) * (h.guard ? 0.5 : 1));
        h.hp = Math.max(0, h.hp - dmg); parts.push(h.name + ' -' + dmg);
      }
      sim.log.push(foe.name + ' tolls the bell on everyone: ' + parts.join(', ') + '.');
    } else {
      const front = sim.heroes.filter(h => h.hp > 0 && h.pos === 'front');
      const pool = front.length ? front : sim.heroes.filter(h => h.hp > 0);
      if (!pool.length) break;
      const victim = pool.slice().sort((a, b) => a.hp - b.hp)[0];
      const dmg = Math.round(foe.atk * (victim.guard ? 0.5 : 1));
      victim.hp = Math.max(0, victim.hp - dmg);
      sim.log.push(foe.name + ' hits ' + victim.name + ' -' + dmg + (victim.guard ? ' (guarded)' : '') + '.');
    }
  }
  sim.heroes.forEach(h => { h.guard = false; h.moved = false;
    if (h.cd > 0) h.cd--; if (h.buff > 0) h.buff--; });
  sim.round++; sim.turn = 0;
  while (sim.turn < sim.heroes.length && sim.heroes[sim.turn].hp <= 0) sim.turn++;
  s1451_tacticsCheck(sim, puzzle);
}

/* ================= 2. Palace Mailbox =================
   Memakai save.mailbox existing (welcome/announce/arena: gems/gold/
   item/qty/claimed) — field baru ditambah, bukan struktur saingan:
   kind, materials{}, energy, gearId, sentAt, expiresAt, claimedAt.
   Klaim idempoten: claimed ditandai sebelum grant + persist. */
const S1451_MAIL_GEAR_CAP = 200;
function s1451_mailbox(){
  const c = s1451_c();
  if (!Array.isArray(HC.save.mailbox)){
    HC.save.mailbox = [
      { id:'welcome', kind:'system', title:'Welcome to Hollow Crown',
        body:'A starter gift for your journey in Eldoria.', gems:300, gold:5000, claimed:false },
      { id:'announce', kind:'announce', title:'Announcement: UR Summon',
        body:'The UR banner is now available in Summon.', gems:0, gold:10000, claimed:false }
    ];
  }
  if (!c.palaceMail.seeded){
    c.palaceMail.seeded = crownToday();
    const now = Date.now();
    HC.save.mailbox.unshift(
      { id:'palace-comp-1451', kind:'system', title:'Palace compensation',
        body:'For drills, towers and forge queues arriving late: diamonds, energy and Dawn Ore. Local system mail from the game on this device.',
        gems:50, gold:0, energy:30, materials:{ 'dawn-ore':5 },
        sentAt:now, expiresAt:now + 30 * 86400000, claimed:false },
      { id:'palace-news-1451', kind:'announce', title:'Palace notice: new wings open',
        body:'Crown Tactics Board, Equipment Wardrobe, Tower of Three Squads and the Forge Queue are open in Crown Chronicle. This is a local announcement, not a message from another player.',
        gems:0, gold:0, sentAt:now, expiresAt:0, claimed:false }
    );
    persist();
  }
  return HC.save.mailbox;
}
function s1451_mailAttachments(mail){
  const parts = [];
  if (mail.gems) parts.push(mail.gems + ' diamonds');
  if (mail.gold) parts.push(mail.gold + ' gold');
  if (mail.energy) parts.push(mail.energy + ' energy');
  for (const [id, qty] of Object.entries(mail.materials || {})) parts.push(qty + 'x ' + id);
  if (mail.item) parts.push((mail.qty || 1) + 'x ' + mail.item);
  if (mail.gearId) parts.push('gear: ' + mail.gearId);
  return parts.length ? parts.join(' · ') : 'No attachment';
}
function s1451_mailClaim(mail, now){
  now = now || Date.now();
  if (!mail) return { ok:false, reason:'missing' };
  if (mail.claimed) return { ok:false, reason:'already' };
  if (mail.expiresAt && now > mail.expiresAt) return { ok:false, reason:'expired' };
  const energyMax = (HC.tuning && HC.tuning.energy && HC.tuning.energy.max) || 150;
  if (mail.energy && (HC.save.energy || 0) + mail.energy > energyMax)
    return { ok:false, reason:'energy-full' };
  if (mail.gearId && (HC.save.gearInv || []).length >= S1451_MAIL_GEAR_CAP)
    return { ok:false, reason:'bag-full' };
  mail.claimed = true; mail.claimedAt = now;
  HC.save.gems = (HC.save.gems || 0) + (mail.gems || 0);
  HC.save.gold = (HC.save.gold || 0) + (mail.gold || 0);
  if (mail.energy) HC.save.energy = (HC.save.energy || 0) + mail.energy;
  if (!HC.save.materials) HC.save.materials = {};
  for (const [id, qty] of Object.entries(mail.materials || {}))
    HC.save.materials[id] = (HC.save.materials[id] || 0) + qty;
  if (mail.item){
    if (typeof grantItemV49 === 'function') grantItemV49(mail.item, mail.qty || 1);
    else { HC.save.items = HC.save.items || {};
      HC.save.items[mail.item] = (HC.save.items[mail.item] || 0) + (mail.qty || 1); }
  }
  if (mail.gearId){
    HC.save.gearInv = HC.save.gearInv || [];
    HC.save.gearInv.push({ uid: HC.save.gearUidSeq++, id: mail.gearId, lvl: 0 });
  }
  persist();
  return { ok:true };
}
function s1451_mailClaimAll(now){
  const out = { claimed:0, blocked:0, expired:0 };
  for (const mail of s1451_mailbox().slice()){
    if (mail.claimed) continue;
    const r = s1451_mailClaim(mail, now);
    if (r.ok) out.claimed++;
    else if (r.reason === 'expired') out.expired++;
    else if (r.reason !== 'already') out.blocked++;
  }
  return out;
}
function s1451_mailUnclaimed(now){
  now = now || Date.now();
  return s1451_mailbox().filter(m => !m.claimed && !(m.expiresAt && now > m.expiresAt)).length;
}

/* ================= 3. Equipment Wardrobe =================
   Transmog per slot: tampilan equip yang pernah dimiliki terdaftar
   permanen (scan gearInv + equipped tiap buka lemari). Stat/set/
   substat tetap equip asli, rarity asli selalu tampil, lepas gratis,
   kosmetik murni tanpa power koleksi. */
const S1451_SLOTS = ['weapon', 'armor', 'helm', 'acc'];
function s1451_gearDef(id){
  if (typeof gearDef === 'function') return gearDef(id);
  return ((HC.tuning && HC.tuning.equipment && HC.tuning.equipment.items) || [])
    .find(g => g.id === id);
}
function s1451_gearName(id){
  const d = s1451_gearDef(id);
  return d ? (d.name_en || d.name || id) : id;
}
function s1451_wardrobeRegister(){
  const c = s1451_c(), now = Date.now();
  for (const inst of (HC.save.gearInv || []))
    if (inst && inst.id && !c.wardrobe.registered[inst.id])
      c.wardrobe.registered[inst.id] = now;
  return c.wardrobe;
}
function s1451_wardrobeLooks(slot){
  const w = s1451_wardrobeRegister();
  return Object.keys(w.registered)
    .filter(id => { const d = s1451_gearDef(id); return d && d.slot === slot; })
    .sort();
}
function s1451_equippedGear(heroId, slot){
  const eq = (HC.save.equipped && HC.save.equipped[heroId]) || {};
  const inst = eq[slot] ? (HC.save.gearInv || []).find(g => g.uid === eq[slot]) : null;
  return inst || null;
}
/* Fix A: transmog BENAR dirender ke figur. Overlay ikon gear asli
   (assets/gear-v72, generate tool) dijangkar ke badan figur: helm di
   kepala, armor di dada, weapon di sisi senjata, acc di bahu lawan.
   Kosmetik murni: stat/rarity tetap equip asli. Mengembalikan container
   bernama wardrobe-look-<heroId> (anak: wardrobe-look-<heroId>-<slot>)
   atau null bila hero tanpa look. cx/feetY/figH = jangkar figur tampil;
   parent opsional (battle: container unit, koordinat lokal). */
function s1451_wardrobeLook(heroId){
  const c = (HC.save && HC.save.crown) || {};
  const look = (c.wardrobe && c.wardrobe.look && c.wardrobe.look[heroId]) || {};
  const out = {};
  for (const slot of S1451_SLOTS) if (look[slot]) out[slot] = look[slot];
  return out;
}
function s1451_wardrobeOverlays(scene, heroId, cx, feetY, figH, depth, flip, parent){
  const look = s1451_wardrobeLook(heroId);
  const slots = Object.keys(look);
  if (!slots.length || !scene || !scene.add) return null;
  const cont = scene.add.container(cx, feetY);
  cont.setName('wardrobe-look-' + heroId);
  if (depth != null && !parent) cont.setDepth(depth);
  const dir = flip ? -1 : 1;
  const anchor = { /* [dx/figH, dy/figH dari kaki, ukuran/figH, sudut] */
    helm:   [-0.03, -0.99, 0.135, 0],
    armor:  [0, -0.66, 0.21, 0],
    weapon: [0.24 * dir, -0.45, 0.30, -16 * dir],
    acc:    [-0.18 * dir, -0.78, 0.11, 0] };
  for (const slot of slots){
    const gearId = look[slot], a = anchor[slot];
    const key = 'gear-' + gearId;
    const addImg = () => {
      if (!cont.active || cont.getByName('wardrobe-look-' + heroId + '-' + slot)) return;
      const tex = scene.textures.exists(key) ? key
        : (typeof gearTextureKey === 'function' ? gearTextureKey(scene, gearId, slot) : null);
      if (!tex || !scene.textures.exists(tex)) return;
      const im = scene.add.image(a[0] * figH, a[1] * figH, tex);
      const sc = (a[2] * figH) / Math.max(im.width, im.height);
      im.setScale(sc); im.setAngle(a[3]); im.setAlpha(0.96);
      im.setName('wardrobe-look-' + heroId + '-' + slot);
      im.setData('gearId', gearId);
      cont.add(im);
    };
    if (scene.textures.exists(key)) addImg();
    else {
      /* Tekstur bisa sedang antre di loader scene lain (Boot deferred):
         antre sekali + poll sampai tiba, jangan pasang ikon fallback
         permanen yang menghalangi gear asli. */
      if (typeof queueImageOnce === 'function')
        queueImageOnce(scene, key, 'assets/gear-v72/' + gearId + '.webp?v=810');
      scene.load.once('filecomplete-image-' + key, addImg);
      if (!scene.load.isLoading() && scene.load.list.size) scene.load.start();
      let tries = 0;
      const poll = setInterval(() => {
        if (!cont.active || ++tries > 240){ clearInterval(poll); return; }
        if (scene.textures.exists(key)){ clearInterval(poll); addImg(); }
      }, 500);
    }
  }
  if (parent) parent.add(cont);
  return cont;
}
function s1451_wardrobePlace(cont, cx, feetY, figH, flip){
  /* layout ulang (battle layoutArena): geser jangkar + skala anak. */
  if (!cont || !cont.active) return;
  cont.setPosition(cx, feetY);
  const dir = flip ? -1 : 1;
  const anchor = { helm:[-0.03,-0.99,0.135,0], armor:[0,-0.66,0.21,0],
    weapon:[0.24*dir,-0.45,0.30,-16*dir], acc:[-0.18*dir,-0.78,0.11,0] };
  for (const im of cont.list){
    const slot = String(im.name || '').split('-').pop(), a = anchor[slot];
    if (!a) continue;
    im.setPosition(a[0] * figH, a[1] * figH); im.setAngle(a[3]);
    im.setScale((a[2] * figH) / Math.max(im.width, im.height));
  }
}

/* ================= 4. Tower of Three Squads =================
   Menara permanen 10 lantai, 3 regu dari roster. Battle engine
   utama tidak mendukung tukar hero di tengah battle, jadi lantai
   dimainkan sebagai simulasi battle di layar yang jujur: tukar
   aktif-cadangan biaya giliran + cooldown, HP/status tersimpan
   saat keluar. Ulang tanpa energy. */
const S1451_TOWER_MISSIONS = [
  { id:'nodeath', text:'No ally defeated' },
  { id:'swift', text:'Clear within 8 rounds' },
  { id:'swap', text:'Swap a hero mid-battle at least once' },
  { id:'nohealer', text:'No Healer in any squad' },
  { id:'mono', text:'All squad heroes share one element' }
];
function s1451_towerFloorMissions(floor){
  return [S1451_TOWER_MISSIONS[(floor - 1) % 5],
          S1451_TOWER_MISSIONS[(floor + 1) % 5]];
}
function s1451_towerUnit(heroId){
  const h = heroDef(heroId) || { name: heroId, class:'Attacker', element:'', base_stats:{}, growth_per_level:{} };
  const owned = (HC.save.owned && HC.save.owned[heroId]) || { lvl:1 };
  const lvl = owned.lvl || 1, b = h.base_stats || {}, g = h.growth_per_level || {};
  const max = Math.round(((b.hp || 170) + (g.hp || 10) * (lvl - 1)) * 3);
  return { id: heroId, name: h.name, cls: h.class, element: h.element || '', lvl: lvl,
    hp: max, max: max, atk: Math.round(((b.atk || 22) + (g.atk || 2) * (lvl - 1)) * 2.2),
    cd: 0, guard: false, buff: 0, shield: 0 };
}
function s1451_towerNewRun(floor){
  const c = s1451_c();
  const squads = c.tower3.squads.map(s => s.slice(0, 4));
  const all = squads.flat();
  const units = {};
  for (const id of all) units[id] = s1451_towerUnit(id);
  return { floor: floor, round: 1, turn: 0, done: '', reason: '', swaps: 0, swapCd: 0,
    active: squads[0].slice(), bench: squads[1].concat(squads[2]),
    units: units, bossHp: 700 + floor * 450, bossMax: 700 + floor * 450,
    bossAtk: 42 + floor * 6, deaths: 0,
    squadsSnapshot: squads,
    log: ['Floor ' + floor + ' boss awakens. On-screen squad simulation — swaps cost a turn.'] };
}
function s1451_towerCheck(run){
  if (run.bossHp <= 0){ run.done = 'win'; run.reason = 'Floor ' + run.floor + ' cleared in round ' + run.round + '.'; return; }
  const anyAlive = Object.values(run.units).some(u => u.hp > 0);
  if (!anyAlive){ run.done = 'fail'; run.reason = 'All three squads fell. Retry is free — no energy.'; }
}
function s1451_towerAdvance(run){
  run.turn++;
  while (run.turn < run.active.length && run.units[run.active[run.turn]].hp <= 0) run.turn++;
  if (run.turn < run.active.length) return;
  const alive = run.active.map(id => run.units[id]).filter(u => u.hp > 0);
  if (alive.length){
    if (run.round % 3 === 0){
      const parts = alive.map(u => {
        let dmg = Math.round(run.bossAtk * 0.55 * (u.guard ? 0.5 : 1));
        if (u.shield > 0){ const absorbed = Math.min(u.shield, dmg); u.shield -= absorbed; dmg -= absorbed; }
        u.hp = Math.max(0, u.hp - dmg);
        if (u.hp === 0) run.deaths++;
        return u.name + ' -' + dmg;
      });
      run.log.push('Boss toll hits the active squad: ' + parts.join(', ') + '.');
    } else {
      const victim = alive.slice().sort((a, b) => a.hp - b.hp)[0];
      let dmg = Math.round(run.bossAtk * (victim.guard ? 0.5 : 1));
      if (victim.shield > 0){ const absorbed = Math.min(victim.shield, dmg); victim.shield -= absorbed; dmg -= absorbed; }
      victim.hp = Math.max(0, victim.hp - dmg);
      if (victim.hp === 0) run.deaths++;
      run.log.push('Boss hits ' + victim.name + ' -' + dmg + '.');
    }
  }
  Object.values(run.units).forEach(u => { u.guard = false;
    if (u.cd > 0) u.cd--; if (u.buff > 0) u.buff--; });
  if (run.swapCd > 0) run.swapCd--;
  run.round++; run.turn = 0;
  while (run.turn < run.active.length && run.units[run.active[run.turn]].hp <= 0) run.turn++;
  s1451_towerCheck(run);
}
/* action: {kind:'strike'|'skill'|'guard'|'swap', benchId} */
function s1451_towerStep(run, action){
  if (run.done) return run;
  const curId = run.active[run.turn];
  const hero = run.units[curId];
  if (!hero || hero.hp <= 0){ s1451_towerAdvance(run); return run; }
  if (action.kind === 'swap'){
    const benchIdx = run.bench.indexOf(action.benchId);
    const incoming = run.units[action.benchId];
    if (run.swapCd > 0 || benchIdx < 0 || !incoming || incoming.hp <= 0){
      run.log.push('Swap unavailable (cooldown ' + run.swapCd + ' rounds or bench hero down).');
      return run;
    }
    run.bench[benchIdx] = curId;
    run.active[run.turn] = action.benchId;
    run.swaps++; run.swapCd = 2;
    run.log.push(hero.name + ' steps back with ' + hero.hp + ' HP kept; ' +
      incoming.name + ' enters with ' + incoming.hp + ' HP. Swap cost the turn.');
    s1451_towerAdvance(run);
    return run;
  }
  if (action.kind === 'guard'){
    hero.guard = true;
    hero.hp = Math.min(hero.max, hero.hp + Math.round(hero.max * 0.05));
    run.log.push(hero.name + ' guards.');
  } else if (action.kind === 'skill' && hero.cd <= 0){
    hero.cd = 3;
    if (hero.cls === 'Healer' || hero.cls === 'Cleric'){
      const ally = run.active.map(id => run.units[id]).filter(u => u.hp > 0)
        .sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
      const heal = Math.min(ally.max - ally.hp, Math.round(hero.atk * 2.4));
      ally.hp += heal;
      run.log.push(hero.name + ' skill heals ' + ally.name + ' +' + heal + ' HP.');
    } else if (hero.cls === 'Guardian'){
      run.active.forEach(id => { const u = run.units[id];
        if (u.hp > 0) u.shield += Math.round(hero.atk * 1.2); });
      run.bossHp = Math.max(0, run.bossHp - Math.round(hero.atk * 0.8));
      run.log.push(hero.name + ' skill shields the active squad and strikes the boss.');
    } else if (hero.cls === 'Support'){
      run.active.forEach(id => { const u = run.units[id]; if (u.hp > 0) u.buff = 2; });
      run.bossHp = Math.max(0, run.bossHp - Math.round(hero.atk * 0.6));
      run.log.push(hero.name + ' skill buffs the active squad ATK +30% (2 rounds).');
    } else {
      const dmg = Math.round(hero.atk * 2.2 * (hero.buff > 0 ? 1.3 : 1));
      run.bossHp = Math.max(0, run.bossHp - dmg);
      run.log.push(hero.name + ' skill strikes the boss -' + dmg + '.');
    }
  } else {
    const dmg = Math.round(hero.atk * (hero.buff > 0 ? 1.3 : 1));
    run.bossHp = Math.max(0, run.bossHp - dmg);
    run.log.push(hero.name + ' strikes the boss -' + dmg + '.');
  }
  s1451_towerCheck(run);
  if (!run.done) s1451_towerAdvance(run);
  return run;
}
function s1451_towerMissionDone(run, missionId){
  if (missionId === 'nodeath') return run.deaths === 0;
  if (missionId === 'swift') return run.round <= 8;
  if (missionId === 'swap') return run.swaps >= 1;
  if (missionId === 'nohealer')
    return !Object.values(run.units).some(u => u.cls === 'Healer' || u.cls === 'Cleric');
  if (missionId === 'mono'){
    const els = new Set(Object.values(run.units).map(u => u.element));
    return els.size === 1;
  }
  return false;
}

/* ================= 5. Forge Queue =================
   Antrean maks 3 craft dari resep terbuka, waktu nyata berbasis
   timestamp (jalan saat game ditutup), ambil manual, percepat
   pakai material (bukan diamond wajib), cap hasil 6/hari. */
const S1451_FORGE_FALLBACK = [
  { id:'craft-iron-helm', gear_id:'iron-helm', cost:{ 'dawn-ore':4, 'thornwood':6 }, gold:60 },
  { id:'craft-thorn-dagger', gear_id:'thorn-dagger', cost:{ 'dawn-ore':4, 'thornwood':6 }, gold:60 },
  { id:'craft-dawn-plate', gear_id:'dawn-plate', cost:{ 'dawn-ore':4, 'thornwood':6 }, gold:60 },
  { id:'craft-knight-helm', gear_id:'knight-helm', cost:{ 'dawn-ore':6, 'ember-coal':10 }, gold:150 },
  { id:'craft-dawnbrand', gear_id:'dawnbrand', cost:{ 'dawn-ore':6, 'ember-coal':10 }, gold:150 },
  { id:'craft-hollow-aegis', gear_id:'hollow-aegis', cost:{ 'dawn-ore':6, 'frost-crystal':10 }, gold:150 },
  { id:'craft-swift-charm', gear_id:'swift-charm', cost:{ 'dawn-ore':6, 'frost-crystal':10 }, gold:150 },
  { id:'craft-crown-helm', gear_id:'crown-helm', cost:{ 'dawn-ore':8, 'frost-crystal':14 }, gold:300 },
  { id:'craft-dawnfang', gear_id:'dawnfang', cost:{ 'dawn-ore':8, 'ember-coal':14 }, gold:300 },
  { id:'craft-aegis-of-dawn', gear_id:'aegis-of-dawn', cost:{ 'dawn-ore':8, 'frost-crystal':14 }, gold:300 },
  { id:'craft-dawn-charm', gear_id:'dawn-charm', cost:{ 'dawn-ore':8, 'void-shard':14 }, gold:300 },
  { id:'craft-halo-circlet', gear_id:'halo-circlet', cost:{ 'dawn-ore':10, 'void-shard':18 }, gold:500 }
];
const S1451_FORGE_HOURS = { N:1, R:1, SR:2, SSR:4, UR:8 };
const S1451_FORGE_DAILY_CAP = 6;
function s1451_forgeRecipes(){
  if (typeof craftRecipes === 'function'){
    const r = craftRecipes();
    if (r && r.length) return r;
  }
  return S1451_FORGE_FALLBACK;
}
function s1451_forgeUnlocked(recipe){
  const d = s1451_gearDef(recipe.gear_id);
  const rarity = d ? d.rarity : 'R';
  const cleared = HC.save.clearedCount || 0;
  const need = { N:0, R:0, SR:5, SSR:15, UR:30 }[rarity] || 0;
  return { ok: cleared >= need, rarity: rarity, need: need, cleared: cleared };
}
function s1451_forgeRemaining(job, now){
  return Math.max(0, job.endsAt - (now || Date.now()));
}
function s1451_forgeSpeedCost(job, now){
  const remain = s1451_forgeRemaining(job, now);
  return remain <= 0 ? 0 : Math.max(1, Math.ceil(remain / 1800000));
}
function s1451_forgeDayReset(){
  const c = s1451_c(), today = crownToday();
  if (c.forgeQueue.claimedDate !== today){
    c.forgeQueue.claimedDate = today; c.forgeQueue.claimedToday = 0;
  }
  return c.forgeQueue;
}
function s1451_forgeEnqueue(recipeId, now){
  now = now || Date.now();
  const q = s1451_forgeDayReset();
  const recipe = s1451_forgeRecipes().find(r => r.id === recipeId);
  if (!recipe) return { ok:false, reason:'recipe' };
  if (q.jobs.length >= 3) return { ok:false, reason:'queue-full' };
  if (!s1451_forgeUnlocked(recipe).ok) return { ok:false, reason:'locked' };
  for (const [id, need] of Object.entries(recipe.cost || {}))
    if (materialCount(id) < need) return { ok:false, reason:'materials', id:id, need:need };
  if ((HC.save.gold || 0) < (recipe.gold || 0)) return { ok:false, reason:'gold' };
  if (!HC.save.materials) HC.save.materials = {};
  for (const [id, need] of Object.entries(recipe.cost || {}))
    HC.save.materials[id] = materialCount(id) - need;
  HC.save.gold -= (recipe.gold || 0);
  const rarity = s1451_forgeUnlocked(recipe).rarity;
  const hours = S1451_FORGE_HOURS[rarity] || 1;
  const job = { id:'fq' + (q.seq++), recipeId: recipe.id, gearId: recipe.gear_id,
    cost: Object.assign({}, recipe.cost), gold: recipe.gold || 0,
    startedAt: now, endsAt: now + hours * 3600000, claimed:false };
  q.jobs.push(job);
  persist();
  return { ok:true, job: job };
}
function s1451_forgeClaim(jobId, now){
  now = now || Date.now();
  const q = s1451_forgeDayReset();
  const job = q.jobs.find(j => j.id === jobId);
  if (!job) return { ok:false, reason:'missing' };
  if (job.claimed) return { ok:false, reason:'already' };
  if (now < job.endsAt) return { ok:false, reason:'not-ready' };
  if (q.claimedToday >= S1451_FORGE_DAILY_CAP) return { ok:false, reason:'daily-cap' };
  if ((HC.save.gearInv || []).length >= S1451_MAIL_GEAR_CAP)
    return { ok:false, reason:'bag-full' };
  job.claimed = true;
  HC.save.gearInv = HC.save.gearInv || [];
  HC.save.gearInv.push({ uid: HC.save.gearUidSeq++, id: job.gearId, lvl: 0 });
  q.claimedToday++;
  q.jobs = q.jobs.filter(j => j.id !== jobId);
  persist();
  return { ok:true, gearId: job.gearId };
}
function s1451_fmtRemain(ms){
  if (ms <= 0) return 'ready';
  const m = Math.ceil(ms / 60000);
  return Math.floor(m / 60) + 'h ' + (m % 60) + 'm left';
}

const CROWN15_1451 = {
  defaults: {
    tacticsBoard: { cleared:{}, fails:{}, hints:{} },
    palaceMail: { seeded:'', archiveRead:{} },
    wardrobe: { registered:{}, look:{} },
    tower3: { squads:[[],[],[]], cleared:{}, missions:{}, run:null },
    forgeQueue: { jobs:[], claimedDate:'', claimedToday:0, seq:1 }
  },
  titles: { tactics:'Crown Tactics Board', mailbox:'Palace Mailbox',
    wardrobe:'Equipment Wardrobe', tower3:'Tower of Three Squads',
    forgequeue:'Forge Queue' },
  home: [
    ['tactics', 'Crown Tactics Board',
     'Daily drill + archive · fixed normalized roster · retry free, no energy'],
    ['mailbox', 'Palace Mailbox',
     'System letters with attachments · expiry shown · local mail, not other players'],
    ['wardrobe', 'Equipment Wardrobe',
     'Transmog per slot · looks registered forever · cosmetic only, no power'],
    ['tower3', 'Tower of Three Squads',
     '10 floors · 3 squads · swap heroes mid-battle · retry free, no energy'],
    ['forgequeue', 'Forge Queue',
     'Queue up to 3 crafts · real-time timers run offline · claim by hand']
  ],
  modes: {
    tactics(scene, W, H){
      const c = s1451_c(), data = scene._data || {};
      const daily = s1451_tacticsDaily();
      const sim = scene._s1451sim || null;
      scene.note('Crown Tactics Board: fixed roster drills with normalized stats — heroes may be ones you do not own yet, and level/equipment do not matter. On-screen tactical simulation, deterministic, retry free with no energy. First-clear reward only; free hints after 3 fails. Several winning paths are accepted.');
      if (sim && !sim.done){
        const puzzle = s1451_tacticsPuzzle(sim.pid);
        const hero = sim.heroes[sim.turn];
        scene.row(puzzle.name + ' — round ' + sim.round + '/' + puzzle.goal.n,
          'Goal: ' + puzzle.goalText + ' · now acting: ' + (hero ? hero.name : '-'),
          'Reset Drill', () => { scene._s1451sim = null;
            s1451_restart(scene, { mode:'tactics' }); }, false, s1451_icon(scene, 'tactics'));
        for (const f of sim.foes)
          scene.row((f.priority ? 'Priority: ' : 'Foe: ') + f.name,
            'HP ' + f.hp + '/' + f.max + ' · ATK ' + f.atk + (f.boss ? ' · bell toll every 3rd round' : ''),
            f.hp > 0 ? 'Strike' : 'Down', () => {
              s1451_tacticsStep(sim, { kind:'strike', target: sim.foes.indexOf(f) });
              s1451_tacticsFinish(scene, sim);
            }, f.hp <= 0);
        for (const h of sim.heroes)
          scene.row(h.name + ' (' + h.cls + ', ' + h.pos + ')',
            'HP ' + h.hp + '/' + h.max + ' · ATK ' + h.atk +
            (h.cd > 0 ? ' · skill cooldown ' + h.cd : ' · skill ready') +
            (h.buff > 0 ? ' · ATK buff' : '') + (sim.heroes[sim.turn] === h ? ' · acting now' : ''),
            null, null, false,
            (typeof portraitKey === 'function' && scene.textures.exists(portraitKey(h.id)))
              ? portraitKey(h.id) : null);
        if (hero){
          scene.row('Skill: ' + hero.name,
            hero.cd > 0 ? 'Cooldown ' + hero.cd + ' rounds' :
              'Class skill (area / heal / shield / buff / heavy strike by class)',
            'Use Skill', () => { s1451_tacticsStep(sim, { kind:'skill', target:0 });
              s1451_tacticsFinish(scene, sim); }, hero.cd > 0);
          scene.row('Guard: ' + hero.name, 'Halve incoming damage this round, recover 5% HP',
            'Guard', () => { s1451_tacticsStep(sim, { kind:'guard' });
              s1451_tacticsFinish(scene, sim); });
          scene.row('Position: ' + hero.name + ' is ' + hero.pos,
            hero.moved ? 'Already moved this round' :
              'Move free once per round. Back line: safer, melee strikes weaker',
            hero.pos === 'front' ? 'Move Back' : 'Move Front',
            () => { s1451_tacticsStep(sim, { kind:'move' });
              s1451_restart(scene, { mode:'tactics' }); }, hero.moved);
        }
        scene.note(sim.log.slice(-4).join('  '));
        return;
      }
      for (const puzzle of S1451_PUZZLES){
        const cleared = !!c.tacticsBoard.cleared[puzzle.id];
        const fails = c.tacticsBoard.fails[puzzle.id] || 0;
        const isDaily = puzzle.id === daily.id;
        scene.row((isDaily ? 'Daily drill: ' : '') + puzzle.name,
          puzzle.roster.join(' + ') + ' · ' + puzzle.goalText +
          (cleared ? ' · cleared (reward claimed)' : ' · first clear: 3 Dawn Ore + 20 diamonds') +
          (fails ? ' · fails: ' + fails : ''),
          cleared ? 'Replay' : 'Start Drill', () => {
            scene._s1451sim = s1451_tacticsNew(puzzle);
            s1451_restart(scene, { mode:'tactics' });
          }, false, s1451_icon(scene, 'tactics'));
        if (fails >= 3 && !cleared)
          scene.row('Free hint: ' + puzzle.name,
            fails >= 6 ? puzzle.hint2 : puzzle.hint, 'OK', () => {});
      }
    },

    mailbox(scene, W, H){
      const c = s1451_c(), now = Date.now();
      const mails = s1451_mailbox();
      const unclaimed = s1451_mailUnclaimed(now);
      scene.note('Palace Mailbox: local system letters generated by the game on this device — not messages from other players. Expiry dates are absolute; expired letters stay visible, never vanish silently. Unclaimed: ' + unclaimed + '.');
      scene.row('Claim All', unclaimed ? unclaimed + ' letter(s) waiting. Blocked attachments (full energy/bag) stay in their letter.' : 'Nothing to claim.',
        'Claim All', () => {
          const r = s1451_mailClaimAll();
          uiToast(scene, 'Claimed ' + r.claimed + (r.blocked ? ' · ' + r.blocked + ' blocked, still waiting' : '') +
            (r.expired ? ' · ' + r.expired + ' expired' : ''));
          s1451_restart(scene, { mode:'mailbox' });
        }, !unclaimed, s1451_icon(scene, 'mailbox'));
      const active = mails.filter(m => !m.claimed);
      const archive = mails.filter(m => m.claimed);
      for (const mail of active){
        const expired = mail.expiresAt && now > mail.expiresAt;
        scene.row(mail.title,
          (mail.body || '') + ' · Attachment: ' + s1451_mailAttachments(mail) +
          (mail.expiresAt ? ' · Expires ' + wibFmt(mail.expiresAt) : ' · No expiry') +
          (expired ? ' · EXPIRED' : ''),
          expired ? 'Expired' : 'Claim', () => {
            const r = s1451_mailClaim(mail);
            if (r.ok) uiToast(scene, 'Claimed: ' + s1451_mailAttachments(mail));
            else if (r.reason === 'energy-full') uiToast(scene, 'Energy is too full — spend some, the letter waits.');
            else if (r.reason === 'bag-full') uiToast(scene, 'Gear bag full (' + S1451_MAIL_GEAR_CAP + ') — the letter waits.');
            else if (r.reason === 'expired') uiToast(scene, 'This letter expired on ' + wibFmt(mail.expiresAt) + '.');
            else uiToast(scene, 'Already claimed.');
            s1451_restart(scene, { mode:'mailbox' });
          }, expired, s1451_icon(scene, 'mailbox'));
      }
      if (archive.length){
        scene.note('Archive — claimed letters and announcements stay readable here.');
        for (const mail of archive)
          scene.row(mail.title,
            (mail.body || '') + ' · ' + s1451_mailAttachments(mail) +
            (mail.claimedAt ? ' · Claimed ' + wibFmt(mail.claimedAt) : ' · Claimed'),
            'Read', () => uiToast(scene, mail.title), false, s1451_icon(scene, 'mailbox'));
        scene.row('Clear claimed letters', 'Removes claimed system letters. Announcements stay in the archive.',
          'Clear', () => {
            HC.save.mailbox = HC.save.mailbox.filter(m => !m.claimed || m.kind === 'announce');
            persist(); s1451_restart(scene, { mode:'mailbox' });
          });
      }
    },

    wardrobe(scene, W, H){
      const c = s1451_c(), data = scene._data || {};
      const w = s1451_wardrobeRegister(); persist();
      const ownedIds = (HC.heroes || []).filter(h => HC.save.owned && HC.save.owned[h.id])
        .map(h => h.id);
      const party = (HC.save.party || []).filter(id => ownedIds.includes(id));
      const ordered = party.concat(ownedIds.filter(id => !party.includes(id)));
      if (!ordered.length){
        scene.note('Equipment Wardrobe: summon a hero first.');
        return;
      }
      const heroId = ordered.includes(data.heroId) ? data.heroId : ordered[0];
      const hero = heroDef(heroId) || { name: heroId, rarity:'', class:'' };
      const look = (w.look[heroId] = w.look[heroId] || {});
      scene.note('Equipment Wardrobe: transmog per slot. Every equipment appearance you own is registered here permanently, even if the item is later sold or salvaged. Looks are cosmetic only — stats, set and substats always come from the real equipment, its true rarity always shows, and removing a look is free. No collection power. Applied looks are worn on the hero figure in the lobby and in battle.');
      scene.row(hero.name + ' (' + hero.rarity + ' ' + hero.class + ')',
        'Registered looks: ' + Object.keys(w.registered).length +
        ' · hero ' + (ordered.indexOf(heroId) + 1) + '/' + ordered.length,
        'Next Hero', () => {
          const next = ordered[(ordered.indexOf(heroId) + 1) % ordered.length];
          s1451_restart(scene, { mode:'wardrobe', heroId: next });
        }, false,
        (typeof portraitKey === 'function' && scene.textures.exists(portraitKey(heroId)))
          ? portraitKey(heroId) : s1451_icon(scene, 'wardrobe'));
      for (const slot of S1451_SLOTS){
        const inst = s1451_equippedGear(heroId, slot);
        const realDef = inst ? s1451_gearDef(inst.id) : null;
        const lookId = look[slot] || null;
        scene.row(slot.toUpperCase() + ' — real: ' +
            (inst ? s1451_gearName(inst.id) + ' (' + (realDef ? realDef.rarity : '?') + ' rarity, +' + inst.lvl + ')' : 'nothing equipped'),
          'Look worn: ' + (lookId ? s1451_gearName(lookId) : 'real appearance') +
          ' · stats stay from the real item' +
          (data.previewSlot === slot && data.previewGear
            ? ' · PREVIEW: ' + s1451_gearName(data.previewGear) + ' (not applied yet)' : ''),
          lookId ? 'Remove Look' : 'Real Look', () => {
            if (!lookId) return;
            delete look[slot]; persist();
            uiToast(scene, slot + ' look removed — free, stats unchanged.');
            s1451_restart(scene, { mode:'wardrobe', heroId: heroId });
          }, !lookId,
          lookId && scene.textures.exists('gear-' + lookId) ? 'gear-' + lookId
            : (inst && scene.textures.exists('gear-' + inst.id) ? 'gear-' + inst.id
              : s1451_icon(scene, 'wardrobe')));
        if (data.previewSlot === slot && data.previewGear){
          scene.row('Apply preview look: ' + s1451_gearName(data.previewGear),
            'Preview only changes appearance. Real rarity ' +
            (realDef ? realDef.rarity : 'none') + ' and real stats remain.',
            'Apply Look', () => {
              look[slot] = data.previewGear; persist();
              uiToast(scene, hero.name + ' ' + slot + ' now looks like ' +
                s1451_gearName(data.previewGear) + ' (cosmetic only).');
              s1451_restart(scene, { mode:'wardrobe', heroId: heroId });
            });
        }
        for (const gearId of s1451_wardrobeLooks(slot)){
          if (gearId === lookId) continue;
          const d = s1451_gearDef(gearId);
          scene.row('Look: ' + s1451_gearName(gearId) + ' (' + (d ? d.rarity : '?') + ' appearance)',
            'Registered permanently · preview before applying · no stats from looks',
            'Preview', () => s1451_restart(scene,
              { mode:'wardrobe', heroId: heroId, previewSlot: slot, previewGear: gearId }),
            false, scene.textures.exists('gear-' + gearId) ? 'gear-' + gearId : null);
        }
      }
    },

    tower3(scene, W, H){
      const c = s1451_c(), data = scene._data || {};
      const t = c.tower3, run = t.run;
      scene.note('Tower of Three Squads: permanent 10-floor tower. Prepare 3 squads from your roster; in battle you may swap an active hero with a bench hero — the swap costs that turn and has a 2-round cooldown, and HP/status are kept exactly as they were when a hero steps out. Honest label: floors run as an on-screen squad simulation because the main battle engine cannot swap heroes mid-battle. Retry free, no energy.');
      if (run && !run.done){
        const curId = run.active[run.turn];
        const cur = run.units[curId];
        scene.row('Floor ' + run.floor + ' boss — round ' + run.round,
          'Boss HP ' + run.bossHp + '/' + run.bossMax + ' · ATK ' + run.bossAtk +
          ' · acting: ' + (cur ? cur.name : '-') +
          (run.swapCd > 0 ? ' · swap cooldown ' + run.swapCd : ' · swap ready'),
          'Abandon', () => { t.run = null; persist();
            s1451_restart(scene, { mode:'tower3' }); }, false, s1451_icon(scene, 'tower3'));
        for (const id of run.active){
          const u = run.units[id];
          scene.row('Active: ' + u.name + ' (' + u.cls + ' Lv' + u.lvl + ')',
            'HP ' + u.hp + '/' + u.max + ' · ATK ' + u.atk +
            (u.shield > 0 ? ' · shield ' + u.shield : '') +
            (u.buff > 0 ? ' · ATK buff' : '') +
            (u.cd > 0 ? ' · skill cooldown ' + u.cd : ' · skill ready') +
            (id === curId ? ' · acting now' : ''),
            null, null, false,
            (typeof portraitKey === 'function' && scene.textures.exists(portraitKey(id)))
              ? portraitKey(id) : null);
        }
        if (cur && cur.hp > 0){
          scene.row('Strike with ' + cur.name, 'Normal attack on the boss',
            'Strike', () => { s1451_towerStep(run, { kind:'strike' });
              s1451_towerFinish(scene); });
          scene.row('Skill: ' + cur.name,
            cur.cd > 0 ? 'Cooldown ' + cur.cd + ' rounds' : 'Class skill, cooldown 3 rounds',
            'Use Skill', () => { s1451_towerStep(run, { kind:'skill' });
              s1451_towerFinish(scene); }, cur.cd > 0);
          scene.row('Guard: ' + cur.name, 'Halve incoming damage, recover 5% HP',
            'Guard', () => { s1451_towerStep(run, { kind:'guard' });
              s1451_towerFinish(scene); });
          for (const benchId of run.bench){
            const b = run.units[benchId];
            scene.row('Swap in ' + b.name + ' (' + b.cls + ')',
              'Bench HP ' + b.hp + '/' + b.max + ' kept as-is · ' + cur.name +
              ' steps out with HP/status kept · costs the turn' +
              (run.swapCd > 0 ? ' · cooldown ' + run.swapCd + ' rounds' : ''),
              'Swap', () => { s1451_towerStep(run, { kind:'swap', benchId: benchId });
                s1451_towerFinish(scene); },
              run.swapCd > 0 || b.hp <= 0,
              (typeof portraitKey === 'function' && scene.textures.exists(portraitKey(benchId)))
                ? portraitKey(benchId) : null);
          }
        } else {
          scene.row('Active squad is down', 'Swap is impossible with nobody acting — abandon and retry free.',
            'Abandon', () => { t.run = null; persist();
              s1451_restart(scene, { mode:'tower3' }); });
        }
        scene.note(run.log.slice(-4).join('  '));
        return;
      }
      const selSquad = Math.min(2, Math.max(0, data.squad || 0));
      const used = new Set(t.squads.flat());
      for (let i = 0; i < 3; i++){
        const names = t.squads[i].map(id => (heroDef(id) || {}).name || id);
        scene.row('Squad ' + (i + 1) + (i === 0 ? ' (starts active)' : ' (bench)'),
          (names.join(', ') || 'empty') + ' · ' + t.squads[i].length + '/4',
          i === selSquad ? 'Selected' : 'Select',
          () => s1451_restart(scene, { mode:'tower3', squad: i }),
          false, s1451_icon(scene, 'tower3'));
      }
      scene.row('Auto-fill squads', 'Fills empty slots from your owned roster, no duplicates',
        'Auto-fill', () => {
          const owned = (HC.heroes || []).filter(h => HC.save.owned && HC.save.owned[h.id])
            .map(h => h.id).filter(id => !used.has(id));
          for (let i = 0; i < 3; i++)
            while (t.squads[i].length < 4 && owned.length) t.squads[i].push(owned.shift());
          persist(); s1451_restart(scene, { mode:'tower3', squad: selSquad });
        });
      scene.row('Clear squads', 'Empties all 3 squads', 'Clear', () => {
        t.squads = [[], [], []]; persist();
        s1451_restart(scene, { mode:'tower3', squad: selSquad });
      });
      for (const id of t.squads[selSquad].slice())
        scene.row('Remove ' + ((heroDef(id) || {}).name || id) + ' from squad ' + (selSquad + 1),
          'Returns to the roster pool', 'Remove', () => {
            t.squads[selSquad] = t.squads[selSquad].filter(x => x !== id);
            persist(); s1451_restart(scene, { mode:'tower3', squad: selSquad });
          }, false,
          (typeof portraitKey === 'function' && scene.textures.exists(portraitKey(id)))
            ? portraitKey(id) : null);
      const pool = (HC.heroes || []).filter(h => HC.save.owned && HC.save.owned[h.id] && !used.has(h.id))
        .slice(0, 16);
      for (const h of pool)
        scene.row('Add ' + h.name + ' (' + h.rarity + ' ' + h.class + ', ' + h.element + ')',
          'To squad ' + (selSquad + 1) + (t.squads[selSquad].length >= 4 ? ' · squad full' : ''),
          'Add', () => {
            if (t.squads[selSquad].length >= 4) return;
            t.squads[selSquad].push(h.id); persist();
            s1451_restart(scene, { mode:'tower3', squad: selSquad });
          }, t.squads[selSquad].length >= 4,
          (typeof portraitKey === 'function' && scene.textures.exists(portraitKey(h.id)))
            ? portraitKey(h.id) : null);
      for (let floor = 1; floor <= 10; floor++){
        const unlocked = floor === 1 || !!t.cleared[floor - 1];
        const cleared = !!t.cleared[floor];
        const missions = s1451_towerFloorMissions(floor).map(m =>
          m.text + (t.missions[floor + ':' + m.id] ? ' (done)' : '')).join(' · ');
        scene.row('Floor ' + floor + (floor === 1 ? ' (tutorial floor)' : '') +
            (cleared ? ' — cleared' : ''),
          'First clear: ' + (20 + floor * 5) + ' diamonds · missions +10 each: ' + missions +
          (unlocked ? '' : ' · clear floor ' + (floor - 1) + ' first'),
          cleared ? 'Replay' : 'Enter Floor', () => {
            if (!t.squads[0].length){ uiToast(scene, 'Squad 1 needs at least one hero.'); return; }
            t.run = s1451_towerNewRun(floor); persist();
            s1451_restart(scene, { mode:'tower3' });
          }, !unlocked, s1451_icon(scene, 'tower3'));
      }
    },

    forgequeue(scene, W, H){
      const q = s1451_forgeDayReset(), now = Date.now();
      scene.note('Forge Queue: queue up to 3 crafts from unlocked recipes. Timers are real time and keep running while the game is closed; finished gear is claimed by hand. Speeding up costs Dawn Ore material, never required diamonds. Daily claim cap: ' + q.claimedToday + '/' + S1451_FORGE_DAILY_CAP + ' today. Local device clock — the daily cap limits clock tricks.');
      scene.row('Refresh timers', 'Queue ' + q.jobs.length + '/3 · claimed today ' +
          q.claimedToday + '/' + S1451_FORGE_DAILY_CAP,
        'Refresh', () => s1451_restart(scene, { mode:'forgequeue' }),
        false, s1451_icon(scene, 'forgequeue'));
      for (const job of q.jobs.slice()){
        const remain = s1451_forgeRemaining(job, now);
        const speedCost = s1451_forgeSpeedCost(job, now);
        scene.row(s1451_gearName(job.gearId) + ' — ' + (remain <= 0 ? 'ready to claim' : s1451_fmtRemain(remain)),
          'Started ' + wibFmt(job.startedAt) + ' · finishes ' + wibFmt(job.endsAt),
          remain <= 0 ? 'Claim' : 'Speed Up', () => {
            if (remain <= 0){
              const r = s1451_forgeClaim(job.id);
              if (r.ok) uiToast(scene, 'Claimed ' + s1451_gearName(r.gearId) + ' from the forge.');
              else if (r.reason === 'daily-cap') uiToast(scene, 'Daily forge cap reached — it waits for tomorrow.');
              else if (r.reason === 'bag-full') uiToast(scene, 'Gear bag full — the finished piece waits.');
              else uiToast(scene, 'Not ready yet.');
            } else {
              if (materialCount('dawn-ore') < speedCost){
                uiToast(scene, 'Speed up needs ' + speedCost + ' Dawn Ore, you have ' +
                  materialCount('dawn-ore') + '. Waiting is always free.');
                return;
              }
              HC.save.materials['dawn-ore'] = materialCount('dawn-ore') - speedCost;
              job.endsAt = Date.now(); persist();
              uiToast(scene, 'Forge finished early for ' + speedCost + ' Dawn Ore.');
            }
            s1451_restart(scene, { mode:'forgequeue' });
          }, false,
          scene.textures.exists('gear-' + job.gearId) ? 'gear-' + job.gearId
            : s1451_icon(scene, 'forgequeue'));
        if (remain > 0)
          scene.row('Cancel ' + s1451_gearName(job.gearId),
            'Full refund of materials and gold', 'Cancel', () => {
              if (!HC.save.materials) HC.save.materials = {};
              for (const [id, qty] of Object.entries(job.cost || {}))
                HC.save.materials[id] = materialCount(id) + qty;
              HC.save.gold = (HC.save.gold || 0) + (job.gold || 0);
              q.jobs = q.jobs.filter(j => j.id !== job.id);
              persist(); s1451_restart(scene, { mode:'forgequeue' });
            });
      }
      for (const recipe of s1451_forgeRecipes()){
        const gate = s1451_forgeUnlocked(recipe);
        const costText = Object.entries(recipe.cost || {})
          .map(([id, need]) => need + 'x ' + id + ' (have ' + materialCount(id) + ')').join(' · ');
        const afford = Object.entries(recipe.cost || {})
          .every(([id, need]) => materialCount(id) >= need) &&
          (HC.save.gold || 0) >= (recipe.gold || 0);
        scene.row('Forge ' + s1451_gearName(recipe.gear_id) + ' (' + gate.rarity + ')',
          (gate.ok ? (S1451_FORGE_HOURS[gate.rarity] || 1) + 'h craft · ' + costText +
              ' · ' + (recipe.gold || 0) + ' gold'
            : 'Locked recipe: clear ' + gate.need + ' stages (now ' + gate.cleared + ')') +
          (q.jobs.length >= 3 ? ' · queue full (3/3)' : ''),
          gate.ok ? 'Queue Craft' : 'Locked', () => {
            const r = s1451_forgeEnqueue(recipe.id);
            if (r.ok) uiToast(scene, s1451_gearName(recipe.gear_id) + ' queued — finishes ' + wibFmt(r.job.endsAt) + '.');
            else if (r.reason === 'queue-full') uiToast(scene, 'Forge queue is full (3/3).');
            else if (r.reason === 'materials') uiToast(scene, 'Missing ' + r.id + ' (need ' + r.need + ').');
            else if (r.reason === 'gold') uiToast(scene, 'Not enough gold.');
            else uiToast(scene, 'Recipe locked.');
            s1451_restart(scene, { mode:'forgequeue' });
          }, !gate.ok || !afford || q.jobs.length >= 3,
          scene.textures.exists('gear-' + recipe.gear_id) ? 'gear-' + recipe.gear_id
            : s1451_icon(scene, 'forgequeue'));
      }
    }
  }
};
function s1451_tacticsFinish(scene, sim){
  if (sim.done){
    const c = s1451_c();
    if (sim.done === 'win'){
      if (!c.tacticsBoard.cleared[sim.pid]){
        c.tacticsBoard.cleared[sim.pid] = crownToday();
        HC.save.gems = (HC.save.gems || 0) + 20;
        HC.save.materials = HC.save.materials || {};
        HC.save.materials['dawn-ore'] = (HC.save.materials['dawn-ore'] || 0) + 3;
        uiToast(scene, sim.reason + ' First clear: +20 diamonds, +3 Dawn Ore.');
      } else uiToast(scene, sim.reason + ' Replay — first-clear reward already claimed.');
    } else {
      c.tacticsBoard.fails[sim.pid] = (c.tacticsBoard.fails[sim.pid] || 0) + 1;
      uiToast(scene, sim.reason + ' Retry free, no energy.' +
        (c.tacticsBoard.fails[sim.pid] >= 3 ? ' Free hint unlocked below.' : ''));
    }
    persist();
    scene._s1451sim = null;
  }
  s1451_restart(scene, { mode:'tactics' });
}
function s1451_towerFinish(scene){
  const c = s1451_c(), run = c.tower3.run;
  if (run && run.done){
    if (run.done === 'win'){
      const first = !c.tower3.cleared[run.floor];
      let reward = 0;
      if (first){ c.tower3.cleared[run.floor] = crownToday(); reward += 20 + run.floor * 5; }
      for (const m of s1451_towerFloorMissions(run.floor)){
        const key = run.floor + ':' + m.id;
        if (!c.tower3.missions[key] && s1451_towerMissionDone(run, m.id)){
          c.tower3.missions[key] = true; reward += 10;
        }
      }
      if (reward) HC.save.gems = (HC.save.gems || 0) + reward;
      uiToast(scene, run.reason + (reward ? ' +' + reward + ' diamonds.' : ' Replay — rewards already claimed.'));
    } else uiToast(scene, run.reason);
    c.tower3.run = null;
  }
  persist();
  s1451_restart(scene, { mode:'tower3' });
}

/* ===== Scan 15:51 (17 Dec 2026): 5 proposals, fragment for parent =====
   Paste after CrownScene. Parent wires: defaults into crownEnsure,
   titles into CrownScene.create, home rows into mode_home, modes as
   CrownScene.prototype.mode_<key>, icons crown-mode-{ugc,gate,kitchen,
   ember,chess} from assets/crown-icons/mode-*.webp, ember art keys
   crown-ember-{hero,boss,bg,skin} from assets/crown-ember/*.webp.
   English, no emoji, no yellow circles/boxes, scroll lists only.
   Honest labels: preset / simulation wherever opponents are preset. */

function s1551_state(){
  const c = crownEnsure();
  const d = CROWN15_1551.defaults;
  for (const k of Object.keys(d)){
    if (!c[k] || typeof c[k] !== 'object') c[k] = JSON.parse(JSON.stringify(d[k]));
    else for (const kk of Object.keys(d[k])) if (c[k][kk] === undefined)
      c[k][kk] = JSON.parse(JSON.stringify(d[k][kk]));
  }
  /* Fix A: Ember hero roster playable (data/heroes.json id ember-guest).
     Save lama yang sudah klaim flag guest sebelum fix langsung dapat
     hero-nya di roster; klaim baru memberi owned yang sama. */
  if (c.ember && c.ember.guest && HC.save && HC.save.owned &&
      !HC.save.owned['ember-guest'])
    HC.save.owned['ember-guest'] = { lvl: 1, xp: 0, bond: 0, battles: 0, star: 0 };
  return c;
}
function s1551_owned(){
  return (HC.heroes || []).filter(h => HC.save.owned && HC.save.owned[h.id]);
}
function s1551_party(){
  const p = (HC.save.party || []).filter(id => HC.save.owned && HC.save.owned[id] && heroDef(id));
  return p.length ? p : s1551_owned().slice(0, 4).map(h => h.id);
}
function s1551_week(){
  const now = new Date(crownToday() + 'T00:00:00Z');
  const day = (now.getUTCDay() + 6) % 7;
  now.setUTCDate(now.getUTCDate() - day + 3);
  const first = new Date(Date.UTC(now.getUTCFullYear(), 0, 4));
  const wk = 1 + Math.round(((now - first) / 86400000 - 3 + ((first.getUTCDay() + 6) % 7)) / 7);
  return now.getUTCFullYear() + '-W' + String(wk).padStart(2, '0');
}
function s1551_hash(str){
  let h = 2166136261;
  for (let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36).toUpperCase().padStart(4, '0').slice(-4);
}
function s1551_figKey(scene, id){
  if (typeof battleFigureKey === 'function' && scene.textures.exists(battleFigureKey(id)))
    return battleFigureKey(id);
  if (typeof portraitKey === 'function' && scene.textures.exists(portraitKey(id)))
    return portraitKey(id);
  return null;
}
function s1551_add(scene, obj){
  const c = scene.children.getByName && scene.children.getByName('list-scroll');
  if (c) c.add(obj);
  return obj;
}
/* Gerbang 89: copy never fails silently. Fix B: delegasi hcCopyText. */
function s1551_copy(scene, text){ hcCopyText(scene, text, { okMsg: 'Challenge code copied' }); }

/* ---------- 1. Player Challenge Editor (UGC preset) ---------- */
const S1551_BOSSES = [
  { name: 'Thorn Warden', stage: '1-12', power: 40 },
  { name: 'Ember Tyrant', stage: '2-B', power: 70 },
  { name: 'Frost Sovereign', stage: '3-B', power: 100 },
  { name: 'Hollow King Echo', stage: 'F-B', power: 140 },
];
const S1551_MUTATORS = [
  { name: 'None', desc: 'No mutator', power: 0 },
  { name: 'Thorned Ground', desc: 'Party takes thorn damage each round', power: 12 },
  { name: 'Ember Rain', desc: 'Fire damage rains on both sides', power: 16 },
  { name: 'Fading Light', desc: 'Healing is halved', power: 14 },
  { name: 'Swift Court', desc: 'Enemies act first', power: 10 },
];
const S1551_RARITY_CAPS = ['N only', 'Up to R', 'Up to SR', 'Up to SSR', 'Any rarity'];
const S1551_CLASS_CAPS = ['Any class', 'No Healer', 'No Mage', 'Guardians only', 'No Guardian'];
const S1551_NAME_TEMPLATES = [
  'Trial of Thorns', 'The Ember Test', 'Court of Echoes',
  'Gate of the Hollow', 'Rite of the Broken Crown', 'Dance of Ashes',
];
function s1551_ugcEncode(u){
  const payload = [u.boss, u.mut, u.rar, u.cls, u.turns, u.name]
    .map(n => Number(n).toString(36)).join('.');
  return 'HCUGC1-' + payload + '-' + s1551_hash('HCUGC1-' + payload);
}
function s1551_ugcDecode(code){
  const m = /^HCUGC1-([0-9a-z.]+)-([0-9A-Z]{4})$/i.exec(String(code || '').trim());
  if (!m) return { ok: false, err: 'not a version 1 challenge code' };
  if (s1551_hash('HCUGC1-' + m[1].toLowerCase()) !== m[2].toUpperCase())
    return { ok: false, err: 'checksum mismatch, code was mistyped' };
  const v = m[1].toLowerCase().split('.').map(s => parseInt(s, 36));
  if (v.length !== 6 || v.some(n => !isFinite(n))) return { ok: false, err: 'damaged code' };
  const [boss, mut, rar, cls, turns, name] = v;
  if (boss >= S1551_BOSSES.length || mut >= S1551_MUTATORS.length ||
      rar >= S1551_RARITY_CAPS.length || cls >= S1551_CLASS_CAPS.length ||
      turns < 4 || turns > 30 || name >= S1551_NAME_TEMPLATES.length)
    return { ok: false, err: 'code values out of range' };
  return { ok: true, boss, mut, rar, cls, turns, name };
}
function s1551_ugcName(u){
  return S1551_NAME_TEMPLATES[u.name] + ' vs ' + S1551_BOSSES[u.boss].name;
}
function s1551_partyPower(){
  const w = { N: 2, R: 4, SR: 7, SSR: 11, UR: 16 };
  return s1551_party().reduce((a, id) => {
    const h = heroDef(id), o = HC.save.owned[id] || {};
    return a + (w[h.rarity] || 2) + Math.min(30, o.lvl || 1);
  }, 0);
}
function s1551_ugcViolation(u){
  const order = ['N', 'R', 'SR', 'SSR', 'UR'];
  for (const id of s1551_party()){
    const h = heroDef(id);
    if (order.indexOf(h.rarity) > u.rar) return h.name + ' exceeds the rarity cap';
    if (u.cls === 1 && h.class === 'Healer') return h.name + ' is a Healer (banned)';
    if (u.cls === 2 && h.class === 'Mage') return h.name + ' is a Mage (banned)';
    if (u.cls === 3 && h.class !== 'Guardian') return h.name + ' is not a Guardian';
    if (u.cls === 4 && h.class === 'Guardian') return h.name + ' is a Guardian (banned)';
  }
  return null;
}
function s1551_ugcSimClear(u){
  const need = S1551_BOSSES[u.boss].power + S1551_MUTATORS[u.mut].power +
    Math.max(0, 14 - u.turns) * 3;
  return { clear: s1551_partyPower() >= need, need, have: s1551_partyPower() };
}

/* ---------- 3. Palace Kitchen data ---------- */
const S1551_RECIPES = [
  { id: 'thorn-stew', name: 'Thornwood Stew', unlock: 0,
    cost: { thornwood: 2 }, buff: '+5% material drops', like: 'Thornvale' },
  { id: 'ember-roast', name: 'Ember Roast', unlock: 3,
    cost: { 'ember-coal': 2, thornwood: 1 }, buff: '+5% hero XP', like: 'Dawncrystal' },
  { id: 'frost-soup', name: 'Frostmere Soup', unlock: 8,
    cost: { 'frost-crystal': 2, 'dawn-ore': 1 }, buff: '+8% elemental resistance', like: 'Frostmere' },
  { id: 'hollow-feast', name: 'Hollow Feast', unlock: 15,
    cost: { 'void-shard': 1, 'ember-coal': 2, 'frost-crystal': 1 },
    buff: '+5% material drops and +5% hero XP', like: 'Thorncourt' },
];
const S1551_MAT_NAMES = { thornwood: 'Thornwood', 'ember-coal': 'Ember Coal',
  'frost-crystal': 'Frost Crystal', 'void-shard': 'Void Shard', 'dawn-ore': 'Dawn Ore' };
function s1551_buffLeft(k, now){
  if (!k.buff || !k.buff.until) return 0;
  return Math.max(0, k.buff.until - (now || Date.now()));
}
function s1551_cookable(r){
  let n = Infinity;
  for (const mid of Object.keys(r.cost))
    n = Math.min(n, Math.floor(materialCount(mid) / r.cost[mid]));
  return isFinite(n) ? n : 0;
}
/* Fix A: buff dapur BENAR ter-hook ke battle. Rates dibaca victory()
   (XP hero + drop material), doSweep() dan dealDamage() (resist elemen
   Frostmere Soup). Satu buff aktif 30 menit, tidak stack. */
function s1551_kitchenRates(){
  const c = (typeof crownEnsure === 'function') ? crownEnsure() : null;
  const k = c && c.kitchen;
  const buff = (k && s1551_buffLeft(k) > 0) ? k.buff : null;
  const r = buff ? S1551_RECIPES.find(x => x.id === buff.id) : null;
  if (!r) return { id: null, name: '', buff: '', drop: 0, xp: 0, res: 0, until: 0 };
  return { id: r.id, name: r.name, buff: r.buff, until: buff.until,
    drop: (r.id === 'thorn-stew' || r.id === 'hollow-feast') ? 0.05 : 0,
    xp: (r.id === 'ember-roast' || r.id === 'hollow-feast') ? 0.05 : 0,
    res: r.id === 'frost-soup' ? 0.08 : 0 };
}
/* +5% drop jujur per entri material: bagian bulat pasti, sisa jadi
   peluang +1 (qty 2 -> 10% dapat +1; qty 20 -> +1 pasti). */
function s1551_kitchenExtra(qty, rate){
  if (!rate || !(qty > 0)) return 0;
  const exact = qty * rate, whole = Math.floor(exact);
  return whole + (Math.random() < exact - whole ? 1 : 0);
}

/* ---------- 5. Crown Chess Arena logic ---------- */
function s1551_chessDraft(ownedIds, seed){
  if (!ownedIds.length) return [];
  let s = (seed >>> 0) || 1;
  const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
  const pool = ownedIds.slice();
  const out = [];
  while (out.length < 5){
    if (!pool.length) pool.push(...ownedIds);
    out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  }
  return out;
}
function s1551_chessAdd(team, id){
  const t = team[id] || (team[id] = { copies: 0, star: 1, row: 'front' });
  t.copies++;
  while (t.copies >= 3 && t.star < 3){ t.copies -= 3; t.star++; }
  return t;
}
function s1551_chessSynergy(team){
  const fam = {}, cls = {};
  for (const id of Object.keys(team)){
    const h = heroDef(id); if (!h) continue;
    const f = (typeof familyOf === 'function') ? familyOf(id) : h.element;
    fam[f] = (fam[f] || 0) + 1; cls[h.class] = (cls[h.class] || 0) + 1;
  }
  const lines = [];
  let pct = 0;
  for (const f of Object.keys(fam)) if (fam[f] >= 2){
    const p = fam[f] >= 4 ? 20 : 10; pct += p;
    lines.push(f + ' family x' + fam[f] + ' (+' + p + '%)');
  }
  for (const c of Object.keys(cls)) if (cls[c] >= 2){
    const p = cls[c] >= 4 ? 16 : 8; pct += p;
    lines.push(c + ' class x' + cls[c] + ' (+' + p + '%)');
  }
  return { pct, lines };
}
function s1551_chessPower(team){
  /* Rarity equalized: every hero base 100, stars and synergy decide. */
  let base = 0;
  for (const id of Object.keys(team)){
    const t = team[id];
    base += 100 * t.star + t.copies * 25 + (t.row === 'front' ? 10 : 15);
  }
  return Math.round(base * (1 + s1551_chessSynergy(team).pct / 100));
}
function s1551_chessPresetPower(round){ return 260 + round * 150; }

/* ---------- 2. Palace Gate Defense tuning ---------- */
const S1551_GATE_RANGE = { Guardian: 90, Swordsman: 100, Attacker: 120, Rogue: 130,
  Support: 150, Healer: 150, Debuffer: 170, Mage: 190 };
const S1551_GATE_COST = { Guardian: 4, Swordsman: 5, Attacker: 6, Rogue: 5,
  Support: 5, Healer: 5, Debuffer: 6, Mage: 7 };
const S1551_GATE_WEEKLY_GEMS = 30;

const CROWN15_1551 = {
  defaults: {
    ugc: { boss: 0, mut: 0, rar: 4, cls: 0, turns: 12, name: 0,
      cleared: '', code: '', plays: 0, wins: 0 },
    gate: { week: '', claimed: 0, best: 0, runs: 0 },
    kitchen: { dishes: {}, mastery: {}, buff: null, served: 0, cooked: 0 },
    ember: { tokens: 0, clears: 0, guest: false, skin: false, bg: false,
      lastClearDay: '', rerun: 'announced in event news' },
    chess: { run: null, wins: 0, runs: 0, best: 0 },
  },
  titles: { ugc: 'Player Challenge Editor', gate: 'Palace Gate Defense',
    kitchen: 'Palace Kitchen', ember: 'Ember from Beyond', chess: 'Crown Chess Arena' },
  home: [
    ['ugc', 'Player Challenge Editor',
      'Preset boss, mutator and caps become a shareable code. Clear it yourself first. No energy.',
      'crown-mode-ugc'],
    ['gate', 'Palace Gate Defense',
      'Tower-defense event: 1 fixed path, 10 preset waves, your whole roster. No energy.',
      'crown-mode-gate'],
    ['kitchen', 'Palace Kitchen',
      'Cook stage materials into a small 30-minute buff or a bond gift. No diamond buffs.',
      'crown-mode-kitchen'],
    ['ember', 'Ember from Beyond',
      'EMBERLINE crossover event: guest boss, free welfare guest hero, rerun announced.',
      'crown-mode-ember'],
    ['chess', 'Crown Chess Arena',
      'Auto-battler event vs preset teams: draft 5, merge 3 copies, family synergy. No energy.',
      'crown-mode-chess'],
  ],
  buffActive(){
    const c = s1551_state();
    return s1551_buffLeft(c.kitchen) > 0 ? c.kitchen.buff : null;
  },
  buffRates(){ return s1551_kitchenRates(); },
  modes: {
    ugc(scene, W, H){
      const c = s1551_state(), u = c.ugc;
      const restart = () => scene.scene.restart({ mode: 'ugc' });
      scene.note('Build a challenge from preset parts only: boss, mutator, rarity cap, ' +
        'class cap, turn target, template name. No free text, so no chat moderation. ' +
        'You must clear it yourself (simulation check) before the code activates. ' +
        'Playing a code costs no energy. Rewards are badge-only, never farmable materials.');
      const cycle = (key, list, label) => scene.row(label, list[u[key]].name || list[u[key]],
        'Change', () => { u[key] = (u[key] + 1) % list.length; u.cleared = ''; u.code = '';
          persist(); restart(); });
      cycle('boss', S1551_BOSSES, 'Preset boss');
      cycle('mut', S1551_MUTATORS, 'Mutator: ' + S1551_MUTATORS[u.mut].desc);
      cycle('rar', S1551_RARITY_CAPS, 'Team rarity cap');
      cycle('cls', S1551_CLASS_CAPS, 'Team class cap');
      scene.row('Turn target', 'Clear within ' + u.turns + ' turns',
        u.turns >= 30 ? 'Reset 4' : '+2 turns',
        () => { u.turns = u.turns >= 30 ? 4 : u.turns + 2; u.cleared = ''; u.code = '';
          persist(); restart(); });
      cycle('name', S1551_NAME_TEMPLATES, 'Template name (no free text)');
      const code = s1551_ugcEncode(u);
      const active = u.cleared === code;
      scene.row(s1551_ugcName(u),
        'Code ' + code + ' (format v1 + checksum) · ' + (active
          ? 'ACTIVE: you cleared this exact setup'
          : 'INACTIVE: prove you can clear it first'),
        active ? 'Copy Code' : 'Simulate Clear', () => {
          if (active){ s1551_copy(scene, code); return; }
          const bad = s1551_ugcViolation(u);
          if (bad){ uiToast(scene, 'Your party breaks your own cap: ' + bad); return; }
          const sim = s1551_ugcSimClear(u);
          if (!sim.clear){
            uiToast(scene, 'Simulation clear failed: party power ' + sim.have +
              ' vs needed ' + sim.need + '. Lower the boss or raise the turn target.');
            return;
          }
          u.cleared = code; u.code = code; persist();
          uiToast(scene, 'Cleared in simulation. Code is now active: ' + code);
          restart();
        });
      if (active) scene.row('Play your challenge', 'Stage ' + S1551_BOSSES[u.boss].stage +
        ' · no energy · caps checked before entry', 'Play Free', () => {
          const bad = s1551_ugcViolation(u);
          if (bad){ uiToast(scene, 'Party breaks the cap: ' + bad); return; }
          u.plays++; persist();
          tryEnterStage(scene, S1551_BOSSES[u.boss].stage, { free: true, skipStory: true });
        });
      scene.row('Paste a challenge code', 'Version and checksum are verified. ' +
        'Playing costs no energy; badge reward only.', 'Paste Code', () => {
          const input = window.prompt ? window.prompt('Paste challenge code (HCUGC1-...)') : '';
          if (!input) return;
          const dec = s1551_ugcDecode(input);
          if (!dec.ok){ uiToast(scene, 'Invalid code: ' + dec.err); return; }
          const bad = s1551_ugcViolation(dec);
          if (bad){ uiToast(scene, 'Your party breaks this challenge cap: ' + bad); return; }
          u.plays++; persist();
          uiToast(scene, 'Challenge accepted: ' + s1551_ugcName(dec) +
            ' · clear within ' + dec.turns + ' turns');
          tryEnterStage(scene, S1551_BOSSES[dec.boss].stage, { free: true, skipStory: true });
        });
      scene.note('Played ' + u.plays + ' challenge(s). Share codes outside the game freely; ' +
        'a code only carries preset choices, never account data.');
    },

    gate(scene, W, H){
      const c = s1551_state(), g = c.gate, week = s1551_week();
      if (g.week !== week){ g.week = week; g.claimed = 0; persist(); }
      scene.note('Tower-defense event on one fixed palace path: 10 preset waves walk to the ' +
        'gate. Deploy heroes from your own roster on the edge tiles; class sets range ' +
        '(Guardian blocks close, Mage reaches far), deploy points regenerate, ultimates ' +
        'are manual (tap a charged hero). No energy. Weekly reward cap: ' +
        S1551_GATE_WEEKLY_GEMS + ' gems (claimed ' + g.claimed + ' this week, ' + week + ').');
      const bw = Math.min(W - 32, 860), bh = 300;
      const bx = (W - bw) / 2, by = scene._y;
      uiPanel(scene, bx, by, bw, bh, 0x12151c, 0.94);
      const path = [[0.04, 0.78], [0.30, 0.78], [0.30, 0.30], [0.62, 0.30],
        [0.62, 0.72], [0.96, 0.72]].map(p => [bx + p[0] * bw, by + p[1] * bh]);
      const gfx = scene.add.graphics();
      gfx.lineStyle(26, 0x2a2138, 0.95);
      gfx.beginPath(); gfx.moveTo(path[0][0], path[0][1]);
      for (let i = 1; i < path.length; i++) gfx.lineTo(path[i][0], path[i][1]);
      gfx.strokePath();
      gfx.lineStyle(2, 0x8a6d2f, 0.8);
      gfx.beginPath(); gfx.moveTo(path[0][0], path[0][1]);
      for (let i = 1; i < path.length; i++) gfx.lineTo(path[i][0], path[i][1]);
      gfx.strokePath();
      const slots = [[0.16, 0.55], [0.42, 0.55], [0.42, 0.12], [0.74, 0.48],
        [0.16, 0.95], [0.50, 0.92], [0.84, 0.92], [0.84, 0.14]]
        .map(p => ({ x: bx + p[0] * bw, y: by + p[1] * bh, hero: null, img: null, charge: 0 }));
      for (const s of slots){
        const tile = scene.add.graphics();
        tile.fillStyle(0x171a22, 0.95); tile.fillRoundedRect(s.x - 26, s.y - 26, 52, 52, 10);
        tile.lineStyle(1.4, 0x8a6d3b, 0.9); tile.strokeRoundedRect(s.x - 26, s.y - 26, 52, 52, 10);
      }
      uiText(scene, path[path.length - 1][0] - 6, path[path.length - 1][1] - 44,
        'PALACE GATE', 12, COLORS.goldLight, { origin: 0.5, fontStyle: 'bold' });
      scene._y += bh + 14;
      const st = { points: 12, wave: 0, gateHp: 10, running: false, enemies: [], over: false };
      const hud = uiText(scene, W / 2, scene._y,
        'Deploy points 12 · Wave 0/10 · Gate HP 10', 13.5, COLORS.text,
        { origin: 0.5, fontStyle: 'bold' });
      scene._y += 34;
      const refresh = () => hud.setText('Deploy points ' + st.points +
        ' · Wave ' + st.wave + '/10 · Gate HP ' + st.gateHp +
        (st.over ? ' · Run finished' : ''));
      scene.time.addEvent({ delay: 2000, loop: true, callback: () => {
        if (st.points < 20){ st.points++; refresh(); }
        for (const s of slots) if (s.hero && s.charge < 100) s.charge = Math.min(100, s.charge + 4);
      }});
      const finish = (won) => {
        if (st.over) return; st.over = true; st.running = false;
        g.runs++; g.best = Math.max(g.best, st.wave);
        let reward = '';
        if (won){
          const gems = Math.max(0, Math.min(S1551_GATE_WEEKLY_GEMS,
            S1551_GATE_WEEKLY_GEMS - g.claimed));
          g.claimed += gems; HC.save.gems = (HC.save.gems || 0) + gems;
          reward = gems ? ' Weekly reward: +' + gems + ' gems (cap ' +
            S1551_GATE_WEEKLY_GEMS + '/week).' : ' Weekly gem cap already reached.';
        }
        persist(); refresh();
        uiToast(scene, (won ? 'Gate held through wave 10.' :
          'The gate fell on wave ' + st.wave + '.') + reward);
        scene.time.delayedCall(1600, () => scene.scene.restart({ mode: 'gate' }));
      };
      const spawnWave = () => {
        if (st.running || st.over) return;
        if (!slots.some(s => s.hero)){ uiToast(scene, 'Deploy at least one hero first'); return; }
        st.wave++; st.running = true; refresh();
        const count = 3 + st.wave, hp = 60 + st.wave * 45;
        for (let i = 0; i < count; i++){
          scene.time.delayedCall(i * 900, () => {
            if (st.over) return;
            const key = (typeof enemyTextureKey === 'function' &&
              scene.textures.exists(enemyTextureKey('cursed')))
              ? enemyTextureKey('cursed') : null;
            let img;
            if (key){
              img = scene.add.image(path[0][0], path[0][1], key).setOrigin(0.5, 1);
              img.setScale(Math.min(64 / img.height, 64 / img.width));
              img.setFlipX(true); /* enemies walk right toward the gate */
            } else {
              img = scene.add.graphics();
              img.fillStyle(0x7a4fd0, 0.95);
              img.fillPoints([{ x: 0, y: -22 }, { x: 14, y: 0 }, { x: 0, y: 22 }, { x: -14, y: 0 }], true);
              img.setPosition(path[0][0], path[0][1]);
            }
            s1551_add(scene, img);
            const e = { img, hp, maxHp: hp, seg: 0, dead: false,
              speed: 26000 - st.wave * 900 };
            st.enemies.push(e);
            const step = () => {
              if (e.dead || st.over) return;
              e.seg++;
              if (e.seg >= path.length){
                e.dead = true; img.destroy(); st.gateHp--; refresh();
                uiToast(scene, 'An enemy breached the gate. Gate HP ' + st.gateHp);
                if (st.gateHp <= 0) finish(false); else checkWaveEnd();
                return;
              }
              const [tx, ty] = path[e.seg];
              const dist = Math.hypot(tx - img.x, ty - img.y);
              scene.tweens.add({ targets: img, x: tx, y: ty,
                duration: Math.max(300, dist / bw * e.speed), ease: 'Linear',
                onComplete: step });
            };
            step();
          });
        }
      };
      const checkWaveEnd = () => {
        if (!st.running || st.over) return;
        if (st.enemies.some(e => !e.dead)) return;
        st.running = false; st.enemies = [];
        if (st.wave >= 10){ finish(true); return; }
        uiToast(scene, 'Wave ' + st.wave + ' cleared. Deploy more, then start wave ' +
          (st.wave + 1) + '.');
        refresh();
      };
      scene.time.addEvent({ delay: 650, loop: true, callback: () => {
        if (!st.running || st.over) return;
        for (const s of slots){
          if (!s.hero) continue;
          const range = S1551_GATE_RANGE[s.hero.class] || 120;
          const target = st.enemies.filter(e => !e.dead &&
            Math.hypot(e.img.x - s.x, e.img.y - s.y) <= range)
            .sort((a, b) => b.seg - a.seg)[0];
          if (!target) continue;
          const lvl = (HC.save.owned[s.hero.id] || {}).lvl || 1;
          target.hp -= 14 + lvl * 2 + (s.hero.class === 'Mage' ? 10 : 0);
          const beam = scene.add.graphics();
          beam.lineStyle(2.5, 0xb79cff, 0.9);
          beam.lineBetween(s.x, s.y - 30, target.img.x, target.img.y - 24);
          s1551_add(scene, beam);
          scene.tweens.add({ targets: beam, alpha: 0, duration: 220,
            onComplete: () => beam.destroy() });
          if (s.img) scene.tweens.add({ targets: s.img, scaleX: s.img.scaleX * 1.06,
            scaleY: s.img.scaleY * 1.06, duration: 90, yoyo: true });
          if (target.hp <= 0 && !target.dead){
            target.dead = true; st.points = Math.min(20, st.points + 1);
            s.charge = Math.min(100, s.charge + 18);
            scene.tweens.add({ targets: target.img, alpha: 0, y: target.img.y + 8,
              duration: 260, onComplete: () => target.img.destroy() });
            refresh(); checkWaveEnd();
          }
        }
      }});
      scene.row('Start next wave', st.wave >= 10 ? 'All 10 preset waves cleared'
        : 'Preset wave ' + (st.wave + 1) + ' of 10 · fixed path · no energy',
        'Start Wave', spawnWave);
      const roster = s1551_owned().slice(0, 14);
      if (!roster.length) scene.note('No heroes owned yet. Summon a hero, then defend the gate.');
      for (const h of roster){
        const cost = S1551_GATE_COST[h.class] || 5;
        const range = S1551_GATE_RANGE[h.class] || 120;
        scene.row(h.name + ' · ' + h.rarity + ' ' + h.class,
          'Range ' + range + ' · deploy cost ' + cost + ' points' +
          (h.class === 'Guardian' ? ' · cheap blocker near the path' : ''),
          'Deploy ' + cost, () => {
            if (st.over){ uiToast(scene, 'Run finished. Restarting the defense.'); return; }
            if (slots.some(s => s.hero && s.hero.id === h.id)){
              uiToast(scene, h.name + ' is already deployed'); return;
            }
            const slot = slots.find(s => !s.hero);
            if (!slot){ uiToast(scene, 'All 8 edge tiles are occupied'); return; }
            if (st.points < cost){
              uiToast(scene, 'Need ' + cost + ' deploy points (have ' + st.points +
                '). Points regenerate every 2 seconds.'); return;
            }
            st.points -= cost; slot.hero = h; slot.charge = 0; refresh();
            const key = s1551_figKey(scene, h.id);
            if (key){
              const img = scene.add.image(slot.x, slot.y + 24, key).setOrigin(0.5, 1);
              img.setScale(Math.min(78 / img.height, 62 / img.width));
              img.setFlipX(slot.x > bx + bw * 0.55); /* face the path */
              img.setInteractive({ useHandCursor: true });
              img.on('pointerdown', () => {
                if (slot.charge < 100){
                  uiToast(scene, h.name + ' ultimate charging: ' + slot.charge + '%');
                  return;
                }
                slot.charge = 0;
                const r = (S1551_GATE_RANGE[h.class] || 120) * 1.7;
                const flash = scene.add.graphics();
                flash.fillStyle(0x8a5cff, 0.28); flash.fillCircle(slot.x, slot.y, r);
                s1551_add(scene, flash);
                scene.tweens.add({ targets: flash, alpha: 0, duration: 450,
                  onComplete: () => flash.destroy() });
                for (const e of st.enemies){
                  if (e.dead || Math.hypot(e.img.x - slot.x, e.img.y - slot.y) > r) continue;
                  e.hp -= 220;
                  if (e.hp <= 0){ e.dead = true;
                    scene.tweens.add({ targets: e.img, alpha: 0, duration: 260,
                      onComplete: () => e.img.destroy() }); }
                }
                uiToast(scene, h.name + ' ultimate unleashed');
                checkWaveEnd();
              });
              slot.img = img; s1551_add(scene, img);
            }
            uiToast(scene, h.name + ' deployed. Tap the hero when the ultimate is charged.');
          }, false, s1551_figKey(scene, h.id));
      }
      scene.note('Best wave reached: ' + g.best + '/10 · runs: ' + g.runs +
        '. Low-rarity heroes earn their place here: cheap Guardians block, ' +
        'range matters more than rarity.');
    },
    kitchen(scene, W, H){
      const c = s1551_state(), k = c.kitchen;
      const restart = () => scene.scene.restart({ mode: 'kitchen' });
      const left = s1551_buffLeft(k);
      scene.note('Cook stage materials into dishes. One dish buff can be active for ' +
        '30 minutes (small and optional, never required before a boss), or serve a dish ' +
        'to your lobby hero for bond and a family line. Buffs are never sold for diamonds. ' +
        'Materials on hand: ' + Object.keys(S1551_MAT_NAMES)
          .map(m => S1551_MAT_NAMES[m] + ' x' + materialCount(m)).join(' · ') + '.');
      if (left > 0){
        const r = S1551_RECIPES.find(x => x.id === k.buff.id);
        scene.row('Active dish: ' + (r ? r.name : k.buff.id),
          (r ? r.buff : '') + ' · ' + Math.ceil(left / 60000) + ' min left · ends ' +
          wibFmt(k.buff.until) + ' · eating another dish replaces it (with confirmation)',
          'End Buff', () => { k.buff = null; persist();
            uiToast(scene, 'Dish buff ended'); restart(); });
      }
      const lobbyId = (HC.prefs && HC.prefs.lobbyHero && HC.save.owned[HC.prefs.lobbyHero])
        ? HC.prefs.lobbyHero : s1551_party()[0];
      const lobbyHero = lobbyId ? heroDef(lobbyId) : null;
      for (const r of S1551_RECIPES){
        const unlocked = k.cooked >= r.unlock;
        const have = k.dishes[r.id] || 0;
        const can = s1551_cookable(r);
        const costTxt = Object.keys(r.cost)
          .map(m => S1551_MAT_NAMES[m] + ' x' + r.cost[m] + ' (have ' + materialCount(m) + ')')
          .join(' + ');
        const y = scene._y; scene._y += 104;
        uiPanel(scene, 16, y, W - 32, 96, 0x12151c, 0.94);
        uiText(scene, 32, y + 10, r.name + (unlocked ? '' : ' (locked)'),
          14.5, COLORS.text, { fontStyle: 'bold' });
        uiText(scene, 32, y + 34, unlocked
          ? 'Buff: ' + r.buff + ' for 30 min · dishes ready: ' + have +
            ' · mastery ' + (k.mastery[r.id] || 0) + ' · cost ' + costTxt
          : 'Unlocks after cooking ' + r.unlock + ' dishes total (now ' + k.cooked +
            '). Recipes open step by step; nothing ever burns.',
          12, COLORS.textDim, { wordWrap: { width: W - 64 } });
        const bw2 = Math.min(150, (W - 80) / 4);
        const cook = (n) => {
          if (!unlocked){ uiToast(scene, r.name + ' is still locked'); return; }
          const qty = Math.min(n, s1551_cookable(r), 10);
          if (qty <= 0){ uiToast(scene, 'Not enough materials for ' + r.name); return; }
          for (const mid of Object.keys(r.cost))
            HC.save.materials[mid] = materialCount(mid) - r.cost[mid] * qty;
          k.dishes[r.id] = have + qty; k.cooked += qty;
          k.mastery[r.id] = (k.mastery[r.id] || 0) + qty;
          persist(); uiToast(scene, 'Cooked ' + qty + 'x ' + r.name); restart();
        };
        uiButton(scene, 32 + bw2 / 2, y + 76, bw2, 34, 'Cook x1',
          () => cook(1), { fontSize: 12, disabled: !unlocked || can <= 0 });
        uiButton(scene, 40 + bw2 * 1.5, y + 76, bw2, 34, 'Cook All',
          () => cook(10), { fontSize: 12, disabled: !unlocked || can <= 0 });
        uiButton(scene, 48 + bw2 * 2.5, y + 76, bw2, 34,
          left > 0 ? 'Eat (replace)' : 'Eat: 30m Buff', () => {
            if (have <= 0){ uiToast(scene, 'Cook ' + r.name + ' first'); return; }
            if (left > 0 && window.confirm &&
                !window.confirm('Replace the active dish buff with ' + r.name + '?')) return;
            k.dishes[r.id] = have - 1;
            k.buff = { id: r.id, until: Date.now() + 30 * 60000 };
            persist();
            uiToast(scene, r.name + ' active: ' + r.buff + ' until ' + wibFmt(k.buff.until));
            restart();
          }, { fontSize: 12, disabled: have <= 0 });
        uiButton(scene, 56 + bw2 * 3.5, y + 76, bw2, 34, 'Serve Hero', () => {
            if (have <= 0){ uiToast(scene, 'Cook ' + r.name + ' first'); return; }
            if (!lobbyHero){ uiToast(scene, 'No lobby hero to serve yet'); return; }
            k.dishes[r.id] = have - 1; k.served++;
            const fam = (typeof familyOf === 'function') ? familyOf(lobbyHero.id) : '';
            const liked = fam && fam.indexOf(r.like) >= 0;
            const gain = liked ? 15 : 8;
            const o = HC.save.owned[lobbyHero.id];
            o.bond = (o.bond || 0) + gain;
            persist();
            uiToast(scene, lobbyHero.name + (liked
              ? ': "This tastes like home." +' + gain + ' bond'
              : ': "Thank you. I will eat every bite." +' + gain + ' bond'));
            restart();
          }, { fontSize: 12, disabled: have <= 0 || !lobbyHero });
      }
      scene.note('Dishes served to heroes: ' + k.served + ' · total cooked: ' + k.cooked +
        '. One tap Cook All makes up to 10 at once; there is no timing mini-game.');
    },

    ember(scene, W, H){
      const c = s1551_state(), e = c.ember;
      const restart = () => scene.scene.restart({ mode: 'ember' });
      const today = crownToday();
      scene.note('Ember from Beyond: a crossover with EMBERLINE, our own sister world. ' +
        'Guest boss, ember lobby background and a themed skin, with one guest hero earned ' +
        'free as welfare from the event, never a limited banner. Pity is not split into a ' +
        'separate pool, and the rerun is announced ahead in event news, so nothing here is ' +
        'gone forever. Guest art is painted to blend with the dark fantasy court.');
      const artY = scene._y;
      uiPanel(scene, 16, artY, W - 32, 230, 0x12151c, 0.94);
      if (scene.textures.exists('crown-ember-bg')){
        const bg = scene.add.image(W / 2, artY + 115, 'crown-ember-bg');
        bg.setScale(Math.max((W - 40) / bg.width, 222 / bg.height));
        const clip = scene.add.graphics();
        clip.fillStyle(0xffffff, 1); clip.fillRect(20, artY + 4, W - 40, 222);
        try { bg.setMask(clip.createGeometryMask()); } catch (err) {}
        clip.setVisible(false);
      }
      const showFig = (key, x, label) => {
        if (!scene.textures.exists(key)) return;
        const im = scene.add.image(x, artY + 224, key).setOrigin(0.5, 1);
        im.setScale(Math.min(205 / im.height, (W * 0.30) / im.width));
        uiText(scene, x, artY + 8, label, 12, COLORS.goldLight,
          { origin: 0.5, fontStyle: 'bold' });
      };
      showFig('crown-ember-hero', W * 0.28, e.guest ? 'Guest hero: yours' : 'Guest hero (welfare)');
      showFig('crown-ember-boss', W * 0.72, 'Guest boss: Ember Golem King');
      if (e.skin) showFig('crown-ember-skin', W * 0.50, 'Ember skin');
      scene._y += 244;
      scene.row('Guest boss stage', 'Preset event stage (Ember Tyrant) · no energy · ' +
        'clearing pays 40 Ember Tokens once per day (today: ' +
        (e.lastClearDay === today ? 'already paid' : 'not yet') + ')',
        'Fight Free', () => {
          tryEnterStage(scene, '2-B', { free: true, skipStory: true });
        });
      scene.row('Report event clear', 'Simulation check: your party power vs the guest ' +
        'boss. Tokens are capped daily so the event cannot be farmed.',
        'Claim 40 Tokens', () => {
          if (e.lastClearDay === today){
            uiToast(scene, 'Daily Ember Tokens already claimed. Come back tomorrow.'); return;
          }
          if (s1551_partyPower() < 70){
            uiToast(scene, 'Simulation: party too weak for the guest boss (power ' +
              s1551_partyPower() + ' vs 70). Level your party first.'); return;
          }
          e.lastClearDay = today; e.clears++; e.tokens += 40; persist();
          uiToast(scene, 'Guest boss cleared in simulation: +40 Ember Tokens (' +
            e.tokens + ' total)'); restart();
        });
      scene.row('Welfare guest hero: Ember', e.guest
        ? 'Ember is in your roster (SSR Swordsman, fire). Put her in Formation, ' +
          'set her as lobby hero, or take her into battle. She was never on a limited banner.'
        : 'Free at 100 Ember Tokens (have ' + e.tokens + '). She joins your roster ' +
          'as a playable SSR hero. Not a banner, no pity split.',
        e.guest ? 'Open Roster' : 'Claim Free', () => {
          if (e.guest){ scene.scene.start('Roster'); return; }
          if (e.tokens < 100){
            uiToast(scene, 'Need 100 Ember Tokens (have ' + e.tokens + ')'); return;
          }
          e.tokens -= 100; e.guest = true;
          if (!HC.save.owned['ember-guest'])
            HC.save.owned['ember-guest'] = { lvl: 1, xp: 0, bond: 0, battles: 0, star: 0 };
          persist();
          uiToast(scene, 'Ember joined your roster free as event welfare'); restart();
        });
      scene.row('Ember lobby background', e.bg
        ? 'Unlocked: ember hall background for the lobby'
        : 'Unlock at 60 Ember Tokens (have ' + e.tokens + ')',
        e.bg ? 'Unlocked' : 'Unlock 60', () => {
          if (e.bg){ uiToast(scene, 'Background already unlocked'); return; }
          if (e.tokens < 60){ uiToast(scene, 'Need 60 Ember Tokens (have ' + e.tokens + ')'); return; }
          e.tokens -= 60; e.bg = true; persist();
          uiToast(scene, 'Ember lobby background unlocked'); restart();
        });
      scene.row('Themed ember skin', e.skin
        ? 'Unlocked: violet ember skin shown above'
        : 'Unlock at 80 Ember Tokens (have ' + e.tokens + ') · cosmetic only',
        e.skin ? 'Unlocked' : 'Unlock 80', () => {
          if (e.skin){ uiToast(scene, 'Skin already unlocked'); return; }
          if (e.tokens < 80){ uiToast(scene, 'Need 80 Ember Tokens (have ' + e.tokens + ')'); return; }
          e.tokens -= 80; e.skin = true; persist();
          uiToast(scene, 'Themed ember skin unlocked'); restart();
        });
      scene.note('Event clears: ' + e.clears + ' · Ember Tokens: ' + e.tokens +
        '. Tokens stay valid for the announced rerun; they never burn at event end.');
    },

    chess(scene, W, H){
      const c = s1551_state(), ch = c.chess;
      const restart = () => scene.scene.restart({ mode: 'chess' });
      scene.note('Auto-battler event: 8 rounds against preset teams (labelled honestly, ' +
        'no fake PvP). Each round draft 1 of 5 heroes you own; rarity is equalized here, ' +
        'so a wide collection beats a deep wallet. Three copies merge into a star, family ' +
        'and class synergy count, front and back rows matter, then the battle runs itself. ' +
        'No energy.');
      const ownedIds = s1551_owned().map(h => h.id);
      if (!ownedIds.length){
        scene.row('No heroes yet', 'Summon a hero first, then draft from your roster',
          'Summon', () => scene.scene.start('Summon'));
        return;
      }
      if (!ch.run){
        scene.row('Start a run', '8 rounds vs preset teams · wins so far: ' + ch.wins +
          ' · runs: ' + ch.runs + ' · best: ' + ch.best + '/8 wins',
          'Start Run', () => {
            ch.run = { round: 1, wins: 0, team: {},
              offer: s1551_chessDraft(ownedIds, Date.now() % 2147483647), log: [] };
            ch.runs++; persist(); restart();
          });
        return;
      }
      const run = ch.run;
      const syn = s1551_chessSynergy(run.team);
      scene.row('Round ' + run.round + ' of 8 · wins ' + run.wins,
        'Team power ' + s1551_chessPower(run.team) + ' vs preset team ' +
        s1551_chessPresetPower(run.round) +
        (syn.lines.length ? ' · synergy: ' + syn.lines.join(', ') : ' · no synergy yet'),
        'Abandon', () => { ch.run = null; persist();
          uiToast(scene, 'Run abandoned'); restart(); });
      scene.note('Draft: pick 1 of these 5 owned heroes (rarity equalized). ' +
        'Picking a hero you already field adds a copy; 3 copies merge into a star.');
      for (const id of run.offer){
        const h = heroDef(id); if (!h) continue;
        const t = run.team[id];
        const fam = (typeof familyOf === 'function') ? familyOf(id) : h.element;
        scene.row(h.name + ' · ' + h.class + ' · ' + fam,
          t ? 'Fielded: star ' + t.star + ', copies ' + t.copies + '/3, ' + t.row + ' row'
            : 'New piece for your board',
          'Draft', () => {
            const before = t ? t.star : 0;
            const nt = s1551_chessAdd(run.team, id);
            run.offer = [];
            persist();
            uiToast(scene, nt.star > before
              ? h.name + ' merged into star ' + nt.star
              : h.name + ' drafted (' + nt.copies + '/3 copies)');
            restart();
          }, false, s1551_figKey(scene, id));
      }
      for (const id of Object.keys(run.team)){
        const h = heroDef(id), t = run.team[id];
        scene.row('Board: ' + h.name, 'Star ' + t.star + ' · copies ' + t.copies +
          '/3 · ' + t.row + ' row' + (t.row === 'front'
            ? ' (tanks first)' : ' (safer, stronger strikes)'),
          t.row === 'front' ? 'Move Back' : 'Move Front', () => {
            t.row = t.row === 'front' ? 'back' : 'front'; persist(); restart();
          }, false, s1551_figKey(scene, id));
      }
      if (run.log.length)
        scene.note('Last battle summary: ' + run.log.join(' · '));
      scene.row('Auto-battle round ' + run.round,
        run.offer.length ? 'Draft a hero first, then battle'
          : 'Your board fights the preset team on its own. Watch the summary unfold.',
        'Auto-Battle', () => {
          if (run.offer.length){ uiToast(scene, 'Draft 1 of the 5 heroes first'); return; }
          const mine = s1551_chessPower(run.team);
          const foe = s1551_chessPresetPower(run.round);
          const ids = Object.keys(run.team);
          const lines = ids.map((id, i) => {
            const h = heroDef(id), t = run.team[id];
            return h.name + ' (star ' + t.star + ', ' + t.row + ') ' +
              (i % 2 ? 'holds the line' : 'strikes first');
          });
          lines.push('Synergy +' + syn.pct + '%');
          const won = mine >= foe;
          lines.push(won ? 'Preset team broken: round won ' + mine + ' vs ' + foe
            : 'Preset team stands: round lost ' + mine + ' vs ' + foe);
          run.log = lines;
          if (won){ run.wins++; ch.wins++; }
          ch.best = Math.max(ch.best, run.wins);
          const finished = run.round >= 8;
          if (finished){
            const gems = run.wins * 5;
            HC.save.gems = (HC.save.gems || 0) + gems;
            lines.push('Run complete: ' + run.wins + '/8 wins, +' + gems + ' gems');
            ch.run = null;
          } else {
            run.round++;
            run.offer = s1551_chessDraft(ownedIds,
              (Date.now() + run.round * 7919) % 2147483647);
          }
          persist();
          /* Animated summary: figures lunge while lines appear one by one. */
          const baseY = scene._y + 10;
          ids.slice(0, 6).forEach((id, i) => {
            const key = s1551_figKey(scene, id); if (!key) return;
            const img = scene.add.image(W * (0.18 + i * 0.13), baseY + 70, key)
              .setOrigin(0.5, 1);
            img.setScale(Math.min(84 / img.height, 66 / img.width));
            s1551_add(scene, img);
            scene.tweens.add({ targets: img, x: img.x + 26, duration: 320,
              delay: i * 260, yoyo: true, ease: 'Sine.easeInOut' });
          });
          scene._y += 96;
          lines.forEach((ln, i) => {
            scene.time.delayedCall(300 + i * 420, () => {
              const t = uiText(scene, W / 2, baseY + 92 + i * 24, ln, 13,
                i === lines.length - 1 ? COLORS.goldLight : COLORS.text,
                { origin: 0.5, align: 'center', wordWrap: { width: W - 80 } });
              s1551_add(scene, t);
            });
          });
          scene.time.delayedCall(600 + lines.length * 420, restart);
        });
    },
  },
};


/* ---- Scan 13:51+14:51+15:51 glue (17 Des 2026, Zulfan gas 15:57) ---- */
const CROWN15_ALL={defaults:Object.assign({},CROWN15_1351.defaults,CROWN15_1451.defaults,CROWN15_1551.defaults),
 titles:Object.assign({},CROWN15_1351.titles,CROWN15_1451.titles,CROWN15_1551.titles),
 home:[...CROWN15_1351.home,...CROWN15_1451.home,...CROWN15_1551.home].map(r=>[r[0],r[1],r[2]]),
 modes:Object.assign({},CROWN15_1351.modes,CROWN15_1451.modes,CROWN15_1551.modes)};
function crown15Ensure(c){ for(const k of Object.keys(CROWN15_ALL.defaults)) if(c[k]===undefined) c[k]=JSON.parse(JSON.stringify(CROWN15_ALL.defaults[k])); return c; }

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
    LiveOpsScene, PrologueScene, BondScene, BagScene, CraftScene, SpireScene, HuntScene, ExpeditionScene, TalentScene, LabyrinthScene, ArenaScene, GuildScene, CourtScene, CrownScene],
  audio: { disableWebAudio: false },
  fps: { target: 60 },
  render: { antialias: true, roundPixels: true, powerPreference: 'high-performance' },
  banner: false,
};
(function startGame(){
  const game = new Phaser.Game(config);
  HC.game = game;
  game.events.once('ready', () => applyGfx());
  setTimeout(applyGfx, 600);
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
    pity: () => ({ ...pityState() }),
    pitySet: (ssr, ur) => { const p = pityState(); p.ssr = ssr | 0; p.ur = ur | 0; persist(); return { ...p }; },
    summonMode: (n, mode) => { const r = doSummon(n || 1, mode || 'diamond');
      return r ? r.map(x => ({ id: x.hero.id, rarity: x.hero.rarity })) : null; },
    courtState: () => JSON.parse(JSON.stringify({ dispatch: courtState().dispatch,
      crownAwaken: courtState().crownAwaken, thornCourt: courtState().thornCourt,
      selector: courtState().selector, comfort: courtComfort() })),
    doSummon: (n) => { const r = doSummon(n || 1);
      return r ? r.map(x => ({ id:x.hero.id, rarity:x.hero.rarity, isNew:x.isNew, starBefore:x.starBefore, starAfter:x.starAfter, starCap:x.starCap, dawnGain:x.dawnGain,
        fragments:x.fragments, fragmentTotal:x.fragmentTotal })) : null; },
    // CP + Energy (9 Des 2026) — helper untuk smoke test / debug.
    heroBond: (id) => ({ lv: bondLv(id), pts: heroBondPts(id),
      bonus: heroBondStatBonus(id), claimed: { ...((HC.save.heroBondClaimed || {})[id] || {}) } }),
    addHeroBond: (id, pts) => addHeroBond(id, pts),
    claimHeroBond: (id) => claimHeroBondRewards(id),
    bondGiftDrop: (stageId) => rollBondGiftDrop(stageDef(stageId), false),
    courtQuests: () => JSON.parse(JSON.stringify(courtQuestState())),
    courtQuestRarities: () => COURT_QUEST_RARITIES.map(r => ({ id: r.id, heroes: r.heroes, hours: r.hours, gold: r.gold, gems: r.gems })),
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
