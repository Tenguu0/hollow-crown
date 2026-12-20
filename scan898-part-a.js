/* scan898 part A — 15 features + 2 reserves. Local systems only:
   state in save.scan898, costs/rewards via core spend/reward, no server.
   English UI, scroll only, no emoji. */
(function(){
'use strict';
const F = window.__hc898Features = window.__hc898Features || [];
const STAR_CAP = { UR:10, SSR:8, SR:6, R:5, N:4 };

function st(c,k,def){ if(!c.S[k] || typeof c.S[k]!=='object') c.S[k]=def; return c.S[k]; }
function afford(c,cost){
  const sv=c.save||{};
  if(cost.gold && (sv.gold||0)<cost.gold) return 'Not enough Gold ('+(sv.gold||0)+'/'+cost.gold+').';
  if(cost.gems && (sv.gems||0)<cost.gems) return 'Not enough Diamond ('+(sv.gems||0)+'/'+cost.gems+').';
  if(cost.energy && (sv.energy||0)<cost.energy) return 'Not enough Energy ('+(sv.energy||0)+'/'+cost.energy+').';
  if(cost.essence && (c.S.essence||0)<cost.essence) return 'Not enough Crown Essence ('+(c.S.essence||0)+'/'+cost.essence+').';
  return null;
}
function pay(c,cost){ const e=afford(c,cost); if(e) return e; return c.spend(cost)?'Not enough resources.':null; }
function cpOf(h){
  try{ if(typeof heroCP==='function'){ const v=heroCP(h.id); if(isFinite(v)&&v>0) return Math.round(v); } }catch(e){}
  const b=h.base_stats||{};
  return Math.round(((b.hp||100)+(b.atk||10)*6+(b.def||10)*6+(b.spd||10)*4+(b.mp||10))*18);
}
function seedOf(s){ let h=2166136261; s=String(s); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0); }
function daysBetween(a,b){ return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000); }
function addDays(dateStr,n){ const d=new Date(Date.parse(dateStr+'T00:00:00Z')+n*86400000); return d.toISOString().slice(0,10); }
function row(inner){ return '<div class="hc898-row">'+inner+'</div>'; }
function grid(cells){ return '<div class="hc898-grid">'+cells.join('')+'</div>'; }
function cell(title,body){ return '<div class="hc898-cell"><b>'+title+'</b><br>'+body+'</div>'; }
function note(t){ return '<p>'+t+'</p>'; }

/* 1 — Selector awakening from login coins */
F.push({ id:'selector-awakening', title:'Selector Awakening', cat:'Economy',
  desc:'Claim login coins once a day. Spend 30 coins to choose one owned SSR or UR hero and grant that hero an Awakening Token (plus one Awaken Stone in your bag). Local record, kept per hero.',
  render(c){
    const s=st(c,'selAwk',{coins:0,lastClaim:'',tokens:{}});
    const pool=c.owned.filter(h=>h.rarity==='SSR'||h.rarity==='UR');
    const claimed=s.lastClaim===c.today;
    let h=note('Login Coins: <b>'+s.coins+'</b> · Daily claim: +5 coins'+(claimed?' (claimed today)':'')+'.')
      + c.bar(Math.min(s.coins,30),30,'Coins toward a selector')
      + row(c.btn('claim','Claim +5 Login Coins','',claimed));
    if(!pool.length) h+=note('No owned SSR or UR hero yet. Summon one first, then return here to choose.');
    else h+=row(c.heroSelect('selAwkHero',pool)+c.btn('exchange','Exchange 30 Coins for Token','',s.coins<30));
    const held=Object.keys(s.tokens).filter(id=>s.tokens[id]>0);
    h+= held.length
      ? grid(held.map(id=>cell(c.esc(c.heroName(id)),'Awakening Tokens: '+s.tokens[id]+'<br>Recorded bonus note: +'+(s.tokens[id]*2)+'% ATK and HP for this hero.')))
      : note('No Awakening Tokens held yet.');
    return h;
  },
  actions:{
    claim(c){ const s=st(c,'selAwk',{coins:0,lastClaim:'',tokens:{}});
      if(s.lastClaim===c.today) return 'Already claimed today. Come back tomorrow.';
      s.lastClaim=c.today; s.coins+=5; c.log('Selector Awakening: +5 login coins.');
      return 'Claimed +5 Login Coins. Balance: '+s.coins+'.'; },
    exchange(c){ const s=st(c,'selAwk',{coins:0,lastClaim:'',tokens:{}});
      const id=c.selVal('selAwkHero'); const hero=c.owned.find(h=>h.id===id);
      if(!hero||(hero.rarity!=='SSR'&&hero.rarity!=='UR')) return 'Choose an owned SSR or UR hero first.';
      if(s.coins<30) return 'Not enough Login Coins ('+s.coins+'/30).';
      s.coins-=30; s.tokens[id]=(s.tokens[id]||0)+1;
      const r=c.reward({mat:'awaken-stone',matQty:1});
      c.log('Selector Awakening: token granted to '+hero.name+'.');
      return hero.name+' received an Awakening Token ('+s.tokens[id]+' held, +'+(s.tokens[id]*2)+'% ATK/HP note recorded). '+r+'.'; }
  }});

/* 2 — Weak-hero improvement promise */
F.push({ id:'weak-hero-promise', title:'Weak Hero Promise', cat:'Heroes',
  desc:'Your lowest-CP owned heroes are listed here. Fund a promise with Gold votes; at 3 votes the promised improvement can be applied once per hero as a permanent recorded CP bonus in the chronicle.',
  render(c){
    const s=st(c,'weak',{votes:{}});
    c.S.weakBuff=c.S.weakBuff||{};
    if(!c.owned.length) return note('No heroes owned yet. Summon a hero first.');
    const low=c.owned.map(h=>({h,cp:cpOf(h)})).sort((a,b)=>a.cp-b.cp).slice(0,8);
    return note('Vote cost: 100 Gold. Apply at 3 votes: permanent recorded bonus of +150 CP for that hero (local chronicle record), once per hero.')
      + grid(low.map(x=>{
          const id=x.h.id, v=s.votes[id]||0, done=!!c.S.weakBuff[id];
          return cell(c.esc(x.h.name)+' · '+x.h.rarity+' · '+x.h.class,
            'CP '+x.cp+'<br>'+(done?'Promise applied: +150 CP recorded.':'Votes '+v+'/3')
            +'<div class="hc898-row">'+c.btn('vote','Vote 100 Gold',id,done)
            +c.btn('apply','Apply Promise',id,done||v<3)+'</div>');
        }));
  },
  actions:{
    vote(c,id){ const s=st(c,'weak',{votes:{}}); c.S.weakBuff=c.S.weakBuff||{};
      if(c.S.weakBuff[id]) return c.heroName(id)+' already received the promise.';
      const e=pay(c,{gold:100}); if(e) return e;
      s.votes[id]=(s.votes[id]||0)+1;
      return 'Vote recorded for '+c.heroName(id)+' ('+s.votes[id]+'/3).'; },
    apply(c,id){ const s=st(c,'weak',{votes:{}}); c.S.weakBuff=c.S.weakBuff||{};
      if(c.S.weakBuff[id]) return 'Promise already applied to '+c.heroName(id)+'.';
      if((s.votes[id]||0)<3) return c.heroName(id)+' needs 3 votes first ('+(s.votes[id]||0)+'/3).';
      c.S.weakBuff[id]=true;
      c.log('Weak Hero Promise applied to '+c.heroName(id)+': +150 CP recorded.');
      return 'Promise kept. '+c.heroName(id)+' gained a permanent recorded +150 CP bonus in the chronicle.'; }
  }});

