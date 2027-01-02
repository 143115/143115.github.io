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
