(function(){try{
if(window.__v21EnemyFix)return;window.__v21EnemyFix=true;
var G=window.G;
function fn(ref,dt){
var s=ref&&ref.sprite;if(!ref||ref.dead||!s||!s.active)return;
try{
dt=+dt||0;var self=this,px=G.px,py=G.py,ex=s.x,ey=s.y;ref.x=ex;ref.y=ey;
function bar(){if(ref.hpBg){ref.hpBg.x=ex-20;ref.hpBg.y=ey-26}if(ref.hpBar){ref.hpBar.x=ex-20;ref.hpBar.y=ey-26;ref.hpBar.width=40*clamp(ref.hp/ref.maxhp,0,1)}}
function sv(x,y){if(s.body){s.body.velocity.x=x;s.body.velocity.y=y}else if(x||y){s.x+=x*dt;s.y+=y*dt}}
function ft(t,c){try{floatText(self,ex,ey,t,c)}catch(e){}}
bar();if(G.state!=='play'||G.paused){sv(0,0);return}
var f=G.focus||0,rng=[430,340,260][f]||430,ha=[.32,.55,.85][f]||.32,dx=px-ex,dy=py-ey,d=Math.sqrt(dx*dx+dy*dy),pa=Math.atan2(ey-py,ex-px),da=angDiff(pa,G.aimAngle),tide=G.tide&&G.tide.phase==='active',los=true;
if(G.hasLOS){try{los=!!G.hasLOS(px,py,ex,ey)}catch(e){}}
var lit=!!(G.lightOn&&!tide&&d<rng&&Math.abs(da)<ha&&los);
if(ref.stun>0){ref.stun-=dt;if(s.body){s.body.velocity.x*=.8;s.body.velocity.y*=.8}bar();return}
if(ref.type==='watcher'){
var ws,tx=px,ty=py,sp=0;
if(ref.watcherPending){ws='pending'}
else if(tide){ws='chase';sp=190}
else if(lit){ws='frozen'}
else if(G.decoyActive&&G.decoy){ws='decoy';tx=G.decoy.x;ty=G.decoy.y;sp=150}
else if(Math.abs(da)>2.2||!G.lightOn){ws='chase';sp=190}
else{ws='stalk';sp=65}
ref.state=ref.watcherState=ws;
if(ws!=='pending'&&ws!=='frozen'){var wx=tx-ex,wy=ty-ey,wd=Math.sqrt(wx*wx+wy*wy);if(wd<30)sp=0;sv(Math.cos(Math.atan2(wy,wx))*sp,Math.sin(Math.atan2(wy,wx))*sp)}else sv(0,0);
return}
if(ref.type==='boss'){
var bs=ref.spd||95,sp=d>70?bs*(G.lightOn?1:.8):0,st=d>70?'chase':'attack',a=Math.atan2(py-ey,px-ex),now=performance.now();
sv(Math.cos(a)*sp,Math.sin(a)*sp);
if(d<90&&(!ref._bossLastDmg||now-ref._bossLastDmg>1600)){ref._bossLastDmg=now;G.hp-=12;ft('撕咬','#f66')}
if(lit&&now>=(G.bossVulnUntil||0)){st='absorbing';ref._bossHealT=(ref._bossHealT||0)+dt;if(ref._bossHealT>=1){ref._bossHealT=0;ref.hp=Math.min(ref.maxhp,ref.hp+18);G.heat=Math.min(100,(G.heat||0)+6)}}else if(!G.lightOn)st='blind';
ref.state=st;bar();try{var b=document.getElementById('bossBarFill');if(b)b.style.width=ref.hp/ref.maxhp*100+'%'}catch(e){}
if(ref.hp<=0){ref.dead=true;G.bossAlive=false;sv(0,0)}return}
ref.litT=lit?(ref.litT||0)+dt:Math.max(0,(ref.litT||0)-2*dt);ref.frozenCd=Math.max(0,(ref.frozenCd||0)-dt);
if(ref.litT>=2){ref.litT=0;ref.stun=Math.max(ref.stun||0,1.2);if(ref.frozenCd<=0){ft('僵住','#9ef');ref.frozenCd=3}}
var b=ref.spd==null?60:ref.spd,tx=px,ty=py,sp=b,flee=false,stop=false,special=false,dashing=false,dashAng=ref.dashA||0;
var pt=function(m){var w=ref.wp,h=ref.home||{x:ex,y:ey};if(!w||Math.sqrt((w.x-ex)*(w.x-ex)+(w.y-ey)*(w.y-ey))<18){w=ref.wp={x:h.x+rand(-70,70),y:h.y+rand(-70,70)}}tx=w.x;ty=w.y;sp=b*m};
if(G.decoyActive&&G.decoy&&!(ref.type==='fake'&&ref.disguise)){tx=G.decoy.x;ty=G.decoy.y;special=true;ref.state='chase'}
else if(tide){sp=Math.max(b,150);special=true;ref.state='chase'}
else if(ref.type==='chaser'){if(d>560&&(ref.alert||0)<=0)pt(.6);else sp=b}
else if(ref.type==='patrol'){if(d<380||(ref.alert||0)>0)sp=b;else pt(.7)}
else if(ref.type==='lightshy'){if(lit||(G.lightOn&&d<rng*.75)){flee=true;sp=b*1.15}else if(d<440)sp=b*1.3;else{tx=(ref.home||{}).x==null?px:ref.home.x;ty=(ref.home||{}).y==null?py:ref.home.y;sp=b*.5}}
else if(ref.type==='spitter'){if(d<260)flee=true;else if(d<340)stop=true;ref.shootT=(ref.shootT||0)-dt;if(ref.shootT<=0&&d<450&&((ref.alert||0)>0||d<320)){try{self.spawnEshot(ref)}catch(e){}ref.shootT=ref.elite?2.6:3.2}}
else if(ref.type==='dasher'){
var ds=ref.dashState||0;
if(ds===0){if(d<300){ref.dashState=1;ref.dashT=.45;ref.dashA=Math.atan2(py-ey,px-ex);dashAng=ref.dashA;sp=b*.2}}
else if(ds===1){sp=b*.2;ref.dashT=(ref.dashT==null?.45:ref.dashT)-dt;s.alpha=Math.floor(ref.dashT*20)%2===0?1:.35;if(ref.dashT<=0){ref.dashState=2;ref.dashT=.32;s.alpha=1}}
else if(ds===2){dashing=true;dashAng=ref.dashA||0;sp=340;ref.dashT=(ref.dashT==null?.32:ref.dashT)-dt;if(ref.dashT<=0){ref.dashState=3;ref.dashT=1.6}}
else{sp=b*.5;ref.dashT=(ref.dashT==null?1.6:ref.dashT)-dt;if(ref.dashT<=0)ref.dashState=0}
}
else if(ref.type==='burst'){if(d<110){G.battery=Math.max(0,G.battery-(ref.drain||0)*dt);ref._burstT=(ref._burstT||0)+dt;if(ref._burstT>=.8){ref._burstT=0;ft('吸电','#fc6')}}}
else if(ref.type==='moth'){if(G.lightOn){ref.phase=(ref.phase||0)+2.4*dt;var a=G.aimAngle||0,lx=px+Math.cos(a)*110,ly=py+Math.sin(a)*110;tx=lx+70*Math.cos(ref.phase);ty=ly+70*Math.sin(ref.phase);sp=b*1.4;if(d<430)G.battery-=0.005*dt}else sp=b*.8}
else if(ref.type==='fake'){if(ref.disguise){stop=true;if(d<46){try{self.revealFake(ref,true)}catch(e){}ref.disguise=false;try{self.hurtPlayer(6,0)}catch(e){}stop=false}}if(!ref.disguise)sp=b}
else if(ref.type==='thief'){if(ref.stolen){flee=true;sp=b*1.1;if(d>520)stop=true}else sp=b}
if(!special&&lit&&(ref.fear||0)>.3&&ref.type!=='lightshy'&&ref.type!=='moth'&&!stop&&!dashing){flee=true;sp*=.9}
ref.alert=Math.max(0,(ref.alert||0)-dt);if(d<300&&!(ref.type==='fake'&&ref.disguise))ref.alert=Math.max(ref.alert,1);
var ang=dashing?dashAng:Math.atan2(ty-ey,tx-ex)+(flee?Math.PI:0);if(stop)sp=0;
var vx=Math.cos(ang)*sp,vy=Math.sin(ang)*sp,k=Math.min(1,dt*6);
if(s.body){if(dashing){s.body.velocity.x=vx;s.body.velocity.y=vy}else{s.body.velocity.x+=(vx-s.body.velocity.x)*k;s.body.velocity.y+=(vy-s.body.velocity.y)*k}}else{s.x+=vx*dt;s.y+=vy*dt}
if(!(ref.type==='fake'&&ref.disguise))s.rotation=ang;
}catch(e){try{var g=G||window.G,v=ref.spd||60,a=Math.atan2((g?g.py:0)-s.y,(g?g.px:0)-s.x),vx=Math.cos(a)*v,vy=Math.sin(a)*v;if(s.body){s.body.velocity.x=vx;s.body.velocity.y=vy}else{s.x+=vx*dt;s.y+=vy*dt}}catch(x){}}
}
fn.__v19e=true;fn.__v21=true;GameScene.prototype.enemyAI=fn;
window.__v21={enemyFix:true};if(G)G.v21={enemyFix:true};
}catch(e){console.warn('v21',e)}})();