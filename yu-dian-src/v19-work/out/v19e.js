(function(){
try{
if(typeof G!=='undefined'&&G._v19e)return;
if(typeof G==='undefined'){window.G={};}
G._v19e=true;
function setVel(ref,vx,vy){
try{
var sp=ref&&ref.sprite;
if(sp&&sp.body&&sp.body.velocity){sp.body.velocity.x=vx;sp.body.velocity.y=vy;return;}
if(sp&&sp.body&&sp.body.setVelocity){sp.body.setVelocity(vx,vy);return;}
if(ref&&ref.body&&ref.body.velocity){ref.body.velocity.x=vx;ref.body.velocity.y=vy;}
}catch(e){}
}
function hideBar(ref){
try{
if(ref.hpBar&&ref.hpBar.setVisible)ref.hpBar.setVisible(false);
if(ref.hpBg&&ref.hpBg.setVisible)ref.hpBg.setVisible(false);
if(ref.bar&&ref.bar.setVisible)ref.bar.setVisible(false);
}catch(e){}
}
G.hasLOS=function(x1,y1,x2,y2){
try{
var d=G.data,rooms=d&&d.rooms;
if(!rooms||!rooms.length)return true;
var dx=x2-x1,dy=y2-y1,len=Math.sqrt(dx*dx+dy*dy);
if(!(len>1))return true;
var ux=dx/len,uy=dy/len,t=16;
while(t<len-16){
var px=x1+ux*t,py=y1+uy*t;
for(var i=0;i<rooms.length;i++){
var bs=(rooms[i]&&rooms[i].blocks)||[];
for(var j=0;j<bs.length;j++){
var b=bs[j];if(!b)continue;
if(px>b.x+2&&px<b.x+b.w-2&&py>b.y+2&&py<b.y+b.h-2)return false;
}
}
t+=12;
}
return true;
}catch(e){return true;}
};
function watchAI(sc,ref,dt){
try{
dt=(typeof dt==='number'&&isFinite(dt)&&dt>0&&dt<1)?dt:0.016;
var sp=ref.sprite||null;
var ex=sp&&typeof sp.x==='number'?sp.x:(ref.x||0);
var ey=sp&&typeof sp.y==='number'?sp.y:(ref.y||0);
var px=G.px||0,py=G.py||0;
var dx=ex-px,dy=ey-py,d=Math.sqrt(dx*dx+dy*dy);
var ang=Math.atan2(dy,dx);
var f=(G.focus===1||G.focus===2)?G.focus:0;
var rng=[430,340,260][f]*((G.mods&&G.mods.lightRange)||1);
var ha=[0.32,0.55,0.85][f];
var ad=0;try{ad=Math.abs(angDiff(ang,G.aimAngle||0));}catch(e){ad=0;}
var lit=!!G.lightOn&&d<rng&&ad<ha&&G.hasLOS(px,py,ex,ey);
ref.watcherLit=lit;
hideBar(ref);
if((ref.stun||0)>0){
ref.stun=Math.max(0,(ref.stun||0)-dt);
var bx=0,by=0;
try{bx=(sp&&sp.body&&sp.body.velocity)?sp.body.velocity.x*0.8:0;by=(sp&&sp.body&&sp.body.velocity)?sp.body.velocity.y*0.8:0;}catch(e){}
setVel(ref,bx,by);
ref.watcherState='stunned';
ref.x=ex;ref.y=ey;
return;
}
if(lit){
setVel(ref,0,0);
ref.watcherState='frozen';
ref.x=ex;ref.y=ey;
return;
}
var facingAway=ad>2.2;
var speed=(facingAway||!G.lightOn)?190:65;
if(G.silentMul===0.5)speed*=0.75;
ref.watcherState=facingAway?'chase':'stalk';
if(d<30){setVel(ref,0,0);ref.x=ex;ref.y=ey;return;}
var inv=1/(d||1);
setVel(ref,(px-ex)*inv*speed,(py-ey)*inv*speed);
ref.x=ex;ref.y=ey;
}catch(e){}
}
function install(){
var SC=null;
try{SC=(typeof GameScene!=='undefined')?GameScene:(window.GameScene||null);}catch(e){SC=window.GameScene||null;}
if(!SC||!SC.prototype)return false;
var pr=SC.prototype;
var oAI=pr.enemyAI;
if(oAI&&!oAI.__v19e){
var wA=function(ref,dt){
try{
if(!ref)return oAI.call(this,ref,dt);
if(ref.type==='watcher'){watchAI(this,ref,dt);return;}
var s0=ref.stun||0,l0=ref.litT||0;
}catch(e){}
oAI.call(this,ref,dt);
try{
if(ref&&ref.type==='watcher'){watchAI(this,ref,dt);return;}
var ex=(ref.sprite&&typeof ref.sprite.x==='number')?ref.sprite.x:(ref.x||0);
var ey=(ref.sprite&&typeof ref.sprite.y==='number')?ref.sprite.y:(ref.y||0);
if(!G.hasLOS(G.px||0,G.py||0,ex,ey)){
ref.litT=0;
if((ref.stun||0)>s0)ref.stun=s0;
ref.shadowBlocked=true;
}else{ref.shadowBlocked=false;}
}catch(e){}
};
wA.__v19e=true;pr.enemyAI=wA;
}
var oH=pr.hurtEnemyRef;
if(oH&&!oH.__v19e){
var wH=function(ref,d,kx,ky,stun){
try{
if(ref&&ref.type==='watcher'){
ref.hp=9999;ref.maxhp=9999;
if((ref.stun||0)<0.35)ref.stun=0.35;
var ex=(ref.sprite&&typeof ref.sprite.x==='number')?ref.sprite.x:(ref.x||0);
var ey=(ref.sprite&&typeof ref.sprite.y==='number')?ref.sprite.y:(ref.y||0);
var vx=ex-(G.px||0),vy=ey-(G.py||0);
var l=Math.sqrt(vx*vx+vy*vy)||1;
setVel(ref,vx/l*280,vy/l*280);
G.watcherKnockbacks=(G.watcherKnockbacks||0)+1;
if(typeof floatText==='function'){try{floatText(this,ex,ey-24,'打不死，只能击退',0xff5566);}catch(e){}}
return;
}
}catch(e){return;}
return oH.call(this,ref,d,kx,ky,stun);
};
wH.__v19e=true;pr.hurtEnemyRef=wH;
}
return true;
}
install();
var tr=0;
var iv=setInterval(function(){
try{if(install()||++tr>80)clearInterval(iv);}catch(e){try{clearInterval(iv);}catch(e2){}}
},250);
setInterval(function(){
try{
if(!G||G.state!=='play'||G.tutorial||!(G.level>=1))return;
var en=G.enemies||[];
var sc=G.scene;
if(!sc||!sc.enemyGroup||!en.length)return;
for(var i=0;i<en.length;i++){
if(en[i]&&!en[i].dead&&en[i].type==='watcher')return;
}
var best=null,bd=-1;
for(var k=0;k<en.length;k++){
var e=en[k];
if(!e||e.dead||e.type==='watcher')continue;
var ex=(e.sprite&&typeof e.sprite.x==='number')?e.sprite.x:(e.x||0);
var ey=(e.sprite&&typeof e.sprite.y==='number')?e.sprite.y:(e.y||0);
var dx=ex-(G.px||0),dy=ey-(G.py||0);
var dd=dx*dx+dy*dy;
if(dd>bd){bd=dd;best=e;}
}
if(!best)return;
best.type='watcher';
best.name='窥视者';
best.hp=9999;best.maxhp=9999;
best.spd=190;best.dmg=14;best.drain=0.03;
best.stun=0;best.litT=0;best.frozenCd=0;
best.watcherState='spawn';
try{
if(best.sprite){
if(best.sprite.setTint)best.sprite.setTint(0x2a0a3a);
if(best.sprite.setScale)best.sprite.setScale(1.25);
}
}catch(e){}
hideBar(best);
G.watcherSpawned=(G.watcherSpawned||0)+1;
if(typeof setHint==='function'){try{setHint('👁️ 窥视者出现了：照着它别移开视线');}catch(e){}}
}catch(e){}
},400);
}catch(e){}
})();