/* 3 — Blessing: choose 1 of 3 before a run */
const BLESSINGS=[
  {id:'ember', name:'Ember Blessing', text:'Next battle reward: +1200 Gold.', reward:{gold:1200}},
  {id:'tide', name:'Tide Blessing', text:'Next battle reward: +40 Energy.', reward:{energy:40}},
  {id:'crown', name:'Crown Blessing', text:'Next battle reward: +6 Crown Essence.', reward:{essence:6}},
  {id:'gem', name:'Gem Blessing', text:'Next battle reward: +8 Diamond.', reward:{gems:8}},
  {id:'feather', name:'Feather Blessing', text:'Next battle reward: +2 Feather.', reward:{mat:'feather',matQty:2}},
  {id:'feast', name:'Feast Blessing', text:'Next battle reward: +600 Gold and +20 Energy.', reward:{gold:600,energy:20}}
];
function blessingsToday(c){
  const start=seedOf(c.today)%BLESSINGS.length, out=[];
  for(let i=0;i<3;i++) out.push(BLESSINGS[(start+i*2)%BLESSINGS.length]);
  return out;
}
F.push({ id:'blessing-1of3', title:'Blessing: Choose 1 of 3', cat:'Modes',
  desc:'Pick one of today\'s three blessings before your run. It is stored, then consumed when you claim the battle reward here. One blessing cycle per day.',
  render(c){
    const s=st(c,'blessing',{chosen:'',day:'',claimedDay:''});
    const opts=blessingsToday(c);
    const chosen=BLESSINGS.find(b=>b.id===s.chosen);
    let h='';
    if(s.claimedDay===c.today) h+=note('Today\'s blessing reward is already claimed. A new set of three arrives tomorrow.');
    else if(chosen && s.day===c.today) h+=note('Stored blessing: <b>'+c.esc(chosen.name)+'</b> — '+c.esc(chosen.text))
      + row(c.btn('claim','Claim Battle Reward (consume blessing)'));
    else h+=grid(opts.map(b=>cell(c.esc(b.name),c.esc(b.text)+'<div class="hc898-row">'+c.btn('choose','Choose',b.id)+'</div>')));
    return h;
  },
  actions:{
    choose(c,id){ const s=st(c,'blessing',{chosen:'',day:'',claimedDay:''});
      if(s.claimedDay===c.today) return 'Today\'s blessing is already claimed.';
      if(s.chosen&&s.day===c.today) return 'A blessing is already stored for today.';
      if(!blessingsToday(c).find(b=>b.id===id)) return 'That blessing is not offered today.';
      s.chosen=id; s.day=c.today;
      const b=BLESSINGS.find(x=>x.id===id);
      c.log('Blessing chosen: '+b.name+'.');
      return b.name+' stored. Claim the battle reward here to consume it.'; },
    claim(c){ const s=st(c,'blessing',{chosen:'',day:'',claimedDay:''});
      if(s.claimedDay===c.today) return 'Already claimed today. A new set arrives tomorrow.';
      const b=BLESSINGS.find(x=>x.id===s.chosen);
      if(!b||s.day!==c.today) return 'Choose one of today\'s blessings first.';
      s.claimedDay=c.today; s.chosen='';
      const r=c.reward(b.reward);
      c.log('Blessing consumed: '+b.name+' ('+r+').');
      return b.name+' consumed. Reward: '+r+'.'; }
  }});

/* 4 — Title screen Continue with place, time, weather */
F.push({ id:'title-continue', title:'Title: Continue', cat:'QoL',
  desc:'The title screen puts Continue first, with your save summary, the place you left, the real local time, and today\'s weather over the Hollow Crown.',
  render(c){
    const sv=c.save||{};
    const cleared=sv.cleared&&typeof sv.cleared==='object'?Object.keys(sv.cleared).filter(k=>sv.cleared[k]):[];
    let place='Thornwood Gate';
    if(cleared.length){
      const chapters=cleared.map(k=>parseInt(String(k).split('-')[0],10)).filter(n=>isFinite(n));
      const ch=chapters.length?Math.max.apply(null,chapters):1;
      place=['','Thornwood','Emberfall Ruins','Frostmere','The Hollow Crown'][Math.min(ch,4)]||('Chapter '+ch);
    }
    const weathers=['Clear dawn, thorn petals drifting','Low mist over the road','Warm rain, lanterns lit early','Cold wind from Frostmere','Golden evening haze','Quiet snowfall at the gate'];
    const weather=weathers[seedOf(c.today)%weathers.length];
    const now=new Date();
    const time=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
    const summary=cleared.length
      ? 'Stages cleared: '+(sv.clearedCount||cleared.length)+' · Heroes owned: '+c.owned.length
      : 'Heroes owned: '+c.owned.length+' · Party power: '+c.power;
    const last=c.S.titleContinue;
    return grid([
        cell('Place',c.esc(place)),
        cell('Local time',time+' · '+c.today),
        cell('Weather',c.esc(weather)),
        cell('Save summary',summary+'<br>Gold '+(sv.gold||0)+' · Diamond '+(sv.gems||0)+' · Energy '+(sv.energy||0)+'/150')
      ])
      + row(c.btn('continue','CONTINUE — '+place))
      + note(last?('Last continued: '+c.esc(last.date)+' at '+c.esc(last.at)+'.'):'Continue has not been pressed from this title board yet.');
  },
  actions:{
    continue(c){ const now=new Date();
      const at=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
      c.S.titleContinue={date:c.today,at:at};
      c.log('Title Continue pressed at '+at+'.');
      return 'Continuing your journey. Close this board to return to the lobby.'; }
  }});

