/* ===== seg2a.js ===== */
/* sloppy: block function hoisting for makeTextures */
const TAU=Math.PI*2,GRID4=4,ROOM_W=520,ROOM_H=420,GAP=150,OX=110,OY=110,BATT_MAX=5,MAP_W=GRID4*ROOM_W+(GRID4-1)*GAP+OX*2,MAP_H=GRID4*ROOM_H+(GRID4-1)*GAP+OY*2;
const SKINS=[['小白','#eef4ff','#7fb4ff','#bfe0ff','🤖'],['圣诞','#e94b4b','#2fbf6b','#ffe08a','🎄'],['探险家','#c9a15a','#6b4f2a','#ffd98a','🧭'],['夜行者','#2b3350','#8a6bff','#b9a6ff','🌙'],['金机甲','#f4c542','#b8860b','#fff2b0','⚙️'],['猫耳','#ffd1e6','#ff7fb0','#ffe6f2','🐱'],['宇航员','#e8eef7','#ff8a3d','#9fd8ff','🚀'],['忍者','#2a2f3a','#e23b4e','#ff6b7d','🥷'],['海盗','#7a4a2b','#d9b382','#ffd98a','🏴‍☠️'],['巫师','#4a3b7a','#c9a6ff','#ffe08a','🧙'],['熊猫','#f4f6fa','#2b2f38','#bfe0ff','🐼'],['彩虹','#f0f4ff','#ff5aa0','#ffffff','🌈']].map(a=>({name:a[0],body:a[1],accent:a[2],light:a[3],icon:a[4]}));
const ETYPES=[['追影',26,60,6,.01,0,'#8b3a4a'],['巡影',26,48,5,.01,.2,'#6a4a7a'],['畏光',22,72,8,.015,1,'#4a6a7a'],['吐暗',24,40,5,.01,.35,'#5a7a4a'],['冲刺',26,52,9,.015,.15,'#a05a2a'],['爆裂',30,42,12,.03,0,'#a03a6a'],['灯蛾',14,82,3,.005,-1,'#d8cf9a'],['伪桩',28,62,6,.12,.3,'#5fd0a0'],['偷电',16,92,3,.1,.6,'#c8a44a']].map(a=>({name:a[0],hp:a[1],spd:a[2],dmg:a[3],drain:a[4],fear:a[5],color:a[6]}));
const ITEM_DEFS={battery:{name:'电池',color:'#ffd36b',txt:'恢复电量',ch:'🔋'},repair:{name:'修理',color:'#8be28b',txt:'恢复生命',ch:'🛠️'},core:{name:'能量核心',color:'#7fd0ff',txt:'恢复能量',ch:'⚡'},shield:{name:'护盾',color:'#b9a6ff',txt:'获得护盾',ch:'🛡️'},shoes:{name:'疾行鞋',color:'#ffb36b',txt:'加速8秒',ch:'👟'},lamp:{name:'手电改装',color:'#ffe08a',txt:'省电一级',ch:'🔦'},frag:{name:'外观碎片',color:'#ff7fb0',txt:'收集3个解锁外观',ch:'🧩'},talent:{name:'天赋',color:'#c9a6ff',txt:'选择一个天赋',ch:'✨'}};
const TALENT_DEFS=[['save','🔋','省电','移动耗电-15%/级'],['flash','🔦','强光','手电范围+15%/级'],['sprint','💨','疾跑','速度+8%/级'],['tough','🛡️','坚韧','生命上限+20'],['cycle','♻️','循环','能量回复+40%'],['hunter','📦','猎手','开箱额外奖励'],['nv','🌙','夜视','关灯时获得微光'],['shadow','⚔️','克星','攻击+15%']].map(a=>({id:a[0],icon:a[1],name:a[2],desc:a[3],max:3}));
const TUT_STEPS=[['🕹️','移动就是在花电','移动和静止都会耗电，先规划路线。','move'],['🔦','手电与调焦','手电照亮前方，调焦会改变范围、耗电与热量。','light'],['🔌','充电必须先关灯','靠近充电桩并关闭手电，才能补充电量、生命和能量。','charge'],['⚔️','三种攻击','激光远程、脉冲控场、光刃近战，都会消耗能量。','attack'],['👤','影子与假货','影子会追击，伪桩会伪装；识别并击杀它们。','kill'],['🚪','保存点·断电潮·出口','保存点恢复状态；断电潮会压制手电；关灯靠近出口输电。','exit']].map(a=>({icon:a[0],title:a[1],body:a[2],task:a[3]}));
const G={state:'menu',level:1,battery:5,hp:100,hpMax:100,energy:100,heat:0,overheated:false,lightOn:true,focus:1,kills:0,deaths:0,time:0,skin:0,unlocked:[0,1,2,6,7],frag:0,talents:{},mods:null,chests:[],enemies:[],items:[],saves:[],data:null,scene:null,game:null,phaserOk:false,tutorial:false,tutStep:0,tutCallback:null,aimAngle:0,joy:{x:0,y:0,active:false},mouseSeen:false,cdL:0,cdP:0,cdB:0,inv:{shoes:0,lamp:0},shield:0,respawn:0,chargeT:0,tide:{phase:'idle',t:0,next:120},muted:false,bestLevel:1,tutDone:false,px:0,py:0,playerPos:{x:0,y:0},shots:0,hurtInvT:0,spawnT:0,prevState:'menu',wardrobeOpen:false,diff:null,allClearGiven:false,hintT:0,tutMoveDist:0};
function clamp(v,a,b){return v<a?a:v>b?b:v}
function rand(a,b){return b==null?Math.random()*a:a+Math.random()*(b-a)}
function randi(a,b){return Math.floor(rand(a,b+1))}
function choice(a){return a[Math.floor(Math.random()*a.length)]}
function dist(x1,y1,x2,y2){return Math.hypot(x1-x2,y1-y2)}
function angDiff(a,b){let d=(a-b+Math.PI)%TAU;return (d<0?d+TAU:d)-Math.PI}
function el(id){return document.getElementById(id)||null}
function setHint(t){let h=el('hint');if(h){h.textContent=t;h.style.display='block'}G.hintT=2.5}
function setBanner(t){let b=el('banner');if(b){b.textContent=t;b.style.display='block'}}
function diffFor(n){let d={level:n,protected:n<=2};if(n<=5){let t=n-1;d.countMul=1+.05*t;d.hpMul=1+.06*t;d.spdMul=1+.02*t;d.dmgMul=1+.05*t;d.elite=1;d.tideNext=120-5*t;d.tideDur=12;d.dropMul=1-.02*t;d.chestMul=1-.02*t;d.talentMul=1-.02*t;d.strongP=.08+.02*t}else{let k=n-5;d.countMul=Math.min(2.6,1.2+.18*k);d.hpMul=Math.min(3,1.24+.16*k);d.spdMul=Math.min(1.35,1.08+.03*k);d.dmgMul=Math.min(2.6,1.2+.13*k);d.elite=Math.min(6,2+k);d.tideNext=Math.max(55,99-9*k);d.tideDur=Math.min(15,12+k);d.dropMul=Math.max(.35,.92*Math.pow(.94,k));d.chestMul=Math.max(.4,.92*Math.pow(.95,k));d.talentMul=Math.max(.3,Math.pow(.92,k));d.strongP=Math.min(.45,.18+.05*k)}return d}
function applyMods(){let t=G.talents||{},n=t.nv||0;G.mods={moveDrain:Math.max(.4,1-.15*(t.save||0)),lightRange:1+.15*(t.flash||0),speed:1+.08*(t.sprint||0),energyRegen:1+.4*(t.cycle||0),chestBonus:.15*(t.hunter||0),nvLv:n,nvR:[0,78,108,142,180][n]||0,nvA:[.55,.68,.8,.9][n]||.9,atk:1+.15*(t.shadow||0)};G.hpMax=100+20*(t.tough||0);if(G.hp>G.hpMax)G.hp=G.hpMax}
function loadProgress(){try{let d=JSON.parse(localStorage.getItem('yudian_v15')||'{}')||{};let s=+d.skin;G.skin=Number.isInteger(s)&&SKINS[s]?s:0;let u=Array.isArray(d.unlocked)?d.unlocked.filter(i=>Number.isInteger(i)&&i>=0&&i<SKINS.length):[0,1,2,6,7];[0,1,2,6,7].forEach(i=>{if(u.indexOf(i)<0)u.push(i)});G.unlocked=u;G.frag=+d.frag||0;G.tutDone=!!d.tutDone;G.muted=!!d.muted;G.bestLevel=Math.max(1,+d.bestLevel||1,+(localStorage.getItem('yudian_level_max')||0))}catch(e){G.skin=0;G.unlocked=[0,1,2,6,7];G.frag=0;G.tutDone=false;G.muted=false;G.bestLevel=1}applyMods()}
function saveProgress(){try{localStorage.setItem('yudian_v15',JSON.stringify({skin:G.skin,unlocked:G.unlocked,frag:G.frag,bestLevel:G.bestLevel,tutDone:G.tutDone,muted:G.muted}));localStorage.setItem('yudian_level_max',String(G.bestLevel))}catch(e){}}
/* ===== seg2b.js ===== */
function spotInRoom(r,p){for(let i=0;i<30;i++){let x=rand(r.x+p,r.x+r.w-p),y=rand(r.y+p,r.y+r.h-p);if(!r.blocks.some(b=>x>b.x-14&&x<b.x+b.w+14&&y>b.y-14&&y<b.y+b.h+14))return{x,y}}return{x:r.x+r.w/2,y:r.y+r.h/2}}
function genLevelData(level){let d=diffFor(level),rs=[],i,j,k;for(j=0;j<4;j++)for(i=0;i<4;i++){let x=OX+i*(ROOM_W+GAP),y=OY+j*(ROOM_H+GAP),bs=[],n=randi(2,5);for(k=0;k<n;k++){let w=rand(40,110),h=rand(36,90);for(let t=0;t<30;t++){let bx=rand(x+50,x+ROOM_W-50-w),by=rand(y+50,y+ROOM_H-50-h),cx=bx+w/2,cy=by+h/2;if(Math.abs(cx-(x+ROOM_W/2))>90+w/2||Math.abs(cy-(y+ROOM_H/2))>90+h/2){bs.push({x:bx,y:by,w,h});break}}}rs.push({x,y,w:ROOM_W,h:ROOM_H,terrain:['factory','pipe','data','wild'][(i+j*2+level)%4],blocks:bs,idx:rs.length,gx:i,gy:j})}let sp=rs[randi(0,15)],fin=sp,bd=-1;for(let r of rs){if(r===sp)continue;let v=Math.abs(r.gx-sp.gx)+Math.abs(r.gy-sp.gy)+rand(0,.35);if(v>bd){bd=v;fin=r}}let spawn={x:sp.x+sp.w/2,y:sp.y+sp.h/2},exit={x:fin.x+fin.w/2,y:fin.y+fin.h/2};if(!level){fin=sp;exit={x:sp.x+8,y:spawn.y}}let saves=[],items=[],chests=[],en=[],all=ETYPES.map(e=>e.name),strong=['spitter','dasher','burst','fake','thief'],weak=all.filter(x=>!strong.includes(x)),itps=['battery','repair','core','shield','shoes','lamp','frag'];if(!level){saves.push({x:spawn.x+150,y:spawn.y,uses:2,active:false,acc:0,sprite:null})}else{let cand=rs.filter(r=>r!==sp&&r!==fin),pick=[];while(pick.length<3&&cand.length){let best=null,bv=-1;for(let r of cand){let v=pick.length?Math.min(...pick.map(q=>dist(q.x+q.w/2,q.y+q.h/2,r.x+r.w/2,r.y+r.h/2))):rand(0,1000);if(v>bv){bv=v;best=r}}if(!best)break;pick.push(best);cand.splice(cand.indexOf(best),1)}for(let r of pick){let p=spotInRoom(r,50);saves.push({x:p.x,y:p.y,uses:2,active:false,acc:0,sprite:null})}}let mk=(t,el)=>{let e=ETYPES.find(v=>v.name===t),hp=e.hp*d.hpMul,spd=e.spd*d.spdMul,dmg=e.dmg*d.dmgMul;if(el){hp*=1.8;spd*=1.05;dmg*=1.2}let r=choice(rs.filter(v=>v!==sp)),p=spotInRoom(r,40);return{type:t,x:p.x,y:p.y,elite:el,hp,maxhp:hp,spd,dmg,drain:e.drain,fear:e.fear,dead:false,home:{x:p.x,y:p.y},wp:{x:p.x,y:p.y},sprite:null,stun:0,litT:0,alert:0,shootT:rand(.6,2.2),phase:rand(0,TAU),stolen:0,plugged:false,disguise:t==='fake',hpBg:null,hpBar:null}};if(!level){for(let t of ['chaser','patrol','lightshy'])en.push(mk(t,false))}else{let target=Math.min(70,Math.round(21*d.countMul)),types=all.slice();while(types.length<target){let pool=Math.random()<d.strongP?strong:weak;types.push(choice(pool))}types=types.slice(0,target);for(let i=types.length-1;i>0;i--){let j=randi(0,i);[types[i],types[j]]=[types[j],types[i]]}let el=Math.round(d.elite);for(let i=0;i<types.length;i++)en.push(mk(types[i],i<el))}if(!level){let hp=Math.random()<.2?60:34;chests.push({x:spawn.x+170,y:spawn.y,r:22,hp,maxhp:hp,rare:hp===60,opened:false,sprite:null,hpBg:null,hpBar:null})}else{let n=7+randi(0,2),tries=0;while(chests.length<n&&tries<800){tries++;let r=choice(rs.filter(v=>v!==sp)),p=spotInRoom(r,40);if(dist(p.x,p.y,spawn.x,spawn.y)>110&&dist(p.x,p.y,exit.x,exit.y)>110&&chests.every(c=>dist(p.x,p.y,c.x,c.y)>80)){let hp=Math.random()<.2?60:34;chests.push({x:p.x,y:p.y,r:22,hp,maxhp:hp,rare:hp===60,opened:false,sprite:null,hpBg:null,hpBar:null})}}}for(let r of rs){if(r===fin||Math.random()<.62){let p=spotInRoom(r,35);items.push({x:p.x,y:p.y,type:choice(itps),sprite:null})}}let pb=spotInRoom(sp,30);items.push({x:pb.x,y:pb.y,type:'battery',sprite:null});if(!level)items.push({x:spawn.x+50,y:spawn.y,type:'battery',sprite:null});return{rooms:rs,spawnRoom:sp,finalRoom:fin,spawn,exit,saves,chests,items,enemies:en,mapW:MAP_W,mapH:MAP_H,diff:d}}
/* ===== seg2c.js ===== */
function drawSkinPreview(cv,i,lk){if(!cv)return;try{var S=G.SKINS[i]||G.SKINS[0],w=cv.width||104;cv.width=cv.height=w;var c=cv.getContext('2d'),x=w/2,y=w/2+4,r=w*.28;c.clearRect(0,0,w,w);var g=c.createRadialGradient(x,y-r*.4,r*.2,x,y,r*2.1);g.addColorStop(0,S.light+'55');g.addColorStop(1,'transparent');c.fillStyle=g;c.beginPath();c.arc(x,y,r*2.1,0,6.283);c.fill();c.fillStyle=S.body;c.beginPath();c.arc(x,y,r,0,6.283);c.fill();c.fillStyle=S.accent;c.fillRect(x-r*.7,y-r*.42,r*1.4,r*.78);c.fillStyle=S.light;c.beginPath();c.arc(x-r*.3,y-r*.05,r*.14,0,6.283);c.arc(x+r*.3,y-r*.05,r*.14,0,6.283);c.fill();c.strokeStyle=S.accent;c.lineWidth=Math.max(2,r*.1);c.beginPath();c.moveTo(x,y-r);c.lineTo(x,y-r*1.5);c.stroke();c.fillStyle=S.light;c.beginPath();c.arc(x,y-r*1.6,r*.12,0,6.283);c.fill();if(lk){c.fillStyle='rgba(10,14,22,.72)';c.beginPath();c.arc(x,y,r*1.35,0,6.283);c.fill();c.font=Math.round(w*.3)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('🔒',x,y);}}catch(e){}}
function buildWardrobe(){var g=el('wardrobeGrid');if(!g)return;g.innerHTML='';for(let i=0;i<G.SKINS.length;i++){let S=G.SKINS[i],u=G.unlocked.indexOf(i)>=0,b=document.createElement('button');b.className='skinBtn'+(G.skin===i?' on':'')+(u?'':' lock');let cv=document.createElement('canvas');cv.width=cv.height=104;drawSkinPreview(cv,i,!u);b.appendChild(cv);let n=document.createElement('div');n.className='nm';n.textContent=S.icon+S.name;b.appendChild(n);if(!u){let k=document.createElement('div');k.className='lk';k.textContent='🔒 3碎片解锁';b.appendChild(k);}b.onclick=()=>{if(u){G.skin=i;saveProgress();buildWardrobe();drawSkinPreview(el('skinPreview'),i,false);let m=el('menuSkinName');if(m)m.textContent=S.icon+S.name;try{if(G.scene&&G.scene.player)G.scene.player.setTexture('player'+i);}catch(e){}}else setHint('未解锁:需3个🔩碎片');};g.appendChild(b);}let f=el('fragTxt');if(f)f.textContent='🔩 碎片 x'+G.frag+'(3个解锁一个外观)';}
function openWardrobe(){G.prevState=G.state;G.wardrobeOpen=true;var w=el('wardrobe');if(w)w.style.display='flex';buildWardrobe();if(G.state==='play')G.state='wardrobe';}
function closeWardrobe(){var w=el('wardrobe');if(w)w.style.display='none';G.wardrobeOpen=false;if(G.state==='wardrobe')G.state=G.prevState||'menu';}
function showMenu(){G.state='menu';G.tutorial=false;['wardrobe','talent','result','tutorial','hud','touchBtns','joyBase','wardrobeBtn','banner','hint'].forEach(id=>{let e=el(id);if(e)e.style.display='none';});let m=el('menu');if(m)m.style.display='flex';let ml=el('menuLevel');if(ml)ml.textContent='最高进度:第'+G.bestLevel+'关'+(G.bestLevel<=5?'(新手保护期)':'(生存期)');let sb=el('startBtn');if(sb)sb.textContent=G.bestLevel>1?'继续第'+G.bestLevel+'关':'开始下潜';drawSkinPreview(el('skinPreview'),G.skin,false);let S=G.SKINS[G.skin]||G.SKINS[0],mn=el('menuSkinName');if(mn)mn.textContent=S.icon+S.name;let mb=el('muteBtn');if(mb)mb.textContent=G.muted?'🔇 静音':'🔊 音效';try{if(G.game&&G.game.scene){G.game.scene.stop('GameScene');G.game.scene.start('MenuScene');}}catch(e){}}
function updateHUD(){let bt=el('battTxt');if(bt){bt.textContent=G.battery.toFixed(2)+'%';bt.style.color=G.battery<.6?'#ff4d4d':G.battery<1.2?'#ffb347':'#7dff9a';}let bb=el('battBar');if(bb)bb.style.width=clamp(G.battery/5*100,0,100)+'%';let hb=el('hpBar');if(hb)hb.style.width=clamp(G.hp/G.hpMax*100,0,100)+'%';let eb=el('enBar');if(eb)eb.style.width=clamp(G.energy,0,100)+'%';let lt=el('lvlTxt');if(lt)lt.textContent=G.tutorial?'教程关':'第'+G.level+'关'+(G.level<=5?' · 新手保护':'');let it=el('infoTxt');if(it)it.textContent='击杀 '+G.kills+' · '+['窄','中','广'][G.focus]+'光'+(G.shield>0?' · 🛡️护盾':'')+(G.overheated?' · 🔥过热!':'');}
function showResult(win){G.state=win?'win':'dead';let r=el('result');if(r)r.style.display='flex';let nb=el('nextBtn');if(nb)nb.style.display=win?'inline-block':'none';let rt=el('resultTitle');if(rt)rt.textContent=win?'潜行成功!':'电量耗尽…';let rb=el('resultBody');if(rb){let mm=Math.floor(G.time/60),ss=Math.floor(G.time%60);ss=ss<10?'0'+ss:''+ss;let gr='C';if(G.battery>=2.5&&G.deaths===0)gr='S';else if(G.battery>=1.6)gr='A';else if(G.battery>=.8)gr='B';rb.innerHTML='剩余电量 '+G.battery.toFixed(2)+'%<br>生命 '+Math.max(0,Math.round(G.hp))+'/'+G.hpMax+'<br>击杀 '+G.kills+'<br>死亡 '+G.deaths+'<br>用时 '+mm+':'+ss+(win?'<br>评级 <b>'+gr+'</b><br><span style="opacity:.7">下一关更难,小心断电潮</span>':'');}['touchBtns','joyBase','wardrobeBtn'].forEach(id=>{let e=el(id);if(e)e.style.display='none';});}
/* ===== seg2d.js ===== */
function showTutorial(cb){G.tutCallback=cb;G.tutStep=0;G.tutorial=true;startTutorialLevel();let t=el('tutorial');if(t)t.style.display='flex';tutRender()}
function tutRender(){let i=G.tutStep,s=TUT_STEPS[i];if(!s)return;let a=el('tutStepTag');if(a)a.textContent='STEP '+(i+1)+'/'+TUT_STEPS.length;let b=el('tutIcon');if(b)b.textContent=s.icon;let c=el('tutTitle');if(c)c.textContent=s.title;let d=el('tutBody');if(d)d.textContent=s.body;let e=el('tutDots');if(e){let h='';for(let j=0;j<TUT_STEPS.length;j++)h+='<span class="dot'+(j===i?' on':'')+'"></span>';e.innerHTML=h}let f=el('tutPrev');if(f)f.disabled=i===0;let g=el('tutNext');if(g)g.textContent=i===TUT_STEPS.length-1?'完成':'下一步'}
function tutNext(){G.tutStep++;if(G.tutStep>=TUT_STEPS.length)tutFinish();else tutRender()}
function tutPrev(){if(G.tutStep>0){G.tutStep--;tutRender()}}
function tutFinish(){let t=el('tutorial');if(t)t.style.display='none';G.tutDone=true;G.tutorial=false;saveProgress();let cb=G.tutCallback;G.tutCallback=null;cb?cb():showMenu()}
function showTalentChoice(cb){let p=TALENT_DEFS.filter(function(t){return(G.talents[t.id]||0)<3});if(!p.length){cb&&cb();return}for(let i=p.length-1;i>0;i--){let j=randi(0,i),x=p[i];p[i]=p[j];p[j]=x}let q=p.slice(0,3);G.prevState=G.state;G.state='talent';let t=el('talent');if(t)t.style.display='flex';let c=el('talentCards');if(c){c.innerHTML='';q.forEach(function(td){let lv=G.talents[td.id]||0,d=document.createElement('div');d.className='talentCard';d.innerHTML='<div class="ticon">'+td.icon+'</div><div class="tnm">'+td.name+'</div><div class="tds">'+td.desc+'</div><div class="tlv">'+(lv?'Lv'+lv+'→Lv'+(lv+1):'新天赋')+'</div>';d.addEventListener('pointerdown',function(ev){ev.preventDefault();G.talents[td.id]=lv+1;applyMods();if(td.id==='tough')G.hp=Math.min(G.hpMax,G.hp+20);if(t)t.style.display='none';G.state=G.prevState==='play'?'play':'menu';if(typeof sfx==='function')sfx('pick');if(typeof updateHUD==='function')updateHUD();cb&&cb()});c.appendChild(d)})}}
function toggleLight(){if(G.state!=='play')return;if(G.tide&&G.tide.active){setHint('断电潮：手电失效');return}G.lightOn=!G.lightOn;if(typeof sfx==='function')sfx('click');setHint(G.lightOn?'手电已开':'手电已关');if(G.tutorial&&typeof tutEvent==='function')tutEvent('light');updateHUD()}
function cycleFocus(d){G.focus=(G.focus+(d||1)+3)%3;let n=['窄','中','广'][G.focus];setHint('光束模式：'+n);if(typeof sfx==='function')sfx('click');updateHUD()}
function startFlow(){if(typeof ensureAudio==='function')ensureAudio();G.talents={};applyMods();let lv=G.bestLevel||1,go=function(){showTalentChoice(function(){startLevel(lv)})};G.tutDone?go():showTutorial(go)}
function bindDOM(){function bt(id,fn){let e=el(id);if(!e)return;let t=0,h=function(ev){ev.preventDefault();let n=Date.now();if(n-t<350)return;t=n;fn()};e.addEventListener('pointerdown',h);e.addEventListener('click',h)}bt('startBtn',startFlow);bt('newBtn',function(){G.talents={};applyMods();if(!G.tutDone)showTutorial(function(){startLevel(1)});else showTalentChoice(function(){startLevel(1)})});bt('menuWardrobeBtn',openWardrobe);bt('menuTutBtn',function(){showTutorial(function(){showMenu()})});bt('muteBtn',function(){G.muted=!G.muted;saveProgress();let b=el('muteBtn');if(b)b.textContent=G.muted?'🔇':'🔊';if(typeof sfx==='function')sfx('click')});bt('wardrobeClose',closeWardrobe);bt('tutNext',tutNext);bt('tutPrev',tutPrev);bt('tutSkip',tutFinish);bt('nextBtn',nextLevel);bt('retryBtn',function(){startLevel(G.level)});bt('menuBtn2',showMenu);bt('wardrobeBtn',openWardrobe);bt('btnLight',toggleLight);bt('btnFocus',function(){cycleFocus(1)});bt('btnFire',function(){if(typeof fireLaser==='function')fireLaser()});bt('btnPulse',function(){if(typeof firePulse==='function')firePulse()});bt('btnBlade',function(){if(typeof fireBlade==='function')fireBlade()});document.addEventListener('keydown',function(e){let k=e.key;if(G.state==='play'){if(k==='Escape'||k==='p'){openWardrobe();return}if(k==='c'){cycleFocus(1);return}if(k==='f'){if(typeof fireLaser==='function')fireLaser()}else if(k==='q'){if(typeof firePulse==='function')firePulse()}else if(k==='e'){if(typeof fireBlade==='function')fireBlade()}else if(k==='j'){toggleLight()}else if(k==='k'){openWardrobe()}else if(k==='l'){cycleFocus(-1)}else if(k===' '){e.preventDefault();if(typeof fireBlade==='function')fireBlade()}}else if(G.wardrobeOpen&&(k==='Escape'||k==='p'||k==='c')){closeWardrobe()}});document.addEventListener('pointermove',function(){G.mouseSeen=true});document.addEventListener('pointerdown',function(){if(typeof ensureAudio==='function')ensureAudio()},{once:true})}
/* ===== seg-fx1.js ===== */
function ensureAudio(){try{if(!window._ac){var A=window.AudioContext||window.webkitAudioContext;if(A)window._ac=new A()}if(window._ac&&window._ac.state==='suspended')window._ac.resume()}catch(e){}}
function sfx(n){if(!window._ac||G.muted)return;var e={shoot:[880,.07,'square',.05],pulse:[220,.25,'sawtooth',.08],blade:[1320,.12,'triangle',.06],pick:[990,.12,'sine',.07],hurt:[140,.2,'sawtooth',.09],click:[660,.05,'sine',.04],empty:[180,.09,'square',.04],over:[90,.4,'sawtooth',.09],warn:[440,.3,'square',.07],clear:[1180,.25,'sine',.07],win:[784,.5,'triangle',.08],die:[110,.6,'sawtooth',.09],save:[740,.2,'sine',.06],charge:[560,.18,'sine',.06],shield:[520,.15,'triangle',.06],kill:[300,.12,'square',.05],tide:[70,.7,'sine',.1]}[n];if(!e)return;try{var a=window._ac,o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=e[2];o.frequency.setValueAtTime(e[0],t);o.frequency.exponentialRampToValueAtTime(e[0]*.6,t+e[1]);g.gain.setValueAtTime(e[3],t);g.gain.exponentialRampToValueAtTime(.001,t+e[1]);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+e[1]+.02)}catch(e){}}
function initJoystick(){var b=document.getElementById('joyBase'),k=document.getElementById('joyKnob');if(!b||!k)return;if(!window._audB){window._audB=1;document.addEventListener('pointerdown',ensureAudio,{once:true})}var id=null,cx=0,cy=0;function st(x,y){var d=Math.hypot(x,y);if(d>42){x=x/d*42;y=y/d*42}k.style.transform='translate('+x+'px,'+y+'px)';G.joy.x=x/42;G.joy.y=y/42;G.joy.active=true}function en(){id=null;k.style.transform='translate(0,0)';G.joy.x=0;G.joy.y=0;G.joy.active=false}b.addEventListener('pointerdown',function(e){id=e.pointerId;var r=b.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;st(e.clientX-cx,e.clientY-cy);try{b.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});b.addEventListener('pointermove',function(e){if(e.pointerId!==id)return;st(e.clientX-cx,e.clientY-cy)});b.addEventListener('pointerup',function(e){if(e.pointerId===id)en()});b.addEventListener('pointercancel',function(e){if(e.pointerId===id)en()})}
/* ===== seg-fx2.js ===== */
function floatText(sc,x,y,t,c){try{if(!sc||!sc.add)return;let o=sc.add.text(x,y,t,{fontSize:'15px',fontStyle:'bold',color:c||'#cfe3f2'}).setOrigin(.5).setDepth(95);sc.tweens.add({targets:o,y:y-36,alpha:0,duration:1100,onComplete:()=>o.destroy()})}catch(e){}}
function ringFx(sc,x,y,r,c){try{if(!sc||!sc.add)return;let k=parseInt((c||'#cfe3f2').replace('#',''),16),o=sc.add.circle(x,y,10).setStrokeStyle(3,k).setFillStyle(0,0).setDepth(94);sc.tweens.add({targets:o,scale:r/10,alpha:0,duration:320,onComplete:()=>o.destroy()})}catch(e){}}
function sparkFx(sc,x,y,c,n){try{if(!sc||!sc.add)return;let k=parseInt((c||'#cfe3f2').replace('#',''),16);for(let i=0;i<(n||8);i++){let a=Math.random()*6.283,d=26+Math.random()*44,o=sc.add.circle(x,y,3,k).setDepth(94);sc.tweens.add({targets:o,x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,alpha:0,duration:420,onComplete:()=>o.destroy()})}}catch(e){}}
/* ===== seg3a.js ===== */
if(window.Phaser){function makeTextures(sc){if(sc.textures.exists('wall'))return;var g=sc.make.graphics({x:0,y:0},false);function hx(c){return Phaser.Display.Color.HexStringToColor(c).color}function gen(k,w,h,f){g.clear();f();g.generateTexture(k,w,h)}function cnv(k,w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');f(x,w,h);sc.textures.addCanvas(k,c)}gen('floor',64,64,function(){g.fillStyle(hx('#161c26')).fillRect(0,0,64,64);g.lineStyle(2,hx('#232d3d'));g.strokeRect(1,1,62,62);g.fillStyle(hx('#232d3d'));[[12,14],[44,20],[24,46],[52,52],[8,54]].forEach(function(p){g.fillCircle(p[0],p[1],1.5)})});gen('floor2',64,64,function(){g.fillStyle(hx('#131e22')).fillRect(0,0,64,64);g.lineStyle(1,hx('#1d3036'));g.strokeRect(.5,.5,63,63);g.lineStyle(1,hx('#1a282d'));g.lineBetween(0,32,64,32);g.lineBetween(32,0,32,64)});gen('wall',32,32,function(){g.fillStyle(hx('#2d3540')).fillRect(0,0,32,32);g.lineStyle(2,hx('#46536a'));g.strokeRect(1,1,30,30);g.fillStyle(hx('#3a4558')).fillRect(4,4,24,3);g.fillStyle(hx('#232b37')).fillRect(4,24,24,4)});gen('block',32,32,function(){g.fillStyle(hx('#3a4356')).fillRect(0,0,32,32);g.lineStyle(2,hx('#5a6a85'));g.strokeRect(1,1,30,30);g.lineStyle(2,hx('#4a566c'));for(var i=-32;i<64;i+=12){g.lineBetween(i,32,i+32,0)}});var sk=[['#eef4ff','#7fb4ff','#bfe0ff'],['#e94b4b','#2fbf6b','#ffe08a'],['#c9a15a','#6b4f2a','#ffd98a'],['#2b3350','#8a6bff','#b9a6ff'],['#f4c542','#b8860b','#fff2b0'],['#ffd1e6','#ff7fb0','#ffe6f2'],['#e8eef7','#ff8a3d','#9fd8ff'],['#2a2f3a','#e23b4e','#ff6b7d'],['#7a4a2b','#d9b382','#ffd98a'],['#4a3b7a','#c9a6ff','#ffe08a'],['#f4f6fa','#2b2f38','#bfe0ff'],['#f0f4ff','#ff5aa0','#ffffff']];for(var i=0;i<12;i++){(function(i){gen('player'+i,40,40,function(){g.fillStyle(hx(sk[i][2]),.25).fillCircle(20,20,18);g.fillStyle(hx(sk[i][0])).fillCircle(20,20,14);g.lineStyle(2,hx('#0b0f16'));g.strokeCircle(20,20,14);g.fillStyle(hx(sk[i][1])).fillEllipse(20,17,18,9);g.fillStyle(hx('#fff'));g.fillCircle(15,17,2.2);g.fillCircle(25,17,2.2);g.lineStyle(2,hx('#0b0f16'));g.lineBetween(20,6,20,12);g.fillStyle(hx(sk[i][1])).fillCircle(20,5,3);g.fillStyle(hx('#141b26')).fillRect(7,31,8,5);g.fillRect(25,31,8,5)})})(i)}var et=[['chaser','#8b3a4a'],['patrol','#6a4a7a'],['lightshy','#4a6a7a'],['spitter','#5a7a4a'],['dasher','#a05a2a'],['burst','#a03a6a'],['moth','#d8cf9a'],['fake','#5fd0a0'],['thief','#c8a44a']];et.forEach(function(e){var t=e[0],c=e[1];gen('enemy_'+t,36,36,function(){g.fillStyle(hx(c),.22).fillCircle(18,18,17);g.fillStyle(hx(c)).fillCircle(18,18,14);g.lineStyle(2,hx('#10141c'));g.strokeCircle(18,18,14);if(t=='moth'){g.fillStyle(hx(c),.7).fillEllipse(8,14,14,20);g.fillEllipse(28,14,14,20)}else if(t=='fake'){g.fillStyle(hx('#244a3a')).fillRect(12,12,12,22);g.fillStyle(hx('#ffe066')).fillCircle(26,8,3)}else if(t=='thief'){g.fillStyle(hx('#f2d36b')).fillCircle(29,28,6)}else if(t=='burst'){g.lineStyle(2,hx('#ff8a3d'));for(var a=0;a<6.28;a+=1.05){g.lineBetween(18,18,18+Math.cos(a)*17,18+Math.sin(a)*17)}}else if(t=='dasher'){g.fillStyle(hx(c)).fillTriangle(18,2,32,34,4,34)}else if(t=='spitter'){g.fillStyle(hx('#1a2216')).fillEllipse(18,25,18,8)}else if(t=='lightshy'){g.lineStyle(3,hx('#bfe0ff'),.55);g.strokeCircle(18,18,15)}else if(t=='patrol'){g.lineStyle(2,hx('#bfe0ff'),.6);g.lineBetween(18,4,18,1);g.lineBetween(10,4,8,1);g.lineBetween(26,4,28,1)}else if(t=='chaser'){g.lineStyle(2,hx('#ff6b7d'),.6);g.lineBetween(6,8,1,3);g.lineBetween(30,8,35,3)}g.fillStyle(hx('#ffffff'),.92);g.fillCircle(14,15,2);g.fillCircle(22,15,2)})});gen('chest',46,38,function(){g.fillStyle(hx('#8a5a2b')).fillRect(4,11,38,24);g.fillStyle(hx('#5a3a1d')).fillRect(4,11,38,5);g.lineStyle(3,hx('#e0b34a'));g.strokeRect(5,12,36,22);g.fillStyle(hx('#e0b34a')).fillRect(20,19,6,9);g.fillStyle(hx('#ffe08a')).fillRect(20,19,6,3)});gen('chestOpen',46,38,function(){g.fillStyle(hx('#5a3a1d')).fillRect(4,17,38,18);g.fillStyle(hx('#8a5a2b')).fillRect(4,7,38,10);g.fillStyle(hx('#e0b34a'),.45).fillRect(8,14,30,10);g.lineStyle(3,hx('#e0b34a'));g.strokeRect(5,17,36,17);g.fillStyle(hx('#ffe08a'),.7).fillCircle(23,16,6)});gen('save',44,56,function(){g.fillStyle(hx('#5fd0a0'),.18).fillCircle(22,18,20);g.fillStyle(hx('#1a4a3a')).fillRect(12,18,20,32);g.lineStyle(2,hx('#5fd0a0'));g.strokeRect(13,19,18,30);g.fillStyle(hx('#5fd0a0')).fillRect(16,6,12,12);g.fillStyle(hx('#d0fff0')).fillRect(18,8,8,8)});gen('exit',72,88,function(){g.fillStyle(hx('#1a2230')).fillRect(4,8,64,76);g.lineStyle(4,hx('#5fd0a0'));g.strokeRect(6,10,60,72);g.fillStyle(hx('#5fd0a0'),.18).fillRect(14,20,44,58);g.fillStyle(hx('#5fd0a0'),.45).fillRect(20,28,32,46);g.fillStyle(hx('#fff'),.85).fillCircle(36,6,6)});gen('bullet',12,12,function(){g.fillStyle(hx('#7fb4ff'),.5).fillCircle(6,6,6);g.fillStyle(hx('#ffffff')).fillCircle(6,6,4);g.fillStyle(hx('#bfe0ff')).fillCircle(6,6,2)});gen('eshot',12,12,function(){g.fillStyle(hx('#ff5aa0'),.5).fillCircle(6,6,6);g.fillStyle(hx('#a03a6a')).fillCircle(6,6,4);g.fillStyle(hx('#ffd1e6')).fillCircle(6,6,2)});gen('particle',8,8,function(){g.fillStyle(hx('#ffffff')).fillCircle(4,4,4)});var it=[['battery','#5fd0a0','电'],['repair','#e94b4b','修'],['core','#7fb4ff','核'],['shield','#b9a6ff','盾'],['shoes','#ffd98a','鞋'],['lamp','#ffe08a','灯'],['frag','#ff7fb0','片'],['talent','#f4c542','赋']];it.forEach(function(e){cnv('item_'+e[0],26,26,function(x){x.fillStyle='#10141c';x.beginPath();x.arc(13,13,12,0,6.283);x.fill();x.fillStyle=e[1];x.beginPath();x.arc(13,13,10,0,6.283);x.fill();x.strokeStyle='#ffffff';x.lineWidth=1.5;x.stroke();x.fillStyle='#fff';x.font='bold 14px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e[2],13,14)})});cnv('glowTex',256,256,function(x){var r=x.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,256,256)});cnv('fanTex',512,512,function(x){var r=x.createRadialGradient(0,256,0,0,256,500);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(.55,'rgba(255,255,255,.28)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.beginPath();x.moveTo(0,256);x.arc(0,256,500,-.9,.9);x.closePath();x.fill()});g.destroy()}}
/* ===== seg3b.js ===== */
if(window.Phaser){class MenuScene extends Phaser.Scene{constructor(){super('MenuScene')}create(){makeTextures(this);const W=this.scale.width,H=this.scale.height,c=this.cameras.main;c.setBackgroundColor('#05070a');const C=[0x1f8f66,0x2f8fe0,0x8a6bff,0xffd76a];for(let i=0;i<30;i++){const x=Phaser.Math.Between(0,W),y=Phaser.Math.Between(0,H),r=Phaser.Math.Between(20,90),o=this.add.circle(x,y,r,C[Phaser.Math.Between(0,3)],Phaser.Math.FloatBetween(.05,.12)).setDepth(0);this.tweens.add({targets:o,x:x+Phaser.Math.Between(-80,80),y:y+Phaser.Math.Between(-80,80),duration:Phaser.Math.Between(6000,14000),yoyo:true,repeat:-1,ease:'Sine.inOut'})}try{this.add.particles(0,0,'particle',{x:{min:0,max:W},y:-10,speedY:{min:12,max:42},lifespan:6000,frequency:220,scale:{start:.7,end:0},alpha:{start:.7,end:0},tint:[0x7ff0c0,0x8fd4ff,0xffd76a],blendMode:'ADD'})}catch(e){}this.preview=this.add.image(W/2,H*.78,'player'+G.skin).setScale(3.2).setDepth(5);this.previewSkin=G.skin;this.tweens.add({targets:this.preview,y:this.preview.y-14,duration:1800,yoyo:true,repeat:-1,ease:'Sine.inOut'})}update(){if(G.skin!==this.previewSkin&&this.preview){this.preview.setTexture('player'+G.skin);this.previewSkin=G.skin}}}
class GameScene extends Phaser.Scene{constructor(){super('GameScene')}init(d){this.level=(d&&d.level)||G.level;this.tutorial=!!(d&&d.tutorial)}create(){G.scene=this;makeTextures(this);const d=G.data=G.data||genLevelData(G.level);['chests','enemies','items','saves'].forEach(k=>G[k]=d[k]);this.physics.world.setBounds(0,0,d.mapW,d.mapH);this.cameras.main.setBounds(0,0,d.mapW,d.mapH);this.cameras.main.setBackgroundColor('#05070a');this.buildMap();this.spawnEntities();this.cameras.main.startFollow(this.player,true,.12,.12);this.cursors=this.input.keyboard.createCursorKeys();this.keysWASD=this.input.keyboard.addKeys('W,A,S,D');this.input.on('pointermove',()=>{G.mouseSeen=true});this.input.on('pointerdown',p=>{if(p.pointerType==='mouse'){G.mouseSeen=true;if(G.state==='play'){if(p.leftButtonDown())fireLaser();else if(p.rightButtonDown())firePulse()}}});this.input.on('wheel',(a,b,c,dy)=>cycleFocus(dy>0?1:-1));this.darkRT=this.add.renderTexture(0,0,this.scale.width,this.scale.height).setOrigin(0).setScrollFactor(0).setDepth(90);this.glowImg=this.make.image({key:'glowTex'},false);this.fanImg=this.make.image({key:'fanTex'},false);this.tutorial&&setHint(typeof TUT_STEPS!=='undefined'?TUT_STEPS[G.tutStep||0].body:'')}
buildMap(){const d=G.data,m={};d.rooms.forEach(r=>{m[r.gx+','+r.gy]=r;this.add.tileSprite(r.x,r.y,r.w,r.h,(r.terrain==='pipe'||r.terrain==='wild')?'floor2':'floor').setDepth(0);this.add.text(r.x-r.w/2+12,r.y-r.h/2+10,'区'+(r.idx+1),{fontSize:'16px',color:'#9fb3c8'}).setAlpha(.5).setDepth(1)});const rc=(x,y,w,h)=>this.add.rectangle(x,y,w,h,0x141a24).setDepth(0);d.rooms.forEach(r=>{const R=m[(r.gx+1)+','+r.gy];if(R)rc((r.x+r.w/2+R.x-R.w/2)/2,r.y,R.x-R.w/2-r.x-r.w/2,92);const D=m[r.gx+','+(r.gy+1)];if(D)rc(r.x,(r.y+r.h/2+D.y-D.h/2)/2,92,D.y-D.h/2-r.y-r.h/2)});this.walls=this.physics.add.staticGroup();const T=24,GAPD=92;d.rooms.forEach(r=>{const x0=r.x-r.w/2,x1=r.x+r.w/2,y0=r.y-r.h/2,y1=r.y+r.h/2,L=m[(r.gx-1)+','+r.gy],R=m[(r.gx+1)+','+r.gy],U=m[r.gx+','+(r.gy-1)],D=m[r.gx+','+(r.gy+1)],vv=(x,has)=>{if(!has)this.addWall(x,r.y,T,r.h);else{const hh=(r.h-GAPD)/2;this.addWall(x,r.y-r.h/2+hh/2,T,hh);this.addWall(x,r.y+r.h/2-hh/2,T,hh)}},hh2=(y,has)=>{if(!has)this.addWall(r.x,y,r.w,T);else{const ww=(r.w-GAPD)/2;this.addWall(r.x-r.w/2+ww/2,y,ww,T);this.addWall(r.x+r.w/2-ww/2,y,ww,T)}};vv(x0,!!L);vv(x1,!!R);hh2(y0,!!U);hh2(y1,!!D);(r.blocks||[]).forEach(b=>this.addWall(b.x,b.y,b.w,b.h,'block'))})}
addWall(x,y,w,h,k){const s=this.walls.create(x,y,k||'wall');s.setDisplaySize(w,h);s.refreshBody();s.setDepth(3);return s}}
window.MenuScene=MenuScene;window.GameScene=GameScene}
/* ===== seg3c.js ===== */
if(window.GameScene){
GameScene.prototype.spawnEntities=function(){const s=this,d=G.data;d.saves.forEach(v=>{v.sprite=s.add.image(v.x,v.y,'save').setDepth(4);s.add.circle(v.x,v.y,56,0x7ff0c0,.12).setDepth(2);s.tweens.add({targets:v.sprite,alpha:{from:.6,to:1},duration:900,yoyo:true,repeat:-1})});s.exitSprite=s.add.image(d.exit.x,d.exit.y,'exit').setDepth(4);s.add.circle(d.exit.x,d.exit.y,46,0x9fe8ff,.12).setDepth(2);s.chestGroup=s.physics.add.staticGroup();d.chests.forEach(c=>{c.sprite=s.chestGroup.create(c.x,c.y,c.opened?'chestOpen':'chest').refreshBody().setDepth(5);c.sprite.ref=c;c.hpBg=s.add.rectangle(c.x-20,c.y-30,40,5,0,.6).setDepth(9).setVisible(false);c.hpBar=s.add.rectangle(c.x-20,c.y-30,40,5,0x6fdc8c).setOrigin(0,.5).setDepth(9).setVisible(false)});s.itemGroup=s.physics.add.group();d.items.forEach(it=>s.makeItemSprite(it));s.enemyGroup=s.physics.add.group();d.enemies.forEach(e=>{const sp=s.enemyGroup.create(e.x,e.y,e.disguise?'save':'enemy_'+e.type);sp.body.setCircle(14);sp.setCollideWorldBounds(true).setDepth(6);if(e.elite&&!e.disguise)sp.setScale(1.35).setTint(0xffd76a);e.sprite=sp;sp.ref=e;e.hpBg=s.add.rectangle(e.x-20,e.y-30,40,5,0,.6).setDepth(9).setVisible(false);e.hpBar=s.add.rectangle(e.x-20,e.y-30,40,5,0xff6b7d).setOrigin(0,.5).setDepth(9).setVisible(false)});s.player=s.physics.add.sprite(d.spawn.x,d.spawn.y,'player'+G.skin);s.player.body.setCircle(13,7,7);s.player.setCollideWorldBounds(true).setDepth(7);G.px=d.spawn.x;G.py=d.spawn.y;G.playerPos.x=d.spawn.x;G.playerPos.y=d.spawn.y;s.aimDot=s.add.circle(0,0,4,0x7ff0c0,.9).setDepth(8);s.bullets=s.physics.add.group({defaultKey:'bullet',maxSize:80});s.eshots=s.physics.add.group({defaultKey:'eshot',maxSize:60});const W=s.walls;s.physics.add.collider(s.player,W);s.physics.add.collider(s.enemyGroup,W);s.physics.add.collider(s.bullets,W,b=>b.disableBody(true,true));s.physics.add.collider(s.eshots,W,b=>b.disableBody(true,true));s.physics.add.collider(s.enemyGroup);s.physics.add.overlap(s.bullets,s.enemyGroup,s.onBulletEnemy,null,s);s.physics.add.overlap(s.bullets,s.chestGroup,s.onBulletChest,null,s);s.physics.add.overlap(s.eshots,s.player,s.onEshotPlayer,null,s);s.physics.add.overlap(s.enemyGroup,s.player,s.onEnemyTouch,null,s)};
GameScene.prototype.makeItemSprite=function(it){const sp=this.itemGroup?this.itemGroup.create(it.x,it.y,'item_'+it.type):this.physics.add.sprite(it.x,it.y,'item_'+it.type);sp.body&&sp.body.setAllowGravity(false);sp.setImmovable(true).setDepth(5);it.sprite=sp;sp.ref=it;this.tweens.add({targets:sp,y:it.y-4,duration:800,yoyo:true,repeat:-1,ease:'Sine.inOut'});return sp};
GameScene.prototype.dropItem=function(x,y,type){const it={x,y,type,sprite:null};G.items.push(it);this.makeItemSprite(it);return it};
GameScene.prototype.openChest=function(r){if(r.opened)return;r.opened=true;r.sprite.setTexture('chestOpen');r.hpBg&&r.hpBg.setVisible(false);r.hpBar&&r.hpBar.setVisible(false);if(typeof sparkFx==='function'){sparkFx(this,r.x,r.y,0xffe08a,14);ringFx(this,r.x,r.y,30,0xffe08a);floatText(this,r.x,r.y-20,'宝箱开启!',0xffe08a)}if(typeof sfx==='function')sfx('clear');const pool=r.rare?['frag','shield','lamp','shoes','frag','shield']:['battery','battery','repair','repair','core','battery'];const cm=G.diff?G.diff.chestMul:1;let n=Math.max(1,(r.rare?3:2)-(Math.random()<cm?0:1));for(let i=0;i<n;i++){const a=Math.PI*2*i/n;this.dropItem(r.x+Math.cos(a)*24,r.y+Math.sin(a)*24,choice(pool))}if(Math.random()<(G.mods.chestBonus||0))this.dropItem(r.x,r.y+30,'battery');if(Math.random()<.18*(G.diff?G.diff.talentMul:1))this.dropItem(r.x,r.y-30,'talent');this.tutEvent&&this.tutEvent('kill')};
GameScene.prototype.hurtChestRef=function(r,d){if(r.opened)return;r.hp-=d;r.sprite.setTint(0xffffff);this.time.delayedCall(70,()=>r.sprite&&r.sprite.clearTint());if(r.hpBar){r.hpBar.setVisible(true);r.hpBg.setVisible(true);r.hpBar.width=40*clamp(r.hp/r.maxhp,0,1)}if(r.hp<=0)this.openChest(r)};
}
/* ===== seg4a.js ===== */
if(window.GameScene){GameScene.prototype.inCone=function(x,y,a,R,h){let dx=x-G.px,dy=y-G.py;return dx*dx+dy*dy<=R*R&&Math.abs(angDiff(Math.atan2(dy,dx),a))<=h};GameScene.prototype.aimCalc=function(){let px=G.px,py=G.py,a=G.aimAngle||0;if(G.mouseSeen&&this.input&&this.input.activePointer){let p=this.input.activePointer.positionToCamera(this.cameras.main);a=Math.atan2(p.y-py,p.x-px)}else{let bd=430,b=null;if(this.enemyGroup)this.enemyGroup.getChildren().forEach(e=>{if(e.dead)return;let d=Math.hypot(e.x-px,e.y-py);if(d<bd){bd=d;b=e}});if(b)a=Math.atan2(b.y-py,b.x-px);else if(G.joy&&G.joy.active&&Math.hypot(G.joy.x,G.joy.y)>.1)a=Math.atan2(G.joy.y,G.joy.x)}G.aimAngle=a;if(this.aimDot)this.aimDot.setPosition(px+Math.cos(a)*30,py+Math.sin(a)*30).setVisible(G.state==='play');return a};GameScene.prototype.spendEnergy=function(c){if(G.energy<c){sfx('empty');setHint('能量不足');return false}G.energy-=c;return true};GameScene.prototype.alertEnemies=function(r){if(!this.enemyGroup)return;let px=G.px,py=G.py;this.enemyGroup.getChildren().forEach(e=>{if(e.dead)return;if(Math.hypot(e.x-px,e.y-py)<=r)e.alert=Math.max(e.alert||0,2)})};GameScene.prototype.doLaser=function(){if(G.state!=='play'||G.cdL>0)return false;if(!this.spendEnergy(8))return false;G.cdL=.17;G.shots++;let a=this.aimCalc(),px=G.px,py=G.py,x=px+Math.cos(a)*19,y=py+Math.sin(a)*19,b=this.bullets.get(x,y);if(!b)return false;b.enableBody(true,x,y,true,true);b.setTexture('bullet').setDepth(8).setRotation(a);if(b.body&&b.body.setCircle)b.body.setCircle(5);this.physics.velocityFromRotation(a,640,b.body.velocity);b.dmg=14*G.mods.atk;b.life=1.15;G.heat+=3.4;sfx('shoot');sparkFx(this,x,y,0x8fe8ff,4);this.alertEnemies(210);tutEvent('attack');return true};GameScene.prototype.doPulse=function(){if(G.state!=='play'||G.cdP>0)return false;if(!this.spendEnergy(30))return false;G.cdP=1.15;G.heat=(G.heat||0)+14;let a=this.aimCalc(),R=175,h=1,px=G.px,py=G.py,d=18*G.mods.atk;ringFx(this,px,py,R,0x7fd0ff);if(this.enemyGroup)this.enemyGroup.getChildren().forEach(e=>{if(!e.dead&&this.inCone(e.x,e.y,a,R,h))this.hurtEnemyRef(e,d,340,1.35)});if(this.chestGroup)this.chestGroup.getChildren().forEach(c=>{if(!c.opened&&c.hp>0&&this.inCone(c.x,c.y,a,R,h))this.hurtChestRef(c,d)});if(this.eshots)this.eshots.getChildren().forEach(s=>{if(s&&s.active&&this.inCone(s.x,s.y,a,R,h)){if(s.disableBody)s.disableBody(true,true);else{s.setActive(false).setVisible(false);if(s.body)s.body.enable=false}}});if(this.cameras&&this.cameras.main)this.cameras.main.shake(120,.006);sfx('pulse');this.alertEnemies(430);tutEvent('attack');return true};GameScene.prototype.doBlade=function(){if(G.state!=='play'||G.cdB>0)return false;if(!this.spendEnergy(12))return false;G.cdB=.42;G.heat=(G.heat||0)+7;let a=this.aimCalc(),R=86,h=.95,px=G.px,py=G.py,d=28*G.mods.atk;ringFx(this,px,py,R,0xffe08a);if(this.enemyGroup)this.enemyGroup.getChildren().forEach(e=>{if(!e.dead&&this.inCone(e.x,e.y,a,R,h))this.hurtEnemyRef(e,d,220,.45)});if(this.chestGroup)this.chestGroup.getChildren().forEach(c=>{if(!c.opened&&c.hp>0&&this.inCone(c.x,c.y,a,R,h))this.hurtChestRef(c,d)});sfx('blade');tutEvent('attack');return true}}
/* ===== seg4b.js ===== */
if(window.GameScene){var _P=GameScene.prototype;
_P.hurtEnemyRef=function(r,d,kx,ky,s){if(!r||r.dead)return;if(r.disguise)this.revealFake(r,0);r.hp-=d;var q=r.sprite;if(q){q.setTint(0xffffff);this.time.delayedCall(80,()=>{if(q.active)r.elite?q.setTint(0xffe066):q.clearTint()})}if(q&&q.body){q.body.velocity.x+=kx||0;q.body.velocity.y+=ky||0}r.stun=Math.max(r.stun||0,s||0);r.alert=3;if(r.hpBg){r.hpBg.setVisible(true);r.hpBar.setVisible(true);r.hpBar.displayWidth=Math.max(0,30*r.hp/r.maxhp)}if(r.hp<=0)this.killEnemy(r)};
_P.revealFake=function(r,a){if(!r)return;r.disguise=false;if(r.sprite)r.sprite.setTexture('enemy_fake');if(a){G.battery=Math.max(0,G.battery-.12);floatText(this,r.sprite.x,r.sprite.y,'假桩反吸 -0.12电','#ff8080');sfx('hurt')}};
_P.killEnemy=function(r){if(!r||r.dead)return;r.dead=true;G.kills++;var q=r.sprite,x=q.x,y=q.y,E=ETYPES[r.type];sparkFx(this,x,y,E.color,12);floatText(this,x,y,'击杀 +'+E.name,'#fff');q.disableBody(true,true);if(r.hpBg)r.hpBg.setVisible(false);if(r.hpBar)r.hpBar.setVisible(false);if(r.type==='thief'&&r.stolen){G.battery=Math.min(5,G.battery+r.stolen);floatText(this,x,y,'偷电返还','#c8a44a');r.stolen=0}if(r.type==='burst'&&!r.exploded){r.exploded=true;var p=G.playerPos;if(dist(p.x,p.y,x,y)<90)this.hurtPlayer(8,.02);this.enemyGroup.getChildren().forEach(e=>{var u=e.ref;if(u&&!u.dead&&e!==q){var dx=e.x-x,dy=e.y-y,dd=Math.hypot(dx,dy)||1;if(dd<90)this.hurtEnemyRef(u,22,dx/dd*180,dy/dd*180,.5)}})}var ty;if(r.elite)ty=choice(['core','shield','lamp','shoes','frag','battery']);else if(Math.random()<.3*G.diff.dropMul)ty=choice(['battery','repair','core']);if(ty)this.dropItem(x,y,ty);var tn=this.itemGroup.getChildren().filter(e=>e.ref&&e.ref.type==='talent').length;if(tn<2&&Math.random()<(r.elite?.25:.04)*G.diff.talentMul)this.dropItem(x,y,'talent');sfx('kill');if(G.tutorial)tutEvent('kill')};
_P.hurtPlayer=function(d,dr){if(G.hurtInvT>0||G.state!=='play')return;if(G.shield>0){G.shield--;G.hurtInvT=.9;floatText(this,this.player.x,this.player.y,'护盾抵挡','#9fd8ff');sfx('shield');return}G.hp-=d;G.battery=Math.max(0,G.battery-(dr||0));G.hurtInvT=.9;var q=this.player;if(q){q.setTint(0xff4d4d);this.time.delayedCall(100,()=>{if(q.active)q.clearTint()})}this.cameras.main.shake(150,.008);sfx('hurt');updateHUD();if(G.hp<=0)doDeath()};
_P.onBulletEnemy=function(b,s){if(!b.active)return;var r=s&&s.ref;if(!r||r.dead)return;var vx=b.body?b.body.velocity.x:0,vy=b.body?b.body.velocity.y:0;b.disableBody(true,true);this.hurtEnemyRef(r,b.dmg||14,vx*.25,vy*.25,0)};
_P.onBulletChest=function(b,s){if(!b.active)return;var r=s&&s.ref;if(!r)return;b.disableBody(true,true);this.hurtChestRef(r,b.dmg||14)};
_P.onEshotPlayer=function(p,s){if(!s.active)return;s.disableBody(true,true);this.hurtPlayer(s.dmg||6,.01)};
_P.onEnemyTouch=function(p,s){var r=s&&s.ref;if(!r||r.dead)return;if(r.disguise&&dist(p.x,p.y,s.x,s.y)<46){this.revealFake(r,true);this.hurtPlayer(6,0);return}if(r.type==='thief'&&!r.stolen){r.stolen=.1;G.battery=Math.max(0,G.battery-.1);floatText(this,s.x,s.y,'偷电 -0.1','#c8a44a');r.alert=3}this.hurtPlayer(r.dmg,r.drain);if(s.body){var dx=s.x-p.x,dy=s.y-p.y,dd=Math.hypot(dx,dy)||1;s.body.velocity.x=dx/dd*160;s.body.velocity.y=dy/dd*160}};
_P.spawnEshot=function(r){if(!r||!r.sprite)return;var s=this.eshots.get(r.sprite.x,r.sprite.y);if(!s)return;s.enableBody(true,r.sprite.x,r.sprite.y,true,true);s.setTexture('eshot');s.dmg=r.dmg;s.life=3.5;s.setDepth(8);var dx=G.playerPos.x-r.sprite.x,dy=G.playerPos.y-r.sprite.y,dd=Math.hypot(dx,dy)||1;s.body.velocity.x=dx/dd*180;s.body.velocity.y=dy/dd*180};}
/* ===== seg4c.js ===== */
if(window.GameScene){GameScene.prototype.enemyAI=function(ref,dt){var s=ref.sprite;if(!s||!s.active||ref.dead)return;var M=Math,px=G.px,py=G.py,f=G.focus|0,md=G.mods||{},rng=[430,340,260][f]*(md.lightRange||1),ha=[.32,.55,.85][f],t=G.tide,act=t&&(t.phase===2||t.phase==="active"),d=M.hypot(s.x-px,s.y-py),lit=G.lightOn&&!act&&d<rng&&M.abs(angDiff(M.atan2(s.y-py,s.x-px),G.aimAngle))<ha;if(lit)ref.litT=(ref.litT||0)+dt;else ref.litT=M.max(0,(ref.litT||0)-2*dt);var fc=(ref.frozenCd||0)-dt;ref.frozenCd=fc>0?fc:0;if(ref.litT>=2){ref.litT=0;ref.stun=M.max(ref.stun||0,1.2);if(ref.frozenCd<=0){floatText(this,s.x,s.y-30,"僵住","#bff");ref.frozenCd=3;}}var bar=function(){if(ref.hpBg){ref.hpBg.x=s.x-20;ref.hpBg.y=s.y-26;}if(ref.hpBar){ref.hpBar.x=s.x-20;ref.hpBar.y=s.y-26;ref.hpBar.width=40*clamp(ref.hp/ref.maxhp,0,1);}};var v=s.body&&s.body.velocity;ref.x=s.x;ref.y=s.y;if((ref.stun||0)>0){ref.stun-=dt;if(v){v.x*=.8;v.y*=.8;}bar();return;}var tx=px,ty=py,sp=ref.spd,flee=false,stop=false,dirDash=false,wp=function(k){var h=ref.home||{x:ref.x,y:ref.y},w=ref.wp;if(!w||M.hypot(s.x-w.x,s.y-w.y)<18){ref.wp=w={x:h.x+rand(-70,70),y:h.y+rand(-70,70)};}tx=w.x;ty=w.y;sp*=k;};switch(ref.type){case"chaser":if(d>560&&(ref.alert||0)<=0)wp(.6);break;case"patrol":if(d<380||(ref.alert||0)>0)break;wp(.7);break;case"lightshy":if(lit||(G.lightOn&&d<rng*.75)){flee=true;sp*=1.15;}else if(d<440)sp*=1.3;else{var h=ref.home||{x:s.x,y:s.y};tx=h.x;ty=h.y;sp*=.5;}break;case"spitter":if(d<260)flee=true;else if(d<=340)stop=true;ref.shootT=(ref.shootT===undefined?1:ref.shootT)-dt;if(ref.shootT<=0&&d<450&&((ref.alert||0)>0||d<320)){this.spawnEshot(ref);ref.shootT=ref.elite?2.6:3.2;}break;case"dasher":{var ds=ref.dashState||0;if(ds==0){if(d<300){ref.dashState=1;ref.dashT=.45;ref.dashA=M.atan2(py-s.y,px-s.x);sp*=.2;}break;}if(ds==1){ref.dashT-=dt;sp*=.2;s.alpha=.4+.6*M.abs(M.sin(G.time*30));if(ref.dashT<=0){ref.dashState=2;ref.dashT=.32;s.alpha=1;}break;}if(ds==2){ref.dashT-=dt;dirDash=true;sp=340;if(ref.dashT<=0){ref.dashState=3;ref.dashT=1.6;}break;}ref.dashT-=dt;sp*=.5;if(ref.dashT<=0){ref.dashState=0;ref.dashT=0;s.alpha=1;}break;}case"burst":if(d<110){G.battery=M.max(0,G.battery-(ref.drain||0)*dt);ref.drainFxT=(ref.drainFxT||0)-dt;if(ref.drainFxT<=0){floatText(this,s.x,s.y-30,"吸电","#fa6");ref.drainFxT=.8;}}break;case"moth":if(G.lightOn){var cx=px+M.cos(G.aimAngle)*110,cy=py+M.sin(G.aimAngle)*110;ref.phase=(ref.phase||0)+2.4*dt;tx=cx+M.cos(ref.phase)*70;ty=cy+M.sin(ref.phase)*70;sp*=1.4;if(d<430)G.battery=M.max(0,G.battery-.005*dt);}else sp*=.8;break;case"fake":if(ref.disguise){stop=true;if(d<46){this.revealFake(ref,true);ref.disguise=false;this.hurtPlayer(6,0);}}break;case"thief":if(ref.stolen){flee=true;sp*=1.1;if(d>520)stop=true;}break;}if(!stop&&!dirDash&&lit&&(ref.fear||0)>.3&&ref.type!=="lightshy"&&ref.type!=="moth"){flee=true;sp*=.9;}ref.alert=M.max(0,(ref.alert||0)-dt);if(d<300&&!(ref.type==="fake"&&ref.disguise))ref.alert=M.max(ref.alert,1);var ang=M.atan2(ty-s.y,tx-s.x)+(flee?M.PI:0);if(dirDash)ang=ref.dashA;if(stop)sp=0;var vx=M.cos(ang)*sp,vy=M.sin(ang)*sp,k=M.min(1,dt*6);if(v){if(dirDash){v.x=vx;v.y=vy;}else{v.x+=(vx-v.x)*k;v.y+=(vy-v.y)*k;}}else{s.x+=vx*dt;s.y+=vy*dt;}if(!(ref.type==="fake"&&ref.disguise))s.rotation=ang;ref.x=s.x;ref.y=s.y;bar();};}
/* ===== seg4d.js ===== */
if(window.GameScene){GameScene.prototype.update=function(time,delta){let dt=Math.min(delta/1000,.05),G=window.G;if(G.state!=='play'||!this.player){if(this.player)this.player.setVelocity(0,0);return}G.time=(G.time||0)+dt;G.cdL=Math.max(0,(G.cdL||0)-dt);G.cdP=Math.max(0,(G.cdP||0)-dt);G.cdB=Math.max(0,(G.cdB||0)-dt);G.hurtInvT=Math.max(0,(G.hurtInvT||0)-dt);G.inv.shoes=Math.max(0,(G.inv.shoes||0)-dt);let k=this.keysWASD||{},c=this.cursors||{},dx=((k.D&&k.D.isDown)||(c.right&&c.right.isDown)?1:0)-((k.A&&k.A.isDown)||(c.left&&c.left.isDown)?1:0),dy=((k.S&&k.S.isDown)||(c.down&&c.down.isDown)?1:0)-((k.W&&k.W.isDown)||(c.up&&c.up.isDown)?1:0);if(!dx&&!dy&&G.joy&&G.joy.active){dx=G.joy.x||0;dy=G.joy.y||0}let raw=Math.hypot(dx,dy),moving=raw>.1;if(moving){dx/=raw;dy/=raw}else{dx=0;dy=0}let m=G.mods||{},sp=168*(m.speed||1)*(G.inv.shoes>0?1.35:1);this.player.setVelocity(dx*sp,dy*sp);G.battery-=(moving?.006:.002)*dt*(m.moveDrain||1);if(G.tutorial&&moving){G.tutMoveDist=(G.tutMoveDist||0)+sp*dt;if(G.tutMoveDist>90){G.tutMoveDist=0;if(typeof tutEvent==='function')tutEvent('move')}}if(G.lightOn&&!(G.tide&&G.tide.phase==='active'))G.battery-=([.006,.010,.016][G.focus]||.006)*Math.pow(.85,G.inv.lamp||0)*dt;G.heat=(G.heat||0)+(G.lightOn?(5+(G.focus||0)*2.6):-14)*dt;G.heat=Math.max(0,Math.min(100,G.heat));if(G.heat>=100&&!G.overheated){G.overheated=true;G.lightOn=false;if(typeof floatText==='function')floatText(this,this.player.x,this.player.y-20,'过热','#ff6b6b');if(typeof sfx==='function')sfx('over')}if(G.overheated&&G.heat<40){G.overheated=false;if(typeof setHint==='function')setHint('过热恢复')}G.energy=Math.min(100,(G.energy||0)+4*(m.energyRegen||1)*dt);if(typeof this.aimCalc==='function')this.aimCalc();let a=G.aimAngle||0;this.player.setFlipX(Math.cos(a)<0);this.player.rotation=a*.12;if(this.enemyGroup&&typeof this.enemyAI==='function')this.enemyGroup.getChildren().forEach(e=>{if(e.active)this.enemyAI(e,dt)});[this.bullets,this.eshots].forEach(g=>{if(g&&g.getChildren)g.getChildren().forEach(o=>{if(o.active&&o.life!=null){o.life-=dt;if(o.life<=0){if(o.disableBody)o.disableBody(true,true);else o.destroy()}}})});if(typeof this.checkPickups==='function')this.checkPickups();if(typeof this.updateSystems==='function')this.updateSystems();if(typeof this.updateDarkness==='function')this.updateDarkness();G.px=this.player.x;G.py=this.player.y;if(G.playerPos){G.playerPos.x=G.px;G.playerPos.y=G.py}G.hintT=(G.hintT||0)-dt;if(G.hintT<=0){let h=typeof el==='function'?el('hint'):document.getElementById('hint');if(h&&h.style.display!=='none')h.style.display='none'}this.hudT=(this.hudT||0)+dt;if(this.hudT>=.12){this.hudT=0;if(typeof updateHUD==='function')updateHUD()}if(G.battery<=0||G.hp<=0){G.battery=Math.max(0,G.battery);if(typeof doDeath==='function')doDeath()}}}
/* ===== seg5a.js ===== */
if(window.GameScene){
GameScene.prototype.updateSystems=function(dt){
var p=this.player,B=setBanner,H=setHint,F=floatText,S=sfx,Q=dist,D=G.diff,M=Math,i,s,e,k,r,x,y,tp,d,ex;
if(!G.tutorial){var t=G.tide;
if(t.phase==='idle'){t.next-=dt;if(t.next<=0){t.phase='warn';t.t=6;B('断电潮');S('warn')}}
else if(t.phase==='warn'){t.t-=dt;B('断电 '+M.ceil(t.t));if(t.t<=0){t.phase='active';t.t=D.tideDur;S('tide');B('失效')}}
else{t.t-=dt;B('断电 '+M.ceil(t.t));var sh=0;for(i=0;i<G.saves.length;i++){s=G.saves[i];if(Q(p.x,p.y,s.x,s.y)<70){sh=1;break}}if(!sh)G.battery=M.max(0,G.battery-.004*dt);if(t.t<=0){t.phase='idle';t.next=D.tideNext;B('');H('电稳')}}}
G.charging=false;
var sv=this.data.saves||[];
for(i=0;i<sv.length;i++){s=sv[i];if(Q(p.x,p.y,s.x,s.y)<56){
if(!s.active){s.active=true;G.respawn={x:s.x,y:s.y};F(this,s.x,s.y,'激活','#8fb');S('save')}
if(s.uses<=0){if(!s.ht||G.time-s.ht>1.5){s.ht=G.time;H('耗尽')}}
else if(G.lightOn){if(!s.ht||G.time-s.ht>1.5){s.ht=G.time;H('关灯')}}
else{G.battery=M.min(BATT_MAX,G.battery+.25*dt);G.hp=M.min(G.hpMax,G.hp+6*dt);G.energy=M.min(100,G.energy+20*dt);s.acc+=.25*dt;G.charging=true;tutEvent('charge');
if(s.acc>=1.5){s.acc-=1.5;s.uses--;F(this,s.x,s.y,'剩'+s.uses,'#8fb');S('charge')}
for(var j=0;j<G.enemies.length;j++){e=G.enemies[j];if(!e.dead&&Q(p.x,p.y,e.x,e.y)<820)e.alert=1}}
}}
ex=this.data.exit;d=Q(p.x,p.y,ex.x,ex.y);
if(G.tutorial&&d<90)tutEvent('exit');
if(d<74){
if(G.lightOn){G.chargeT=M.max(0,G.chargeT-dt*.5);H('关灯')}
else if(G.battery>.30){G.chargeT=M.min(1,G.chargeT+dt/5);G.battery=M.max(.30,G.battery-.26*dt);H('输电'+M.round(G.chargeT*100)+'%');if(G.chargeT>=1||G.battery<=.3005){finishWin();return}}
else H('电少');
}else G.chargeT=M.max(0,G.chargeT-dt*.5);
G.spawnT+=dt;
if(G.spawnT>=25){G.spawnT=0;if(G.items.length<8&&rand()<.3*D.dropMul){for(k=0;k<8;k++){r=choice(this.data.rooms);x=r.x+rand()*r.w;y=r.y+rand()*r.h;if(Q(p.x,p.y,x,y)>200){tp=choice(Object.keys(ITEM_DEFS));if(tp==='frag'&&rand()<.65)tp='battery';this.dropItem(x,y,tp);break}}}}
if(!G.allClearGiven){var ac=1;for(i=0;i<G.enemies.length;i++)if(!G.enemies[i].dead){ac=0;break}if(ac){G.allClearGiven=true;G.battery=M.min(BATT_MAX,G.battery+.05);G.energy=M.min(100,G.energy+12);F(this,p.x,p.y,'清','#fe8');S('clear')}}
};
GameScene.prototype.checkPickups=function(){var p=this.player;for(var i=G.items.length-1;i>=0;i--){var it=G.items[i],sp=it.sprite;if(sp&&dist(p.x,p.y,sp.x,sp.y)<30){this.applyItemRef(it);if(sp.destroy)sp.destroy();G.items.splice(i,1)}}};
GameScene.prototype.applyItemRef=function(it){
var t=it.type,p=this.player;
if(t==='battery')G.battery=Math.min(BATT_MAX,G.battery+.8);
else if(t==='repair')G.hp=Math.min(G.hpMax,G.hp+35);
else if(t==='core')G.energy=Math.min(100,G.energy+40);
else if(t==='shield')G.shield=1;
else if(t==='shoes')G.inv.shoes=8;
else if(t==='lamp')G.inv.lamp=Math.min(3,(G.inv.lamp||0)+1);
else if(t==='frag'){G.frag++;if(G.frag>=3){G.frag-=3;for(var i=0;i<SKINS.length;i++)if(G.unlocked.indexOf(i)<0){G.unlocked.push(i);setHint('解锁 '+SKINS[i].name);break}buildWardrobe();saveProgress()}}
else if(t==='talent')showTalentChoice(null);
var d=ITEM_DEFS[t]||{};floatText(this,p.x,p.y,d.txt||d.name||t,d.color||'#fff');sfx('pick');updateHUD();
};
}
/* ===== seg5b.js ===== */
if(window.GameScene){GameScene.prototype.updateDarkness=function(){var rt=this.darkRT,p=this.player;if(!rt||!p)return;var w=this.scale.width,h=this.scale.height;if(rt.width!==w||rt.height!==h){try{rt.resize(w,h)}catch(e){}}var cam=this.cameras.main,sx=p.x-cam.scrollX,sy=p.y-cam.scrollY;var T=G.tide&&G.tide.active,a=T?.97:G.lightOn?.88:.96;if(G.lightOn&&G.battery<1.2&&Math.random()<.25)a=.94;rt.clear();rt.fill(0x03050c,a);var gi=this.glowImg,gr=0;if(gi){gr=T?44:G.lightOn?92:(G.mods.nvR||0);if(gr>0){gi.setPosition(sx,sy);gi.setScale(gr*2/256);gi.setAlpha(G.lightOn?.95:(G.mods.nvA||0)+.25);try{rt.erase(gi)}catch(e){}}}if(G.lightOn&&!T){var f=G.focus||0,rng=[430,340,260][f]*(G.mods.lightRange||1),fan=this.fanImg;if(fan){fan.setPosition(sx,sy);fan.setRotation(G.aimAngle||0);fan.setScale(rng/256,rng/256*[.42,.68,1][f]);fan.setAlpha(.92);try{rt.erase(fan)}catch(e){}}}var L=G.level;if(L&&gi&&gr>0){var list=[];if(L.saves)for(var i=0;i<L.saves.length;i++)list.push(L.saves[i]);if(L.exit)list.push(L.exit);for(var k=0;k<list.length;k++){var o=list[k],ox=o.x-cam.scrollX,oy=o.y-cam.scrollY;if(ox>-80&&ox<w+80&&oy>-80&&oy<h+80){gi.setPosition(ox,oy);gi.setScale(70*2/256);gi.setAlpha(.5);try{rt.erase(gi)}catch(e){}}}}G.darkAlpha=a}}
function tutEvent(n){if(!G.tutorial)return;var s=TUT_STEPS[G.tutStep];if(s&&s.task===n){setHint('✅ 完成');if(typeof tutNext==='function')tutNext()}}
function doDeath(){var p=G.scene&&G.scene.player;if(G.tutorial){G.hp=G.hpMax;G.battery=Math.max(G.battery,2);var s=G.level&&G.level.spawn;if(p&&s){p.setPosition(s.x,s.y);p.body&&p.body.setVelocity(0,0)}if(s){G.px=s.x;G.py=s.y}return}G.deaths++;sfx('die');if(G.respawn){G.hp=G.hpMax;G.energy=100;G.battery=Math.max(G.battery,1.2);G.heat=0;G.overheated=false;G.chargeT=0;if(p){p.setPosition(G.respawn.x,G.respawn.y);p.body&&p.body.setVelocity(0,0)}G.px=G.respawn.x;G.py=G.respawn.y;setHint('复活于保存点');updateHUD();return}G.state='dead';showResult(false)}
function finishWin(){if(G.state!=='play')return;if(G.tutorial){if(typeof tutFinish==='function')tutFinish();return}var lv=(G.level&&G.level.diff&&G.level.diff.level)||(typeof G.level==='number'?G.level:1);G.state='win';G.lightOn=false;sfx('win');G.bestLevel=Math.max(G.bestLevel,lv+1);saveProgress();try{localStorage.setItem('yudian_best',String(Math.max(G.battery,0)))}catch(e){}showResult(true)}
/* ===== seg5c.js ===== */
function _S(i,d){let e=el(i);e&&(e.style.display=d)}function startLevel(n,t){n=Math.max(0,n|0);t=!!t;let g=G;g.level=n;g.tutorial=t;g.diff=diffFor(n);applyMods();g.battery=5;g.hp=g.hpMax;g.energy=100;g.heat=0;g.overheated=false;g.lightOn=true;g.focus=1;g.cdL=g.cdP=g.cdB=0;g.chargeT=0;g.shield=0;g.inv={shoes:0,lamp:0};g.respawn=null;g.allClearGiven=false;g.spawnT=0;g.time=0;g.tutMoveDist=0;g.tide={phase:'idle',t:0,next:g.diff.tideNext};g.data=genLevelData(n);g.chests=g.data.chests;g.enemies=g.data.enemies;g.items=g.data.items;g.saves=g.data.saves;g.px=g.data.spawn.x;g.py=g.data.spawn.y;g.playerPos={x:g.px,y:g.py};g.state='play';['menu','wardrobe','talent','result'].forEach(i=>_S(i,'none'));_S('hud','block');let T=('ontouchstart'in window)||((navigator.maxTouchPoints||0)>0);document.body.classList.toggle('touch',T);_S('touchBtns',T?'flex':'none');_S('joyBase',T?'block':'none');_S('wardrobeBtn','block');setBanner('');setHint(t?'教程关:按卡片提示操作':'第'+n+'关 · 找到出口,关灯输电');if(n>=1)g.bestLevel=Math.max(g.bestLevel||0,n);saveProgress();updateHUD();if(g.game&&g.phaserOk)try{let s=g.game.scene.getScene('GameScene');if(s&&s.scene.isActive())s.scene.restart({level:n,tutorial:t});else{g.game.scene.stop('MenuScene');g.game.scene.start('GameScene',{level:n,tutorial:t})}}catch(e){}return g.diff}function nextLevel(){startLevel(G.level+1,false)}function startTutorialLevel(){startLevel(0,true)}function _fire(k,c,d){let g=G;if(g.state!=='play')return false;let s=g.scene;if(s&&s.player&&s['do'+k])return s['do'+k]();let K=k[0];if(g['cd'+K]>0||g.energy<c)return false;g.energy-=c;g['cd'+K]=d;g.shots++;tutEvent('attack');return true}function fireLaser(){return _fire('Laser',8,.17)}function firePulse(){return _fire('Pulse',30,1.15)}function fireBlade(){return _fire('Blade',12,.42)}function movePlayer(dx,dy,dt){dt=dt||.5;let g=G,x=g.px+dx*168*dt,y=g.py+dy*168*dt;if(g.scene&&g.scene.player)g.scene.player.setPosition(x,y);g.px=x;g.py=y;g.playerPos={x,y};g.battery=Math.max(0,g.battery-.006*dt);tutEvent('move');return{x,y}}function bootGame(){loadProgress();bindDOM();buildWardrobe();if(typeof initJoystick==='function')initJoystick();showMenu();updateHUD();let clr=()=>{let j=G.joy;if(j){j.x=0;j.y=0;j.active=false}let k=el('joyKnob');k&&(k.style.transform='');let p=G.scene&&G.scene.player;p&&p.body&&p.body.setVelocity(0,0)};window.addEventListener('blur',clr);document.addEventListener('visibilitychange',()=>{if(document.hidden)clr()});try{if(window.Phaser&&MenuScene&&GameScene){G.game=new Phaser.Game({type:Phaser.AUTO,parent:'game',backgroundColor:'#05070a',scale:{mode:Phaser.Scale.RESIZE,width:'100%',height:'100%'},physics:{default:'arcade',arcade:{gravity:{x:0,y:0}}},scene:[MenuScene,GameScene],fps:{target:60},disableContextMenu:true});G.phaserOk=true;}}catch(e){G.phaserOk=false}}window.__game={get state(){return G.tutorial&&G.state==='play'?'tutorial':G.state},get level(){return G.level},get player(){return{x:G.px,y:G.py,sprite:G.scene?G.scene.player:null}},get talents(){return G.talents},get chests(){return G.chests},get enemies(){return G.enemies},get items(){return G.items},get battery(){return G.battery},get hp(){return G.hp},get energy(){return G.energy},get lightOn(){return G.lightOn},get phaserOk(){return G.phaserOk},G,startLevel,nextLevel,fireLaser,firePulse,fireBlade,openWardrobe,closeWardrobe,showTalentChoice,showMenu,startFlow,toggleLight,cycleFocus,movePlayer,genLevelData,diffFor,doDeath,finishWin};/* boot deferred */
/* ===== segfix1.js ===== */
var GRID=4;window.G=G;G.SKINS=SKINS;(function(){var K=['chaser','patrol','lightshy','spitter','dasher','burst','moth','fake','thief'];for(var i=0;i<ETYPES.length;i++){var e=ETYPES[i];e.cn=e.name;e.name=K[i];ETYPES[K[i]]=e}})();
(function(){var s=document.createElement('style');s.textContent='.talentCard .ticon{font-size:44px}.talentCard .tnm{font-weight:700}.talentCard .tds{font-size:12px;color:#bbb;text-align:center}.talentCard .tlv{color:#8fd3ff;font-size:13px}#tutDots .dot{width:8px;height:8px;border-radius:50%;background:#25454f;display:block}#tutDots .dot.on{background:#3ef;box-shadow:0 0 8px #3ef}#tutorial{z-index:45}';(document.head||document.body).appendChild(s)})();
setBanner=function(t){var b=el('banner');if(!b)return;if(!t){b.style.display='none';G.bannerT=null;return}b.textContent=t;b.style.display='block';G.bannerT=t};
var _diffFor0=diffFor;diffFor=function(n){var d=_diffFor0(Math.max(1,n|0));d.level=n;d.protected=n<=5;return d};
var _gen0=genLevelData;genLevelData=function(level){var d=_gen0(level);if(!level){d.exit={x:d.spawn.x+200,y:d.spawn.y};if(d.saves[0]){d.saves[0].x=d.spawn.x-150;d.saves[0].y=d.spawn.y}if(d.chests[0]){d.chests[0].x=d.spawn.x+110;d.chests[0].y=d.spawn.y+60}}return d};
var _cn=function(c){if(typeof c==='number')return c;if(typeof c==='string'&&c.charAt(0)==='#')return parseInt(c.slice(1),16)||0;return 0xffffff};
var _cc=function(c){return typeof c==='number'?'#'+('00000'+c.toString(16)).slice(-6):(c||'#ffffff')};
floatText=function(sc,x,y,t,c){if(!sc||!sc.add)return;var s=sc.add.text(x,y,String(t),{fontFamily:'monospace',fontSize:'15px',color:_cc(c==null?0xffffff:c)}).setOrigin(.5).setDepth(999);sc.tweens.add({targets:s,y:y-40,alpha:0,duration:800,onComplete:function(){s.destroy()}})};
ringFx=function(sc,x,y,r,c){if(!sc||!sc.add)return;var g=sc.add.circle(x,y,Math.max(2,r*.2)).setStrokeStyle(3,_cn(c==null?0xffffff:c)).setDepth(900);sc.tweens.add({targets:g,scale:5,alpha:0,duration:320,onComplete:function(){g.destroy()}})};
sparkFx=function(sc,x,y,c,n){if(!sc||!sc.add)return;n=n||8;for(var i=0;i<n;i++){var a=Math.random()*6.283,d=18+Math.random()*32,s=sc.add.circle(x,y,2+Math.random()*2,_cn(c==null?0xffffff:c)).setDepth(900);sc.tweens.add({targets:s,x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,alpha:0,duration:300+Math.random()*200,onComplete:(function(o){return function(){o.destroy()}})(s)})}};
/* ===== segfix2a.js ===== */
if(window.GameScene){GameScene.prototype.aimCalc=function(){var a=G.aimAngle||0,p=this.input.activePointer,w,e,b=null,bd=430,d,dx,dy;if(G.mouseSeen&&p&&p.positionToCamera){w=p.positionToCamera(this.cameras.main);if(w){dx=w.x-G.px;dy=w.y-G.py;if(dx||dy)a=Math.atan2(dy,dx)}}else{G.enemies.forEach(function(en){if(en.dead||!en.sprite||!en.sprite.active)return;dx=en.sprite.x-G.px;dy=en.sprite.y-G.py;d=Math.hypot(dx,dy);if(d<bd){bd=d;b=en}});if(b){a=Math.atan2(b.sprite.y-G.py,b.sprite.x-G.px)}else if(G.joy.active)a=Math.atan2(G.joy.y,G.joy.x)}G.aimAngle=a;if(this.aimDot){this.aimDot.setPosition(G.px+Math.cos(a)*30,G.py+Math.sin(a)*30);this.aimDot.setVisible(true);this.aimDot.rotation=a}return a};GameScene.prototype.alertEnemies=function(r){var s=this;G.enemies.forEach(function(e){if(!e.dead&&e.sprite&&e.sprite.active&&Math.hypot(e.sprite.x-G.px,e.sprite.y-G.py)<=r)e.alert=Math.max(e.alert||0,2)})};GameScene.prototype.doPulse=function(){if(G.state!=='play'||G.cdP>0||!this.spendEnergy(30))return false;G.cdP=1.15;G.heat+=14;G.shots++;var a=this.aimCalc(),R=175,H=1,S=this;ringFx(this,G.px,G.py,R,'#7fd0ff');G.enemies.forEach(function(e){if(e.dead||!e.sprite||!e.sprite.active)return;var dx=e.sprite.x-G.px,dy=e.sprite.y-G.py,d=Math.hypot(dx,dy);if(d<=R&&Math.abs(angDiff(Math.atan2(dy,dx),a))<=H){if(d<1)d=1;S.hurtEnemyRef(e,18*G.mods.atk,dx/d*340,dy/d*340,1.35)}});G.chests.forEach(function(c){if(c.opened||!c.sprite||!c.sprite.active)return;var dx=c.sprite.x-G.px,dy=c.sprite.y-G.py,d=Math.hypot(dx,dy);if(d<=R&&Math.abs(angDiff(Math.atan2(dy,dx),a))<=H)S.hurtChestRef(c,18*G.mods.atk)});if(this.eshots)this.eshots.getChildren().forEach(function(s){if(!s.active)return;var dx=s.x-G.px,dy=s.y-G.py,d=Math.hypot(dx,dy);if(d<=R&&Math.abs(angDiff(Math.atan2(dy,dx),a))<=H)s.disableBody(true,true)});this.cameras.main.shake(120,.006);sfx('pulse');this.alertEnemies(430);G.tutorial&&tutEvent('attack');return true};GameScene.prototype.doBlade=function(){if(G.state!=='play'||G.cdB>0||!this.spendEnergy(12))return false;G.cdB=.42;G.heat+=7;G.shots++;var a=this.aimCalc(),R=86,H=.95,S=this;ringFx(this,G.px,G.py,R,'#ffe08a');G.enemies.forEach(function(e){if(e.dead||!e.sprite||!e.sprite.active)return;var dx=e.sprite.x-G.px,dy=e.sprite.y-G.py,d=Math.hypot(dx,dy);if(d<=R&&Math.abs(angDiff(Math.atan2(dy,dx),a))<=H){if(d<1)d=1;S.hurtEnemyRef(e,28*G.mods.atk,dx/d*220,dy/d*220,.45)}});G.chests.forEach(function(c){if(c.opened||!c.sprite||!c.sprite.active)return;var dx=c.sprite.x-G.px,dy=c.sprite.y-G.py,d=Math.hypot(dx,dy);if(d<=R&&Math.abs(angDiff(Math.atan2(dy,dx),a))<=H)S.hurtChestRef(c,28*G.mods.atk)});if(this.eshots)this.eshots.getChildren().forEach(function(s){if(!s.active)return;var dx=s.x-G.px,dy=s.y-G.py,d=Math.hypot(dx,dy);if(d<=R&&Math.abs(angDiff(Math.atan2(dy,dx),a))<=H)s.disableBody(true,true)});this.cameras.main.shake(90,.004);sfx('blade');this.alertEnemies(330);G.tutorial&&tutEvent('attack');return true};GameScene.prototype.tutEvent=function(n){tutEvent(n)}}
/* ===== segfix2b.js ===== */
if(window.GameScene){GameScene.prototype.update=function(time,delta){const dt=Math.min(delta/1000,.05);if(G.state!=='play'||!this.player){if(this.player)this.player.setVelocity(0,0);return}G.time+=dt;['cdL','cdP','cdB','hurtInvT'].forEach(k=>{if(G[k]>0)G[k]=Math.max(0,G[k]-dt)});if(G.inv&&G.inv.shoes>0)G.inv.shoes=Math.max(0,G.inv.shoes-dt);let dx=0,dy=0;const K=this.keysWASD||{},C=this.cursors||{};if((K.A&&K.A.isDown)||(C.left&&C.left.isDown))dx-=1;if((K.D&&K.D.isDown)||(C.right&&C.right.isDown))dx+=1;if((K.W&&K.W.isDown)||(C.up&&C.up.isDown))dy-=1;if((K.S&&K.S.isDown)||(C.down&&C.down.isDown))dy+=1;if(!dx&&!dy&&G.joy&&G.joy.active){dx=G.joy.x;dy=G.joy.y}const m=Math.hypot(dx,dy);if(m>0){dx/=m;dy/=m}const sp=168*(G.mods.speed||1)*(G.inv&&G.inv.shoes>0?1.35:1);this.player.setVelocity(dx*sp,dy*sp);const moving=m>0;G.battery-=(moving?.006:.002)*dt*(G.mods.moveDrain||1);if(moving){G.tutMoveDist=(G.tutMoveDist||0)+sp*dt;if(G.tutMoveDist>90){G.tutMoveDist=0;tutEvent('move')}}if(G.lightOn&&G.tide.phase!=='active'){G.battery-=[.006,.010,.016][G.focus]*Math.pow(.85,G.inv&&G.inv.lamp||0)*dt;G.heat=clamp(G.heat+(5+G.focus*2.6)*dt,0,100);if(G.heat>=100&&!G.overheated){G.overheated=true;G.lightOn=false;floatText(this,this.player.x,this.player.y-22,'过热','#ff6b6b');sfx('over')}}else{G.heat=clamp(G.heat-14*dt,0,100)}if(G.overheated&&G.heat<40){G.overheated=false;setHint('灯光已恢复')}G.energy=Math.min(100,G.energy+4*(G.mods.energyRegen||1)*dt);this.aimCalc();this.player.setFlipX(Math.cos(G.aimAngle)<0);this.player.rotation=G.aimAngle*.12;(G.enemies||[]).forEach(r=>{if(!r.dead)this.enemyAI(r,dt)});const ex=a=>{if(a&&a.children)a.getChildren().forEach(o=>{if(o&&o.active&&typeof o.life==='number'){o.life-=dt;if(o.life<=0){if(o.disableBody)o.disableBody(true,true);else o.setActive(false).setVisible(false)}}})};ex(this.bullets);ex(this.eshots);this.checkPickups();this.updateSystems(dt);this.updateDarkness();G.px=this.player.x;G.py=this.player.y;if(G.playerPos){G.playerPos.x=G.px;G.playerPos.y=G.py}if(G.hintT>0){G.hintT-=dt;if(G.hintT<=0){const h=el('hint');if(h)h.style.display='none'}}this.hudT=(this.hudT||0)+dt;if(this.hudT>=.12){this.hudT=0;updateHUD()}if(G.battery<=0||G.hp<=0){G.battery=Math.max(0,G.battery);doDeath()}};}
/* ===== segfix2c.js ===== */
if(window.GameScene){GameScene.prototype.updateSystems=function(dt){const G=window.G,p=this.player;if(!p)return;G.charging=false;const d=G.diff,sv=G.saves||(G.data&&G.data.saves)||[];if(!G.tutorial){const T=G.tide;if(T.phase==='idle'){T.next-=dt;if(T.next<=0){T.phase='warn';T.t=6;setBanner('⚠ 断电潮 6s 后来袭');sfx('warn');}}else if(T.phase==='warn'){T.t-=dt;setBanner('⚠ 断电潮 '+Math.ceil(T.t)+'s 后来袭');if(T.t<=0){T.phase='active';T.t=d.tideDur;sfx('tide');setBanner('◼ 断电潮进行中 手电失效');}}else{T.t-=dt;setBanner('◼ 断电潮进行中 '+Math.ceil(T.t)+'s');let sh=false;for(const s of sv)if(s.active&&dist(p.x,p.y,s.x,s.y)<70){sh=true;break;}if(!sh)G.battery=Math.max(0,G.battery-.004*dt);if(T.t<=0){T.phase='idle';T.t=d.tideNext;setBanner('');setHint('电力恢复');}}}for(const s of sv){if(dist(p.x,p.y,s.x,s.y)<56){if(!s.active){s.active=true;G.respawn={x:s.x,y:s.y};floatText(this,s.x,s.y,'保存点已激活','#7fff9f');sfx('save');}if(s.uses<=0){if(!this._uT||G.time-this._uT>1){this._uT=G.time;setHint('充电桩已耗尽');}}else if(G.lightOn){if(!this._lT||G.time-this._lT>1){this._lT=G.time;setHint('关灯才能充电');}}else{G.battery=Math.min(BATT_MAX,G.battery+.25*dt);G.hp=Math.min(G.hpMax,G.hp+6*dt);G.energy=Math.min(100,G.energy+20*dt);s.acc=(s.acc||0)+.25*dt;G.charging=true;if(G.tutorial)tutEvent('charge');if(s.acc>=1.5){s.acc-=1.5;s.uses--;floatText(this,s.x,s.y,'+1电','#ffd86a');sfx('charge');}for(const e of G.enemies)if(!e.dead&&dist(e.x,e.y,s.x,s.y)<820)e.alert=Math.max(e.alert||0,1.5);}}}const ex=G.data&&G.data.exit;if(ex){const dd=dist(p.x,p.y,ex.x,ex.y);if(G.tutorial&&dd<90)tutEvent('exit');if(dd<74){if(G.lightOn){if(!this._eT||G.time-this._eT>1){this._eT=G.time;setHint('关灯输电开门');}G.chargeT=Math.max(0,(G.chargeT||0)-dt*.5);}else if(G.battery>.30){G.chargeT=Math.min(1,(G.chargeT||0)+dt/5);G.battery=Math.max(.30,G.battery-.26*dt);setHint('输电中 '+Math.floor(G.chargeT*100)+'%');if(G.chargeT>=1||G.battery<=.3005){finishWin();return;}}else{setHint('电量不足');G.chargeT=Math.max(0,(G.chargeT||0)-dt*.5);}}else G.chargeT=Math.max(0,(G.chargeT||0)-dt*.5);}this.spawnT=(this.spawnT||0)+dt;if(this.spawnT>=25){this.spawnT=0;if(G.items.length<8&&Math.random()<.3*d.dropMul){const r=choice(G.data.rooms);let x,y,tr=0;do{x=rand(r.x+40,r.x+r.w-40);y=rand(r.y+40,r.y+r.h-40);tr++;}while(dist(x,y,p.x,p.y)<200&&tr<20);let t=choice(['battery','repair','core','shield','shoes','lamp','frag']);if(t==='frag'&&Math.random()<.65)t='battery';this.dropItem(x,y,t);}}if(!G.allClearGiven&&G.enemies.length>0&&G.enemies.every(e=>e.dead)){G.allClearGiven=true;G.battery=Math.min(BATT_MAX,G.battery+.05);G.energy=Math.min(100,G.energy+12);floatText(this,p.x,p.y,'全清!','#9ff');}};GameScene.prototype.updateDarkness=function(){const G=window.G,rt=this.darkRT,p=this.player;if(!rt||!p)return;const w=this.scale.width,h=this.scale.height;if(rt.width!==w||rt.height!==h){try{rt.resize(w,h);}catch(e){}}const cam=this.cameras.main,sx=p.x-cam.scrollX,sy=p.y-cam.scrollY,T=G.tide.phase==='active';let a=T?.97:G.lightOn?.88:.96;if(G.battery<.5)a=Math.min(.99,a+.04+Math.sin(G.time*8)*.03);rt.clear();rt.fill(0x03050c,a);const gR=T?44:G.lightOn?92:G.mods.nvR;this.glowImg.setPosition(sx,sy).setScale(gR*2/256).setAlpha(G.lightOn?.95:G.mods.nvA+.25);rt.erase(this.glowImg);if(!T&&G.lightOn){const rng=[430,340,260][G.focus]*G.mods.lightRange;this.fanImg.setOrigin(0,.5).setPosition(sx,sy).setRotation(G.aimAngle).setScale(rng/500,rng/500*[.42,.68,1][G.focus]).setAlpha(.92);rt.erase(this.fanImg);}const sv=G.data&&G.data.saves;if(sv)for(const s of sv)if(s.active){const px=s.x-cam.scrollX,py=s.y-cam.scrollY;if(px>-100&&px<w+100&&py>-100&&py<h+100){this.glowImg.setPosition(px,py).setScale(70*2/256).setAlpha(.5);rt.erase(this.glowImg);}}G.darkAlpha=a;};}
/* ===== segfix1b.js ===== */
function applyMods(){var T=G.talents||{},g=function(k){return +T[k]||0};G.mods={moveDrain:Math.max(.4,1-.15*g('save')),lightRange:1+.15*g('flash'),speed:1+.08*g('sprint'),energyRegen:1+.4*g('cycle'),chestBonus:.15*g('hunter'),nvLv:Math.min(3,g('nv')),atk:1+.15*g('shadow')};G.mods.nvR=[78,108,142,180][G.mods.nvLv];G.mods.nvA=[.55,.68,.8,.9][G.mods.nvLv];G.hpMax=100+20*g('tough');if(G.hp>G.hpMax)G.hp=G.hpMax}
function toggleLight(){if(G.state!=='play')return;if(G.tide&&G.tide.phase==='active'){setHint('断电潮:手电失效');return}G.lightOn=!G.lightOn;sfx('click');setHint(G.lightOn?'手电开':'手电关');if(G.tutorial)tutEvent('light');updateHUD()}
function cycleFocus(d){if(G.state!=='play')return;G.focus=(G.focus+(d||1)+3)%3;sfx('click');setHint(['窄光','中光','广光'][G.focus]);updateHUD()}
function bindDOM(){var E=function(i){return document.getElementById(i)},B=function(i,f){var e=E(i);if(!e)return;var t=0,h=function(v){var n=Date.now();if(n-t<350)return;t=n;if(v&&v.preventDefault)v.preventDefault();f(v)};e.addEventListener('pointerdown',h);e.addEventListener('click',h)};B('startBtn',function(){typeof ensureAudio==='function'&&ensureAudio();startFlow()});B('newBtn',function(){G.talents={};applyMods();G.tutDone?showTalentChoice(function(){startLevel(1)}):showTutorial(function(){showTalentChoice(function(){startLevel(1)})})});B('menuWardrobeBtn',openWardrobe);B('menuTutBtn',function(){showTutorial(showMenu)});B('muteBtn',function(){G.muted=!G.muted;var b=E('muteBtn');if(b)b.textContent=G.muted?'🔇':'🔊';try{localStorage.setItem('yudian_muted',G.muted?'1':'0')}catch(e){}});B('nextBtn',nextLevel);B('retryBtn',function(){startLevel(G.level)});B('menuBtn2',showMenu);B('wardrobeClose',closeWardrobe);B('wardrobeBtn',openWardrobe);B('tutPrev',tutPrev);B('tutNext',tutNext);B('tutSkip',tutFinish);B('btnLight',toggleLight);B('btnFocus',function(){cycleFocus(1)});B('btnFire',fireLaser);B('btnPulse',firePulse);B('btnBlade',fireBlade);var mb=E('muteBtn');if(mb)mb.textContent=G.muted?'🔇':'🔊';document.addEventListener('pointerdown',function(){typeof ensureAudio==='function'&&ensureAudio()},{once:true});document.addEventListener('pointermove',function(e){if(e.pointerType==='mouse')G.mouseSeen=true});document.addEventListener('keydown',function(e){if(e.repeat)return;var k=e.key.toLowerCase();if(G.wardrobeOpen){if(k==='escape'||k==='p'||k==='c')closeWardrobe();return}if(G.state!=='play')return;if(k==='escape'||k==='p')openWardrobe();else if(k==='f')toggleLight();else if(k==='q')cycleFocus(-1);else if(k==='e')cycleFocus(1);else if(k==='c')openWardrobe();else if(k==='j')fireLaser();else if(k==='k')firePulse();else if(k==='l')fireBlade();else if(k===' '){e.preventDefault();fireBlade()}})}
function doDeath(){var s=G.data&&G.data.spawn,p=G.player||(G.scene&&G.scene.player),M=function(x,y){G.px=x;G.py=y;G.playerPos={x:x,y:y};if(p){p.setPosition?p.setPosition(x,y):(p.x=x,p.y=y);if(p.body)p.body.setVelocity(0,0)}};if(G.tutorial){G.hp=G.hpMax;G.battery=2;G.energy=100;G.heat=0;G.overheated=false;G.lightOn=false;if(s)M(s.x,s.y);G.state='play';setHint('回起点');updateHUD();return}G.deaths++;sfx('die');if(G.respawn){var r=G.respawn;G.hp=G.hpMax;G.energy=100;G.battery=1.2;G.heat=0;G.overheated=false;G.lightOn=false;M(r.x,r.y);G.state='play';setHint('复活');updateHUD()}else{G.state='dead';showResult(false)}}
function finishWin(){if(G.state!=='play')return;if(G.tutorial){tutFinish();return}G.state='win';G.lightOn=false;sfx('win');G.bestLevel=Math.max(G.bestLevel,G.level+1);saveProgress();try{var b=parseFloat(localStorage.getItem('yudian_best'))||0;if(G.battery>b)localStorage.setItem('yudian_best',G.battery)}catch(e){}showResult(true)}
function bootGame(){loadProgress();bindDOM();buildWardrobe();if(typeof initJoystick==='function')initJoystick();showMenu();updateHUD();var C=function(){G.joy={x:0,y:0,active:false};var k=document.getElementById('joyKnob');if(k)k.style.transform='';var p=G.player||(G.scene&&G.scene.player);if(p&&p.body)p.body.setVelocity(0,0)};window.addEventListener('blur',C);document.addEventListener('visibilitychange',function(){if(document.hidden)C()});try{if(window.Phaser&&window.MenuScene&&window.GameScene){G.game=new Phaser.Game({type:Phaser.AUTO,parent:'game',backgroundColor:'#05070a',scale:{mode:Phaser.Scale.RESIZE,width:'100%',height:'100%'},physics:{default:'arcade',arcade:{gravity:{x:0,y:0}}},scene:[window.MenuScene,window.GameScene],fps:{target:60},disableContextMenu:true});G.phaserOk=true}}catch(e){G.phaserOk=false;G.game=null}}
/* ===== v16a.js ===== */
G.WALL_T=28;G.GAPD=96;G.mapInfo={rooms:16,corridor:96,wallT:28};GameScene.prototype.addWall=function(x,y,w,h,k){this.wallRects=this.wallRects||[];var K=k||'wall',s=this.walls.create(x,y,K);s.setDisplaySize(w,h).refreshBody().setDepth(3);this.add.rectangle(x,y,w,h,0x5d748f,.55).setDepth(3.2);this.add.rectangle(x,y,w,h,0,0).setStrokeStyle(3,0xbfe3ff,.95).setDepth(3.4);this.wallRects.push({x:x,y:y,w:w,h:h,kind:K});return s;};GameScene.prototype.buildMap=function(){var d=G.data||{},R=d.rooms||[],M={},S=this,T=G.WALL_T,D=G.GAPD;this.walls=this.physics.add.staticGroup();this.wallRects=[];this.corridorRects=[];R.forEach(function(r){M[r.gx+','+r.gy]=r});function H(a,b,y,k){if(b>a)S.addWall((a+b)/2,y,b-a,T,k)}function V(x,a,b,k){if(b>a)S.addWall(x,(a+b)/2,T,b-a,k)}R.forEach(function(r){var cx=r.x+r.w/2,cy=r.y+r.h/2,t=(r.terrain=='pipe'||r.terrain=='wild')?'floor2':'floor';S.add.tileSprite(cx,cy,r.w,r.h,t).setDepth(0).setTint(0x8fa3b8);S.add.text(r.x+14,r.y+12,String(r.idx!=null?r.idx:''),{fontSize:'14px',color:'#fff'}).setDepth(1).setAlpha(.55);var L=M[(r.gx-1)+','+r.gy],Q=M[(r.gx+1)+','+r.gy],U=M[r.gx+','+(r.gy-1)],B=M[r.gx+','+(r.gy+1)];if(U){H(r.x,cx-D/2,r.y,'wall');H(cx+D/2,r.x+r.w,r.y,'wall')}else H(r.x,r.x+r.w,r.y,'wall');if(B){H(r.x,cx-D/2,r.y+r.h,'wall');H(cx+D/2,r.x+r.w,r.y+r.h,'wall')}else H(r.x,r.x+r.w,r.y+r.h,'wall');if(L){V(r.x,r.y,cy-D/2,'wall');V(r.x,cy+D/2,r.y+r.h,'wall')}else V(r.x,r.y,r.y+r.h,'wall');if(Q){V(r.x+r.w,r.y,cy-D/2,'wall');V(r.x+r.w,cy+D/2,r.y+r.h,'wall')}else V(r.x+r.w,r.y,r.y+r.h,'wall');if(Q){var w=Q.x-(r.x+r.w);if(w>0){var x=(r.x+r.w+Q.x)/2;S.add.rectangle(x,cy,w,D,0x141e2c).setDepth(0);S.corridorRects.push({x:x,y:cy,w:w,h:D});S.addWall(x,cy-D/2-14,w+28,T,'wall');S.addWall(x,cy+D/2+14,w+28,T,'wall')}}if(B){var h=B.y-(r.y+r.h);if(h>0){var y=(r.y+r.h+B.y)/2;S.add.rectangle(cx,y,D,h,0x141e2c).setDepth(0);S.corridorRects.push({x:cx,y:y,w:D,h:h});S.addWall(cx-D/2-14,y,T,h+28,'wall');S.addWall(cx+D/2+14,y,T,h+28,'wall')}}(r.blocks||[]).forEach(function(b){S.addWall(b.x+b.w/2,b.y+b.h/2,b.w,b.h,'block')})});S.addWall(14,MAP_H/2,T,MAP_H,'boundary');S.addWall(MAP_W-14,MAP_H/2,T,MAP_H,'boundary');S.addWall(MAP_W/2,14,MAP_W,T,'boundary');S.addWall(MAP_W/2,MAP_H-14,MAP_W,T,'boundary')};

/* ===== v16b.js ===== */
G.darkParams={on:.94,off:.985,tide:.99,glowOn:92,fanRange:[430,340,260],fanHalf:[.32,.55,.85]};
GameScene.prototype.updateDarkness=function(){
const rt=this.darkRT,p=this.player;
if(!rt||!p)return;
const cam=this.cameras.main;
if(rt.width!==cam.width||rt.height!==cam.height)rt.resize(cam.width,cam.height);
const sx=p.x-cam.scrollX,sy=p.y-cam.scrollY,T=G.tide&&G.tide.phase==='active';
let a=T?.99:G.lightOn?.94:.985;
if(G.battery<.5)a=Math.min(.995,a+.02);
rt.clear();rt.fill(0x01030a,a);
const gr=T?44:G.lightOn?92:(G.mods&&G.mods.nvR||78),gi=this.glowImg,fi=this.fanImg;
if(gi){
gi.setPosition(sx,sy).setScale(gr*2/256).setAlpha(G.lightOn?1:Math.min(1,(G.mods&&G.mods.nvA||.55)+.35));
rt.erase(gi);rt.erase(gi);rt.erase(gi);
}
let rng=0;
if(G.lightOn&&!T&&fi){
const f=G.focus||0,R=G.darkParams.fanRange[f]||G.darkParams.fanRange[0],H=G.darkParams.fanHalf[f]||G.darkParams.fanHalf[0];
rng=R*(G.mods&&G.mods.lightRange||1);
fi.setOrigin(0,.5).setPosition(sx,sy).setRotation(G.aimAngle||0).setScale(rng/500,rng/500*H).setAlpha(1);
rt.erase(fi);rt.erase(fi);rt.erase(fi);rt.erase(fi);
}
if(gi&&G.saves&&G.saves.forEach){
G.saves.forEach(s=>{
if(!(s&&(s.active||s.on||s.activated)))return;
const x=s.x-cam.scrollX,y=s.y-cam.scrollY;
if(x<-80||y<-80||x>cam.width+80||y>cam.height+80)return;
gi.setPosition(x,y).setScale(70*2/256).setAlpha(.65);
rt.erase(gi);rt.erase(gi);
});
}
G.darkAlpha=a;G.glowRadius=gr;G.fanRangeCur=G.lightOn&&!T?rng:0;
G.fanHalfCur=G.darkParams.fanHalf[G.focus||0]||G.darkParams.fanHalf[0];
if(this.aimDot)this.aimDot.setDepth(95);
};

/* ===== v16c.js ===== */
function bindDOM(){G.keysDown={};window.__focusCanvas=function(){var c=document.querySelector('#game canvas');if(c){c.tabIndex=0;try{c.focus({preventScroll:true})}catch(e){}}};var mv={w:1,a:1,s:1,d:1,arrowup:1,arrowdown:1,arrowleft:1,arrowright:1};window.addEventListener('keydown',function(e){var k=(e.key||'').toLowerCase();if(mv[k]&&G.state==='play'&&!G.wardrobeOpen)G.keysDown[k]=true;if(G.state==='play'&&(k===' '||mv[k]))e.preventDefault();if(G.wardrobeOpen&&(k==='escape'||k==='p')){closeWardrobe();return;}if(e.repeat||G.state!=='play')return;if(k==='f')toggleLight();else if(k==='c')cycleFocus(1);else if(k==='j')fireLaser();else if(k==='k'||k===' ')firePulse();else if(k==='l'||k==='q'||k==='shift')fireBlade();else if(k==='escape'||k==='p')openWardrobe();},true);window.addEventListener('keyup',function(e){G.keysDown[(e.key||'').toLowerCase()]=false;},true);function clr(){for(var k in G.keysDown)G.keysDown[k]=false;if(G.joy){G.joy.x=0;G.joy.y=0;G.joy.active=false;}var n=document.getElementById('joyKnob');if(n)n.style.transform='';var p=G.scene&&G.scene.player;if(p&&p.body)p.body.setVelocity(0,0);}window.addEventListener('blur',clr);document.addEventListener('visibilitychange',function(){if(document.hidden)clr();});function B(id,fn){var b=document.getElementById(id);if(!b)return;var t=0;var h=function(e){e.preventDefault();var n=Date.now();if(n-t<350)return;t=n;fn();b.blur();window.__focusCanvas();};b.addEventListener('pointerdown',h);b.addEventListener('click',h);}B('startBtn',function(){ensureAudio();startFlow();});B('newBtn',function(){G.talents={};applyMods();if(G.tutDone)showTalentChoice(function(){startLevel(1)});else showTutorial(function(){showTalentChoice(function(){startLevel(1)})});});B('menuWardrobeBtn',function(){openWardrobe()});B('menuTutBtn',function(){showTutorial(showMenu)});B('muteBtn',function(){G.muted=!G.muted;var b=document.getElementById('muteBtn');if(b)b.textContent=G.muted?'🔇 静音':'🔊 音效';});B('nextBtn',function(){nextLevel()});B('retryBtn',function(){startLevel(G.level)});B('menuBtn2',function(){showMenu()});B('wardrobeClose',function(){closeWardrobe()});B('wardrobeBtn',function(){openWardrobe()});B('tutPrev',function(){tutPrev()});B('tutNext',function(){tutNext()});B('tutSkip',function(){tutFinish()});B('btnLight',function(){toggleLight()});B('btnFocus',function(){cycleFocus(1)});B('btnFire',function(){fireLaser()});B('btnPulse',function(){firePulse()});B('btnBlade',function(){fireBlade()});installPointer16();}

/* ===== v16c2.js ===== */
function installPointer16(){
 const aimAt=(cx,cy)=>{
  const c=document.querySelector('#game canvas')||document.querySelector('#game');
  const r=c.getBoundingClientRect(),cam=G.scene.cameras.main;
  G.aimAngle=Math.atan2(cy-r.top+cam.scrollY-G.py,cx-r.left+cam.scrollX-G.px);
  G.aimLockUntil=Date.now()+500;
 };
 const near=(t,s)=>!!(t&&t.closest&&t.closest(s));
 const inGame=t=>near(t,'#game');
 window.addEventListener('pointerdown',e=>{
  ensureAudio();
  if(G.state!=='play')return;
  if(near(e.target,'button,.overlay,#tutorial,#joyBase,#touchBtns,#hud,#wardrobeBtn'))return;
  if(!inGame(e.target))return;
  if(e.pointerType==='mouse'){
   G.mouseSeen=true;
   if(typeof __focusCanvas==='function')__focusCanvas();
   aimAt(e.clientX,e.clientY);
   if(e.button===0)fireLaser();
   else if(e.button===2){e.preventDefault();firePulse();}
  }else{
   const id=e.pointerId,x=e.clientX,y=e.clientY;
   G._tap={id,t:Date.now(),x,y,long:false};
   setTimeout(()=>{
    const tp=G._tap;
    if(tp&&tp.id===id&&G.state==='play'){tp.long=true;aimAt(x,y);firePulse();}
   },450);
  }
 });
 window.addEventListener('pointerup',e=>{
  const tap=G._tap;
  if(tap&&e.pointerId===tap.id){
   if(!tap.long&&Date.now()-tap.t<450&&G.state==='play'){aimAt(e.clientX,e.clientY);fireLaser();}
   G._tap=null;
  }
 });
 window.addEventListener('pointercancel',()=>{G._tap=null;});
 document.addEventListener('contextmenu',e=>{if(inGame(e.target))e.preventDefault();});
 document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')G.mouseSeen=true;});
}

/* ===== v16d.js ===== */
(function(){var P=GameScene.prototype,_u=P.update,_ac=P.aimCalc;
function sy(o,k,v){if(o&&o[k])o[k].isDown=!!v}
if(_u)P.update=function(time,delta){var k=G.keysDown||{},w=this.keysWASD||{},c=this.cursors||{};
var W=(k.W!==undefined?k.W:k.w),A=(k.A!==undefined?k.A:k.a),S=(k.S!==undefined?k.S:k.s),D=(k.D!==undefined?k.D:k.d);
sy(w,'W',W);sy(w,'A',A);sy(w,'S',S);sy(w,'D',D);
sy(c,'up',W||k.arrowup);sy(c,'down',S||k.arrowdown);sy(c,'left',A||k.arrowleft);sy(c,'right',D||k.arrowright);
return _u.call(this,time,delta)};
if(_ac)P.aimCalc=function(){if(Date.now()<(G.aimLockUntil||0)){var a=G.aimAngle||0;if(this.aimDot){this.aimDot.x=G.px+Math.cos(a)*30;this.aimDot.y=G.py+Math.sin(a)*30;this.aimDot.visible=true}return a}return _ac.apply(this,arguments)};
var _sl16=startLevel;startLevel=function(n,t){var r=_sl16(n,t);el('touchBtns').style.display='flex';el('joyBase').style.display=(('ontouchstart'in window)||navigator.maxTouchPoints>0)?'block':'none';G.keysDown={};if(window.__focusCanvas)__focusCanvas();return r};
var _ow=openWardrobe,_cw=closeWardrobe;
openWardrobe=function(){G.keysDown={};if(G.joy){G.joy.active=false;G.joy.id=null;G.joy.dx=0;G.joy.dy=0}var p=G.scene&&G.scene.player;if(p&&p.body)p.body.setVelocity(0,0);return _ow.apply(this,arguments)};
closeWardrobe=function(){var r=_cw.apply(this,arguments);if(window.__focusCanvas)__focusCanvas();return r};
})();

/* ===== v16d2.js ===== */
(function(){var o=document.getElementById('ops')||document.querySelector('.ops')||document.getElementById('controls')||el;if(o)o.innerHTML='WASD/方向键/摇杆 移动 · 鼠标瞄准 · F 开关灯 · C 调焦<br>左键点按/J 激光 · 右键/空格/K 脉冲 · Shift/Q/L 光刃<br>手机:点按屏幕=朝点按方向激光 · 长按=脉冲 · 16房间+走廊连通,墙不可穿<br>Esc/P 换装暂停 · 关灯靠近充电桩充电 · 关灯靠近出口输电';var t=document.getElementById('infoTxt')||document.querySelector('.infoTxt')||document.getElementById('info');if(typeof updateHUD==='function'&&!updateHUD._w16){var u=updateHUD;var w=function(){u.apply(this,arguments);if(t)t.textContent='左键/J激光 右键/空格脉冲 Shift/Q光刃 F灯 C调焦 · 击杀 '+G.kills;};w._w16=1;window.updateHUD=w;try{updateHUD=w}catch(e){}}if(!G._v16txt){TUT_STEPS[0].body+=' 16个房间由走廊连通,墙不能穿。';TUT_STEPS[1].body='F开关灯,C调焦。开灯扇形内清晰、扇外很暗;关灯只剩身边微光,夜视天赋扩大微光。';TUT_STEPS[3].body='左键点按或J=激光,右键/空格/K=脉冲,Shift/Q/L=光刃;手机点按屏幕朝点按方向激光,长按脉冲。';G._v16txt=1;};})();

/* ===== v16e.js ===== */
var _g16=genLevelData;genLevelData=function(level){var d=_g16(level);function insideBlock(x,y,p){p=p||0;for(var i=0;d.rooms&&i<d.rooms.length;i++){var bs=d.rooms[i].blocks||[];for(var j=0;j<bs.length;j++){var b=bs[j],bx,by,bw,bh;if(Array.isArray(b)){bx=b[0];by=b[1];bw=b[2]||32;bh=b[3]||32}else{bx=b.x;by=b.y;bw=b.w||b.width||32;bh=b.h||b.height||32}if(x>=bx-p&&x<=bx+bw+p&&y>=by-p&&y<=by+bh+p)return true}}return false}function fix(o,p){if(!o||typeof o.x!='number'||typeof o.y!='number'||!insideBlock(o.x,o.y,p))return;var r=null;for(var i=0;d.rooms&&i<d.rooms.length;i++){var q=d.rooms[i];if(o.x>=q.x&&o.x<=q.x+q.w&&o.y>=q.y&&o.y<=q.y+q.h){r=q;break}}if(r){o.x=r.x+r.w/2+(p||0);o.y=r.y+r.h/2}else if(d.spawn){o.x=d.spawn.x+60;o.y=d.spawn.y+60}}fix(d.spawn);fix(d.exit);['enemies','chests','items','saves'].forEach(function(k){var a=d[k];if(Array.isArray(a))for(var i=0;i<a.length;i++){var o=a[i];fix(o,18);if(k=='enemies'){if(o.home){o.home.x=o.x;o.home.y=o.y}if(o.wp){if(Array.isArray(o.wp))for(var j=0;j<o.wp.length;j++){o.wp[j].x=o.x;o.wp[j].y=o.y}else{o.wp.x=o.x;o.wp.y=o.y}}}}});return d};G.version='v16';document.title='余电 v16 · 只剩5%电量';var _h16=document.querySelector('h1');if(_h16)_h16.textContent='余电';window.__v16={keys:'F灯 C调焦 左键/J激光 右键/空格/K脉冲 Shift/Q/L光刃',map:'16房间+走廊'};

/* ===== v17a.js dark canvas overlay ===== */
/* ===== v17a.js ===== */
(function(){
try{
  if(typeof GameScene==='undefined') return;
  var G = window.G || (window.G = {});
  var DC=null, DCTX=null, dpr=1, cw=0, ch=0;

  function resizeDark(){
    try{
      if(!DC) return;
      var w=Math.max(1, window.innerWidth||1);
      var h=Math.max(1, window.innerHeight||1);
      var d=Math.min(2, window.devicePixelRatio||1);
      if(w===cw && h===ch && d===dpr) return;
      cw=w; ch=h; dpr=d;
      DC.width=Math.round(w*d);
      DC.height=Math.round(h*d);
    }catch(e){}
  }

  function ensureDarkCanvas(){
    try{
      if(DC && document.body && document.body.contains(DC)) return DC;
      DC=document.getElementById('darkCanvas');
      if(!DC){
        DC=document.createElement('canvas');
        DC.id='darkCanvas';
      }
      var s=DC.style;
      s.position='fixed';
      s.left='0px'; s.top='0px';
      if('inset' in s) s.inset='0';
      s.width='100%'; s.height='100%';
      s.zIndex='10';
      s.pointerEvents='none';
      s.display='block';
      if(document.body && !document.body.contains(DC)) document.body.appendChild(DC);
      DCTX=DC.getContext('2d');
      if(DCTX){ cw=0; ch=0; dpr=1; resizeDark(); }
    }catch(e){ DC=null; DCTX=null; }
    return DC;
  }

  try{
    window.addEventListener('resize', resizeDark);
    window.addEventListener('orientationchange', function(){ setTimeout(resizeDark,120); });
  }catch(e){}

  function clampi(v){ v=v|0; if(v<0)v=0; if(v>2)v=2; return v; }

  function worldToScreen(scene, x, y, cam, k, rect){
    return [ (x - cam.scrollX)*k + rect.left, (y - cam.scrollY)*k + rect.top ];
  }

  var _prevUpdateDarkness = (typeof GameScene.prototype.updateDarkness==='function') ? GameScene.prototype.updateDarkness : null;

  GameScene.prototype.updateDarkness = function(){
    try{
      if(!this._darkHidden){
        this._darkHidden = true;
        try{
          if(this.darkRT && typeof this.darkRT.setVisible==='function') this.darkRT.setVisible(false);
          if(this.darkRT && this.darkRT.visible===undefined) this.darkRT.visible=false;
        }catch(e){}
      }

      ensureDarkCanvas();
      if(!DC || !DCTX){ G.darkCanvasOk=false; return; }
      resizeDark();

      DCTX.setTransform(dpr,0,0,dpr,0,0);
      DCTX.globalCompositeOperation='source-over';

      if(G.state!=='play' || !this.player){
        DCTX.clearRect(0,0,cw,ch);
        G.darkCanvasOk=true;
        return;
      }

      var p=this.player;
      if(!p || (typeof p.x!=='number')) return;
      var px=(typeof p.x==='number')?p.x:(G.px||0);
      var py=(typeof p.y==='number')?p.y:(G.py||0);

      var cam=this.cameras.main;
      if(!cam) return;

      var el=document.querySelector('#game canvas');
      var rect=el?el.getBoundingClientRect():DC.getBoundingClientRect();
      if(!rect || !rect.width || !rect.height) return;

      var camW=cam.width||1;
      var k=rect.width/camW;
      if(!isFinite(k) || k<=0) k=1;

      var scr=worldToScreen(this,px,py,cam,k,rect);
      var sx=scr[0], sy=scr[1];

      var tide=!!(G.tide && G.tide.phase==='active');
      var lightOn=!!G.lightOn;
      var focus=clampi(G.focus||0);

      var dp=G.darkParams||{};
      var fr=(dp.fanRange&&dp.fanRange[focus]!==undefined)?dp.fanRange[focus]:(dp.fanRange?dp.fanRange[0]:430);
      var fh=(dp.fanHalf&&dp.fanHalf[focus]!==undefined)?dp.fanHalf[focus]:(dp.fanHalf?dp.fanHalf[0]:0.32);
      var mods=G.mods||{};

      var alpha = tide ? 0.99 : (lightOn ? 0.94 : 0.985);
      var b=G.battery;
      if(typeof b==='number'){
        if(b<0.5) alpha+=0.02;
      }
      if(alpha>0.995) alpha=0.995;

      DCTX.globalCompositeOperation='source-over';
      DCTX.fillStyle='rgba(1,3,10,'+alpha+')';
      DCTX.fillRect(0,0,cw,ch);

      DCTX.globalCompositeOperation='destination-out';

      var gr = tide ? 44 : (lightOn ? 92 : ((typeof mods.nvR==='number')?mods.nvR:78));
      if(gr<1) gr=1;
      var gi = tide ? 0.8 : (lightOn ? 1 : Math.min(1, ((typeof mods.nvA==='number')?mods.nvA:0)+0.35));
      var grPx=Math.max(1, gr*k);
      var g1=DCTX.createRadialGradient(sx,sy,0,sx,sy,grPx);
      g1.addColorStop(0,'rgba(0,0,0,'+gi+')');
      g1.addColorStop(0.55,'rgba(0,0,0,'+(gi*0.55)+')');
      g1.addColorStop(1,'rgba(0,0,0,0)');
      DCTX.beginPath();
      DCTX.arc(sx,sy,grPx,0,Math.PI*2);
      DCTX.fillStyle=g1;
      DCTX.fill();

      var fanRangeCur=0;
      var aim=(typeof G.aimAngle==='number')?G.aimAngle:0;
      var lr=(typeof mods.lightRange==='number')?mods.lightRange:1;
      var range=fr*lr;
      if(lightOn && !tide && range>1){
        fanRangeCur=range;
        var rPx=Math.max(2, range*k);
        var g2=DCTX.createRadialGradient(sx,sy,0,sx,sy,rPx);
        g2.addColorStop(0,'rgba(0,0,0,1)');
        g2.addColorStop(0.55,'rgba(0,0,0,0.92)');
        g2.addColorStop(0.85,'rgba(0,0,0,0.45)');
        g2.addColorStop(1,'rgba(0,0,0,0)');
        for(var pass=0;pass<2;pass++){
          DCTX.beginPath();
          DCTX.moveTo(sx,sy);
          DCTX.arc(sx,sy,rPx,aim-fh,aim+fh);
          DCTX.closePath();
          DCTX.fillStyle=g2;
          DCTX.fill();
        }
      }

      var saves=G.saves;
      if(saves && saves.length){
        for(var i=0;i<saves.length;i++){
          var sp=saves[i];
          if(!sp) continue;
          var spx=null, spy=null;
          if(typeof sp==='number'){ continue; }
          if(typeof sp.x==='number' && typeof sp.y==='number'){ spx=sp.x; spy=sp.y; }
          else if(sp.pos && typeof sp.pos.x==='number' && typeof sp.pos.y==='number'){ spx=sp.pos.x; spy=sp.pos.y; }
          else if(sp[0] && typeof sp[0].x==='number'){ spx=sp[0].x; spy=sp[0].y; }
          if(spx===null || spy===null) continue;
          if(sp.active===false || sp.on===false || sp.lit===false) continue;
          var s2=worldToScreen(this,spx,spy,cam,k,rect);
          var rr=Math.max(1,70*k);
          var g3=DCTX.createRadialGradient(s2[0],s2[1],0,s2[0],s2[1],rr);
          g3.addColorStop(0,'rgba(0,0,0,0.65)');
          g3.addColorStop(0.55,'rgba(0,0,0,0.36)');
          g3.addColorStop(1,'rgba(0,0,0,0)');
          DCTX.beginPath();
          DCTX.arc(s2[0],s2[1],rr,0,Math.PI*2);
          DCTX.fillStyle=g3;
          DCTX.fill();
        }
      }

      DCTX.globalCompositeOperation='source-over';

      if(lightOn && !tide && fanRangeCur>1){
        var wPx=Math.max(2, fanRangeCur*k);
        var g4=DCTX.createRadialGradient(sx,sy,0,sx,sy,wPx);
        g4.addColorStop(0,'rgba(255,240,190,0.20)');
        g4.addColorStop(0.6,'rgba(255,230,170,0.08)');
        g4.addColorStop(1,'rgba(255,230,170,0)');
        DCTX.beginPath();
        DCTX.moveTo(sx,sy);
        DCTX.arc(sx,sy,wPx,aim-fh,aim+fh);
        DCTX.closePath();
        DCTX.fillStyle=g4;
        DCTX.fill();
      }

      G.darkAlpha=alpha;
      G.glowRadius=gr;
      G.fanRangeCur=fanRangeCur;
      G.fanHalfCur=fh;
      G.darkCanvasOk=true;
      G.darkDrawCount=(G.darkDrawCount||0)+1;
    }catch(e){}
  };

  ensureDarkCanvas();
}catch(e){}
})();
/* ===== v17b.js ===== */
(function () {
  try {
    if (typeof GameScene === 'undefined' || !GameScene || !GameScene.prototype) { return; }
    var proto = GameScene.prototype;
    var _origUpdateDarkness = proto.updateDarkness;
    proto.updateDarkness = function () {
      try {
        var rt = this && this.darkRT;
        if (rt && rt.visible !== false && typeof rt.setVisible === 'function') {
          rt.setVisible(false);
        }
      } catch (e) {}
      try {
        if (typeof _origUpdateDarkness === 'function') {
          return _origUpdateDarkness.apply(this, arguments);
        }
      } catch (e) {}
      return undefined;
    };
  } catch (e) {}
})();
/* ===== v17c.js ===== */
;(function(){
try{
var G=(typeof window!=='undefined')?window.G:null;
if(!G)return;
if(G._v17c===true)return;
G._v17c=true;

var getEl=function(id){
 try{ if(typeof el==='function'){var r=el(id); if(r)return r;} }catch(e){}
 try{ return document.getElementById(id); }catch(e){ return null; }
};
var setH=function(t){ try{ if(typeof setHint==='function') setHint(t); }catch(e){} };
var num=function(v,d){ v=parseFloat(v); return (typeof v==='number'&&!isNaN(v))?v:d; };

if(typeof G.exitSec!=='number') G.exitSec=0;
if(typeof G.heatLock!=='number') G.heatLock=0;
if(typeof G.extraDrainRate!=='number') G.extraDrainRate=0;

/* ---------- 5. 温度条 HUD ---------- */
var heatWrap=null,heatBar=null;
function ensureHeatBar(){
 if(heatWrap&&heatWrap.parentNode)return heatWrap;
 try{
  var hud=getEl('hud'); if(!hud)return null;
  heatWrap=document.createElement('div');
  heatWrap.id='heatBarWrap';
  heatWrap.setAttribute('style','position:absolute;left:50%;top:54px;transform:translateX(-50%);width:180px;height:6px;background:rgba(255,255,255,.12);border-radius:3px;overflow:hidden;pointer-events:none;z-index:60;');
  heatBar=document.createElement('div');
  heatBar.id='heatBar';
  heatBar.setAttribute('style','width:0%;height:100%;background:linear-gradient(90deg,#ff9a2b,#ff3b2f);border-radius:3px;opacity:1;');
  heatWrap.appendChild(heatBar);
  hud.appendChild(heatWrap);
  return heatWrap;
 }catch(e){ heatWrap=null;heatBar=null; return null; }
}
function updHeatBar(time){
 try{
  if(!heatWrap) ensureHeatBar();
  if(!heatWrap||!heatBar) return;
  var h=num(G.heat,0); if(h<0)h=0; if(h>100)h=100;
  heatBar.style.width=h+'%';
  if(G.overheated===true){
   heatBar.style.opacity=(Math.floor(num(time,0)/140)%2)?'0.25':'1';
  }else{
   heatBar.style.opacity='1';
  }
  G.heatBarOk=true;
 }catch(e){}
}

/* ---------- 包装 GameScene.prototype.update（电量压力 + 过热锁定 + HUD） ---------- */
var S=(typeof GameScene!=='undefined')?GameScene:null;
if(S&&S.prototype&&typeof S.prototype.update==='function'){
 var _u=S.prototype.update;
 if(!_u.__v17c){
  var _uw=function(time,delta){
   var prevOver=(G.overheated===true);
   var r=_u.apply(this,arguments);
   try{
    var dt=num(delta,16)/1000; if(dt<0)dt=0; if(dt>0.05)dt=0.05;

    /* 4. 过热锁定 */
    var hl=num(G.heatLock,0)-dt; if(hl<0)hl=0;
    G.heatLock=hl;
    if(!prevOver&&G.overheated===true){ G.heatLock=4; }
    if(G.heatLock>0){
     G.lightOn=false;
     var hh=num(G.heat,0)-22*dt; if(hh<0)hh=0;
     G.heat=hh;
     if(G.heatLock<=0&&G.heat<40){ G.overheated=false; }
    }

    /* 1. 电量压力 */
    var rate=0;
    if(G.state==='play'&&!G.tutorial){
     var f=Math.round(num(G.focus,0)); if(f<0)f=0; if(f>2)f=2;
     rate=(G.lightOn?[0.010,0.014,0.020][f]:0.002);
     var lv=num(G.level,1);
     rate*= (lv<=5?0.85:1.15);
     var nb=num(G.battery,0)-rate*dt; if(nb<0)nb=0;
     G.battery=nb;
    }
    G.extraDrainRate=rate;

    /* 5. HUD */
    updHeatBar(time);
   }catch(e){}
   return r;
  };
  _uw.__v17c=true;
  S.prototype.update=_uw;
 }
}

/* ---------- 包装 GameScene.prototype.updateSystems（潮汐冷却 + 输电计时） ---------- */
if(S&&S.prototype&&typeof S.prototype.updateSystems==='function'){
 var _s=S.prototype.updateSystems;
 if(!_s.__v17c){
  var _sw=function(dt){
   var prevPhase=(G.tide&&G.tide.phase)?G.tide.phase:'idle';
   var r=_s.apply(this,arguments);
   try{
    /* a. 断电潮冷却 */
    if(G.tide&&prevPhase==='active'&&G.tide.phase==='idle'){
     var nx=num(G.diff&&G.diff.tideNext,90); if(nx<0)nx=0;
     if(nx<75)nx=75;
     G.tide.next=nx;
     G.tideCooldown=nx;
    }
    var d=num(dt,0.016); if(d<0)d=0; if(d>0.05)d=0.05;
    if(G.tutorial){ G.exitSec=3; return r; }
    var ex=(G.data&&G.data.exit)?G.data.exit:null;
    if(!ex){ G.exitSec=Math.max(0,num(G.exitSec,0)-d*0.5); return r; }
    var dx=num(G.px,0)-num(ex.x,0), dy=num(G.py,0)-num(ex.y,0);
    var dist=Math.sqrt(dx*dx+dy*dy);
    if(dist<74&&!G.lightOn&&num(G.battery,0)>=0.8){
     G.exitSec=num(G.exitSec,0)+d;
     var nb=num(G.battery,0)-0.10*d; if(nb<0.30)nb=0.30;
     G.battery=nb;
    }else if(dist<74&&!G.lightOn){
     setH('电量不足0.8%，先关灯充电再输电');
     G.exitSec=Math.max(0,num(G.exitSec,0)-d*0.5);
    }else{
     G.exitSec=Math.max(0,num(G.exitSec,0)-d*0.5);
    }
   }catch(e){}
   return r;
  };
  _sw.__v17c=true;
  S.prototype.updateSystems=_sw;
 }
}

/* ---------- 包装 toggleLight（过热锁定） ---------- */
(function(){
 var target=null,owner=null;
 try{
  if(S&&S.prototype&&typeof S.prototype.toggleLight==='function'){ target=S.prototype.toggleLight; owner=S.prototype; }
  else if(typeof toggleLight==='function'){ target=toggleLight; owner='global'; }
 }catch(e){ return; }
 if(!target||target.__v17c)return;
 var _tw=function(){
  try{
   if(!G.lightOn&&(G.overheated===true||num(G.heatLock,0)>0)){
    var v=num(G.heatLock,0)||2;
    setH('手电过热，散热中 '+Math.ceil(v)+'s');
    return false;
   }
  }catch(e){}
  try{ return target.apply(this,arguments); }catch(e){ return undefined; }
 };
 _tw.__v17c=true;
 try{
  if(owner==='global'){ toggleLight=_tw; } else { S.prototype.toggleLight=_tw; }
 }catch(e){}
})();

/* ---------- 包装 showResult（S 级难拿） ---------- */
(function(){
 var fn=null;
 try{ fn=(typeof showResult==='function')?showResult:null; }catch(e){ return; }
 if(!fn||fn.__v17c)return;
 var _rw=function(win){
  var r;
  try{ r=fn.apply(this,arguments); }catch(e){ r=undefined; }
  try{
   if(win){
    var b=num(G.battery,0),dd=num(G.deaths,0),k=num(G.kills,0);
    var g;
    if(b>=3.4&&dd===0&&k>=2) g='S';
    else if(b>=2.2) g='A';
    else if(b>=1.2) g='B';
    else g='C';
    G.lastGrade=g;
    var box=getEl('resultBody');
    if(box&&box.innerHTML){
     box.innerHTML=box.innerHTML.replace(/<b>\s*[SABCD]\s*<\/b>/,'<b>'+g+'</b>');
    }
   }
  }catch(e){}
  return r;
 };
 _rw.__v17c=true;
 try{ showResult=_rw; }catch(e){}
})();

/* ---------- 包装 finishWin（出口输电 3 秒） ---------- */
(function(){
 var fn=null;
 try{ fn=(typeof finishWin==='function')?finishWin:null; }catch(e){ return; }
 if(!fn||fn.__v17c)return;
 var _fw=function(){
  try{
   if(!G.tutorial){
    var s=num(G.exitSec,0); if(s<0)s=0;
    if(s<3){
     setH('输电需持续3秒 '+s.toFixed(1)+'/3');
     return false;
    }
   }
  }catch(e){}
  try{ return fn.apply(this,arguments); }catch(e){ return undefined; }
 };
 _fw.__v17c=true;
 try{ finishWin=_fw; }catch(e){}
})();

try{ ensureHeatBar(); }catch(e){}

}catch(e){}
})();
/* ===== v17d.js ===== */
;(function(){
try{
if(typeof window==='undefined'||typeof document==='undefined')return;
var G=window.G||(window.G={});
if(G._v17d)return;
G._v17d=true;

function qs(s){try{return document.querySelector(s);}catch(e){return null;}}
function mk(tag,cls,txt){try{var d=document.createElement(tag);if(cls)d.className=cls;if(txt!=null)d.textContent=txt;return d;}catch(e){return null;}}
function on(n,ev,fn){try{if(n&&n.addEventListener)n.addEventListener(ev,fn,false);}catch(e){}}
function css(n,s){try{if(n)n.setAttribute('style',s);}catch(e){}}
function throttle(fn){
  var last=0;
  return function(e){
    try{if(e&&e.preventDefault)e.preventDefault();if(e&&e.stopPropagation)e.stopPropagation();}catch(_){}
    var now=(window.Date&&Date.now)?Date.now():new Date().getTime();
    if(now-last<350)return;
    last=now;
    try{fn();}catch(_){}
  };
}

/* ---------- 1. 真暂停 ---------- */
function doPauseScene(){
  try{
    var sc=G.scene; if(!sc)return;
    try{if(sc.physics&&sc.physics.world&&typeof sc.physics.world.pause==='function')sc.physics.world.pause();}catch(e){}
    try{if(sc.tweens&&typeof sc.tweens.pauseAll==='function')sc.tweens.pauseAll();}catch(e){}
    try{if(sc.time)sc.time.paused=true;}catch(e){}
  }catch(e){}
}
function doResumeScene(){
  try{
    var sc=G.scene; if(!sc)return;
    try{if(sc.physics&&sc.physics.world&&typeof sc.physics.world.resume==='function')sc.physics.world.resume();}catch(e){}
    try{if(sc.tweens&&typeof sc.tweens.resumeAll==='function')sc.tweens.resumeAll();}catch(e){}
    try{if(sc.time)sc.time.paused=false;}catch(e){}
  }catch(e){}
}
try{
  if(typeof window.openWardrobe==='function'&&!window.openWardrobe.__v17d){
    var _ow=window.openWardrobe;
    var w=function(){
      try{ensurePauseMenu();}catch(e){}
      try{_ow.apply(this,arguments);}catch(e){}
      try{doPauseScene();G.paused=true;}catch(e){}
    };
    w.__v17d=true; window.openWardrobe=w;
  }
}catch(e){}
try{
  if(typeof window.closeWardrobe==='function'&&!window.closeWardrobe.__v17d){
    var _cw=window.closeWardrobe;
    var c=function(){
      try{_cw.apply(this,arguments);}catch(e){}
      try{doResumeScene();G.paused=false;}catch(e){}
    };
    c.__v17d=true; window.closeWardrobe=c;
  }
}catch(e){}

/* ---------- 2. 暂停菜单 ---------- */
function ensurePauseMenu(){
try{
  var exist=document.getElementById('pauseMenu');
  if(exist)return exist;
  var m=mk('div',null,null);
  if(!m)return null;
  m.id='pauseMenu';
  css(m,'position:relative;z-index:5;width:100%;max-width:320px;margin:0 auto 14px auto;padding:12px 14px;border-radius:14px;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.25);box-shadow:0 6px 18px rgba(0,0,0,.45);text-align:center;font-family:inherit;');
  var h=mk('div',null,'已暂停');
  css(h,'color:#fff;font-size:18px;font-weight:700;margin-bottom:10px;letter-spacing:1px;');
  m.appendChild(h);
  var row=mk('div',null,null);
  css(row,'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;');
  var bs='display:inline-block;padding:10px 14px;margin:4px;border-radius:10px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);color:#fff;font-size:15px;font-weight:600;line-height:1.2;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none;';
  var b1=mk('button',null,'继续');
  if(b1){b1.id='pauseResumeBtn';b1.type='button';css(b1,bs);}
  var b2=mk('button',null,'重开本关');
  if(b2){b2.id='pauseRestartBtn';b2.type='button';css(b2,bs);}
  var b3=mk('button',null,'返回主菜单');
  if(b3){b3.id='pauseMenuBtn';b3.type='button';css(b3,bs);}
  if(b1){row.appendChild(b1);on(b1,'pointerdown',throttle(function(){try{window.closeWardrobe();}catch(e){}}));on(b1,'click',throttle(function(){try{window.closeWardrobe();}catch(e){}}));}
  if(b2){row.appendChild(b2);on(b2,'pointerdown',throttle(function(){try{window.closeWardrobe();}catch(e){}try{if(typeof window.startLevel==='function')window.startLevel(G.level,G.tutorial);}catch(e){}}));on(b2,'click',throttle(function(){try{window.closeWardrobe();}catch(e){}try{if(typeof window.startLevel==='function')window.startLevel(G.level,G.tutorial);}catch(e){}}));}
  if(b3){row.appendChild(b3);on(b3,'pointerdown',throttle(function(){try{window.closeWardrobe();}catch(e){}try{if(typeof window.showMenu==='function')window.showMenu();}catch(e){}}));on(b3,'click',throttle(function(){try{window.closeWardrobe();}catch(e){}try{if(typeof window.showMenu==='function')window.showMenu();}catch(e){}}));}
  m.appendChild(row);
  var panel=qs('#wardrobe .panel');
  if(panel&&panel.insertBefore){panel.insertBefore(m,panel.firstChild);}
  else if(document.body&&document.body.appendChild){document.body.appendChild(m);}
  return m;
}catch(e){return null;}
}

/* ---------- 3. 教程面板避开按钮 ---------- */
function tutLayout(){
try{
  var t=qs('#tutorial');
  var px=86;
  try{px=(window.innerHeight>window.innerWidth)?190:86;}catch(e){px=86;}
  if(t&&t.style){
    t.style.zIndex='18';
    t.style.maxWidth='min(520px, 92vw)';
    t.style.bottom='calc(env(safe-area-inset-bottom,0px) + '+px+'px)';
    try{if(!t.style.position||t.style.position==='static')t.style.position='relative';}catch(e){}
  }
  var tb=qs('#touchBtns'); if(tb&&tb.style)tb.style.zIndex='60';
  var jb=qs('#joyBase'); if(jb&&jb.style)jb.style.zIndex='60';
  G.tutPanelOk=true;
}catch(e){}
}
function ensureTutCollapse(){
try{
  var t=qs('#tutorial'); if(!t)return;
  if(document.getElementById('tutCollapseBtn'))return;
  var b=mk('button',null,'收起');
  if(!b)return;
  b.id='tutCollapseBtn';b.type='button';
  css(b,'position:absolute;top:8px;right:8px;z-index:23;display:inline-block;padding:6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.6);color:#fff;font-size:13px;font-weight:600;line-height:1.2;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none;');
  var f=function(){
    try{
      var p=qs('#tutorial .panel');
      if(!p)return;
      var vis=(p.style.display==='none')?'':'none';
      p.style.display=vis;
      b.textContent=(vis==='')?'收起':'展开教程';
    }catch(e){}
  };
  on(b,'pointerdown',throttle(f));
  on(b,'click',throttle(f));
  if(t.appendChild)t.appendChild(b);
}catch(e){}
}

/* ---------- 4. 电脑端隐藏虚拟按钮 ---------- */
function applyTouchUI(){
try{
  var coarse=true;
  try{
    if(window.matchMedia&&typeof window.matchMedia==='function'){coarse=!!window.matchMedia('(pointer:coarse)').matches;}
    else{coarse=true;}
  }catch(e){coarse=true;}
  var mp=0;
  try{mp=(navigator&&(navigator.maxTouchPoints||navigator.msMaxTouchPoints||0))||0;}catch(e){mp=0;}
  var hasTouch=false;
  try{hasTouch=('ontouchstart' in window)||mp>0;}catch(e){hasTouch=mp>0;}
  var isTouch=hasTouch&&coarse;
  var tb=qs('#touchBtns');
  var jb=qs('#joyBase');
  if(!isTouch){
    if(tb&&tb.style)tb.style.display='none';
    if(jb&&jb.style)jb.style.display='none';
    return;
  }
  if(G.state==='play'){
    if(tb&&tb.style)tb.style.display='flex';
    if(jb&&jb.style)jb.style.display='block';
  }
}catch(e){}
}
try{window.__applyTouchUI=applyTouchUI;}catch(e){}
G.touchUIOk=true;

try{
  if(typeof window.startLevel==='function'&&!window.startLevel.__v17d){
    var _sl=window.startLevel;
    var s=function(){
      var r;
      try{r=_sl.apply(this,arguments);}catch(e){}
      try{G.paused=false;}catch(e){}
      try{applyTouchUI();}catch(e){}
      try{tutLayout();}catch(e){}
      return r;
    };
    s.__v17d=true; window.startLevel=s;
  }
}catch(e){}

function initPatch(){
try{ensurePauseMenu();}catch(e){}
try{ensureTutCollapse();}catch(e){}
try{tutLayout();}catch(e){}
try{applyTouchUI();}catch(e){}
}
on(window,'resize',function(){try{tutLayout();}catch(e){}try{applyTouchUI();}catch(e){}});
on(window,'orientationchange',function(){try{tutLayout();}catch(e){}try{applyTouchUI();}catch(e){}});
try{
  if(document.readyState==='loading'){on(document,'DOMContentLoaded',function(){initPatch();});}
  else{initPatch();}
}catch(e){}

}catch(e){}
})();
/* ===== v17e.js ===== */
/* ================= v17e 覆盖补丁：技能冷却显示 / 受击方向提示 / 小地图 ================= */
(function () {
  try {
    var G = window.G || (window.G = {});
    if (G._v17e) return;
    G._v17e = true;

    /* ---------------- 1. 技能冷却显示 ---------------- */
    try {
      var cdList = [
        { id: 'btnFire',  label: '激光', key: 'cdL' },
        { id: 'btnPulse', label: '脉冲', key: 'cdP' },
        { id: 'btnBlade', label: '光刃', key: 'cdB' }
      ];
      var lightBtn = document.getElementById('btnLight');
      var allBtns = cdList.map(function (c) { return document.getElementById(c.id); });

      [lightBtn].concat(allBtns).forEach(function (b) {
        if (!b) return;
        try {
          b.style.whiteSpace = 'pre-line';
          b.style.lineHeight = '1.15';
          b.style.textAlign = 'center';
          b.style.transition = 'opacity .12s linear';
          b.style.webkitUserSelect = 'none';
          b.style.userSelect = 'none';
          b.style.touchAction = 'none';
        } catch (e) {}
      });

      function lightLocked() {
        return !!(G.overheatLock || G.heatLock || G.lightLock || G.lightLocked ||
                  G.overheated || G.cooling || G.locked);
      }

      setInterval(function () {
        try {
          for (var i = 0; i < cdList.length; i++) {
            var btn = allBtns[i];
            if (!btn) continue;
            var cd = Number(G[cdList[i].key]);
            if (!isFinite(cd) || cd < 0) cd = 0;
            if (cd > 0) {
              btn.textContent = cdList[i].label + '\n' + cd.toFixed(1);
              btn.style.opacity = '0.55';
            } else {
              btn.textContent = cdList[i].label;
              btn.style.opacity = '1';
            }
          }
          if (lightBtn) {
            if (lightLocked()) {
              lightBtn.textContent = '散热中';
              lightBtn.style.opacity = '0.55';
            } else {
              lightBtn.textContent = G.lightOn ? '手电开' : '手电关';
              lightBtn.style.opacity = '1';
            }
          }
          G.cdDisplayOk = true;
        } catch (e) {}
      }, 100);
    } catch (e) {}

    /* ---------------- 2. 受击方向提示 ---------------- */
    try {
      var hurtDir = null, lastHp = null, hideTimer = null, edgeTimer = null;

      function ensureHurtDir() {
        if (hurtDir && document.body && document.body.contains(hurtDir)) return hurtDir;
        var d = document.getElementById('hurtDir');
        if (!d) {
          d = document.createElement('div');
          d.id = 'hurtDir';
          d.style.position = 'fixed';
          d.style.left = '50%';
          d.style.top = '50%';
          d.style.width = '120px';
          d.style.height = '120px';
          d.style.marginLeft = '-60px';
          d.style.marginTop = '-60px';
          d.style.pointerEvents = 'none';
          d.style.zIndex = '30';
          d.style.display = 'none';
          d.style.transformOrigin = '50% 50%';
          var a = document.createElement('div');
          a.textContent = '▲';
          a.style.position = 'absolute';
          a.style.top = '0px';
          a.style.left = '0px';
          a.style.right = '0px';
          a.style.textAlign = 'center';
          a.style.fontSize = '30px';
          a.style.lineHeight = '1';
          a.style.color = '#ff3b3b';
          a.style.textShadow = '0 0 10px rgba(255,40,40,.9)';
          d.appendChild(a);
          document.body.appendChild(d);
        }
        d.style.display = 'none';
        d.style.transform = 'rotate(0deg)';
        hurtDir = d;
        return d;
      }

      function flashEdge() {
        try {
          var t = document.body || document.documentElement;
          if (!t) return;
          t.style.boxShadow = 'inset 0 0 90px rgba(255,40,40,.55)';
          if (edgeTimer) clearTimeout(edgeTimer);
          edgeTimer = setTimeout(function () {
            try { if (t) t.style.boxShadow = ''; } catch (e) {}
          }, 600);
        } catch (e) {}
      }

      function nearestEnemy() {
        try {
          var arr = G.enemies, best = null, bd = Infinity;
          if (!arr || !arr.length) return null;
          for (var i = 0; i < arr.length; i++) {
            var e = arr[i];
            if (!e || e.dead) continue;
            if (typeof e.x !== 'number' || typeof e.y !== 'number') continue;
            var dx = e.x - G.px, dy = e.y - G.py, d = dx * dx + dy * dy;
            if (d < bd) { bd = d; best = e; }
          }
          return best;
        } catch (e) { return null; }
      }

      setInterval(function () {
        try {
          var hp = Number(G.hp);
          if (!isFinite(hp)) { lastHp = null; return; }
          if (lastHp !== null && hp < lastHp - 0.0001) {
            var d = ensureHurtDir();
            var e = nearestEnemy();
            if (e) {
              var ang = Math.atan2(e.y - G.py, e.x - G.px);
              G.lastHurtAngle = ang;
              d.style.display = 'block';
              d.style.transform = 'rotate(' + (ang * 180 / Math.PI + 90) + 'deg)';
              if (hideTimer) clearTimeout(hideTimer);
              hideTimer = setTimeout(function () {
                try { if (hurtDir) hurtDir.style.display = 'none'; } catch (e2) {}
              }, 600);
            }
            flashEdge();
            G.hurtDirOk = true;
          }
          lastHp = hp;
        } catch (e) {}
      }, 80);
    } catch (e) {}

    /* ---------------- 3. 小地图 ---------------- */
    try {
      var mm = null, mmCtx = null;
      if (!G.exploredRooms || typeof G.exploredRooms !== 'object') G.exploredRooms = {};

      function ensureMinimap() {
        if (mm && document.body && document.body.contains(mm)) return mm;
        var c = document.getElementById('minimap');
        if (!c) {
          c = document.createElement('canvas');
          c.id = 'minimap';
          c.width = 132;
          c.height = 132;
          document.body.appendChild(c);
        }
        c.style.position = 'fixed';
        c.style.top = '64px';
        c.style.right = '12px';
        c.style.width = '132px';
        c.style.height = '132px';
        c.style.zIndex = '15';
        c.style.pointerEvents = 'none';
        c.style.background = 'rgba(5,10,18,.72)';
        c.style.border = '1px solid rgba(120,180,255,.38)';
        c.style.borderRadius = '10px';
        c.style.boxShadow = '0 2px 10px rgba(0,0,0,.45)';
        mm = c;
        mmCtx = c.getContext ? c.getContext('2d') : null;
        return mm;
      }

      function roomKey(r, i) {
        if (r && typeof r.gx === 'number' && typeof r.gy === 'number') return r.gx + ',' + r.gy;
        if (r && (r.idx !== undefined)) return 'i' + r.idx;
        return 'r' + i;
      }

      function roomOf(x, y, rooms) {
        if (typeof x !== 'number' || typeof y !== 'number' || !rooms) return null;
        for (var i = 0; i < rooms.length; i++) {
          var r = rooms[i];
          if (!r) continue;
          if (typeof r.x !== 'number' || typeof r.y !== 'number') continue;
          if (x >= r.x && x <= r.x + (r.w || 0) && y >= r.y && y <= r.y + (r.h || 0)) return r;
        }
        return null;
      }

      setInterval(function () {
        try {
          var c = ensureMinimap();
          if (G.state !== 'play' || !G.data || !G.data.rooms || !G.data.rooms.length) {
            c.style.display = 'none';
            return;
          }
          c.style.display = 'block';
          if (!mmCtx) return;

          var ctx = mmCtx, S = 132;
          var d = G.data;
          var mw = Number(d.mapW) > 0 ? Number(d.mapW) : 1;
          var mh = Number(d.mapH) > 0 ? Number(d.mapH) : 1;
          var sx = S / mw, sy = S / mh;
          var rooms = d.rooms;

          ctx.clearRect(0, 0, S, S);

          var pr = roomOf(G.px, G.py, rooms);
          if (pr) G.exploredRooms[roomKey(pr, rooms.indexOf(pr))] = true;

          for (var i = 0; i < rooms.length; i++) {
            var r = rooms[i];
            if (!r || typeof r.x !== 'number' || typeof r.y !== 'number') continue;
            var k = roomKey(r, i);
            var ex = !!G.exploredRooms[k];
            var rx = r.x * sx, ry = r.y * sy;
            var rw = Math.max(2, (r.w || 0) * sx), rh = Math.max(2, (r.h || 0) * sy);
            if (ex) {
              ctx.fillStyle = 'rgba(110,180,255,.35)';
              ctx.fillRect(rx, ry, rw, rh);
              ctx.strokeStyle = 'rgba(150,205,255,.85)';
              ctx.lineWidth = 1;
              ctx.strokeRect(rx + .5, ry + .5, rw - 1, rh - 1);
            } else {
              ctx.fillStyle = 'rgba(255,255,255,.05)';
              ctx.fillRect(rx, ry, rw, rh);
              ctx.strokeStyle = 'rgba(255,255,255,.12)';
              ctx.lineWidth = 1;
              ctx.strokeRect(rx + .5, ry + .5, rw - 1, rh - 1);
              ctx.fillStyle = 'rgba(255,255,255,.32)';
              ctx.font = '10px monospace';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('?', rx + rw / 2, ry + rh / 2);
            }
          }

          var saves = d.saves || [];
          for (var s = 0; s < saves.length; s++) {
            var sv = saves[s];
            if (!sv || typeof sv.x !== 'number' || typeof sv.y !== 'number') continue;
            var sr = roomOf(sv.x, sv.y, rooms);
            if (!sr) continue;
            if (!G.exploredRooms[roomKey(sr, rooms.indexOf(sr))]) continue;
            ctx.fillStyle = '#4dff88';
            ctx.beginPath();
            ctx.arc(sv.x * sx, sv.y * sy, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }

          var ex2 = d.exit;
          if (ex2 && typeof ex2.x === 'number' && typeof ex2.y === 'number') {
            var er = roomOf(ex2.x, ex2.y, rooms);
            if (er && G.exploredRooms[roomKey(er, rooms.indexOf(er))]) {
              ctx.fillStyle = '#ffd24d';
              ctx.fillRect(ex2.x * sx - 3.5, ex2.y * sy - 3.5, 7, 7);
            }
          }

          if (typeof G.px === 'number' && typeof G.py === 'number') {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(G.px * sx, G.py * sy, 3, 0, Math.PI * 2);
            ctx.fill();
          }

          try { G.exploredCount = Object.keys(G.exploredRooms).length; } catch (e2) { G.exploredCount = 0; }
          G.minimapOk = true;
        } catch (e) {}
      }, 250);
    } catch (e) {}
  } catch (e) {}
})();
/* ================= v17e 补丁结束 ================= */
/* ===== v18a.js ===== */
(function(){try{
if(typeof window==='undefined')return;
if(!window.G)window.G={};
var G=window.G;
if(G._v18a)return;
G._v18a=true;

var KEEP=['talent','wardrobe','win','dead'];

function el(id){try{return document.getElementById(id);}catch(e){return null;}}

function isTutorialOpen(){
  try{
    var t=el('tutorial');
    if(!t)return false;
    var cs=getComputedStyle(t);
    return cs.display!=='none'&&cs.visibility!=='hidden';
  }catch(e){return false;}
}

/* ---- A1: 包装 updateDarkness，防止遮罩被清空 ---- */
try{
  if(window.GameScene&&GameScene.prototype&&GameScene.prototype.updateDarkness&&!GameScene.prototype.updateDarkness.__v18a){
    var origUD=GameScene.prototype.updateDarkness;
    var wrapped=function(){
      try{
        var st=G.state;
        var tutOpen=isTutorialOpen();
        var keep=(KEEP.indexOf(st)>=0)||(tutOpen&&st!=='menu');
        var hasPlayer=!!(this&&this.player)||G.px!=null||G.py!=null;
        var hasScene=!!G.scene;
        if(keep&&st!=='menu'&&hasScene&&hasPlayer){
          var prev=G.state;
          G.state='play';
          try{
            return origUD.apply(this,arguments);
          }finally{
            G.state=prev;
          }
        }
        return origUD.apply(this,arguments);
      }catch(e){
        try{
          if(G.state)G.state=G.state;
          return origUD.apply(this,arguments);
        }catch(_){return undefined;}
      }
    };
    wrapped.__v18a=true;
    GameScene.prototype.updateDarkness=wrapped;
  }
}catch(e){}

/* ---- A2: 强制层级与背景 ---- */
function forceDarkStyles(){
  try{
    var dc=el('darkCanvas');
    if(dc&&dc.style){
      dc.style.zIndex='10';
      dc.style.display='block';
      dc.style.visibility='visible';
      try{dc.style.position='fixed';}catch(e){}
    }
    var ovs=document.querySelectorAll('.overlay');
    for(var i=0;i<ovs.length;i++){
      var ov=ovs[i];
      if(!ov||!ov.style)continue;
      if(ov.id==='tutorial'){
        ov.style.zIndex='35';
        ov.style.background='rgba(2,5,10,.78)';
        ov.style.backgroundColor='rgba(2,5,10,.78)';
      }else{
        ov.style.zIndex='40';
        ov.style.background='rgba(2,5,10,.78)';
        ov.style.backgroundColor='rgba(2,5,10,.78)';
      }
    }
  }catch(e){}
}

function markKeep(){
  try{
    forceDarkStyles();
    G.darkOverlayKept=true;
    G.darkOverlayState=G.state;
  }catch(e){}
}

/* ---- 包装全局 overlay 打开函数 ---- */
function wrapGlobal(name){
  try{
    var f=window[name];
    if(typeof f==='function'&&!f.__v18a){
      var w=function(){
        var r;
        try{r=f.apply(this,arguments);}finally{}
        try{markKeep();}catch(e){}
        try{setTimeout(markKeep,0);}catch(e){}
        try{setTimeout(markKeep,120);}catch(e){}
        return r;
      };
      w.__v18a=true;
      window[name]=w;
    }
  }catch(e){}
}
wrapGlobal('showTalentChoice');
wrapGlobal('openWardrobe');
wrapGlobal('showResult');

try{forceDarkStyles();}catch(e){}
try{setTimeout(markKeep,300);}catch(e){}

/* ---- A3: QA 检查 ---- */
function readZ(id){
  try{
    var e2=el(id);
    if(!e2)return null;
    var cs=getComputedStyle(e2);
    var v=parseInt(cs.zIndex,10);
    if(isNaN(v))v=parseInt(e2.style.zIndex,10);
    return isNaN(v)?null:v;
  }catch(e){return null;}
}
window.__darkOverlayCheck=function(){
  try{
    var dc=el('darkCanvas');
    var darkVisible=false;
    if(dc){
      var cs=getComputedStyle(dc);
      darkVisible=(cs.display!=='none')&&(cs.visibility!=='hidden');
    }
    return {
      darkVisible:darkVisible,
      darkZ:readZ('darkCanvas'),
      talentZ:readZ('talent'),
      wardrobeZ:readZ('wardrobe'),
      resultZ:readZ('result'),
      tutorialZ:readZ('tutorial'),
      state:G.state,
      kept:!!G.darkOverlayKept
    };
  }catch(e){
    return {error:String(e)};
  }
};
}catch(e){if(window.G)window.G._v18a=window.G._v18a||true;}
})();
/* ===== v18b.js ===== */
(function(){
  try{
    if(typeof G==='undefined'||!G) return;
    if(G._v18b) return;
    G._v18b=true;

    // ---------- 1. DOM 元素 ----------
    function el(id,tag,css,parent){
      var e=document.getElementById(id);
      if(!e){
        e=document.createElement(tag||'div');
        e.id=id;
        if(css) e.style.cssText=css;
        (parent||document.body).appendChild(e);
      }
      return e;
    }
    var goalTip=el('goalTip','div','position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:26;background:rgba(10,14,22,.78);color:#e8f0ff;font:13px/1.5 "Microsoft YaHei",sans-serif;padding:8px 16px;border-radius:10px;pointer-events:none;display:none;max-width:88vw;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.4);');
    var barWrap=el('exitBarWrap','div','position:fixed;left:50%;bottom:12%;transform:translateX(-50%);z-index:27;width:min(420px,80vw);background:rgba(8,10,16,.8);border:1px solid rgba(255,215,80,.35);border-radius:10px;padding:8px 10px 10px;pointer-events:none;display:none;text-align:center;box-shadow:0 2px 12px rgba(0,0,0,.5);');
    var barTrack=document.createElement('div');
    barTrack.style.cssText='width:100%;height:12px;background:rgba(255,255,255,.08);border-radius:6px;overflow:hidden;margin-top:2px;';
    var barFill=el('exitBarFill','div','height:100%;width:0%;background:linear-gradient(90deg,#ffd24a,#ffb020);border-radius:6px;transition:width .08s linear;');
    barTrack.appendChild(barFill);
    barWrap.appendChild(barTrack);
    var barTxt=el('exitBarTxt','div','color:#ffe28a;font:12px/1.6 "Microsoft YaHei",sans-serif;margin-top:5px;');
    barTxt.textContent='输电进度 0.0 / 3.0 秒';
    barWrap.appendChild(barTxt);

    // ---------- 5. 教程最后一步文案 ----------
    try{
      if(typeof TUT_STEPS!=='undefined'&&TUT_STEPS&&TUT_STEPS.length>=6){
        TUT_STEPS[5].title='🚪 通关：关灯输电3秒';
        TUT_STEPS[5].body='找到金色出口门，关灯站进金圈，电量≥0.8%时持续输电3秒即通关；开灯或离开金圈进度会衰减。';
      }
    }catch(e2){}

    // ---------- 2 & 3. 包装 update ----------
    var lastGoalT=0;
    function distExit(){
      try{
        if(!G.data||!G.data.exit) return 99999;
        var dx=(G.px||0)-G.data.exit.x, dy=(G.py||0)-G.data.exit.y;
        return Math.sqrt(dx*dx+dy*dy);
      }catch(e){ return 99999; }
    }
    if(typeof GameScene!=='undefined'&&GameScene.prototype&&GameScene.prototype.update){
      var _u18b=GameScene.prototype.update;
      if(!_u18b.__v18b){
        var wrapped=function(time,delta){
          if(typeof _u18b==='function'){ try{ _u18b.call(this,time,delta); }catch(e){} }
          try{
            var now=(typeof performance!=='undefined'?performance.now():Date.now());
            var isPlay=(G.state==='play');
            // goalTip
            if(isPlay){
              if(now-lastGoalT>150){
                lastGoalT=now;
                var d=distExit();
                var bat=+(G.battery||0);
                var txt='';
                if(d>260){
                  txt='🎯 目标：找到金色出口门（小地图金块）';
                }else if(d<=74){
                  if(G.lightOn){
                    txt='⚠️ 开着灯不能输电，先关灯（F）';
                  }else if(bat<0.8){
                    txt='🔋 电量不足0.8%，先去充电桩关灯充电';
                  }else{
                    txt='⚡ 输电中…保持关灯别离开金圈';
                  }
                }else{
                  if(G.lightOn){
                    txt='🚪 出口就在附近！关灯（F）站进金圈输电';
                  }else{
                    txt='🚪 出口就在附近！站进金圈（保持关灯）';
                  }
                }
                if(goalTip.textContent!==txt) goalTip.textContent=txt;
                G.goalText=txt;
              }
              goalTip.style.display='block';
            }else{
              goalTip.style.display='none';
              G.goalText='';
            }
            // exit bar
            var d2=isPlay?distExit():99999;
            var inCircle=(d2<=74);
            var sec=+(G.exitSec||0);
            if(isPlay&&(sec>0||inCircle)){
              var pct=Math.max(0,Math.min(100,sec/3*100));
              G.exitBarPct=pct;
              barFill.style.width=pct+'%';
              barTxt.textContent='输电进度 '+sec.toFixed(1)+' / 3.0 秒';
              barWrap.style.display='block';
            }else{
              G.exitBarPct=0;
              barWrap.style.display='none';
            }
          }catch(e){}
        };
        wrapped.__v18b=true;
        GameScene.prototype.update=wrapped;
      }
    }

    // ---------- 4. 菜单说明 ----------
    function injectWinRule(){
      try{
        var panel=document.querySelector('#menu .panel');
        if(!panel) return;
        var w=document.getElementById('winRule');
        var txt='🏆 怎么算通关：找到金色出口门 → 关灯站进金圈 → 电量≥0.8% 持续输电3秒（开灯/离开进度会衰减）→ 通关进下一关。评级看剩余电量：S≥3.4%且零死亡击杀≥2，A≥2.2%，B≥1.2%。';
        if(!w){
          w=document.createElement('div');
          w.id='winRule';
          w.style.cssText='margin-top:10px;padding:8px 10px;background:rgba(0,0,0,.35);border-radius:8px;color:#cfd8e8;font-size:12px;line-height:1.6;text-align:left;';
          panel.appendChild(w);
        }
        if(w.textContent!==txt) w.textContent=txt;
      }catch(e){}
    }
    if(typeof showMenu==='function'){
      var _m18b=showMenu;
      if(!_m18b.__v18b){
        var wm=function(){
          var r=_m18b.apply(this,arguments);
          try{ injectWinRule(); }catch(e){}
          return r;
        };
        wm.__v18b=true;
        if(typeof window!=='undefined') window.showMenu=wm; else showMenu=wm;
      }
    }
    try{ injectWinRule(); }catch(e){}

    // ---------- 6. 结算说明 ----------
    if(typeof showResult==='function'){
      var _r18b=showResult;
      if(!_r18b.__v18b){
        var wr=function(){
          var r=_r18b.apply(this,arguments);
          try{
            if(G.state==='win'){
              var body=document.getElementById('resultBody');
              if(body&&(body.innerHTML||'').indexOf('评级规则')===-1){
                var line=document.createElement('div');
                line.style.cssText='margin-top:8px;padding:6px 8px;background:rgba(0,0,0,.3);border-radius:6px;color:#aebacb;font-size:12px;line-height:1.6;text-align:left;';
                line.innerHTML='<b>评级规则</b>：S＝剩电≥3.4% 且零死亡且击杀≥2；A＝剩电≥2.2%；B＝剩电≥1.2%；否则 C。';
                body.appendChild(line);
              }
            }
          }catch(e){}
          return r;
        };
        wr.__v18b=true;
        if(typeof window!=='undefined') window.showResult=wr; else showResult=wr;
      }
    }
  }catch(err){ if(typeof console!=='undefined'&&console.warn) console.warn('[v18b]',err); }
})();
/* ===== v18c.js ===== */
;(function(){
'use strict';
try{
  if(typeof G==='undefined'||!G)return;
  if(G._v18c)return;
  G._v18c=true;
  var RULE='评级规则：综合分=剩余电量(40)+击杀(25)+零死亡(20)+时间(15)，S≥60 A≥50 B≥38。潜行快通或战斗清怪都能S。';
  var WIN_DESC = '🏆 怎么算通关：找到金色出口门 → 关灯站进金圈 → 电量≥0.8% 持续输电3秒（总耗电0.6%，开灯/离开进度衰减）→ 通关进下一关。';
  function fixWinRule(){
    try{
      var el=document.getElementById('winRule');
      if(el){el.innerHTML=WIN_DESC+RULE;}
    }catch(e){}
  }
  try{
    if(typeof GameScene!=='undefined'&&GameScene.prototype&&typeof GameScene.prototype.updateSystems==='function'){
      var _upd=GameScene.prototype.updateSystems;
      GameScene.prototype.updateSystems=function(dt){
        var d=(typeof dt==='number'&&isFinite(dt))?Math.min(0.05,Math.max(0,dt)):0;
        var sB=Number(G.battery)||0,sE=Number(G.exitSec)||0;
        _upd.call(this,d);
        try{
          if(G.state==='win')return;
          if(G.tutorial)return;
          if(G.state!=='play')return;
          var ex=G.data&&G.data.exit;
          if(!ex||typeof ex.x!=='number'||typeof ex.y!=='number')return;
          var dx=(Number(G.px)||0)-ex.x,dy=(Number(G.py)||0)-ex.y;
          var dist=Math.sqrt(dx*dx+dy*dy);
          var inside=dist<74;
          var lightOff=!G.lightOn;
          if(inside&&lightOff&&(sB>=0.8||sE>0)){
            G.exitSec=sE+d;
            G.battery=Math.max(0,sB-0.20*d);
            G.chargeT=G.exitSec/3;
            G.transmitting=true;
            if(G.exitSec>=3&&typeof finishWin==='function')finishWin();
          }else if(inside&&lightOff){
            G.battery=sB;
            G.exitSec=Math.max(0,sE-d*0.5);
            G.transmitting=false;
          }else{
            G.exitSec=Math.max(0,sE-d*0.5);
            G.transmitting=false;
            if(inside&&G.lightOn)G.battery=sB;
          }
        }catch(e){}
      };
    }
  }catch(e){}
  function gradeOf(t){return t>=60?'S':t>=50?'A':t>=38?'B':'C';}
  try{
    var _sr=(typeof showResult==='function')?showResult:null;
    if(_sr){
      window.showResult=function(){
        var r=_sr.apply(this,arguments);
        try{
          if(arguments[0]){
            var batt=Math.max(0,Math.min(5,Number(G.battery)||0));
            var kills=Number(G.kills)||0,deaths=Number(G.deaths)||0,time=Number(G.time)||0;
            var pB=batt/5*40,pK=Math.min(kills,6)/6*25;
            var pD=deaths===0?20:Math.max(0,20-deaths*8);
            var pT=time<=90?15:time<=180?10:time<=300?5:0;
            var total=Math.round((pB+pK+pD+pT)*10)/10;
            G.lastScore=total;
            G.scoreParts={batt:Math.round(pB*10)/10,kill:Math.round(pK*10)/10,death:pD,time:pT};
            var g=gradeOf(total);
            G.lastGrade=g;
            var el=document.getElementById('resultBody');
            if(el){
              var h=el.innerHTML||'';
              h=h.replace(/<b>[^<]*<\/b>/,'<b>'+g+'</b>');
              h=h.replace(/评级规则[^<]*/g,'');
              if(h.indexOf(RULE)<0){h+='<br>'+RULE;}
              el.innerHTML=h;
            }
          }
        }catch(e){}
        return r;
      };
    }
  }catch(e){}
  try{
    if(typeof showMenu==='function'){
      var _sm=showMenu;
      window.showMenu=function(){
        var r=_sm.apply(this,arguments);
        try{fixWinRule();}catch(e){}
        return r;
      };
    }
  }catch(e){}
  try{
    if(typeof startLevel==='function'){
      var _sl=startLevel;
      window.startLevel=function(){
        var r=_sl.apply(this,arguments);
        try{
          G.exploredRooms={};G.exploredCount=0;G.exitSec=0;G.chargeT=0;
          G.heatLock=0;G.overheated=false;G.heat=0;G.kills=0;G.deaths=0;
          G.goalText='';G.exitBarPct=0;G.transmitting=false;
        }catch(e){}
        return r;
      };
    }
  }catch(e){}
  try{
    G.version='v18';
    if(typeof document!=='undefined'&&document){
      document.title='余电 v18 · 只剩5%电量';
      var sels=['h1','.title','#menuLevel','.subtitle'];
      for(var i=0;i<sels.length;i++){
        var list=document.querySelectorAll(sels[i]);
        for(var j=0;j<list.length;j++){
          var n=list[j];
          if(n&&n.innerHTML&&/v16|V16/.test(n.innerHTML)){
            n.innerHTML=n.innerHTML.replace(/v16/g,'v18').replace(/V16/g,'V18');
          }
        }
      }
      fixWinRule();
    }
  }catch(e){}
}catch(e){}
})();
/* ===== v18d.js ===== */
;(function(){
  try{
    if (typeof G === 'undefined' || !G) return;
    if (G._v18d) return;
    G._v18d = true;

    var nowMs = function(){ return Date.now(); };
    function sceneProto(){
      try{
        var s = G.scene;
        if (s && s.constructor && s.constructor.prototype) return s.constructor.prototype;
      }catch(e){}
      try{ if (window.GameScene && window.GameScene.prototype) return window.GameScene.prototype; }catch(e){}
      return null;
    }
    function pick(holderA, holderB, key){
      try{ if (holderA && typeof holderA[key] !== 'undefined') return holderA[key]; }catch(e){}
      try{ if (holderB && typeof holderB[key] !== 'undefined') return holderB[key]; }catch(e){}
      return undefined;
    }
    function computeRemain(lock, heat){
      var r = 0;
      try{
        if (typeof lock === 'number' && lock > r) r = lock;
        var h = Math.max(0, ((typeof heat === 'number' ? heat : 0) - 40) / 22);
        if (h > r) r = h;
      }catch(e){}
      return Math.round(r * 10) / 10;
    }
    function norm(a){
      while (a > Math.PI) a -= Math.PI * 2;
      while (a < -Math.PI) a += Math.PI * 2;
      return a;
    }

    /* ---------- #heatTxt ---------- */
    function ensureHeatTxt(){
      var el = document.getElementById('heatTxt');
      if (!el){
        el = document.createElement('div');
        el.id = 'heatTxt';
        el.style.cssText = 'position:fixed;left:50%;top:48px;transform:translateX(-50%);z-index:26;' +
          'font:12px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;color:#ff9a3c;' +
          'pointer-events:none;white-space:nowrap;text-shadow:0 1px 3px #000;display:none;';
        (document.body || document.documentElement).appendChild(el);
      }
      try{
        var wrap = document.getElementById('heatBarWrap') || document.getElementById('heatBar');
        if (wrap && wrap.getBoundingClientRect){
          var r = wrap.getBoundingClientRect();
          if (r && r.height) el.style.top = Math.max(2, Math.round(r.bottom + 4)) + 'px';
        }
      }catch(e){}
      return el;
    }

    var proto = sceneProto();

    /* ---------- 1. 过热同步：包装 update ---------- */
    if (proto && typeof proto.update === 'function' && !proto.update.__v18d){
      var origUpdate = proto.update;
      var wUpdate = function(time, delta){
        var r = origUpdate.apply(this, arguments);
        try{
          var s = this, g = G;
          var hasS = (s && typeof s.heat !== 'undefined');
          var heat = hasS ? (s.heat || 0) : (g.heat || 0);
          var lock = hasS ? (s.heatLock || 0) : (g.heatLock || 0);
          var over = hasS ? !!s.overheated : !!g.overheated;
          var dt = delta;
          if (typeof dt !== 'number' || !isFinite(dt) || dt <= 0) dt = 16;
          if (dt > 3) dt = dt / 1000;
          if (dt > 0.5) dt = 0.5;
          if (over && lock <= 0){
            var nh = Math.max(0, heat - 22 * dt);
            heat = nh;
            if (hasS) s.heat = nh; else g.heat = nh;
            if (nh < 40){
              over = false;
              if (hasS) s.overheated = false; else g.overheated = false;
            }
          }
          var remain = over ? computeRemain(lock, heat) : 0;
          g.heatRemain = remain;
          var el = ensureHeatTxt();
          if (over){
            el.textContent = '🔥 过热散热中 ' + remain.toFixed(1) + 's';
            el.style.display = 'block';
          } else {
            el.textContent = '';
            el.style.display = 'none';
          }
        }catch(e){}
        return r;
      };
      wUpdate.__v18d = true;
      proto.update = wUpdate;
    }

    /* ---------- 1b. 包装 toggleLight ---------- */
    try{
      var tgt = null;
      if (typeof window.toggleLight === 'function') tgt = window;
      if (!tgt && typeof G.toggleLight === 'function') tgt = G;
      if (tgt && typeof tgt.toggleLight === 'function' && !tgt.toggleLight.__v18d){
        var origToggle = tgt.toggleLight;
        var wToggle = function(){
          try{
            var over = !!pick(G, G.scene, 'overheated');
            var lock = pick(G, G.scene, 'heatLock') || 0;
            var heat = pick(G, G.scene, 'heat') || 0;
            var lightOn = !!pick(G, G.scene, 'lightOn');
            if (!lightOn && (over || lock > 0)){
              var remain = computeRemain(lock, heat);
              G.heatRemain = remain;
              G.heatHintSec = remain;
              if (typeof G.setHint === 'function') G.setHint('手电过热，散热中 ' + remain.toFixed(1) + 's');
              return false;
            }
          }catch(e){}
          return origToggle.apply(this, arguments);
        };
        wToggle.__v18d = true;
        tgt.toggleLight = wToggle;
      }
    }catch(e){}

    /* ---------- 2. 受击方向用实际来源 ---------- */
    function startHurtDirLock(){
      try{
        if (G._hurtDirTimer){ clearInterval(G._hurtDirTimer); G._hurtDirTimer = null; }
        var end = nowMs() + 650;
        var tick = function(){
          try{
            if (nowMs() > end){
              if (G._hurtDirTimer){ clearInterval(G._hurtDirTimer); G._hurtDirTimer = null; }
              return;
            }
            var src = G.lastHurtSrc;
            if (!src || typeof src.x !== 'number') return;
            var ang = Math.atan2((src.y || 0) - (G.py || 0), (src.x || 0) - (G.px || 0));
            G.lastHurtAngle = ang;
            G.lastHurtAt = nowMs();
            var el = document.getElementById('hurtDir');
            if (el){
              el.style.display = 'block';
              el.style.transform = 'rotate(' + (ang * 180 / Math.PI + 90) + 'deg)';
            }
          }catch(e){}
        };
        tick();
        G._hurtDirTimer = setInterval(tick, 50);
      }catch(e){}
    }

    if (proto){
      var srcHooks = ['onEshotPlayer', 'onEnemyTouch'];
      for (var hi = 0; hi < srcHooks.length; hi++){
        (function(name){
          try{
            var f = proto[name];
            if (typeof f !== 'function' || f.__v18d) return;
            var w = function(){
              try{
                var s = arguments[1];
                if (s && typeof s.x === 'number' && typeof s.y === 'number'){
                  G._pendingHurtSrc = { x: s.x, y: s.y, at: nowMs() };
                }
              }catch(e){}
              return f.apply(this, arguments);
            };
            w.__v18d = true;
            proto[name] = w;
          }catch(e){}
        })(srcHooks[hi]);
      }

      try{
        if (typeof proto.hurtPlayer === 'function' && !proto.hurtPlayer.__v18d){
          var origHurt = proto.hurtPlayer;
          var wHurt = function(d, dr, src){
            var source = null;
            try{
              if (src && typeof src.x === 'number' && typeof src.y === 'number') source = { x: src.x, y: src.y };
              if (!source){
                var p = G._pendingHurtSrc;
                if (p && typeof p.x === 'number' && (nowMs() - p.at) < 500) source = { x: p.x, y: p.y };
              }
            }catch(e){}
            if (source){
              G.lastHurtSrc = source;
              G.lastHurtAngle = Math.atan2(source.y - (G.py || 0), source.x - (G.px || 0));
              G.lastHurtAt = nowMs();
            }
            var r = origHurt.apply(this, arguments);
            if (source) startHurtDirLock();
            return r;
          };
          wHurt.__v18d = true;
          proto.hurtPlayer = wHurt;
        }
      }catch(e){}
    }

    /* ---------- 3. 墙体阴影 + 低电闪烁 ---------- */
    function v18dDarkOverlay(){
      var canvas = document.getElementById('darkCanvas');
      if (!canvas || !canvas.getContext) return;
      var ctx = canvas.getContext('2d');
      if (!ctx) return;
      var st = String(pick(G, G.scene, 'state') || '');
      var lightOn = !!pick(G, G.scene, 'lightOn');
      var okState = (st === 'play' || st === 'talent' || st === 'wardrobe' || st === 'win' || st === 'dead');
      G.shadowOk = false;
      G.shadowCount = 0;
      if (!lightOn || !okState) return;
      var cam = null;
      try{ cam = (G.scene && G.scene.cameras && G.scene.cameras.main) ? G.scene.cameras.main : null; }catch(e){}
      if (!cam) return;
      var rect = canvas.getBoundingClientRect();
      if (!rect || !rect.width || !rect.height) return;
      var camW = cam.width || 0;
      if (!camW){
        try{ camW = (G.scene.game && G.scene.game.config && G.scene.game.config.width) || 960; }catch(e){ camW = 960; }
      }
      var k = rect.width / camW;
      if (!(k > 0)) return;
      var dpr = 1;
      try{ dpr = Math.min(2, window.devicePixelRatio || 1); }catch(e){ dpr = 1; }
      var sx0 = cam.scrollX || 0, sy0 = cam.scrollY || 0;
      var ppx = ((G.px || 0) - sx0) * k, ppy = ((G.py || 0) - sy0) * k;
      var focus = parseInt(pick(G, G.scene, 'focus'), 10);
      if (!(focus >= 0 && focus <= 2)) focus = 0;
      var ranges = [430, 340, 260];
      var reach = ranges[focus] + 80;
      var aim = (typeof pick(G, G.scene, 'aimAngle') === 'number') ? pick(G, G.scene, 'aimAngle') : 0;
      var rooms = (G.data && G.data.rooms) ? G.data.rooms : [];
      var count = 0;
      var d260 = 260 * k;
      ctx.save();
      try{ ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }catch(e){}
      ctx.fillStyle = 'rgba(1,3,10,0.92)';
      for (var ri = 0; ri < rooms.length; ri++){
        var bl = rooms[ri] && rooms[ri].blocks;
        if (!bl) continue;
        for (var bi = 0; bi < bl.length; bi++){
          try{
            var b = bl[bi];
            if (!b) continue;
            var cx = (b.x || 0) + (b.w || 0) / 2;
            var cy = (b.y || 0) + (b.h || 0) / 2;
            var dx = cx - (G.px || 0), dy = cy - (G.py || 0);
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > reach) continue;
            if (Math.abs(norm(Math.atan2(dy, dx) - aim)) >= 1.2) continue;
            var corners = [
              [(b.x || 0) - sx0, (b.y || 0) - sy0],
              [(b.x || 0) + (b.w || 0) - sx0, (b.y || 0) - sy0],
              [(b.x || 0) + (b.w || 0) - sx0, (b.y || 0) + (b.h || 0) - sy0],
              [(b.x || 0) - sx0, (b.y || 0) + (b.h || 0) - sy0]
            ];
            var pts = [], i, minX = 0, maxX = 0, minA = Infinity, maxA = -Infinity, a;
            for (i = 0; i < 4; i++){
              var pxs = corners[i][0] * k, pys = corners[i][1] * k;
              a = Math.atan2(pys - ppy, pxs - ppx);
              pts.push({ x: pxs, y: pys, a: a });
              if (a < minA){ minA = a; minX = i; }
              if (a > maxA){ maxA = a; maxX = i; }
            }
            var n1 = pts[minX], n2 = pts[maxX];
            function proj(p){
              var vx = p.x - ppx, vy = p.y - ppy;
              var L = Math.sqrt(vx * vx + vy * vy) || 1;
              return { x: p.x + vx / L * d260, y: p.y + vy / L * d260 };
            }
            var q1 = proj(n1), q2 = proj(n2);
            ctx.beginPath();
            ctx.moveTo(n1.x, n1.y);
            ctx.lineTo(n2.x, n2.y);
            ctx.lineTo(q2.x, q2.y);
            ctx.lineTo(q1.x, q1.y);
            ctx.closePath();
            ctx.fill();
            count++;
          }catch(e){}
        }
      }
      G.shadowCount = count;
      G.shadowOk = true;

      var battery = pick(G, G.scene, 'battery');
      if (typeof battery === 'number' && battery < 0.8){
        var alpha = 0.10 + 0.10 * Math.sin(nowMs() / 90);
        if (Math.random() < 0.05) alpha = 0.25;
        ctx.fillStyle = 'rgba(1,3,10,' + alpha.toFixed(3) + ')';
        ctx.fillRect(0, 0, rect.width, rect.height);
        G.flickerOk = true;
        G.flickerAlpha = alpha;
      } else {
        G.flickerOk = false;
        G.flickerAlpha = 0;
      }
      try{ ctx.restore(); }catch(e){}
    }

    if (proto && typeof proto.updateDarkness === 'function' && !proto.updateDarkness.__v18d){
      var origDark = proto.updateDarkness;
      var wDark = function(){
        var r = origDark.apply(this, arguments);
        try{ v18dDarkOverlay(); }catch(e){}
        return r;
      };
      wDark.__v18d = true;
      proto.updateDarkness = wDark;
    }
  }catch(err){ if (window && window.console && console.warn) console.warn('[v18d]', err); }
})();
/* ===== v18e.js ===== */
(function(){
  try{
    if (G._v18e) return;
    G._v18e = true;

    var v18e_resume = function(){
      try{ G.paused = false; }catch(e){}
      try{
        if (G.scene && G.scene.physics && G.scene.physics.world &&
            typeof G.scene.physics.world.resume === 'function'){
          G.scene.physics.world.resume();
        }
      }catch(e){}
      try{
        if (G.scene && G.scene.tweens && typeof G.scene.tweens.resumeAll === 'function'){
          G.scene.tweens.resumeAll();
        }
      }catch(e){}
      try{
        if (G.scene && G.scene.time){ G.scene.time.paused = false; }
      }catch(e){}
    };

    try{
      setInterval(function(){
        try{
          if (G.state && ['talent','wardrobe','win','dead'].indexOf(G.state) !== -1 &&
              G.scene && G.scene.player &&
              typeof G.scene.updateDarkness === 'function'){
            G.scene.updateDarkness();
            G.darkOverlayTick = (G.darkOverlayTick || 0) + 1;
          }
        }catch(e){}
      }, 120);
    }catch(e){}

    try{
      if (typeof startLevel === 'function'){
        var v18e_startLevel = startLevel;
        startLevel = function(){
          var v18e_ret;
          try{
            v18e_ret = v18e_startLevel.apply(this, arguments);
          }catch(e){
            throw e;
          }
          try{ v18e_resume(); }catch(e){}
          try{
            setTimeout(function(){
              try{ v18e_resume(); }catch(e){}
            }, 50);
          }catch(e){}
          return v18e_ret;
        };
        try{ window.startLevel = startLevel; }catch(e){}
      }
    }catch(e){}

  }catch(e){}
})();
/* ===== v19a.js ===== */
(function(){
var G=window.G||{};window.G=G;
if(G._v19a)return;G._v19a=true;
try{G.version='v19';}catch(e){}
try{if(typeof document!=='undefined'&&document)document.title='余电 v19 · 只剩5%电量';}catch(e){}
try{
var enabled=true;
try{enabled=(window.localStorage&&localStorage.getItem('yudian_bgm')!=='0');}catch(e){}
var CHORDS=[[220,261.63,329.63,440],[174.61,220,261.63,329.63],[130.81,164.81,196,246.94],[164.81,207.65,246.94,293.66]];
var PENTA=[440,523.25,587.33,659.25,783.99,880];
G.bgmState={enabled:enabled,started:false,mode:'menu',filterFreq:3200,nodesCreated:0,notesPlayed:0,heartbeats:0,chordsPlayed:0,winPlayed:0,volume:0.16};
var _g=null,_timer=null,_nextChord=0,_nextHB=0,_ci=0;
function ensureGraph(){
 var ac=window._ac,st=G.bgmState;
 if(!ac)return null;
 if(_g)return _g;
 try{
  var master=ac.createGain();
  try{master.gain.setValueAtTime(0.16,ac.currentTime);}catch(e){}
  st.nodesCreated++;
  var f=null;
  try{
   if(ac.createBiquadFilter){
    f=ac.createBiquadFilter();f.type='lowpass';
    try{f.frequency.setValueAtTime(st.filterFreq,ac.currentTime);}catch(e){}
    master.connect(f);f.connect(ac.destination);st.nodesCreated++;
   }else master.connect(ac.destination);
  }catch(e){try{master.connect(ac.destination);}catch(e2){}}
  _g={master:master,filter:f};
  return _g;
 }catch(e){return null;}
}
function pad(t,freqs,vol){
 var ac=window._ac,st=G.bgmState;
 try{
  for(var i=0;i<freqs.length;i++){
   try{
    var f=freqs[i];
    var o1=ac.createOscillator(),o2=ac.createOscillator(),gn=ac.createGain();
    st.nodesCreated+=3;
    o1.type='triangle';o2.type='sine';
    try{o1.frequency.setValueAtTime(f*1.0023,ac.currentTime);}catch(e){}
    try{o2.frequency.setValueAtTime(f*0.9977,ac.currentTime);}catch(e){}
    gn.gain.setValueAtTime(0.0001,t);
    gn.gain.exponentialRampToValueAtTime(vol,t+1.3);
    gn.gain.exponentialRampToValueAtTime(0.0001,t+4.2);
    o1.connect(gn);o2.connect(gn);gn.connect(_g.master);
    o1.start(t);o2.start(t);
    try{o1.stop(t+4.5);o2.stop(t+4.5);}catch(e){}
   }catch(e){}
  }
  st.chordsPlayed++;
 }catch(e){}
}
function mel(t,f){
 var ac=window._ac,st=G.bgmState;
 try{
  var o1=ac.createOscillator(),o2=ac.createOscillator(),gn=ac.createGain();
  st.nodesCreated+=3;
  o1.type='sine';o2.type='triangle';
  try{o1.frequency.setValueAtTime(f,ac.currentTime);}catch(e){}
  try{o2.frequency.setValueAtTime(f*1.0023,ac.currentTime);}catch(e){}
  gn.gain.setValueAtTime(0.09,t);
  try{gn.gain.exponentialRampToValueAtTime(0.0001,t+1.8);}catch(e){}
  o1.connect(gn);o2.connect(gn);gn.connect(_g.master);
  o1.start(t);o2.start(t);
  try{o1.stop(t+2);o2.stop(t+2);}catch(e){}
  st.notesPlayed++;
 }catch(e){}
}
function thump(t){
 var ac=window._ac,st=G.bgmState;
 try{
  var o=ac.createOscillator(),gn=ac.createGain();
  st.nodesCreated+=2;
  o.type='sine';
  try{o.frequency.setValueAtTime(58,t);o.frequency.exponentialRampToValueAtTime(40,t+0.16);}catch(e){}
  gn.gain.setValueAtTime(0.22,t);
  try{gn.gain.exponentialRampToValueAtTime(0.0001,t+0.16);}catch(e){}
  o.connect(gn);gn.connect(_g.master);
  o.start(t);try{o.stop(t+0.25);}catch(e){}
  st.heartbeats++;
 }catch(e){}
}
function scheduleChord(t,mode){
 try{
  var freqs,tvol=0.05;
  if(mode==='tide'){var r=CHORDS[_ci%4][0];freqs=[r,r*1.059];tvol=0.075;}
  else freqs=CHORDS[_ci%4];
  _ci++;
  pad(t,freqs,tvol);
  if(mode==='charging'){
   var arp=[523.25,659.25,783.99];
   for(var i=0;i<3;i++)mel(t+0.18*i,arp[i]);
  }
  if(mode!=='result'){
   var n=(mode==='low')?(Math.random()<0.5?0:1):(1+Math.floor(Math.random()*2));
   for(var j=0;j<n;j++){
    var f=PENTA[Math.floor(Math.random()*PENTA.length)];
    if(mode==='low')f*=0.94;
    mel(t+Math.random()*2.4,f);
   }
  }
 }catch(e){}
}
function determine(){
 try{
  var s=(typeof G.state==='string')?G.state:'';
  if(s==='win'||s==='dead'||G.win||G.dead)return 'result';
  if(G.tide&&G.tide.phase==='active')return 'tide';
  if(G.charging)return 'charging';
  if(typeof G.battery==='number'&&G.battery<1)return 'low';
  if(s==='play'&&!G.lightOn)return 'dark';
  if(s==='play')return 'play';
  return 'menu';
 }catch(e){return 'menu';}
}
function setFilter(target){
 var st=G.bgmState;
 if(st.filterFreq===target)return;
 st.filterFreq=target;
 try{
  var f=_g&&_g.filter,ac=window._ac;
  if(f&&ac){
   if(f.frequency.setTargetAtTime)f.frequency.setTargetAtTime(target,ac.currentTime,0.25);
   else f.frequency.setValueAtTime(target,ac.currentTime);
  }
 }catch(e){}
}
function tick(){
 try{
  var ac=window._ac,st=G.bgmState;
  if(!st.started||!ac||!_g)return;
  var now=ac.currentTime;
  if(G.muted){_nextChord=now+0.5;_nextHB=now+0.5;return;}
  var mode=determine();
  st.mode=mode;
  var FT={dark:650,play:3200,menu:3200,low:900,tide:5000,charging:2600,result:1800};
  setFilter(FT[mode]||3200);
  if(_nextChord<now-0.5)_nextChord=now+0.1;
  var guard=0;
  while(_nextChord<now+0.7&&guard++<4){scheduleChord(_nextChord,mode);_nextChord+=4;}
  var hbi={dark:1.1,low:0.85,tide:0.6}[mode];
  if(hbi){
   if(_nextHB<now-0.5)_nextHB=now+0.2;
   var g2=0;
   while(_nextHB<now+0.7&&g2++<4){thump(_nextHB);thump(_nextHB+0.22);_nextHB+=hbi;}
  }else _nextHB=0;
 }catch(e){}
}
function updateBtn(v){
 try{
  if(typeof window.el!=='function')return;
  var b=el('btnBgm')||el('bgmBtn')||el('btnMusic');
  if(b)b.textContent=v?'🔊 音乐:开':'🔇 音乐:关';
 }catch(e){}
}
function start(){
 var st=G.bgmState;
 if(!st.enabled)return false;
 try{if(typeof window.ensureAudio==='function')ensureAudio();}catch(e){}
 if(!window._ac)return false;
 if(!ensureGraph())return false;
 st.started=true;
 try{
  var ac=window._ac;
  if(ac.resume&&ac.state==='suspended'){var p=ac.resume();if(p&&p.catch)p.catch(function(){});}
  var now=ac.currentTime;
  if(_g.master.gain.setTargetAtTime)_g.master.gain.setTargetAtTime(0.16,now,0.3);
  else _g.master.gain.setValueAtTime(0.16,now);
 }catch(e){}
 try{
  var now2=window._ac.currentTime;
  _nextChord=now2+0.1;_nextHB=now2+0.6;
  if(!_timer)_timer=setInterval(tick,500);
  tick();
 }catch(e){}
 return true;
}
function stop(){
 var st=G.bgmState;
 st.started=false;
 try{
  var ac=window._ac;
  if(_g&&ac){
   if(_g.master.gain.setTargetAtTime)_g.master.gain.setTargetAtTime(0.0001,ac.currentTime,0.5);
   else _g.master.gain.setValueAtTime(0.0001,ac.currentTime);
  }
 }catch(e){}
 try{if(_timer){clearInterval(_timer);_timer=null;}}catch(e){}
 return false;
}
function setEnabled(v){
 var st=G.bgmState;
 st.enabled=!!v;
 try{if(window.localStorage)localStorage.setItem('yudian_bgm',v?'1':'0');}catch(e){}
 updateBtn(st.enabled);
 if(v)start();else stop();
 return st.enabled;
}
function playWin(){
 var st=G.bgmState;
 st.winPlayed++;
 try{
  if(!st.started||!st.enabled||!window._ac||!_g)return;
  var ac=window._ac,t=ac.currentTime+0.05;
  var seq=[523.25,659.25,783.99,1046.5];
  for(var i=0;i<4;i++){
   var tt=t+i*0.16;
   var o=ac.createOscillator(),gn=ac.createGain();
   st.nodesCreated+=2;
   o.type='triangle';
   try{o.frequency.setValueAtTime(seq[i],ac.currentTime);}catch(e){}
   gn.gain.setValueAtTime(0.12,tt);
   try{gn.gain.exponentialRampToValueAtTime(0.0001,tt+0.9);}catch(e){}
   o.connect(gn);gn.connect(_g.master);
   o.start(tt);try{o.stop(tt+1);}catch(e){}
  }
 }catch(e){}
}
window.BGM={start:start,stop:stop,toggle:function(){return setEnabled(!G.bgmState.enabled);},setEnabled:setEnabled,playWin:playWin,isEnabled:function(){return G.bgmState.enabled;}};
window.__bgm=window.BGM;
try{
 if(typeof document!=='undefined'&&document&&document.addEventListener){
  var onI=function(){try{if(G.bgmState.enabled&&!G.bgmState.started)start();else if(G.bgmState.enabled)start();}catch(e){}};
  document.addEventListener('pointerdown',onI);
  document.addEventListener('keydown',onI);
  document.addEventListener('touchstart',onI);
 }
}catch(e){}
}catch(e){}
})();
/* ===== v19b.js ===== */
(function(){try{if(window._v19b||typeof G==='undefined')return;window._v19b=true;var LS='yudian_bgm';function lsGet(){try{return localStorage.getItem(LS)}catch(e){return null}}function lsSet(v){try{localStorage.setItem(LS,v?'1':'0')}catch(e){}}function bOK(){return typeof window.BGM==='object'&&window.BGM}function enabled(){try{if(G.bgmState&&typeof G.bgmState.enabled==='boolean')return G.bgmState.enabled;var v=lsGet();if(v===null)return true;return v!=='0'}catch(e){return true}}function setEnabled(b){try{if(bOK()&&window.BGM.isEnabled&&window.BGM.isEnabled()!==b){window.BGM.toggle()}else{lsSet(b);if(G.bgmState)G.bgmState.enabled=b}}catch(e){}}function txt(){return enabled()?'🎵 音乐开':'🔇 音乐关'}function btn(){try{return document.getElementById('bgmBtn')}catch(e){return null}}window.__bgmBtnSync=function(){try{var b=btn();if(b)b.textContent=txt()}catch(e){}};function insert(){try{var m=document.querySelector('.menuBtns');if(!m)return;var b=document.getElementById('bgmBtn');if(!b){b=document.createElement('button');b.id='bgmBtn';b.className='menuBtn';b.type='button';var mu=document.getElementById('muteBtn');if(mu&&mu.parentNode===m){if(mu.nextSibling)m.insertBefore(b,mu.nextSibling);else m.appendChild(b)}else{m.appendChild(b)}}b.textContent=txt();if(!b.__v19b){b.__v19b=true;var last=0;function on(){var n=Date.now();if(n-last<350)return;last=n;try{if(bOK()&&window.BGM.toggle){window.BGM.toggle()}else{setEnabled(!enabled())}if(G.bgmState)G.bgmState.enabled=enabled();window.__bgmBtnSync();if(b.blur&&document.activeElement===b)b.blur()}catch(e){}}b.addEventListener('pointerdown',function(e){try{e.preventDefault()}catch(x){}on()});b.addEventListener('click',on)}}catch(e){}}function hookWin(){try{if(typeof window.finishWin==='function'&&!window.finishWin.__v19b){var o=window.finishWin;var w=function(){try{o.apply(this,arguments)}catch(e){}try{if(G&&G.tutorial)return;if(!G||G.state!=='win')return;if(bOK()&&window.BGM.playWin)window.BGM.playWin()}catch(e){}};w.__v19b=true;window.finishWin=w}}catch(e){}}function hookMenu(){try{if(typeof window.showMenu==='function'&&!window.showMenu.__v19b){var o=window.showMenu;var w=function(){try{o.apply(this,arguments)}catch(e){}try{window.__bgmBtnSync()}catch(e){}};w.__v19b=true;window.showMenu=w}}catch(e){}}function vis(){try{document.addEventListener('visibilitychange',function(){try{var ac=window._ac;if(document.hidden){if(ac&&typeof ac.suspend==='function'){var p=ac.suspend();if(p&&p.catch)p.catch(function(){})}}else{if(enabled()){try{if(typeof ensureAudio==='function')ensureAudio()}catch(e){}var a=window._ac;if(a&&typeof a.resume==='function'){var q=a.resume();if(q&&q.catch)q.catch(function(){})}}}}catch(e){}});window.addEventListener('blur',function(){})}catch(e){}}function key(){try{document.addEventListener('keydown',function(e){try{if(e.repeat)return;var k=e.key;if(k!=='m'&&k!=='M')return;var t=e.target||{};var tn=(t.tagName||'').toUpperCase();if(tn==='INPUT'||tn==='TEXTAREA')return;var b=btn();if(!b||!b.offsetParent&&b===document.activeElement)return;if(bOK()&&window.BGM.toggle){window.BGM.toggle()}else{setEnabled(!enabled())}if(G.bgmState)G.bgmState.enabled=enabled();window.__bgmBtnSync()}catch(x){}})}catch(e){}}function boot(){try{insert();window.__bgmBtnSync();hookWin();hookMenu();vis();key();try{setInterval(window.__bgmBtnSync,1000)}catch(e){}}catch(e){}}if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',function(){try{boot()}catch(e){}})}else{boot()}setTimeout(function(){try{boot()}catch(e){}},300)}catch(e){}})();
/* ===== v19e.js ===== */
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
/* ===== v19c.js ===== */
(function(){try{
var W=window,D=W.document;
function gg(){try{return W.G||null}catch(e){return null}}
function q(id){try{return (W.el?W.el(id):null)||D.getElementById(id)}catch(e){return null}}
function hint(t){try{if(W.setHint)W.setHint(t)}catch(e){}}
function sn(name){try{if(W.sfx)W.sfx(name)}catch(e){}}
function los(a,b,c,d){try{var G=gg();if(G&&typeof G.hasLOS==='function')return !!G.hasLOS(a,b,c,d)}catch(e){}return true}
var ORDER=['save','combat','explore','emergency','silent'];
W.POWER_MODES={save:{name:'节能',drain:0.6,atk:0.85,light:0.8,speed:0.92,regen:0.8,heat:0.7},combat:{name:'战斗',drain:1.4,atk:1.3,light:1.0,speed:1.0,regen:1.5,heat:1.3},explore:{name:'探索',drain:1.1,atk:1.0,light:1.25,speed:1.05,regen:1.0,heat:1.0},emergency:{name:'紧急',drain:1.8,atk:0.8,light:0.7,speed:1.25,regen:0.7,heat:0.8},silent:{name:'静默',drain:0.8,atk:0.9,light:0.85,speed:0.95,regen:0.9,heat:0.6}};
function mk(id,css,txt){var b=q(id);if(!b){b=D.createElement('div');b.id=id;D.body.appendChild(b)}if(txt!=null)b.textContent=txt;b.style.cssText=css;return b}
function ov(){var d=q('flashOverlay');if(!d){d=D.createElement('div');d.id='flashOverlay';D.body.appendChild(d)}d.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;background:#fff;opacity:0;pointer-events:none;z-index:55;transition:opacity .15s linear';return d}
W.flashBurst=function(){var G=gg();if(!G)return false;
 if(G.state!=='play'){hint('现在不能闪光');return false}
 if(G.emergencyActive){hint('紧急状态下闪光已锁定');return false}
 if((G.flashCd||0)>0){hint('闪光冷却中 '+((G.flashCd||0).toFixed(1))+'s');return false}
 if(!(G.battery>0.25)){hint('电量不足（需>25%）');return false}
 try{G.battery=Math.max(0,G.battery-0.25);G.heat=Math.min(100,(G.heat||0)+45);
 if(G.heat>=100){G.overheated=true;G.heatLock=Math.max(G.heatLock||0,4);G.lightOn=false}
 G.flashCd=6;G.flashCount=(G.flashCount||0)+1;G.flashLastHit=0;sn('pulse');
 var o=ov();o.style.opacity='0.85';W.setTimeout(function(){try{o.style.opacity='0'}catch(e){}},110);
 var hits=0,es=G.enemies||[];
 for(var i=0;i<es.length;i++){var e=es[i];if(!e||e.dead)continue;
  var dx=(e.x||0)-(G.px||0),dy=(e.y||0)-(G.py||0),dd=Math.sqrt(dx*dx+dy*dy);
  if(dd>280)continue;
  if(!los(G.px,G.py,e.x,e.y))continue;
  e.stun=Math.max(e.stun||0,2.2);
  if(dd<0.01){dx=1;dy=0;dd=1}
  try{if(e.sprite&&e.sprite.body&&e.sprite.body.velocity){e.sprite.body.velocity.x=dx/dd*300;e.sprite.body.velocity.y=dy/dd*300}}catch(er){}
  e.alert=0;hits++}
 G.flashLastHit=hits;return true}catch(err){return false}};
W.setPowerMode=function(k){var G=gg();var m=W.POWER_MODES[k];if(!m)return false;
 if(G){G.powerMode=k;G.powerMods=m}
 syncP();hint('电力模式：'+m.name);return true};
W.cyclePowerMode=function(){var G=gg();var cur=G&&G.powerMode?G.powerMode:'explore';var i=ORDER.indexOf(cur);return W.setPowerMode(ORDER[(i<0?2:i+1)%ORDER.length])};
function bindBtn(b,fn){var last=0;function go(){var n=Date.now();if(n-last<350)return;last=n;try{fn()}catch(e){}}
 try{b.addEventListener('pointerdown',function(e){if(e&&e.preventDefault)e.preventDefault();go()})}catch(e){}
 try{b.addEventListener('click',go)}catch(e){}}
function syncP(){try{var G=gg();var m=(G&&G.powerMods)||W.POWER_MODES.explore;
 var t=q('powerModeTxt'),b=q('btnPower');
 if(t){t.textContent='⚡电力：'+m.name+'（Tab切换）';t.style.display=(G&&G.state==='play')?'block':'none'}
 if(b)b.style.display=(G&&G.state==='play')?'block':'none'}catch(e){}}
function syncF(){try{var G=gg();var b=q('btnFlash');if(!b)return;
 if(!G||G.state!=='play'){b.style.display='none';return}
 b.style.display='block';var cd=G.flashCd||0;
 if(cd>0){b.textContent='⚡闪光 '+cd.toFixed(1);b.style.opacity='0.55'}
 else{b.textContent='⚡闪光';b.style.opacity=(G.battery>0.25&&!G.emergencyActive)?'1':'0.5'}}catch(e){}}
var inited=false,tries=0,prevB=null;
function wrapU(){try{var S=W.GameScene;if(!S||!S.prototype)return;var o=S.prototype.update;if(typeof o!=='function'||S.prototype.__v19c)return;
 S.prototype.update=function(a,b){try{o.call(this,a,b)}catch(e){}
  try{var G=gg();if(!G||G.state!=='play')return;var m=G.powerMods;if(!m)return;var p=this.player;
  if(p&&p.body&&p.body.velocity){var s=m.speed||1;p.body.velocity.x*=s;p.body.velocity.y*=s}}catch(e){}};
 S.prototype.__v19c=true}catch(e){}}
function wrapS(){try{var f=W.startLevel;if(typeof f!=='function'||f.__v19c)return;
 var n=function(){var r=f.apply(this,arguments);try{var G=gg();if(G){G.powerMode='explore';G.powerMods=W.POWER_MODES.explore;G.flashCd=0;syncP()}}catch(e){}return r};n.__v19c=true;W.startLevel=n}catch(e){}}
function tick(){try{var G=gg();if(!G||G.state!=='play')return;
 var m=G.powerMods||W.POWER_MODES[G.powerMode]||W.POWER_MODES.explore;
 var t=G.talents||{};
 var bA=1+0.15*(t.shadow||0),bL=1+0.15*(t.flash||0),bR=1+0.4*(t.cycle||0);
 if(G.mods){G.mods.atk=bA*(m.atk||1);G.mods.lightRange=bL*(m.light||1);G.mods.energyRegen=bR*(m.regen||1)}
 var cur=(typeof G.battery==='number')?G.battery:0;
 if(prevB==null)prevB=cur;
 if(!G.charging&&!G.transmitting&&!G.emergencyActive){
  var drop=prevB-cur;
  if(drop>=0&&drop<=0.05){var nb=Math.max(0,Math.min(5,cur+drop*(1-(m.drain||1))));G.battery=nb;cur=nb}}
 prevB=G.battery;
 var silent=(G.powerMode==='silent');G.silentMul=silent?0.5:1;
 if(silent){var es=G.enemies||[];for(var i=0;i<es.length;i++){var e=es[i];if(!e||e.dead)continue;e.alert=Math.max(0,(e.alert||0)-0.3)}}
 syncF();syncP()}catch(e){}}
function tryInit(){var G=gg();
 if(!G){if(tries++<80){W.setTimeout(tryInit,250)}return}
 if(inited||G._v19c){inited=true;return}
 try{
  if(typeof G.flashCd!=='number')G.flashCd=0;
  if(typeof G.flashCount!=='number')G.flashCount=0;
  if(typeof G.flashLastHit!=='number')G.flashLastHit=0;
  G.powerMode=G.powerMode||'explore';G.powerMods=W.POWER_MODES[G.powerMode]||W.POWER_MODES.explore;
  mk('flashOverlay','position:fixed;left:0;top:0;width:100%;height:100%;background:#fff;opacity:0;pointer-events:none;z-index:55;transition:opacity .15s linear');
  var bf=mk('btnFlash','position:fixed;right:14px;bottom:170px;z-index:65;padding:9px 12px;background:rgba(20,26,34,.82);color:#ffe873;border:1px solid #6b7a8c;border-radius:9px;font:13px/1.2 sans-serif;cursor:pointer;user-select:none;touch-action:none;display:none','⚡闪光');
  bindBtn(bf,function(){W.flashBurst()});
  var pt=mk('powerModeTxt','position:fixed;top:86px;left:12px;z-index:26;padding:4px 8px;background:rgba(16,22,30,.7);color:#9fe6ff;border-radius:6px;font:12px/1.2 sans-serif;pointer-events:none;display:none','⚡电力：探索（Tab切换）');
  var bp=mk('btnPower','position:fixed;right:14px;bottom:224px;z-index:65;padding:9px 12px;background:rgba(20,26,34,.82);color:#9fe6ff;border:1px solid #6b7a8c;border-radius:9px;font:13px/1.2 sans-serif;cursor:pointer;user-select:none;touch-action:none;display:none','⚡模式');
  bindBtn(bp,function(){W.cyclePowerMode()});
  D.addEventListener('keydown',function(ev){try{
   if(!ev)return;var G2=gg();if(!G2||G2.state!=='play')return;
   var tg=ev.target;if(tg&&/^(INPUT|TEXTAREA|SELECT)$/i.test(tg.tagName||''))return;
   var k=ev.key;
   if(k==='r'||k==='R'){if(ev.repeat)return;W.flashBurst()}
   else if(k==='Tab'||k==='Tab '||ev.keyCode===9){if(ev.preventDefault)ev.preventDefault();if(!ev.repeat)W.cyclePowerMode()}
   else if(k>='1'&&k<='5'){if(ev.repeat)return;W.setPowerMode(ORDER[(+k)-1])}
  }catch(e){}},false);
  W.setInterval(function(){try{var G2=gg();if(G2&&G2.flashCd>0){G2.flashCd=Math.max(0,G2.flashCd-0.1);if(G2.flashCd<1e-6)G2.flashCd=0}}catch(e){}},100);
  W.setInterval(syncF,150);
  W.setInterval(syncP,150);
  W.setInterval(tick,100);
  wrapU();wrapS();syncP();syncF();
  G._v19c=true;inited=true}catch(e){}}
tryInit();
}catch(e){}})();
/* ===== v19d.js ===== */
(function(){try{if(typeof window==='undefined'||typeof document==='undefined')return;var G=window.G;if(!G)return;if(G._v19d)return;G._v19d=true;G.emergencyUsed=false;G.emergencyActive=false;G.emergencyT=0;function el2(id){try{return window.el?el(id):document.getElementById(id)}catch(e){return null}}function dist(ax,ay,bx,by){var dx=ax-bx,dy=ay-by;return Math.sqrt(dx*dx+dy*dy)}function arrow(dx,dy){var a=Math.atan2(dy,dx)*180/Math.PI;var dirs=['→','↘','↓','↙','←','↖','↑','↗'];var i=Math.round(a/45);if(i<0)i+=8;i=((i%8)+8)%8;return dirs[i]}function hideEmerg(){var o=el2('emergencyOverlay'),g=el2('emergencyGuide');if(o)o.style.display='none';if(g)g.style.display='none'}setInterval(function(){try{if(G.state!=='play'||G.tutorial||!(G.hp>0))return;if(typeof G.px!=='number'||typeof G.py!=='number')return;if(!G.emergencyActive){if(G.battery<=0.001&&!G.emergencyUsed){G.emergencyUsed=true;G.emergencyActive=true;G.emergencyT=10;G.battery=0.1;G.lightOn=false;if(window.sfx)sfx('warn');if(window.setBanner)setBanner('🆘 最后0.1%！10秒内到充电桩重启');var o=el2('emergencyOverlay');if(!o){o=document.createElement('div');o.id='emergencyOverlay';document.body.appendChild(o)}o.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;background:radial-gradient(ellipse at center,rgba(255,0,0,.15) 0%,rgba(255,0,0,.28) 100%);pointer-events:none;z-index:54;display:block;';var g=el2('emergencyGuide');if(!g){g=document.createElement('div');g.id='emergencyGuide';document.body.appendChild(g)}g.style.cssText='position:fixed;top:120px;left:0;right:0;text-align:center;color:#ff3333;font:bold 18px sans-serif;z-index:66;pointer-events:none;display:block;text-shadow:0 0 6px #000;'}}else{if(G.battery>0.1||G.battery<0.1)G.battery=0.1;G.lightOn=false;G.emergencyT-=0.04;var sv=G.saves,best=null,bd=1e9;if(sv&&sv.length){for(var i=0;i<sv.length;i++){if(!sv[i])continue;var d=dist(G.px,G.py,sv[i].x,sv[i].y);if(d<bd){bd=d;best=sv[i]}}if(best&&bd<56){G.emergencyActive=false;G.battery=Math.max(G.battery,1.2);G.hp=Math.min(G.hpMax,G.hp+20);G.energy=Math.max(G.energy,50);hideEmerg();if(window.setBanner)setBanner('');if(window.setHint)setHint('🔌 重启成功！电量恢复到1.2%');if(window.sfx)sfx('charge');G.emergencyRestarts=(G.emergencyRestarts||0)+1;return}}var g2=el2('emergencyGuide');if(g2){var t='🆘 最后0.1% '+Math.max(0,G.emergencyT).toFixed(1)+'s ';if(best){t+=arrow(best.x-G.px,best.y-G.py)+' 充电桩 '+Math.round(bd/10)+'m'}else{t+='无充电桩'}g2.textContent=t}if(G.emergencyT<=0){G.emergencyActive=false;hideEmerg();G.battery=0;if(window.doDeath)doDeath()}}}catch(e){}},40);['fireLaser','firePulse','fireBlade','toggleLight','flashBurst'].forEach(function(k){try{var f=window[k];if(typeof f!=='function'||f.__v19d)return;var w=function(){try{if(window.G&&G.emergencyActive){if(window.setHint)setHint('🆘 备用电源：武器与手电离线');return false}}catch(e){}return f.apply(this,arguments)};w.__v19d=true;window[k]=w}catch(e){}});try{var sl=window.startLevel;if(typeof sl==='function'&&!sl.__v19d){var wsl=function(){var r=sl.apply(this,arguments);G.emergencyUsed=false;G.emergencyActive=false;G.emergencyT=0;hideEmerg();return r};wsl.__v19d=true;window.startLevel=wsl}}catch(e){}try{var GS=window.GameScene;if(GS&&GS.prototype){var ou=GS.prototype.update;if(typeof ou==='function'&&!ou.__v19d){var wu=function(){var r=ou.apply(this,arguments);try{if(G.state==='play'&&G.exitSec>0&&!G.lightOn&&G.data&&G.data.exit){var d=dist(G.px,G.py,G.data.exit.x,G.data.exit.y);if(d<74){G.transmitting=true;var t='⚡ 输电中…保持关灯别离开金圈';var gt=el2('goalTip');if(gt)gt.textContent=t;G.goalText=t;var h=el2('hint');if(h&&h.textContent.indexOf('电量不足')>=0)h.textContent=t}}}catch(e){}return r};wu.__v19d=true;GS.prototype.update=wu}var us=GS.prototype.updateSystems;if(typeof us==='function'&&!us.__v19d){var lastW=0;var wu2=function(){try{var arr=(G.saves||[]).map(function(s){return s?{u:s.uses,a:s.acc}:null});var r=us.apply(this,arguments);if(G.battery>=4.99&&G.hp>=G.hpMax-0.01&&G.energy>=99&&!G.lightOn&&G.saves&&G.saves.length){for(var i=0;i<G.saves.length;i++){if(!G.saves[i]||!arr[i])continue;var d=dist(G.px,G.py,G.saves[i].x,G.saves[i].y);if(d<56){G.saves[i].uses=arr[i].u;G.saves[i].acc=arr[i].a;G.charging=false;G.chargeWastePrevented=(G.chargeWastePrevented||0)+1;var now=Date.now();if(now-lastW>1000){lastW=now;if(window.setHint)setHint('已满电满血，不消耗充电次数')}break}}}return r}catch(e){try{return us.apply(this,arguments)}catch(e2){}}};wu2.__v19d=true;GS.prototype.updateSystems=wu2}}}catch(e){}try{var sh=window.setHint;if(typeof sh==='function'&&!sh.__v19d){var wh=function(t){try{if(t&&(t.indexOf('灯光已恢复')>=0||t.indexOf('过热恢复')>=0)&&(G.heatLock>0.1||G.overheated))return}catch(e){}return sh.apply(this,arguments)};wh.__v19d=true;window.setHint=wh}}catch(e){}setInterval(function(){try{if(G.overheated){var v=Math.max(G.heatLock||0,Math.max(0,((G.heat||0)-40)/22));G.heatRemain=Math.round(v*10)/10}else{G.heatRemain=0}var h=el2('heatTxt');if(h){if(G.overheated){h.style.display='block';h.textContent='🔥 过热散热中 '+Number(G.heatRemain||0).toFixed(1)+'s'}else{h.style.display='none'}}}catch(e){}},100);try{var sr=window.showResult;if(typeof sr==='function'&&!sr.__v19d){var ws=function(){var r=sr.apply(this,arguments);try{if(arguments[0]){var r1=function(v){return Math.round(v*10)/10};var batt=r1(Math.max(0,G.battery||0)/5*40);var kill=r1(Math.min(G.kills||0,6)/6*25);var death=r1(G.deaths===0?20:Math.max(0,20-G.deaths*8));var tm=r1(G.time<=90?15:G.time<=180?10:G.time<=300?5:0);var total=r1(batt+kill+death+tm);var gr=total>=92?'SSS':total>=82?'SS':total>=68?'S':total>=52?'A':total>=38?'B':'C';G.lastScore=total;G.lastGrade=gr;G.scoreParts={batt:batt,kill:kill,death:death,time:tm};var rb=el2('resultBody');if(rb){var html=rb.innerHTML;html=html.replace(/<b>[^<]*<\/b>/,'<b>'+gr+'</b>');if(html.indexOf('SSS≥92')<0){html+='<div style="font-size:12px;opacity:.7;margin-top:6px">评级规则：SSS≥92 SS≥82 S≥68</div>'}rb.innerHTML=html}}}catch(e){}return r};ws.__v19d=true;window.showResult=ws}}catch(e){}setInterval(function(){try{var w=el2('winRule');if(w&&w.textContent.indexOf('SSS≥92')<0){w.textContent=w.textContent+' 评级：SSS≥92 SS≥82 S≥68 A≥52 B≥38'}}catch(e){}},1000);if(typeof window.G!=='undefined'){window.G._v19dReady=true}}catch(e){if(typeof window!=='undefined'&&window.console&&console.warn)console.warn('v19d',e)}})();
/* ===== v19d-fix.js ===== */
(function(){try{if(typeof G==='undefined'||!G||G._v19dFix)return;G._v19dFix=true;var origDeath=window.doDeath;if(typeof origDeath!=='function')return;function showEmergencyUI(){var ov=document.getElementById('emergencyOverlay');if(!ov){ov=document.createElement('div');ov.id='emergencyOverlay';ov.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;width:100%;height:100%;background:rgba(255,0,0,.28);z-index:54;pointer-events:none;';document.body.appendChild(ov);}ov.style.display='block';var gd=document.getElementById('emergencyGuide');if(!gd){gd=document.createElement('div');gd.id='emergencyGuide';gd.style.cssText='position:fixed;top:120px;left:0;right:0;width:100%;text-align:center;color:#ff2222;font-size:26px;font-weight:bold;z-index:66;pointer-events:none;text-shadow:0 0 10px rgba(0,0,0,.9);';gd.textContent='🆘 最后0.1%！快找充电桩重启！';document.body.appendChild(gd);}gd.style.display='block';}function hideEmergencyUI(){var ov=document.getElementById('emergencyOverlay');if(ov)ov.style.display='none';var gd=document.getElementById('emergencyGuide');if(gd)gd.style.display='none';}function patchedDoDeath(){try{if(G&&G.state==='play'&&!G.tutorial&&G.hp>0&&G.battery<=0.001&&!G.emergencyUsed&&!G.emergencyActive){G.emergencyUsed=true;G.emergencyActive=true;G.emergencyT=10;G.battery=0.1;G.lightOn=false;sfx('warn');setBanner('🆘 最后0.1%！10秒内到充电桩重启');showEmergencyUI();return;}if(G&&!G.emergencyActive)hideEmergencyUI();return origDeath.apply(this,arguments);}catch(e){try{return origDeath.apply(this,arguments);}catch(_){}}}window.doDeath=patchedDoDeath;}catch(e){}})();
bootGame();
