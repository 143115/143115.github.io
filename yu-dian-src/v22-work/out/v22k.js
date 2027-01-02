(function(){
'use strict';
try{
var QCOL=['#E8F4F8','#54B9FF','#B478FF','#FFB454'];
var QNAME=['普通','稀有','史诗','传说'];
var QHUE=[195,205,272,36];
var WEAPONS=[
{id:'pulse',name:'脉冲手枪',icon:'🔫',quality:0,desc:'单发低耗电，青色光点',damage:8,cd:0.28,energy:3,battery:0.003,heat:2,range:380,cone:0.5,particle:{hue:165,color:0x62F5D2,types:['dot'],trailTypes:['dot'],size:2,speed:240}},
{id:'laser',name:'激光步枪',icon:'⚡',quality:0,desc:'连续直线穿透，蓝色光束',damage:6,cd:0.14,energy:2.5,battery:0.006,heat:3,range:520,cone:0.18,particle:{hue:210,color:0x54B9FF,types:['spark','dot'],trailTypes:['spark'],size:2,speed:420}},
{id:'scatter',name:'散射炮',icon:'💥',quality:0,desc:'近距扇形多弹丸',damage:5,cd:0.5,energy:6,battery:0.012,heat:6,range:240,cone:0.45,particle:{hue:28,color:0xFFB454,types:['spark','confetti'],trailTypes:['spark'],size:2,speed:320}},
{id:'arc',name:'电弧枪',icon:'🌩',quality:1,desc:'闪电链跳跃3敌，分叉闪电',damage:9,cd:0.42,energy:7,battery:0.015,heat:5,range:420,cone:0.5,particle:{hue:190,color:0x7FE3FF,types:['spark','ring'],trailTypes:['spark'],size:2,speed:380}},
{id:'freeze',name:'冷冻射线',icon:'❄',quality:1,desc:'减速冻结敌人1.2秒',damage:4,cd:0.38,energy:6,battery:0.012,heat:1,range:360,cone:0.35,particle:{hue:198,color:0x9FE8FF,types:['dot','ring'],trailTypes:['dot'],size:2,speed:200}},
{id:'plasma',name:'等离子炮',icon:'☄',quality:1,desc:'范围爆炸灼烧',damage:16,cd:0.9,energy:12,battery:0.035,heat:14,range:460,cone:0.4,particle:{hue:15,color:0xFF7A3C,types:['dot','confetti','ring'],trailTypes:['dot'],size:3,speed:340}},
{id:'gravity',name:'引力炮',icon:'🌀',quality:2,desc:'把敌人吸向瞄准点',damage:7,cd:0.7,energy:10,battery:0.04,heat:8,range:420,cone:0.5,particle:{hue:278,color:0xB478FF,types:['ring','dot'],trailTypes:['ring'],size:2,speed:260}},
{id:'orbit',name:'环绕光刃',icon:'🪐',quality:2,desc:'光刃自动环绕玩家',damage:10,cd:0.55,energy:8,battery:0.02,heat:6,range:130,cone:3.2,particle:{hue:145,color:0x7CFCB0,types:['dot','star'],trailTypes:['star'],size:2,speed:220}},
{id:'ember',name:'余烬',icon:'🔥',quality:3,desc:'电量越低伤害越高',damage:18,cd:0.6,energy:9,battery:0.01,heat:10,range:400,cone:0.35,particle:{hue:8,color:0xFF5263,types:['dot','spark'],trailTypes:['dot'],size:3,speed:300}},
{id:'dark',name:'暗行者',icon:'🌑',quality:3,desc:'关灯伤害翻倍，攻击短暂照亮',damage:15,cd:0.5,energy:8,battery:0.012,heat:7,range:440,cone:0.35,particle:{hue:350,color:0xFF2244,types:['dot','ring','spark'],trailTypes:['dot'],size:3,speed:280}}
];
function byId(id){for(var i=0;i<WEAPONS.length;i++)if(WEAPONS[i].id===id)return WEAPONS[i];return null;}
function validId(id){return byId(id)?id:null;}
function gs(){try{var g=G();var s=g&&g.state;return typeof s==='function'?s():s;}catch(e){return '';}}
function G(){return window.G||{};}
function clampN(v,a,b){if(typeof window.clamp==='function'){try{return window.clamp(v,a,b);}catch(e){}}return Math.max(a,Math.min(b,v));}
function hint(t){try{if(typeof window.setHint==='function')setHint(t);}catch(e){}}
function sfxN(n){try{if(typeof window.sfx==='function')sfx(n);}catch(e){}}

/* ---------- state & save ---------- */
var slots=['pulse',null],current=0,levels={pulse:1},codex=['pulse'],pity=0,chestsOpened=0;
var KEY='yudian_weapons_v22';
function save(){try{localStorage.setItem(KEY,JSON.stringify({slots:slots,current:current,levels:levels,codex:codex,pity:pity,chestsOpened:chestsOpened}));}catch(e){}}
function load(){try{
var d=JSON.parse(localStorage.getItem(KEY)||'null');if(!d)return;
if(Array.isArray(d.slots)){slots=[validId(d.slots[0]),validId(d.slots[1])];}
if(!slots[0])slots[0]='pulse';
current=(d.current===1&&slots[1])?1:0;
if(d.levels&&typeof d.levels==='object'){var nl={};for(var k in d.levels){if(byId(k))nl[k]=clampN(d.levels[k]|0||1,1,5);}if(nl.pulse)nl.pulse=1;levels=nl;}
if(!levels.pulse)levels.pulse=1;
if(Array.isArray(d.codex)){var c=[];for(var i=0;i<d.codex.length;i++){if(validId(d.codex[i]))c.push(d.codex[i]);}if(c.indexOf('pulse')<0)c.push('pulse');codex=c;}
pity=clampN(d.pity|0,0,99);chestsOpened=d.chestsOpened|0;
}catch(e){}}
function lv(id){return levels[id]||1;}
function resetRun(){slots=['pulse',null];current=0;levels={pulse:1};save();}
load();

/* ---------- particle gating ---------- */
try{
var st=document.createElement('style');st.id='wpnStyle';
st.textContent='#v22particles,#v22fdust,.v22dust,.v22star,.v22meteor{display:none!important}';
document.head.appendChild(st);
}catch(e){}
try{
var _ob=window.__fxBurst;
window.__fxBurst=function(sx,sy,o){
o=o||{};if(o.weapon!==true)return 0;
var before=(Array.isArray(window.__fxParts))?window.__fxParts.length:0;
var n=0;try{n=_ob?_ob(sx,sy,o):0;}catch(e){n=0;}
try{if(Array.isArray(window.__fxParts))for(var i=before;i<window.__fxParts.length;i++){try{window.__fxParts[i].weapon=true;}catch(e2){}}}catch(e){}
return n||0;};
window.__fxRain=function(){return 0;};
setInterval(function(){try{if(Array.isArray(window.__fxParts)){for(var i=window.__fxParts.length-1;i>=0;i--){try{if(!window.__fxParts[i]||window.__fxParts[i].weapon!==true)window.__fxParts.splice(i,1);}catch(e){}}}}catch(e){}},100);
var _os=window.sparkFx,_or=window.ringFx;
window.sparkFx=function(){if(!window.__weaponFxActive)return;try{if(_os)return _os.apply(null,arguments);}catch(e){}};
window.ringFx=function(){if(!window.__weaponFxActive)return;try{if(_or)return _or.apply(null,arguments);}catch(e){}};
}catch(e){}

/* ---------- helpers ---------- */
function worldToScreen(wx,wy){
var sx=wx,sy=wy;
try{var cam=G().scene&&G().scene.cameras&&G().scene.cameras.main;if(cam){sx=wx-(cam.scrollX||0);sy=wy-(cam.scrollY||0);}}catch(e){}
var ox=0,oy=0;try{var c=document.getElementById('game');if(c){var r=c.getBoundingClientRect();ox=r.left||0;oy=r.top||0;}}catch(e){}
return [ox+sx,oy+sy];
}
function screenCenter(){try{var c=document.getElementById('game');if(c){var r=c.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];}}catch(e){}return [window.innerWidth/2,window.innerHeight/2];}
function pHue(w){if(w.id==='ember'){var b=G().battery||0;return b<2?5:210;}return w.particle.hue;}
function wBurst(wx,wy,o){
o=o||{};var s=worldToScreen(wx,wy);
try{return window.__fxBurst(s[0],s[1],Object.assign({weapon:true,tier:1,grav:0},o));}catch(e){return 0;}
}
function trailFx(w,px,py,tx,ty,special){
var pm=1+0.35*(lv(w.id)-1);var mul=(special?2.5:1);
for(var i=1;i<=3;i++){
var fx=px+(tx-px)*i/4,fy=py+(ty-py)*i/4;
wBurst(fx,fy,{n:Math.max(1,Math.round(2*pm*mul)),hue:pHue(w),speed:w.particle.speed*0.25,size:w.particle.size,types:w.particle.trailTypes});
}}
function hitFx(w,wx,wy,special,lvv){
var pm=1+0.35*((lvv||lv(w.id))-1);var mul=(special?2.5:1);
wBurst(wx,wy,{n:Math.max(3,Math.round(6*pm*mul)),hue:pHue(w),speed:w.particle.speed,size:w.particle.size,types:w.particle.types});
}
function beam(x1,y1,x2,y2,color,width){
try{var sc=G().scene;if(!sc||!sc.add||!sc.add.line)return;
var l=sc.add.line(0,0,x1,y1,x2,y2,color,0.9);
try{l.lineWidth=width||2;}catch(e){}
if(sc.tweens&&sc.tweens.add)sc.tweens.add({targets:l,alpha:0,duration:130,onComplete:function(){try{l.destroy();}catch(e){}}});
else setTimeout(function(){try{l.destroy();}catch(e){}},130);}catch(e){}
}
function bolt(x1,y1,x2,y2,color){
try{var sc=G().scene;if(!sc||!sc.add||!sc.add.graphics)return;
var g=sc.add.graphics();g.lineStyle(2,color,0.95);
var seg=6,px=x1,py=y1;
for(var i=1;i<=seg;i++){var t=i/seg;var nx=x1+(x2-x1)*t+(i<seg?(Math.random()-0.5)*22:0);var ny=y1+(y2-y1)*t+(i<seg?(Math.random()-0.5)*22:0);g.lineBetween(px,py,nx,ny);px=nx;py=ny;}
if(sc.tweens&&sc.tweens.add)sc.tweens.add({targets:g,alpha:0,duration:180,onComplete:function(){try{g.destroy();}catch(e){}}});
else setTimeout(function(){try{g.destroy();}catch(e){}},180);}catch(e){}
}
function ringVis(wx,wy,r,color){
try{var sc=G().scene;if(!sc||!sc.add||!sc.add.circle)return;
var c=sc.add.circle(wx,wy,r,color,0.25);c.setStrokeStyle?c.setStrokeStyle(2,color,0.8):0;
if(sc.tweens&&sc.tweens.add)sc.tweens.add({targets:c,scale:1.6,alpha:0,duration:260,onComplete:function(){try{c.destroy();}catch(e){}}});
else setTimeout(function(){try{c.destroy();}catch(e){}},260);}catch(e){}
}
function angDiff(a,b){var d=Math.abs(a-b)%(Math.PI*2);if(d>Math.PI)d=Math.PI*2-d;return d;}

/* ---------- targeting ---------- */
function pickEnemies(range,cone,limit){
var out=[];var g=G();var list=g.enemies||[];
var px=g.px||0,py=g.py||0,aim=(typeof g.aimAngle==='number')?g.aimAngle:0;
for(var i=0;i<list.length;i++){
var e=list[i];if(!e||e.dead)continue;
var sp=e.sprite;if(sp&&!sp.active)continue;
var ex=(sp&&typeof sp.x==='number')?sp.x:(e.x||0);
var ey=(sp&&typeof sp.y==='number')?sp.y:(e.y||0);
var dx=ex-px,dy=ey-py;var d=Math.sqrt(dx*dx+dy*dy);
if(d>range+60)continue;
var a=Math.atan2(dy,dx);
if(cone<3.1&&angDiff(a,aim)>cone)continue;
out.push({e:e,x:ex,y:ey,d:d});
}
out.sort(function(a,b){return a.d-b.d;});
if(limit)out=out.slice(0,limit);
return out;
}
function hitEnemy(e,dmg,tx,ty,stun){
try{var g=G();var px=g.px||0,py=g.py||0;
var dx=tx-px,dy=ty-py;var d=Math.sqrt(dx*dx+dy*dy)||1;
var kx=dx/d*220,ky=dy/d*220;
if(g.scene&&g.scene.hurtEnemyRef)g.scene.hurtEnemyRef(e,dmg,kx,ky,stun||0);
if(stun){try{e.stun=Math.max(e.stun||0,stun);}catch(e2){}}
}catch(e){}
}
function hitChests(w,dmg){
try{var g=G();var list=g.chests||[];var px=g.px||0,py=g.py||0;
var aim=(typeof g.aimAngle==='number')?g.aimAngle:0;
for(var i=0;i<list.length;i++){
var c=list[i];if(!c||c.opened||c.hp<=0)continue;
var dx=c.x-px,dy=c.y-py;var d=Math.sqrt(dx*dx+dy*dy);
if(d>w.range+40)continue;
var a=Math.atan2(dy,dx);
if(angDiff(a,aim)>w.cone+0.2)continue;
if(g.scene&&g.scene.hurtChestRef)g.scene.hurtChestRef(c,dmg*0.8);
}}catch(e){}
}

/* ---------- firing ---------- */
var lastShot={},specialAt=0;
function curW(){var g=G();var s=(g.slotsCache)||null;var id=(window.__weapons&&window.__weapons._slots)?null:null;return byId(slots[current]);}
function fireCurrent(special){
try{
var g=G();
if(gs()!=='play'||g.paused||g.overheated)return false;
var w=byId(slots[current]);if(!w)return false;
var now=Date.now();
if(special){if(now<specialAt){hint('武器技能冷却中');return false;}}
else if(now<(lastShot[w.id]||0))return false;
var lvv=lv(w.id);
var eCost=w.energy,bCost=w.battery*(special?3:1),hCost=w.heat*(special?2:1);
if((g.energy||0)<eCost){hint('能量不足');return false;}
if(bCost>0.005&&(g.battery||0)<=bCost){hint('电量不足');return false;}
g.energy=clampN((g.energy||0)-eCost,0,100);
g.battery=clampN((g.battery||0)-bCost,0,5);
g.heat=clampN((g.heat||0)+hCost,0,100);
if((g.heat||0)>=100)g.overheated=true;
g.shots=(g.shots||0)+1;
lastShot[w.id]=now+(special?w.cd*1000:w.cd*1000);
if(special)specialAt=now+12000;
sfxN('shoot');
var aim=0;try{if(g.scene&&g.scene.aimCalc){var a=g.scene.aimCalc();if(typeof a==='number')aim=a;}}catch(e){}
if(typeof aim!=='number')aim=g.aimAngle||0;
g.aimAngle=aim;
var px=g.px||0,py=g.py||0;
var dmg=w.damage*((g.mods&&g.mods.atk)||1)*(1+0.25*(lvv-1));
if(special)dmg*=2.5;
if(w.id==='ember'){var b=g.battery||0;dmg*=b<0.5?2.2:b<1?1.6:b<2?1.3:1;}
if(w.id==='dark'&&!g.lightOn)dmg*=2;
window.__weaponFxActive=true;
try{doFire(w,dmg,aim,px,py,special,lvv);}catch(e){}
finally{window.__weaponFxActive=false;try{if(typeof window.updateHUD==='function')updateHUD();}catch(e){}}
return true;
}catch(e){return false;}
}
function doFire(w,dmg,aim,px,py,special,lvv){
try{
const g=G();if(!g)return;
const id=w.id;
const mult={pulse:1.8,laser:1.6,scatter:1.6,arc:1.8,freeze:1.8,plasma:1.7,gravity:2,orbit:1.6,ember:1.5,dark:1.5}[id]||1.5;
dmg*=mult;
const cs=Math.cos(aim),sn=Math.sin(aim);
const range=w.range||300;
const tx=px+cs*range,ty=py+sn*range;
trailFx(w,px,py,tx,ty,special);
switch(id){
case 'pulse':{
const list=pickEnemies(range,w.cone,1);
if(list.length){const it=list[0];hitEnemy(it.e,dmg,tx,ty,0);hitFx(w,it.x,it.y,special,lvv);beam(px,py,it.x,it.y,0x00ffee,2);}
else beam(px,py,tx,ty,0x00ffee,2);
hitChests(w,dmg);
break;}
case 'laser':{
const list=pickEnemies(range,Math.max(0.3,(w.cone||0.5)*0.4),99);
for(const it of list){hitEnemy(it.e,dmg,tx,ty,0);hitFx(w,it.x,it.y,special,lvv);}
beam(px,py,tx,ty,0x3388ff,3);
hitChests(w,dmg);
break;}
case 'scatter':{
const list=pickEnemies(range,w.cone,6);
for(const it of list){
const f=1-0.5*clampN(it.d/Math.max(range,1),0,1);
hitEnemy(it.e,dmg*f,tx,ty,0);
hitFx(w,it.x,it.y,special,lvv);
beam(px,py,it.x,it.y,0xff8833,1);
}
hitChests(w,dmg);
break;}
case 'arc':{
const list=pickEnemies(range,w.cone,1);
if(list.length){
const src=list[0];
bolt(px,py,src.x,src.y,0x88ddff);
hitEnemy(src.e,dmg,tx,ty,0);
hitFx(w,src.x,src.y,special,lvv);
const n=2+lvv;
const chain=pickEnemies(170,360,1+n).filter(it=>it.e&&it.e!==src.e).slice(0,n);
let cd=dmg;
for(const it of chain){cd*=0.8;bolt(src.x,src.y,it.x,it.y,0x88ddff);hitEnemy(it.e,cd,tx,ty,0);hitFx(w,it.x,it.y,special,lvv);}
}else bolt(px,py,tx,ty,0x88ddff);
break;}
case 'freeze':{
const list=pickEnemies(range,w.cone,3);
for(const it of list){hitEnemy(it.e,dmg,tx,ty,1.2);hitFx(w,it.x,it.y,special,lvv);beam(px,py,it.x,it.y,0x88ccff,2);}
hitChests(w,dmg);
break;}
case 'plasma':{
let ax=tx,ay=ty;
const list=pickEnemies(range,w.cone,1);
if(list.length){ax=list[0].x;ay=list[0].y;}
for(const e of g.enemies){
if(!e||e.dead||!e.sprite||!e.sprite.active)continue;
const dx=e.sprite.x-ax,dy=e.sprite.y-ay;
if(dx*dx+dy*dy<115*115){hitEnemy(e,dmg,ax,ay,0);hitFx(w,e.sprite.x,e.sprite.y,special,lvv);}
}
ringVis(ax,ay,115,0xffaa33);
try{if(g.scene&&g.scene.cameras&&g.scene.cameras.main)g.scene.cameras.main.shake(90,0.004);}catch(e){}
hitChests(w,dmg);
break;}
case 'gravity':{
let ax=tx,ay=ty;
const list=pickEnemies(range,w.cone,1);
if(list.length){ax=list[0].x;ay=list[0].y;}
for(const e of g.enemies){
if(!e||e.dead||!e.sprite||!e.sprite.active)continue;
const dx=ax-e.sprite.x,dy=ay-e.sprite.y;
const d=Math.sqrt(dx*dx+dy*dy);
if(d<230){
const inv=1/Math.max(d,1);
try{if(e.sprite.body&&e.sprite.body.velocity){e.sprite.body.velocity.x=dx*inv*420;e.sprite.body.velocity.y=dy*inv*420;}}catch(er){}
e.sprite.x+=dx*inv*18;e.sprite.y+=dy*inv*18;
hitEnemy(e,dmg,ax,ay,0);
hitFx(w,e.sprite.x,e.sprite.y,special,lvv);
}
}
ringVis(ax,ay,230,0xaa66ff);
break;}
case 'orbit':{
for(const e of g.enemies){
if(!e||e.dead||!e.sprite||!e.sprite.active)continue;
const dx=e.sprite.x-px,dy=e.sprite.y-py;
if(dx*dx+dy*dy<140*140){hitEnemy(e,dmg,tx,ty,0);hitFx(w,e.sprite.x,e.sprite.y,special,lvv);}
}
ringVis(px,py,140,0x44ff88);
break;}
case 'ember':{
const list=pickEnemies(range,w.cone,1);
if(list.length){const it=list[0];hitEnemy(it.e,dmg*1.2,tx,ty,0);hitFx(w,it.x,it.y,special,lvv);beam(px,py,it.x,it.y,0xff5522,2);}
else beam(px,py,tx,ty,0xff5522,2);
hitChests(w,dmg);
break;}
case 'dark':{
const dbl=g.lightOn?1:2;
const list=pickEnemies(range,w.cone,1);
if(list.length){const it=list[0];hitEnemy(it.e,dmg*dbl,tx,ty,0);hitFx(w,it.x,it.y,special,lvv);beam(px,py,it.x,it.y,0xff2255,2);}
else beam(px,py,tx,ty,0xff2255,2);
if(!g.lightOn){
wBurst(px,py,{weapon:true,n:36,tier:3,hue:320,speed:340,size:7,types:['spark','glow','flash']});
const now=Date.now();
if(!window._darkHintAt||now-window._darkHintAt>4000){window._darkHintAt=now;hint('暗行者：关灯双倍伤害');}
}
hitChests(w,dmg);
break;}
default:beam(px,py,tx,ty,0xffffff,2);hitChests(w,dmg);
}
}catch(err){}
}

try{
const st=document.createElement('style');
st.textContent='#wpnOrbit0,#wpnOrbit1,#wpnOrbit2,#wpnOrbit3{position:fixed;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;pointer-events:none;z-index:8500;display:none;background:radial-gradient(circle,#ccffdd,#22ff88);box-shadow:0 0 12px #22ff88,0 0 4px #fff;}';
document.head.appendChild(st);
const orbitPool=[];
for(let i=0;i<4;i++){const d=document.createElement('div');d.id='wpnOrbit'+i;document.body.appendChild(d);orbitPool.push(d);}
setInterval(function(){try{
const g=G();
const has=Array.isArray(slots)&&slots.indexOf('orbit')>=0;
const playing=g&&gs()==='play'&&!g.paused;
if(!has||!playing){for(const d of orbitPool)d.style.display='none';return;}
const L=lv('orbit');
const n=Math.min(4,2+L);
const R=90;
const base=(g.aimAngle||0)+Date.now()/400;
const ow=byId('orbit');
const atk=(g.mods&&g.mods.atk)||1;
const now=Date.now();
for(let i=0;i<n;i++){
const a=base+i*(Math.PI*2/n);
const wx=g.px+Math.cos(a)*R,wy=g.py+Math.sin(a)*R;
const s=worldToScreen(wx,wy);
const el=orbitPool[i];
el.style.display='block';
el.style.left=s.x+'px';el.style.top=s.y+'px';
for(const e of g.enemies){
if(!e||e.dead||!e.sprite||!e.sprite.active)continue;
const dx=e.sprite.x-wx,dy=e.sprite.y-wy;
if(dx*dx+dy*dy<48*48){
if(e._wpnOrbitAt&&now-e._wpnOrbitAt<600)continue;
e._wpnOrbitAt=now;
hitEnemy(e,10*atk*(1+L*0.3),wx,wy,0);
hitFx(ow,e.sprite.x,e.sprite.y,false,L);
}
}
}
for(let i=n;i<4;i++)orbitPool[i].style.display='none';
}catch(err){}},50);
}catch(err){}

function switchWeapon(dir){
try{
const other=1-current;
const oid=slots[other];
if(!oid){hint('副武器槽为空，开宝箱获取');return false;}
current=other;
const w=byId(oid);
save();
hint('切换：'+(w?w.name:oid)+' Lv.'+lv(oid));
const g=G();
if(g&&w){try{wBurst(g.px,g.py,{weapon:true,n:20,tier:w.quality,hue:pHue(w),speed:220,size:5,types:['spark','glow']});}catch(e){}}
syncHud();
return true;
}catch(err){return false;}
}

try{
const hs=document.createElement('style');
hs.textContent='#wpnHud{position:fixed;left:12px;top:92px;z-index:9000;display:flex;gap:8px;align-items:center;background:rgba(8,12,24,.72);border:1px solid rgba(0,255,200,.25);border-radius:10px;padding:8px;font-family:monospace;color:#cfe;backdrop-filter:blur(4px);}#wpnHud .wpnSlot{width:58px;height:58px;border:2px solid #345;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;font-size:11px;text-align:center;line-height:1.2;overflow:hidden;}#wpnHud .wpnSlot .ic{font-size:18px;}#wpnFireTag{font-size:12px;max-width:90px;}#wpnSkillCd{font-size:11px;color:#8cf;}#wpnCodexBtn{background:rgba(0,255,200,.12);border:1px solid rgba(0,255,200,.4);color:#9fe;border-radius:6px;padding:4px 8px;cursor:pointer;}';
document.head.appendChild(hs);
const hud=document.createElement('div');
hud.id='wpnHud';
hud.innerHTML='<div class="wpnSlot" id="wpnSlot0"></div><div class="wpnSlot" id="wpnSlot1"></div><span id="wpnFireTag"></span><span id="wpnSkillCd"></span><button id="wpnCodexBtn">图鉴</button>';
document.body.appendChild(hud);
hud.querySelector('#wpnSlot0').addEventListener('click',function(){switchWeapon(0-current);});
hud.querySelector('#wpnSlot1').addEventListener('click',function(){switchWeapon(1-current);});
hud.querySelector('#wpnCodexBtn').addEventListener('click',function(){if(window.__wpnOpenCodex)window.__wpnOpenCodex();});
}catch(err){}

function syncHud(){
try{
const hud=document.getElementById('wpnHud');
if(!hud)return;
if(gs()!=='play'){hud.style.display='none';return;}
hud.style.display='flex';
for(let i=0;i<2;i++){
const el=hud.querySelector('#wpnSlot'+i);
if(!el)continue;
const id=slots[i];
if(!id){el.innerHTML='<span style="opacity:.5">空槽</span>';el.style.borderColor='#345';el.style.boxShadow='none';continue;}
const w=byId(id);
const q=w?w.quality:0;
el.innerHTML='<span class="ic">'+(w?w.icon:'?')+'</span><span>'+(w?w.name:id)+' Lv.'+lv(id)+'</span>';
if(i===current){el.style.borderColor=QCOL[q]||'#fff';el.style.boxShadow='0 0 10px '+(QCOL[q]||'#fff');}
else{el.style.borderColor='#345';el.style.boxShadow='none';}
}
const cw=byId(slots[current]);
const tag=hud.querySelector('#wpnFireTag');
if(tag)tag.textContent=cw?(cw.icon+' '+cw.name):'';
const cdEl=hud.querySelector('#wpnSkillCd');
if(cdEl){
let rem=0;
if(typeof specialAt==='number'&&specialAt>Date.now())rem=(specialAt-Date.now())/1000;
cdEl.textContent='X技能 '+(rem>0?rem.toFixed(1)+'s':'就绪');
}
}catch(err){}}
setInterval(syncHud,120);

try{
const ops=document.getElementById('ops');
if(ops&&!ops.dataset.wpnOps){
ops.dataset.wpnOps='1';
const row=document.createElement('div');
row.textContent='Q/滚轮切换武器 · X武器技能 · Tab武器图鉴';
ops.appendChild(row);
}
}catch(err){}

window.addEventListener('keydown',function(e){
try{
const t=e.target;
if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
if(window.__wpnPanelOpen){
if(e.key==='Tab'){e.preventDefault();e.stopPropagation();if(window.__wpnCloseCodex)window.__wpnCloseCodex();}
return;
}
const playing=gs()==='play';
if(e.key==='q'||e.key==='Q'){
if(playing){e.preventDefault();e.stopImmediatePropagation();switchWeapon(1);}
return;
}
if(e.key==='x'||e.key==='X'){
if(playing){e.preventDefault();e.stopImmediatePropagation();fireCurrent(true);}
return;
}
if(e.key==='Tab'){
e.preventDefault();e.stopPropagation();
if(window.__wpnOpenCodex)window.__wpnOpenCodex();
}
}catch(err){}
},true);

window.addEventListener('wheel',function(e){
try{
if(gs()!=='play')return;
const t=e.target;
if(!t||!t.closest||!t.closest('#game'))return;
e.stopPropagation();e.preventDefault();
switchWeapon(e.deltaY>0?1:-1);
}catch(err){}
},true);

var _origFireLaser=window.fireLaser;
window.fireLaser=function(){return fireCurrent(false);};var __wpnHue=function(q){try{if(typeof QHUE==='function'){var v=QHUE(q);if(v!=null)return v;}if(QHUE&&QHUE[q]!=null)return QHUE[q];}catch(e){}var d=[200,170,285,45];return d[q]!=null?d[q]:200;};
var __wpnCol=function(q){try{if(QCOL&&QCOL[q]!=null)return QCOL[q];}catch(e){}var d=['#9FB4C0','#62F5D2','#B07CFF','#FFC24A'];return d[q]!=null?d[q]:'#9FB4C0';};
var __wpnQName=function(q){try{if(QNAME&&QNAME[q]!=null)return QNAME[q];}catch(e){}var d=['普通','稀有','史诗','传说'];return d[q]!=null?d[q]:'';};
var __wpnEsc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return c==='&'?'&amp;':c==='<'?'&lt;':c==='>'?'&gt;':'&quot;';});};
var __wpnPow=function(b){b=Number(b)||0;if(b<=0.006)return '极低耗电';if(b<=0.02)return '中等耗电';return '高耗电';};
var __wpnHueOf=function(w){try{if(w&&w.particle&&w.particle.hue!=null)return w.particle.hue;}catch(e){}return __wpnHue(w&&w.quality!=null?w.quality:0);};
var __wpnLv=function(id){try{return lv(id);}catch(e){return 0;}};
var __wpnPrevState=null,__wpnCodexPaused=false,__wpnMenuTries=0;
var __wpnRollQ=function(){var r=Math.random()*100;if(r<50)return 0;if(r<80)return 1;if(r<95)return 2;return 3;};
var rollChoices=function(){
  var out=[],used={},i,k,q,pool,cand,pick;
  for(i=0;i<3;i++){
    q=__wpnRollQ();
    try{ if(i===0&&pity>=5){ q=(Math.random()<0.72?2:3); } }catch(e){}
    pool=[];
    for(k=0;k<WEAPONS.length;k++){ if(WEAPONS[k].quality===q&&__wpnLv(WEAPONS[k].id)<5) pool.push(WEAPONS[k]); }
    if(!pool.length){ for(k=0;k<WEAPONS.length;k++){ if(__wpnLv(WEAPONS[k].id)<5) pool.push(WEAPONS[k]); } }
    if(!pool.length){ pool=WEAPONS.slice(); }
    cand=[];
    for(k=0;k<pool.length;k++){ if(!used[pool[k].id]) cand.push(pool[k]); }
    if(!cand.length) cand=pool.slice();
    pick=cand[Math.floor(Math.random()*cand.length)];
    if(!pick) continue;
    used[pick.id]=1;
    out.push(pick);
  }
  try{
    var has=false;
    for(i=0;i<out.length;i++){ if(out[i]&&out[i].quality>=2) has=true; }
    pity=has?0:(pity+1);
    if(pity<0) pity=0;
  }catch(e){}
  try{ chestsOpened++; }catch(e){}
  try{ save(); }catch(e){}
  return out;
};
var __wpnStyle=function(){
  try{
    if(document.getElementById('wpnStyle2')) return;
    var s=document.createElement('style');
    s.id='wpnStyle2';
    s.textContent='#wpnChest,#wpnCodex{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9600;display:none;align-items:center;justify-content:center;background:rgba(3,7,12,.82);color:#E8F4F8;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);}'
      +'.wpnBox{background:rgba(5,11,18,.88);border:1px solid rgba(98,245,210,.45);box-shadow:0 0 42px rgba(98,245,210,.22),inset 0 0 30px rgba(0,0,0,.5);border-radius:14px;padding:18px 16px;max-width:min(94vw,900px);max-height:90vh;overflow:auto;text-align:center;}'
      +'.wpnTitle{font-size:20px;letter-spacing:3px;color:#62F5D2;text-shadow:0 0 14px rgba(98,245,210,.6);margin-bottom:4px;}'
      +'.wpnSub{font-size:12px;opacity:.7;margin-bottom:14px;letter-spacing:2px;}'
      +'.wpnCards{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:stretch;}'
      +'.wpnCard{flex:1 1 200px;min-width:172px;max-width:262px;background:#0C1B27;border:1px solid #2A4256;border-radius:12px;padding:12px 10px 10px;opacity:0;transform:translateY(20px) scale(.94);transition:opacity .42s ease,transform .42s cubic-bezier(.2,.9,.3,1.25),box-shadow .25s ease;cursor:pointer;display:flex;flex-direction:column;gap:6px;}'
      +'.wpnCard.on{opacity:1;transform:none;}'
      +'.wpnCard:hover{box-shadow:0 0 22px rgba(98,245,210,.25);}'
      +'.wpnCardIcon{font-size:34px;line-height:1.1;}'
      +'.wpnCardName{font-size:15px;letter-spacing:2px;}'
      +'.wpnCardQ{font-size:11px;letter-spacing:2px;}'
      +'.wpnCardStats{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;font-size:11px;opacity:.85;}'
      +'.wpnCardStats b{color:#62F5D2;font-weight:600;}'
      +'.wpnCardDesc{font-size:11px;line-height:1.5;opacity:.72;min-height:32px;}'
      +'.wpnCardLv{font-size:11px;color:#62F5D2;letter-spacing:1px;}'
      +'.wpnCardBtn,#wpnDismantle,.wpnClose{margin-top:4px;background:linear-gradient(180deg,rgba(98,245,210,.18),rgba(98,245,210,.05));color:#E8F4F8;border:1px solid rgba(98,245,210,.55);border-radius:8px;padding:8px 10px;font-size:12px;letter-spacing:2px;cursor:pointer;font-family:inherit;}'
      +'.wpnCardBtn:hover,#wpnDismantle:hover,.wpnClose:hover{background:rgba(98,245,210,.28);}'
      +'.wpnFoot{margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;}'
      +'#wpnDismantle{border-color:rgba(255,194,74,.55);background:linear-gradient(180deg,rgba(255,194,74,.14),rgba(255,194,74,.03));}'
      +'.wpnCodexGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:10px;margin-top:8px;}'
      +'.wpnCodexItem{background:#0C1B27;border:1px solid #2A4256;border-radius:10px;padding:10px 8px;font-size:11px;text-align:left;}'
      +'.wpnCodexItem.lock{opacity:.5;filter:grayscale(1);}'
      +'.wpnCodexIcon{font-size:24px;}'
      +'.wpnCodexName{font-size:13px;letter-spacing:1px;margin-top:2px;}'
      +'.wpnCodexQ{font-size:10px;letter-spacing:2px;margin-bottom:4px;}'
      +'.wpnCodexDesc{opacity:.7;line-height:1.45;min-height:30px;}'
      +'@media(max-width:520px){.wpnCard{flex:1 1 100%;max-width:100%;}.wpnBox{padding:14px 10px;}}';
    (document.head||document.documentElement).appendChild(s);
  }catch(e){}
};
var closeWeaponChest=function(){
  try{
    var el=document.getElementById('wpnChest');
    if(el){ el.style.display='none'; el.innerHTML=''; }
    var g=G();
    if(g){
      if(__wpnPrevState==='play'||__wpnPrevState==null) g.state='play';
      g.paused=false;
    }
  }catch(e){}
  try{ window.__wpnPanelOpen=false; }catch(e){}
};
var __wpnHoverBurst=function(ev,w){
  try{
    var x=(ev&&ev.clientX!=null)?ev.clientX:window.innerWidth/2;
    var y=(ev&&ev.clientY!=null)?ev.clientY:window.innerHeight/2;
    var o={weapon:true,n:10,hue:__wpnHueOf(w),speed:1.7,size:2.4,types:['dot','spark']};
    if(window.__fxBurst) window.__fxBurst(x,y,o);
    else if(wBurst&&w&&w.particle) wBurst(x,y,{hue:w.particle.hue,color:w.particle.color,n:8,size:2.4,types:['dot']});
  }catch(e){}
};
var chooseWeapon=function(w){
  try{
    if(!w||!w.id) return;
    var i,known=false,slot=-1,own=-1;
    for(i=0;i<slots.length;i++){ if(slots[i]===w.id){ own=i; break; } }
    if(own>=0){
      var cur=__wpnLv(w.id);
      try{ levels[w.id]=Math.min(5,cur+1); }catch(e){}
      try{ hint('升级 '+w.name+' → Lv.'+Math.min(5,cur+1)); }catch(e){}
      try{ sfxN('upgrade'); }catch(e){}
    }else{
      for(i=0;i<slots.length;i++){ if(!slots[i]){ slot=i; break; } }
      if(slot>=0){
        try{ slots[slot]=w.id; current=slot; }catch(e){}
        try{ hint('装备 '+w.name); }catch(e){}
      }else{
        try{ slots[current]=w.id; }catch(e){}
        try{ hint('替换为 '+w.name); }catch(e){}
      }
      try{ sfxN('equip'); }catch(e){}
    }
    for(i=0;i<codex.length;i++){ if(codex[i]===w.id) known=true; }
    if(!known){ try{ codex.push(w.id); }catch(e){} }
    try{ save(); }catch(e){}
    try{ syncHud(); }catch(e){}
    try{
      var g=G();
      if(g&&wBurst&&w.particle) wBurst(g.px,g.py,{hue:w.particle.hue,color:w.particle.color,types:w.particle.types||['dot'],trailTypes:w.particle.trailTypes||[],size:w.particle.size||3,speed:w.particle.speed||2,n:26});
    }catch(e){}
  }catch(e){}
  try{ closeWeaponChest(); }catch(e){}
};
var dismantle=function(){
  try{
    var g=G();
    if(g) g.battery=clampN(Number(g.battery)||0,0,5)+0;
    var b=(Number(g&&g.battery)||0)+0.3;
    if(g) g.battery=Math.min(5,b);
    try{ hint('补给已分解 · 电量 +0.3%'); }catch(e){}
    try{ sfxN('ui'); }catch(e){}
    try{ save(); }catch(e){}
    try{ syncHud(); }catch(e){}
  }catch(e){}
  try{ closeWeaponChest(); }catch(e){}
};
var openWeaponChest=function(chestRef){
  try{
    if(window.__wpnPanelOpen) return;
    var choices=[];
    try{ choices=rollChoices()||[]; }catch(e){ choices=[]; }
    if(!choices.length) return;
    window.__wpnPanelOpen=true;
    var g=G();
    __wpnPrevState=gs();
    if(g){ g.state='weapon'; g.paused=true; }
    __wpnStyle();
    var el=document.getElementById('wpnChest');
    if(!el){ el=document.createElement('div'); el.id='wpnChest'; el.className='wpnChest'; document.body.appendChild(el); }
    var maxQ=0,i;
    for(i=0;i<choices.length;i++){ if(choices[i]&&choices[i].quality>maxQ) maxQ=choices[i].quality; }
    var sc=[window.innerWidth/2,window.innerHeight/2];
    try{ var s=screenCenter(); if(s&&s.length>=2) sc=s; }catch(e){}
    try{ if(window.__fxBurst) window.__fxBurst(sc[0],sc[1],{weapon:true,n:40,tier:1,hue:__wpnHue(maxQ),speed:2.8,size:3.4,types:['star','dot','spark']}); }catch(e){}
    try{ sfxN('chest'); }catch(e){}
    var html='<div class="wpnBox"><div class="wpnTitle">◇ 发现武器补给 ◇</div><div class="wpnSub">选择一件武器</div><div class="wpnCards">';
    for(i=0;i<choices.length;i++){
      var w=choices[i]; if(!w) continue;
      var col=__wpnCol(w.quality),own=-1;
      for(var j=0;j<slots.length;j++){ if(slots[j]===w.id){ own=j; break; } }
      var free=false;
      for(j=0;j<slots.length;j++){ if(!slots[j]){ free=true; break; } }
      var L=__wpnLv(w.id),btn;
      if(own>=0) btn=(L>=5?'已满级 Lv.5':'升级 Lv.'+L+'→'+(L+1));
      else if(free) btn='装备';
      else btn='替换当前';
      html+='<div class="wpnCard" data-wpn-card="'+i+'" style="border-color:'+col+';box-shadow:0 0 18px '+col+'33">'
        +'<div class="wpnCardIcon" style="color:'+col+';text-shadow:0 0 18px '+col+'">'+__wpnEsc(w.icon)+'</div>'
        +'<div class="wpnCardName" style="color:'+col+'">'+__wpnEsc(w.name)+'</div>'
        +'<div class="wpnCardQ" style="color:'+col+'">'+__wpnQName(w.quality)+(own>=0?' · Lv.'+L:'')+'</div>'
        +'<div class="wpnCardStats"><span>伤害 <b>'+__wpnEsc(Math.round(w.damage||0))+'</b></span><span>耗电 <b>'+__wpnPow(w.battery)+'</b></span></div>'
        +'<div class="wpnCardDesc">'+__wpnEsc(w.desc)+'</div>'
        +'<button class="wpnCardBtn" data-wpn-pick="'+i+'">'+__wpnEsc(btn)+'</button>'
        +'</div>';
    }
    html+='</div><div class="wpnFoot"><button id="wpnDismantle">全部分解 · 恢复0.3%电量</button></div></div>';
    el.innerHTML=html;
    el.style.display='flex';
    var cards=el.querySelectorAll('.wpnCard');
    for(i=0;i<cards.length;i++){
      (function(c,idx){
        var w=choices[idx]; if(!w) return;
        c.addEventListener('mouseenter',function(ev){ __wpnHoverBurst(ev,w); });
        c.addEventListener('click',function(ev){
          var t=ev&&ev.target;
          if(t&&t.tagName==='BUTTON'&&t.getAttribute('data-wpn-pick')!=null&&t.getAttribute('data-wpn-pick')!==String(idx)) return;
          chooseWeapon(w);
        });
        window.setTimeout(function(){ try{ c.classList.add('on'); }catch(e){ c.style.opacity='1'; c.style.transform='none'; } },110+idx*110);
      })(cards[i],i);
    }
    var db=el.querySelector('#wpnDismantle');
    if(db) db.addEventListener('click',function(){ dismantle(); });
  }catch(e){}
};
var renderCodex=function(){
  try{
    __wpnStyle();
    var el=document.getElementById('wpnCodex');
    if(!el){ el=document.createElement('div'); el.id='wpnCodex'; el.className='wpnCodex'; document.body.appendChild(el); }
    var html='<div class="wpnBox"><div class="wpnTitle">武器图鉴</div><div class="wpnSub">已解锁 '+codex.length+' / '+WEAPONS.length+' · 开箱累计 '+chestsOpened+'</div><div class="wpnCodexGrid">';
    for(var i=0;i<WEAPONS.length;i++){
      var w=WEAPONS[i],un=false;
      for(var j=0;j<codex.length;j++){ if(codex[j]===w.id) un=true; }
      var col=__wpnCol(w.quality);
      if(un){
        html+='<div class="wpnCodexItem" data-wpn-codex="'+__wpnEsc(w.id)+'" style="border-color:'+col+'">'
          +'<div class="wpnCodexIcon" style="color:'+col+'">'+__wpnEsc(w.icon)+'</div>'
          +'<div class="wpnCodexName" style="color:'+col+'">'+__wpnEsc(w.name)+'</div>'
          +'<div class="wpnCodexQ" style="color:'+col+'">'+__wpnQName(w.quality)+'</div>'
          +'<div class="wpnCodexDesc">'+__wpnEsc(w.desc)+'</div>'
          +'<div class="wpnCodexQ" style="color:#62F5D2">最高 Lv.'+__wpnLv(w.id)+'</div></div>';
      }else{
        html+='<div class="wpnCodexItem lock" data-wpn-codex="'+__wpnEsc(w.id)+'">'
          +'<div class="wpnCodexIcon">❔ ???</div>'
          +'<div class="wpnCodexName">'+__wpnEsc(w.name)+'</div>'
          +'<div class="wpnCodexQ" style="color:'+col+'">'+__wpnQName(w.quality)+'</div>'
          +'<div class="wpnCodexDesc">开宝箱获取</div></div>';
      }
    }
    html+='</div><div class="wpnFoot"><button class="wpnClose" id="wpnCodexClose">关闭</button></div></div>';
    el.innerHTML=html;
    var cb=el.querySelector('#wpnCodexClose');
    if(cb) cb.addEventListener('click',function(){ closeCodex(); });
    el.onclick=function(ev){ if(ev&&ev.target===el) closeCodex(); };
  }catch(e){}
};
var openCodex=function(){
  try{
    if(window.__wpnPanelOpen) return;
    var g=G();
    __wpnCodexPaused=false;
    if(g&&gs()==='play'){ g.paused=true; __wpnCodexPaused=true; }
    renderCodex();
    var el=document.getElementById('wpnCodex');
    if(el) el.style.display='flex';
    window.__wpnPanelOpen=true;
    try{ sfxN('ui'); }catch(e){}
  }catch(e){}
};
var closeCodex=function(){
  try{
    var el=document.getElementById('wpnCodex');
    if(el){ el.style.display='none'; }
    var g=G();
    if(g&&__wpnCodexPaused){ g.paused=false; }
    __wpnCodexPaused=false;
    window.__wpnPanelOpen=false;
  }catch(e){}
};
try{ window.__wpnOpenCodex=openCodex; window.__wpnCloseCodex=closeCodex; }catch(e){}
var __wpnAddMenuBtn=function(){
  try{
    var box=document.querySelector('#menu .menuBtns');
    if(!box){
      __wpnMenuTries++;
      if(__wpnMenuTries<80){ window.setTimeout(__wpnAddMenuBtn,250); }
      return;
    }
    if(document.getElementById('wpnMenuCodexBtn')) return;
    var b=document.createElement('button');
    b.id='wpnMenuCodexBtn';
    b.className='menuBtn';
    b.textContent='武器图鉴';
    b.addEventListener('click',function(ev){ if(ev) ev.preventDefault(); openCodex(); });
    box.appendChild(b);
  }catch(e){}
};
__wpnAddMenuBtn();
try{
  window.setInterval(function(){ try{ if(!document.getElementById('wpnMenuCodexBtn')) __wpnAddMenuBtn(); }catch(e){} },2000);
}catch(e){}
try{
  document.addEventListener('keydown',function(ev){
    try{
      if(!ev||ev.key!=='Escape') return;
      if(document.getElementById('wpnChest')&&window.__wpnPanelOpen&&document.getElementById('wpnChest').style.display==='flex'){ dismantle(); }
      else if(document.getElementById('wpnCodex')&&document.getElementById('wpnCodex').style.display==='flex'){ closeCodex(); }
    }catch(e){}
  });
}catch(e){}
try{
  var __wpnInstallChest=function(){
    var Target=null;
    if(typeof window.GameScene==='function')Target=window.GameScene;
    else if(window.G&&window.G.scene&&window.G.scene.constructor)Target=window.G.scene.constructor;
    if(!Target||!Target.prototype)return false;
    if(Target.prototype.__wpnWrapped)return true;
    if(typeof Target.prototype.openChest!=='function')return false;
    var orig=Target.prototype.openChest;
    var nw=function(){
      var r;try{r=orig.apply(this,arguments);}catch(e2){r=undefined;}
      try{var g=G();var ref=(arguments&&arguments.length>0)?arguments[0]:this;
        if(g&&!g.tutorial&&gs()==='play'){window.setTimeout(function(){try{openWeaponChest(ref);}catch(e3){}},350);}
      }catch(e){}
      return r;
    };
    nw.__wpnWrapped=true;Target.prototype.openChest=nw;Target.prototype.__wpnWrapped=true;
    return true;
  };
  if(!__wpnInstallChest()){var __wpnChestTimer=setInterval(function(){try{if(__wpnInstallChest())clearInterval(__wpnChestTimer);}catch(e){}},300);}
}catch(e){}
try{
  if(typeof window.startLevel==='function'&&!window.startLevel.__wpnWrapped){
    (function(){
      var orig=window.startLevel;
      var nw=function(n,t){
        var prevLevel=0,prevState=null;
        try{ var g=G(); if(g&&g.level!=null) prevLevel=g.level; prevState=gs(); }catch(e){}
        var r=orig.apply(this,arguments);
        try{
          if(!t){
            if(!(n>prevLevel)){
              if(prevState==='menu'||prevState==='dead'||prevState==='win'||prevState==='result'){ resetRun(); }
            }
          }
          syncHud();
        }catch(e){}
        return r;
      };
      nw.__wpnWrapped=true;
      window.startLevel=nw;
    })();
  }
}catch(e){}
try{
  if(typeof window.doDeath==='function'&&!window.doDeath.__wpnWrapped){
    (function(){
      var orig=window.doDeath;
      var nw=function(){
        var r=orig.apply(this,arguments);
        try{ resetRun(); }catch(e){}
        try{ syncHud(); }catch(e){}
        return r;
      };
      nw.__wpnWrapped=true;
      window.doDeath=nw;
    })();
  }
}catch(e){}
try{
  window.__weapons={
    list:WEAPONS,
    state:function(){ try{ return {slots:slots.slice(),current:current,levels:Object.assign({},levels),codex:codex.slice(),pity:pity,chestsOpened:chestsOpened}; }catch(e){ return null; } },
    fire:function(){ try{ return fireCurrent(false); }catch(e){} },
    special:function(){ try{ return fireCurrent(true); }catch(e){} },
    switch:switchWeapon,
    openCodex:openCodex,
    closeCodex:closeCodex,
    openChest:openWeaponChest,
    roll:rollChoices
  };
}catch(e){}
try{ syncHud(); }catch(e){}
try{ save(); }catch(e){}
}catch(e){console.warn("wpn",e)}})();