/* 5 — Seasonal mystery box with pity */
const BOX_TABLE=[
  {label:'800 Gold', weight:35, reward:{gold:800}},
  {label:'30 Energy', weight:25, reward:{energy:30}},
  {label:'5 Crown Essence', weight:20, reward:{essence:5}},
  {label:'Potion x3', weight:12, reward:{mat:'potion',matQty:3}},
  {label:'15 Diamond', weight:8, reward:{gems:15}, diamond:true}
];
F.push({ id:'mystery-box', title:'Seasonal Mystery Box', cat:'Economy',
  desc:'Open the seasonal box for 500 Gold. The full weighted table is shown below. Pity: the 10th box since your last Diamond is guaranteed to hold 30 Diamond.',
  render(c){
    const s=st(c,'mystery',{opened:0,pity:0,last:''});
    return note('Cost: 500 Gold · Opened: '+s.opened+(s.last?' · Last box: '+c.esc(s.last):''))
      + c.bar(s.pity,10,'Pity toward guaranteed Diamond')
      + grid(BOX_TABLE.map(t=>cell(c.esc(t.label),'Chance '+t.weight+'%')))
      + note('Guarantee: box number 10 since the last Diamond always holds 30 Diamond instead of the table roll.')
      + row(c.btn('open','Open Box — 500 Gold'));
  },
  actions:{
    open(c){ const s=st(c,'mystery',{opened:0,pity:0,last:''});
      const e=pay(c,{gold:500}); if(e) return e;
      s.opened++;
      let label, r;
      if(s.pity>=9){ label='30 Diamond (pity guarantee)'; r=c.reward({gems:30}); s.pity=0; }
      else{
        let roll=Math.random()*100, pick=BOX_TABLE[0];
        for(const t of BOX_TABLE){ if(roll<t.weight){ pick=t; break; } roll-=t.weight; }
        label=pick.label; r=c.reward(pick.reward);
        s.pity=pick.diamond?0:s.pity+1;
      }
      s.last=label;
      c.log('Mystery Box opened: '+label+'.');
      return 'The box held '+label+'. Reward: '+r+'. Pity now '+s.pity+'/10.'; }
  }});

/* 6 — Guild dimension expedition, 12 scroll nodes */
const EXP_NODES=[
  'Thorn Gate','Ashen Ford','Mirror Hollow','Ember Stair','Frost Bridge','Root Cathedral',
  'Void Market','Sunken Bell','Starless Vault','Crown Antechamber','Throne of Thorns','Dimension Warden (Boss)'
];
function expSeason(c){ return c.today.slice(0,7); }
function expState(c){
  const s=st(c,'guildExp',{season:'',cleared:{},contrib:0,claimed:false,dailyDay:'',daily:{}});
  if(s.season!==expSeason(c)){ s.season=expSeason(c); s.cleared={}; s.contrib=0; s.claimed=false; s.daily={}; s.dailyDay=''; }
  if(s.dailyDay!==c.today){ s.dailyDay=c.today; s.daily={}; }
  return s;
}
function expReq(i){ return 20000+i*15000+(i===11?35000:0); }
function expEnergy(i){ return i===11?30:10+i*2; }
F.push({ id:'guild-expedition', title:'Guild Dimension Expedition', cat:'Guild',
  desc:'A 12-node dimension map for your guild (local NPC guild record, no server). Clear nodes in order with Energy; your party power must meet each node. The boss node unlocks last. Season resets monthly.',
  render(c){
    const s=expState(c);
    const clearedCount=EXP_NODES.filter((_,i)=>s.cleared[i]).length;
    let h=note('Season '+c.esc(s.season)+' · Contribution: '+s.contrib+' · Party power: '+c.power)
      + c.bar(clearedCount,12,'Nodes cleared');
    h+=grid(EXP_NODES.map((name,i)=>{
      const done=!!s.cleared[i], locked=i>0&&!s.cleared[i-1];
      const rerun=done&&!s.daily[i];
      return cell((i+1)+'. '+c.esc(name),
        'Power needed: '+expReq(i)+'<br>Energy: '+expEnergy(i)+'<br>'
        +(done?'Cleared.':locked?'Locked: clear the previous node.':'Open.')
        +'<div class="hc898-row">'+c.btn('run',done?'Re-run (daily)':'Clear Node',String(i),locked||(done&&!rerun))+'</div>');
    }));
    h+=note('Season reward at 12/12 nodes: 50 Diamond and 20 Crown Essence, once per season.')
      + row(c.btn('claim','Claim Season Reward','',clearedCount<12||s.claimed))
      + (s.claimed?note('Season reward already claimed.'):'');
    return h;
  },
  actions:{
    run(c,arg){ const s=expState(c); const i=parseInt(arg,10);
      if(!(i>=0&&i<12)) return 'Unknown node.';
      if(i>0&&!s.cleared[i-1]) return 'Clear the previous node first.';
      const done=!!s.cleared[i];
      if(done&&s.daily[i]) return 'That node was already re-run today.';
      if(c.power<expReq(i)) return 'Party power too low for '+EXP_NODES[i]+' ('+c.power+'/'+expReq(i)+'). No Energy spent.';
      const e=pay(c,{energy:expEnergy(i)}); if(e) return e;
      s.daily[i]=true; s.contrib+=done?5:10+i;
      let r;
      if(done) r=c.reward({gold:200+i*50});
      else{ s.cleared[i]=true; r=c.reward(i===11?{gems:30,essence:10}:{gold:400+i*150,essence:2}); }
      c.log('Guild expedition: '+EXP_NODES[i]+(done?' re-run.':' cleared.'));
      return EXP_NODES[i]+(done?' re-run complete.':' cleared.')+' Contribution '+s.contrib+'. Reward: '+r+'.'; },
    claim(c){ const s=expState(c);
      const n=EXP_NODES.filter((_,i)=>s.cleared[i]).length;
      if(n<12) return 'Clear all 12 nodes first ('+n+'/12).';
      if(s.claimed) return 'Season reward already claimed.';
      s.claimed=true;
      const r=c.reward({gems:50,essence:20});
      c.log('Guild expedition season reward claimed.');
      return 'Season reward claimed: '+r+'.'; }
  }});

