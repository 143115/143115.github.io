// Rebuild both standalone copies from the archived V22 source.
const fs=require('node:fs'),vm=require('node:vm');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
let h=read('../versions/yu-dian-v22.html');
const lines=h.split('\n');
function swap(a,b){
  const i=h.indexOf(a);
  if(i<0||h.indexOf(a,i+1)!==-1)throw Error('Missing or ambiguous: '+a.slice(0,80));
  h=h.slice(0,i)+b+h.slice(i+a.length);
}
h=h.replaceAll('余电 V22 ·','余电 V22.1 ·').replaceAll("G.version='v22'","G.version='v22.1'");
swap('</span> V22</div>','</span> V22.1</div>');
swap('</style>',read('run-save.css')+'\n</style>');
swap('        <button id="startBtn"',`        <button id="resumeRun" hidden><strong>继续上次对局</strong><small id="runSummary"></small></button>
        <span id="runNotice" role="status" hidden></span>
        <button id="startBtn"`);
swap(' <dt>暂停 · P / Esc',` <dt>自动保存与恢复</dt><dd>正式对局每 2 秒保存到当前浏览器，离开窗口会自动暂停并保存。异常退出后用同一浏览器打开游戏，选择「继续上次对局」。本机保留一局，重开会替换，通关或彻底失败后清除。训练不占用存档。</dd>
 <dt>暂停 · P / Esc`);
swap("function showMenu(){tutHide();", "function showMenu(){runSave.menu();tutHide();");
swap("function showResult(win){\n G.state=win?", "function showResult(win){\n runSave.completed();\n G.state=win?");
swap("function openWardrobe(){G.prevState=", "function openWardrobe(){runSave.save();runSave.status();G.prevState=");
swap("function showTalentChoice(cb){let p=", "function showTalentChoice(cb,offer){let p=");
swap("let q=p.slice(0,3);G.prevState=G.state;",`let q=offer?offer.map(id=>TALENT_DEFS.find(t=>t.id===id)):p.slice(0,3);
G.talentOffer=q.map(t=>t.id);G.prevState=G.state;`);

swap("if(sp.destroy)sp.destroy();G.items.splice(i,1)", "if(sp.destroy)sp.destroy();G.items.splice(i,1);if(it.type==='frag')saveProgress();runSave.soon();if(G.state!=='play')break");
swap("G.powerMode=k;G.powerMods=m;tick()", "G.powerMode=k;G.powerMods=m;tick();runSave.soon()");
swap("G.talents[td.id]=lv+1;applyMods();","G.talents[td.id]=lv+1;applyMods();runSave.soon();");
swap("r.opened=true;r.sprite.setTexture('chestOpen')","r.opened=true;runSave.soon();r.sprite.setTexture('chestOpen')");
swap("r.dead=true;G.kills++;var q=r.sprite","r.dead=true;runSave.soon();G.kills++;var q=r.sprite");
swap("setHint('复活');updateHUD()","setHint('复活');updateHUD();runSave.soon()");
for(const event of [
  "G.respawn={x:s.x,y:s.y};floatText","G.rescueDone=true;ev.state='done';","ev.state='gone';",
  "ev.state='done';G.labDone=true;","ev.state='done';G.lockdownDone=true;",
  "G.echoReadyAt=t+3;","G.decoyReadyAt=t+8;"
])swap(event, "runSave.soon();"+event);
swap("g.data=genLevelData(n);g.chests=", "g.data=runSave.map(n);g.chests=");
swap("if (enemies[i]) enemies[i].echoLure = null;","if(!runSave.restoring&&enemies[i]) enemies[i].echoLure = null;");
swap("const G={state:'menu',level:1", "let runEvents;\nconst G={state:'menu',level:1");
swap("var compT=0,leakT=0;",`var compT=0,leakT=0;
runEvents={
  start:buildEvents,
  capture(){
    return {compT,leakT,list:(G.events||[]).map(({el,room,...ev})=>({...ev,room:room?.idx}))};
  },
  restore(data){
    clearMarkers();compT=data.compT;leakT=data.leakT;
    G.events=data.list.map(e=>({...e,room:G.data.rooms[e.room]}));
    G.eventCount=G.events.length;
    for(const e of G.events)mkMarker(e);
  }
};`);
swap("try{G.events=[];G.eventCount=0;G.companion=false;","try{clearMarkers();G.events=[];G.eventCount=0;G.companion=false;");
swap("    G.__v20pending=true;}catch(e){}","    G.__v20pending=false;}catch(e){}");
swap("e.disguise?'save':'enemy_'+e.type);sp.body.setCircle(14);", "e.type==='boss'?'devourer':e.type==='watcher'?'watcher':e.disguise?'save':'enemy_'+e.type);sp.body.setCircle(14);");
swap("   spawn.call(this);\n   spawnBossNow();spawnWatcherNow();",`   if(runSave.restoring){
     makeTexture(this,'devourer',0xcd80ff,0xffe765);
     makeTexture(this,'watcher',0xf86886,0xffffff);
   }
   spawn.call(this);
   if(!runSave.restoring){spawnBossNow();spawnWatcherNow();return}
   for(const e of G.enemies){
     const sp=e.sprite;
     if(e.type==='boss')sp.body.setCircle(25,7,7);
     if(e.type==='watcher'){sp.setScale(.64).clearTint();sp.body.setCircle(24,8,8)}
     if(e.dead||e.watcherPending){sp.disableBody(true,true);continue}
     sp.setVelocity(e.vx||0,e.vy||0);
     if(e.hp<e.maxhp&&e.type!=='boss'){
       e.hpBar.setVisible(true);e.hpBg.setVisible(true);
       e.hpBar.width=40*clamp(e.hp/e.maxhp,0,1);
     }
   }
   for(const c of G.chests)if(!c.opened&&c.hp<c.maxhp){
     c.hpBar.setVisible(true);c.hpBg.setVisible(true);c.hpBar.width=40*c.hp/c.maxhp;
   }`);
