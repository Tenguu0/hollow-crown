/* scan898 — semua usulan referensi 19 Des 23:51–20 Des 07:51 WIB (45 utama + cadangan).
   Modul aditif: state di HC.save.scan898 (save lama tetap terbaca, field baru saja),
   overlay DOM scroll satu layer di atas canvas, landscape, tanpa bulet kuning/
   kotak dekoratif/emoji. Masuk lewat kategori Events/Play/Heroes/
   Guild lobby. Live scan894 tidak disentuh; ini build lokal scan898. */
'use strict';
(function(){
const FEATURES = window.__hc898Features = window.__hc898Features || [];
let root=null, curTab='All', curId=null, toastMsg='';
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => new Date().toISOString().slice(0,10);
function S(){
  if (!HC.save) return {};
  if (!HC.save.scan898 || typeof HC.save.scan898!=='object') HC.save.scan898={};
  const s=HC.save.scan898;
  s.v=898; s.log=s.log||[]; s.done=s.done||{};
  return s;
}
function save(){ try{ persist(); }catch(e){} }
function log(msg){ const s=S(); s.log.unshift(today()+' · '+msg); s.log=s.log.slice(0,40); }
function reward(r){
  const sv=HC.save, parts=[];
  if(r.gold){ sv.gold=(sv.gold||0)+r.gold; parts.push('+'+r.gold+' Gold'); }
  if(r.gems){ sv.gems=(sv.gems||0)+r.gems; parts.push('+'+r.gems+' Diamond'); }
  if(r.energy){ sv.energy=Math.min(150,(sv.energy||0)+r.energy); parts.push('+'+r.energy+' Energy'); }
  if(r.essence){ const s=S(); s.essence=(s.essence||0)+r.essence; parts.push('+'+r.essence+' Crown Essence'); }
  if(r.mat){ sv.inv=sv.inv||{}; sv.inv[r.mat]=(sv.inv[r.mat]||0)+(r.matQty||1); parts.push('+'+(r.matQty||1)+' '+r.mat); }
  return parts.join(' · ');
}
function spend(r){
  const sv=HC.save;
  if(r.gold && (sv.gold||0)<r.gold) return 'Gold tidak cukup ('+(sv.gold||0)+'/'+r.gold+')';
  if(r.gems && (sv.gems||0)<r.gems) return 'Diamond tidak cukup ('+(sv.gems||0)+'/'+r.gems+')';
  if(r.energy && (sv.energy||0)<r.energy) return 'Energy tidak cukup ('+(sv.energy||0)+'/'+r.energy+')';
  if(r.essence && (S().essence||0)<r.essence) return 'Crown Essence tidak cukup';
  if(r.gold) sv.gold-=r.gold; if(r.gems) sv.gems-=r.gems;
  if(r.energy) sv.energy-=r.energy; if(r.essence) S().essence-=r.essence;
  return null;
}
function owned(){ return (HC.heroes||[]).filter(h=>HC.save&&HC.save.owned&&HC.save.owned[h.id]); }
function heroName(id){ const h=(HC.heroes||[]).find(x=>x.id===id); return h?h.name:id; }
function power(){ try{ return owned().reduce((a,h)=>a+(typeof heroCP==='function'?heroCP(h.id):100),0); }catch(e){ return owned().length*100; } }
function ctx(f){
  return { S:S(), save:HC.save, heroes:HC.heroes||[], owned:owned(), esc, today:today(),
    heroName, power:(()=>{const v=power();const f=()=>v;f.valueOf=()=>v;f.toString=()=>String(v);return f;})(), reward, spend, log,
    btn:(act,label,arg,dis)=>'<button class="hc898-btn" data-f="'+f.id+'" data-act="'+act+'" data-arg="'+esc(arg==null?'':arg)+'"'+(dis?' disabled':'')+'>'+esc(label)+'</button>',
    bar:(cur,max,label)=>{ const p=max?Math.max(0,Math.min(100,cur/max*100)):0;
      return '<div class="hc898-barwrap"><span>'+esc(label||'')+' '+cur+'/'+max+'</span><div class="hc898-bar"><i style="width:'+p+'%"></i></div></div>'; },
    heroSelect:(name,list)=>'<select class="hc898-sel" data-sel="'+name+'">'+(list||owned()).map(h=>'<option value="'+h.id+'">'+esc(h.name)+' · '+h.rarity+' · '+h.class+'</option>').join('')+'</select>',
    selVal:name=>{ const el=root&&root.querySelector('[data-sel="'+name+'"]'); return el?el.value:null; },
  };
}
function css(){
  if(document.getElementById('hc898-css')) return;
  const st=document.createElement('style'); st.id='hc898-css';
  st.textContent=`
  #hc898{position:fixed;inset:0;z-index:60;color:#f3e9d2;font-family:'Alegreya Sans',Georgia,serif;
    background:linear-gradient(180deg,rgba(10,7,14,.88),rgba(10,7,14,.96)),url('assets/bg/lobby-tavern-scene.webp') center/cover;
    display:flex;flex-direction:column;padding:calc(10px + env(safe-area-inset-top,0px)) calc(14px + env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) calc(14px + env(safe-area-inset-left,0px));}
  #hc898 *{box-sizing:border-box}
  .hc898-head{display:flex;align-items:center;gap:12px;border-bottom:1px solid rgba(201,162,77,.55);padding-bottom:8px}
  .hc898-head h1{font-family:Cinzel,Georgia,serif;font-size:clamp(18px,3.4vh,26px);letter-spacing:.14em;color:#f0c75e;margin:0}
  .hc898-head .sub{font-size:12px;color:#cbbd97}
  .hc898-res{margin-left:auto;font-size:13px;color:#ffe9b0;white-space:nowrap}
  .hc898-tabs{display:flex;gap:6px;overflow-x:auto;padding:8px 0;scrollbar-gutter:stable}
  .hc898-tab{flex:0 0 auto;min-height:40px;padding:8px 14px;background:rgba(24,18,30,.92);color:#e8dcc0;
    border:1px solid rgba(201,162,77,.45);border-radius:6px;font:inherit;font-size:14px;cursor:pointer}
  .hc898-tab.on{background:linear-gradient(180deg,#4a3418,#2c1f10);color:#ffe9b0;border-color:#c9a24d}
  .hc898-body{flex:1;display:grid;grid-template-columns:minmax(230px,34%) 1fr;gap:12px;min-height:0}
  .hc898-list{overflow-y:auto;scrollbar-gutter:stable;padding-right:4px;touch-action:pan-y}
  .hc898-item{display:block;width:100%;text-align:left;margin:0 0 6px;padding:10px 12px;min-height:52px;
    background:linear-gradient(180deg,rgba(30,23,38,.94),rgba(18,13,24,.94));color:#f3e9d2;
    border:1px solid rgba(201,162,77,.35);border-left:3px solid rgba(201,162,77,.35);border-radius:6px;font:inherit;cursor:pointer}
  .hc898-item.on{border-left-color:#f0c75e;background:linear-gradient(180deg,rgba(58,42,22,.96),rgba(30,21,14,.96))}
  .hc898-item b{font-family:Cinzel,Georgia,serif;font-size:14px;letter-spacing:.04em;display:block}
  .hc898-item span{font-size:12px;color:#cbbd97}
  .hc898-detail{overflow-y:auto;scrollbar-gutter:stable;touch-action:pan-y;padding:4px 6px 20px;
    background:linear-gradient(180deg,rgba(22,16,28,.92),rgba(14,10,18,.94));border:1px solid rgba(201,162,77,.4);border-radius:8px}
  .hc898-detail h2{font-family:Cinzel,Georgia,serif;color:#f0c75e;font-size:clamp(17px,3vh,23px);margin:10px 10px 4px}
  .hc898-detail p{margin:6px 10px;font-size:14.5px;line-height:1.55;max-width:62ch}
  .hc898-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px}
  .hc898-btn{min-height:44px;padding:9px 16px;background:linear-gradient(180deg,#5a401c,#38270f);color:#ffe9b0;
    border:1px solid #c9a24d;border-radius:6px;font:inherit;font-size:14px;cursor:pointer}
  .hc898-btn:disabled{opacity:.45;cursor:not-allowed}
  .hc898-btn.ghost{background:rgba(24,18,30,.92);color:#e8dcc0}
  .hc898-sel{min-height:44px;max-width:100%;background:#171221;color:#f3e9d2;border:1px solid rgba(201,162,77,.6);
    border-radius:6px;font:inherit;font-size:14px;padding:6px}
  .hc898-barwrap{margin:8px 10px;font-size:13px;color:#e8dcc0}
  .hc898-bar{height:12px;background:#241a12;border:1px solid rgba(201,162,77,.5);border-radius:4px;overflow:hidden;margin-top:3px}
  .hc898-bar i{display:block;height:100%;background:linear-gradient(90deg,#8a6a2a,#d9b45c)}
  .hc898-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:10px}
  .hc898-cell{padding:10px;background:rgba(28,21,36,.92);border:1px solid rgba(201,162,77,.35);border-radius:6px;font-size:13.5px;line-height:1.45}
  .hc898-cell b{color:#ffe9b0}
  .hc898-toast{margin:6px 10px;padding:9px 12px;background:rgba(46,34,16,.95);border:1px solid #c9a24d;border-radius:6px;font-size:14px}
  .hc898-log{margin:10px;font-size:12.5px;color:#cbbd97;line-height:1.6}
  @media (max-width:640px){.hc898-body{grid-template-columns:1fr}.hc898-list{max-height:38%}}
  @media (forced-colors:active){#hc898{background:Canvas;color:CanvasText}.hc898-btn,.hc898-tab,.hc898-item{border:1px solid ButtonText}}`;
  document.head.appendChild(st);
}
function render(){
  if(!root) return;
  const cats=['All',...new Set(FEATURES.map(f=>f.cat))];
  const list=FEATURES.filter(f=>curTab==='All'||f.cat===curTab);
  if(!list.find(f=>f.id===curId)) curId=list.length?list[0].id:null;
  const f=FEATURES.find(x=>x.id===curId);
  const sv=HC.save||{};
  root.innerHTML=
   '<div class="hc898-head"><div><h1>SEASON CHRONICLE</h1><div class="sub">Season systems · '+FEATURES.length+' features · scroll, one layer</div></div>'
   +'<div class="hc898-res">Gold '+(sv.gold||0)+' · Diamond '+(sv.gems||0)+' · Energy '+(sv.energy||0)+'/150 · Essence '+(S().essence||0)+'</div>'
   +'<button class="hc898-btn ghost" data-close="1" aria-label="Close Season Chronicle">Close</button></div>'
   +'<div class="hc898-tabs" role="tablist">'+cats.map(c=>'<button class="hc898-tab'+(c===curTab?' on':'')+'" data-tab="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>'
   +'<div class="hc898-body"><div class="hc898-list">'
   +list.map(x=>'<button class="hc898-item'+(x.id===curId?' on':'')+'" data-open="'+x.id+'"><b>'+esc(x.title)+'</b><span>'+esc(x.cat)+(x.reserve?' · reserve':'')+'</span></button>').join('')
   +'</div><div class="hc898-detail">'
   +(toastMsg?'<div class="hc898-toast" role="status">'+esc(toastMsg)+'</div>':'')
   +(f?'<h2>'+esc(f.title)+'</h2><p>'+esc(f.desc)+'</p>'+(()=>{try{return f.render(ctx(f));}catch(e){return '<p>Feature error: '+esc(e.message)+'</p>';}})():'<p>No feature.</p>')
   +'<div class="hc898-log"><b>Chronicle log</b><br>'+(S().log.slice(0,6).map(esc).join('<br>')||'—')+'</div>'
   +'</div></div>';
}
function open(tab){
  css(); if(tab) curTab=tab;
  if(!root){ root=document.createElement('div'); root.id='hc898'; document.body.appendChild(root);
    root.addEventListener('click',e=>{
      const t=e.target.closest('button'); if(!t) return;
      if(t.dataset.close){ close(); return; }
      if(t.dataset.tab){ curTab=t.dataset.tab; toastMsg=''; render(); return; }
      if(t.dataset.open){ curId=t.dataset.open; toastMsg=''; render(); return; }
      if(t.dataset.act){ const f=FEATURES.find(x=>x.id===t.dataset.f);
        if(f&&f.actions&&f.actions[t.dataset.act]){
          try{ const m=f.actions[t.dataset.act](ctx(f),t.dataset.arg); toastMsg=m||''; }
          catch(err){ toastMsg='Gagal: '+err.message; }
          save(); render();
        } }
    });
    root.addEventListener('keydown',e=>{ if(e.key==='Escape') close(); });
  }
  root.style.display='flex'; render();
}
function close(){ if(root) root.style.display='none'; }
window.__hc898={open,close,features:FEATURES,state:S,render:()=>render()};
})();