/* 7 — Guest story: read an unowned hero's story */
F.push({ id:'guest-story', title:'Guest Story', cat:'Chronicle',
  desc:'Read the story of a banner hero you do not own yet, in three panels. Finishing grants a one-time reward per hero. The hero is a guest only and is not added to your collection.',
  render(c){
    const s=st(c,'guest',{heroId:'',panel:0,read:{}});
    const pool=c.heroes.filter(h=>(h.rarity==='SSR'||h.rarity==='UR')&&!(c.save&&c.save.owned&&c.save.owned[h.id]));
    if(!pool.length) return note('You already own every SSR and UR hero. No guest stories remain.');
    let h=row(c.heroSelect('guestHero',pool)+c.btn('open','Open Guest Story'));
    const hero=c.heroes.find(x=>x.id===s.heroId);
    if(hero&&pool.find(x=>x.id===hero.id)){
      const panels=guestPanels(hero);
      const idx=Math.min(s.panel,2);
      h+=note('<b>'+c.esc(hero.name)+'</b> · '+hero.rarity+' · '+c.esc(hero.class)+' — panel '+(idx+1)+' of 3')
        + note(c.esc(panels[idx]))
        + row(idx<2?c.btn('next','Next Panel'):c.btn('finish','Finish Story',hero.id,!!s.read[hero.id]));
      if(s.read[hero.id]) h+=note('Reward for this guest story was already claimed.');
    }
    const readCount=Object.keys(s.read).filter(k=>s.read[k]).length;
    h+=note('Guest stories finished: '+readCount+'. Each pays 10 Diamond and 3 Crown Essence, once.');
    return h;
  },
  actions:{
    open(c){ const s=st(c,'guest',{heroId:'',panel:0,read:{}});
      const id=c.selVal('guestHero');
      const hero=c.heroes.find(x=>x.id===id);
      if(!hero) return 'Choose a guest hero first.';
      if(c.save&&c.save.owned&&c.save.owned[id]) return hero.name+' is already in your collection.';
      s.heroId=id; s.panel=0;
      return 'Opening the guest story of '+hero.name+'.'; },
    next(c){ const s=st(c,'guest',{heroId:'',panel:0,read:{}});
      if(!s.heroId) return 'Open a guest story first.';
      s.panel=Math.min(2,s.panel+1);
      return 'Panel '+(s.panel+1)+' of 3.'; },
    finish(c,id){ const s=st(c,'guest',{heroId:'',panel:0,read:{}});
      if(s.heroId!==id||s.panel<2) return 'Read all three panels first.';
      if(s.read[id]) return 'Reward already claimed for this guest story.';
      s.read[id]=true;
      const r=c.reward({gems:10,essence:3});
      c.log('Guest story finished: '+c.heroName(id)+'.');
      return 'Story complete. '+c.heroName(id)+' remains a guest and was not added to your collection. Reward: '+r+'.'; }
  }});
function guestPanels(h){
  const skill=(h.skills&&h.skills[0]&&h.skills[0].name)||'their signature art';
  return [
    h.backstory_en||(h.name+' walks the thorn road under a borrowed name, keeping one promise no one else remembers.'),
    'On the road, '+h.name+' is known for '+skill+'. Witnesses disagree on everything except this: when the thorns closed in, '+h.name+' did not step back.',
    (h.bond_title_en?('Those who travel with '+h.name+' speak of "'+h.bond_title_en+'". '):'')
      +'The chronicle leaves a blank page here, waiting for the day '+h.name+' joins your party for real.'
  ];
}

/* 8 — Reserve slots via proxy challenge */
const PROXY_TIERS=[60000,150000];
F.push({ id:'proxy-slot', title:'Proxy Challenge: Reserve Slots', cat:'Modes',
  desc:'Fight a proxy of your own party to unlock reserve slots (maximum 2). Reserve heroes enter battle at 70% HP when a front hero falls. Local power check against your party power.',
  render(c){
    const s=st(c,'proxy',{slots:0,reserve:[null,null],wins:0,attempts:0});
    let h=note('Reserve slots unlocked: '+s.slots+'/2 · Party power: '+c.power+' · Attempts: '+s.attempts+' · Wins: '+s.wins);
    if(s.slots<2){
      const tier=PROXY_TIERS[s.slots];
      h+=note('Next proxy power: '+tier+'. Challenge cost: 20 Energy. The proxy swings within 10% of its listed power, so a close party can still win or lose.')
        + row(c.btn('fight','Challenge Proxy for Slot '+(s.slots+1)));
    } else h+=note('Both reserve slots are unlocked.');
    for(let i=0;i<s.slots;i++){
      const cur=s.reserve[i];
      h+=note('Reserve slot '+(i+1)+': '+(cur?c.esc(c.heroName(cur))+' (enters at 70% HP)':'empty'))
        + (c.owned.length?row(c.heroSelect('proxyHero'+i)+c.btn('assign','Assign to Slot '+(i+1),String(i))):note('No heroes owned yet.'));
    }
    return h;
  },
  actions:{
    fight(c){ const s=st(c,'proxy',{slots:0,reserve:[null,null],wins:0,attempts:0});
      if(s.slots>=2) return 'Both reserve slots are already unlocked.';
      const e=pay(c,{energy:20}); if(e) return e;
      s.attempts++;
      const tier=PROXY_TIERS[s.slots];
      const swing=Math.round(tier*(0.9+Math.random()*0.2));
      if(c.power>=swing){ s.wins++; s.slots++;
        c.log('Proxy challenge won: reserve slot '+s.slots+' unlocked.');
        return 'Victory. Your power '+c.power+' beat the proxy at '+swing+'. Reserve slot '+s.slots+' unlocked; its hero enters at 70% HP.'; }
      return 'Defeat. Your power '+c.power+' fell short of the proxy at '+swing+'. Raise party power and try again.'; },
    assign(c,arg){ const s=st(c,'proxy',{slots:0,reserve:[null,null],wins:0,attempts:0});
      const i=parseInt(arg,10);
      if(!(i>=0&&i<s.slots)) return 'That reserve slot is not unlocked.';
      const id=c.selVal('proxyHero'+i);
      if(!c.owned.find(h=>h.id===id)) return 'Choose an owned hero first.';
      s.reserve[i]=id;
      c.log('Reserve slot '+(i+1)+' assigned to '+c.heroName(id)+'.');
      return c.heroName(id)+' will wait in reserve slot '+(i+1)+' and enter at 70% HP.'; }
  }});

