(function(){try{
if(window.__v20dLoaded)return;window.__v20dLoaded=true;
var NAMES={rescue:'求救机器人',lockdown:'封锁房间',lab:'废弃实验室',infinite:'无限充电桩'};
var EMOJI={rescue:'🤖',lockdown:'🔒',lab:'🧪',infinite:'♾️'};
function mkRng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function dist(ax,ay,bx,by){var dx=ax-bx,dy=ay-by;return Math.sqrt(dx*dx+dy*dy);}
function inRoom(x,y,r){return r&&x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;}
function getCam(){try{var sc=G&&G.scene;if(sc&&sc.cameras&&sc.cameras.main)return sc.cameras.main;}catch(e){}return null;}
function w2s(wx,wy){var cam=getCam();if(!cam)return null;try{var v=cam.worldView;var c=G.scene.game&&G.scene.game.canvas;var ox=0,oy=0;if(c&&c.getBoundingClientRect){var r=c.getBoundingClientRect();ox=r.left;oy=r.top;}return{x:(wx-v.x)*cam.zoom+ox,y:(wy-v.y)*cam.zoom+oy};}catch(e){return null;}}
// ---------- DOM ----------
var box=null,panel=null,giveBtn=null,leaveBtn=null,panelOpen=false,prevPaused=false,compMark=null;
function ensureDom(){
 if(!box){box=document.createElement('div');box.id='v20markers';box.style.cssText='position:fixed;left:0;top:0;z-index:57;pointer-events:none;';document.body.appendChild(box);}
 if(!compMark){compMark=document.createElement('div');compMark.textContent='🤖';compMark.style.cssText='position:fixed;z-index:57;pointer-events:none;font-size:20px;display:none;';document.body.appendChild(compMark);}
 if(!panel){panel=document.createElement('div');panel.id='eventPanel';panel.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:70;padding:16px 20px;background:rgba(20,26,34,.92);color:#ffe873;border:1px solid #6b7a8c;border-radius:12px;text-align:center;display:none;pointer-events:auto;font-family:sans-serif;';
  panel.innerHTML='<div style="font-size:26px">🤖</div><div style="margin:6px 0 12px;color:#cfe3ff">机器人在此呼救……<br>要分给它 0.5% 电量吗？</div>';
  var row=document.createElement('div');row.style.cssText='display:flex;gap:10px;justify-content:center;';
  giveBtn=document.createElement('button');giveBtn.textContent='分给它 0.5% 电';
  leaveBtn=document.createElement('button');leaveBtn.textContent='离开';
  [giveBtn,leaveBtn].forEach(function(b){b.style.cssText='padding:9px 12px;background:rgba(20,26,34,.82);color:#ffe873;border:1px solid #6b7a8c;border-radius:9px;cursor:pointer;font-size:14px;';row.appendChild(b);});
  panel.appendChild(row);document.body.appendChild(panel);
  var lastAct=0;
  function act(fn){return function(e){var now=Date.now();if(now-lastAct<350)return;lastAct=now;e.preventDefault();try{fn();}catch(err){}};}
  giveBtn.addEventListener('pointerdown',act(doGive));giveBtn.addEventListener('click',act(doGive));
  leaveBtn.addEventListener('pointerdown',act(doLeave));leaveBtn.addEventListener('click',act(doLeave));}
}
function currentEvent(){for(var i=0;i<(G.events||[]).length;i++){if(G.events[i].type==='rescue'&&(G.events[i].state==='idle'))return G.events[i];}return null;}
function openPanel(){if(panelOpen)return;ensureDom();panelOpen=true;prevPaused=!!G.paused;G.paused=true;panel.style.display='block';}
function closePanel(){panelOpen=false;if(panel)panel.style.display='none';if(!prevPaused)G.paused=false;}
function doGive(){var ev=currentEvent();if(!ev)return;
 if((G.battery||0)>0.6){G.battery-=0.5;G.companion=true;G.rescueDone=true;ev.state='done';
  if(typeof setHint==='function')setHint('机器人跟随你：每 2 秒回复能量，附近敌人警戒衰减。');
  if(typeof sfx==='function')sfx('ui');closePanel();}
 else{if(typeof setHint==='function')setHint('电量不足（需 >60% 才能分电）。');}}
function doLeave(){var ev=currentEvent();if(!ev)return;ev.state='gone';
 if(typeof setHint==='function')setHint('你离开了。呼救声渐渐消失……');closePanel();}
// ---------- 影子生成 ----------
function spawnShadow(x,y){try{
 var sc=G.scene;
 if(sc&&typeof sc.spawnShadow==='function'){sc.spawnShadow(x,y);return true;}
 if(sc&&typeof sc.spawnEnemy==='function'){sc.spawnEnemy(x,y,'shadow');return true;}
 var pool=(G.enemies||[]).filter(function(e){return e&&e.sprite&&!e.dead&&dist(e.x,e.y,G.px||0,G.py||0)>320;});
 var t=pool.length?pool[0]:null;
 if(!t&&G.enemies){for(var i=0;i<G.enemies.length;i++){var e=G.enemies[i];if(e&&e.sprite&&e.dead){t=e;break;}}}
 if(t){t.dead=false;t.hp=(t.maxhp||1)*0.6;t.stun=0.3;if(typeof t.litT!=='undefined')t.litT=0;
  t.x=x;t.y=y;if(t.sprite&&t.sprite.x!==undefined){t.sprite.setPosition(x,y);if(t.sprite.body&&t.sprite.body.velocity)t.sprite.body.velocity.set(0,0);}
  if(typeof t.setTint==='function')t.setTint(0x5566aa);
  return true;}
 }catch(e){}return false;}
// ---------- 事件构建 ----------
function pickRooms(rng,count){try{
 var rooms=(G.data&&G.data.rooms)||[];var sp=G.data&&G.data.spawn;
 var ok=rooms.filter(function(r){return !inRoom(sp?sp.x:0,sp?sp.y:0,r)&&!inRoom((G.data.exit||{}).x||0,(G.data.exit||{}).y||0,r);});
 if(!ok.length)ok=rooms.slice();
 var pick=[];var used={};
 for(var i=0;i<count&&ok.length;i++){var idx=Math.floor(rng()*ok.length);while(used[idx]&&pick.length<ok.length){idx=(idx+1)%ok.length;}
  if(used[idx])break;used[idx]=true;pick.push(ok[idx]);}
 return pick;}catch(e){return [];}}
function makeEvent(type,room,rng){
 var cx=room.x+room.w/2,cy=room.y+room.h/2;
 var ev={type:type,x:cx,y:cy,room:room,state:'idle',t:0,spawnT:0,tLeft:20};
 ev.el=null;
 if(type==='infinite'){try{(G.saves=G.saves||[]).push({x:cx,y:cy,uses:999,acc:0,infinite:true});}catch(e){}}
 return ev;}
function mkMarker(ev){ensureDom();
 var d=document.createElement('div');
 d.style.cssText='position:fixed;z-index:57;pointer-events:none;transform:translate(-50%,-50%);text-align:center;color:#ffe873;font-size:13px;text-shadow:0 0 6px #000;font-family:sans-serif;';
 d.innerHTML='<div style="font-size:22px">'+(EMOJI[ev.type]||'?')+'</div><div>'+(NAMES[ev.type]||'')+(ev.type==='lockdown'?' <span class="cd"></span>':'')+'</div>';
 box.appendChild(d);ev.el=d;}
function clearMarkers(){try{(G.events||[]).forEach(function(ev){if(ev.el&&ev.el.parentNode)ev.el.parentNode.removeChild(ev.el);if(ev.el)ev.el=null;});}catch(e){}}
function buildEvents(){try{
 clearMarkers();if(panelOpen)closePanel();
 G.events=[];G.eventCount=0;G.companion=false;G.rescueDone=false;G.lockdownDone=false;
 G.labDone=false;G.labBuff=null;G.labDebuff=null;G.infiniteSpawns=0;
 if(compMark)compMark.style.display='none';
 if(G.state!=='play'||G.tutorial)return;
 var rng=mkRng(((G.level||1)*987654321+Date.now()%1000)|0);
 var n=1+(rng()<0.55?1:0);
 var types=(G.level<=1)?['rescue','lab']:['rescue','lockdown','lab','infinite'];
 // 洗牌
 var sh=types.slice();for(var i=sh.length-1;i>0;i--){var j=Math.floor(rng()*(i+1));var t=sh[i];sh[i]=sh[j];sh[j]=t;}
 var rooms=pickRooms(rng,n);
 for(var k=0;k<rooms.length&&k<n;k++){var ev=makeEvent(sh[k%sh.length],rooms[k],rng);G.events.push(ev);mkMarker(ev);}
 G.eventCount=G.events.length;
 if(G.events.length&&typeof setBanner==='function')setBanner('侦测到区域异常信号 '+G.events.length+' 处');
}catch(e){console.warn('v20d buildEvents',e);}}
// ---------- 事件逻辑 ----------
var compT=0,leakT=0;
function tickEvents(dt){try{
 if(!G)return;
 if(G.__v20pending&&G.state==='play'&&!G.tutorial){G.__v20pending=false;buildEvents();}
 var evs=G.events||[];
 // 标记定位
 for(var i=0;i<evs.length;i++){var ev=evs[i];if(!ev.el)continue;
  var vis=false;
  if(ev.state!=='gone'&&ev.state!=='done'){var p=w2s(ev.x,ev.y);
   if(p){ev.el.style.left=p.x+'px';ev.el.style.top=p.y+'px';vis=true;}}
  ev.el.style.display=vis?'block':'none';
  if(ev.type==='lockdown'&&ev.state==='active'){var cd=ev.el.querySelector('.cd');if(cd)cd.textContent=Math.ceil(Math.max(0,ev.tLeft))+'s';}}
 if(G.state!=='play'||G.tutorial)return;
 for(var j=0;j<evs.length;j++){var e2=evs[j];
  var d=dist(G.px||0,G.py||0,e2.x,e2.y);
  if(e2.type==='rescue'&&e2.state==='idle'&&d<60)openPanel();
  if(e2.type==='lab'&&e2.state==='idle'&&d<60)triggerLab(e2);
  if(e2.type==='lockdown')tickLockdown(e2,dt);
  if(e2.type==='infinite')tickInfinite(e2,dt);}
 // 同伴：每2s +2能量、敌人警戒衰减
 if(G.companion){compT+=dt;
  if(compT>=2){compT=0;
   try{G.energy=(G.energy||0)>1?Math.min(100,(G.energy||0)+2):Math.min(1,(G.energy||0)+0.02);}catch(er){}
   try{(G.enemies||[]).forEach(function(en){if(!en||en.dead)return;
    if(typeof en.alert==='number')en.alert*=0.55;
    if(typeof en.litT==='number'&&en.litT>0)en.litT*=0.7;});}catch(er){}
   if(typeof sfx==='function')sfx('ui');}
  // 同伴标记跟随玩家
  if(compMark){var pp=w2s((G.px||0)+22,(G.py||0)-22);
   if(pp){compMark.style.left=pp.x+'px';compMark.style.top=pp.y+'px';compMark.style.display='block';}
   else compMark.style.display='none';}
  // 附近敌人被驱散提示（微弱）
  }
 // 实验室负面：漏电每10s -0.05 电量；发热持续
 if(G.labDebuff==='leak'){leakT+=dt;if(leakT>=10){leakT=0;G.battery=Math.max(0,(G.battery||0)-0.05);}}
 if(G.labDebuff==='heat'){G.heat=Math.min(1,(G.heat||0)+0.06*dt);}
}catch(e){console.warn('v20d tick',e);}}
function triggerLab(ev){try{
 ev.state='done';G.labDone=true;
 var rng=mkRng(((G.level||1)*7919+Math.floor(ev.x))|0);
 var buffs=['atk','light','speed'];var debuffs=['heat','leak','hpm'];
 var b=buffs[Math.floor(rng()*buffs.length)];var db=debuffs[Math.floor(rng()*debuffs.length)];
 G.mods=G.mods||{};G.labBuff={buff:b,debuff:db};G.labDebuff=db;
 var bTxt='';
 if(b==='atk'){G.mods.atkMult=(G.mods.atkMult||1)*1.3;bTxt='攻击 +30%';}
 else if(b==='light'){G.mods.lightRangeMult=(G.mods.lightRangeMult||1)*1.4;bTxt='光照范围 +40%';}
 else{G.mods.speedMult=(G.mods.speedMult||1)*1.2;bTxt='移速 +20%';}
 var dTxt='';
 if(db==='heat'){dTxt='散热压力增大（热量持续上升）';}
 else if(db==='leak'){dTxt='线路漏电（每 10 秒电量 -5%）';}
 else{G.hpMax=Math.max(40,(G.hpMax||100)-20);G.hp=Math.min(G.hp||99,G.hpMax);dTxt='生命上限 -20';}
 if(typeof setHint==='function')setHint('实验室成果：'+bTxt+'；副作用：'+dTxt);
 if(typeof setBanner==='function')setBanner('🧪 废弃实验室：'+bTxt);
 if(typeof sfx==='function')sfx('power');
}catch(e){console.warn('v20d lab',e);}}
function tickLockdown(ev,dt){try{
 var inside=inRoom(G.px||0,G.py||0,ev.room);
 if(ev.state==='idle'){if(inside){ev.state='active';ev.tLeft=20;ev.spawnT=0;
   if(typeof setBanner==='function')setBanner('🔒 房间封锁！坚守 20 秒');
   if(typeof sfx==='function')sfx('alarm');}return;}
 if(ev.state!=='active')return;
 if(!inside)return; // 离开房间：倒计时暂停不清零
 ev.tLeft-=dt;ev.spawnT+=dt;
 if(ev.spawnT>=4){ev.spawnT=0;spawnShadow(ev.x+(Math.random()-0.5)*120,ev.y+(Math.random()-0.5)*120);}
 if(ev.tLeft<=0){ev.state='done';G.lockdownDone=true;
  G.battery=Math.min(1,(G.battery||0)+0.8);
  if(typeof setBanner==='function')setBanner('🔓 封锁解除！电池 +80%');
  if(typeof flashBurst==='function')flashBurst();}
}catch(e){console.warn('v20d lockdown',e);}}
function tickInfinite(ev,dt){try{
 if(ev.state==='done')return;
 var near=dist(G.px||0,G.py||0,ev.x,ev.y)<70;
 if(near&&!G.lightOn&&G.charging){ev.t+=dt;
  if(ev.t>=5){ev.t=0;G.infiniteSpawns=(G.infiniteSpawns||0)+1;
   spawnShadow(ev.x+(Math.random()-0.5)*160,ev.y+(Math.random()-0.5)*160);}}
 else ev.t=0;
}catch(e){}}
// ---------- startLevel 包装 ----------
try{
 var orig=window.startLevel;
 if(typeof orig==='function'&&!orig.__v20dWrap){
  var w=function(){var r=orig.apply(this,arguments);
   try{G.events=[];G.eventCount=0;G.companion=false;G.rescueDone=false;G.lockdownDone=false;
    G.labDone=false;G.labBuff=null;G.labDebuff=null;G.infiniteSpawns=0;compT=0;leakT=0;
    clearMarkers();if(panelOpen)closePanel();if(compMark)compMark.style.display='none';
    G.__v20pending=true;}catch(e){}
   return r;};
  w.__v20dWrap=true;window.startLevel=w;}
}catch(e){console.warn('v20d wrap',e);}
// ---------- QA 钩子 ----------
function qaEvents(){return (G.events||[]).map(function(e){return{type:e.type,x:e.x,y:e.y,state:e.state};});}
function triggerEvent(type){try{
 if(!G||!G.data||!G.data.rooms)return false;
 ensureDom();
 var rooms=pickRooms(mkRng(((G.level||1)*131+Math.random()*9997)|0),1);
 if(!rooms.length)return false;
 var ev=makeEvent(type,rooms[0],mkRng(Date.now()&0xffff));
 ev.state='idle';
 if(type==='rescue'){/* 允许重复触发：替换旧救援事件 */
  (G.events||[]).forEach(function(o){if(o.type==='rescue'&&o.el&&o.el.parentNode)o.el.parentNode.removeChild(o.el);});
  G.events=(G.events||[]).filter(function(o){return !(o.type==='rescue');});}
 G.events.push(ev);G.eventCount=(G.events||[]).length;mkMarker(ev);
 if(typeof setHint==='function')setHint('【QA】强制布置事件：'+(NAMES[type]||type));
 return true;}catch(e){return false;}}
window.__v20=window.__v20||{};
Object.assign(window.__v20,{events:qaEvents,triggerEvent:triggerEvent,markers:function(){return box?box.children.length:0;},
 spawnShadow:spawnShadow,companion:function(){return !!G.companion;},labBuff:function(){return G.labBuff||null;},
 lockdownState:function(){var l=(G.events||[]).filter(function(e){return e.type==='lockdown';})[0];return l?{state:l.state,tLeft:l.tLeft}:null;}});
G.v20=Object.assign(G.v20||{},{events:qaEvents,triggerEvent:triggerEvent,version:'v20d'});
// ---------- 主循环 interval ----------
var lastT=Date.now();
var iv=setInterval(function(){try{
 var now=Date.now();var dt=Math.min(1,(now-lastT)/1000);lastT=now;
 ensureDom();tickEvents(dt);
}catch(e){}},200);
if(!window.__v20dIntervals)window.__v20dIntervals=[];
window.__v20dIntervals.push(iv);
console.log('[v20d] 随机房间事件系统已装载');
}catch(err){console.warn('v20d 初始化失败',err);}})();