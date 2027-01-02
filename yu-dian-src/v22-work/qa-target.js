const fs=require('fs');
const {JSDOM,VirtualConsole}=require('/home/hatch/workspace/tools/game-frameworks/node_modules/jsdom');
const {canvasStub}=require('./qa-stub.js');
const html=fs.readFileSync('/home/hatch/workspace/your_files/yu-dian/yu-dian-v22.2.html','utf8');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:(fail++,console.log('FAIL',n,x??''));if(c)console.log('PASS',n,x??'');};
async function load(seed){
 const errors=[];const vc=new VirtualConsole();
 vc.on('jsdomError',e=>errors.push(e.detail&&e.detail.message||e.message));
 const dom=new JSDOM(html,{url:'https://example.com/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
  beforeParse(w){Object.defineProperty(w,'innerWidth',{value:1366,configurable:true});Object.defineProperty(w,'innerHeight',{value:768,configurable:true});
   canvasStub(w);w.addEventListener('error',e=>errors.push(e.message));
   if(seed)for(const[k,v]of Object.entries(seed))w.localStorage.setItem(k,v);}});
 await sleep(1200);return{win:dom.window,doc:dom.window.document,errors};
}
(async()=>{
 // --- fresh: homepage, skins, settings, tutorial, play ---
 let{win,doc,errors}=await load();
 const g=win.__game,G=g.G;
 ok('boot menu',g.state==='menu',g.state);
 ok('homepage bg',!!doc.getElementById('v22fbg'));
 ok('homepage batt/ver',!!doc.getElementById('v22fbatt')&&/V22.2/.test(doc.getElementById('v22fver').textContent));
 ok('menu labels',/开始下潜|继续游戏/.test(doc.getElementById('startBtn').textContent)&&doc.getElementById('newBtn').textContent.includes('新的旅程')&&doc.getElementById('menuWardrobeBtn').textContent.includes('角色外观')&&doc.getElementById('menuTutBtn').textContent.includes('生存训练'),doc.getElementById('startBtn').textContent);
 const triples=G.SKINS.map(s=>s.c1+'/'+s.c2+'/'+s.accent);
 ok('20 skins distinct colors',new Set(triples).size===20,new Set(triples).size);
 ok('settings btn+panel',!!doc.getElementById('settingsBtn')&&!!doc.getElementById('settingsPanel'));
 win.openSettings();await sleep(100);
 ok('settings opens',doc.getElementById('settingsPanel').style.display!=='none');
 const tabs=[...doc.querySelectorAll('.setTab')].map(t=>t.textContent);
 ok('settings 5 tabs',tabs.length===5,tabs.join(','));
 for(const t of doc.querySelectorAll('.setTab')){t.dispatchEvent(new win.MouseEvent('click',{bubbles:true}));await sleep(60);}
 ok('settings data tab saveinfo',!!doc.getElementById('setSaveInfo'));
 // change a setting: master volume
 doc.querySelectorAll('.setTab')[0].dispatchEvent(new win.MouseEvent('click',{bubbles:true}));await sleep(80);
 const rng=doc.querySelector('[data-path="audio.master"]')||doc.querySelector('#settingsPanel input[type=range]');
 ok('settings controls exist',!!rng);
 if(rng){rng.value=30;rng.dispatchEvent(new win.Event('input',{bubbles:true}));rng.dispatchEvent(new win.Event('change',{bubbles:true}));await sleep(80);
  ok('setting persists',JSON.parse(win.localStorage.getItem('yudian_settings_v22')).audio.master===30,win.__settings.audio.master);}
 win.closeSettings();await sleep(80);
 ok('settings closes',doc.getElementById('settingsPanel').style.display==='none');
 // wardrobe equip all unlocked + locked colors
 g.openWardrobe();await sleep(150);
 const btns=doc.querySelectorAll('#wardrobeGrid .skinBtn');
 ok('wardrobe 20',btns.length===20,btns.length);
 btns[1].dispatchEvent(new win.MouseEvent('click',{bubbles:true}));await sleep(80);
 ok('equip skin1',G.skin===1,G.skin);
 btns[0].dispatchEvent(new win.MouseEvent('click',{bubbles:true}));await sleep(80);
 g.closeWardrobe();await sleep(80);
 // start -> tutorial
 doc.getElementById('startBtn').dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));
 await sleep(500);
 ok('start->tutorial/talent/play',['tutorial','talent','play'].includes(g.state),g.state);
 if(g.state==='tutorial'){
  ok('tutorial visible',win.getComputedStyle(doc.getElementById('tutorial')).display!=='none');
  for(let i=0;i<20&&g.state==='tutorial';i++){doc.getElementById('tutNext').dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));await sleep(350);}
 }
 if(g.state==='talent'){const c=doc.querySelectorAll('#talentCards .talentCard');ok('talent 3',c.length===3,c.length);
  c[0].dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));await sleep(500);}
 ok('play L1',g.state==='play'&&g.level===1,g.state+'/'+g.level);
 const sc=G.scene;
 ok('scene+player',!!sc&&!!sc.player);
 ok('darkCanvas',!!doc.getElementById('darkCanvas'));
 // WASD
 G.enemies.forEach(e=>e.stun=999);G.hurtInvT=9999;
 const key=(t,k)=>win.dispatchEvent(new win.KeyboardEvent(t,{key:k,bubbles:true,cancelable:true}));
 for(const[k,axis,sign]of[['d','x',1],['a','x',-1],['s','y',1],['w','y',-1]]){
  const before=sc.player[axis];key('keydown',k);await sleep(450);key('keyup',k);
  ok('WASD '+k,(sc.player[axis]-before)*sign>15,(sc.player[axis]-before).toFixed(0));}
 // flashlight F + darkness
 G.lightOn=true;sc.updateDarkness&&sc.updateDarkness();const fanOn=G.fanRangeCur;
 key('keydown','f');key('keyup','f');await sleep(80);sc.updateDarkness&&sc.updateDarkness();
 ok('F light off',G.lightOn===false&&G.fanRangeCur===0,fanOn+'->'+G.fanRangeCur);
 key('keydown','f');key('keyup','f');await sleep(80);sc.updateDarkness&&sc.updateDarkness();
 ok('F light on',G.lightOn===true&&G.fanRangeCur>200,G.fanRangeCur);
 ok('dark alpha',G.darkAlpha>0.9,G.darkAlpha);
 // enemy movement
 G.enemies.forEach(e=>{e.stun=0;e.alert=3;});
 const e0=G.enemies.filter(e=>!e.dead&&e.sprite).slice(0,8).map(e=>[e,e.sprite.x,e.sprite.y]);
 await sleep(1600);
 const moved=e0.filter(([e,x,y])=>Math.hypot(e.sprite.x-x,e.sprite.y-y)>5).length;
 ok('enemies move',moved>=3,moved+'/'+e0.length);
 // pause via Esc (wardrobe) and settings pause
 key('keydown','Escape');await sleep(300);
 ok('Esc pause/wardrobe',G.wardrobeOpen===true||G.paused===true,'wardrobe='+G.wardrobeOpen+' paused='+G.paused);
 key('keydown','Escape');await sleep(300);
 ok('Esc resume',!G.wardrobeOpen);
 win.openSettings();await sleep(120);
 ok('settings pause in game',G.paused===true);
 win.closeSettings();await sleep(120);
 ok('settings resume',G.paused===false);
 // touch buttons
 const tb=doc.getElementById('touchBtns');
 ok('touchBtns exists',!!tb);
 const bl=doc.getElementById('btnLight');const lo=G.lightOn;
 if(bl){bl.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));await sleep(120);
  ok('touch light btn',G.lightOn!==lo,G.lightOn);}
 // result: death
 if(typeof g.doDeath==='function'){g.doDeath();await sleep(400);
  ok('death result',g.state==='dead'&&win.getComputedStyle(doc.getElementById('result')).display!=='none',g.state);}
 ok('no uncaught errors',errors.length===0,errors.slice(0,4).join('|'));
 win.close();
 // --- continue: seeded bestLevel ---
 let r2=await load({yudian_v15:JSON.stringify({skin:1,unlocked:[0,1,2,6,7],frag:2,bestLevel:3,tutDone:true,muted:false}),yudian_level_max:'3'});
 const g2=r2.win.__game;
 ok('continue label',/继续游戏/.test(r2.doc.getElementById('startBtn').textContent),r2.doc.getElementById('startBtn').textContent);
 ok('continue skin loaded',g2.G.skin===1,g2.G.skin);
 r2.doc.getElementById('startBtn').dispatchEvent(new r2.win.PointerEvent('pointerdown',{bubbles:true}));
 await sleep(700);
 ok('continue starts', ['talent','play'].includes(g2.state),g2.state+' L'+g2.level);
 ok('no errors run2',r2.errors.length===0,r2.errors.slice(0,4).join('|'));
 r2.win.close();
 console.log(`\nTOTAL PASS ${pass} FAIL ${fail}`);
 process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