/* 9 — Capped duplicates become essence */
F.push({ id:'dupe-essence', title:'Capped Duplicates to Essence', cat:'Economy',
  desc:'Fragments of heroes already at their Star cap no longer raise Stars, so convert them here: 10 fragments become 3 Crown Essence. Essence can then be exchanged below.',
  render(c){
    const frags=(c.save&&c.save.heroFragments)||{};
    const capped=c.owned.filter(h=>{
      const o=c.save.owned[h.id]||{};
      return (o.star||0)>=(STAR_CAP[h.rarity]||3);
    });
    let h=note('Crown Essence held: '+(c.S.essence||0)+'.');
    if(!capped.length){
      const near=c.owned.map(x=>({h:x,star:(c.save.owned[x.id]||{}).star||0,cap:STAR_CAP[x.rarity]||3}))
        .sort((a,b)=>(b.star/b.cap)-(a.star/a.cap))[0];
      h+=note('No owned hero is at Star cap yet.'+(near?' Closest: '+c.esc(near.h.name)+' at Star '+near.star+'/'+near.cap+'.':''));
    } else {
      h+=grid(capped.map(x=>cell(c.esc(x.name)+' · '+x.rarity,
        'Star cap reached · Fragments: '+(frags[x.id]||0)
        +'<div class="hc898-row">'+c.btn('convert','Convert 10 Fragments',x.id,(frags[x.id]||0)<10)+'</div>')));
    }
    h+=note('Essence exchange:')
      + row(c.btn('exGold','5 Essence for 1000 Gold','',(c.S.essence||0)<5)
          + c.btn('exEnergy','3 Essence for 30 Energy','',(c.S.essence||0)<3)
          + c.btn('exGems','20 Essence for 10 Diamond','',(c.S.essence||0)<20));
    return h;
  },
  actions:{
    convert(c,id){ const hero=c.owned.find(h=>h.id===id);
      if(!hero) return 'Hero not owned.';
      const o=c.save.owned[id]||{};
      if((o.star||0)<(STAR_CAP[hero.rarity]||3)) return hero.name+' is not at Star cap yet.';
      c.save.heroFragments=c.save.heroFragments||{};
      if((c.save.heroFragments[id]||0)<10) return 'Not enough fragments for '+hero.name+' ('+(c.save.heroFragments[id]||0)+'/10).';
      c.save.heroFragments[id]-=10;
      const r=c.reward({essence:3});
      c.log('Converted 10 capped fragments of '+hero.name+' to essence.');
      return 'Converted. Reward: '+r+'. Fragments left: '+c.save.heroFragments[id]+'.'; },
    exGold(c){ const e=pay(c,{essence:5}); if(e) return e; return 'Exchanged. Reward: '+c.reward({gold:1000})+'.'; },
    exEnergy(c){ const e=pay(c,{essence:3}); if(e) return e; return 'Exchanged. Reward: '+c.reward({energy:30})+'.'; },
    exGems(c){ const e=pay(c,{essence:20}); if(e) return e; return 'Exchanged. Reward: '+c.reward({gems:10})+'.'; }
  }});

/* 10 — Stepper shop and bag */
const SHOP_ITEMS=[
  {id:'potion', name:'Potion', price:80, text:'Restores HP in battle.'},
  {id:'ether', name:'Ether', price:120, text:'Restores MP in battle.'},
  {id:'feather', name:'Feather', price:300, text:'Revives a fallen hero.'}
];
F.push({ id:'stepper-shop', title:'Stepper Shop and Bag', cat:'QoL',
  desc:'Set a quantity with the stepper, preview the total and your remaining Gold, then buy. The same quantity sells back from your bag at half price.',
  render(c){
    const qty=st(c,'shopQty',{potion:1,ether:1,feather:1});
    const inv=(c.save&&c.save.inv)||{};
    const gold=(c.save&&c.save.gold)||0;
    return note('Gold: '+gold)
      + grid(SHOP_ITEMS.map(it=>{
          const q=Math.max(1,Math.min(99,qty[it.id]||1)); qty[it.id]=q;
          const total=it.price*q, held=inv[it.id]||0;
          return cell(c.esc(it.name)+' · '+it.price+' Gold',
            c.esc(it.text)+'<br>In bag: '+held+'<br>Quantity: '+q
            +'<div class="hc898-row">'+c.btn('minus','-',it.id,q<=1)+c.btn('plus','+',it.id,q>=99)+c.btn('max','MAX',it.id)+'</div>'
            +'Total: '+total+' Gold · Gold after: '+(gold-total)
            +'<div class="hc898-row">'+c.btn('buy','Buy x'+q,it.id,gold<total)
            +c.btn('sell','Sell x'+Math.min(q,held)+' for '+(Math.floor(it.price/2)*Math.min(q,held))+' Gold',it.id,held<1)+'</div>');
        }));
  },
  actions:{
    minus(c,id){ const q=st(c,'shopQty',{potion:1,ether:1,feather:1});
      q[id]=Math.max(1,(q[id]||1)-1); return 'Quantity set to '+q[id]+'.'; },
    plus(c,id){ const q=st(c,'shopQty',{potion:1,ether:1,feather:1});
      q[id]=Math.min(99,(q[id]||1)+1); return 'Quantity set to '+q[id]+'.'; },
    max(c,id){ const q=st(c,'shopQty',{potion:1,ether:1,feather:1});
      const it=SHOP_ITEMS.find(x=>x.id===id); if(!it) return 'Unknown item.';
      q[id]=Math.max(1,Math.min(99,Math.floor(((c.save&&c.save.gold)||0)/it.price)));
      return 'Quantity set to MAX affordable: '+q[id]+'.'; },
    buy(c,id){ const q=st(c,'shopQty',{potion:1,ether:1,feather:1});
      const it=SHOP_ITEMS.find(x=>x.id===id); if(!it) return 'Unknown item.';
      const n=Math.max(1,Math.min(99,q[id]||1)), total=it.price*n;
      const e=pay(c,{gold:total}); if(e) return e;
      const r=c.reward({mat:id,matQty:n});
      c.log('Stepper shop: bought '+it.name+' x'+n+' for '+total+' Gold.');
      return 'Bought '+it.name+' x'+n+' for '+total+' Gold. '+r+'. Gold left: '+((c.save&&c.save.gold)||0)+'.'; },
    sell(c,id){ const q=st(c,'shopQty',{potion:1,ether:1,feather:1});
      const it=SHOP_ITEMS.find(x=>x.id===id); if(!it) return 'Unknown item.';
      c.save.inv=c.save.inv||{};
      const held=c.save.inv[id]||0;
      const n=Math.min(Math.max(1,q[id]||1),held);
      if(n<1) return 'No '+it.name+' in your bag to sell.';
      c.save.inv[id]-=n;
      const gain=Math.floor(it.price/2)*n;
      const r=c.reward({gold:gain});
      c.log('Stepper shop: sold '+it.name+' x'+n+' for '+gain+' Gold.');
      return 'Sold '+it.name+' x'+n+' at half price. Reward: '+r+'. In bag: '+c.save.inv[id]+'.'; }
  }});

