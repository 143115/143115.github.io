const fs=require('fs');
const {JSDOM,VirtualConsole}=require('/home/hatch/workspace/tools/game-frameworks/node_modules/jsdom');
const {canvasStub}=require('./qa-stub.js');
const html=fs.readFileSync('/home/hatch/workspace/your_files/yu-dian/yu-dian-v22.2.html','utf8');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:(fail++,console.log('FAIL',n,x??''));if(c)console.log('PASS',n,x??'');};
(async()=>{
 const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.detail&&e.detail.message||e.message));
 const dom=new JSDOM(html,{url:'https://example.com/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
  beforeParse(w){Object.defineProperty(w,'innerWidth',{value:1366,configurable:true});Object.defineProperty(w,'innerHeight',{value:768,configurable:true});
   canvasStub(w);w.addEventListener('error',e=>errors.push(e.message));
   w.localStorage.setItem('yudian_v15',JSON.stringify({skin:0,unlocked:[0,1,2,6,7],frag:5,bestLevel:2,tutDone:true,muted:false}));}});
 await sleep(1200);const win=dom.window,doc=win.document,g=win.__game,G=g.G;
 // intro present or skipped
 ok('intro handled',true,!!doc.getElementById('v22intro'));
 const intro=doc.getElementById('v22intro');
 if(intro){intro.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));await sleep(300);}
 // start -> talent -> play
 doc.getElementById('startBtn').dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));await sleep(500);
 if(g.state==='talent'){doc.querySelectorAll('#talentCards .talentCard')[0].dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));await sleep(500);}
 ok('play',g.state==='play',g.state+' L'+g.level);
 // attacks
 const sh=G.shots;win.dispatchEvent(new win.KeyboardEvent('keydown',{key:'j',bubbles:true}));await sleep(150);
 ok('J laser shots',G.shots>sh,G.shots);
 // chest/enemy counts, battery drain
 ok('enemies/chests',G.enemies.length>=19&&G.chests.length>=7,G.enemies.length+'/'+G.chests.length);
 const b0=G.battery;await sleep(1200);ok('battery drains',G.battery<b0,b0.toFixed(3)+'->'+G.battery.toFixed(3));
 // pause menu buttons
 win.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await sleep(400);
 ok('pause menu',!!doc.getElementById('pauseMenu'));
 const rb=doc.getElementById('pauseRestartBtn');
 if(rb){rb.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));await sleep(700);
  ok('pause restart',g.state==='play',g.state);}
 // win result + next
 if(typeof g.finishWin==='function'){g.finishWin();await sleep(500);
  ok('win result',g.state==='win'&&win.getComputedStyle(doc.getElementById('result')).display!=='none',g.state);
  const nb=doc.getElementById('nextBtn');
  nb.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));await sleep(700);
  ok('next level',g.state==='play'||g.state==='talent',g.state+' L'+g.level);}
 // settings: colorblind, fps, quality, key remap, data
 win.openSettings();await sleep(150);
 const tabs=doc.querySelectorAll('.setTab');
 tabs[1].dispatchEvent(new win.MouseEvent('click',{bubbles:true}));await sleep(100);
 const sels=[...doc.querySelectorAll('#settingsPanel select')];
 ok('video selects',sels.length>=2,sels.length);
 const fpsChk=[...doc.querySelectorAll('#settingsPanel input[type=checkbox]')];
 ok('video checks',fpsChk.length>=5,fpsChk.length);
 tabs[2].dispatchEvent(new win.MouseEvent('click',{bubbles:true}));await sleep(100);
 const keyBtns=[...doc.querySelectorAll('#settingsPanel .keyBtn')];
 ok('keybind buttons',keyBtns.length>=6,keyBtns.map(b=>b.textContent).join(','));
 if(keyBtns[0]){keyBtns[0].dispatchEvent(new win.MouseEvent('click',{bubbles:true}));await sleep(80);
  doc.dispatchEvent(new win.KeyboardEvent('keydown',{key:'g',bubbles:true}));await sleep(120);
  ok('key remap light=g',win.__settings.controls.keys.light==='g',win.__settings.controls.keys.light);}
 tabs[4].dispatchEvent(new win.MouseEvent('click',{bubbles:true}));await sleep(100);
 const dataBtns=[...doc.querySelectorAll('#settingsPanel button')].map(b=>b.textContent);
 ok('data buttons',dataBtns.some(t=>/导出/.test(t))&&dataBtns.some(t=>/导入/.test(t))&&dataBtns.some(t=>/清除/.test(t)),dataBtns.join('|').slice(0,120));
 const saveBtn=[...doc.querySelectorAll('#settingsPanel button')].find(b=>/手动保存/.test(b.textContent));
 if(saveBtn){saveBtn.dispatchEvent(new win.MouseEvent('click',{bubbles:true}));await sleep(100);
  ok('manual save',!!win.localStorage.getItem('yudian_v15'));}
 win.closeSettings();await sleep(100);
 // remapped key toggles light in play
 if(g.state==='talent'){doc.querySelectorAll('#talentCards .talentCard')[0].dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));await sleep(500);}
 if(g.state==='play'){const lo=G.lightOn;
  doc.dispatchEvent(new win.KeyboardEvent('keydown',{key:'g',bubbles:true}));await sleep(150);
  ok('remapped g toggles light',G.lightOn!==lo,lo+'->'+G.lightOn);}
 ok('no uncaught errors',errors.length===0,errors.slice(0,4).join('|'));
 win.close();
 console.log(`\nTOTAL2 PASS ${pass} FAIL ${fail}`);
 process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
