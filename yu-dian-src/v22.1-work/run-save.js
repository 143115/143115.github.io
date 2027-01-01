/* V22.1 · 本机单槽续局。只保存数据，不保存 Phaser 场景对象。 */
const runSave = (() => {
  const KEY = 'yudian_run_1';
  const fields = (
    'time battery hp hpMax energy heat heatLock overheated lightOn focus aimAngle ' +
    'cdL cdP cdB flashCd flashCount shots inv shield hurtInvT respawn chargeT exitSec transmitting ' +
    'tide tideCount talents mods kills deaths allClearGiven exploredRooms exploredCount ' +
    'powerMode v21Clock echoReadyAt echoCount echoOrigin echoUntil echoPings decoyReadyAt decoyCount decoy decoyActive ' +
    'watcherInfo bossDefeated bossVulnUntil emergencyActive emergencyUsed emergencyT ' +
    'companion rescueDone lockdownDone labDone labBuff labDebuff _labSpeedApplied infiniteSpawns'
  ).split(' ');
  let live=null, loading=null, expected=null, lastSaved=0, error='', queued=false;
  let lastControls=null;
  let accepted; // Exact slot the player agreed to replace.
  const pick=(obj,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(obj,k)).map(k=>[k,obj[k]]));
  function entity(o){
    const {sprite,hpBg,hpBar,...data}=o;
    if(sprite?.body&&o.type&&o.maxhp!=null&&!o.dead){
      data.x=sprite.x;data.y=sprite.y;
      data.vx=sprite.body.velocity.x;data.vy=sprite.body.velocity.y;
    }
    return data;
  }
  function snapshot(){
    const d=G.data,sc=G.scene;
    return {
      format:1, saved:Date.now(),level:G.level, x:sc.player.x, y:sc.player.y,
      stats:pick(G,fields), spawnT:sc.spawnT||0, events:runEvents.capture(),
      choice:G.state==='talent'?G.talentOffer:null,
      map:{
        rooms:d.rooms,spawn:d.spawn,exit:d.exit,start:d.spawnRoom.idx,end:d.finalRoom.idx,
        saves:G.saves.map(entity),chests:G.chests.map(entity),items:G.items.map(entity),enemies:G.enemies.map(entity)
      }
    };
  }
  const finite=Number.isFinite;
  const point=o=>o&&finite(o.x)&&finite(o.y);
  const box=o=>point(o)&&finite(o.w)&&finite(o.h)&&o.w>0&&o.h>0;
  function decode(raw){
    if(!raw||raw.length>1500000)return null;
    try{
      const v=JSON.parse(raw,(key,val)=>['__proto__','constructor','prototype'].includes(key)?undefined:val);
      const d=v.map,s=v.stats;
      const list=(a,max,fn)=>Array.isArray(a)&&a.length<=max&&a.every(fn);
      if(v.format!==1||!Number.isSafeInteger(v.level)||v.level<1||v.level>100000||!finite(v.saved)||
         !point(v)||v.x<0||v.x>MAP_W||v.y<0||v.y>MAP_H||!point(d.spawn)||!point(d.exit)||
         !list(d.rooms,16,r=>box(r)&&list(r.blocks,64,box))||d.rooms.length!==16||
         !d.rooms[d.start]||!d.rooms[d.end]||!list(d.saves,32,x=>point(x)&&finite(x.uses))||
         !list(d.items,1024,x=>point(x)&&Object.hasOwn(ITEM_DEFS,x.type))||
         !list(d.chests,100,x=>point(x)&&finite(x.hp))||
         !list(d.enemies,120,x=>point(x)&&finite(x.hp)&&(['watcher','boss'].includes(x.type)||ETYPES.some(t=>t.name===x.type)))||
         !list(v.events.list,16,e=>point(e)&&d.rooms[e.room]&&['lab','infinite','lockdown','rescue'].includes(e.type))||
         !s.inv||!s.mods||!s.talents||!s.exploredRooms||!['idle','warn','active'].includes(s.tide.phase)||
         !['hp','hpMax','energy','battery','time','v21Clock','exitSec','heat','kills','deaths'].every(k=>finite(s[k]))||
         s.hp<=0||s.hp>s.hpMax||s.battery<0||s.battery>5||(!s.emergencyActive&&s.battery===0)||
         ![0,1,2].includes(s.focus)||!Object.hasOwn(POWER_MODES,s.powerMode)||
         (v.choice&&!list(v.choice,3,id=>TALENT_DEFS.some(td=>td.id===id))))return null;
      return v;
    }catch{return null}
  }
  function status(){
    const hint=el('saveStatus');
    if(!hint)return;
    hint.hidden=!live;
    hint.classList.toggle('warning',!!error);
    hint.textContent=error||(lastSaved?'已保存至本机 · '+new Date(lastSaved).toLocaleTimeString('zh-CN',{hour12:false}):'正在保存…');
    el('pauseMenuBtn').textContent=live&&!error?'保存并返回':'返回主菜单';
  }
  function warn(text){
    if(error!==text&&G.state==='play')setHint(text);
    error=text;status();return false;
  }
  function save(){
    if(!live||live!==G.data||G.tutorial||!['play','rescue','wardrobe','talent'].includes(G.state))return false;
    if(!(G.hp>0)||(!G.emergencyActive&&G.battery<=0))return false;
    try{
      if(localStorage.getItem(KEY)!==expected)return warn('其他标签页已更新进度，本页已停止保存');
      const v=snapshot(),raw=JSON.stringify(v);
      if(!decode(raw))return warn('存档检查失败，已保留上次进度');
      localStorage.setItem(KEY,raw);
      expected=raw;lastSaved=v.saved;lastControls=controls();error='';
      status();return true;
    }catch{return warn('无法保存，请检查浏览器存储空间或权限')}
  }
  function controls(){
    return +G.lightOn + (G.focus<<1) + (!!G.overheated<<3) + (!!G.emergencyActive<<4);
  }
  function soon(){
    if(!live||queued)return;
    queued=true;
    queueMicrotask(()=>{queued=false;save()});
  }
  function suspend(){
    if(!live)return;
    if(G.state==='play'&&!G.paused&&!G.wardrobeOpen)openWardrobe();
    else save();
  }
  function leave(e){
    if(!live)return;
    e.preventDefault();e.returnValue=true;
    suspend();
  }
  function stop(completed){
    if(!live)return;
    if(completed){
      try{if(localStorage.getItem(KEY)===expected)localStorage.removeItem(KEY)}catch{}
    }
    window.removeEventListener('beforeunload',leave);
    live=null;expected=null;lastSaved=0;error='';
  }
  function refresh(){
    if(G.state!=='menu')return;
    const button=el('resumeRun'),message=el('runNotice');
    let raw=null,issue='';
    try{raw=localStorage.getItem(KEY)}catch{issue='本机存储不可用，不能自动保存'}
    const v=decode(raw);
    if(raw&&!v)issue='上次存档无法读取，可重新开始';
    button.hidden=!v;
    message.hidden=!issue;message.textContent=issue;
    el('menu').classList.toggle('hasRun',!!v);
    el('startBtn').hidden=!!v&&G.bestLevel===1;
    el('startBtn').textContent=G.bestLevel>1?(v?'从第 '+G.bestLevel+' 关重新开始':'继续第'+G.bestLevel+'关'):'开始下潜';
    if(v){
      const when=new Date(v.saved).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
      el('runSummary').textContent='第 '+v.level+' 关　余电 '+v.stats.battery.toFixed(2)+'%　'+when;
    }
  }
  function newGame(start){
    let raw=null;
    try{raw=localStorage.getItem(KEY)}catch{}
    if(raw&&!confirm('此操作会替换上次自动保存的进度。确定继续吗？'))return;
    accepted=raw;
    start();
  }
  function resume(){
    if(G.state!=='menu'||G.wardrobeOpen)return;
    let raw=null;
    try{raw=localStorage.getItem(KEY)}catch{}
    const v=decode(raw);
    if(!v){refresh();return}
    ensureAudio();accepted=raw;
    G.talents=v.stats.talents;
    begin(v.level,false,v);
    window.__focusCanvas?.();
  }
  const start=window.startLevel;
  function begin(level,tutorial,restore){
    const old=live?expected:accepted;
    if(!tutorial)accepted=undefined;
    stop(false);
    let prior=old;
    if(prior===undefined)try{prior=localStorage.getItem(KEY)}catch{prior=null}
    const token=loading={ready:false,scene:null,restore,prior};
    const result=start(level,tutorial);
    token.ready=true;
    finish(token);
    return result;
  }
  function finish(token){
    if(loading!==token||!token.ready||!token.scene)return;
    const sc=token.scene,v=token.restore;
    loading=null;
    if(G.tutorial)return;
    G.__v20pending=false;
    if(v){
      Object.assign(G,pick(v.stats,fields));
      G.powerMods=POWER_MODES[G.powerMode];
      G.silentMul=G.powerMode==='silent'?.5:1;
      G.px=G.playerPos.x=v.x;G.py=G.playerPos.y=v.y;
      sc.player.body.reset(v.x,v.y);sc.cameras.main.centerOn(v.x,v.y);
      G.hurtInvT=Math.max(1.5,G.hurtInvT||0);
      G.mouseSeen=false;
      G.boss=G.enemies.find(e=>e.type==='boss')||null;
      G.bossAlive=!!G.boss&&!G.boss.dead&&!G.bossDefeated;
      G.watcherRef=G.enemies.find(e=>e.type==='watcher'&&!e.dead)||null;
      G.watcherSpawned=G.watcherRef?1:0;
      runEvents.restore(v.events);
      setBanner('已恢复第 '+G.level+' 关 · 短暂无敌');
      setHint('已回到上次保存的位置');
      if(v.choice?.length)showTalentChoice(null,v.choice);
    }else runEvents.start();
    sc.spawnT=v?.spawnT||0;
    live=G.data;expected=token.prior;
    window.addEventListener('beforeunload',leave);
    updateHUD();save();
  }
  function install(){
    window.startLevel=window.__game.startLevel=(n,t)=>begin(n,t,null);
    const update=GameScene.prototype.update;
    GameScene.prototype.update=function(...args){
      const result=update.apply(this,args);
      if(live&&lastControls!==controls()){
        lastControls=controls();
        soon();
      }
      return result;
    };
    const create=GameScene.prototype.create;
    GameScene.prototype.create=function(){
      create.call(this);
      if(loading){loading.scene=this;finish(loading)}
    };
    el('resumeRun').addEventListener('click',resume);
    setInterval(()=>{if(live&&G.state==='play'&&!G.paused&&!document.hidden)save()},2000);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
    window.addEventListener('pagehide',save);
    window.addEventListener('blur',suspend);
    window.addEventListener('storage',e=>{
      if(e.key!==KEY&&e.key!==null)return;
      if(live&&expected!==e.newValue)warn('其他标签页已更新进度，本页已停止保存');
      if(!live)refresh();
    });
    window.addEventListener('pageshow',refresh);
  }
  return {
    install,save,soon,status,refresh,newGame,
    get restoring(){return !!loading?.restore},
    map(n){
      const d=loading?.restore?.map;
      if(!d)return genLevelData(n);
      return {...d,spawnRoom:d.rooms[d.start],finalRoom:d.rooms[d.end],mapW:MAP_W,mapH:MAP_H,diff:G.diff};
    },
    menu(){accepted=undefined;if(live)save();stop(false)},
    completed(){stop(true)},
    canLeave(){return !live||save()||confirm('本次进度未能保存，仍要返回主菜单吗？')}
  };
})();
