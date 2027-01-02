const fs=require('fs');
const {JSDOM,VirtualConsole}=require('/home/hatch/workspace/tools/game-frameworks/node_modules/jsdom');
const {canvasStub}=require('./qa-stub.js');
const html=fs.readFileSync('/home/hatch/workspace/your_files/yu-dian/yu-dian-v22.2.html','utf8');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const vc=new VirtualConsole();vc.on('jsdomError',()=>{});
 const dom=new JSDOM(html,{url:'https://example.com/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
  beforeParse(w){Object.defineProperty(w,'innerWidth',{value:1366,configurable:true});Object.defineProperty(w,'innerHeight',{value:768,configurable:true});canvasStub(w);}});
 await sleep(1200);const win=dom.window,G=win.__game.G;
 let bad=0,total=0,noInfo=0;
 for(let i=0;i<8;i++){
  win.eval('startLevel(3)');await sleep(1000);G.state='play';G.tutorial=false;await sleep(600);
  const wat=G.enemies.find(e=>e.type==='watcher');
  total++;
  if(!G.watcherInfo){noInfo++;console.log(i,'watcher',!!wat,'NO watcherInfo (v19 path)');}
  else{const b=G.watcherInfo.spawnRoom===G.watcherInfo.exitRoom;if(b)bad++;
   console.log(i,'spawnRoom',G.watcherInfo.spawnRoom,'exitRoom',G.watcherInfo.exitRoom,b?'BAD':'ok');}
 }
 console.log(`watcher samples ${total} exitRoomBad ${bad} noInfo ${noInfo}`);
 win.close();process.exit(0);
})();