/* 11 — Statue puzzle: move, recolor, reshape */
const STATUE_STAGES=[
  {title:'Stage 1: Move the statue', riddle:'The inscription reads: "I greet the first light before any bell." Where does the statue belong?',
   choices:[{id:'east',label:'East Gate',ok:true,hint:'First light enters at the East Gate.'},
            {id:'well',label:'Old Well',ok:false,hint:'The well sees light last, deep in shadow.'},
            {id:'market',label:'Market Square',ok:false,hint:'The market wakes after the bells, not before.'}]},
  {title:'Stage 2: Recolor the statue', riddle:'Old dye records say the cloak was colored with night berries. Which color restores it?',
   choices:[{id:'indigo',label:'Indigo',ok:true,hint:'Night berries dye deep indigo.'},
            {id:'crimson',label:'Crimson',ok:false,hint:'Crimson came from madder root, not night berries.'},
            {id:'gold',label:'Gold Leaf',ok:false,hint:'Gold leaf was never in the dye records.'}]},
  {title:'Stage 3: Reshape the statue', riddle:'The sculptor\'s note ends: "Leave the crown as the kingdom left it." What shape finishes the statue?',
   choices:[{id:'hollow',label:'Hollow Crown',ok:true,hint:'The crown was left hollow, as the kingdom left it.'},
            {id:'winged',label:'Winged Crown',ok:false,hint:'No wings appear in the sculptor\'s sketches.'},
            {id:'shield',label:'Shield Crest',ok:false,hint:'The shield crest belongs to a later age.'}]}
];
F.push({ id:'statue-puzzle', title:'Statue Puzzle', cat:'Chronicle',
  desc:'Restore the gate statue in three stages: move it, recolor it, reshape it. Wrong choices return a hint. The finished variant is saved to your chronicle.',
  render(c){
    const s=st(c,'statue',{stage:0,choices:[],variant:'',done:false,rewarded:false,attempts:0});
    if(s.done) return note('Restored statue: <b>'+c.esc(s.variant)+'</b> · Attempts: '+s.attempts)
      + row(c.btn('reset','Restore a New Variant'));
    const stage=STATUE_STAGES[s.stage];
    return note('<b>'+c.esc(stage.title)+'</b> · Attempts: '+s.attempts)
      + note(c.esc(stage.riddle))
      + row(stage.choices.map(ch=>c.btn('choose',ch.label,ch.id)).join(''))
      + (s.choices.length?note('Chosen so far: '+s.choices.map(c.esc).join(' · ')):'');
  },
  actions:{
    choose(c,id){ const s=st(c,'statue',{stage:0,choices:[],variant:'',done:false,rewarded:false,attempts:0});
      if(s.done) return 'The statue is already restored.';
      const stage=STATUE_STAGES[s.stage];
      const ch=stage.choices.find(x=>x.id===id);
      if(!ch) return 'Unknown choice.';
      s.attempts++;
      if(!ch.ok) return 'That does not fit. Hint: '+ch.hint;
      s.choices.push(ch.label); s.stage++;
      if(s.stage<3) return 'Correct. '+ch.hint+' Next stage awaits.';
      s.done=true;
      s.variant='Indigo Guardian of the East Gate, crowned hollow';
      let msg='Statue restored: '+s.variant+'.';
      if(!s.rewarded){ s.rewarded=true; msg+=' Reward: '+c.reward({gems:15,essence:5})+'.'; }
      c.log('Statue puzzle solved: '+s.variant+'.');
      return msg; },
    reset(c){ const s=st(c,'statue',{stage:0,choices:[],variant:'',done:false,rewarded:false,attempts:0});
      const rewarded=s.rewarded;
      s.stage=0; s.choices=[]; s.variant=''; s.done=false; s.attempts=0; s.rewarded=rewarded;
      return 'The statue waits again. The one-time reward stays claimed.'; }
  }});

/* 12 — Skill inheritance between same-class heroes */
F.push({ id:'skill-inheritance', title:'Skill Inheritance', cat:'Heroes',
  desc:'A duplicate-trained hero can pass one skill to another owned hero of the same class. Cost: 8 Crown Essence and 1000 Gold. Each receiver holds one inherited slot; inheriting again replaces it.',
  render(c){
    const s=st(c,'inherit',{});
    if(c.owned.length<2) return note('Own at least two heroes to pass a skill between them.');
    const held=Object.keys(s).filter(id=>s[id]);
    return note('Crown Essence held: '+(c.S.essence||0)+' · Gold: '+((c.save&&c.save.gold)||0))
      + row(c.heroSelect('inheritDonor')+c.heroSelect('inheritReceiver'))
      + note('First select is the donor, second is the receiver. Classes must match.')
      + row(c.btn('inherit','Inherit Skill — 8 Essence + 1000 Gold'))
      + (held.length?grid(held.map(id=>cell(c.esc(c.heroName(id)),
          'Inherited: '+c.esc(s[id].skill)+' from '+c.esc(s[id].donorName)+' ('+c.esc(s[id].date)+')')))
        :note('No inherited skills recorded yet.'));
  },
  actions:{
    inherit(c){ const s=st(c,'inherit',{});
      const donor=c.owned.find(h=>h.id===c.selVal('inheritDonor'));
      const receiver=c.owned.find(h=>h.id===c.selVal('inheritReceiver'));
      if(!donor||!receiver) return 'Choose a donor and a receiver first.';
      if(donor.id===receiver.id) return 'Donor and receiver must be different heroes.';
      if(donor.class!==receiver.class) return 'Class mismatch: '+donor.name+' is '+donor.class+', '+receiver.name+' is '+receiver.class+'.';
      const e=pay(c,{essence:8,gold:1000}); if(e) return e;
      const skill=(donor.skills&&donor.skills[0]&&donor.skills[0].name)||'Signature Art';
      s[receiver.id]={donorId:donor.id,donorName:donor.name,skill:skill,date:c.today};
      c.log('Skill inheritance: '+receiver.name+' inherited '+skill+' from '+donor.name+'.');
      return receiver.name+' inherited '+skill+' from '+donor.name+'. The slot is recorded in the chronicle.'; }
  }});

