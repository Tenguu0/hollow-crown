const { chromium } = require('/home/hatch/workspace/rigby2d-test/rigby2d/node_modules/playwright-core');
const fs=require('fs');
const BASE='http://localhost:8158/';
const EXE='/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const OUT='/home/hatch/workspace/hackathons/rpg/hollow-crown-rebuild/v581-evidence';fs.mkdirSync(OUT,{recursive:true});
const UR=['elara','aldric','aurel','nyx','vex','seraphine','morvain'];
async function run(w,h,tag){
 const browser=await chromium.launch({executablePath:EXE,args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio','--use-gl=swiftshader']});
 const ctx=await browser.newContext({viewport:{width:w,height:h}});
 // Block Phaser/main briefly? Instead screenshot HTML loader immediately, then force each slide via DOM.
 await ctx.addInitScript(()=>{window.__timers=[];const si=window.setInterval;window.setInterval=(...a)=>{const id=si(...a);window.__timers.push(id);return id}});
 const page=await ctx.newPage();const errs=[],failed=[];
 page.on('pageerror',e=>errs.push(''+e));page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 page.on('requestfailed',r=>failed.push(r.url()));page.on('response',r=>{if(r.status()>=400)failed.push(r.status()+' '+r.url())});
 await page.route('**/phaser.min.js*',async route=>{await new Promise(r=>setTimeout(r,25000));await route.continue().catch(()=>{})});
 await page.goto(BASE,{waitUntil:'commit',timeout:60000});
 await page.waitForSelector('#hc-loading .hc-slide.on');await page.evaluate(()=>window.__timers.forEach(clearInterval));
 const slides=await page.$$eval('#hc-loading .hc-slide',els=>els.map(e=>e.dataset.slide));
 console.log(tag,'HTML SLIDES',JSON.stringify(slides));
 if(JSON.stringify(slides)!==JSON.stringify(UR))throw new Error('HTML loader bukan UR-only');
 for(let i=0;i<UR.length;i++){
   await page.evaluate((i)=>{
     const root=document.getElementById('hc-loading');
     root.querySelectorAll('.hc-slide').forEach((el,j)=>el.classList.toggle('on',j===i));
     const data=[['ELARA THORNVALE · UR','“The Hollow King’s thorns call my name. I still hear my brother.”','Origin: Guard village of Eldoria · Ambition: break the thorns from within'],['ALDRIC FIRSTKNIGHT · UR','“A thousand years I have kept this gate. The crown has not found its heir.”','Origin: First Knight’s guard · Ambition: keep the thousand-year oath'],['AUREL DAWNCRYSTAL · UR','“The Dawn Crystal’s last ember beats in my chest. I will rekindle it.”','Origin: Dawn Crystal monastery · Ambition: rekindle the Dawn Crystal'],['NYX HOLLOWBORN · UR','“I walked out of the Hollow carrying its silence. Now I return to teach it to end.”','Origin: Inside the Hollow · Ambition: teach silence how to end'],['VEX THORNCOURT · UR','“I cursed the first Thorn King. I keep the last curse for the Hollow King.”','Origin: The old Thorn Court · Ambition: curse the last Hollow King'],['SERAPHINE VAYNE · UR','“Daughter of the Demon King, bound by a dawn contract. I choose my own side.”','Origin: House Vayne · Ambition: choose her own side'],['MORVAIN CORVATH · UR','“I sold my shadow to the Hollow King. I will take the Dawn Crown first.”','Origin: House Corvath · Ambition: steal the Dawn Crown first']];
     document.getElementById('hc-hero-name').textContent=data[i][0];document.getElementById('hc-tip').textContent=data[i][1];document.getElementById('hc-lore').textContent=data[i][2];
     window.__hcLoad&&window.__hcLoad(73,'Loading Eldoria data…');
     const slow=document.getElementById('hc-slow');slow.style.display='block';slow.textContent='Still downloading… 40s (3G detected) — slow signal, keep waiting, do not reload.';
   },i);
   await page.waitForTimeout(1100);
   await page.screenshot({path:`${OUT}/html-loading-${UR[i]}-${tag}.png`});
 }
 const geom=await page.evaluate(()=>{const r=document.querySelector('.hc-bottom').getBoundingClientRect();const l=document.getElementById('hc-logo').getBoundingClientRect();return{bottom:r.bottom,logoBottom:l.bottom,logoWidth:l.width,innerHeight,innerWidth}});
 console.log(tag,'GEOM',JSON.stringify(geom));
 if(geom.bottom>h-64)throw new Error('bottom panel terlalu dekat badge Netlify');
 await browser.close();
 // Title/Boot via full load, each UR poster
 const b2=await chromium.launch({executablePath:EXE,args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio','--use-gl=swiftshader']});
 const c2=await b2.newContext({viewport:{width:w,height:h}});
 await c2.addInitScript(()=>{localStorage.setItem('hollow-crown-rebuild-prefs-v1',JSON.stringify({lang:'en',muted:true}))});
 const p2=await c2.newPage();const e2=[],f2=[];
 p2.on('pageerror',e=>e2.push(''+e));p2.on('console',m=>{if(m.type()==='error')e2.push(m.text())});
 p2.on('requestfailed',r=>f2.push(r.url()));p2.on('response',r=>{if(r.status()>=400)f2.push(r.status()+' '+r.url())});
 await p2.goto(BASE,{waitUntil:'commit',timeout:60000});
 await p2.waitForFunction(()=>window.__HC&&window.__HC.scene()==='Title',null,{timeout:90000});
 await p2.waitForTimeout(900);
 for(const id of UR){await p2.evaluate(id=>window.__HC.showPoster(id),id);await p2.waitForTimeout(900);await p2.screenshot({path:`${OUT}/title-${id}-${tag}.png`});}
 console.log(tag,'errors',JSON.stringify(e2),'failed',JSON.stringify(f2));
 if(e2.length||f2.length)throw new Error(tag+' console/request error');
 await b2.close();
}
(async()=>{await run(390,844,'390x844');await run(907,510,'907x510');console.log('QC V581 LOADING PASS')})().catch(e=>{console.error('QC V581 FAIL',e);process.exit(1)});
