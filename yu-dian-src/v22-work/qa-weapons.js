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
 let{win,doc,errors}=await load({yudian_v15:JSON.stringify({skin:0,unlocked:[0,1,2,6,7],frag:0,bestLevel:2,tutDone:true,muted:false}),yudian_level_max:'2'});
 const g=win.__game,G=g.G,W=win.__weapons;
 ok('weapons exposed',!!W);
 const list=W.list||W.WEAPONS||[];
 ok('10 weapons',list.length===10,list.map(w=>w.id).join(','));
 const ids=list.map(w=>w.id);
 ok('8+ember+dark',['pulse','laser','scatter','arc','freeze','plasma','gravity','orbit','ember','dark'].every(i=>ids.includes(i)));
 const quals=new Set(list.map(w=>w.quality));
 ok('4 qualities',quals.size===4,[...quals].join(','));
 const hues=list.map(w=>w.particle&&w.particle.hue);
 ok('particle hues distinct-ish',new Set(hues).size>=8,hues.join(','));
 const ptypes=list.map(w=>JSON.stringify(w.particle&&w.particle.types));
 ok('particle types vary',new Set(ptypes).size>=4,new Set(ptypes).size);
 let st=W.state();
 ok('initial slots pulse',st.slots[0]==='pulse'&&st.current===0,JSON.stringify(st.slots));
 // non-weapon particles gated
 const before=win.__fxParts?win.__fxParts.length:0;
 const made=win.__fxBurst(100,100,{n:30,tier:1,hue:174});
 ok('non-weapon burst blocked',made===0,made);
 const rain=win.__fxRain?win.__fxRain(60,true):0;
 ok('rain blocked',rain===0,rain);
 const wmade=win.__fxBurst(100,100,{n:30,tier:1,hue:174,weapon:true});
 ok('weapon burst allowed',wmade>0,wmade);
 // start game
 doc.getElementById('startBtn').dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));
 await sleep(700);
 if(g.state==='talent'){const c=doc.querySelectorAll('#talentCards .talentCard');c[0].dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));await sleep(600);}
 ok('play',g.state==='play',g.state+' L'+g.level);
 const sc=G.scene;
 ok('scene',!!sc&&!!sc.player);
 G.enemies.forEach(e=>{e.stun=999});G.hurtInvT=9999;G.battery=5;G.energy=100;G.heat=0;G.overheated=false;
 // place an enemy in front
 const key=(t,k)=>win.dispatchEvent(new win.KeyboardEvent(t,{key:k,bubbles:true,cancelable:true}));
 const foe=G.enemies.find(e=>!e.dead&&e.sprite);
 ok('foe exists',!!foe);
 if(foe){foe.stun=0;foe.sprite.x=G.px+120;foe.sprite.y=G.py;foe.x=foe.sprite.x;foe.y=foe.sprite.y;G.aimAngle=0;G.mouseSeen=false;
  const hp0=foe.hp,bat0=G.battery,en0=G.energy,heat0=G.heat;
  const fired=win.fireLaser();
  await sleep(150);
  ok('fire pulse hits',foe.hp<hp0||foe.dead,hp0+'->'+foe.hp);
  ok('battery+energy+heat cost',G.battery<bat0&&G.energy<en0&&G.heat>heat0,`${bat0}->${G.battery} ${en0}->${G.energy} ${heat0}->${G.heat}`);
 }
 // chest three-choice
 const chest=G.chests.find(c=>!c.opened);
 ok('chest exists',!!chest);
 if(chest&&sc.openChest){
  sc.openChest(chest);await sleep(400);
  const panel=doc.querySelector('[id^="wpn"][id*="hest"],#wpnChest,#wpnPanel,.wpnChest');
  const cards=doc.querySelectorAll('.wpnCard,[data-wpn-card]');
  ok('chest panel+3 cards',cards.length===3,cards.length+' state='+G.state);
  ok('chest pauses',G.state==='weapon'||G.paused===true,G.state+' paused='+G.paused);
  if(cards.length){const btn=cards[0].querySelector('button')||cards[0];
   btn.dispatchEvent(new win.MouseEvent('click',{bubbles:true}));await sleep(400);
   ok('choose resumes',G.state==='play',G.state);
   st=W.state();
   ok('weapon gained/upgraded',st.slots.filter(Boolean).length>=1,JSON.stringify(st));
   ok('codex unlocked',st.codex.length>=1,st.codex.join(','));
   const saved=JSON.parse(win.localStorage.getItem('yudian_weapons_v22')||'{}');
   ok('autosave',!!saved.slots,JSON.stringify(saved).slice(0,120));
  }
 }
 // switch Q (only if second slot filled; else switch returns false gracefully)
 st=W.state();
 if(st.slots[1]){const cur=st.current;key('keydown','q');await sleep(150);
  ok('Q switch',W.state().current!==cur,W.state().current);
  // wheel switch back
  const cur2=W.state().current;
  const cv=doc.querySelector('#game canvas')||doc.body;
  cv.dispatchEvent(new win.WheelEvent('wheel',{deltaY:120,bubbles:true,cancelable:true}));await sleep(150);
  ok('wheel switch',W.state().current!==cur2,W.state().current);
 } else ok('Q switch (no 2nd slot, skip)',true);
 // special X
 G.energy=100;G.battery=5;G.heat=0;G.overheated=false;
 const foe2=G.enemies.find(e=>!e.dead&&e.sprite);
 if(foe2){foe2.sprite.x=G.px+100;foe2.sprite.y=G.py;G.aimAngle=0;const hp0=foe2.hp;
  key('keydown','x');await sleep(200);
  ok('X special fires',foe2.hp<hp0||foe2.dead,hp0+'->'+foe2.hp);}
 // codex Tab
 key('keydown','Tab');await sleep(300);
 const codex=doc.querySelector('#wpnCodex,.wpnCodex');
 ok('codex opens',!!codex&&codex.style.display!=='none',codex&&codex.style.display);
 if(codex)ok('codex 10 entries',codex.querySelectorAll('.wpnCodexItem,[data-wpn-codex]').length===10,codex.querySelectorAll('.wpnCodexItem,[data-wpn-codex]').length);
 key('keydown','Tab');await sleep(200);
 // HUD weapon bar
 const hud=doc.querySelector('#wpnHud,.wpnHud');
 ok('weapon HUD',!!hud);
 // death clears run weapons, codex stays
 const codexBefore=W.state().codex.length;
 if(typeof g.doDeath==='function'){win.doDeath();await sleep(400);
  st=W.state();
  ok('death clears slots',st.slots[0]==='pulse'&&!st.slots[1],JSON.stringify(st.slots));
  ok('codex permanent',st.codex.length>=codexBefore,st.codex.length);}
 ok('no uncaught errors',errors.length===0,errors.slice(0,4).join('|'));
 win.close();
 // seeded two slots: Q/wheel switch, arc fire, orbit passive, pixel sprites
 let r2=await load({yudian_v15:JSON.stringify({skin:0,unlocked:[0,1,2,6,7],frag:0,bestLevel:2,tutDone:true,muted:false}),yudian_level_max:'2',
  yudian_weapons_v22:JSON.stringify({slots:['pulse','arc'],current:0,levels:{pulse:1,arc:3},codex:['pulse','arc','orbit'],pity:0,chestsOpened:2})});
 const win2=r2.win,doc2=r2.doc,g2=win2.__game,G2=g2.G,W2=win2.__weapons;
 ok('seeded slots loaded',W2.state().slots[1]==='arc'&&W2.state().levels.arc===3,JSON.stringify(W2.state()));
 doc2.getElementById('startBtn').dispatchEvent(new win2.PointerEvent('pointerdown',{bubbles:true}));
 await sleep(700);
 if(g2.state==='talent'){const c=doc2.querySelectorAll('#talentCards .talentCard');c[0].dispatchEvent(new win2.PointerEvent('pointerdown',{bubbles:true}));await sleep(600);}
 ok('seeded play keeps weapons',g2.state==='play'&&W2.state().slots[1]==='arc',g2.state);
 const key2=(t,k)=>win2.dispatchEvent(new win2.KeyboardEvent(t,{key:k,bubbles:true,cancelable:true}));
 key2('keydown','q');await sleep(200);
 ok('Q switch to arc',W2.state().current===1,W2.state().current);
 const cv2=doc2.querySelector('#game canvas')||doc2.body;
 cv2.dispatchEvent(new win2.WheelEvent('wheel',{deltaY:120,bubbles:true,cancelable:true}));await sleep(200);
 ok('wheel switch back',W2.state().current===0,W2.state().current);
 key2('keydown','q');await sleep(200);
 G2.enemies.forEach(e=>e.stun=999);G2.hurtInvT=9999;G2.battery=5;G2.energy=100;G2.heat=0;G2.overheated=false;
 const foes=G2.enemies.filter(e=>!e.dead&&e.sprite).slice(0,3);
 foes.forEach((e,i)=>{e.stun=0;e.sprite.x=G2.px+100+i*40;e.sprite.y=G2.py;e.x=e.sprite.x;e.y=e.sprite.y;});
 G2.aimAngle=0;G2.mouseSeen=false;
 const hps=foes.map(e=>e.hp);
 win2.fireLaser();await sleep(200);
 const hitN=foes.filter((e,i)=>e.hp<hps[i]||e.dead).length;
 ok('arc chain hits >=2',hitN>=2,hitN+' '+hps.join(',')+'->'+foes.map(e=>e.hp.toFixed(0)).join(','));
 ok('pixel sprites done',!!(win2.__pixelSprites&&win2.__pixelSprites.done()),win2.__pixelSprites&&win2.__pixelSprites.keys.length);
 ok('no errors run2',r2.errors.length===0,r2.errors.slice(0,4).join('|'));
 win2.close();
 console.log(`\nTOTAL PASS ${pass} FAIL ${fail}`);
 process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