swap("B('startBtn',function(){ensureAudio();startFlow();});B('newBtn',function(){G.talents={};applyMods();if(G.tutDone)showTalentChoice(function(){startLevel(1)});else showTutorial(function(){showTalentChoice(function(){startLevel(1)})});});",`
el('startBtn').onclick=()=>runSave.newGame(startFlow);
el('newBtn').onclick=()=>runSave.newGame(()=>{
  ensureAudio();G.talents={};applyMods();
  const go=()=>showTalentChoice(()=>startLevel(1));
  if(G.tutDone)go();else showTutorial(go);
});
`);
swap("B('nextBtn',function(){nextLevel()});B('retryBtn',function(){startLevel(G.level)});",
     "el('nextBtn').onclick=()=>runSave.newGame(nextLevel);el('retryBtn').onclick=()=>runSave.newGame(()=>startLevel(G.level));");
swap(lines[1427],`  if(b2){
    row.appendChild(b2);
    b2.onclick=()=>{
      if(!G.tutorial&&!confirm('重开会替换本关自动存档。确定重开吗？'))return;
      closeWardrobe();
      if(G.tutorial)showTutorial(G.tutCallback);else startLevel(G.level,false);
    };
  }`);
swap(lines[1428],`  if(b3){
    row.appendChild(b3);
    b3.onclick=()=>{if(runSave.canLeave()){closeWardrobe();showMenu()}};
  }
  const saveStatus=mk('div',null,'');saveStatus.id='saveStatus';saveStatus.setAttribute('role','status');
  m.appendChild(saveStatus);`);
swap("bootGame();\ninstallDeck22();",read('run-save.js')+"\nrunSave.install();\nbootGame();\ninstallDeck22();\nrunSave.refresh();");

swap("sb.textContent=G.bestLevel>1?'继续第'+G.bestLevel+'关':'开始下潜';drawSkinPreview", "sb.textContent=G.bestLevel>1?'继续第'+G.bestLevel+'关':'开始下潜';runSave.refresh();drawSkinPreview");
for(const [,src] of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(src);
for(const f of ['../../yu-dian/index.html','../versions/yu-dian-v22.1.html'])fs.writeFileSync(f,h);
console.log('V22.1 built',Buffer.byteLength(h));
