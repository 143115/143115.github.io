/* v20g final fixes */
(function(){try{
window.__v20=window.__v20||{};var V=window.__v20;
G.v20=G.v20||{};var GG=G.v20;
if(GG.__v20g)return;GG.__v20g=1;
function $id(i){return document.getElementById(i);}
function bossRef(){try{var a=G.enemies||[];for(var i=0;i<a.length;i++){var r=a[i];if(r&&r.type==='boss'&&!r.dead&&r.hp>0)return r;}}catch(e){}return null;}
function zeroV(r){try{var s=r.sprite;if(s&&s.body&&s.body.velocity){s.body.velocity.x=0;s.body.velocity.y=0;}}catch(e){}}
function syncSpr(r){try{var s=r.sprite;if(s&&s.sprite){s.sprite.x=r.x;s.sprite.y=r.y;}}catch(e){}}
/* 1) 紧急电源复活 interval50ms */
GG.revInt=setInterval(function(){try{
 if(!G)return;
 var ov=$id('emergencyOverlay'),gd=$id('emergencyGuide');
 var dead=(G.state==='dead')||(G.hp<=0);
 if(G.emergencyUsed&&!G.emergencyActive&&!dead&&G.state==='play'&&!G.tutorial&&G.battery<0.2&&!G.bossDefeated){
  G.emergencyActive=true;G.emergencyT=Math.max(G.emergencyT||0,8);G.lightOn=false;
  if(ov){ov.style.display='flex';ov.innerHTML='<div style="color:#ffe873">⚠ 紧急电源 · 电量最后0.1% · 立刻前往充电桩重启！</div>';}
  if(gd){gd.style.display='block';gd.textContent='最后0.1%电量：跟随指引前往充电桩即可重启系统';}
  try{if(typeof setHint==='function')setHint('最后0.1%电量！前往充电桩！');}catch(e){}
 }
 if(G.battery>=0.8||dead){if(ov)ov.style.display='none';if(gd)gd.style.display='none';}
}catch(e){}},50);
/* 2) watcherState 镜像 interval50ms */
GG.wInt=setInterval(function(){try{
 var a=G.enemies||[];for(var i=0;i<a.length;i++){var r=a[i];
  if(r&&r.type==='watcher'&&!r.dead&&r.state)r.watcherState=r.state;
 }
}catch(e){}},50);
/* 2b) enemyAI 最外层包装 */
if(!GameScene.prototype.__v20gAI){
 var _ai=GameScene.prototype.enemyAI;
 GameScene.prototype.enemyAI=function(ref,dt){
  var isW=ref&&ref.type==='watcher'&&!ref.dead;
  if(isW){
   var tideOn=!!(G.tide&&G.tide.phase==='active');
   if(tideOn){
    ref.watcherState='chase';ref.state='chase';ref.frozen=false;
    var ang=Math.atan2(G.py-ref.y,G.px-ref.x)||0;
    ref.x+=Math.cos(ang)*190*dt;ref.y+=Math.sin(ang)*190*dt;
    zeroV(ref);syncSpr(ref);
    return;
   }
   var lit=false;
   if(G.lightOn&&typeof G.hasLOS==='function'){
    var da=Math.atan2(ref.y-G.py,ref.x-G.px);
    var df=Math.abs(Math.atan2(Math.sin(da-G.aimAngle),Math.cos(da-G.aimAngle)));
    if(df<0.48&&G.hasLOS(G.px,G.py,ref.x,ref.y))lit=true;
   }
   ref._v20gFrz=lit?1:0;
   if(lit){ref._v20gx=ref.x;ref._v20gy=ref.y;}
  }
  var out=_ai.call(this,ref,dt);
  if(isW){
   if(ref._v20gFrz){
    ref.x=ref._v20gx;ref.y=ref._v20gy;
    ref.watcherState='frozen';ref.state='frozen';
    zeroV(ref);syncSpr(ref);
   }else if(ref.state==='pending'){ref.watcherState='pending';}
  }
  return out;
 };
 GameScene.prototype.__v20gAI=1;
}
/* 3) flashCd 冻结 interval10ms */
GG._flashCdRec=0;
GG.fInt=setInterval(function(){try{
 if(G.paused||G.state!=='play'){
  G.flashCd=Math.max(G.flashCd||0,GG._flashCdRec);GG._flashCdRec=G.flashCd||0;
 }else{GG._flashCdRec=G.flashCd||0;}
}catch(e){}},10);
/* 4) hurtEnemyRef 最外层包装 Boss防错 */
if(!GameScene.prototype.__v20gHurt){
 var _hu=GameScene.prototype.hurtEnemyRef;
 GameScene.prototype.hurtEnemyRef=function(ref,d,kx,ky,stun){
  var isB=ref&&ref.type==='boss';
  if(isB){
   if(ref.color===undefined)ref.color=0x9d4edd;
   if(!ref.name)ref.name='警戒核心 BOSS';
   if(ref.elite===undefined)ref.elite=false;
   if(ref.maxhp===undefined)ref.maxhp=ref.hp||1;
  }
  try{return _hu.call(this,ref,d,kx,ky,stun);}
  catch(e){try{if(ref&&ref.hp<=0)ref.dead=true;}catch(e2){}return undefined;}
  finally{
   try{if(ref&&isB&&ref.hp<=0){ref.dead=true;G.bossAlive=false;G.bossDefeated=true;
    var bw=$id('bossBarWrap');if(bw)bw.style.display='none';}}catch(e3){}
  }
 };
 GameScene.prototype.__v20gHurt=1;
}
/* 5) finishWin 最外层包装 */
if(!window.__v20gWin){
 var _fw=window.finishWin;
 window.finishWin=function(){
  try{
   if(G&&G.state==='play'&&!G.tutorial&&!G.bossDefeated){
    var b=bossRef();
    if(b){try{if(typeof setBanner==='function')setBanner('BOSS 仍然存活，无法启动撤离！');}catch(e){}return false;}
   }
  }catch(e){}
  return _fw.apply(this,arguments);
 };
 window.__v20gWin=1;
}
/* startLevel 包装重置本段状态 */
if(!window.__v20gSL){
 var _sl=window.startLevel;
 window.startLevel=function(){try{
  GG._flashCdRec=0;
  var ov=$id('emergencyOverlay'),gd=$id('emergencyGuide');
  if(ov)ov.style.display='none';
  if(gd)gd.style.display='none';
 }catch(e){}return _sl.apply(this,arguments);};
 window.__v20gSL=1;
}
/* QA 钩子 */
Object.assign(GG,{v:'v20g',bossRef:bossRef,flashRec:function(){return GG._flashCdRec;}});
Object.assign(V,{v:'v20g',bossRef:bossRef,
 flashRec:function(){return GG._flashCdRec;},
 revForce:function(){try{G.emergencyActive=false;}catch(e){}},
 unboss:function(){try{G.bossDefeated=false;G.bossAlive=true;}catch(e){}}});
}catch(e){}})();