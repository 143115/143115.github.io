(function(){
'use strict';
try{
  var PH=GameScene.prototype,bossCd=0;
  function sv(e){return e&&e.sprite&&e.sprite.x!=null?e.sprite.x:e.x;}
  function sy(e){return e&&e.sprite&&e.sprite.y!=null?e.sprite.y:e.y;}
  function roomOf(x,y){var rs=(G.data&&G.data.rooms)||[];for(var i=0;i<rs.length;i++){var r=rs[i];if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)return r;}return null;}
  function rname(r){return r?'ROOM-'+(((G.data&&G.data.rooms)||[]).indexOf(r)+1):'HALL';}
  function inPlay(){return G.state==='play'&&!G.tutorial;}
  function ensureBar(){
    var w=document.getElementById('bossBarWrap');if(w)return w;
    w=document.createElement('div');w.id='bossBarWrap';
    w.style.cssText='position:fixed;left:50%;top:12px;transform:translateX(-50%);width:260px;z-index:65;display:none;padding:6px 10px;background:rgba(20,26,34,.82);color:#ffe873;border:1px solid #6b7a8c;border-radius:9px;font:11px/1.4 monospace;text-align:center';
    w.innerHTML='<div style="letter-spacing:3px;margin-bottom:4px">◈ OVERSEER</div><div style="height:10px;background:#0d131a;border:1px solid #445262;border-radius:5px;overflow:hidden"><div id="bossBarFill" style="height:100%;width:100%;background:linear-gradient(90deg,#ff5a5a,#ffb14a)"></div></div>';
    document.body.appendChild(w);return w;
  }
  function hideBar(msg){var w=document.getElementById('bossBarWrap');if(w)w.style.display='none';if(msg&&window.setBanner)setBanner(msg);}
  function spawnBossNow(){
    var n=Date.now();if(n<bossCd||!G.scene||!G.data)return false;bossCd=n+4000;
    var sp0=G.data.spawn||{x:(G.data.mapW||20)/2,y:(G.data.mapH||20)/2},best=null,bd=-1;
    (G.data.rooms||[]).forEach(function(r){var d=Math.hypot(r.x+r.w/2-sp0.x,r.y+r.h/2-sp0.y);if(d>bd){bd=d;best=r;}});
    var bx=best?best.x+best.w/2:sp0.x,by=best?best.y+best.h/2:sp0.y,key='enemy',tpl=null;
    (G.enemies||[]).forEach(function(e){if(!tpl&&e.sprite&&e.sprite.texture)tpl=e.sprite;});
    if(tpl)key=tpl.texture.key;
    var sp=null;
    try{sp=(G.scene.physics&&G.scene.physics.add)?G.scene.physics.add.sprite(bx*32,by*32,key):null;}catch(err){}
    if(!sp){try{sp=G.scene.add.rectangle(bx*32,by*32,30,30,0xff4444);}catch(err){return false;}}
    try{sp.setTint&&sp.setTint(0xff2b2b);sp.setScale&&sp.setScale(1.5);if(sp.body&&sp.setCollideWorldBounds)sp.setCollideWorldBounds(true);}catch(err){}
    var ref={type:'boss',hp:420,maxhp:420,dead:false,stun:0,litT:0,x:bx,y:by,spd:85,dmg:22,state:'chase',sprite:sp};
    G.enemies.push(ref);G.boss=ref;G.bossAlive=true;
    if(window.setBanner)setBanner('⚠ OVERSEER 介入 · 出口已封锁');
    if(window.sfx)sfx('alarm');
    return true;
  }
  function resetV20(){
    G.boss=null;G.bossAlive=false;G.bossDefeated=false;G.bossVulnUntil=0;
    G.watcherInfo=null;G.decoyActive=false;G.decoy=null;bossCd=0;
    var w=document.getElementById('bossBarWrap');if(w)w.style.display='none';
  }
  function writeWInfo(t,delayed){
    var rm=roomOf(sv(t),sy(t)),ex=G.data?roomOf(G.data.exit.x,G.data.exit.y):null;
    G.watcherInfo={spawnRoom:rname(rm),exitRoom:rname(ex),delayed:!!delayed,activated:!delayed,at:Date.now()};
  }
  function makeWatcher(t){
    var delayed=Math.random()<0.3;
    t.type='watcher';t.hp=9999;t.maxhp=9999;t.spd=190;t.dmg=14;t.watcherSpd=190;t.watcherDmg=14;t.litT=0;
    t.watcherPending=delayed;t.watcherPendingUntil=Date.now()+3500;
    try{if(t.sprite){if(t.sprite.setTint)t.sprite.setTint(0x2a0a3a);if(t.sprite.setScale)t.sprite.setScale(1.25);
      if(t.sprite.setVisible)t.sprite.setVisible(!delayed);
      if(t.sprite.body){t.sprite.body.velocity.x=0;t.sprite.body.velocity.y=0;}}}catch(err){}
    writeWInfo(t,delayed);return t;
  }
  function pickWatcher(){
    var out=[],ex=G.data?roomOf(G.data.exit.x,G.data.exit.y):null;
    (G.enemies||[]).forEach(function(e){
      if(e.dead||e.type==='watcher'||e.type==='boss')return;
      if(Math.hypot(sv(e)-G.px,sy(e)-G.py)<=260)return;
      var rm=roomOf(sv(e),sy(e));if(!rm||rm===ex)return;
      out.push(e);
    });
    return out.length?out[(Math.random()*out.length)|0]:null;
  }
  function inCone(x,y){
    var f=Math.max(0,Math.min(2,G.focus|0)),rg=[430,340,260][f],hf=[0.32,0.55,0.85][f];
    var dx=x-G.px,dy=y-G.py,L=Math.hypot(dx,dy);
    if(L<1)return true;if(L>rg)return false;
    var a=Math.atan2(dy,dx),df=Math.abs(Math.atan2(Math.sin(a-(G.aimAngle||0)),Math.cos(a-(G.aimAngle||0))));
    return df<=hf&&G.hasLOS(G.px,G.py,x,y);
  }
  setInterval(function(){try{
    if(!inPlay()){var b0=document.getElementById('bossBarWrap');if(b0)b0.style.display='none';return;}
    var b=null;(G.enemies||[]).forEach(function(e){if(!b&&e.type==='boss'&&!e.dead)b=e;});
    G.boss=b;G.bossAlive=!!b;
    var bar=ensureBar();
    if(b){bar.style.display='block';var f=document.getElementById('bossBarFill');if(f)f.style.width=Math.max(0,b.hp/b.maxhp*100).toFixed(1)+'%';}
    else bar.style.display='none';
    if(G.level==5&&!b)spawnBossNow();
  }catch(err){}},100);
  setInterval(function(){try{
    if(!inPlay())return;
    var w=null;(G.enemies||[]).forEach(function(e){if(!w&&e.type==='watcher'&&!e.dead)w=e;});
    if(w){
      if(w.watcherPending&&Date.now()>=(w.watcherPendingUntil||0)){
        w.watcherPending=false;
        try{if(w.sprite&&w.sprite.setVisible)w.sprite.setVisible(true);}catch(err){}
        if(G.watcherInfo)G.watcherInfo.activated=true;
      }
      if(!G.watcherInfo)writeWInfo(w,w.watcherPending);
    }else{var t=pickWatcher();if(t)makeWatcher(t);}
  }catch(err){}},80);
  if(!PH.hurtEnemyRef.__v20f1){
    var oh=PH.hurtEnemyRef;
    PH.hurtEnemyRef=function(ref,d,kx,ky,stun){
      try{if(ref&&ref.type==='boss'&&!ref.dead)d*=(Date.now()<(G.bossVulnUntil||0))?2:(G.lightOn?0.4:1);}catch(err){}
      var r=oh.call(this,ref,d,kx,ky,stun);
      try{
        if(ref&&ref.type==='boss'&&!G.bossDefeated&&(ref.dead||ref.hp<=0)){
          G.bossDefeated=true;G.bossAlive=false;
          G.battery=Math.min(5,(G.battery||0)+1.5);
          hideBar('◈ OVERSEER 瘫痪 · 电池回收 +1.5');
          if(window.sfx)sfx('win');
        }
      }catch(err){}
      return r;
    };
    PH.hurtEnemyRef.__v20f1=1;
  }
  if(!window.finishWin.__v20f1){
    var ow=window.finishWin;
    window.finishWin=function(){
      var b=false;(G.enemies||[]).forEach(function(e){if(e.type==='boss'&&!e.dead)b=true;});
      if(b&&inPlay()){if(window.setBanner)setBanner('出口封锁 · 先瘫痪 OVERSEER');if(window.sfx)sfx('deny');return false;}
      return ow.apply(this,arguments);
    };
    window.finishWin.__v20f1=1;
  }
  if(!PH.enemyAI.__v20f1){
    var oa=PH.enemyAI;
    PH.enemyAI=function(ref,dt){
      try{
        if(!inPlay()||!ref||ref.dead)return oa.call(this,ref,dt);
        var ex=sv(ref),ey=sy(ref),vel=(ref.sprite&&ref.sprite.body)?ref.sprite.body.velocity:null;
        var go=function(a,b){if(vel){vel.x=a;vel.y=b;}};
        if(ref.type==='watcher'&&ref.watcherPending){go(0,0);return;}
        var tide=!!(G.tide&&G.tide.phase==='active');
        if(tide){
          var dx=G.px-ex,dy=G.py-ey,L=Math.hypot(dx,dy)||1;
          ref.state='chase';go(dx/L*190,dy/L*190);return;
        }
        if(G.lightOn&&inCone(ex,ey)){ref.state='frozen';ref.litT=(ref.litT||0)+dt;go(0,0);return;}
        if(G.decoyActive&&G.decoy&&ref.type!=='boss'){
          var ddx=G.decoy.x-ex,ddy=G.decoy.y-ey,dl=Math.hypot(ddx,ddy)||1,s2=ref.spd||90;
          ref.state='chase';go(ddx/dl*s2,ddy/dl*s2);return;
        }
        return oa.call(this,ref,dt);
      }catch(err){return;}
    };
    PH.enemyAI.__v20f1=1;
  }
  if(!window.startLevel.__v20f1){
    var os=window.startLevel;
    window.startLevel=function(){resetV20();return os.apply(this,arguments);};
    window.startLevel.__v20f1=1;
  }
  var api={spawnBossNow:spawnBossNow,reset:resetV20,makeWatcher:makeWatcher,pickWatcher:pickWatcher,
    bossVuln:function(ms){G.bossVulnUntil=Date.now()+(ms||6000);},
    info:function(){return{bossAlive:G.bossAlive,boss:G.boss,bossDefeated:G.bossDefeated,vulnMs:Math.max(0,(G.bossVulnUntil||0)-Date.now()),watcher:G.watcherInfo};}};
  window.__v20=window.__v20||{};Object.assign(window.__v20,api);G.v20=G.v20||{};Object.assign(G.v20,api);
}catch(e){}
})();