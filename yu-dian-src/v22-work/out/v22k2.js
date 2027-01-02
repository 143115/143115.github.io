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
window.fireLaser=function(){return fireCurrent(false);};