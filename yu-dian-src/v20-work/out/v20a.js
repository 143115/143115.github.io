(function(){
try{
if(G.__v20aWrap) return;
G.__v20aWrap=true;
var PI2=Math.PI*2;
function angDiff(a,b){var d=Math.abs(((a-b+Math.PI)%PI2+PI2)%PI2-Math.PI);return d;}
function dist(ax,ay,bx,by){var dx=ax-bx,dy=ay-by;return Math.sqrt(dx*dx+dy*dy);}
function findRoom(x,y){
  var rooms=(G.data&&G.data.rooms)||[];
  for(var i=0;i<rooms.length;i++){var r=rooms[i];
    if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return i;}
  return -1;
}
function inBlock(x,y){
  var rooms=(G.data&&G.data.rooms)||[];
  for(var i=0;i<rooms.length;i++){var bl=rooms[i].blocks||[];
    for(var j=0;j<bl.length;j++){var b=bl[j];
      if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return true;}}
  return false;
}
function hint(t){try{if(window.setHint)setHint(t);}catch(e){}}
function sfxW(n){try{if(window.sfx)sfx(n);}catch(e){}}

/* ---------- 状态重置（startLevel 包装后调用） ---------- */
var lastTidePhase=null;
function resetV20a(){
  G.tideCount=0;
  G.watcherSpawned=0;
  G.watcherInfo=null;
  lastTidePhase=null;
}

/* ---------- 转化窥视者 ---------- */
function convertToWatcher(ref,delayed,exitRoom){
  if(!ref||ref.type==='watcher'||ref.dead)return false;
  var spr=ref.sprite||{};
  var sp=spr.sprite||{};
  ref.type='watcher';
  ref.hp=9999;ref.maxhp=9999;
  ref.spd=190;ref.dmg=14;
  ref.name='窥视者';
  ref.watcherPending=false;
  ref.watcherDelayed=!!delayed;
  ref.watcherLit=false;
  ref.watchLitAcc=0;
  ref.feintT=0;ref.feintCd=0;
  ref.chargeWarnT=0;
  ref.detourSide=1;
  ref.watcherState='idle';
  try{
    if(spr.setTint)spr.setTint(0x2a0a3a);
    if(spr.setScale)spr.setScale(1.25);
    if(delayed){
      ref.watcherPending=true;
      if(spr.setVisible)spr.setVisible(false);
      if(spr.body&&spr.body.velocity)spr.body.velocity.set(0,0);
    }else{
      if(spr.setVisible)spr.setVisible(true);
    }
  }catch(e){}
  G.watcherSpawned=(G.watcherSpawned||0)+1;
  G.watcherInfo={
    spawnX:sp.x!==undefined?sp.x:ref.x,
    spawnY:sp.y!==undefined?sp.y:ref.y,
    spawnRoom:findRoom(ref.x,ref.y),
    exitRoom:exitRoom,
    delayed:!!delayed,
    activated:!delayed
  };
  return true;
}
function spawnWatcherNow(forceDelayed){
  try{
    var list=(G.enemies||[]).filter(function(e){
      return e&&!e.dead&&e.type!=='watcher'&&e.sprite&&e.sprite.sprite;});
    if(!list.length)return false;
    var ex=G.data&&G.data.exit;
    var exitRoom=ex?findRoom(ex.x,ex.y):-1;
    var pick=list[Math.floor(Math.random()*list.length)];
    var d=forceDelayed!==undefined?!!forceDelayed:(Math.random()<0.3);
    var ok=convertToWatcher(pick,d,exitRoom);
    if(ok){
      if(G.watcherInfo)window.__v20.watcherInfo=G.watcherInfo;
      if(!d)hint('阴影中似乎有东西在注视你…');
    }
    return ok;
  }catch(e){return false;}
}

/* ---------- 60ms 主循环：转化检查 + 断电潮计数 + 延迟激活 ---------- */
setInterval(function(){
  try{
    if(G.tideCount===undefined)G.tideCount=0;
    /* 断电潮 active->非active 计数 */
    var phase=(G.tide&&G.tide.phase)||null;
    if(lastTidePhase==='active'&&phase!=='active'){
      G.tideCount=(G.tideCount||0)+1;
    }
    lastTidePhase=phase;
    if(G.state!=='play'||G.tutorial)return;
    var list=G.enemies||[];
    var hasWatcher=false;
    for(var i=0;i<list.length;i++){
      var e=list[i];
      if(e&&e.type==='watcher'&&!e.dead){hasWatcher=true;break;}
    }
    /* 延迟型激活 */
    for(var j=0;j<list.length;j++){
      var w=list[j];
      if(w&&w.type==='watcher'&&w.watcherPending&&w.watcherDelayed&&G.tideCount>=2){
        try{
          w.watcherPending=false;
          if(w.sprite&&w.sprite.setVisible)w.sprite.setVisible(true);
          if(G.watcherInfo){G.watcherInfo.activated=true;window.__v20.watcherInfo=G.watcherInfo;}
          hint('断电潮结束了…它现在睁开眼睛了。快跑。');
          sfxW('warn');
        }catch(e2){}
      }
    }
    if(hasWatcher)return;
    /* 选候选：非出口房间、距玩家>260，随机池 */
    var ex=G.data&&G.data.exit;
    var exitRoom=ex?findRoom(ex.x,ex.y):-1;
    var cands=[];
    for(var k=0;k<list.length;k++){
      var c=list[k];
      if(!c||c.dead||c.type==='watcher'||!c.sprite||!c.sprite.sprite)continue;
      if(findRoom(c.x,c.y)===exitRoom)continue;
      if(dist(c.x,c.y,G.px,G.py)<=260)continue;
      cands.push(c);
    }
    if(!cands.length)return;
    var pick=cands[Math.floor(Math.random()*cands.length)];
    var delayed=Math.random()<0.3;
    if(convertToWatcher(pick,delayed,exitRoom)){
      window.__v20.watcherInfo=G.watcherInfo;
      if(!delayed)hint('有什么东西在暗处盯着你…');
    }
  }catch(e){}
},60);

/* ---------- 窥视者 AI ---------- */
function watcherAI(scene,ref,dt){
  var spr=ref.sprite||{};
  var sp=spr.sprite||{};
  var body=spr.body;
  if(!sp||sp.x===undefined)return;
  if(ref.watcherPending){
    ref.watcherState='pending';
    try{if(body&&body.velocity)body.velocity.set(0,0);}catch(e){}
    return;
  }
  /* 延迟激活兜底（若 interval 尚未触发） */
  if(ref.watcherDelayed&&!ref.watcherPending&&G.tideCount>=2){
    ref.watcherDelayed=false;
    try{if(spr.setVisible)spr.setVisible(true);}catch(e){}
    if(G.watcherInfo)G.watcherInfo.activated=true;
    hint('断电潮结束了…它现在睁开眼睛了。快跑。');
    sfxW('warn');
  }
  var px=G.px,py=G.py,wx=sp.x,wy=sp.y;
  var dPlayer=dist(px,py,wx,wy);
  ref.watchLitAcc=Math.max(0,(ref.watchLitAcc||0)-dt*0.0);
  ref.feintCd=Math.max(0,(ref.feintCd||0)-dt);
  ref.feintT=Math.max(0,(ref.feintT||0)-dt);
  ref.chargeWarnT=Math.max(0,(ref.chargeWarnT||0)-dt);
  /* 手电照射判定 */
  var fi=Math.max(0,Math.min(2,G.focus|0));
  var rangeArr=[430,340,260];
  var halfArr=[.32,.55,.85];
  var lightMul=(G.mods&&G.mods.lightRange)||1;
  var range=rangeArr[fi]*lightMul;
  var half=halfArr[fi];
  var tideActive=(G.tide&&G.tide.phase==='active');
  var lit=false;
  if(G.lightOn&&!tideActive&&dPlayer<=range){
    var aimTo=angDiff(G.aimAngle,Math.atan2(wy-py,wx-px));
    if(aimTo<=half){
      try{lit=G.hasLOS?!!G.hasLOS(px,py,wx,wy):true;}catch(e){lit=true;}
    }
  }
  ref.watcherLit=lit;
  /* 诱饵优先级最高 */
  var decoy=null;
  try{
    if(G.decoyActive&&G.decoy&&(G.decoy.until===undefined||G.time<G.decoy.until)){
      decoy=G.decoy;
    }
  }catch(e){}
  var tx,ty,tdist;
  if(decoy){tx=decoy.x;ty=decoy.y;}
  else{tx=px;ty=py;}
  tdist=dist(tx,ty,wx,wy);
  /* 到达目标附近停止 */
  if(!decoy&&dPlayer<30){
    ref.watcherState='lurk';
    try{if(body&&body.velocity)body.velocity.set(0,0);}catch(e){}
    ref.x=wx;ref.y=wy;
    return;
  }
  if(decoy&&tdist<30){
    ref.watcherState='decoy';
    try{if(body&&body.velocity)body.velocity.set(0,0);}catch(e){}
    ref.x=wx;ref.y=wy;
    return;
  }
  /* 假装静止 + feint 冲刺 */
  if(lit){
    ref.watchLitAcc=(ref.watchLitAcc||0)+dt;
    if(ref.feintCd<=0&&ref.watchLitAcc>2.5&&ref.feintT<=0){
      ref.feintT=0.6;
      ref.feintCd=5;
      ref.watchLitAcc=0;
      hint('窥视者突然爆发冲刺！');
      sfxW('warn');
    }
  }else{
    ref.watchLitAcc=0;
  }
  var spd=0;
  var state='stalk';
  if(ref.feintT>0){
    spd=240;state='feint';
  }else if(lit){
    spd=0;state='frozen';
  }else{
    if(decoy){
      spd=190;state='decoy';
    }else{
      var back=angDiff(G.aimAngle,Math.atan2(wy-py,wx-px))>2.2;
      if(!G.lightOn||back){
        spd=190;state='chase';
      }else{
        spd=65;state='sneak';
      }
      /* 潜行模式加成 */
      try{
        var pm=POWER_MODES[G.powerMode];
        if(pm&&Math.abs((pm.speed||1)-0.5)<0.01)spd*=0.75;
      }catch(e){}
      /* 关灯充电逼近 */
      var nearSave=false;
      var saves=G.saves||[];
      for(var s=0;s<saves.length;s++){
        if(dist(px,py,saves[s].x,saves[s].y)<70){nearSave=true;break;}
      }
      if(nearSave&&!G.lightOn){
        spd*=1.25;state='chargeStalk';
        if(ref.chargeWarnT<=0){
          sfxW('warn');
          ref.chargeWarnT=1.2;
        }
      }
      /* 绕障碍 */
      var los=false;
      try{los=G.hasLOS?!!G.hasLOS(px,py,wx,wy):true;}catch(e){los=true;}
      if(!los&&spd>0){
        var ang=Math.atan2(ty-wy,tx-wx);
        var side=ref.detourSide||1;
        /* 试探两侧哪边无障碍 */
        var perpA=ang+Math.PI/2*side;
        var cx=wx+Math.cos(perpA)*46,cy=wy+Math.sin(perpA)*46;
        if(inBlock(cx,cy)){
          var perpB=ang-Math.PI/2*side;
          var cx2=wx+Math.cos(perpB)*46,cy2=wy+Math.sin(perpB)*46;
          if(!inBlock(cx2,cy2))side=-side;
          else if(((G.time|0)%4)===0)side=-side;
          ref.detourSide=side;
        }else{
          ref.detourSide=side;
        }
        var detourA=ang+Math.PI/2*ref.detourSide*0.85;
        var mvx=Math.cos(detourA),mvy=Math.sin(detourA);
        /* 保留部分朝向玩家的分量 */
        mvx=mvx*0.75+Math.cos(ang)*0.45;
        mvy=mvy*0.75+Math.sin(ang)*0.45;
        var ml=Math.sqrt(mvx*mvx+mvy*mvy)||1;
        try{
          if(body&&body.velocity)body.velocity.set(mvx/ml*spd,mvy/ml*spd);
        }catch(e){}
        ref.watcherState='detour';
        ref.x=wx;ref.y=wy;
        return;
      }
    }
  }
  /* stun 衰减 */
  if(ref.stun>0)spd*=0.25;
  /* 移动 */
  if(spd>0){
    var ma=Math.atan2(ty-wy,tx-wx);
    try{
      if(body&&body.velocity)body.velocity.set(Math.cos(ma)*spd,Math.sin(ma)*spd);
    }catch(e){}
  }else{
    try{if(body&&body.velocity)body.velocity.set(0,0);}catch(e){}
  }
  ref.watcherState=state;
  ref.x=wx;ref.y=wy;
}

/* ---------- 包装 enemyAI ---------- */
if(!GameScene.prototype.__v20aEnemyWrap&&typeof GameScene.prototype.enemyAI==='function'){
  GameScene.prototype.__v20aEnemyWrap=true;
  var origAI=GameScene.prototype.enemyAI;
  GameScene.prototype.enemyAI=function(ref,dt){
    try{
      if(ref&&ref.type==='watcher'&&!ref.dead){
        watcherAI(this,ref,dt);
        return;
      }
    }catch(e){}
    return origAI.call(this,ref,dt);
  };
}

/* ---------- 包装 startLevel 重置状态 ---------- */
function wrapStart(fn){
  if(!fn||fn.__v20aStartWrap)return fn;
  var wrapped=function(){
    try{resetV20a();}catch(e){}
    var r;
    try{r=fn.apply(this,arguments);}catch(e){try{r=fn.call(window,arguments[0],arguments[1],arguments[2]);}catch(e2){}}
    return r;
  };
  wrapped.__v20aStartWrap=true;
  return wrapped;
}
if(typeof window.startLevel==='function'){
  window.startLevel=wrapStart(window.startLevel);
}
if(typeof GameScene.prototype.startLevel==='function'&&!GameScene.prototype.startLevel.__v20aStartWrap){
  GameScene.prototype.startLevel=wrapStart(GameScene.prototype.startLevel);
}

/* ---------- QA 钩子 ---------- */
window.__v20=window.__v20||{};
G.v20=G.v20||{};
Object.assign(window.__v20,{spawnWatcherNow:spawnWatcherNow,version:'v20a'});
Object.assign(G.v20,{spawnWatcherNow:spawnWatcherNow,version:'v20a'});
try{
  Object.defineProperty(window.__v20,'watcherInfo',{get:function(){return G.watcherInfo;},configurable:true});
  Object.defineProperty(G.v20,'watcherInfo',{get:function(){return G.watcherInfo;},configurable:true});
}catch(e){
  window.__v20.watcherInfo=null;G.v20.watcherInfo=null;
}
}catch(err){console.warn('v20a init error',err);}
})();