/* 13 — Archive warmup: 7 daily tasks, exchange */
const ARCHIVE_TASKS=[
  'Day 1: Open the Crown Chronicle and sign the archive register.',
  'Day 2: Review your roster in the archive hall.',
  'Day 3: Copy one hero record into the warm archive.',
  'Day 4: Sort the season shelf from oldest to newest.',
  'Day 5: Restore one faded page with archivist ink.',
  'Day 6: Seal the week\'s bundle with the crown stamp.',
  'Day 7: Present the finished archive to the keeper.'
];
F.push({ id:'archive-warmup', title:'Archive Warmup', cat:'Chronicle',
  desc:'Seven daily archive tasks. Each finished day grants Archive Points, exchanged here for hero shards or Crown Essence.',
  render(c){
    const s=st(c,'archive',{start:'',claimed:{},points:0});
    if(!s.start) return note('The archive keeper is waiting. Begin today and Day 1 opens at once.')
      + row(c.btn('begin','Begin Archive Warmup'));
    const elapsed=daysBetween(s.start,c.today);
    let h=note('Started: '+c.esc(s.start)+' · Archive Points: '+s.points);
    h+=grid(ARCHIVE_TASKS.map((t,i)=>{
      const open=elapsed>=i, done=!!s.claimed[i];
      return cell('Day '+(i+1),c.esc(t.replace(/^Day \d+: /,''))+'<br>'+(done?'Done. +10 Archive Points.':open?'Open now.':'Opens '+addDays(s.start,i)+'.')
        +'<div class="hc898-row">'+c.btn('claim','Finish Task',String(i),!open||done)+'</div>');
    }));
    h+=note('Exchange:')
      + row(c.btn('exEssence','30 Points for 5 Crown Essence','',s.points<30)
          + c.btn('exShards','50 Points for 10 Hero Shards','',s.points<50));
    return h;
  },
  actions:{
    begin(c){ const s=st(c,'archive',{start:'',claimed:{},points:0});
      if(s.start) return 'Archive warmup already began on '+s.start+'.';
      s.start=c.today;
      c.log('Archive warmup began.');
      return 'Archive warmup began. Day 1 is open.'; },
    claim(c,arg){ const s=st(c,'archive',{start:'',claimed:{},points:0});
      const i=parseInt(arg,10);
      if(!s.start) return 'Begin the archive warmup first.';
      if(!(i>=0&&i<7)) return 'Unknown archive day.';
      if(s.claimed[i]) return 'Day '+(i+1)+' is already finished.';
      if(daysBetween(s.start,c.today)<i) return 'Day '+(i+1)+' opens on '+addDays(s.start,i)+'.';
      s.claimed[i]=true; s.points+=10;
      c.log('Archive warmup day '+(i+1)+' finished.');
      return 'Day '+(i+1)+' finished. +10 Archive Points (total '+s.points+').'; },
    exEssence(c){ const s=st(c,'archive',{start:'',claimed:{},points:0});
      if(s.points<30) return 'Not enough Archive Points ('+s.points+'/30).';
      s.points-=30;
      return 'Exchanged. Reward: '+c.reward({essence:5})+'. Points left: '+s.points+'.'; },
    exShards(c){ const s=st(c,'archive',{start:'',claimed:{},points:0});
      if(s.points<50) return 'Not enough Archive Points ('+s.points+'/50).';
      s.points-=50;
      return 'Exchanged. Reward: '+c.reward({mat:'fragment',matQty:10})+'. Points left: '+s.points+'.'; }
  }});

/* 14 — Wishing well, weekly periods with guarantee */
const WELL_PRIZES=[
  {label:'100 Diamond', reward:{gems:100}},
  {label:'50 Crown Essence', reward:{essence:50}},
  {label:'20000 Gold', reward:{gold:20000}},
  {label:'Awakening Token chest (3 Awaken Stones)', reward:{mat:'awaken-stone',matQty:3}}
];
function mondayOf(dateStr){
  const d=new Date(Date.parse(dateStr+'T00:00:00Z'));
  const shift=(d.getUTCDay()+6)%7;
  return addDays(dateStr,-shift);
}
function wellPrizeFor(monday){ return WELL_PRIZES[seedOf('well-'+monday)%WELL_PRIZES.length]; }
F.push({ id:'wishing-well', title:'Wishing Well', cat:'Economy',
  desc:'Throw 10 Diamond into the well for a small gift. Every period runs one week with a shown grand prize, guaranteed on your 20th wish of that period.',
  render(c){
    const monday=mondayOf(c.today);
    const s=st(c,'well',{period:'',count:0,won:{}});
    if(s.period!==monday){ s.period=monday; s.count=0; }
    const prize=wellPrizeFor(monday);
    let h=note('Current period: '+monday+' to '+addDays(monday,6)+' · Grand prize: <b>'+c.esc(prize.label)+'</b>'
        +(s.won[monday]?' (already won this period)':''))
      + c.bar(Math.min(s.count,20),20,'Wishes toward guarantee')
      + row(c.btn('wish','Make a Wish — 10 Diamond'));
    const cal=[];
    for(let i=0;i<4;i++){
      const m=addDays(monday,i*7);
      cal.push(cell(m+' to '+addDays(m,6),'Grand prize: '+c.esc(wellPrizeFor(m).label)+(i===0?' (current)':'')));
    }
    return h+note('Period calendar:')+grid(cal);
  },
  actions:{
    wish(c){ const monday=mondayOf(c.today);
      const s=st(c,'well',{period:'',count:0,won:{}});
      if(s.period!==monday){ s.period=monday; s.count=0; }
      const e=pay(c,{gems:10}); if(e) return e;
      s.count++;
      if(s.count>=20&&!s.won[monday]){
        s.won[monday]=true;
        const prize=wellPrizeFor(monday);
        const r=c.reward(prize.reward);
        c.log('Wishing well guarantee reached: '+prize.label+'.');
        return 'The well answers. Grand prize won: '+prize.label+'. Reward: '+r+'.';
      }
      const gifts=[{gold:600},{energy:25},{essence:3},{gold:1200},{mat:'ether',matQty:2}];
      const g=gifts[Math.floor(Math.random()*gifts.length)];
      const r=c.reward(g);
      return 'A small gift rises from the water: '+r+'. Wishes this period: '+s.count+'/20.'; }
  }});

/* 15 — Story speed and QoL board */
const QOL_TOGGLES=[
  {id:'autoAdvance', label:'Auto-advance dialogue', text:'Story lines advance on their own after a pause.'},
  {id:'reduceFlash', label:'Reduce screen flash', text:'Softens bright flashes in story and battle scenes.'},
  {id:'largeText', label:'Larger story text', text:'Raises dialogue text size for readability.'},
  {id:'confirmSpend', label:'Confirm before spending Diamond', text:'Asks once before any Diamond purchase.'}
];
function applyPrefs(c){
  try{
    if(typeof HC!=='undefined'&&HC.prefs){
      HC.prefs.storySpeed=c.S.storySpeed||1;
      HC.prefs.skipSeen=!!c.S.skipSeen;
      HC.prefs.qol898=c.S.qol||{};
    }
  }catch(e){}
}
F.push({ id:'story-speed', title:'Story Speed and QoL', cat:'QoL',
  desc:'Story playback speed, skip-seen dialogue, and the quality-of-life board. Settings are stored in your save and mirrored to game preferences.',
  render(c){
    if(!c.S.storySpeed) c.S.storySpeed=1;
    const qol=st(c,'qol',{});
    applyPrefs(c);
    let h=note('Story speed: <b>'+c.S.storySpeed+'x</b>')
      + row(c.btn('speed','Set 1x','1',c.S.storySpeed===1)+c.btn('speed','Set 2x','2',c.S.storySpeed===2))
      + note('Skip already-seen dialogue: <b>'+(c.S.skipSeen?'On':'Off')+'</b>')
      + row(c.btn('skipSeen',c.S.skipSeen?'Turn Skip-Seen Off':'Turn Skip-Seen On'))
      + note('QoL board:');
    h+=grid(QOL_TOGGLES.map(t=>cell(c.esc(t.label),
      c.esc(t.text)+'<br>State: '+(qol[t.id]?'On':'Off')
      +'<div class="hc898-row">'+c.btn('qol',qol[t.id]?'Turn Off':'Turn On',t.id)+'</div>')));
    return h;
  },
  actions:{
    speed(c,arg){ const v=parseInt(arg,10);
      if(v!==1&&v!==2) return 'Story speed must be 1x or 2x.';
      c.S.storySpeed=v; applyPrefs(c);
      return 'Story speed set to '+v+'x.'; },
    skipSeen(c){ c.S.skipSeen=!c.S.skipSeen; applyPrefs(c);
      return 'Skip already-seen dialogue is now '+(c.S.skipSeen?'on':'off')+'.'; },
    qol(c,id){ const qol=st(c,'qol',{});
      if(!QOL_TOGGLES.find(t=>t.id===id)) return 'Unknown QoL setting.';
      qol[id]=!qol[id]; applyPrefs(c);
      const t=QOL_TOGGLES.find(x=>x.id===id);
      return t.label+' is now '+(qol[id]?'on':'off')+'.'; }
  }});

/* Reserve — 21-day login, two shifted tracks */
function loginReward(day){
  if(day%7===0) return {label:'30 Diamond', reward:{gems:30}};
  if(day%3===0) return {label:'5 Crown Essence', reward:{essence:5}};
  if(day%2===0) return {label:'30 Energy', reward:{energy:30}};
  return {label:'800 Gold', reward:{gold:800}};
}
F.push({ id:'login-21day', title:'21-Day Login: Two Tracks', cat:'Chronicle', reserve:true,
  desc:'Two 21-day login tracks. Track A starts at once; Track B is shifted and opens 7 days later. Missed days can be caught up in order, one claim per track step.',
  render(c){
    const s=st(c,'login21',{start:'',a:0,b:0});
    if(!s.start) return note('Begin the 21-day login today. Track B opens on day 8.')
      + row(c.btn('begin','Begin 21-Day Login'));
    const elapsed=daysBetween(s.start,c.today);
    function track(name,claimed,offset){
      const cells=[];
      for(let d=1;d<=21;d++){
        const open=elapsed>=offset+d-1, done=d<=claimed;
        cells.push(cell(name+' Day '+d,loginReward(d).label+'<br>'+(done?'Claimed.':open?'Open.':'Opens '+addDays(s.start,offset+d-1)+'.')));
      }
      const next=claimed+1;
      const canClaim=next<=21&&elapsed>=offset+next-1;
      return note('<b>Track '+name+'</b> · Claimed '+claimed+'/21')
        + grid(cells)
        + row(c.btn('claim','Claim Track '+name+' Day '+Math.min(next,21),name.toLowerCase(),!canClaim));
    }
    return note('Started: '+c.esc(s.start)+' · Day '+(elapsed+1)+' of the login season.')
      + track('A',s.a,0) + track('B',s.b,7);
  },
  actions:{
    begin(c){ const s=st(c,'login21',{start:'',a:0,b:0});
      if(s.start) return '21-day login already began on '+s.start+'.';
      s.start=c.today;
      c.log('21-day login began.');
      return '21-day login began. Track A Day 1 is open; Track B opens in 7 days.'; },
    claim(c,which){ const s=st(c,'login21',{start:'',a:0,b:0});
      if(!s.start) return 'Begin the 21-day login first.';
      if(which!=='a'&&which!=='b') return 'Unknown track.';
      const offset=which==='b'?7:0;
      const next=s[which]+1;
      if(next>21) return 'Track '+which.toUpperCase()+' is complete.';
      if(daysBetween(s.start,c.today)<offset+next-1)
        return 'Track '+which.toUpperCase()+' Day '+next+' opens on '+addDays(s.start,offset+next-1)+'.';
      s[which]=next;
      const r=loginReward(next);
      const got=c.reward(r.reward);
      c.log('21-day login Track '+which.toUpperCase()+' Day '+next+' claimed.');
      return 'Track '+which.toUpperCase()+' Day '+next+' claimed: '+got+'.'; }
  }});

/* Reserve — Beginner banner: 10 pulls, pay for 8, guaranteed SSR, once */
F.push({ id:'beginner-banner', title:'Beginner Banner', cat:'Economy', reserve:true,
  desc:'One-time beginner summon: 10 pulls for the price of 8 (240 Diamond instead of 300), with one SSR guaranteed. The guaranteed SSR is drawn from heroes you do not own yet when possible.',
  render(c){
    const s=st(c,'beginner',{done:false,result:''});
    if(s.done) return note('Beginner banner already used. Result: '+c.esc(s.result||'recorded in the chronicle.'));
    const pool=c.heroes.filter(h=>h.rarity==='SSR'&&!(c.save&&c.save.owned&&c.save.owned[h.id]));
    return note('Cost: 240 Diamond (10 pulls, pay for 8) · Diamond held: '+((c.save&&c.save.gems)||0))
      + note(pool.length
          ? 'Guaranteed SSR will be a new hero from the '+pool.length+' SSR heroes you do not own.'
          : 'You own every SSR already, so the guarantee converts to 40 hero shards and 10 Crown Essence.')
      + note('The other 9 pulls arrive as hero shards, Crown Essence, and Gold.')
      + row(c.btn('summon','Summon x10 — 240 Diamond'));
  },
  actions:{
    summon(c){ const s=st(c,'beginner',{done:false,result:''});
      if(s.done) return 'The beginner banner can only be used once.';
      const e=pay(c,{gems:240}); if(e) return e;
      s.done=true;
      const pool=c.heroes.filter(h=>h.rarity==='SSR'&&!(c.save&&c.save.owned&&c.save.owned[h.id]));
      let main;
      if(pool.length){
        const hero=pool[Math.floor(Math.random()*pool.length)];
        c.save.owned=c.save.owned||{};
        c.save.owned[hero.id]={lvl:1,xp:0,bond:0,battles:0,star:0};
        main='Guaranteed SSR: '+hero.name+' joined your collection at Level 1.';
      }else{
        main='Guaranteed SSR converted: '+c.reward({mat:'fragment',matQty:40,essence:10})+'.';
      }
      const rest=c.reward({mat:'fragment',matQty:18,essence:6,gold:1500});
      s.result=main+' Other pulls: '+rest+'.';
      c.log('Beginner banner used. '+main);
      return main+' The other 9 pulls gave: '+rest+'.'; }
  }});
})();
