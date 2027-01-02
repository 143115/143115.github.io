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
try{G.version='v22.2';}catch(e){}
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
 if(!(G.battery>0.25)){hint('电量不足（需>0.25%）');return false}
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
 if(G.mods){G.mods.atk=bA*(m.atk||1)*((G.labBuff&&G.labBuff.buff==='atk')?1.3:1);G.mods.lightRange=bL*(m.light||1)*((G.labBuff&&G.labBuff.buff==='light')?1.4:1);G.mods.energyRegen=bR*(m.regen||1)}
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
(function(){try{if(typeof window==='undefined'||typeof document==='undefined')return;var G=window.G;if(!G)return;if(G._v19d)return;G._v19d=true;G.emergencyUsed=false;G.emergencyActive=false;G.emergencyT=0;function el2(id){try{return window.el?el(id):document.getElementById(id)}catch(e){return null}}function dist(ax,ay,bx,by){var dx=ax-bx,dy=ay-by;return Math.sqrt(dx*dx+dy*dy)}function arrow(dx,dy){var a=Math.atan2(dy,dx)*180/Math.PI;var dirs=['→','↘','↓','↙','←','↖','↑','↗'];var i=Math.round(a/45);if(i<0)i+=8;i=((i%8)+8)%8;return dirs[i]}function hideEmerg(){var o=el2('emergencyOverlay'),g=el2('emergencyGuide');if(o)o.style.display='none';if(g)g.style.display='none'}setInterval(function(){try{if(G.state!=='play'||G.tutorial||!(G.hp>0))return;if(typeof G.px!=='number'||typeof G.py!=='number')return;if(!G.emergencyActive){if(G.battery<=0.001&&!G.emergencyUsed){G.emergencyUsed=true;G.emergencyActive=true;G.emergencyT=10;G.battery=0.1;G.lightOn=false;if(window.sfx)sfx('warn');if(window.setBanner)setBanner('🆘 最后0.1%！10秒内到充电桩重启');var o=el2('emergencyOverlay');if(!o){o=document.createElement('div');o.id='emergencyOverlay';document.body.appendChild(o)}o.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;background:radial-gradient(ellipse at center,rgba(255,0,0,.15) 0%,rgba(255,0,0,.28) 100%);pointer-events:none;z-index:54;display:block;';var g=el2('emergencyGuide');if(!g){g=document.createElement('div');g.id='emergencyGuide';document.body.appendChild(g)}g.style.cssText='position:fixed;top:120px;left:0;right:0;text-align:center;color:#ff3333;font:bold 18px sans-serif;z-index:66;pointer-events:none;display:block;text-shadow:0 0 6px #000;'}}else{/*v20: emergency battery not pinned*/G.lightOn=false;G.emergencyT-=0.04;var sv=G.saves,best=null,bd=1e9;if(sv&&sv.length){for(var i=0;i<sv.length;i++){if(!sv[i]||!(sv[i].uses>0))continue;var d=dist(G.px,G.py,sv[i].x,sv[i].y);if(d<bd){bd=d;best=sv[i]}}if(best&&bd<56){G.emergencyActive=false;G.battery=Math.max(G.battery,1.2);G.hp=Math.min(G.hpMax,G.hp+20);G.energy=Math.max(G.energy,50);hideEmerg();if(window.setBanner)setBanner('');if(window.setHint)setHint('🔌 重启成功！电量恢复到1.2%');if(window.sfx)sfx('charge');G.emergencyRestarts=(G.emergencyRestarts||0)+1;return}}var g2=el2('emergencyGuide');if(g2){var t='🆘 最后0.1% '+Math.max(0,G.emergencyT).toFixed(1)+'s ';if(best){t+=arrow(best.x-G.px,best.y-G.py)+' 充电桩 '+Math.round(bd/10)+'m'}else{t+='无充电桩'}g2.textContent=t}if(G.emergencyT<=0){G.emergencyActive=false;hideEmerg();G.battery=0;if(window.doDeath)doDeath()}}}catch(e){}},40);['fireLaser','firePulse','fireBlade','toggleLight','flashBurst'].forEach(function(k){try{var f=window[k];if(typeof f!=='function'||f.__v19d)return;var w=function(){try{if(window.G&&G.emergencyActive){if(window.setHint)setHint('🆘 备用电源：武器与手电离线');return false}}catch(e){}return f.apply(this,arguments)};w.__v19d=true;window[k]=w}catch(e){}});try{var sl=window.startLevel;if(typeof sl==='function'&&!sl.__v19d){var wsl=function(){var r=sl.apply(this,arguments);G.emergencyUsed=false;G.emergencyActive=false;G.emergencyT=0;hideEmerg();return r};wsl.__v19d=true;window.startLevel=wsl}}catch(e){}try{var GS=window.GameScene;if(GS&&GS.prototype){var ou=GS.prototype.update;if(typeof ou==='function'&&!ou.__v19d){var wu=function(){var r=ou.apply(this,arguments);try{if(G.state==='play'&&G.exitSec>0&&!G.lightOn&&G.data&&G.data.exit){var d=dist(G.px,G.py,G.data.exit.x,G.data.exit.y);if(d<74){G.transmitting=true;var t='⚡ 输电中…保持关灯别离开金圈';var gt=el2('goalTip');if(gt)gt.textContent=t;G.goalText=t;var h=el2('hint');if(h&&h.textContent.indexOf('电量不足')>=0)h.textContent=t}}}catch(e){}return r};wu.__v19d=true;GS.prototype.update=wu}var us=GS.prototype.updateSystems;if(typeof us==='function'&&!us.__v19d){var lastW=0;var wu2=function(){try{var arr=(G.saves||[]).map(function(s){return s?{u:s.uses,a:s.acc}:null});var r=us.apply(this,arguments);if(G.battery>=4.99&&G.hp>=G.hpMax-0.01&&G.energy>=99&&!G.lightOn&&G.saves&&G.saves.length){for(var i=0;i<G.saves.length;i++){if(!G.saves[i]||!arr[i])continue;var d=dist(G.px,G.py,G.saves[i].x,G.saves[i].y);if(d<56){G.saves[i].uses=arr[i].u;G.saves[i].acc=arr[i].a;G.charging=false;G.chargeWastePrevented=(G.chargeWastePrevented||0)+1;var now=Date.now();if(now-lastW>1000){lastW=now;if(window.setHint)setHint('已满电满血，不消耗充电次数')}break}}}return r}catch(e){try{return us.apply(this,arguments)}catch(e2){}}};wu2.__v19d=true;GS.prototype.updateSystems=wu2}}}catch(e){}try{var sh=window.setHint;if(typeof sh==='function'&&!sh.__v19d){var wh=function(t){try{if(t&&(t.indexOf('灯光已恢复')>=0||t.indexOf('过热恢复')>=0)&&(G.heatLock>0.1||G.overheated))return}catch(e){}return sh.apply(this,arguments)};wh.__v19d=true;window.setHint=wh}}catch(e){}setInterval(function(){try{if(G.overheated){var v=Math.max(G.heatLock||0,Math.max(0,((G.heat||0)-40)/22));G.heatRemain=Math.round(v*10)/10}else{G.heatRemain=0}var h=el2('heatTxt');if(h){if(G.overheated){h.style.display='block';h.textContent='🔥 过热散热中 '+Number(G.heatRemain||0).toFixed(1)+'s'}else{h.style.display='none'}}}catch(e){}},100);try{var sr=window.showResult;if(typeof sr==='function'&&!sr.__v19d){var ws=function(){var r=sr.apply(this,arguments);try{if(arguments[0]){var r1=function(v){return Math.round(v*10)/10};var batt=r1(Math.max(0,G.battery||0)/5*40);var kill=r1(Math.min(G.kills||0,6)/6*25);var death=r1(G.deaths===0?20:Math.max(0,20-G.deaths*8));var tm=r1(G.time<=90?15:G.time<=180?10:G.time<=300?5:0);var total=r1(batt+kill+death+tm);var gr=total>=92?'SSS':total>=82?'SS':total>=68?'S':total>=52?'A':total>=38?'B':'C';G.lastScore=total;G.lastGrade=gr;G.scoreParts={batt:batt,kill:kill,death:death,time:tm};var rb=el2('resultBody');if(rb){var html=rb.innerHTML;html=html.replace(/<b>[^<]*<\/b>/,'<b>'+gr+'</b>');if(html.indexOf('SSS≥92')<0){html+='<div style="font-size:12px;opacity:.7;margin-top:6px">评级规则：SSS≥92 SS≥82 S≥68</div>'}rb.innerHTML=html}}}catch(e){}return r};ws.__v19d=true;window.showResult=ws}}catch(e){}setInterval(function(){try{var w=el2('winRule');if(w&&w.textContent.indexOf('SSS≥92')<0){w.textContent=w.textContent+' 评级：SSS≥92 SS≥82 S≥68 A≥52 B≥38'}}catch(e){}},1000);if(typeof window.G!=='undefined'){window.G._v19dReady=true}}catch(e){if(typeof window!=='undefined'&&window.console&&console.warn)console.warn('v19d',e)}})();
/* ===== v19d-fix.js ===== */
(function(){try{if(typeof G==='undefined'||!G||G._v19dFix)return;G._v19dFix=true;var origDeath=window.doDeath;if(typeof origDeath!=='function')return;function showEmergencyUI(){var ov=document.getElementById('emergencyOverlay');if(!ov){ov=document.createElement('div');ov.id='emergencyOverlay';ov.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;width:100%;height:100%;background:rgba(255,0,0,.28);z-index:54;pointer-events:none;';document.body.appendChild(ov);}ov.style.display='block';var gd=document.getElementById('emergencyGuide');if(!gd){gd=document.createElement('div');gd.id='emergencyGuide';gd.style.cssText='position:fixed;top:120px;left:0;right:0;width:100%;text-align:center;color:#ff2222;font-size:26px;font-weight:bold;z-index:66;pointer-events:none;text-shadow:0 0 10px rgba(0,0,0,.9);';gd.textContent='🆘 最后0.1%！快找充电桩重启！';document.body.appendChild(gd);}gd.style.display='block';}function hideEmergencyUI(){var ov=document.getElementById('emergencyOverlay');if(ov)ov.style.display='none';var gd=document.getElementById('emergencyGuide');if(gd)gd.style.display='none';}function patchedDoDeath(){try{if(G&&G.state==='play'&&!G.tutorial&&G.hp>0&&G.battery<=0.001&&!G.emergencyUsed&&!G.emergencyActive){G.emergencyUsed=true;G.emergencyActive=true;G.emergencyT=10;G.battery=0.1;G.lightOn=false;sfx('warn');setBanner('🆘 最后0.1%！10秒内到充电桩重启');showEmergencyUI();return;}if(G&&!G.emergencyActive)hideEmergencyUI();return origDeath.apply(this,arguments);}catch(e){try{return origDeath.apply(this,arguments);}catch(_){}}}window.doDeath=patchedDoDeath;}catch(e){}})();
/* ===== v20a.js ===== */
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
    var pool=list.filter(function(e){return e.type!=='boss'&&findRoom(e.x,e.y)!==exitRoom;});if(!pool.length)return false;var pick=pool[Math.floor(Math.random()*pool.length)];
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
/* ===== v20b1.js ===== */
(function () {
  try {
    if (window.__v20b1Repair) return;
    window.__v20b1Repair = true;
    var S = { emExt: false, keepBattery: null, lastHeat: null, lastFlashCd: null, exhaustHintT: 0 };

    function hideEmergencyDOM() {
      if (typeof document === 'undefined') return;
      ['emergencyOverlay', 'emergencyGuide'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.style.display = 'none';
      });
    }

    function cleanupEmergency() {
      try {
        G.emergencyActive = false;
        G.emergencyT = 0;
        hideEmergencyDOM();
        S.emExt = false;
        S.keepBattery = null;
      } catch (e) {}
    }

    function wrapWindow(name, after) {
      var fn = window[name];
      if (typeof fn !== 'function' || fn.__v20b1Repair) return;
      var wrapped = function () {
        var r;
        try { r = fn.apply(this, arguments); } finally { after(); }
        return r;
      };
      wrapped.__v20b1Repair = true;
      wrapped.__orig = fn;
      window[name] = wrapped;
    }

    wrapWindow('doDeath', cleanupEmergency);
    wrapWindow('showResult', cleanupEmergency);
    wrapWindow('startLevel', function () {
      S.emExt = false;
      S.keepBattery = null;
      S.exhaustHintT = 0;
      S.lastHeat = G.heat;
      S.lastFlashCd = G.flashCd;
    });

    function setHeatRates() {
      var PM = typeof POWER_MODES !== 'undefined' ? POWER_MODES : window.POWER_MODES;
      if (!PM) return null;
      if (PM.save) PM.save.heat = 0.6;
      if (PM.combat) PM.combat.heat = 2.0;
      if (PM.explore) PM.explore.heat = 1.2;
      if (PM.emergency) PM.emergency.heat = 0.8;
      if (PM.silent) PM.silent.heat = 0.5;
      return PM;
    }
    setHeatRates();

    setInterval(function () {
      try {
        if (G.hp <= 0 || G.state === 'dead') {
          cleanupEmergency();
          return;
        }
        if (G.state !== 'play' || G.tutorial) return;
        var now = Date.now();
        if (G.emergencyActive) {
          if (G.battery >= 0.8) {
            G.emergencyActive = false;
            G.emergencyT = 0;
            S.emExt = false;
            S.keepBattery = null;
            hideEmergencyDOM();
            if (typeof setHint === 'function') setHint('电力已恢复，紧急电源结束');
          } else if (G.battery > 0.15) {
            if (S.keepBattery == null || G.battery > S.keepBattery) S.keepBattery = G.battery;
            else if (G.battery < S.keepBattery) G.battery = S.keepBattery;
            if (!S.emExt) {
              G.emergencyT = Math.max(Number(G.emergencyT) || 0, 5);
              S.emExt = true;
            }
            if (typeof setHint === 'function') {
              setHint('紧急电源运行中，当前电量 ' + Math.round(G.battery * 100) + '%');
            }
          } else {
            S.keepBattery = G.battery;
          }
        } else {
          S.emExt = false;
          S.keepBattery = null;
        }
        var saves = G.saves || [];
        for (var i = 0; i < saves.length; i++) {
          var s = saves[i];
          if (!s || s.uses > 0) continue;
          var dx = (s.x || 0) - G.px, dy = (s.y || 0) - G.py;
          if (Math.sqrt(dx * dx + dy * dy) < 56 && now - S.exhaustHintT >= 2000) {
            S.exhaustHintT = now;
            if (typeof setHint === 'function') setHint('充电桩已耗尽，无法重启');
            break;
          }
        }
      } catch (e) {}
    }, 100);

    setInterval(function () {
      try {
        var PM = setHeatRates();
        var mul = PM && PM[G.powerMode] ? PM[G.powerMode].heat : 1;
        G.heatMulApplied = mul;
        var cd = G.flashCd;
        if (G.paused || G.state !== 'play') {
          if (S.lastFlashCd != null) { G.flashCd = Math.max(G.flashCd||0, S.lastFlashCd); S.lastFlashCd = G.flashCd; }
        } else {
          S.lastFlashCd = cd;
        }
        var h = Number(G.heat) || 0, prev = S.lastHeat;
        S.lastHeat = h;
        if (G.state !== 'play' || G.tutorial || prev == null) return;
        var d = h - prev;
        if (G.lightOn && d > 0 && d <= 3) {
          G.heat = Math.max(0, Math.min(100, h + d * (mul - 1)));
        }
        if (G.heat >= 100) {
          G.heat = 100;
          G.overheated = true;
          G.heatLock = 4;
          G.lightOn = false;
        }
        S.lastHeat = G.heat;
      } catch (e) {}
    }, 50);

    G.v20 = G.v20 || {};
    Object.assign(G.v20, { cleanupEmergency: cleanupEmergency });
    window.__v20 = window.__v20 || {};
    Object.assign(window.__v20, { cleanupEmergency: cleanupEmergency });
  } catch (e) {}
})();
/* ===== v20b2.js ===== */
(function(){
  try{
    var W=window,D=document,S={cleaned:0,runs:0};
    var WIN='通关说明：达到出口撤离；评级：SSS≥92 SS≥82 S≥68 A≥52 B≥38';
    var RULE='评级：SSS≥92　SS≥82　S≥68　A≥52　B≥38';
    var TID='v20ResultRule',HELP='v20Help';
    try{if(W.__v20b2Timer)clearInterval(W.__v20b2Timer);}catch(e){}
    function ruleText(t){
      t=String(t||'');
      return /S＝片段|S=片段|评级规则|评分规则/.test(t)||
        (t.indexOf('剩电')>=0&&(t.indexOf('3.4')>=0||t.indexOf('≥')>=0||t.indexOf('>=')>=0))||
        (t.indexOf('SSS')>=0&&(t.indexOf('≥')>=0||t.indexOf('=')>=0))||
        (/(评级|评分)/.test(t)&&/\d/.test(t))||
        /SS≥82|S≥68|A≥52|B≥38/.test(t);
    }
    function clean(){
      try{
        var rb=D.getElementById('resultBody');
        if(rb){
          var own=Array.prototype.slice.call(rb.querySelectorAll?rb.querySelectorAll('#'+TID):[]);
          for(var i=1;i<own.length;i++)if(own[i].parentNode)own[i].parentNode.removeChild(own[i]);
          var els=Array.prototype.slice.call(rb.querySelectorAll?rb.querySelectorAll('div,p,li,section,span'):[]);
          for(i=els.length-1;i>=0;i--){
            var el=els[i];
            if(!el||el.id===TID)continue;
            if(el.querySelector&&el.querySelector('#'+TID))continue;
            if(el.children&&el.children.length)continue;
            if(ruleText(el.textContent)&&el.parentNode)el.parentNode.removeChild(el);
          }
          var nodes=Array.prototype.slice.call(rb.childNodes||[]);
          for(i=0;i<nodes.length;i++){
            var n=nodes[i];
            if(n.nodeType!==3)continue;
            var txt=n.nodeValue||'';
            if(txt.indexOf('\n')>=0){
              n.nodeValue=txt.split('\n').filter(function(x){return !ruleText(x);}).join('\n');
            }else if(ruleText(txt)&&txt.length<180&&n.parentNode)n.parentNode.removeChild(n);
          }
          if(!D.getElementById(TID)){
            var d=D.createElement('div');
            d.id=TID;d.textContent=RULE;
            d.style.cssText='margin-top:8px;color:#ffe873;line-height:1.45;';
            rb.appendChild(d);
          }
          S.cleaned++;
        }
        var wr=D.getElementById('winRule');
        if(wr&&wr.textContent!==WIN)wr.textContent=WIN;
      }catch(e){}
    }
    function ensureTutorial(){
      try{
        if(typeof TUT_STEPS==='undefined'||!TUT_STEPS||!TUT_STEPS.push)return;
        var has=TUT_STEPS.some(function(s){return s&&s.__v20b2;});
        if(has)return;
        function step(title,text){
          return {title:title,name:title,text:text,desc:text,body:text,tip:text,task:'attack',__v20b2:1};
        }
        TUT_STEPS.push(
          step('闪光 R','按 R 释放闪光，消耗电量并控制近身敌人；闪光有冷却，注意剩余电量。'),
          step('电力 Tab / 1-5','按 Tab 循环切换电力模式，或按 1-5 直接选择；模式会改变耗电、攻击、照明与移动。'),
          step('窥视者 + 紧急电源','窥视者会混入敌群，注意辨认；电量归零会触发 10 秒紧急电源，及时到充电桩重启。'),
          step('回声 E + 诱饵 G','按 E 释放回声探查周围，按 G 投放诱饵吸引敌人，两者都可用来争取撤离时间。')
        );
      }catch(e){}
    }
    function menuHelp(){
      try{
        var el=D.getElementById(HELP),host=null;
        if(!el){
          host=D.getElementById('menu')||D.getElementById('menuPanel')||
            D.getElementById('startMenu')||D.querySelector('.menu')||D.querySelector('.menuBox');
          if(!host){
            var bs=Array.prototype.slice.call(D.querySelectorAll?D.querySelectorAll('button'):[]);
            for(var i=0;i<bs.length;i++)if(/开始|进入游戏|新游戏/.test(bs[i].textContent||'')){host=bs[i].parentElement;break;}
          }
          el=D.createElement('div');el.id=HELP;
          el.style.cssText=(host&&host!==D.body?'':'position:fixed;left:14px;bottom:14px;z-index:65;')+
            'margin-top:10px;padding:7px 10px;background:rgba(20,26,34,.82);color:#ffe873;'+
            'border:1px solid #6b7a8c;border-radius:9px;font-size:12px;line-height:1.35;max-width:92vw;';
          (host||D.body).appendChild(el);
        }
        el.textContent='操作：WASD移动｜闪光R｜电力Tab/1-5｜窥视者与紧急电源｜回声E｜诱饵G｜左键手电';
      }catch(e){}
    }
    function apply(){
      try{if(G)G.version='v22.2';}catch(e){}
      try{D.title='余电 V22.2 · 只剩5%电量';}catch(e){}
      clean();menuHelp();
    }
    var oldShow=W.showResult;
    if(typeof oldShow==='function'&&!oldShow.__v20b2Wrapped){
      var wrapped=function(){
        var r=oldShow.apply(this,arguments);
        try{clean();setTimeout(clean,0);setTimeout(clean,80);}catch(e){}
        return r;
      };
      wrapped.__v20b2Wrapped=true;wrapped.__v20b2Orig=oldShow;
      W.showResult=wrapped;
      try{showResult=wrapped;}catch(e){}
    }
    ensureTutorial();apply();
    W.__v20b2Timer=setInterval(function(){
      try{ensureTutorial();apply();}catch(e){}
    },400);
    var api={
      version:'v20b2',winRule:WIN,rule:RULE,state:S,
      clean:clean,apply:apply,ensureTutorial:ensureTutorial,menuHelp:menuHelp,
      tutorialSteps:function(){return TUT_STEPS.filter(function(s){return s&&s.__v20b2;});}
    };
    try{if(G){G.v20=G.v20||{};Object.assign(G.v20,api);}}catch(e){}
    W.__v20=W.__v20||{};Object.assign(W.__v20,api);
  }catch(e){}
})();
/* ===== v20c.js ===== */
(function () {
  try {
    if (window.__v20cLoaded) return;
    window.__v20cLoaded = true;
    var nowMs = function () { return Date.now(); };
    var finite = function (v) { return typeof v === 'number' && isFinite(v); };
    var num = function (v, d) { return finite(v) ? v : d; };
    var playMode = function () {
      return !!(G && G.state === 'play' && !G.tutorial);
    };
    var hint = function (s) {
      try {
        if (typeof window.setHint === 'function') window.setHint(s);
        else if (typeof setHint === 'function') setHint(s);
      } catch (e) {}
    };
    var sound = function (s) {
      try {
        if (typeof window.sfx === 'function') window.sfx(s);
        else if (typeof sfx === 'function') sfx(s);
      } catch (e) {}
    };

    var echoReadyAt = 0;
    var decoyReadyAt = 0;
    var echoDrawing = false;
    var canvas = document.getElementById('echoCanvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'echoCanvas';
      document.body.appendChild(canvas);
    }
    canvas.style.position = 'fixed';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '58';
    canvas.style.display = 'block';

    var resizeCanvas = function () {
      var r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width || window.innerWidth || 800));
      canvas.height = Math.max(1, Math.round(r.height || window.innerHeight || 600));
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, false);

    var makeButton = function (id, bottom, text) {
      var b = document.getElementById(id);
      if (!b) {
        b = document.createElement('button');
        b.id = id;
        document.body.appendChild(b);
      }
      b.textContent = text;
      b.style.position = 'fixed';
      b.style.right = '14px';
      b.style.bottom = bottom;
      b.style.zIndex = '65';
      b.style.padding = '9px 12px';
      b.style.background = 'rgba(20,26,34,.82)';
      b.style.color = '#ffe873';
      b.style.border = '1px solid #6b7a8c';
      b.style.borderRadius = '9px';
      b.style.cursor = 'pointer';
      b.style.display = 'none';
      b.style.userSelect = 'none';
      return b;
    };
    var btnEcho = makeButton('btnEcho', '278px', '📡扫描');
    var btnDecoy = makeButton('btnDecoy', '332px', '💡诱饵');
    btnEcho.onclick = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      window.echoScan();
    };
    btnDecoy.onclick = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      window.throwDecoy();
    };

    var dot = document.getElementById('decoyDot');
    if (!dot) {
      dot = document.createElement('div');
      dot.id = 'decoyDot';
      document.body.appendChild(dot);
    }
    dot.style.position = 'fixed';
    dot.style.width = '18px';
    dot.style.height = '18px';
    dot.style.left = '0';
    dot.style.top = '0';
    dot.style.borderRadius = '50%';
    dot.style.background = '#fff59d';
    dot.style.border = '2px solid #fff';
    dot.style.boxShadow = '0 0 14px 6px rgba(255,238,88,.72),0 0 32px 12px rgba(120,240,255,.25)';
    dot.style.pointerEvents = 'none';
    dot.style.zIndex = '59';
    dot.style.display = 'none';

    var viewInfo = function () {
      var r = canvas.getBoundingClientRect();
      var cam = G.scene && G.scene.cameras && G.scene.cameras.main;
      var w = r.width || window.innerWidth || 800;
      var h = r.height || window.innerHeight || 600;
      var out = {
        left: r.left || 0, top: r.top || 0, width: w, height: h,
        ox: 0, oy: 0, sx: 1, sy: 1, center: true
      };
      if (!cam) return out;
      var wv = cam.worldView || {};
      out.ox = finite(cam.scrollX) ? cam.scrollX : num(wv.x, 0);
      out.oy = finite(cam.scrollY) ? cam.scrollY : num(wv.y, 0);
      var ww = finite(wv.width) && wv.width > 0 ? wv.width : w;
      var wh = finite(wv.height) && wv.height > 0 ? wv.height : h;
      out.sx = w / ww;
      out.sy = h / wh;
      out.center = false;
      return out;
    };
    var toScreen = function (x, y, vi) {
      vi = vi || viewInfo();
      if (vi.center) {
        return { x: vi.left + vi.width / 2, y: vi.top + vi.height / 2 };
      }
      return {
        x: vi.left + (x - vi.ox) * vi.sx,
        y: vi.top + (y - vi.oy) * vi.sy
      };
    };

    var enemyPos = function (e) {
      var s = e && e.sprite;
      var inner = s && s.sprite;
      var x = e && finite(e.x) ? e.x :
        (s && finite(s.x) ? s.x : inner && num(inner.x, NaN));
      var y = e && finite(e.y) ? e.y :
        (s && finite(s.y) ? s.y : inner && num(inner.y, NaN));
      return { x: x, y: y };
    };
    var bodyOf = function (e) {
      var s = e && e.sprite;
      return (s && s.body) ||
        (s && s.sprite && s.sprite.body) ||
        (e && e.body) || null;
    };
    var setVelocity = function (e, vx, vy) {
      var b = bodyOf(e);
      if (!b) return false;
      try {
        if (typeof b.setVelocity === 'function') b.setVelocity(vx, vy);
        if (!b.velocity) b.velocity = { x: 0, y: 0 };
        b.velocity.x = vx;
        b.velocity.y = vy;
        return true;
      } catch (err) { return false; }
    };
    var moveToward = function (e, tx, ty, speed) {
      var p = enemyPos(e);
      if (!finite(p.x) || !finite(p.y)) return false;
      var dx = tx - p.x;
      var dy = ty - p.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d < 0.001) return setVelocity(e, 0, 0);
      return setVelocity(e, dx / d * speed, dy / d * speed);
    };
    var distToRect = function (px, py, r) {
      var x = num(r.x, 0), y = num(r.y, 0);
      var w = num(r.w, 0), h = num(r.h, 0);
      var dx = Math.max(x - px, 0, px - (x + w));
      var dy = Math.max(y - py, 0, py - (y + h));
      return Math.sqrt(dx * dx + dy * dy);
    };
    var dist = function (x1, y1, x2, y2) {
      if (!finite(x1) || !finite(y1) || !finite(x2) || !finite(y2)) return Infinity;
      return Math.hypot(x2 - x1, y2 - y1);
    };
    var circle = function (ctx, p, r, color) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    };

    var drawEcho = function () {
      var ctx = canvas.getContext('2d');
      if (!ctx) return;
      var now = nowMs();
      if (!G.echoUntil || now >= G.echoUntil) {
        if (echoDrawing) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          echoDrawing = false;
        }
        return;
      }
      echoDrawing = true;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var vi = viewInfo();
      var px = num(G.px, 0), py = num(G.py, 0);
      var pp = toScreen(px, py, vi);
      var started = G.echoUntil - 2500;
      var prog = Math.max(0, Math.min(1, (now - started) / 2500));
      var scale = (vi.sx + vi.sy) / 2;

      ctx.save();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(70,240,255,' + (0.8 - prog * 0.45) + ')';
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, Math.max(8, 520 * prog * scale), 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(70,240,255,.2)';
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, Math.max(4, 520 * prog * 0.72 * scale), 0, Math.PI * 2);
      ctx.stroke();

      var rooms = G.data && Array.isArray(G.data.rooms) ? G.data.rooms : [];
      for (var r = 0; r < rooms.length; r++) {
        var rm = rooms[r];
        if (!rm) continue;
        if (distToRect(px, py, rm) < 520) {
          var a = toScreen(num(rm.x, 0), num(rm.y, 0), vi);
          var b = toScreen(num(rm.x, 0) + num(rm.w, 0), num(rm.y, 0) + num(rm.h, 0), vi);
          ctx.strokeStyle = 'rgba(60,235,255,.24)';
          ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
        }
        var blocks = Array.isArray(rm.blocks) ? rm.blocks : [];
        for (var k = 0; k < blocks.length; k++) {
          var bl = blocks[k];
          if (!bl || distToRect(px, py, bl) >= 520) continue;
          var p0 = toScreen(num(bl.x, 0), num(bl.y, 0), vi);
          var p1 = toScreen(num(bl.x, 0) + num(bl.w, 0), num(bl.y, 0) + num(bl.h, 0), vi);
          ctx.strokeStyle = 'rgba(80,240,255,.48)';
          ctx.strokeRect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);
        }
      }

      var enemies = Array.isArray(G.enemies) ? G.enemies : [];
      for (var i = 0; i < enemies.length; i++) {
        var e = enemies[i];
        if (!e || e.dead) continue;
        var ep = enemyPos(e);
        if (dist(px, py, ep.x, ep.y) < 520) circle(ctx, toScreen(ep.x, ep.y, vi), 4.5, '#ff4d5e');
      }
      var saves = Array.isArray(G.saves) ? G.saves : [];
      for (var s = 0; s < saves.length; s++) {
        var sv = saves[s];
        if (sv && dist(px, py, sv.x, sv.y) < 520) {
          circle(ctx, toScreen(sv.x, sv.y, vi), 4.5, '#4dff91');
        }
      }
      var ex = G.data && G.data.exit;
      if (ex) circle(ctx, toScreen(ex.x, ex.y, vi), 6, '#ffd84d');
      ctx.restore();
    };

    window.echoScan = function () {
      try {
        if (!playMode()) return false;
        var now = nowMs();
        if (G.emergencyActive) {
          hint('紧急电源中无法使用回声扫描');
          return false;
        }
        if (now < echoReadyAt) {
          hint('扫描冷却中：' + Math.ceil((echoReadyAt - now) / 1000) + 's');
          return false;
        }
        var battery = num(G.battery, 0);
        if (!(battery > 0.15)) {
          hint('电量不足：回声扫描需要电量 > 0.15%');
          return false;
        }
        G.battery = Math.max(0, battery - 0.15);
        echoReadyAt = now + 3000;
        G.echoCount = (G.echoCount || 0) + 1;
        G.echoUntil = now + 2500;
        echoDrawing = true;

        var enemyCount = 0;
        var stationCount = 0;
        var px = num(G.px, 0), py = num(G.py, 0);
        var enemies = Array.isArray(G.enemies) ? G.enemies : [];
        for (var i = 0; i < enemies.length; i++) {
          var e = enemies[i];
          if (!e || e.dead) continue;
          var p = enemyPos(e);
          if (dist(px, py, p.x, p.y) < 520) {
            enemyCount++;
            e.alert = Math.max(num(e.alert, 0), 3);
            e.echoLure = { x: px, y: py, until: now + 1800 };
          }
        }
        var saves = Array.isArray(G.saves) ? G.saves : [];
        for (var j = 0; j < saves.length; j++) {
          var sv = saves[j];
          if (sv && dist(px, py, sv.x, sv.y) < 520) stationCount++;
        }
        G.echoPings = {
          enemies: enemyCount,
          stations: stationCount,
          chargers: stationCount,
          saves: stationCount,
          total: enemyCount + stationCount
        };
        sound('pulse');
        hint('📡 回声扫描：声波吸引了怪物（敌人 ' + enemyCount + '，充电桩 ' + stationCount + '）');
        drawEcho();
        updateButtons();
        return true;
      } catch (err) {
        return false;
      }
    };

    window.throwDecoy = function () {
      try {
        if (!playMode()) return false;
        var now = nowMs();
        if (now < decoyReadyAt) {
          hint('诱饵冷却中：' + Math.ceil((decoyReadyAt - now) / 1000) + 's');
          return false;
        }
        var battery = num(G.battery, 0);
        if (battery < 0.1) {
          hint('电量不足：投掷诱饵需要 0.1% 电量');
          return false;
        }
        var angle = 0;
        try {
          angle = typeof aimAngle === 'number' ? aimAngle : num(G.aimAngle, 0);
        } catch (ignore) {
          angle = num(G.aimAngle, 0);
        }
        var x = num(G.px, 0) + Math.cos(angle) * 220;
        var y = num(G.py, 0) + Math.sin(angle) * 220;
        var mw = num(G.data && G.data.mapW, num(G.mapW, 0));
        var mh = num(G.data && G.data.mapH, num(G.mapH, 0));
        if (mw > 0) x = Math.max(0, Math.min(mw, x));
        if (mh > 0) y = Math.max(0, Math.min(mh, y));

        G.battery = Math.max(0, battery - 0.1);
        decoyReadyAt = now + 8000;
        G.decoy = { x: x, y: y, until: now + 6000 };
        G.decoyActive = true;
        G.decoyCount = (G.decoyCount || 0) + 1;
        dot.style.display = 'block';
        sound('pulse');
        hint('💡 发光诱饵已投掷');
        updateButtons();
        return true;
      } catch (err) {
        return false;
      }
    };

    function updateButtons() {
      var now = nowMs();
      var show = playMode() ? 'block' : 'none';
      btnEcho.style.display = show;
      btnDecoy.style.display = show;
      var ec = Math.max(0, Math.ceil((echoReadyAt - now) / 1000));
      var dc = Math.max(0, Math.ceil((decoyReadyAt - now) / 1000));
      btnEcho.textContent = ec > 0 ? '📡扫描 ' + ec + 's' : '📡扫描';
      btnDecoy.textContent = dc > 0 ? '💡诱饵 ' + dc + 's' : '💡诱饵';
    }

    var tick = function () {
      try {
        var now = nowMs();
        drawEcho();
        var decoyOK = !!(G.decoyActive && G.decoy && G.decoy.until > now);
        if (G.decoyActive && !decoyOK) G.decoyActive = false;
        if (!decoyOK) {
          dot.style.display = 'none';
        } else {
          var dp = toScreen(G.decoy.x, G.decoy.y);
          dot.style.left = dp.x + 'px';
          dot.style.top = dp.y + 'px';
          var bright = now % 260 < 150;
          dot.style.opacity = bright ? '1' : '.42';
          dot.style.transform = bright ?
            'translate(-50%,-50%) scale(1.12)' : 'translate(-50%,-50%) scale(.88)';
        }

        var enemies = Array.isArray(G.enemies) ? G.enemies : [];
        for (var i = 0; i < enemies.length; i++) {
          var e = enemies[i];
          if (!e || e.dead) continue;
          var p = enemyPos(e);
          var usedDecoy = false;
          if (decoyOK && e.type !== 'watcher' && !e.stun) {
            if (dist(p.x, p.y, G.decoy.x, G.decoy.y) <= 360) {
              var sp = Number(e.spd);
              if (!(sp > 0)) sp = 90;
              moveToward(e, G.decoy.x, G.decoy.y, sp);
              usedDecoy = true;
            }
          }
          if (!usedDecoy && e.echoLure) {
            if (e.echoLure.until > now) {
              moveToward(e, e.echoLure.x, e.echoLure.y, 60);
            } else {
              e.echoLure = null;
            }
          }
        }
        updateButtons();
      } catch (err) {}
    };

    var resetState = function () {
      echoReadyAt = 0;
      decoyReadyAt = 0;
      echoDrawing = false;
      G.echoCount = 0;
      G.echoUntil = 0;
      G.echoPings = null;
      G.decoy = null;
      G.decoyActive = false;
      G.decoyCount = 0;
      dot.style.display = 'none';
      try {
        var ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      } catch (err) {}
      var enemies = Array.isArray(G.enemies) ? G.enemies : [];
      for (var i = 0; i < enemies.length; i++) {
        if (enemies[i]) enemies[i].echoLure = null;
      }
      updateButtons();
    };

    var oldStart = window.startLevel;
    try {
      if (typeof oldStart !== 'function' && typeof startLevel === 'function') oldStart = startLevel;
    } catch (ignore) {}
    if (typeof oldStart === 'function' && !oldStart.__v20cWrapped) {
      var wrappedStart = function () {
        try {
          return oldStart.apply(this, arguments);
        } finally {
          resetState();
        }
      };
      wrappedStart.__v20cWrapped = true;
      wrappedStart.__v20cOriginal = oldStart;
      window.startLevel = wrappedStart;
      try { startLevel = wrappedStart; } catch (ignore2) {}
    }

    window.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var t = document.activeElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      var key = (ev.key || '').toLowerCase();
      var code = ev.code || '';
      if (key === 'e' || code === 'KeyE') {
        if (window.echoScan() && ev.preventDefault) ev.preventDefault();
      } else if (key === 'g' || code === 'KeyG') {
        if (window.throwDecoy() && ev.preventDefault) ev.preventDefault();
      }
    }, false);

    if (typeof G.decoyActive !== 'boolean') G.decoyActive = false;
    if (!finite(G.decoyCount)) G.decoyCount = 0;
    if (!finite(G.echoCount)) G.echoCount = 0;

    G.v20 = (G.v20 && typeof G.v20 === 'object') ? G.v20 : {};
    Object.assign(G.v20, {
      echoScan: window.echoScan,
      throwDecoy: window.throwDecoy
    });
    window.__v20 = window.__v20 || {};
    Object.assign(window.__v20, {
      echoScan: window.echoScan,
      throwDecoy: window.throwDecoy
    });

    updateButtons();
    var timer = setInterval(tick, 50);
    if (timer && typeof timer.unref === 'function') timer.unref();
  } catch (err) {
    try { if (window.console && console.error) console.error('v20c', err); } catch (ignore) {}
  }
})();
/* ===== v20d.js ===== */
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
 if(G.labDebuff==='heat'){G.heat=Math.min(100,(G.heat||0)+2.5*dt);}
}catch(e){console.warn('v20d tick',e);}}
function triggerLab(ev){try{
 ev.state='done';G.labDone=true;
 var rng=mkRng(((G.level||1)*7919+Math.floor(ev.x))|0);
 var buffs=['atk','light','speed'];var debuffs=['heat','leak','hpm'];
 var b=buffs[Math.floor(rng()*buffs.length)];var db=debuffs[Math.floor(rng()*debuffs.length)];
 G.mods=G.mods||{};G.labBuff={buff:b,debuff:db};G.labDebuff=db;
 var bTxt='';
 if(b==='atk'){G.mods.atk=(G.mods.atk||1)*1.3;G.mods.atkMult=1.3;bTxt='攻击 +30%';}
 else if(b==='light'){G.mods.lightRange=(G.mods.lightRange||1)*1.4;G.mods.lightRangeMult=1.4;bTxt='光照范围 +40%';}
 else{G.mods.speed=(G.mods.speed||1)*1.2;G.mods.speedMult=1.2;G._labSpeedApplied=true;bTxt='移速 +20%';}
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
  G.battery=Math.min(5,(G.battery||0)+0.8);
  if(typeof setBanner==='function')setBanner('🔓 封锁解除！电量 +0.8%');}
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
/* ===== v20e1.js ===== */
(function(){
try{
var TAG='__v20e1_done';
if(window[TAG])return;
window[TAG]=true;

var wrap=document.createElement('div');
Object.assign(wrap.style,{position:'fixed',top:'12px',left:'50%',transform:'translateX(-50%)',zIndex:'65',width:'320px',padding:'8px 10px',background:'rgba(20,26,34,.82)',border:'1px solid #6b7a8c',borderRadius:'9px',display:'none'});
var nm=document.createElement('div');
nm.textContent='吞光者';
Object.assign(nm.style,{color:'#ffe873',fontSize:'14px',textAlign:'center',marginBottom:'4px'});
var bg=document.createElement('div');
Object.assign(bg.style,{width:'100%',height:'10px',background:'#2a1a3a',borderRadius:'5px',overflow:'hidden'});
var bar=document.createElement('div');
Object.assign(bar.style,{width:'100%',height:'100%',background:'#9d4edd',transition:'width .1s linear'});
bg.appendChild(bar);wrap.appendChild(nm);wrap.appendChild(bg);
document.body.appendChild(wrap);

function resetBoss(){
  G.boss=null;G.bossAlive=false;G.bossSpawned=0;G.bossAbsorb=0;G.bossHits=0;G.bossVulnUntil=0;
  wrap.style.display='none';
}
function setBoss(ref){
  ref.type='boss';ref.name='吞光者';ref.maxhp=420;ref.hp=420;ref.spd=95;ref.dmg=22;
  if(ref.sprite){ref.sprite.setScale(1.9);ref.sprite.setTint(0x1a0533);}
  G.boss=ref;G.bossAlive=true;G.bossSpawned=(G.bossSpawned||0)+1;
  wrap.style.display='block';if(typeof setBanner==='function')setBanner('吞光者已降临！');
}
function dist(a,b){var ax=a.x||a.sprite&&a.sprite.x||0,ay=a.y||a.sprite&&a.sprite.y||0,bx=b.x||b.sprite&&b.sprite.x||0,by=b.y||b.sprite&&b.sprite.y||0;return Math.sqrt((ax-bx)*(ax-bx)+(ay-by)*(ay-by));}

function angDiff(a,b){var d=Math.abs(a-b);while(d>Math.PI)d-=2*Math.PI;return Math.abs(d);}

if(typeof window.startLevel==='function'){
  var oldStart=window.startLevel;
  window.startLevel=function(){var r=oldStart.apply(this,arguments);resetBoss();return r;};
}

setInterval(function(){
  if(G.state!=='play'||G.tutorial||G.level!==5||G.bossAlive||G.bossDefeated||!G.enemies||!G.enemies.length)return;
  var best=null,hp=-1;
  for(var i=0;i<G.enemies.length;i++){var e=G.enemies[i];if(!e.dead&&e.hp>hp){hp=e.hp;best=e;}}
  if(best)setBoss(best);
},400);

if(GameScene&&GameScene.prototype&&typeof GameScene.prototype.enemyAI==='function'){
  var oldAI=GameScene.prototype.enemyAI;
  GameScene.prototype.enemyAI=function(ref,dt){
    if(ref&&ref.type==='boss'){
      var now=performance.now(),s=ref.sprite||{},px=G.px||0,py=G.py||0;
      if(!ref.bossAI)ref.bossAI={lastDmg:0,lastHeal:0};
      var ex=ref.x||s.x||0,ey=ref.y||s.y||0,dx=px-ex,dy=py-ey,d=Math.sqrt(dx*dx+dy*dy);
      if(d>70){
        var sp=(ref.spd||95)*(G.lightOn?1:0.8);
        if(s.body){s.body.velocity.x=(dx/d)*sp;s.body.velocity.y=(dy/d)*sp;}
        ref.state='chase';
      }else{
        if(s.body){s.body.velocity.x=0;s.body.velocity.y=0;}
        ref.state='attack';
      }
      if(d<90&&now-ref.bossAI.lastDmg>1600){G.hp=Math.max(0,(G.hp||0)-12);G.bossHits=(G.bossHits||0)+1;ref.bossAI.lastDmg=now;if(typeof setHint==='function')setHint('吞光者撕咬了你！',1200);}
      var focus=Math.max(0,Math.min(2,G.focus||0));
      var ranges=[430,340,260],halves=[.32,.55,.85];
      var range=(ranges[focus]||260)*(G.mods&&G.mods.lightRange||1);
      var half=halves[focus]||.85;
      var los=typeof G.hasLOS==='function'?G.hasLOS(px,py,ex,ey):true;
      var aToBoss=Math.atan2(ey-py,ex-px);
      var diff=angDiff(aToBoss,G.aimAngle||0);
      var vuln=G.bossVulnUntil&&now<G.bossVulnUntil;
      if(G.lightOn&&d<range&&diff<half&&los&&!vuln){
        ref.state='absorbing';
        if(now-ref.bossAI.lastHeal>1000){
          ref.hp=Math.min(ref.maxhp||420,(ref.hp||0)+18);
          G.bossAbsorb=(G.bossAbsorb||0)+18;
          G.heat=Math.min(100,(G.heat||0)+6);
          ref.bossAI.lastHeal=now;
          if(typeof setHint==='function')setHint('吞光者在吸收光线！',800);
        }
      }else if(!G.lightOn){ref.state='blind';}
      if(vuln&&(ref.stun||0)>=1&&typeof setHint==='function')setHint('吞光者破防了，全力攻击！',800);
      bar.style.width=Math.max(0,Math.min(100,(ref.hp||0)/(ref.maxhp||420)*100))+'%';
      if((ref.hp||0)<=0){ref.dead=true;G.bossAlive=false;wrap.style.display='none';if(typeof setBanner==='function')setBanner('吞光者被击败');}
      return;
    }
    return oldAI.call(this,ref,dt);
  };
}

if(typeof window.flashBurst==='function'){
  var oldFlash=window.flashBurst;
  window.flashBurst=function(){
    var r=oldFlash.apply(this,arguments);
    window.flashCount=(window.flashCount||0)+1;
    try{
      if(G.state==='play'&&G.bossAlive&&G.boss){
        var d=dist({x:G.px,y:G.py},G.boss);
        if(d<320){G.bossVulnUntil=performance.now()+4000;G.boss.stun=(G.boss.stun||0)+1.5;if(typeof setHint==='function')setHint('闪光击破吞光者护甲！',1500);}
      }
    }catch(e){}
    return r;
  };
}

function spawnBossNow(){if(!G.enemies||!G.enemies.length)return;for(var i=0,best=null,hp=-1;i<G.enemies.length;i++){var e=G.enemies[i];if(!e.dead&&e.hp>hp){hp=e.hp;best=e;}}if(best){setBoss(best);}return best;}
resetBoss();

G.v20=G.v20||{};
Object.assign(G.v20,{spawnBossNow:spawnBossNow,get boss(){return G.boss;},resetBoss:resetBoss});
window.__v20=window.__v20||{};
Object.assign(window.__v20,{spawnBossNow:spawnBossNow,boss:G.boss,resetBoss:resetBoss});

}catch(e){console.error('v20e1',e);}
})();
/* ===== v20e2.js ===== */
/* ============ v20e2: 吞光者(Boss)受伤倍率 + 出口锁 ============ */
(function(){
  try{
    var TAG='v20e2';
    window.__v20=window.__v20||{};
    G.v20=G.v20||{};
    if(window.__v20[TAG+'_on'])return;            // 防重复执行
    window.__v20[TAG+'_on']=true;
    function st(){return G&&G.state==='play'&&!G.tutorial;}
    function hint(t){try{setHint(t);}catch(e){}}
    function banner(t){try{setBanner(t);}catch(e){hint(t);}}
    function hideBossBar(){try{var el=document.getElementById('bossBarWrap');if(el)el.style.display='none';}catch(e){}}
    function resetBoss(){try{G.bossVulnUntil=0;G.bossAlive=true;G.bossDefeated=false;hideBossBar();}catch(e){}}
    resetBoss();
    /* -- 包装 hurtEnemyRef：boss受击倍率 破防x2/关灯x1/开灯x0.4 -- */
    if(!window.__v20._he20&&typeof window.hurtEnemyRef==='function'){
      window.__v20._he20=true;
      var _hurt=window.hurtEnemyRef;
      window.hurtEnemyRef=function(ref,d,kx,ky,stun){
        try{
          if(ref&&ref.type==='boss'&&st()){
            var m=Date.now()<(G.bossVulnUntil||0)?2:(G.lightOn?0.4:1);
            d=d*m;
            var r=_hurt(ref,d,kx,ky,stun);
            try{
              if(!G.bossDefeated&&ref&&(ref.dead||ref.hp<=0)){
                G.bossAlive=false;G.bossDefeated=true;
                G.battery=Math.min(5,(G.battery||0)+1.5);   // 击杀奖励电量
                banner('吞光者已倒下！出口开启，电量+1.5');
                try{sfx('win');}catch(e){}
                hideBossBar();
              }
            }catch(e){}
            return r;
          }
        }catch(e){}
        return _hurt(ref,d,kx,ky,stun);           // 非boss / 非激活态：原样
      };
    }
    /* -- 包装 finishWin：boss存活时封锁胜利 -- */
    if(!window.__v20._fw20&&typeof window.finishWin==='function'){
      window.__v20._fw20=true;
      var _win=window.finishWin;
      window.finishWin=function(){
        try{
          if(st()&&G.bossAlive){
            hint('出口被吞光者封锁——先击败它！');
            try{sfx('deny');}catch(e){}
            return false;
          }
        }catch(e){}
        return _win.apply(this,arguments);
      };
    }
    /* -- 轮询：boss存活时玩家近出口(<90)则出口进度清零；同步存活标记 -- */
    setInterval(function(){
      try{
        if(!st())return;
        var has=false,i,e;
        for(i=0;G.enemies&&i<G.enemies.length;i++){
          e=G.enemies[i];
          if(e&&e.type==='boss'&&!e.dead&&e.hp>0){has=true;break;}
        }
        if(has&&!G.bossDefeated)G.bossAlive=true;
        if(!G.bossAlive)return;
        if(G.data&&G.data.exit&&typeof G.px==='number'){
          var dx=G.px-G.data.exit.x,dy=G.py-G.data.exit.y;
          if(dx*dx+dy*dy<8100)G.exitSec=0;
        }
      }catch(err){}
    },250);
    /* -- startLevel 后重置本段状态 -- */
    if(!window.__v20._sl20&&typeof window.startLevel==='function'){
      window.__v20._sl20=true;
      var _sl=window.startLevel;
      window.startLevel=function(){
        var r=_sl.apply(this,arguments);
        resetBoss();
        return r;
      };
    }
    /* -- QA 钩子（命名空间合并，不覆盖其他段）-- */
    var A={};
    A.name=TAG;
    A.state=function(){return{alive:!!G.bossAlive,defeated:!!G.bossDefeated,vulnMs:Math.max(0,(G.bossVulnUntil||0)-Date.now())};};
    A.setVuln=function(ms){var t=ms==null?6000:ms;G.bossVulnUntil=Date.now()+t;hint('[QA] 破防窗口 '+Math.round(t/1000)+'s');};
    A.findBoss=function(){for(var i=0;G.enemies&&i<G.enemies.length;i++){var e=G.enemies[i];if(e&&e.type==='boss'&&!e.dead)return e;}return null;};
    A.hurtBoss=function(d){var b=A.findBoss();if(!b){hint('[QA] 场上无boss');return false;}try{hurtEnemyRef(b,d||30,0,0,0);}catch(e){}return true;};
    A.killBoss=function(){var b=A.findBoss();if(!b){hint('[QA] 场上无boss');return false;}try{hurtEnemyRef(b,999999,0,0,0);}catch(e){}return true;};
    A.lockExit=function(){G.bossAlive=true;G.bossDefeated=false;};
    A.unlockExit=function(){G.bossAlive=false;G.bossDefeated=true;hideBossBar();};
    Object.assign(window.__v20,A);
    G.v20[TAG]=Object.assign(G.v20[TAG]||{},A);
  }catch(err){}
})();
/* ===== v20f1.js ===== */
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
    if(G.level==5&&!b&&!G.bossDefeated)spawnBossNow();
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
/* ===== v20f2.js ===== */
/* ===== v20f2 修复段：紧急电源/闪光CD/评级清理/输电提示 ===== */
(function(){try{
if(window.__v20f2)return;window.__v20f2=1;
G.v20=G.v20||{};window.__v20=window.__v20||{};
var RULE='评级规则：SSS≥92 · S≥80 · A≥65 · B≥50 · C及以下存活';
var F={flashRec:0,emShown:false};
function bar(id,txt,top,bg,fg,bd){var e=document.getElementById(id);
 if(!e){e=document.createElement('div');e.id=id;
  e.style.cssText='position:fixed;left:50%;transform:translateX(-50%);z-index:70;padding:9px 14px;border-radius:10px;font-size:14px;display:none;background:'+bg+';color:'+fg+';border:1px solid '+bd;
  e.textContent=txt;document.body.appendChild(e);}
 e.style.top=top;return e;}
function syncEm(on){try{
 var a=bar('emergencyOverlay','⚡ 紧急电源：前往充电桩重启！','26%','rgba(60,10,10,.85)','#ffd7d7','#ff9c6b');
 var b=bar('emergencyGuide','靠近充电桩（黄圈）保持接触即可重启','33%','rgba(20,26,34,.82)','#ffe873','#6b7a8c');
 var d=on?'block':'none';a.style.display=d;b.style.display=d;F.emShown=!!on;
}catch(e){}}
function postCheck(){try{
 if(G.emergencyActive&&G.hp>0&&G.state==='play')syncEm(true);
 else if(!G.emergencyActive||G.hp<=0||G.state==='dead')syncEm(false);
}catch(e){}}
/* 1) 最外层包装 doDeath / showResult（防重复标记） */
['doDeath','showResult'].forEach(function(n){var f=window[n];
 if(typeof f!=='function'||f.__v20f2)return;
 var w=function(){var r=f.apply(this,arguments);try{postCheck();}catch(e){}return r;};
 w.__v20f2=1;window[n]=w;});
/* startLevel 包装重置本段状态 */
var sl=window.startLevel;
if(typeof sl==='function'&&!sl.__v20f2){
 var sw=function(){var r=sl.apply(this,arguments);
  try{F.flashRec=0;syncEm(false);}catch(e){}return r;};
 sw.__v20f2=1;window.startLevel=sw;}
/* 1b) 100ms 校正：紧急电源显示/清理；battery>0.15 且 active 时不重置 */
setInterval(function(){try{
 postCheck();
 if(G.emergencyActive&&G.battery>0.15)G.emergencyActive=true;
}catch(e){}},100);
/* 2) 30ms 闪光CD：暂停/非play时冻结不低于记录值；正常时仅记录 */
setInterval(function(){try{
 if(G.paused||G.state!=='play'){
  G.flashCd=Math.max(G.flashCd||0,F.flashRec);
  F.flashRec=G.flashCd||0;
 }else{F.flashRec=G.flashCd||0;}
}catch(e){}},30);
/* 3) 300ms 评级清理 + 4) 输电提示改写 */
setInterval(function(){try{
 var rb=document.getElementById('resultBody');
 if(rb){
  var k=[].slice.call(rb.children),i;
  for(i=k.length-1;i>=0;i--)
   if((k[i].textContent||'').indexOf('剩电≥3.4%')>=0)k[i].remove();
  var rs=document.querySelectorAll('#v20ResultRule'),i2;
  for(i2=1;i2<rs.length;i2++)rs[i2].remove();
  var ex=document.getElementById('v20ResultRule');
  if(!ex){ex=document.createElement('div');ex.id='v20ResultRule';
   ex.style.cssText='color:#ffe873;font-size:12px;margin-top:4px';
   if(rb.firstChild)rb.insertBefore(ex,rb.firstChild);else rb.appendChild(ex);}
  if((ex.textContent||'').indexOf('SSS≥92')<0)ex.textContent=RULE;
 }
 if(G.transmitting&&G.exitSec>0){
  var els=document.querySelectorAll('#hint,#goalTip,#tipText,#goal'),j;
  for(j=0;j<els.length;j++){
   var t=els[j].textContent||'';
   if(t.indexOf('电量不足')>=0)els[j].textContent='⚡ 输电中…保持关灯别离开金圈';
  }
 }
}catch(e){}},300);
/* QA 钩子 */
F.fixState=function(){try{return{
 flashRec:F.flashRec,emShown:F.emShown,
 emActive:!!G.emergencyActive,battery:G.battery,
 hp:G.hp,state:G.state,paused:!!G.paused,
 flashCd:G.flashCd||0,
 ruleOk:!!document.getElementById('v20ResultRule'),
 emOverlay:!!document.getElementById('emergencyOverlay')
};}catch(e){return null;}};
F.syncEm=syncEm;F.postCheck=postCheck;
Object.assign(G.v20,{fixState:F.fixState,syncEm:syncEm,postCheck:postCheck,flashRec:F.flashRec,emShown:F.emShown});
Object.assign(window.__v20,{fixState:F.fixState,syncEm:syncEm,postCheck:postCheck});
}catch(e){}})();
/* ===== v20g.js ===== */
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
/* ===== v20h.js ===== */
/* ===== v20h：watcher 最外层AI重构 + winRule评级提示 + flashCd暂停保护 ===== */
(function(){
  try{
    window.__v20 = window.__v20 || {};
    G.v20 = G.v20 || {};
    var V = window.__v20;
    function angDiff(a,b){var d=(a-b)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;}
    function syncPos(r){var s=r.sprite,so=s&&s.sprite?s.sprite:s;if(so&&typeof so.x==='number'){r.x=so.x;r.y=so.y;return true;}return false;}
    function setVel(r,vx,vy){var b=r.sprite&&r.sprite.body;if(b&&b.velocity){b.velocity.x=vx;b.velocity.y=vy;}}
    function moveTo(r,tx,ty,sp){var dx=tx-r.x,dy=ty-r.y,d=Math.sqrt(dx*dx+dy*dy)||1;setVel(r,dx/d*sp,dy/d*sp);}
    function decoy(){var d=(G.v20&&G.v20.decoy)||(V&&V.decoy);if(!d||typeof d.x!=='number')return null;return (d.t>0||d.active||d.on)?d:null;}
    if(typeof GameScene!=='undefined'&&GameScene.prototype&&GameScene.prototype.enemyAI&&!GameScene.prototype.__v20hAI){
      var origAI=GameScene.prototype.enemyAI;
      GameScene.prototype.enemyAI=function(ref,dt){
        try{
          if(!ref||ref.type!=='watcher'||ref.dead||G.state!=='play'||G.tutorial)return origAI.call(this,ref,dt);
          syncPos(ref);
          var st=null;
          if(G.tide&&G.tide.phase==='active'){
            st='chase';ref.frozen=false;moveTo(ref,G.px,G.py,190);
          }else if(G.lightOn&&G.mods){
            var f=Math.max(0,Math.min(2,G.focus||0));
            var rng=[430,340,260][f]*(G.mods.lightRange||1);
            var dx=ref.x-G.px,dy=ref.y-G.py,dist=Math.sqrt(dx*dx+dy*dy);
            if(dist<=rng&&G.hasLOS(G.px,G.py,ref.x,ref.y)&&Math.abs(angDiff(Math.atan2(dy,dx),G.aimAngle||0))<=[.32,.55,.85][f]){
              st='frozen';setVel(ref,0,0);
            }
          }
          if(!st&&ref.watcherState==='pending'){st='pending';setVel(ref,0,0);}
          if(!st){var dc=decoy();if(dc){st='chase';moveTo(ref,dc.x,dc.y,190);}}
          if(st){ref.state=st;ref.watcherState=st;return;}
          var out=origAI.call(this,ref,dt);
          if(ref.watcherState!==ref.state)ref.watcherState=ref.state;
          return out;
        }catch(e){try{return origAI.call(this,ref,dt);}catch(e2){}}
      };
      GameScene.prototype.__v20hAI=true;
    }
    setInterval(function(){
      try{
        var el=document.getElementById('winRule');
        if(!el)return;
        var t=el.textContent||'';
        if(t.indexOf('怎么算通关')<0){el.textContent='怎么算通关：抵达出口并停留至撤离倒计时结束即获胜。'+t;t=el.textContent;}
        if(t.indexOf('SSS')<0)el.textContent=t+' 评级：SSS≥92 SS≥82 S≥68 A≥52 B≥38';
      }catch(e){}
    },100);
    var fcRec=0;
    setInterval(function(){
      try{
        if(G.paused||G.state!=='play'){G.flashCd=Math.max(G.flashCd||0,fcRec);fcRec=G.flashCd;}
        else fcRec=G.flashCd||0;
      }catch(e){}
    },5);
    function resetSeg(){
      try{
        fcRec=0;
        (G.enemies||[]).forEach(function(en){if(en&&en.type==='watcher')delete en.watcherState;});
      }catch(e){}
    }
    if(!window.__v20hSL){
      var origSL=window.startLevel;
      if(typeof origSL==='function'){
        window.startLevel=function(){
          try{resetSeg();}catch(e){}
          return origSL.apply(this,arguments);
        };
        window.__v20hSL=true;
      }
    }
    var hooks={seg:'v20h',aiWrapped:!!GameScene.prototype.__v20hAI,flashRec:function(){return fcRec;},
      setWatcherState:function(r,s){try{if(r){r.state=s;r.watcherState=s;}}catch(e){}},
      decoyRef:decoy,resetSeg:resetSeg};
    Object.assign(window.__v20,hooks);
    Object.assign(G.v20,hooks);
  }catch(e){}
})();
/* ===== v20i.js ===== */
/* ===== v20i: watcher AI 自校正 + Boss 击败校正 ===== */
(function(){
  try{
    var CS=(typeof GameScene!=='undefined')?GameScene:(window.GameScene||null);
    var PR=CS?CS.prototype:null;
    var V={wrap:null,orig:null,busy:false,bossGone:false,fixes:0};
    function tideOn(){try{var t=G.tide;if(!t)return false;
      if(t.phase==='active'||t.phase==='blackout'||t.active===true)return true;}catch(e){}return false;}
    function decoyPos(){try{
      var on=(typeof decoyActive!=='undefined'&&decoyActive)||(G&&G.decoyActive);
      if(on){var d=(G.decoy&&G.decoy.x!=null)?G.decoy:(G.decoyX!=null?{x:G.decoyX,y:G.decoyY}:null);if(d)return d;}
    }catch(e){}return null;}
    function stop(ref){var b=ref.sprite&&ref.sprite.body;if(b){b.velocity.x=0;b.velocity.y=0;}}
    function drive(ref,tx,ty,sp){var b=ref.sprite&&ref.sprite.body;if(!b)return;
      var vx=tx-ref.x,vy=ty-ref.y,d=Math.hypot(vx,vy);
      if(d<2){stop(ref);return;}b.velocity.x=vx/d*sp;b.velocity.y=vy/d*sp;}
    function litOn(ref){try{
      if(!G.lightOn||G.paused)return false;
      var f=(G.focus==null||G.focus<0||G.focus>2)?1:G.focus;
      var rng=[430,340,260][f]*((G.mods&&G.mods.lightRange)||1),half=[.32,.55,.85][f];
      var dx=ref.x-G.px,dy=ref.y-G.py;if(Math.hypot(dx,dy)>rng)return false;
      var da=Math.abs(Math.atan2(dy,dx)-G.aimAngle);da=Math.min(da,Math.PI*2-da);
      if(da>half)return false;
      return G.hasLOS?!!G.hasLOS(G.px,G.py,ref.x,ref.y):true;
    }catch(e){return false;}}
    function watcherAI(ref){
      if(ref.sprite){ref.x=ref.sprite.x;ref.y=ref.sprite.y;}
      if(ref.watcherState==='pending'||ref.pending===true){
        ref.watcherState='pending';ref.state='pending';stop(ref);return true;}
      if(tideOn()){ref.watcherState='chase';ref.state='chase';drive(ref,G.px,G.py,190);return true;}
      if(litOn(ref)){ref.watcherState='frozen';ref.state='frozen';stop(ref);return true;}
      var d=decoyPos();
      if(d){ref.watcherState='decoy';ref.state='decoy';drive(ref,d.x,d.y,150);return true;}
      return false;}
    V.wrap=function(ref,dt){
      try{if(!V.busy&&G&&G.state==='play'&&!G.tutorial&&ref&&ref.type==='watcher'&&!ref.dead&&watcherAI(ref))return;}
      catch(e){}
      if(V.busy)return;
      V.busy=true;
      try{return V.orig?V.orig.call(this,ref,dt):undefined;}finally{V.busy=false;}};
    V.wrap.__v20iFix='v20i';
    function ensureWrap(){try{
      if(!PR||!PR.enemyAI||PR.enemyAI===V.wrap)return;
      V.orig=PR.enemyAI;PR.enemyAI=V.wrap;V.fixes++;
    }catch(e){}}
    ensureWrap();
    setInterval(function(){try{
      ensureWrap();
      var b=G&&G.boss;
      if(b&&!V.bossGone&&(b.dead||b.hp<=0)){
        V.bossGone=true;G.bossAlive=false;G.bossDefeated=true;
        var w=document.getElementById('bossBarWrap');
        if(w)w.style.display='none';
        var w2=window.bossBarWrap||G.bossBarWrap;
        if(w2&&w2.style)w2.style.display='none';}
      if(!b)V.bossGone=false;
    }catch(e){}},100);
    try{var _sl=window.startLevel;
      if(_sl&&!_sl.__v20iSL){
        var wsl=function(){V.bossGone=false;return _sl.apply(this,arguments);};
        wsl.__v20iSL=true;window.startLevel=wsl;}
    }catch(e){}
    G.v20=G.v20||{};
    Object.assign(G.v20,{v20i:{name:'v20i',state:V,ensureWrap:ensureWrap,watchWrap:V.wrap}});
    window.__v20=window.__v20||{};
    Object.assign(window.__v20,{v20i:{name:'v20i',state:V,ensureWrap:ensureWrap,watchWrap:V.wrap}});
  }catch(e){}
})();
/* ===== v20j.js ===== */
(function(){
 try{
  var NS=window.__v20=window.__v20||{};
  function hideBossBar(){try{var el=document.getElementById('bossBarWrap');if(el)el.style.display='none';}catch(_e){}}
  function bossState(){try{return{bossDefeated:!!G.bossDefeated,bossAlive:!!G.bossAlive,level:G.level,state:G.state};}catch(_e){return{bossDefeated:false,bossAlive:false,level:0,state:''};}}
  function hideSprite(sp){try{if(!sp)return;if(typeof sp.setVisible==='function')sp.setVisible(false);else if('visible' in sp)sp.visible=false;if('alpha' in sp)sp.alpha=0;}catch(_e){}}
  function purgeBosses(){try{if(!G)return 0;var n=0;if(G.enemies){for(var i=0;i<G.enemies.length;i++){var e=G.enemies[i];if(e&&e.type==='boss'){e.dead=true;hideSprite(e.sprite);n++;}}}G.bossAlive=false;hideBossBar();return n;}catch(_e){return -1;}}
  if(!NS.__v20jBossGuard){NS.__v20jBossGuard=true;setInterval(function(){try{if(!G||G.state!=='play'||G.tutorial||G.level!==5||!G.bossDefeated)return;purgeBosses();}catch(_e){}},80);}
  if(typeof window.startLevel==='function'&&!window.startLevel.__v20jWrapped){
   var oldStart=window.startLevel;
   var newStart=function(){var r=oldStart.apply(this,arguments);try{if(G){G.bossDefeated=false;G.bossAlive=false;if(G.level!==5&&G.enemies){for(var i=0;i<G.enemies.length;i++){var e=G.enemies[i];if(e&&e.type==='boss'){e.dead=true;hideSprite(e.sprite);}}}}hideBossBar();}catch(_e){}return r;};
   newStart.__v20jWrapped=true;window.startLevel=newStart;
  }
  var api={v20j:'bossDefeatedGuard',bossDefeatedState:bossState,purgeBosses:purgeBosses,hideBossBar:hideBossBar};
  Object.assign(NS,api);
  if(typeof G!=='undefined'){G.v20=G.v20||{};Object.assign(G.v20,api);}
 }catch(_e){}
})();
/* ===== v21a.js ===== */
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
var f=G.focus||0,rng=([430,340,260][f]||430)*((G.mods&&G.mods.lightRange)||1),ha=[.32,.55,.85][f]||.32,dx=px-ex,dy=py-ey,d=Math.sqrt(dx*dx+dy*dy),pa=Math.atan2(ey-py,ex-px),da=angDiff(pa,G.aimAngle),tide=G.tide&&G.tide.phase==='active',los=true;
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
var bs=ref.spd||95,sp=d>70?bs*(G.lightOn?1:.8):0,st=d>70?'chase':'attack',a=Math.atan2(py-ey,px-ex),now=(G.v21Clock||0)*1000;
sv(Math.cos(a)*sp,Math.sin(a)*sp);
if(d<90&&(!ref._bossLastDmg||now-ref._bossLastDmg>1600)){ref._bossLastDmg=now;G.hp-=12;ft('撕咬','#f66')}
if(lit&&now>=(G.bossVulnUntil||0)*1000){st='absorbing';ref._bossHealT=(ref._bossHealT||0)+dt;if(ref._bossHealT>=1){ref._bossHealT=0;ref.hp=Math.min(ref.maxhp,ref.hp+18);G.heat=Math.min(100,(G.heat||0)+6)}}else if(!G.lightOn)st='blind';
ref.state=st;bar();try{var b=document.getElementById('bossBarFill');if(b)b.style.width=ref.hp/ref.maxhp*100+'%'}catch(e){}
if(ref.hp<=0){ref.dead=true;G.bossAlive=false;sv(0,0)}return}
ref.shadowBlocked=!!(G.lightOn&&!los);ref.litT=lit?(ref.litT||0)+dt:(ref.shadowBlocked?0:Math.max(0,(ref.litT||0)-2*dt));ref.frozenCd=Math.max(0,(ref.frozenCd||0)-dt);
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
window.__v21={enemyFix:true,enemyAI:fn};if(G)G.v21={enemyFix:true,enemyAI:fn};
}catch(e){console.warn('v21',e)}})();
/* ===== v21b1.js ===== */
(function(){if(window.__v21b1)return;window.__v21b1=true;try{G.v21Clock=0;setInterval(function(){if(G.state==='play'&&!G.paused)G.v21Clock+=0.05},50);
var fb=window.flashBurst;if(typeof fb==='function'&&!fb.__v21b1){var wfb=function(){var prev=G.bossVulnUntil,r=fb.apply(this,arguments);if(r!==true)G.bossVulnUntil=prev;else if(G.bossAlive&&G.boss&&Math.hypot((G.boss.sprite?G.boss.sprite.x:G.boss.x)-G.px,(G.boss.sprite?G.boss.sprite.y:G.boss.y)-G.py)<320){G.bossVulnUntil=G.v21Clock+4;G.boss.stun=Math.max(G.boss.stun||0,1.5);window.setHint('闪光击破吞光者护甲！')}return r};wfb.__v21b1=true;window.flashBurst=wfb}
if(window.GameScene&&GameScene.prototype){var oh=GameScene.prototype.hurtEnemyRef;if(typeof oh==='function'&&!oh.__v21b1){var woh=function(ref,d,kx,ky,stun){if(ref&&ref.type==='boss'){var vuln=G.v21Clock<(G.bossVulnUntil||0),want=vuln?2:(G.lightOn?0.4:1),old=G.lightOn?0.4:1;return oh.call(this,ref,d*want/old,kx,ky,stun)}return oh.apply(this,arguments)};woh.__v21b1=true;GameScene.prototype.hurtEnemyRef=woh}}
var sl=window.startLevel;if(typeof sl==='function'&&!sl.__v21b1){var wsl=function(){var r=sl.apply(this,arguments);G.bossVulnUntil=0;G.echoReadyAt=0;G.decoyReadyAt=0;G.decoyActive=false;G.decoy=null;G._labSpeedApplied=false;return r};wsl.__v21b1=true;window.startLevel=wsl}
window.__v21=window.__v21||{};G.v21=G.v21||{};var h={clock:function(){return G.v21Clock||0}},os=[window.__v21,G.v21];for(var i=0;i<os.length;i++)for(var k in h)if(!(k in os[i]))os[i][k]=h[k]}catch(e){console.warn('v21b1',e)}})();
/* ===== v21b2.js ===== */
(function(){try{if(window.__v21b2)return;window.__v21b2=true;var G=window.G;if(!G)G=window.G={};function clock(){return G.v21Clock||0}function hint(t){try{if(window.setHint)window.setHint(t)}catch(e){}}function beep(n){try{if(window.sfx)window.sfx(n)}catch(e){}}function hook(k,f){try{var a=window.__v21=window.__v21||{};if(!a[k])a[k]=f}catch(e){}try{var b=G.v21=G.v21||{};if(!b[k])b[k]=f}catch(e){}}function inWalls(x,y){var w=(G.scene&&G.scene.wallRects)||[];for(var i=0;i<w.length;i++){var r=w[i];if(!r)continue;var hw=(r.w||0)/2,hh=(r.h||0)/2;if(x>=r.x-hw&&x<=r.x+hw&&y>=r.y-hh&&y<=r.y+hh)return true}return false}function inBlocks(x,y){var rs=(G.data&&G.data.rooms)||[];for(var i=0;i<rs.length;i++){var bl=(rs[i]&&rs[i].blocks)||[];for(var j=0;j<bl.length;j++){var b=bl[j];if(!b)continue;if(x>=b.x&&x<=b.x+(b.w||0)&&y>=b.y&&y<=b.y+(b.h||0))return true}}return false}function hitWall(x,y){if(inWalls(x,y)||inBlocks(x,y))return true;var mw=(G.data&&G.data.mapW)||0,mh=(G.data&&G.data.mapH)||0;if(mw&&(x<20||x>mw-20))return true;if(mh&&(y<20||y>mh-20))return true;return false}function echoScan(){if(!G||G.state!=='play'||G.tutorial||G.paused)return false;if(G.emergencyActive){hint('紧急状态中，无法回声扫描');return false}var t=clock(),rd=G.echoReadyAt||0;if(t<rd){hint('回声冷却中 '+Math.ceil(rd-t)+'s');return false}if((G.battery||0)<=0.15){hint('电量不足（需>15%）');return false}G.battery-=0.15;G.echoReadyAt=t+3;G.echoCount=(G.echoCount||0)+1;G.echoUntil=Date.now()+2500;var px=G.px||0,py=G.py||0,ne=0,ns=0,R=520*520,es=G.enemies||[];for(var i=0;i<es.length;i++){var e=es[i];if(!e)continue;var dx=(e.x||0)-px,dy=(e.y||0)-py;if(dx*dx+dy*dy<=R){ne++;var al=(typeof e.alert==='number'&&e.alert>3)?e.alert:3;e.alert=al;e.echoLure={x:px,y:py,until:Date.now()+1800}}}var sv=G.saves||[];for(var j=0;j<sv.length;j++){var s=sv[j];if(!s)continue;var ax=(s.x||0)-px,ay=(s.y||0)-py;if(ax*ax+ay*ay<=R)ns++}function cnt(a){var c=0,l=a||[];for(var k=0;k<l.length;k++){var o=l[k];if(!o)continue;var bx=(o.x||0)-px,by=(o.y||0)-py;if(bx*bx+by*by<=R)c++}return c}var st=cnt(G.stations),ch=cnt(G.chargers);G.echoPings={enemies:ne,stations:st,chargers:ch,saves:ns,total:ne+st+ch+ns};beep('pulse');hint('回声扫描：敌人'+ne+' 桩'+st+' 储能'+ch+' 存档'+ns);return true}function throwDecoy(){if(!G||G.state!=='play'||G.tutorial||G.paused)return false;if(G.emergencyActive){hint('紧急状态中，无法投掷诱饵');return false}var t=clock(),rd=G.decoyReadyAt||0;if(t<rd){hint('诱饵冷却中 '+Math.ceil(rd-t)+'s');return false}if((G.battery||0)<0.1){hint('电量不足（需>10%）');return false}var a=G.aimAngle||0,x=G.px||0,y=G.py||0,lx=x,ly=y;for(var d=10;d<=220;d+=10){var nx=x+Math.cos(a)*d,ny=y+Math.sin(a)*d;if(hitWall(nx,ny))break;lx=nx;ly=ny}G.battery-=0.1;G.decoyReadyAt=t+8;G.decoy={x:lx,y:ly,until:Date.now()+6000,untilClock:t+6};G.decoyActive=true;G.decoyCount=(G.decoyCount||0)+1;beep('decoy');hint('诱饵已投出');return true}function labApply(){try{if(!G||!G.mods)return;if(G.labBuff&&G.labBuff.buff){var tl=G.talents||{},pm=G.powerMods||{};if(G.labBuff.buff==='atk'){G.mods.atk=(1+0.15*(tl.shadow||0))*((pm&&pm.atk)||1)*1.3;G.mods.atkMult=1.3;}if(G.labBuff.buff==='light'){G.mods.lightRange=(1+0.15*(tl.flash||0))*((pm&&pm.light)||1)*1.4;G.mods.lightRangeMult=1.4;}if(G.labBuff.buff==='speed'){G.mods.speedMult=1.2;}if(G.labBuff.buff==='speed'&&!G._labSpeedApplied){G._labSpeedApplied=true;G.mods.speed=(G.mods.speed||1)*1.2}}}catch(e){console.warn('v21b2',e)}}var ring=null;function ensureRing(){if(ring&&ring.parentNode)return ring;ring=document.getElementById('decoyRing');if(!ring){ring=document.createElement('div');ring.id='decoyRing';var s=ring.style;s.position='fixed';s.width='64px';s.height='64px';s.border='3px solid #ffe873';s.borderRadius='50%';s.pointerEvents='none';s.zIndex='59';s.transform='translate(-50%,-50%)';s.display='none';s.textAlign='center';s.lineHeight='56px';s.fontSize='14px';s.fontWeight='bold';s.color='#ffe873';s.boxSizing='border-box';document.body.appendChild(ring)}return ring}function updateUI(t){try{var be=document.getElementById('btnEcho');if(be){if(!be.dataset.o)be.dataset.o=be.textContent;var er=(G.echoReadyAt||0)-t;be.textContent=er>0?'回声 '+Math.ceil(er)+'s':be.dataset.o;be.style.display=G.state==='play'?'block':'none'}var bd=document.getElementById('btnDecoy');if(bd){if(!bd.dataset.o)bd.dataset.o=bd.textContent;var dr=(G.decoyReadyAt||0)-t;bd.textContent=dr>0?'诱饵 '+Math.ceil(dr)+'s':bd.dataset.o;bd.style.display=G.state==='play'?'block':'none'}}catch(e){}}setInterval(function(){try{var t=clock();if(G.decoyActive&&G.decoy&&t<G.decoy.untilClock){try{var r=ensureRing(),cam=(G.scene&&G.scene.cameras&&G.scene.cameras.main)||{},ox=0,oy=0,cv=document.querySelector('canvas');if(cv){var b=cv.getBoundingClientRect();ox=b.left;oy=b.top}r.style.left=(ox+(G.decoy.x-(cam.scrollX||0)))+'px';r.style.top=(oy+(G.decoy.y-(cam.scrollY||0)))+'px';r.textContent=Math.max(0,G.decoy.untilClock-t).toFixed(1);r.style.display='block'}catch(e){}}else{if(G.decoyActive&&(!G.decoy||t>=G.decoy.untilClock))G.decoyActive=false;try{if(ring)ring.style.display='none'}catch(e){}try{var dd=document.getElementById('decoyDot');if(dd)dd.style.display='none'}catch(e){}}labApply();updateUI(t)}catch(e){console.warn('v21b2',e)}},50);window.echoScan=echoScan;window.throwDecoy=throwDecoy;hook('echoScan',echoScan);hook('throwDecoy',throwDecoy);hook('labApply',labApply)}catch(e){console.warn('v21b2',e)}})();
/* ===== v21c.js ===== */
(function(){
if(window.__v21c)return;window.__v21c=true;
try{
var GS=window.GameScene;var G=window.G;
if(!G){try{var sc=window.game&&window.game.scene&&window.game.scene.getScene&&window.game.scene.getScene('GameScene');if(sc&&sc.constructor)GS=sc.constructor;}catch(e){}}
if(GS)window.GameScene=GS;
function reclaim(){
try{
var fn=window.__v21&&window.__v21.enemyAI;
if(fn&&GS&&GS.prototype){if(GS.prototype.enemyAI!==fn)GS.prototype.enemyAI=fn;
var st=G.v20&&G.v20.v20i&&G.v20.v20i.state;
if(st){st.wrap=fn;st.orig=fn;st.busy=false;}}
document.title='余电 V22.2 · 只剩5%电量';
if(G)G.version='v22.2';
}catch(e){console.warn('v21c',e);}}
var t=window.__v21=window.__v21||{};
if(!('reclaim' in t))t.reclaim=reclaim;
if(G){var v=G.v21=G.v21||{};if(!('reclaim' in v))v.reclaim=reclaim;}
reclaim();
setInterval(reclaim,30);
}catch(e){console.warn('v21c',e);}
})();
/* ===== v22a.js V22.2 ===== */
try{
if(typeof SKINS=='object'&&SKINS&&SKINS.length<20){SKINS.push(
{name:'霓虹幻彩',body:'#0d001a',accent:'#00ffee',light:'#ff2fd6',icon:'🌈',deco:'glow'},
{name:'樱花祭',body:'#fff0f5',accent:'#ff85a2',light:'#ffd6e0',icon:'🌸',deco:'sakura'},
{name:'深海机甲',body:'#0a2540',accent:'#00d4ff',light:'#8fe3ff',icon:'🤖',deco:'mecha'},
{name:'熔岩核心',body:'#2b0a00',accent:'#ff4500',light:'#ffb347',icon:'🌋',deco:'lava'},
{name:'极光',body:'#04102a',accent:'#00ff9d',light:'#b388ff',icon:'🌌',deco:'aurora'},
{name:'糖果猫耳',body:'#ffd6e7',accent:'#ff69b4',light:'#fff44f',icon:'🐱',deco:'cat'},
{name:'黄金圣诞',body:'#8b0000',accent:'#ffd700',light:'#ffffff',icon:'🎄',deco:'xmas'},
{name:'星云法师',body:'#1a0a3e',accent:'#b388ff',light:'#ffd54f',icon:'🔮',deco:'nebula'});}
var _mt22=makeTextures;
makeTextures=function(sc){try{if(typeof _mt22=='function')_mt22(sc);}catch(e){}
try{for(var i=12;i<20;i++){try{
var k='player'+i;
if(sc&&sc.textures&&sc.textures.exists&&sc.textures.exists(k))continue;
var s=SKINS[i];if(!s)continue;
var g=sc.make.graphics({x:0,y:0},false);
var B=parseInt(s.body.slice(1),16),A=parseInt(s.accent.slice(1),16),L=parseInt(s.light.slice(1),16);
g.lineStyle(3,A,0.35);g.strokeCircle(20,20,17.5);g.lineStyle(1,L,0.9);g.strokeCircle(20,20,14.5);
g.fillStyle(B,1);g.fillCircle(20,20,12);
g.fillStyle(0x000000,0.35);g.fillEllipse(20,18,15,9);
g.fillStyle(0xffffff,1);g.fillCircle(15.5,18,2.2);g.fillCircle(24.5,18,2.2);
g.fillStyle(0x14141f,1);g.fillCircle(15.5,18.4,1.1);g.fillCircle(24.5,18.4,1.1);
g.fillStyle(0xffffff,0.95);g.fillCircle(16.1,17.3,0.4);g.fillCircle(25.1,17.3,0.4);
g.lineStyle(2,A,1);g.lineBetween(20,8,20,3.5);g.fillStyle(L,1);g.fillCircle(20,3,2.6);
var d=s.deco||'';
if(d=='glow'){g.lineStyle(1.5,A,0.85);g.strokeCircle(20,20,8.5);g.lineStyle(1,L,0.5);g.strokeCircle(20,20,5);}
else if(d=='sakura'){var pc=[0xffb7c5,0xffe4ec,0xff9db8,0xffd9e2,0xffb7c5,0xffe4ec];for(var q=0;q<6;q++){var a=q*1.047;g.fillStyle(pc[q],1);g.fillCircle(20+Math.cos(a)*7.5,20+Math.sin(a)*7.5,1.9);}}
else if(d=='mecha'){g.fillStyle(A,0.95);g.fillRect(3.5,13,8,9);g.fillRect(28.5,13,8,9);g.fillStyle(0x082038,0.7);g.fillRect(5.5,15.5,4,2);g.fillRect(30.5,15.5,4,2);g.lineStyle(1.6,L,1);g.lineBetween(24,8.5,26.5,3.5);g.fillStyle(0xff3b3b,1);g.fillCircle(26.5,3.2,2);}
else if(d=='lava'){g.lineStyle(1.5,0xff6a00,0.95);g.lineBetween(12,14,18,20);g.lineBetween(18,20,14,26);g.lineBetween(23,13,21.5,20);g.lineBetween(21.5,20,27,25);g.lineStyle(1,0xffd27f,0.9);g.lineBetween(18,20,21.5,20);}
else if(d=='aurora'){var cs=[0x00ff9d,0x35c3ff,0xcf6bff];for(var q=0;q<3;q++)for(var t=0;t<10;t++){g.fillStyle(cs[q],0.9-q*0.18);g.fillCircle(6.5+t*3.1,12.5+Math.sin(t/9*3.14)*3.5-q*3,1.3);}}
else if(d=='cat'){g.fillStyle(A,1);g.fillTriangle(8.5,15,12,3.5,17,11.5);g.fillTriangle(23,11.5,28,3.5,31.5,15);g.fillStyle(L,1);g.fillTriangle(11,12.5,12.6,6.5,15.3,11);g.fillTriangle(24.7,11,27.4,6.5,29,12.5);}
else if(d=='xmas'){g.fillStyle(0xd42a2a,1);g.fillTriangle(11,12,29,12,26,3);g.fillRect(10,10.5,20,3.2);g.fillStyle(0xffffff,1);g.fillCircle(26,2.8,2.3);g.fillStyle(0xffd700,1);g.fillCircle(13,26,1.6);g.fillCircle(27,26,1.6);}
else if(d=='nebula'){g.fillStyle(0x7b2ff7,0.5);g.fillEllipse(16,22,12,8);g.fillEllipse(25,17,10,7);g.fillStyle(0xffffff,1);g.fillCircle(9,9,1);g.fillCircle(31,8,1.2);g.fillCircle(29,29,1);g.fillCircle(7,27,1.1);g.fillCircle(34,18,0.8);g.fillStyle(L,1);g.fillCircle(20,24,1.3);}
g.generateTexture(k,40,40);g.destroy();
}catch(e){}}}catch(e){}};
G.version='v22.2';
document.title='余电 V22.2 · 只剩5%电量';
window.__v22={version:'v22.2',skins:(typeof SKINS=='object'&&SKINS)?SKINS.length:0};
}catch(e){}
/* ===== v22b.js V22.2 ===== */
try{
drawSkinPreview=function(cv,i,locked){try{
var ctx=cv.getContext('2d'),W=cv.width,H=cv.height,s=SKINS[i]||{},c1=s.c1||'#7ec8ff',c2=s.c2||'#3a7bd5',ac=s.accent||'#8cf',cx=W/2,cy=H*0.56,r=W*0.28;
ctx.clearRect(0,0,W,H);
var g=ctx.createRadialGradient(cx,cy,r*0.2,cx,cy,W*0.55);g.addColorStop(0,ac);g.addColorStop(1,'rgba(0,0,0,0)');
ctx.save();ctx.globalAlpha=0.4;ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,W*0.55,0,7);ctx.fill();ctx.restore();
function rp(x,y,w,h,rd){ctx.beginPath();ctx.moveTo(x+rd,y);ctx.arcTo(x+w,y,x+w,y+h,rd);ctx.arcTo(x+w,y+h,x,y+h,rd);ctx.arcTo(x,y+h,x,y,rd);ctx.arcTo(x,y,x+w,y,rd);ctx.closePath();}
var bw=r*2.1,bh=r*1.7,bx=cx-bw/2,by=cy-bh/2,rr=r*0.4;
var bg=ctx.createLinearGradient(bx,by,bx,by+bh);bg.addColorStop(0,c1);bg.addColorStop(1,c2);
rp(bx,by,bw,bh,rr);ctx.fillStyle=bg;ctx.fill();
ctx.save();rp(bx,by,bw,bh,rr);ctx.clip();
var hg=ctx.createLinearGradient(bx,by,bx+bw,by+bh*0.6);hg.addColorStop(0,'rgba(255,255,255,.5)');hg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=hg;ctx.fillRect(bx,by,bw,bh*0.6);
var mw=bw*0.66,mh=bh*0.44,mx=cx-mw/2,my=cy-bh*0.26;
ctx.fillStyle='rgba(10,16,30,.85)';rp(mx,my,mw,mh,mh*0.5);ctx.fill();
ctx.shadowColor='#aef';ctx.shadowBlur=r*0.35;ctx.fillStyle='#e8f8ff';
var ey=my+mh*0.52,er=r*0.09;
ctx.beginPath();ctx.arc(cx-mw*0.22,ey,er,0,7);ctx.fill();ctx.beginPath();ctx.arc(cx+mw*0.22,ey,er,0,7);ctx.fill();ctx.restore();ctx.shadowBlur=0;
ctx.strokeStyle='rgba(170,225,255,.85)';ctx.lineWidth=Math.max(1,W*0.012);ctx.beginPath();ctx.moveTo(cx-mw*0.18,my+mh*0.88);ctx.lineTo(cx+mw*0.18,my+mh*0.88);ctx.stroke();
ctx.strokeStyle=ac;ctx.lineWidth=Math.max(1.5,W*0.02);ctx.beginPath();ctx.moveTo(cx,by);ctx.lineTo(cx,by-r*0.5);ctx.stroke();
ctx.shadowColor=ac;ctx.shadowBlur=r*0.4;ctx.fillStyle=ac;ctx.beginPath();ctx.arc(cx,by-r*0.65,r*0.11,0,7);ctx.fill();ctx.shadowBlur=0;
var d=s.deco||'';
if(d==='cat'){ctx.fillStyle=c1;ctx.beginPath();ctx.moveTo(bx+bw*0.12,by+3);ctx.lineTo(bx+bw*0.02,by-r*0.6);ctx.lineTo(bx+bw*0.4,by-r*0.06);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(bx+bw*0.88,by+3);ctx.lineTo(bx+bw*0.98,by-r*0.6);ctx.lineTo(bx+bw*0.6,by-r*0.06);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(255,150,190,.85)';ctx.beginPath();ctx.moveTo(bx+bw*0.12,by);ctx.lineTo(bx+bw*0.07,by-r*0.3);ctx.lineTo(bx+bw*0.26,by-r*0.1);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(bx+bw*0.88,by);ctx.lineTo(bx+bw*0.93,by-r*0.3);ctx.lineTo(bx+bw*0.74,by-r*0.1);ctx.closePath();ctx.fill();}
else if(d==='xmas'){ctx.fillStyle='#e34';ctx.beginPath();ctx.moveTo(bx+bw*0.1,by+2);ctx.quadraticCurveTo(cx-r*0.3,by-r*1.4,cx+r*0.55,by-r*1.05);ctx.lineTo(bx+bw*0.78,by+2);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';rp(bx+bw*0.02,by-r*0.3,bw*0.84,r*0.3,r*0.15);ctx.fill();ctx.beginPath();ctx.arc(cx+r*0.58,by-r*1.1,r*0.13,0,7);ctx.fill();}
else if(d==='sakura'){for(var k=0;k<5;k++){var a=-Math.PI/2+k*1.2566;ctx.fillStyle='rgba(255,165,200,.9)';ctx.beginPath();ctx.ellipse(cx+Math.cos(a)*r*0.16,by-r*0.35+Math.sin(a)*r*0.16,r*0.13,r*0.06,a,0,7);ctx.fill();}ctx.fillStyle='#ffd45e';ctx.beginPath();ctx.arc(cx,by-r*0.35,r*0.06,0,7);ctx.fill();for(k=0;k<3;k++){ctx.fillStyle='rgba(255,180,210,.55)';ctx.beginPath();ctx.ellipse(bx-6+k*(bw+12),by-r*0.15-k*r*0.25,r*0.08,r*0.04,k,0,7);ctx.fill();}}
else if(d==='nebula'){for(var k2=0;k2<14;k2++){var a2=k2*2.4+i,rd2=r*(0.5+((k2*37)%45)/50);ctx.fillStyle='rgba(255,255,255,'+(0.35+((k2*13)%55)/100)+')';ctx.beginPath();ctx.arc(cx+Math.cos(a2)*rd2,cy+Math.sin(a2)*rd2*0.85,r*0.025+(k2%3)*r*0.015,0,7);ctx.fill();}}
else if(d==='lava'){ctx.save();rp(bx,by,bw,bh,rr);ctx.clip();ctx.shadowColor='#f80';ctx.shadowBlur=r*0.3;ctx.strokeStyle='#fa3';ctx.lineWidth=Math.max(1.5,W*0.02);for(var k3=0;k3<4;k3++){var lx=bx+bw*(0.18+k3*0.22);ctx.beginPath();ctx.moveTo(lx,by+bh*0.22);ctx.lineTo(lx-bw*0.06,by+bh*0.55);ctx.lineTo(lx+bw*0.05,by+bh*0.9);ctx.stroke();}ctx.restore();ctx.shadowBlur=0;}
else if(d==='aurora'){var cs=['rgba(110,255,190,.7)','rgba(130,180,255,.65)','rgba(200,140,255,.6)'];for(var k4=0;k4<3;k4++){ctx.strokeStyle=cs[k4];ctx.lineWidth=Math.max(1.5,W*0.022);ctx.beginPath();ctx.arc(cx,by+bh*0.5,r*(1.05+k4*0.15),-Math.PI*0.85,-Math.PI*0.15);ctx.stroke();}}
else if(d==='mecha'){ctx.fillStyle='#8fa0b4';ctx.fillRect(bx-r*0.34,by+bh*0.12,r*0.36,bh*0.62);ctx.fillRect(bx+bw-r*0.02,by+bh*0.12,r*0.36,bh*0.62);ctx.fillStyle='#cfe0f2';ctx.fillRect(bx-r*0.26,by+bh*0.24,r*0.2,r*0.16);ctx.fillRect(bx+bw+r*0.06,by+bh*0.24,r*0.2,r*0.16);}
else if(d==='glow'){ctx.shadowColor=ac;ctx.shadowBlur=r*0.5;ctx.strokeStyle=ac;ctx.lineWidth=Math.max(2,W*0.025);ctx.beginPath();ctx.arc(cx,cy,r*1.22,0,7);ctx.stroke();ctx.shadowBlur=0;}
else{ctx.save();ctx.globalAlpha=0.35;ctx.strokeStyle=ac;ctx.lineWidth=Math.max(1.5,W*0.018);ctx.beginPath();ctx.arc(cx,cy,r*1.22,0,7);ctx.stroke();ctx.restore();}
if(locked){ctx.fillStyle='rgba(8,12,24,.62)';ctx.fillRect(0,0,W,H);ctx.font=(W*0.36)+'px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('🔒',cx,cy);}
}catch(e){}};
buildWardrobe=function(){try{
var grid=el('wardrobeGrid');if(!grid)return;grid.innerHTML='';
var ft=el('fragTxt');if(ft)ft.textContent='🔩 碎片 x'+G.frag+' · 已解锁 '+(G.unlocked||[]).length+'/20';
for(var i=0;i<20;i++)(function(i){
try{
var sk=SKINS[i]||{},ul=(G.unlocked||[]).indexOf(i)>=0,on=G.skin===i;
var b=document.createElement('button');b.className='skinBtn'+(on?' on':'')+(ul?'':' lock');
var cv=document.createElement('canvas');cv.width=104;cv.height=104;
var nm=document.createElement('div');nm.className='nm';nm.textContent=(sk.icon||'🤖')+' '+(sk.name||'皮肤'+(i+1));
var t=i<6?0:i<12?1:i<17?2:3;
var rar=document.createElement('div');rar.className='rar rar'+t;rar.textContent=['普通','稀有','史诗','传说'][t];
b.appendChild(cv);b.appendChild(nm);b.appendChild(rar);
if(on){var u=document.createElement('div');u.className='use';u.textContent='使用中';b.appendChild(u);}
else if(!ul){var lk=document.createElement('div');lk.className='lk';lk.textContent='🔒 3碎片解锁';b.appendChild(lk);}
drawSkinPreview(cv,i,!ul);
b.onclick=function(){try{
if((G.unlocked||[]).indexOf(i)>=0){G.skin=i;saveProgress();buildWardrobe();drawSkinPreview(el('skinPreview'),i,false);var ms=el('menuSkinName');if(ms)ms.textContent=(sk.icon||'🤖')+' '+(sk.name||'');try{if(G.scene&&G.scene.player)G.scene.player.setTexture('player'+i);}catch(e){}}
else setHint('碎片不足，解锁「'+(sk.name||'皮肤')+'」需要 3 碎片');
}catch(e){}};
grid.appendChild(b);
}catch(e){}})(i);
}catch(e){}}
}catch(e){}
/* ===== v22c.js V22.2 ===== */
try{(function(){
var elx=function(i){return typeof el==='function'?el(i):document.getElementById(i)};
var SK=window.SKINS20||[];
var sname=function(i){var s=SK[i]||{};return(s.icon||'')+(s.name||('皮肤'+(i+1)))};
if(!document.getElementById('v22style')){var st=document.createElement('style');st.id='v22style';st.textContent=`
.panel{background:linear-gradient(160deg,rgba(14,22,40,.78),rgba(8,12,24,.86));backdrop-filter:blur(16px) saturate(1.3);-webkit-backdrop-filter:blur(16px) saturate(1.3);border:1px solid rgba(120,200,255,.28);border-radius:24px;box-shadow:0 24px 70px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.12);color:#dfe9ff}
.panel h1{font-size:2.3em;font-weight:800;letter-spacing:3px;background:linear-gradient(90deg,#6ee7ff,#8b9dff,#ff7ad9);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 14px rgba(110,231,255,.5));animation:v22glow 3s ease-in-out infinite}
#menu .sell{border-radius:18px}
#menuSkinName{cursor:pointer}
.menuBtns button,.menuBtns .big{background:linear-gradient(180deg,#2b6ef2,#173a9c);color:#eaf3ff;border:1px solid rgba(140,190,255,.35);border-radius:14px;padding:10px 16px;font-weight:600;cursor:pointer;transition:transform .15s,box-shadow .15s;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.menuBtns button:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(60,130,255,.35)}
.menuBtns button:active{transform:translateY(1px);box-shadow:0 3px 8px rgba(0,0,0,.4)}
#startBtn.big{background:linear-gradient(180deg,#37e0c8,#1583c9);font-size:1.15em;padding:14px 30px;animation:v22breath 2.2s ease-in-out infinite}
#hud{background:linear-gradient(160deg,rgba(10,16,30,.7),rgba(6,10,20,.8));backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(120,200,255,.2);border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.4)}
#battTxt{font-size:1.6em;font-weight:800;background:linear-gradient(90deg,#ffd76e,#ff8b6e);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 10px rgba(255,190,90,.5))}
.bar{background:rgba(255,255,255,.08);border-radius:99px;overflow:hidden;box-shadow:inset 0 1px 3px rgba(0,0,0,.5)}
.bar>i{border-radius:99px;transition:width .2s}
#battBar{background:linear-gradient(90deg,#ffd76e,#ff7a5e);box-shadow:0 0 12px rgba(255,190,90,.6)}
#hpBar{background:linear-gradient(90deg,#ff6e8a,#ff3d5e);box-shadow:0 0 12px rgba(255,80,110,.6)}
#enBar{background:linear-gradient(90deg,#6ee7ff,#3d7bff);box-shadow:0 0 12px rgba(90,170,255,.6)}
#wardrobe{background:linear-gradient(160deg,rgba(12,18,34,.85),rgba(6,10,20,.9));backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(120,200,255,.25);border-radius:22px;box-shadow:0 24px 70px rgba(0,0,0,.55);color:#dfe9ff}
#wardrobeGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:8px;overflow-y:auto;max-height:56vh}
.skinBtn{background:rgba(255,255,255,.06);border:1.5px solid rgba(140,180,255,.2);border-radius:16px;transition:transform .15s,box-shadow .15s;cursor:pointer}
.skinBtn:hover{transform:translateY(-4px);box-shadow:0 10px 22px rgba(0,0,0,.45)}
.skinBtn.on{border-color:#6ee7ff;box-shadow:0 0 18px rgba(110,231,255,.55)}
.skinBtn.lock{opacity:.45;filter:grayscale(.7)}
.skinBtn.rar0{border-color:#9aa4b5}
.skinBtn.rar1{border-color:#4aa8ff}
.skinBtn.rar2{border-color:#b06cff}
.skinBtn.rar3{border-color:#ffb340;box-shadow:0 0 14px rgba(255,179,64,.35)}
.skinBtn.rar3.on{box-shadow:0 0 18px rgba(255,179,64,.6)}
#result .panel,#talent{background:linear-gradient(160deg,rgba(14,22,40,.8),rgba(8,12,24,.88));backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(120,200,255,.28);border-radius:24px;box-shadow:0 24px 70px rgba(0,0,0,.55);color:#dfe9ff}
#resultTitle{background:linear-gradient(90deg,#6ee7ff,#8b9dff);-webkit-background-clip:text;background-clip:text;color:transparent;font-weight:800}
.tbtn{background:rgba(255,255,255,.1);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(140,200,255,.3);border-radius:50%;box-shadow:0 6px 16px rgba(0,0,0,.35);transition:transform .12s}
.tbtn:active{transform:scale(.92)}
#banner,#hint{background:rgba(10,16,30,.7);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(120,200,255,.22);border-radius:14px}
#v22wrap{position:relative;width:fit-content;margin:0 auto}
#v22wrap canvas{animation:v22bob 3.2s ease-in-out infinite}
#v22beam{position:absolute;left:52%;top:48%;width:110px;height:56px;transform-origin:0 50%;background:linear-gradient(90deg,rgba(170,235,255,.55),rgba(170,235,255,0));clip-path:polygon(0 44%,100% 0,100% 100%,0 56%);animation:v22sway 3s ease-in-out infinite alternate;pointer-events:none}
#v22particles{position:absolute;inset:0;pointer-events:none;overflow:visible}
#v22badge{margin:6px auto;padding:4px 14px;width:fit-content;font-size:.85em;color:#ffd76e;border:1px solid rgba(255,200,90,.4);border-radius:99px;background:rgba(255,190,90,.08);box-shadow:0 0 12px rgba(255,190,90,.2)}
@keyframes v22breath{0%,100%{box-shadow:0 6px 18px rgba(30,200,220,.35)}50%{box-shadow:0 8px 30px rgba(60,220,230,.7)}}
@keyframes v22glow{0%,100%{filter:drop-shadow(0 0 10px rgba(110,231,255,.4))}50%{filter:drop-shadow(0 0 20px rgba(140,150,255,.7))}}
@keyframes v22bob{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-6px) scale(1.04)}}
@keyframes v22sway{0%{transform:rotate(-26deg)}100%{transform:rotate(22deg)}}
@keyframes v22float{0%{transform:translateY(0);opacity:.15}50%{opacity:.95}100%{transform:translateY(-26px);opacity:0}}
@media(max-width:600px){.panel{max-width:94vw}#wardrobe{max-width:94vw}#wardrobeGrid{grid-template-columns:repeat(auto-fill,minmax(76px,1fr));overflow-y:auto;max-height:52vh}}`;document.head.appendChild(st)}
try{var cv=document.getElementById('skinPreview');
if(cv&&!document.getElementById('v22particles')){
var w=document.createElement('div');w.id='v22wrap';
cv.parentNode.insertBefore(w,cv);w.appendChild(cv);
var beam=document.createElement('div');beam.id='v22beam';w.appendChild(beam);
var pt=document.createElement('div');pt.id='v22particles';w.appendChild(pt);
for(var i=0;i<24;i++){var sp=document.createElement('span');var sz=(2+Math.random()*3).toFixed(1);
sp.style.cssText='position:absolute;left:'+(Math.random()*100).toFixed(1)+'%;top:'+(Math.random()*100).toFixed(1)+'%;width:'+sz+'px;height:'+sz+'px;border-radius:50%;background:rgba(150,225,255,.85);animation:v22float '+(2+Math.random()*3).toFixed(1)+'s ease-in '+(Math.random()*2.5).toFixed(1)+'s infinite';
pt.appendChild(sp)}}}catch(e){}
try{var R=window.__v22rotate={idx:0,timer:null};
var menuOK=function(){var m=document.getElementById('menu');if(!m)return false;if(m.offsetParent!==null)return true;var d=getComputedStyle(m).display;return d!=='none'&&d!==''};
var curIdx=function(){var G=window.G||{};return typeof G.skin==='number'?G.skin:0};
var paint=function(i){if(typeof drawSkinPreview==='function')drawSkinPreview(elx('skinPreview'),i,false)};
R.timer=setInterval(function(){try{var G=window.G||{};
if(G.state!=='menu'||!menuOK()||!SK.length)return;
R.idx=(R.idx+1)%SK.length;paint(R.idx);
var nm=document.getElementById('menuSkinName');if(nm)nm.textContent=sname(R.idx)+' · 预览中';
}catch(e){}},2600);
var stop=function(){try{if(R.timer){clearInterval(R.timer);R.timer=null}
var c=curIdx();paint(c);var nm=document.getElementById('menuSkinName');if(nm)nm.textContent=sname(c);
}catch(e){}};
['skinPreview','menuSkinName'].forEach(function(id){var e2=document.getElementById(id);if(e2)e2.addEventListener('click',stop)});
}catch(e){}
try{var orig=window.showMenu;
window.showMenu=function(){
try{if(orig)orig.apply(this,arguments)}catch(e){}
try{var G=window.G||{};
var h=document.querySelector('.panel h1');
if(h&&!document.getElementById('v22badge')){var b=document.createElement('div');b.id='v22badge';b.textContent='只剩 5% 电量 · V22.2';h.parentNode.insertBefore(b,h.nextSibling)}
var sb=document.getElementById('startBtn');if(sb)sb.textContent=(G.bestLevel>1)?'继续上次对局':'开始下潜';
var nb=document.getElementById('newBtn');if(nb)nb.textContent='从头开始';
var wb=document.getElementById('menuWardrobeBtn');if(wb)wb.textContent='👕 换装间 · 20套皮肤';
var c=curIdx();paint(c);var nm=document.getElementById('menuSkinName');if(nm)nm.textContent=sname(c);
}catch(e){}};
}catch(e){}
})();}catch(e){}
/* ===== v22d.js V22.2 ===== */
;(function(){try{
var s=document.createElement('style');s.id='v22dstyle';
s.textContent=[
'.menu h1.v22logo{background:linear-gradient(180deg,#E8F4F8 30%,#62F5D2);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:0 0 14px rgba(98,245,210,.55);position:relative;animation:v22glitch 7s infinite}',
'@keyframes v22glitch{0%,92%,100%{clip-path:none;transform:translate(0)}93%{clip-path:inset(20% 0 40% 0);transform:translate(-3px,1px)}94%{clip-path:inset(60% 0 10% 0);transform:translate(3px,-1px)}95%{clip-path:none;transform:translate(0)}96%{transform:translate(2px,0)}97%{transform:translate(-2px,0)}}',
'.menu h1.v22logo::after{content:"LAST CHARGE";display:block;font-size:.5em;letter-spacing:.5em;color:#62F5D2;-webkit-text-fill-color:#62F5D2;text-shadow:0 0 8px #62F5D2;margin-top:4px;animation:v22glow 3s ease-in-out infinite alternate}',
'@keyframes v22glow{from{opacity:.55}to{opacity:1}}',
'.menu .panel{position:relative;z-index:1}',
'#v22bg{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}',
'#v22bg .wall{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 120%,#0C1B27 0%,#050B12 70%),repeating-linear-gradient(90deg,transparent 0 78px,rgba(98,245,210,.05) 78px 80px),repeating-linear-gradient(0deg,transparent 0 120px,rgba(232,244,248,.03) 120px 122px)}',
'#v22bg .door{position:absolute;left:50%;bottom:18%;width:90px;height:150px;transform:translateX(-50%);border:2px solid rgba(98,245,210,.35);box-shadow:0 0 30px rgba(98,245,210,.4),inset 0 0 25px rgba(98,245,210,.15);animation:v22doorp 4s ease-in-out infinite alternate}',
'@keyframes v22doorp{from{opacity:.5}to{opacity:1}}',
'#v22bg .fog{position:absolute;border-radius:50%;background:radial-gradient(ellipse,rgba(232,244,248,.07),transparent 70%);filter:blur(18px);animation:v22drift 14s ease-in-out infinite alternate}',
'@keyframes v22drift{from{transform:translateX(-40px)}to{transform:translateX(40px)}}',
'#v22bg .puddle{position:absolute;left:0;right:0;bottom:0;height:22%;background:linear-gradient(0deg,rgba(98,245,210,.12),transparent)}',
'#v22bg .spot{position:absolute;bottom:2%;width:26px;height:10px;border-radius:50%;background:radial-gradient(ellipse,rgba(98,245,210,.5),transparent 70%);transform:scaleY(-1);animation:v22shim 2.6s ease-in-out infinite}',
'@keyframes v22shim{0%,100%{opacity:.15}50%{opacity:.7}}',
'#v22bg .spark{position:absolute;width:3px;height:3px;border-radius:50%;background:#FFB454;box-shadow:0 0 6px #FFB454;animation:v22fall linear infinite}',
'@keyframes v22fall{0%{transform:translateY(-10px);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translateY(110vh);opacity:0}}',
'#v22bg .dust{position:absolute;width:2px;height:2px;border-radius:50%;background:rgba(232,244,248,.5);animation:v22rise linear infinite}',
'@keyframes v22rise{0%{transform:translateY(0);opacity:0}15%{opacity:.7}85%{opacity:.5}100%{transform:translateY(-160px);opacity:0}}',
'.menu .menuBtns{display:flex;flex-direction:column;align-items:stretch;gap:12px}',
'.menu .menuBtns button{position:relative;text-align:left;font-size:1.05em;padding:12px 22px;overflow:hidden;transition:box-shadow .3s,border-color .3s,transform .2s;border:1px solid rgba(98,245,210,.25);color:#E8F4F8}',
'.menu .menuBtns button::before{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 20%,rgba(98,245,210,.18) 50%,transparent 80%);transform:translateX(-110%);transition:transform .5s;pointer-events:none}',
'.menu .menuBtns button:hover{box-shadow:0 0 14px rgba(98,245,210,.5),inset 0 0 10px rgba(98,245,210,.15);border-color:#62F5D2;transform:translateX(4px)}',
'.menu .menuBtns button:hover::before{transform:translateX(110%)}',
'#skinPreview{animation:v22breathe 3.6s ease-in-out infinite;filter:drop-shadow(0 6px 14px rgba(98,245,210,.35));cursor:pointer}',
'@keyframes v22breathe{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-6px) scale(1.02)}}',
'#skinPreview.v22jump{animation:v22jumpk .6s ease}',
'@keyframes v22jumpk{0%,100%{transform:translateY(0)}40%{transform:translateY(-26px) scale(1.05)}}',
'#v22antenna{position:absolute;top:-10px;left:50%;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#62F5D2;box-shadow:0 0 10px #62F5D2,0 0 20px #62F5D2;animation:v22apulse 1.6s ease-in-out infinite;pointer-events:none;z-index:2}',
'@keyframes v22apulse{0%,100%{opacity:.4;transform:scale(.8)}50%{opacity:1;transform:scale(1.3)}}',
'#v22base{position:absolute;left:50%;bottom:-4px;width:70%;height:14px;transform:translateX(-50%);background:radial-gradient(ellipse,rgba(232,244,248,.25),rgba(98,245,210,.1) 60%,transparent);border-radius:50%;pointer-events:none}',
'#v22beam{background:linear-gradient(90deg,rgba(98,245,210,.35),rgba(98,245,210,.05))!important;animation:v22sweep 7s ease-in-out infinite alternate!important}',
'@keyframes v22sweep{from{transform:rotate(-14deg);opacity:.5}to{transform:rotate(14deg);opacity:.9}}',
'#v22float{position:absolute;left:50%;top:28%;transform:translateX(-50%);color:#FFB454;font-weight:bold;text-shadow:0 0 8px rgba(255,180,84,.7);pointer-events:none;white-space:nowrap;z-index:6;animation:v22floatup 1.2s ease-out forwards}',
'@keyframes v22floatup{from{opacity:1;transform:translate(-50%,0)}to{opacity:0;transform:translate(-50%,-60px)}}',
'.v22pt{position:absolute;width:5px;height:5px;border-radius:50%;background:#62F5D2;box-shadow:0 0 8px #62F5D2;pointer-events:none;z-index:6;animation:v22pt .9s ease-out forwards}',
'@keyframes v22pt{from{opacity:1;transform:translate(0,0) scale(1)}to{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.3)}}',
'#v22intro{position:fixed;inset:0;z-index:99999;background:#050B12;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#E8F4F8;transition:opacity .6s;cursor:pointer}',
'#v22intro .il{font-size:2em;letter-spacing:.3em;min-height:1.4em;text-shadow:0 0 12px rgba(98,245,210,.6)}',
'#v22intro .ip{color:#62F5D2;font-size:3em;margin:16px 0;text-shadow:0 0 16px #62F5D2}',
'#v22intro .isk{position:absolute;bottom:24px;font-size:.8em;opacity:.6}',
'#v22quality{font-size:.75em;padding:4px 8px;margin-left:6px}',
'.lowq *{animation:none!important}'
].join('');
document.head.appendChild(s);
var initd=false,low=document.body.classList.contains('lowq');
function qInit(){try{
var b=document.getElementById('v22quality');if(!b){b=document.createElement('button');b.id='v22quality';var mb=document.getElementById('muteBtn');if(mb&&mb.parentElement)mb.parentElement.insertBefore(b,mb.nextSibling);}
var saved=null;try{saved=localStorage.getItem('v22q');}catch(e){}
var auto=false;try{auto=(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||(window.devicePixelRatio>3&&/Mobi|Android|iPhone/i.test(navigator.userAgent));}catch(e){}
low=saved?saved==='low':auto;
b.textContent='画质:'+(low?'低':'高');
document.body.classList.toggle('lowq',low);
b.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();low=!low;document.body.classList.toggle('lowq',low);b.textContent='画质:'+(low?'低':'高');try{localStorage.setItem('v22q',low?'low':'high');}catch(e2){}});
}catch(e){}}
function egg(wr){try{
var cv=document.getElementById('skinPreview');
if(cv){cv.classList.remove('v22jump');void cv.offsetWidth;cv.classList.add('v22jump');setTimeout(function(){cv.classList.remove('v22jump');},650);}
var f=document.createElement('div');f.id='v22float';f.textContent='别戳啦,电量只剩5%!';wr.appendChild(f);
(function(ff){setTimeout(function(){try{ff.remove();}catch(e){}},1300);})(f);
for(var i=0;i<12;i++){var p=document.createElement('span');p.className='v22pt';p.style.left='50%';p.style.top='40%';p.style.setProperty('--dx',(Math.random()*120-60)+'px');p.style.setProperty('--dy',(Math.random()*-100-20)+'px');wr.appendChild(p);(function(pp){setTimeout(function(){try{pp.remove();}catch(e){}},950);})(p);}
if(typeof setHint==='function'){try{setHint('别戳啦,电量只剩5%!');}catch(e){}}
}catch(e){}}
function initD(){if(initd)return;initd=true;try{
var menu=document.getElementById('menu');if(!menu)return;
var panel=menu.querySelector('.panel');
var bg=document.createElement('div');bg.id='v22bg';
bg.innerHTML='<div class=wall></div><div class=door></div><div class=puddle></div>';
var i;
for(i=0;i<3;i++){var fg=document.createElement('div');fg.className='fog';fg.style.cssText='left:'+(Math.random()*70+10)+'%;top:'+(Math.random()*50+20)+'%;width:'+(Math.random()*160+120)+'px;height:'+(Math.random()*60+40)+'px;animation-duration:'+(10+Math.random()*8)+'s;animation-delay:-'+(Math.random()*8)+'s';bg.appendChild(fg);}
for(i=0;i<3;i++){var sp=document.createElement('div');sp.className='spot';sp.style.cssText='left:'+(Math.random()*80+10)+'%;animation-delay:-'+(Math.random()*2.5)+'s';bg.appendChild(sp);}
for(i=0;i<18;i++){var sk=document.createElement('span');sk.className='spark';sk.style.cssText='left:'+(Math.random()*100)+'%;top:0;animation-duration:'+(4+Math.random()*5)+'s;animation-delay:-'+(Math.random()*6)+'s';bg.appendChild(sk);}
for(i=0;i<20;i++){var du=document.createElement('span');du.className='dust';du.style.cssText='left:'+(Math.random()*100)+'%;top:'+(40+Math.random()*60)+'%;animation-duration:'+(6+Math.random()*6)+'s;animation-delay:-'+(Math.random()*8)+'s';bg.appendChild(du);}
menu.insertBefore(bg,panel);
var px=0,py=0,tx=0,ty=0,rq=null;
function loop(){px+=(tx-px)*.08;py+=(ty-py)*.08;bg.style.transform='translate('+px.toFixed(1)+'px,'+py.toFixed(1)+'px)';if(Math.abs(tx-px)>.2||Math.abs(ty-py)>.2){rq=requestAnimationFrame(loop);}else{rq=null;}}
function sched(){if(!rq&&!document.body.classList.contains('lowq'))rq=requestAnimationFrame(loop);}
document.addEventListener('mousemove',function(e){tx=(e.clientX/window.innerWidth-.5)*14;ty=(e.clientY/window.innerHeight-.5)*10;sched();});
document.addEventListener('touchmove',function(e){if(e.touches&&e.touches[0]){tx=(e.touches[0].clientX/window.innerWidth-.5)*14;ty=(e.touches[0].clientY/window.innerHeight-.5)*10;sched();}},{passive:true});
var cv=document.getElementById('skinPreview');
if(cv){var wr=cv.parentElement;
if(wr&&getComputedStyle(wr).position==='static')wr.style.position='relative';
if(wr&&!document.getElementById('v22antenna')){var ant=document.createElement('div');ant.id='v22antenna';wr.appendChild(ant);var bs=document.createElement('div');bs.id='v22base';wr.appendChild(bs);}
(function blink(){setTimeout(function(){try{if(!document.body.classList.contains('lowq')&&cv.isConnected){cv.style.animation='none';cv.style.transform='scaleY(.9)';setTimeout(function(){cv.style.transform='';cv.style.animation='';},130);}}catch(e){}blink();},3000+Math.random()*2000);})();
var clicks=0,ct=null;
cv.addEventListener('click',function(){clicks++;clearTimeout(ct);ct=setTimeout(function(){clicks=0;},800);if(clicks>=5){clicks=0;if(wr)egg(wr);}});}
}catch(e){}}
function intro(){try{
if(sessionStorage.getItem('v22introDone'))return;sessionStorage.setItem('v22introDone','1');
var d=document.createElement('div');d.id='v22intro';
d.innerHTML='<div class=il></div><div class=ip>5%</div><div class=isk>点击跳过</div>';
document.body.appendChild(d);
var txt='余电',il=d.querySelector('.il'),i=0;
var iv=setInterval(function(){try{if(i<=txt.length){il.textContent=txt.slice(0,i)+(i<txt.length?'▌':'');il.style.transform=Math.random()<.3?'translate('+(Math.random()*6-3)+'px,0)':'';i++;}else{clearInterval(iv);il.textContent=txt;}}catch(e){clearInterval(iv);}},220);
var done=false;
function fin(){if(done)return;done=true;clearInterval(iv);d.style.opacity='0';setTimeout(function(){try{d.remove();}catch(e){}},650);}
d.addEventListener('click',fin);setTimeout(fin,3000);
}catch(e){}}
var _sm=window.showMenu;
window.showMenu=function(){var r;try{r=_sm?_sm.apply(this,arguments):undefined;}catch(e){}
try{qInit();initD();intro();
var menu=document.getElementById('menu');
if(menu){var h1=menu.querySelector('h1');if(h1)h1.classList.add('v22logo');
var map={startBtn:'继续游戏',newBtn:'新的旅程',menuWardrobeBtn:'角色外观',menuTutBtn:'生存训练'};
for(var k in map){var n=document.getElementById(k);if(n)n.textContent=map[k];}}
}catch(e){}
return r;};
try{qInit();}catch(e){}
}catch(e){}})();
/* ===== v22e.js V22.2 ===== */
(function(){try{
var C=[["#ffffff","#a9cdf0","#1fb6ff","#00d5ff","antenna"],["#ff6a5e","#c81e2b","#16a34a","#ffe08a","xmas"],["#f0c078","#9a6a2f","#5b3a17","#ffd98a","explorer"],["#4b3486","#160b33","#a78bfa","#d8b4fe","moon"],["#ffe27a","#e08a00","#fff3b0","#ffea00","mecha"],["#ffe3f1","#ff9ec7","#ff4f9a","#ff2f92","cat"],["#ffffff","#c3d2e0","#ff7a1a","#38bdf8","astro"],["#39404f","#0b0e14","#ef233c","#ff4757","ninja"],["#b57a3a","#5b3413","#f4c542","#ffd166","pirate"],["#8b5cf6","#2e1065","#facc15","#fde68a","wizard"],["#ffffff","#d7dde6","#111827","#111827","panda"],["#ff6b6b","#5a8bff","#ffd93d","#ffffff","rainbow"],["#2a0650","#070114","#00ffee","#ff2fd6","neon"],["#fff5f8","#ffb7d1","#ff5c8a","#ff2f6d","sakura"],["#1280b8","#062a44","#22d3ee","#a5f3fc","deepsea"],["#a83a08","#2b0a00","#ff6a00","#ffb020","lava"],["#123a66","#1b0b3d","#34ffb0","#c4b5fd","aurora"],["#ffe0f4","#ff8fd0","#fff44f","#ff1493","candy"],["#d92626","#7f1d1d","#ffd700","#fff7ae","goldxmas"],["#4c1d95","#12042e","#c084fc","#fde68a","nebula"]];
for(var i=0;i<20;i++){var s=SKINS[i],c=C[i];if(!s)continue;s.c1=c[0];s.c2=c[1];s.body=c[0];s.accent=c[2];s.eye=c[3];s.light=c[3];s.deco=c[4];}
function RR(G,x,y,w,h,r){G.beginPath();G.moveTo(x+r,y);G.arcTo(x+w,y,x+w,y+h,r);G.arcTo(x+w,y+h,x,y+h,r);G.arcTo(x,y+h,x,y,r);G.arcTo(x,y,x+w,y,r);G.closePath();}
function CI(G,x,y,r){G.beginPath();G.arc(x,y,r,0,7);}
function EL(G,x,y,rx,ry,rot){G.beginPath();G.ellipse(x,y,rx,ry,rot||0,0,7);}
function ST(G,x,y,r){G.beginPath();G.moveTo(x,y-r);G.quadraticCurveTo(x,y,x+r,y);G.quadraticCurveTo(x,y,x,y+r);G.quadraticCurveTo(x,y,x-r,y);G.quadraticCurveTo(x,y,x,y-r);G.closePath();G.fill();}
function dec(G,W,cx,by,bx,bw,bh,vx,vy,vw,eyy,e1x,e2x,de,ac,u){
var k,a;
if(de==="antenna"){G.strokeStyle=ac;G.lineWidth=3*u;G.beginPath();G.moveTo(cx,by);G.lineTo(cx,by-.2*W);G.stroke();G.shadowColor=ac;G.shadowBlur=12*u;G.fillStyle=ac;CI(G,cx,by-.22*W,.05*W);G.fill();G.shadowBlur=0;}
else if(de==="xmas"){G.fillStyle="#e11d2e";G.beginPath();G.moveTo(cx-.2*W,by+.02*W);G.lineTo(cx+.2*W,by+.02*W);G.lineTo(cx+.16*W,by-.24*W);G.closePath();G.fill();G.fillStyle="#fff";RR(G,cx-.23*W,by-.02*W,.46*W,.08*W,.04*W);G.fill();CI(G,cx+.16*W,by-.26*W,.05*W);G.fill();G.fillStyle="#16a34a";RR(G,bx-.02*W,by+bh*.26,bw+.04*W,.09*W,.04*W);G.fill();}
else if(de==="explorer"){G.fillStyle="#9a6a2f";EL(G,cx,by+.01*W,.24*W,.06*W);G.fill();RR(G,cx-.13*W,by-.18*W,.26*W,.18*W,.05*W);G.fill();G.fillStyle="#5b3a17";G.fillRect(cx-.13*W,by-.06*W,.26*W,.04*W);}
else if(de==="moon"){G.save();G.fillStyle="#ffd700";CI(G,cx+.1*W,by-.1*W,.1*W);G.fill();G.globalCompositeOperation="destination-out";CI(G,cx+.14*W,by-.13*W,.085*W);G.fill();G.restore();G.strokeStyle="#ffd98a";G.lineWidth=2*u;G.beginPath();G.moveTo(cx-.15*W-.04*W,by-.18*W);G.lineTo(cx-.15*W+.04*W,by-.18*W);G.moveTo(cx-.15*W,by-.18*W-.04*W);G.lineTo(cx-.15*W,by-.18*W+.04*W);G.moveTo(cx+.24*W-.03*W,by-.02*W);G.lineTo(cx+.24*W+.03*W,by-.02*W);G.moveTo(cx+.24*W,by-.02*W-.03*W);G.lineTo(cx+.24*W,by-.02*W+.03*W);G.stroke();}
else if(de==="mecha"){G.fillStyle="#ffd24a";G.strokeStyle="#b8860b";G.lineWidth=2*u;RR(G,bx-.11*W,by+bh*.12,.13*W,.24*W,.04*W);G.fill();G.stroke();RR(G,bx+bw-.02*W,by+bh*.12,.13*W,.24*W,.04*W);G.fill();G.stroke();G.fillStyle="#ffd24a";G.beginPath();G.moveTo(cx-.15*W,by);G.lineTo(cx-.15*W,by-.1*W);G.lineTo(cx-.07*W,by-.04*W);G.lineTo(cx,by-.16*W);G.lineTo(cx+.07*W,by-.04*W);G.lineTo(cx+.15*W,by-.1*W);G.lineTo(cx+.15*W,by);G.closePath();G.fill();}
else if(de==="cat"||de==="candy"){var ec=de==="cat"?"#ff9ec7":"#ff8fd0",ic=de==="cat"?"#ff4f9a":"#ff1493";G.fillStyle=ec;G.beginPath();G.moveTo(cx-.22*W,by+.03*W);G.lineTo(cx-.05*W,by+.03*W);G.lineTo(cx-.17*W,by-.17*W);G.closePath();G.fill();G.beginPath();G.moveTo(cx+.22*W,by+.03*W);G.lineTo(cx+.05*W,by+.03*W);G.lineTo(cx+.17*W,by-.17*W);G.closePath();G.fill();G.fillStyle=ic;G.beginPath();G.moveTo(cx-.18*W,by+.02*W);G.lineTo(cx-.09*W,by+.02*W);G.lineTo(cx-.16*W,by-.12*W);G.closePath();G.fill();G.beginPath();G.moveTo(cx+.18*W,by+.02*W);G.lineTo(cx+.09*W,by+.02*W);G.lineTo(cx+.16*W,by-.12*W);G.closePath();G.fill();if(de==="candy"){G.strokeStyle="#fff";G.lineWidth=3*u;G.beginPath();G.moveTo(cx,by);G.lineTo(cx+.06*W,by-.13*W);G.stroke();G.fillStyle="#ff1493";CI(G,cx+.06*W,by-.18*W,.075*W);G.fill();G.fillStyle="#fff";CI(G,cx+.06*W,by-.18*W,.05*W);G.fill();G.fillStyle="#ff1493";CI(G,cx+.06*W,by-.18*W,.025*W);G.fill();}}
else if(de==="astro"){G.fillStyle="rgba(200,230,255,.15)";CI(G,cx,by+.12*W,.27*W);G.fill();G.strokeStyle="rgba(220,240,255,.9)";G.lineWidth=4*u;CI(G,cx,by+.12*W,.27*W);G.stroke();G.strokeStyle="#ff7a1a";G.lineWidth=3*u;G.beginPath();G.arc(cx,by+.12*W,.27*W,-.6,.6);G.stroke();}
else if(de==="ninja"){G.fillStyle="#ef233c";RR(G,vx-.06*W,vy+.01*W,vw+.12*W,.08*W,.03*W);G.fill();G.beginPath();G.moveTo(vx+vw+.04*W,vy+.05*W);G.lineTo(vx+vw+.2*W,vy-.06*W);G.lineTo(vx+vw+.22*W,vy+.02*W);G.closePath();G.fill();G.beginPath();G.moveTo(vx+vw+.04*W,vy+.06*W);G.lineTo(vx+vw+.18*W,vy+.18*W);G.lineTo(vx+vw+.2*W,vy+.1*W);G.closePath();G.fill();}
else if(de==="pirate"){G.fillStyle="#111";G.beginPath();G.moveTo(cx-.26*W,by);G.quadraticCurveTo(cx,by-.26*W,cx+.26*W,by);G.closePath();G.fill();G.beginPath();G.moveTo(cx-.3*W,by+.02*W);G.quadraticCurveTo(cx,by-.08*W,cx+.3*W,by+.02*W);G.quadraticCurveTo(cx,by+.1*W,cx-.3*W,by+.02*W);G.fill();G.strokeStyle="#f4c542";G.lineWidth=3*u;G.beginPath();G.moveTo(cx-.28*W,by+.02*W);G.quadraticCurveTo(cx,by-.06*W,cx+.28*W,by+.02*W);G.stroke();G.fillStyle="#000";CI(G,e2x,eyy,.06*W);G.fill();G.strokeStyle="#000";G.lineWidth=2.5*u;G.beginPath();G.moveTo(e2x-.1*W,eyy-.09*W);G.lineTo(e2x+.08*W,eyy+.06*W);G.stroke();}
else if(de==="wizard"){G.fillStyle="#7c3aed";G.beginPath();G.moveTo(cx-.18*W,by+.02*W);G.quadraticCurveTo(cx-.02*W,by-.18*W,cx+.06*W,by-.3*W);G.quadraticCurveTo(cx+.05*W,by-.12*W,cx+.18*W,by+.02*W);G.closePath();G.fill();RR(G,cx-.21*W,by-.01*W,.42*W,.06*W,.03*W);G.fill();G.fillStyle="#facc15";ST(G,cx-.02*W,by-.12*W,.04*W);}
else if(de==="rainbow"){var rc=["#ff6b6b","#ffd93d","#5a8bff"];for(k=0;k<3;k++){G.strokeStyle=rc[k];G.lineWidth=4*u;G.beginPath();G.arc(cx,by,.16*W+k*.045*W,Math.PI*1.05,Math.PI*1.95);G.stroke();}}
else if(de==="neon"){G.save();G.shadowColor="#00ffee";G.shadowBlur=12*u;G.strokeStyle="#00ffee";G.lineWidth=3*u;EL(G,cx,by+bh*.5,bw*.62,bh*.6);G.stroke();G.shadowColor="#ff2fd6";G.strokeStyle="#ff2fd6";EL(G,cx,by+bh*.5,bw*.72,bh*.5,-.35);G.stroke();G.restore();}
else if(de==="sakura"){var fx=cx-.2*W,fy=by+.02*W;G.fillStyle="#ffb7d1";for(k=0;k<5;k++){a=k/5*Math.PI*2-Math.PI/2;CI(G,fx+Math.cos(a)*.05*W,fy+Math.sin(a)*.05*W,.04*W);G.fill();}G.fillStyle="#ff5c8a";CI(G,fx,fy,.03*W);G.fill();G.fillStyle="rgba(255,183,209,.85)";EL(G,cx+.22*W,by-.05*W,.03*W,.018*W,.6);G.fill();EL(G,cx+.28*W,by+.15*W,.028*W,.016*W,-.5);G.fill();EL(G,cx-.28*W,by+.22*W,.028*W,.016*W,.4);G.fill();}
else if(de==="deepsea"){G.fillStyle="#22d3ee";G.beginPath();G.moveTo(cx-.1*W,by+.01*W);G.lineTo(cx,by-.2*W);G.lineTo(cx+.1*W,by+.01*W);G.closePath();G.fill();RR(G,bx-.1*W,by+bh*.1,.12*W,.2*W,.04*W);G.fill();RR(G,bx+bw-.02*W,by+bh*.1,.12*W,.2*W,.04*W);G.fill();G.strokeStyle="rgba(165,243,252,.9)";G.lineWidth=2*u;CI(G,cx+.22*W,by-.12*W,.03*W);G.stroke();CI(G,cx+.27*W,by-.02*W,.02*W);G.stroke();CI(G,cx+.18*W,by-.22*W,.018*W);G.stroke();}
else if(de==="lava"){G.save();G.shadowColor="#ff6a00";G.shadowBlur=8*u;G.strokeStyle="#ff6a00";G.lineWidth=3*u;G.beginPath();G.moveTo(bx+.05*W,by+bh*.35);G.lineTo(bx+.15*W,by+bh*.45);G.lineTo(bx+.1*W,by+bh*.58);G.lineTo(bx+.2*W,by+bh*.68);G.stroke();G.beginPath();G.moveTo(bx+bw-.05*W,by+bh*.3);G.lineTo(bx+bw-.15*W,by+bh*.42);G.lineTo(bx+bw-.08*W,by+bh*.55);G.stroke();G.beginPath();G.moveTo(cx-.05*W,by+bh*.72);G.lineTo(cx+.03*W,by+bh*.62);G.lineTo(cx-.02*W,by+bh*.52);G.stroke();G.restore();}
else if(de==="aurora"){var auc=["#34ffb0","#c4b5fd","#22d3ee"];G.save();G.globalAlpha=.85;for(k=0;k<3;k++){G.strokeStyle=auc[k];G.lineWidth=4*u;G.beginPath();G.arc(cx,by+.05*W,.14*W+k*.05*W,Math.PI*1.1,Math.PI*1.9);G.stroke();}G.restore();}
else if(de==="goldxmas"){G.fillStyle="#d92626";G.beginPath();G.moveTo(cx-.2*W,by+.02*W);G.lineTo(cx+.2*W,by+.02*W);G.lineTo(cx+.16*W,by-.24*W);G.closePath();G.fill();G.fillStyle="#ffd700";RR(G,cx-.23*W,by-.02*W,.46*W,.08*W,.04*W);G.fill();CI(G,cx+.16*W,by-.26*W,.05*W);G.fill();RR(G,bx-.02*W,by+bh*.26,bw+.04*W,.07*W,.035*W);G.fill();CI(G,cx,by+bh*.42,.05*W);G.fill();G.strokeStyle="#7f1d1d";G.lineWidth=2*u;G.beginPath();G.moveTo(cx,by+bh*.38);G.lineTo(cx,by+bh*.46);G.stroke();}
else if(de==="nebula"){G.fillStyle="rgba(139,92,246,.55)";CI(G,cx-.1*W,by-.08*W,.09*W);G.fill();CI(G,cx+.08*W,by-.12*W,.11*W);G.fill();CI(G,cx+.02*W,by-.02*W,.08*W);G.fill();G.fillStyle="#fff";CI(G,cx-.05*W,by-.14*W,.012*W);G.fill();CI(G,cx+.14*W,by-.2*W,.015*W);G.fill();CI(G,cx+.18*W,by-.06*W,.012*W);G.fill();CI(G,cx-.16*W,by-.02*W,.01*W);G.fill();G.strokeStyle="#c084fc";G.lineWidth=3*u;EL(G,cx+.02*W,by-.08*W,.17*W,.05*W,-.35);G.stroke();}
}
function drawRobot(ctx,W,i,locked){
i=Math.max(0,Math.min(19,i|0));var c=C[i],c1=c[0],c2=c[1],ac=c[2],ey=c[3],de=c[4],u=W/104;
ctx.clearRect(0,0,W,W);
var g=ctx.createRadialGradient(W/2,W/2,0,W/2,W/2,W*.5);g.addColorStop(0,ac);g.addColorStop(1,"rgba(0,0,0,0)");
ctx.globalAlpha=.35;ctx.fillStyle=g;ctx.fillRect(0,0,W,W);ctx.globalAlpha=1;
var bw=.6*W,bh=.56*W,bx=.2*W,by=.34*W,br=.11*W,cx=W/2;
if(de==="rainbow"){var cols=["#ff6b6b","#ff9f43","#ffd93d","#38d477","#5a8bff","#8b5cf6"];ctx.save();RR(ctx,bx,by,bw,bh,br);ctx.clip();for(var k=0;k<6;k++){ctx.fillStyle=cols[k];ctx.fillRect(bx,by+bh*k/6,bw,bh/6+1);}ctx.restore();}
else{var lg=ctx.createLinearGradient(0,by,0,by+bh);lg.addColorStop(0,c1);lg.addColorStop(1,c2);ctx.fillStyle=lg;}
RR(ctx,bx,by,bw,bh,br);ctx.fill();ctx.strokeStyle=c2;ctx.lineWidth=3*u;ctx.stroke();
ctx.fillStyle=ac;RR(ctx,cx-.15*W,by+bh-.26*W,.3*W,.2*W,.06*W);ctx.fill();
ctx.fillStyle=ac;CI(ctx,bx-.01*W,by+bh*.45,.075*W);ctx.fill();CI(ctx,bx+bw+.01*W,by+bh*.45,.075*W);ctx.fill();
var vw=.72*bw,vh=.26*W,vx=cx-vw/2,vy=by+.04*W;
ctx.fillStyle=de==="panda"?"#ffffff":"#0a1428";RR(ctx,vx,vy,vw,vh,.09*W);ctx.fill();
var e1x=vx+vw*.3,e2x=vx+vw*.7,eyy=vy+vh*.5;
if(de==="panda"){ctx.fillStyle="#111827";EL(ctx,e1x,eyy,.075*W,.06*W);ctx.fill();EL(ctx,e2x,eyy,.075*W,.06*W);ctx.fill();CI(ctx,cx-.18*W,by+.02*W,.09*W);ctx.fill();CI(ctx,cx+.18*W,by+.02*W,.09*W);ctx.fill();}
ctx.shadowColor=ey;ctx.shadowBlur=10*u;ctx.fillStyle=ey;EL(ctx,e1x,eyy,.05*W,.065*W);ctx.fill();EL(ctx,e2x,eyy,.05*W,.065*W);ctx.fill();ctx.shadowBlur=0;
ctx.fillStyle="rgba(255,255,255,.85)";CI(ctx,e1x+.018*W,eyy-.022*W,.014*W);ctx.fill();CI(ctx,e2x+.018*W,eyy-.022*W,.014*W);ctx.fill();
ctx.globalAlpha=.5;ctx.fillStyle=ac;CI(ctx,vx+.05*W,eyy+.07*W,.03*W);ctx.fill();CI(ctx,vx+vw-.05*W,eyy+.07*W,.03*W);ctx.fill();ctx.globalAlpha=1;
dec(ctx,W,cx,by,bx,bw,bh,vx,vy,vw,eyy,e1x,e2x,de,ac,u);
if(locked){ctx.fillStyle="#0f172a";CI(ctx,W-.14*W,W-.14*W,.12*W);ctx.fill();ctx.fillStyle="#fff";ctx.font=Math.max(8,(0.16*W|0))+"px serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("\uD83D\uDD12",W-.14*W,W-.13*W);}
}
drawSkinPreview=function(cv,i,locked){if(!cv)return;if(!cv.width)cv.width=104;if(!cv.height)cv.height=104;try{drawRobot(cv.getContext("2d"),cv.width,i,locked);}catch(e){}};
try{var _mt=typeof makeTextures==="function"?makeTextures:null;makeTextures=function(sc){if(_mt)try{_mt(sc);}catch(e){}if(!sc||sc.__v22eDone)return;sc.__v22eDone=true;for(var i=0;i<20;i++){var cv=document.createElement("canvas");cv.width=cv.height=40;try{drawRobot(cv.getContext("2d"),40,i,false);}catch(e){}var key="player"+i;if(sc.textures.exists(key))sc.textures.remove(key);sc.textures.addCanvas(key,cv);}};}catch(e){}
try{if(!document.getElementById("v22estyle")){var st=document.createElement("style");st.id="v22estyle";st.textContent=".skinBtn.lock{opacity:1!important;filter:none!important}";(document.head||document.documentElement).appendChild(st);}}catch(e){}
try{var el=document.getElementById("skinPreview");if(el)drawSkinPreview(el,(typeof G!=="undefined"&&G)?G.skin:0,false);}catch(e){}
try{if(typeof buildWardrobe==="function")buildWardrobe();}catch(e){}
window.__v22e={skins:SKINS.length,colors:SKINS.map(function(s){return s.c1+"/"+s.c2+"/"+s.accent;})};
}catch(e){if(window.console)console.error("v22e",e);}})();
/* ===== v22f.js V22.2 ===== */
(function(){try{const D=document;if(!D.getElementById('v22fstyle')){const s=D.createElement('style');s.id='v22fstyle';s.textContent=`#menu{padding:0;background:#050B12;overflow:hidden}#v22fbg{position:absolute;inset:0;background:url("data:image/webp;base64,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") right center/cover no-repeat;transform:scale(1.06);transition:transform .2s linear;z-index:0}#v22fshade{position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,rgba(5,11,18,.96) 0%,rgba(5,11,18,.88) 34%,rgba(5,11,18,.25) 58%,rgba(5,11,18,0) 78%),linear-gradient(0deg,rgba(5,11,18,.75),transparent 40%)}#v22bg{display:none!important}#menu .panel{background:transparent!important;border:none!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;position:absolute;left:6vw;top:50%;transform:translateY(-50%);width:min(430px,88vw);text-align:left;z-index:3;padding:0}#v22fbatt{position:absolute;left:6vw;top:5vh;z-index:3;color:#FFB454;font-weight:700;letter-spacing:.1em}#v22fver{position:absolute;left:6vw;bottom:4vh;z-index:3;color:rgba(232,244,248,.75);font-size:.85em}#menu h1{font-size:clamp(64px,11vw,118px);line-height:1.02;letter-spacing:.06em;color:#E8F4F8;font-weight:900;text-shadow:0 0 26px rgba(98,245,210,.35),0 4px 30px rgba(0,0,0,.8);margin:0;background:none;-webkit-text-fill-color:#E8F4F8}#menu h1::after{content:"L A S T   C H A R G E";display:block;font-size:clamp(11px,1.6vw,16px);letter-spacing:.55em;color:#62F5D2;margin-top:10px;font-weight:600}#menu .sell{color:rgba(232,244,248,.82);margin:16px 0 6px;font-size:clamp(13px,1.8vw,16px)}#v22wrap{display:none!important}#menuSkinName{display:inline-block;color:#62F5D2;border:1px solid rgba(98,245,210,.4);border-radius:99px;padding:2px 12px;font-size:.85em;margin:8px 0 2px;cursor:pointer}#menuLevel{color:rgba(232,244,248,.65);font-size:.85em;margin:4px 0 18px}#menu .menuBtns{display:flex;flex-direction:column;gap:6px;align-items:flex-start}#menu .menuBtns button{background:transparent!important;border:none!important;box-shadow:none!important;color:rgba(232,244,248,.88);font-size:clamp(20px,3.2vw,30px);font-weight:700;letter-spacing:.14em;padding:8px 10px 8px 22px;position:relative;text-align:left;cursor:pointer;transition:all .22s}#menu .menuBtns button::before{content:"";position:absolute;left:0;top:18%;height:64%;width:4px;border-radius:4px;background:#62F5D2;box-shadow:0 0 12px #62F5D2;opacity:0;transform:scaleY(.4);transition:all .22s}#menu .menuBtns button:hover,#menu .menuBtns button:focus{color:#fff;transform:translateX(10px);text-shadow:0 0 18px rgba(98,245,210,.75);outline:none}#menu .menuBtns button:hover::before,#menu .menuBtns button:focus::before{opacity:1;transform:scaleY(1)}#startBtn{font-size:clamp(26px,4vw,38px);color:#fff}#startBtn::before{opacity:1;transform:scaleY(1)}#muteBtn,#v22quality{font-size:14px!important;letter-spacing:.05em!important;opacity:.8}#menu .ops{color:rgba(232,244,248,.45);font-size:12px;line-height:1.7;margin-top:20px}#v22fdust{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden}#v22fdust span{position:absolute;width:2px;height:2px;border-radius:50%;background:rgba(255,240,200,.7);box-shadow:0 0 6px rgba(255,230,170,.9);animation:v22fdrift linear infinite}#v22fbeam{position:absolute;z-index:2;pointer-events:none;left:38%;top:52%;width:46vw;height:26vh;background:radial-gradient(ellipse at 100% 50%,rgba(255,214,140,.28),rgba(255,214,140,0) 65%);mix-blend-mode:screen;animation:v22fbreath 4.5s ease-in-out infinite}@keyframes v22fdrift{0%{transform:translate(0,0);opacity:0}15%{opacity:.9}85%{opacity:.6}100%{transform:translate(-90px,-70px);opacity:0}}@keyframes v22fbreath{0%,100%{opacity:.45}50%{opacity:.95}}@media(max-width:640px){#v22fbg{background-position:72% center}#v22fshade{background:linear-gradient(0deg,rgba(5,11,18,.96) 8%,rgba(5,11,18,.55) 48%,rgba(5,11,18,.15) 75%)}#menu .panel{left:7vw;top:auto;bottom:5vh;transform:none;width:86vw}#menu h1{font-size:clamp(52px,16vw,76px)}#menu .menuBtns button{font-size:20px}#startBtn{font-size:28px}#menu .ops{display:none}#v22fbatt{top:4vh}}.lowq #v22fdust,.lowq #v22fbeam{display:none}`;D.head.appendChild(s)}const menu=D.getElementById('menu');if(!menu)return;function mk(id,tag){let e=D.getElementById(id);if(!e){e=D.createElement(tag||'div');e.id=id;menu.insertBefore(e,menu.firstChild)}return e}const bg=mk('v22fbg'),shade=mk('v22fshade'),beam=mk('v22fbeam'),dust=mk('v22fdust'),batt=mk('v22fbatt'),ver=mk('v22fver');batt.textContent='▰▱▱▱▱ 5%';ver.textContent='V22.2 · 深层回响';if(!dust.children.length){for(let i=0;i<26;i++){const sp=D.createElement('span');const dur=(8+Math.random()*14).toFixed(1);sp.style.left=(Math.random()*100)+'%';sp.style.top=(Math.random()*100)+'%';sp.style.animationDuration=dur+'s';sp.style.animationDelay=(-Math.random()*parseFloat(dur))+'s';const sz=(1.5+Math.random()*2).toFixed(1);sp.style.width=sz+'px';sp.style.height=sz+'px';dust.appendChild(sp)}}const isLow=()=>!!(window.G&&G.lowq)||D.body.classList.contains('lowq');let pending=false,mx=0,my=0;function applyPar(){pending=false;bg.style.transform='translate('+(-mx*14)+'px,'+(-my*10)+'px) scale(1.06)'}function onMove(e){if(isLow())return;const r=menu.getBoundingClientRect();let cx,cy;if(e.touches&&e.touches[0]){cx=e.touches[0].clientX;cy=e.touches[0].clientY}else{cx=e.clientX;cy=e.clientY}mx=Math.max(-.5,Math.min(.5,(cx-r.left)/r.width-.5));my=Math.max(-.5,Math.min(.5,(cy-r.top)/r.height-.5));if(!pending){pending=true;requestAnimationFrame(applyPar)}}menu.addEventListener('mousemove',onMove,{passive:true});menu.addEventListener('touchmove',onMove,{passive:true});function pad2(n){return(n<10?'0':'')+n}function applyTexts(){try{const start=D.getElementById('startBtn'),nb=D.getElementById('newBtn'),wb=D.getElementById('menuWardrobeBtn'),tb=D.getElementById('menuTutBtn'),sell=menu.querySelector('.sell'),lvl=D.getElementById('menuLevel');if(start)start.textContent=(window.G&&G.bestLevel>1)?'继续游戏':'开始下潜';if(nb)nb.textContent='新的旅程';if(wb)wb.textContent='角色外观';if(tb)tb.textContent='生存训练';if(sell)sell.textContent='黑暗之中，最后的 5% 电量。关灯，才能充电。';if(lvl){const g=window.G||{};const n=(g.unlocked&&g.unlocked.length)||0;const bl=(g.bestLevel||0);lvl.textContent='第 '+pad2(bl)+' 关 · 已解锁皮肤 '+n+'/20'}}catch(e){}}const _origShow=window.showMenu;if(typeof _origShow==='function'){window.showMenu=function(){const r=_origShow.apply(this,arguments);try{applyTexts()}catch(e){}return r}}applyTexts();D.querySelectorAll('#menu .menuBtns button').forEach(function(b){b.addEventListener('mouseenter',function(){beam.style.opacity='1'});b.addEventListener('mouseleave',function(){beam.style.opacity=''})});window.__v22f={home:true}}catch(e){console.warn('v22f',e)}})();
/* ===== v22g1.js V22.2 ===== */
;(function(){try{
var D={audio:{master:80,bgm:70,combat:80,env:70,lowBattWarn:true,bgMute:true},video:{quality:'标准',fpsCap:60,fullscreen:false,dynLight:true,volLight:true,particles:'中',shake:true,uiScale:100,showFps:false,menuAnim:true,autoPerf:true},controls:{sens:100,lightFollow:'跟随鼠标',lightToggle:'按键切换',aimAssist:false,joySize:100,joyOpacity:80,hand:'右手',keys:{light:'f',focus:'c',laser:'j',pulse:'k',blade:'l',pause:'p'}},game:{antiExit:false,autoSave:true,blurPause:true,dmgNum:true,enemyHp:true,lowBattRemind:20,hints:true,skipIntro:false,reduceFlash:false,colorBlind:'无'}};
function cl(o){return JSON.parse(JSON.stringify(o))}
function me(t,s){for(var k in s){if(s[k]&&typeof s[k]==='object'&&!Array.isArray(s[k])){if(!t[k]||typeof t[k]!=='object')t[k]={};me(t[k],s[k])}else t[k]=s[k]}return t}
var S=cl(D);try{var r0=localStorage.getItem('yudian_settings_v22');if(r0)me(S,JSON.parse(r0))}catch(e){}
function save(){try{localStorage.setItem('yudian_settings_v22',JSON.stringify(S))}catch(e){}}
window.__settings=S;window.__saveSettings=save;window.__settingsDefaults=D;
function ap(){save();if(window.__applySettings){try{window.__applySettings()}catch(e){}}}
function gv(o,p){return p.split('.').reduce(function(a,k){return a?a[k]:undefined},o)}
function sv2(o,p,v){var ks=p.split('.'),l=ks.pop();ks.reduce(function(a,k){return a[k]},o)[l]=v}
function el(t,c){var e=document.createElement(t);if(c)e.className=c;return e}
function $(s){return document.querySelector(s)}
function hint(t,b){if(typeof window.setHint==='function'){try{window.setHint(t);return}catch(e){}}if(b){var o=b.textContent;b.textContent=t;clearTimeout(b.__ht);b.__ht=setTimeout(function(){b.textContent=o},1600)}}
var CATS=['音频','画面','操作','游戏','数据管理'],curTab='音频',bindingKey=null,openFlag=false,wasPlaying=false,armed=false,clrT=0;
var KB=[['light','手电'],['focus','调焦'],['laser','激光'],['pulse','脉冲'],['blade','光刃'],['pause','暂停']];
var ROWS=[
['音频','audio.master','主音量',['range',0,100]],['音频','audio.bgm','BGM音量',['range',0,100]],['音频','audio.combat','战斗音效',['range',0,100]],['音频','audio.env','环境音效',['range',0,100]],['音频','audio.lowBattWarn','低电量警报音','check'],['音频','audio.bgMute','后台静音','check'],
['画面','video.quality','画质',['select',['流畅','标准','精致','极致']]],['画面','video.fpsCap','帧率上限',['select',[30,60,120,0]]],['画面','video.fullscreen','全屏','check'],['画面','video.dynLight','动态光影','check'],['画面','video.volLight','体积光','check'],['画面','video.particles','粒子特效',['select',['低','中','高']]],['画面','video.shake','屏幕震动','check'],['画面','video.uiScale','界面缩放',['range',80,120]],['画面','video.showFps','显示FPS','check'],['画面','video.menuAnim','菜单动态效果','check'],['画面','video.autoPerf','自动性能优化','check'],
['操作','controls.sens','鼠标灵敏度',['range',50,200]],['操作','controls.lightFollow','光源朝向',['select',['跟随鼠标','跟随移动方向','固定前方']]],['操作','controls.lightToggle','手电模式',['select',['按键切换','按住开启']]],['操作','controls.aimAssist','瞄准辅助','check'],['操作','controls.joySize','摇杆大小',['range',70,140]],['操作','controls.joyOpacity','摇杆透明度',['range',30,100]],['操作','controls.hand','操作手',['select',['右手','左手']]],
['游戏','game.antiExit','防误退确认','check'],['游戏','game.autoSave','自动保存','check'],['游戏','game.blurPause','切窗自动暂停','check'],['游戏','game.dmgNum','伤害数字','check'],['游戏','game.enemyHp','敌人血条','check'],['游戏','game.lowBattRemind','低电量提醒阈值%',['range',0,50]],['游戏','game.hints','操作提示','check'],['游戏','game.skipIntro','跳过开场动画','check'],['游戏','game.reduceFlash','减少闪烁','check'],['游戏','game.colorBlind','色盲模式',['select',['无','红绿色盲','蓝黄色盲','全色盲']]]];
function lbl(p,v){return p==='video.fpsCap'&&v==0?'不限':String(v)}
function rowEl(path,label,type){var row=el('div','setRow'),lab=el('span');lab.textContent=label;row.appendChild(lab);var c=el('div','setCtrl');
if(type==='check'){var i=el('input');i.type='checkbox';i.checked=!!gv(S,path);i.onchange=function(){sv2(S,path,i.checked);ap()};c.appendChild(i)}
else if(type[0]==='range'){var w=el('div','rngWrap'),r=el('input'),b=el('b');r.type='range';r.min=type[1];r.max=type[2];r.value=gv(S,path);b.textContent=gv(S,path);r.oninput=function(){sv2(S,path,+r.value);b.textContent=r.value;ap()};w.appendChild(r);w.appendChild(b);c.appendChild(w)}
else{var sel=el('select');type[1].forEach(function(o){var op=el('option');op.value=String(o);op.textContent=lbl(path,o);sel.appendChild(op)});sel.value=String(gv(S,path));sel.onchange=function(){var v=sel.value;sv2(S,path,/^\d+$/.test(v)?+v:v);ap()};c.appendChild(sel)}
row.appendChild(c);return row}
function keyRows(body){var row=el('div','setRow'),lab=el('span');lab.textContent='键位绑定';row.appendChild(lab);var c=el('div','keyGrid');
KB.forEach(function(k){var b=el('button','keyBtn');b.textContent=k[1]+'：'+String(gv(S,'controls.keys.'+k[0])||'?').toUpperCase();b.onclick=function(){bindingKey=k[0];b.textContent=k[1]+'：按任意键…'};c.appendChild(b)});row.appendChild(c);body.appendChild(row)}
function mkBtn(t,f){var b=el('button','dataBtn');b.textContent=t;b.onclick=f;return b}
function refreshInfo(info){var G=window.G||{};var skin='默认';try{skin=G.SKINS[G.skin].name}catch(e){}
var un=G.unlocked||0;if(Array.isArray(un))un=un.length;else if(un&&typeof un==='object')un=Object.keys(un).length;
info.textContent='最高关 '+(G.bestLevel!=null?G.bestLevel:1)+' · 当前皮肤 '+skin+' · 碎片 '+(G.frag||0)+' · 已解锁 '+un+'/20'}
function doImport(d){try{localStorage.setItem('yudian_backup_v22',JSON.stringify({save:localStorage.getItem('yudian_v15')||'{}',settings:localStorage.getItem('yudian_settings_v22')||'{}'}))}catch(e){}
try{if(d.save!=null)localStorage.setItem('yudian_v15',typeof d.save==='string'?d.save:JSON.stringify(d.save))}catch(e){}
if(d.levelMax!=null)try{localStorage.setItem('yudian_level_max',String(d.levelMax))}catch(e){}
if(d.settings){try{me(S,typeof d.settings==='string'?JSON.parse(d.settings):d.settings)}catch(e){}save()}
if(window.loadProgress)loadProgress();renderBody();ap()}
function dataTab(body){var info=el('div');info.id='setSaveInfo';body.appendChild(info);refreshInfo(info);
var bs=el('div','dataBtns');
var b1=mkBtn('手动保存',function(){if(window.saveProgress)saveProgress();hint('已保存到本机',b1)});
var b2=mkBtn('导出存档JSON',function(){var d={save:{},settings:S,levelMax:0};try{d.save=JSON.parse(localStorage.getItem('yudian_v15')||'{}')}catch(e){}try{d.levelMax=localStorage.getItem('yudian_level_max')||0}catch(e){}
var bl=new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),a=el('a');a.href=URL.createObjectURL(bl);a.download='yudian-save.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);hint('已导出存档文件',b2)});
var b3=mkBtn('导入存档',function(){fi.click()});
var b4=mkBtn('恢复备份',function(){var b=null;try{b=JSON.parse(localStorage.getItem('yudian_backup_v22'))}catch(e){}if(!b){hint('无备份可恢复',b4);return}doImport(b);hint('已恢复备份',b4)});
var b5=mkBtn('重置设置',function(){S=cl(D);save();renderBody();ap();hint('设置已重置',b5)});
var b6=mkBtn('清除存档',function(){if(!armed){armed=true;b6.textContent='再次点击确认清除';b6.classList.add('danger');clearTimeout(clrT);clrT=setTimeout(function(){armed=false;b6.textContent='清除存档';b6.classList.remove('danger')},3000)}else{clearTimeout(clrT);armed=false;b6.textContent='清除存档';b6.classList.remove('danger');try{localStorage.removeItem('yudian_v15');localStorage.removeItem('yudian_level_max')}catch(e){}if(window.loadProgress)loadProgress();if(window.showMenu)showMenu();hint('存档已清除')}});
[b1,b2,b3,b4,b5,b6].forEach(function(b){bs.appendChild(b)});body.appendChild(bs)}
function renderBody(){var body=$('#setBody');body.innerHTML='';Array.prototype.forEach.call($('#setTabs').children,function(b){b.classList.toggle('on',b.textContent===curTab)});
if(curTab==='数据管理'){dataTab(body);return}
ROWS.forEach(function(r){if(r[0]===curTab)body.appendChild(rowEl(r[1],r[2],r[3]))});
if(curTab==='操作')keyRows(body)}
if(!$('#v22gstyle')){var st=el('style');st.id='v22gstyle';st.textContent='#settingsBtn{position:fixed;top:12px;right:12px;z-index:80;width:44px;height:44px;border-radius:50%;border:1px solid rgba(98,245,210,.3);background:rgba(10,22,32,.6);color:#62F5D2;font-size:20px;cursor:pointer}#settingsPanel{position:fixed;inset:0;z-index:200;display:none;align-items:center;justify-content:center;background:rgba(5,11,18,.72);backdrop-filter:blur(6px)}.setBox{width:min(780px,94vw);height:min(86vh,720px);display:flex;flex-direction:column;background:rgba(12,27,39,.92);border:1px solid rgba(98,245,210,.35);border-radius:18px;box-shadow:0 0 40px rgba(98,245,210,.18);color:#E8F4F8;overflow:hidden}.setHead{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;font-size:18px;font-weight:bold}.setX{background:none;border:none;color:#E8F4F8;font-size:18px;cursor:pointer}.setTabs{display:flex;gap:6px;padding:0 12px;overflow-x:auto;flex-shrink:0}.setTab{background:none;border:none;color:#B9D8E0;border-bottom:2px solid transparent;padding:8px 14px;cursor:pointer;white-space:nowrap}.setTab.on{color:#62F5D2;border-bottom-color:#62F5D2}.setBody{overflow:auto;padding:6px 18px;flex:1}.setRow{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06);gap:10px;flex-wrap:wrap}.setCtrl input[type=checkbox]{width:18px;height:18px;accent-color:#62F5D2}.setRow input[type=range]{accent-color:#62F5D2;width:150px}.setRow select,.setRow button,.dataBtn button,.setFoot button{background:rgba(20,40,55,.9);color:#E8F4F8;border:1px solid rgba(98,245,210,.3);border-radius:8px;padding:6px 10px;cursor:pointer}.rngWrap{display:flex;align-items:center;gap:8px}.rngWrap b{min-width:34px;text-align:right;color:#62F5D2}.keyGrid{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}.dataBtns{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}#setSaveInfo{padding:10px 12px;border:1px solid rgba(98,245,210,.2);border-radius:10px;margin-top:10px;font-size:13px;color:#B9D8E0}.setFoot{display:flex;justify-content:space-between;align-items:center;padding:10px 18px;font-size:12px;color:#7fbfae;border-top:1px solid rgba(255,255,255,.06)}button.danger{background:rgba(120,20,20,.9)!important;border-color:#f66!important;color:#fff!important}';document.head.appendChild(st)}
var panel=el('div');panel.id='settingsPanel';
panel.innerHTML='<div class="setBox"><div class="setHead"><span>⚙ 设置</span><button id="setClose" class="setX">✕</button></div><div class="setTabs" id="setTabs"></div><div class="setBody" id="setBody"></div><div class="setFoot"><span>设置自动保存到本机</span><button id="setResetAll">重置设置</button></div></div>';
document.body.appendChild(panel);
CATS.forEach(function(c){var b=el('button','setTab');b.textContent=c;b.onclick=function(){curTab=c;renderBody()};$('#setTabs').appendChild(b)});
$('#setClose').onclick=closeSettings;
$('#setResetAll').onclick=function(){S=cl(D);save();renderBody();ap();hint('设置已重置',this)};
panel.addEventListener('pointerdown',function(e){if(e.target===panel)closeSettings()});
var fi=el('input');fi.type='file';fi.accept='.json,application/json';fi.style.display='none';document.body.appendChild(fi);
fi.onchange=function(){var f=fi.files&&fi.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){try{doImport(JSON.parse(rd.result));hint('存档已导入')}catch(e){hint('导入失败：格式错误')}};rd.readAsText(f);fi.value=''};
function openSettings(){if(openFlag)return;openFlag=true;panel.style.display='flex';var G=window.G;if(G&&G.state==='play'&&!G.paused){wasPlaying=true;G.paused=true;try{G.scene.physics.world.pause()}catch(e){}}renderBody()}
function closeSettings(){if(!openFlag)return;openFlag=false;panel.style.display='none';bindingKey=null;if(wasPlaying){var G=window.G;if(G){try{G.scene.physics.world.resume()}catch(e){}G.paused=false}wasPlaying=false}}
window.openSettings=openSettings;window.closeSettings=closeSettings;
document.addEventListener('keydown',function(e){if(bindingKey){if(e.key==='Escape'){e.stopPropagation();e.preventDefault();bindingKey=null;renderBody();return}if(e.key&&e.key.length===1){e.stopPropagation();e.preventDefault();sv2(S,'controls.keys.'+bindingKey,e.key.toLowerCase());bindingKey=null;ap();renderBody()}return}
if(openFlag&&e.key==='Escape'){e.stopPropagation();e.preventDefault();closeSettings()}},true);
function bindOpen(el2){var last=0;var f=function(){var n=Date.now();if(n-last<350)return;last=n;openSettings()};el2.addEventListener('pointerdown',f);el2.addEventListener('click',f)}
var gb=el('button');gb.id='settingsBtn';gb.textContent='⚙';document.body.appendChild(gb);bindOpen(gb);
function ensureMenuBtn(){var m=$('.menuBtns');if(m&&!m.querySelector('#menuSettingsBtn')){var b=el('button','menuBtn');b.id='menuSettingsBtn';b.textContent='设置';m.appendChild(b);bindOpen(b)}}
ensureMenuBtn();setInterval(ensureMenuBtn,1000);
renderBody();ap();
}catch(e){console.warn('settings init err',e)}})();
/* ===== v22g2.js V22.2 ===== */
;(function(){try{
var F={},D={light:'f',focus:'c',laser:'j',pulse:'k',blade:'l',pause:'p'};
function norm(a){a=a||0;while(a>Math.PI)a-=6.2831853;while(a<-Math.PI)a+=6.2831853;return a}
function css(){try{var t=document.getElementById('v22g2style');if(!t){t=document.createElement('style');t.id='v22g2style';(document.head||document.documentElement).appendChild(t)}
t.textContent='.v22nomenuanim #v22fdust,.v22nomenuanim #v22fbeam{animation:none!important}.v22ultra #v22fbeam{filter:brightness(1.5)}.v22nodmg .dmgFloat,.v22nodmg .floatText{display:none!important}.v22noflash #menu *,.v22noflash #settingsPanel *{animation:none!important}body.lefthand #joyBase{left:auto!important;right:18px!important}body.lefthand #touchBtns{right:auto!important;left:18px!important}'}catch(e){}}
function panel(){try{var p=document.getElementById('settingsPanel');if(!p)return false;if(p.style.display&&p.style.display!=='none')return true;return p.offsetParent!==null}catch(e){return false}}
var CMB={shoot:1,pulse:1,blade:1,hurt:1,kill:1,die:1,over:1},ENV={charge:1,save:1,pick:1,shield:1,clear:1,win:1,click:1,empty:1};
function wrapSfx(){try{if(F.sfx)return;if(typeof window.sfx!=='function')return;
F.sfx0=window.sfx;F.sfx=1;
window.sfx=function(n){try{var a=((window.__settings||{}).audio||{}),m=typeof a.master==='number'?a.master:100,k,v=100;
if(CMB[n])k=a.combat;else if(ENV[n])k=a.env;else if(n==='warn'||n==='tide'){if(a.lowBattWarn===false)return;k=a.warn}else k=a.sfx;
if(typeof k!=='number')k=m;var sc=m*k/10000;if(!isFinite(sc)||sc<0)sc=0;
var ac=window._ac;if(!ac||!ac.createGain)return F.sfx0(n);
var og=ac.createGain;ac.createGain=function(){var gn;try{gn=og.apply(ac,arguments)}catch(e){gn={gain:{setValueAtTime:function(){}}}};
try{if(gn&&gn.gain&&gn.gain.setValueAtTime){var sv=gn.gain.setValueAtTime.bind(gn.gain);gn.gain.setValueAtTime=function(x,t){return sv((x||0)*sc,t)}}}catch(e){}return gn};
try{return F.sfx0(n)}finally{try{ac.createGain=og}catch(e){}}}catch(e){try{return F.sfx0(n)}catch(_){}}}}catch(e){}}
function bgBind(){try{if(F.bgm)return;F.bgm=1;
document.addEventListener('visibilitychange',function(){try{var ac=window._ac;if(!ac)return;var bm=((window.__settings||{}).audio||{}).bgMute;
if(document.hidden&&bm&&ac.state==='running'&&ac.suspend){ac.suspend();F.susp=1}
else if(!document.hidden&&ac.state==='suspended'&&ac.resume){ac.resume();F.susp=0}}catch(e){}})}catch(e){}}
function auto(f){try{var s=window.__settings||{},v=s.video||{};
if(!v.autoPerf||F.down||v.quality==='流畅')return;
if(f<25)F.low=(F.low||0)+1;else F.low=0;
if(F.low>=2){F.down=1;v.quality='流畅';if(window.__saveSettings)window.__saveSettings();window.__applySettings();try{if(window.setHint)window.setHint('已自动切换流畅画质')}catch(e){}}}catch(e){}}
function keyBind(){try{if(F.key)return;F.key=1;var map={};
function refresh(){map={};var K=((window.__settings||{}).controls||{}).keys||{};
for(var a in D){var cu=K[a];if(cu&&cu!==D[a])map[String(cu).toLowerCase()]={d:D[a],a:a}}}
refresh();F.refresh=refresh;
function mk(down){return function(e){try{
if(e.__v22g||panel())return;
var t=e.target||e.srcElement;if(t&&/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName||''))return;
var m=map[(e.key||'').toLowerCase()];if(!m)return;
var c=((window.__settings||{}).controls||{});
if(m.a==='light'&&c.lightToggle==='按住开启'){var G=window.G||{};G.lightOn=!!down;e.preventDefault();e.stopPropagation();return}
var ev=new KeyboardEvent(down?'keydown':'keyup',{key:m.d,bubbles:true,cancelable:true});ev.__v22g=true;
e.preventDefault();e.stopPropagation();document.dispatchEvent(ev)}catch(_){}}}
document.addEventListener('keydown',mk(true),true);document.addEventListener('keyup',mk(false),true)}catch(e){}}
function aimBind(){try{if(F.aim)return;F.aim=1;setInterval(function(){try{var G=window.G||{},c=((window.__settings||{}).controls||{});
if(c.lightFollow==='跟随移动方向'){var k=G.keysDown||{},j=G.joy||{};
var dx=(j.x||0)||((k['d']||k['D']||k['ArrowRight'])?1:0)-((k['a']||k['A']||k['ArrowLeft'])?1:0);
var dy=(j.y||0)||((k['s']||k['S']||k['ArrowDown'])?1:0)-((k['w']||k['W']||k['ArrowUp'])?1:0);
if(dx||dy)G.aimAngle=Math.atan2(dy,dx)}
if(c.aimAssist===false||G.state!=='play')return;
var es=G.enemies||[],best=null,bd=1e9,px=G.px||0,py=G.py||0,aa=G.aimAngle||0;
for(var i=0;i<es.length;i++){var e=es[i];if(!e||typeof e.x!=='number'||typeof e.y!=='number')continue;
var ex=e.x-px,ey=e.y-py,d=Math.sqrt(ex*ex+ey*ey);if(d>420||d<1)continue;
var ang=Math.atan2(ey,ex);if(Math.abs(norm(ang-aa))<0.35&&d<bd){bd=d;best=ang}}
if(best!==null)G.aimAngle=aa+norm(best-aa)*0.35}catch(e){}},120)}catch(e){}}
function gameBind(){try{
if(!F.be){F.be=1;window.addEventListener('beforeunload',function(e){try{if(((window.__settings||{}).game||{}).antiExit){e.preventDefault();e.returnValue=''}}catch(_){}})}
if(!F.as){F.as=1;setInterval(function(){try{if(((window.__settings||{}).game||{}).autoSave){var f=window.__saveProgress;if(typeof f==='function')f()}}catch(e){}},15000)}
if(!F.bp){F.bp=1;
var pu=function(){try{var G=window.G||{};if(((window.__settings||{}).game||{}).blurPause!==false&&G.state==='play'&&!G.paused){if(G.scene&&G.scene.physics&&G.scene.physics.pause)G.scene.physics.pause();G.paused=true;F.bpu=1}}catch(e){}};
var rs=function(){try{if(!F.bpu)return;F.bpu=0;var G=window.G||{};if(G.scene&&G.scene.physics&&G.scene.physics.resume)G.scene.physics.resume();G.paused=false}catch(e){}};
document.addEventListener('visibilitychange',function(){try{document.hidden?pu():rs()}catch(e){}});
window.addEventListener('blur',pu);window.addEventListener('focus',rs)}
if(!F.eh){F.eh=1;setInterval(function(){try{var G=window.G||{},on=((window.__settings||{}).game||{}).enemyHp!==false,es=G.enemies||[];
for(var i=0;i<es.length;i++){var e=es[i];if(!e)continue;
if(e.hpBar){if(e.hpBar.setVisible)e.hpBar.setVisible(on);e.hpBar.visible=on}
if(e.hpBg){if(e.hpBg.setVisible)e.hpBg.setVisible(on);e.hpBg.visible=on}}}catch(e){}},500)}}catch(e){}}
window.__applySettings=function(){try{
var s=window.__settings||{},a=s.audio||{},v=s.video||{},c=s.controls||{},g=s.game||{},b=document.body;
try{var G=window.G||{};G.muted=(a.master===0);if(G.bgmState){G.bgmState.volume=0.16*(a.bgm||0)/100*(a.master||0)/100;G.bgmState.enabled=(a.bgm>0&&a.master>0)}}catch(e){}
try{wrapSfx()}catch(e){}
try{bgBind()}catch(e){}
try{
if(v.quality==='流畅')b.classList.add('lowq');else b.classList.remove('lowq');
if(v.quality==='极致')b.classList.add('v22ultra');else b.classList.remove('v22ultra');
css();
var d=document.getElementById('v22fdust');if(d)d.style.display=(v.particles===false)?'none':'';
var bm=document.getElementById('v22fbeam');if(bm)bm.style.display=(v.volLight===false)?'none':'';
if(v.menuAnim===false)b.classList.add('v22nomenuanim');else b.classList.remove('v22nomenuanim');
var dc=document.getElementById('darkCanvas');if(dc)dc.style.opacity=(v.dynLight===false)?'0.82':'1';
var sc=(typeof v.uiScale==='number'?v.uiScale:100)/100;
document.documentElement.style.fontSize=(16*sc)+'px';
var hud=document.getElementById('hud');if(hud){hud.style.transform='scale('+sc+')';hud.style.transformOrigin='top left'}
try{var de=document.documentElement,fs=document.fullscreenElement||document.webkitFullscreenElement,pr=null;
if(!fs&&v.fullscreen&&de.requestFullscreen)pr=de.requestFullscreen();
else if(fs&&!v.fullscreen){if(de.exitFullscreen)pr=de.exitFullscreen();else if(document.webkitExitFullscreen)pr=document.webkitExitFullscreen.call(document)}
if(pr&&pr['catch'])pr['catch'](function(){})}catch(e){}
try{var G2=window.G||{};if(G2.game&&G2.game.loop)G2.game.loop.targetFps=v.fpsCap||0}catch(e){}
try{var fb=document.getElementById('fpsBox');
if(v.showFps){if(!fb){fb=document.createElement('div');fb.id='fpsBox';fb.style.cssText='position:fixed;left:6px;top:6px;z-index:90;font:11px/1.3 monospace;color:#8fe;background:rgba(0,0,0,.6);padding:2px 5px;border-radius:3px;pointer-events:none';b.appendChild(fb)}
fb.style.display='';
if(!F.fps){F.fps=1;var n=0,t0=(window.performance||Date).now();
(function lp(){try{var P=window.performance||Date,t=P.now();n++;if(t-t0>=500){var f=n*1000/(t-t0);var el=document.getElementById('fpsBox');if(el)el.textContent='FPS '+Math.round(f);n=0;t0=t;auto(f)}requestAnimationFrame(lp)}catch(e){}})()}
}else if(fb)fb.style.display='none'}catch(e){}
try{if(v.shake===false){if(!F.sh){F.sh=1;setInterval(function(){try{var G=window.G||{},cm=G.scene&&G.scene.cameras&&G.scene.cameras.main;if(!cm||cm.__origShake)return;if(typeof cm.shake==='function')cm.__origShake=cm.shake;cm.shake=function(){}}catch(e){}},1000)}}
else if(F.sh){try{clearInterval(F.sh)}catch(e){}F.sh=0;try{var G3=window.G||{},cm=G3.scene&&G3.scene.cameras&&G3.scene.cameras.main;if(cm&&cm.__origShake){cm.shake=cm.__origShake;cm.__origShake=null}}catch(e){}}}catch(e){}
}catch(e){}
try{var G=window.G||{};G.sensMul=(typeof c.sens==='number'?c.sens:100)/100;
var jb=document.getElementById('joyBase');if(jb){jb.style.transform='scale('+((typeof c.joySize==='number'?c.joySize:100)/100)+')';jb.style.opacity=((typeof c.joyOpacity==='number'?c.joyOpacity:100)/100)}
if(c.hand==='左手')b.classList.add('lefthand');else b.classList.remove('lefthand');
keyBind();if(F.refresh)try{F.refresh()}catch(e){}
aimBind()}catch(e){}
try{
if(g.dmgNum===false)b.classList.add('v22nodmg');else b.classList.remove('v22nodmg');
if(g.reduceFlash===false)b.classList.add('v22noflash');else b.classList.remove('v22noflash');
if(!F.hint&&typeof window.setHint==='function'){F.hint=1;var o=window.setHint;window.setHint=function(){try{if(((window.__settings||{}).game||{}).hints===false)return}catch(e){}return o.apply(null,arguments)}}
try{var it=document.getElementById('v22intro');
if(g.skipIntro){if(it)it.style.display='none';try{localStorage.setItem('v22introSkip','1')}catch(e){}}
else{if(it)it.style.display='';try{localStorage.removeItem('v22introSkip')}catch(e){}}}catch(e){}
try{var cv=document.querySelectorAll('#game canvas'),f='';
if(g.colorBlind==='红绿色盲')f='hue-rotate(35deg) saturate(1.25)';
else if(g.colorBlind==='蓝黄色盲')f='hue-rotate(-35deg) saturate(1.25)';
else if(g.colorBlind==='全色盲')f='grayscale(1)';
for(var i=0;i<cv.length;i++)cv[i].style.filter=f}catch(e){}
gameBind();
if(!F.lb){F.lb=1;setInterval(function(){try{var G=window.G||{},th=((window.__settings||{}).game||{}).lowBattRemind||0;
if(!th||G.state!=='play')return;var bt=typeof G.battery==='number'?G.battery:100,lim=5*th/100;
if(bt<=lim&&!F.lbd){F.lbd=1;try{if(window.setHint)window.setHint('⚠ 电量低：'+bt.toFixed(2)+'%')}catch(e){}try{if(window.sfx)window.sfx('warn')}catch(e){}}
else if(bt>lim)F.lbd=0}catch(e){}},1000)}
}catch(e){}
try{if(window.__saveSettings)window.__saveSettings()}catch(e){}
}catch(e){}};
try{window.__applySettings()}catch(e){}
}catch(e){}})();
/* ===== v22h.js V22.2 ===== */
(function(){try{
if(!document.getElementById('v22hstyle')){var st=document.createElement('style');st.id='v22hstyle';st.textContent='#settingsBtn{top:12px!important;right:118px!important}@media(max-width:640px){#settingsBtn{right:104px!important;width:40px;height:40px}}#menu #bgmBtn,#menu #v22quality{font-size:14px!important;letter-spacing:.05em!important;opacity:.85;padding:6px 10px 6px 22px!important}#fpsBox{pointer-events:none}';(document.head||document.documentElement).appendChild(st)}
function roomAt(x,y,rs){if(typeof x!=='number'||typeof y!=='number')return null;for(var i=0;i<rs.length;i++){var r=rs[i];if(r&&x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return r}return null}
setInterval(function(){try{
var g=typeof G!=='undefined'?G:null;if(!g||g.state!=='play'||!g.data)return;var d=g.data,rs=d.rooms||[],ex=d.exit,sp=d.spawn;if(!rs.length||!ex||!sp)return;var er=roomAt(ex.x,ex.y,rs);if(!er)return;var es=Array.isArray(g.enemies)?g.enemies:(g.enemies&&g.enemies.children&&g.enemies.children.entries||[]);var lv=(g.level===undefined||g.level===null)?0:g.level;
for(var i=0;i<es.length;i++){var e=es[i];if(!e||e.type!=='watcher'||e.dead||e.__v22hMoved===lv)continue;var ws=e.watcherState;if(ws!==undefined&&ws!=='spawn'&&ws!=='idle')continue;var s=e.sprite||{},x=typeof s.x==='number'?s.x:e.x,y=typeof s.y==='number'?s.y:e.y;if(!roomAt(x,y,rs))continue;if(roomAt(x,y,rs)!==er)continue;var sr=roomAt(sp.x,sp.y,rs),r,t;if(sr&&sr!==er){r=sr;t={x:r.x+r.w/2+120,y:r.y+r.h/2}}else{r=rs[0];if(!r)continue;t={x:r.x+r.w/2,y:r.y+r.h/2}}e.x=t.x;e.y=t.y;if(e.sprite){e.sprite.x=t.x;e.sprite.y=t.y;if(e.sprite.body&&typeof e.sprite.body.reset==='function')e.sprite.body.reset(t.x,t.y)}e.__v22hMoved=lv}
}catch(_){}},500);
document.addEventListener('keydown',function(ev){try{var p=document.getElementById('settingsPanel');if(!p)return;var cd=window.getComputedStyle?getComputedStyle(p).display:p.style.display;if(p.style.display==='none'||cd==='none')return;var k=ev.key;if(k==='Escape'||ev.keyCode===27)return;var kb=p.querySelectorAll('.keyBtn');for(var i=0;i<kb.length;i++)if((kb[i].textContent||'').indexOf('按任意键')>-1)return;var t=ev.target,tag=t&&t.tagName?t.tagName.toLowerCase():'';if(tag==='input'||tag==='select'||tag==='textarea')return;ev.stopPropagation()}catch(_){}},true);
}catch(_){}})();
/* ===== v22j1.js V22.2 ===== */
(function(){
try{
var c=document.getElementById('v22fxCanvas');
if(!c){c=document.createElement('canvas');c.id='v22fxCanvas';(document.body||document.documentElement).appendChild(c);}
c.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:55;pointer-events:none;';
var ctx=c.getContext('2d');
var P=window.__fxParts=[];
var W=0,H=0,curDPR=0,lastQ='';
function sv(){return (window.__settings&&window.__settings.video)||{};}
window.__fxLevel=function(){
var s=sv();
if(s.quality==='流畅'||s.particles===false)return 0;
var p=s.particles;
var m=(p==='低'?0.18:p==='中'?0.4:p==='高'?0.8:(typeof p==='number'?p:0.4));
var q=s.quality;
return m*(q==='极致'?1.6:q==='精致'?1.2:1);
};
window.__fxCap=function(){
var lv=window.__fxLevel();if(lv<=0)return 0;
var q=sv().quality;
var cap=q==='极致'?420:q==='精致'?280:180; /*主次:总量再降*/
if(sv().particles==='低')cap=Math.floor(cap*0.6);
return cap;
};
window.__fxCount=function(){return P.length;};
function tDPR(){var q=sv().quality;return q==='极致'?1.5:q==='精致'?1.25:1;}
function resize(){
lastQ=sv().quality;curDPR=tDPR();
W=window.innerWidth||1;H=window.innerHeight||1;
c.width=Math.max(1,Math.round(W*curDPR));
c.height=Math.max(1,Math.round(H*curDPR));
ctx.setTransform(curDPR,0,0,curDPR,0,0);
}
resize();
window.addEventListener('resize',resize);
window.addEventListener('orientationchange',function(){setTimeout(resize,250);});
function mk(x,y,type,size,hue,vx,vy,g,life,tier){
tier=tier||2;
var af=tier===1?1:tier===2?0.55:0.16;
var sf=tier===1?1.35:tier===2?0.9:0.55;
P.push({x:x,y:y,vx:vx,vy:vy,g:g||0,type:type,size:size*sf,hue:hue,life:life,max:life,tier:tier,a:(0.75+Math.random()*0.25)*af,rot:Math.random()*6.2832,vr:(Math.random()-0.5)*8});
}
function huePick(hu){
if(hu==='rainbow')return Math.random()*360; /*彩虹仅通关*/
if(typeof hu==='number')return (hu+360*4)%360+(Math.random()*16-8);
var r=Math.random();return (r<0.62?174:r<0.85?38:45)+(Math.random()*16-8); /*能源青/橙/金*/
}
window.__fxBurst=function(x,y,o){
if(x&&typeof x==='object'){o=x;x=o.x;y=o.y;}o=o||{};if(x==null)x=W/2;if(y==null)y=H/2;
var lv=window.__fxLevel();if(lv<=0)return 0;
var cap=window.__fxCap();
var tier=o.tier||2;var tm=tier===1?0.7:tier===2?0.4:0.18;var n=Math.round((o.n||30)*lv*tm);if(n>130)n=130;if(n<1)n=1;
var made=0;
var types=(o.types&&o.types.length)?o.types:['dot','star','spark'];
var ang=(o.angle!==undefined)?o.angle:(o.up?-Math.PI/2:Math.random()*6.2832);
var spread=(o.spread!==undefined)?o.spread:6.2832;
var sp=o.speed||140;
var sz=(o.size||3)*1.15;
var grav=(o.grav!==undefined)?o.grav:60;
for(var i=0;i<n&&P.length<cap;i++){
var t=types[(Math.random()*types.length)|0];
var a=ang+(Math.random()-0.5)*spread;
var s2=sp*(0.4+Math.random()*0.9);
mk(x,y,t,sz*(0.6+Math.random()*0.8),huePick(o.hue),Math.cos(a)*s2,Math.sin(a)*s2-(o.up||0),grav,0.7+Math.random()*0.9,tier);
made++;
}
if(o.ring&&P.length<cap){mk(x,y,'ring',sz*2.4,huePick(o.hue),0,0,0,0.6,1);made++;}
return made;
};
window.__fxRain=function(n,rainbow){
var lv=window.__fxLevel();if(lv<=0)return 0;
var cap=window.__fxCap();
var t=Math.min(110,Math.round((n||60)*Math.min(lv,1.2)*0.65));
var made=0;
for(var i=0;i<t&&P.length<cap;i++){
mk(Math.random()*W,-20-Math.random()*120,'confetti',3.4+Math.random()*3,rainbow?Math.random()*360:huePick(),(Math.random()-0.5)*50,80+Math.random()*130,25,3+Math.random()*2.5,1);
made++;
}
return made;
};
var menuVis=false,lastMC=0;
function chkMenu(now){
if(now-lastMC<500)return;
lastMC=now;
var el=document.getElementById('menu');var v=false;
if(el){var cs=getComputedStyle(el);v=cs.display!=='none'&&cs.visibility!=='hidden';}
menuVis=v;
}
var perf=window.__fxPerf={emaMs:16,ambientFactor:1};
var last=0,ema=16,af=1;
function frame(now){
requestAnimationFrame(frame);
if(!last){last=now;return;}
var dtms=now-last;last=now;
ema=ema*0.9+Math.min(dtms,200)*0.1;
if(ema>36)af=0.2;else if(ema>26)af=0.45;else if(ema<19)af=1;
perf.emaMs=ema;perf.ambientFactor=af;
var q=sv().quality;
if(q!==lastQ||curDPR!==tDPR())resize();
if(document.hidden)return;
var lv=window.__fxLevel();
var cap=window.__fxCap();
var dt=Math.min(dtms/1000,0.05);
if(lv>0){
chkMenu(now);
var allow=P.length<cap*0.35;
if(menuVis&&allow){
if(Math.random()<0.022*lv*af)mk(Math.random()*W,H+10,'dot',1.5+Math.random(),174,(Math.random()-0.5)*8,-(14+Math.random()*26),-6,3+Math.random()*3,3);
if(Math.random()<0.008*lv*af)mk(Math.random()*W,H*0.35+Math.random()*H*0.55,'spark',1.4,38,(Math.random()-0.5)*40,-(20+Math.random()*40),40,0.8+Math.random()*0.5,3);
if(Math.random()<0.0004*lv*af)mk(Math.random()*W,-10,'spark',1.8,174,130+Math.random()*90,210+Math.random()*110,0,2.5,3);
}else if(!menuVis&&allow){
var G=window.G;
var A=(G&&typeof G.aimAngle==='number')?G.aimAngle:Math.random()*6.2832;
if(Math.random()<0.045*lv*af){
var d=40+Math.random()*Math.min(W,H)*0.4;
mk(W/2+Math.cos(A)*d,H/2+Math.sin(A)*d,'dot',1.3+Math.random(),174,(Math.random()-0.5)*10,(Math.random()-0.5)*10,0,1.2+Math.random()*1.2,3);
}
}
}
if(P.length===0&&lv===0)return;
ctx.clearRect(0,0,W,H);
ctx.shadowBlur=0;
var drag=1-1.1*dt;
for(var i=P.length-1;i>=0;i--){
var p=P[i];
p.life-=dt;
if(p.life<=0||p.y>H+80||p.y<-180||p.x<-100||p.x>W+100){P[i]=P[P.length-1];P.pop();continue;}
p.vy+=p.g*dt;
p.x+=p.vx*dt;p.y+=p.vy*dt;
p.vx*=drag;
p.rot+=p.vr*dt;
}
if(P.length===0)return;
var q2=sv().quality;
var allowBlur=(q2==='精致'||q2==='极致')&&P.length<160;
ctx.globalCompositeOperation='lighter';
for(var _tier=3;_tier>=1;_tier--)for(i=0;i<P.length;i++){
p=P[i];
if(p.type==='confetti'||(p.tier||2)!==_tier)continue;
var k=p.life/p.max;
var al=p.a*(k<0.3?k/0.3:1);
ctx.globalAlpha=al;
var bl=(allowBlur&&(p.type==='star'||p.type==='ring'))?10:0;
if(bl!==ctx.shadowBlur)ctx.shadowBlur=bl;
var col='hsl('+p.hue.toFixed(0)+','+((p.tier||2)===3?35:95)+'%,'+((p.tier||2)===1?62:55+(1-k)*8).toFixed(0)+'%)';
if(p.type==='ring'){
ctx.strokeStyle=col;ctx.lineWidth=2;
ctx.beginPath();ctx.arc(p.x,p.y,p.size*(1+(1-k)*3),0,6.2832);ctx.stroke();
}else if(p.type==='star'){
ctx.fillStyle=col;
ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,6.2832);ctx.fill();
ctx.strokeStyle=col;ctx.lineWidth=1;
ctx.beginPath();
ctx.moveTo(p.x-p.size*2,p.y);ctx.lineTo(p.x+p.size*2,p.y);
ctx.moveTo(p.x,p.y-p.size*2);ctx.lineTo(p.x,p.y+p.size*2);
ctx.stroke();
}else if(p.type==='spark'){
ctx.strokeStyle=col;ctx.lineWidth=Math.max(1,p.size*0.5);
ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*0.03,p.y-p.vy*0.03);ctx.stroke();
}else{
ctx.fillStyle=col;
ctx.globalAlpha=al*0.3;
ctx.beginPath();ctx.arc(p.x,p.y,p.size*2.2,0,6.2832);ctx.fill();
ctx.globalAlpha=al;
ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,6.2832);ctx.fill();
ctx.globalAlpha=al*0.9;
ctx.fillStyle='#fff';
ctx.beginPath();ctx.arc(p.x,p.y,p.size*0.45,0,6.2832);ctx.fill();
}
}
ctx.globalCompositeOperation='source-over';
ctx.shadowBlur=0;
for(i=0;i<P.length;i++){
p=P[i];
if(p.type!=='confetti')continue;
var k2=p.life/p.max;
ctx.globalAlpha=Math.min(1,k2*2);
ctx.save();
ctx.translate(p.x,p.y);
ctx.rotate(p.rot);
ctx.fillStyle='hsl('+p.hue.toFixed(0)+',90%,60%)';
ctx.fillRect(-p.size,-p.size*0.5,p.size*2,p.size);
ctx.restore();
}
ctx.globalAlpha=1;
}
requestAnimationFrame(frame);
}catch(e){if(window.console&&console.warn)console.warn('[fx] engine disabled:',e);}
})();
/* ===== v22i2.js V22.2 ===== */
(function(){try{if(window.__fxHookSeg2)return;window.__fxHookSeg2=1;
function G(){return window.G||null}
function playerXY(){try{var g=G();if(!g)return[window.innerWidth/2,window.innerHeight/2];var c=document.querySelector('canvas:not(#v22fxCanvas)');if(!c)return[window.innerWidth/2,window.innerHeight/2];var r=c.getBoundingClientRect();var cam=g.scene&&g.scene.cameras&&g.scene.cameras.main;var sx=0,sy=0;if(cam){sx=cam.scrollX||0;sy=cam.scrollY||0}var k=r.width/((cam&&cam.width)||r.width||r.width||1);var x=(g.px-sx)*k+r.left;var y=(g.py-sy)*k+r.top;if(!isFinite(x)||!isFinite(y))return[window.innerWidth/2,window.innerHeight/2];return[x,y]}catch(e){return[window.innerWidth/2,window.innerHeight/2]}}
function aim(){try{var g=G();if(g&&typeof g.aimAngle==='number')return g.aimAngle}catch(e){}return 0}
function B(x,y,o){try{window.__fxBurst&&window.__fxBurst(x,y,o)}catch(e){}}
function R(n,rb){try{window.__fxRain&&window.__fxRain(n,rb)}catch(e){}}
function lvl(){try{window.__fxLevel&&window.__fxLevel()}catch(e){}}
var map={
shoot:function(x,y){var a=aim();B(x,y,{n:22,tier:2,hue:174,speed:420,size:4,types:['spark','dot'],angle:a,spread:.45})},
pulse:function(x,y){B(x,y,{n:52,tier:1,hue:174,speed:380,size:7,types:['star','spark']});B(x,y,{ring:1,hue:174})},
blade:function(x,y){var a=aim();[0,1].forEach(function(w,i){setTimeout(function(){for(var t=-0.9;t<=0.9;t+=0.45){var ang=a+t;B(x+Math.cos(ang)*(30+i*14),y+Math.sin(ang)*(30+i*14),{n:5,tier:2,hue:174,speed:160+i*60,size:4,types:['spark','dot'],angle:ang,spread:.25})}},i*60)})},
hurt:function(x,y){B(x,y,{n:38,tier:1,hue:352,speed:300,size:7,types:['star','spark']});B(x,y,{ring:1,hue:352})},
kill:function(x,y){B(x,y,{n:58,tier:1,hue:38,speed:420,size:7,types:['dot','star','spark']});B(x,y,{ring:1,hue:45});B(x,y,{n:26,tier:1,hue:45,speed:300,size:6,types:['confetti'],up:260,grav:500})},
die:function(x,y){B(x,y,{n:58,tier:1,hue:352,speed:420,size:7,types:['dot','star']});B(x,y,{ring:1,hue:352})},
pick:function(x,y){B(x,y,{n:46,tier:1,hue:45,speed:300,size:7,types:['confetti','star'],up:280,grav:500});B(x,y,{ring:1,hue:45})},
charge:function(x,y){for(var i=0;i<3;i++){setTimeout(function(){var p=playerXY();B(p[0]+(Math.random()*24-12),p[1]+36-i*20,{n:7,tier:2,hue:174,speed:110,size:4,types:['dot'],up:170,grav:-60})},i*70)}},
save:function(x,y){B(x,y,{n:44,tier:1,hue:174,speed:320,size:7,types:['star'],up:300,grav:220});B(x,y,{ring:1,hue:174});lvl()},
power:function(x,y){B(x,y,{n:44,tier:1,hue:45,speed:320,size:7,types:['star'],up:300,grav:220});B(x,y,{ring:1,hue:45});lvl()},
shield:function(x,y){B(x,y,{n:24,tier:2,hue:174,speed:240,size:5,types:['star']});B(x,y,{ring:1,hue:174})},
clear:function(x,y){R(70);[0,1].forEach(function(i){setTimeout(function(){B(x,y,{n:44,tier:1,hue:45,speed:380+i*70,size:7,types:['confetti','star']})},i*140)})},
win:function(x,y){R(150,true);[0,1,2].forEach(function(i){setTimeout(function(){B(x,y,{n:52,tier:1,hue:'rainbow',speed:380+i*60,size:7,types:['confetti','star','spark']})},i*200)})},
over:function(x,y){B(x,y,{n:36,tier:1,hue:352,speed:240,size:6,types:['dot','star']})},
click:function(x,y){B(x,y,{n:8,tier:3,hue:174,speed:140,size:3,types:['dot']})},
empty:function(x,y){B(x,y,{n:6,tier:3,hue:38,speed:100,size:3,types:['dot']})},
deny:function(x,y){B(x,y,{n:6,tier:3,hue:38,speed:100,size:3,types:['dot']})}
};
function wrapSfx(){try{if(window.__fxWrapped&&window.__fxWrapped.__done)return;if(typeof window.sfx!=='function')return;var orig=window.sfx;window.__fxWrapped={__done:1};window.sfx=function(name){try{orig.apply(this,arguments)}catch(e){}try{var key=String(name||'').toLowerCase().replace(/[^a-z]/g,'');var fn=map[key];if(!fn){for(var k in map){if(key.indexOf(k)>=0){fn=map[k];break}}}if(fn){var p=playerXY();fn(p[0],p[1])}}catch(e){}return undefined}}catch(e){}}
var sfxTimer=setInterval(function(){try{wrapSfx();if(window.__fxWrapped&&window.__fxWrapped.__done)clearInterval(sfxTimer)}catch(e){}},300);
var lastHover=0;
document.addEventListener('mouseover',function(e){try{var t=e.target;if(!t||!t.closest)return;if(!t.closest('#menu button,.menuBtns button'))return;var now=Date.now();if(now-lastHover<130)return;lastHover=now;var r=t.getBoundingClientRect();var x=r.left+r.width/2,y=r.top+r.height/2;B(x,y,{n:10,tier:3,hue:174,speed:110,size:3,types:['dot']})}catch(err){}},true);
document.addEventListener('click',function(e){try{var t=e.target;if(!t||!t.closest)return;var r;if(t.closest('.skinBtn')){r=t.getBoundingClientRect();B(r.left+r.width/2,r.top+r.height/2,{n:28,tier:2,hue:45,speed:220,size:5,types:['star','dot']});return}if(t.closest('#menu button,.menuBtns button')){r=t.getBoundingClientRect();var x=r.left+r.width/2,y=r.top+r.height/2;B(x,y,{n:24,tier:2,hue:174,speed:220,size:5,types:['star','spark']})}}catch(err){}},true);
var lastSkin='';var skinTimer=setInterval(function(){try{var menu=document.getElementById('menu');var vis=menu&&(menu.offsetParent!==null||getComputedStyle(menu).display!=='none');var el=document.getElementById('menuSkinName');if(!vis||!el)return;var txt=el.textContent||'';if(txt&&txt!==lastSkin){lastSkin=txt;var r=el.getBoundingClientRect();var x=r.left+r.width/2,y=r.top+r.height/2;B(x,y,{n:20,tier:3,hue:174,speed:160,size:4,types:['dot','star']})}}catch(e){}},500);
var ambTimer=setInterval(function(){try{var g=G();if(!g)return;var st=String(g.state||'').toLowerCase();var playing=st==='play'||st==='playing';var charging=!!g.charging||st.indexOf('charge')>=0;if(!playing&&!charging)return;var p=playerXY();if(charging){B(p[0]+(Math.random()*20-10),p[1]+28,{n:6,tier:2,hue:174,speed:100,size:4,types:['dot'],up:160,grav:-50})}if(playing&&Math.random()<0.25){B(p[0]+(Math.random()*44-22),p[1]+(Math.random()*44-22),{n:5,tier:3,hue:174,speed:60,size:2.5,types:['dot']})}}catch(e){}},600);
}catch(e){}})();
/* ===== v22i3.js V22.2 ===== */
(function(){try{
var PAL={cyan:174,orange:38,red:352,gold:45};
window.__fxPalette=PAL;
var W=[[PAL.cyan,0.55],[PAL.orange,0.25],[PAL.red,0.12],[PAL.gold,0.08]];
function wrap(h){return ((h%360)+360)%360;}
function jit(){return Math.random()*20-10;}
function keep(h){return (h>=160&&h<=195)||(h>=22&&h<=58)||(h>=338&&h<=360)||(h>=0&&h<=12);}
function pick(){var r=Math.random(),a=0;for(var i=0;i<W.length;i++){a+=W[i][1];if(r<=a)return wrap(W[i][0]+jit());}return PAL.cyan;}
if(!window.__fxPalScan){window.__fxPalScan=setInterval(function(){try{
var ps=window.__fxParts;if(!ps||!ps.length)return;
for(var i=0;i<ps.length;i++){var p=ps[i];if(!p||p.__pal)continue;p.__pal=1;
var h=(typeof p.hue==='number')?wrap(p.hue):PAL.cyan;
p.hue=keep(h)?h:(Math.random()<0.8?pick():h);
if(p.color&&p.hue!==h){try{p.color='';}catch(e){}}
}
}catch(e){}},40);}
function menuVisible(){try{
var el=document.querySelector('#menu,.menu,#mainMenu,[data-menu],.main-menu');
if(!el)return false;var s=window.getComputedStyle(el);
return s.display!=='none'&&s.visibility!=='hidden'&&parseFloat(s.opacity||'1')>0.05&&el.getClientRects().length>0;
}catch(e){return false;}}
function pos(menu){var w=window.innerWidth,h=window.innerHeight;
if(menu)return{x:Math.random()*w,y:Math.random()*h};
return{x:w*0.5+(Math.random()-0.5)*w*0.34,y:h*0.5+(Math.random()-0.5)*h*0.3};}
function fire(hue,p){try{
if(typeof window.__fxBurst!=='function')return;
var q=pos(p);
window.__fxBurst({n:10,x:q.x,y:q.y,hue:hue,speed:260,size:2,types:['spark','dot']});
}catch(e){}}
if(!window.__fxSpark){window.__fxSpark=setInterval(function(){try{
if(typeof window.__fxLevel!=='function')return;
var lv=window.__fxLevel();if(!(lv>0))return;
var m=menuVisible();
fire(PAL.cyan,m);
if(lv>2&&Math.random()<0.35){try{
var w=window.innerWidth,h=window.innerHeight,x=w*0.5+(Math.random()-0.5)*w*(m?0.9:0.22);
var y=h*0.5+(Math.random()-0.5)*h*(m?0.9:0.22);
if(typeof window.__fxBurst==='function'){
window.__fxBurst({n:10,x:m?Math.random()*w:x,y:m?Math.random()*h:y,hue:PAL.orange,speed:260,size:2,types:['spark','dot']});}
}catch(e){}}
}catch(e){}},900);}
}catch(e){}})();
/* ===== v22j2.js V22.2 ===== */
(function(){
'use strict';
/* ===== 《余电》性能优化附加段 ===== */
var STEPS=[{k:'q',from:'极致',to:'精致'},{k:'q',from:'精致',to:'标准'},{k:'p',from:'高',to:'中'},{k:'p',from:'中',to:'低'},{k:'q',from:'标准',to:'流畅'}];
var now=function(){try{return Date.now();}catch(e){return 0;}};
var state={fps:0,steps:0,lastStepAt:0};
try{window.__perfState=state;}catch(e){}
var lowStreak=0;

function vid(){try{var s=window.__settings||{};return s.video||null;}catch(e){return null;}}
function autoOn(){try{var v=vid();return !v||v.autoPerf!==false;}catch(e){return true;}}
function cur(){try{var v=vid()||{};var q=v.quality||'标准';var p=v.particles||'中';return {q:String(q),p:String(p)};}catch(e){return {q:'标准',p:'中'};}}
function nextStep(){try{var c=cur();for(var i=0;i<STEPS.length;i++){var st=STEPS[i];if(st.k==='q'){if(c.q===st.from)return st;}else{if(c.p===st.from)return st;}}return null;}catch(e){return null;}}
function apply(st){
  try{
    var v=vid();if(!v||!st)return false;
    if(st.k==='q')v.quality=st.to;else v.particles=st.to;
    state.steps++;state.lastStepAt=now();lowStreak=0;
    try{if(typeof window.__saveSettings==='function')window.__saveSettings();}catch(e){}
    try{if(typeof window.__applySettings==='function')window.__applySettings();}catch(e){}
    try{if(typeof window.setHint==='function')window.setHint('已自动降低画质保流畅');}catch(e){}
    return true;
  }catch(e){return false;}
}
function judge(fps,bypass){
  try{
    var f=Number(fps);if(!isFinite(f))f=0;
    state.fps=Math.round(f);
    if(!autoOn())return false;
    if(!bypass&&state.lastStepAt&&(now()-state.lastStepAt)<4000)return false;
    if(f<24){var a=nextStep();return a?apply(a):false;}
    if(f<42){
      lowStreak++;
      if(lowStreak<2)return false;
      lowStreak=0;
      var b=nextStep();return b?apply(b):false;
    }
    lowStreak=0;
    return false;
  }catch(e){return false;}
}

/* 独立 rAF 帧率监测（不依赖显示FPS设置） */
try{
  (function(){
    var frames=0,t0=now();
    function loop(){
      try{
        var t=now();
        var hid=false;
        try{hid=!!document.hidden;}catch(e){}
        if(hid){frames=0;t0=t;}
        else{
          frames++;
          if(t0>0&&(t-t0)>=600){
            judge(frames*1000/(t-t0),false);
            frames=0;t0=t;
          }else if(t0<=0){t0=t;}
        }
      }catch(e){}
      try{requestAnimationFrame(loop);}catch(e){}
    }
    try{requestAnimationFrame(loop);}catch(e){}
  })();
}catch(e){}

/* QA 注入入口：绕过冷却，保留连续2窗逻辑，fps<24 立即降 */
try{
  window.__perfCheck=function(f){
    try{return judge(typeof f==='number'?f:0,true);}catch(e){return false;}
  };
}catch(e){}

/* 首页减量：dust 子 span 裁剪到最多 12 个 */
try{
  var dust=document.getElementById?document.getElementById('v22fdust'):null;
  if(dust&&dust.querySelectorAll){
    var sp=dust.querySelectorAll('span');
    for(var i=12;i<sp.length;i++){
      try{var n=sp[i];if(n&&n.parentNode)n.parentNode.removeChild(n);}catch(e){}
    }
  }
}catch(e){}

/* 首页减量：beam 标准画质降低重绘频率感 */
try{
  var beam=document.getElementById?document.getElementById('v22fbeam'):null;
  var vv=vid();
  if(beam&&beam.style&&vv&&String(vv.quality)==='标准'){beam.style.animationDuration='7s';}
}catch(e){}

/* 调色扫描降频：直接停掉 */
try{
  if(window.__fxPalScan){try{clearInterval(window.__fxPalScan);}catch(e){}window.__fxPalScan=null;}
}catch(e){}

/* spark：改为 2200ms 一次、35% 概率、菜单可见且 fxLevel>0 时小 burst */
try{
  if(window.__fxSpark){try{clearInterval(window.__fxSpark);}catch(e){}window.__fxSpark=null;}
  if(typeof window.__fxBurst==='function'){
    window.__fxSpark=setInterval(function(){
      try{
        if(Math.random()>0.18)return;
        var hidden=false;
        try{
          var m=document.querySelector('#menu,.menu,#v22fmenu,[data-menu]');
          if(m&&window.getComputedStyle){
            var cs=window.getComputedStyle(m);
            if(cs&&(cs.display==='none'||cs.visibility==='hidden'||cs.opacity==='0'||cs.opacity==='0.0'))hidden=true;
            var r=m.getBoundingClientRect?m.getBoundingClientRect():null;
            if(r&&(r.width<=0||r.height<=0))hidden=true;
          }
        }catch(e){}
        if(hidden)return;
        var lv=false;
        try{lv=!!(window.__fxLevel&&window.__fxLevel()>0);}catch(e){lv=false;}
        if(!lv)return;
        var W=window.innerWidth||0,H=window.innerHeight||0;
        window.__fxBurst(W*Math.random(),H*Math.random(),{n:6,tier:3,hue:174,speed:140,size:2,types:['dot']});
      }catch(e){}
    },4200);
  }
}catch(e){}
})();
/* ===== v22k.js V22.2 ===== */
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
/* ===== v22l1.js V22.2 ===== */
(function(){try{var P=function(ctx,rows,pal,cell){ctx.imageSmoothingEnabled=false;for(var y=0;y<rows.length;y++){var r=rows[y];for(var x=0;x<r.length;x++){var c=r[x];if(c==='.')continue;var col=pal[c]||'#000';ctx.fillStyle=col;ctx.fillRect(x*cell,y*cell,cell,cell);}}};
var hex2rgb=function(h){h=h.replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];return[parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)];};
var rgb2hex=function(r,g,b){var f=function(v){v=Math.max(0,Math.min(255,Math.round(v)));return(v<16?'0':'')+v.toString(16);};return'#'+f(r)+f(g)+f(b);};
var mix=function(a,b,t){var A=hex2rgb(a),B=hex2rgb(b);return rgb2hex(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t);};
var OUT='#1a1220';
var robot=['....................','.......OOOOOO.......','......OBBBBBBO......','.....OBBBBBBBBO.....','.....OBVVVVVVBO.....','.....OBVLwLwVBO.....','.....OBVVVVVVBO.....','......OBBBBBBO......','.......OHHHHO.......','......OAAAAAAO......','.....OABAAAAAAO.....','.....OABAAAAAAO.....','.....OABAAAAAAO.....','......OAAAAAAO......','......OBBBBBBO......','.......OBBBBO.......','......OOBBBBO.......','.....OOBBBBBBOO.....','.....OBBO..OBBO.....','.....OOOO..OOOO.....'];
var palBase={O:OUT,B:'#3d8fd1',V:'#1f2a44',L:'#ffe24a',w:'#fff',H:'#e84a5f',A:'#e84a5f'};
var decos=[
function(){},
function(ctx){ctx.fillStyle='#e23b3b';ctx.fillRect(8,0,2,2);ctx.fillRect(6,1,6,1);ctx.fillRect(5,2,2,1);ctx.fillStyle='#fff';ctx.fillRect(9,0,1,1);},
function(ctx){ctx.fillStyle='#c98a4b';ctx.fillRect(5,0,10,2);ctx.fillRect(3,2,14,1);ctx.fillStyle='#7c5228';ctx.fillRect(3,3,14,1);},
function(ctx){ctx.fillStyle='#ffe98a';ctx.fillRect(15,2,2,2);ctx.fillRect(16,4,1,1);ctx.fillStyle='#fff6c0';ctx.fillRect(15,2,1,1);},
function(ctx){ctx.fillStyle='#ffcf3f';ctx.fillRect(2,6,3,3);ctx.fillRect(15,6,3,3);ctx.fillStyle='#fff2b0';ctx.fillRect(2,6,1,1);ctx.fillRect(17,6,1,1);},
function(ctx){ctx.fillStyle='#ff9f4a';ctx.fillRect(4,0,3,3);ctx.fillRect(13,0,3,3);ctx.fillStyle='#ffd7a8';ctx.fillRect(5,1,1,1);ctx.fillRect(14,1,1,1);},
function(ctx){ctx.strokeStyle='#9fe8ff';ctx.lineWidth=1;ctx.beginPath();ctx.arc(10,8,7,0,6.283);ctx.stroke();ctx.fillStyle='#d8f7ff';ctx.fillRect(2,7,1,1);ctx.fillRect(17,9,1,1);},
function(ctx){ctx.fillStyle='#e83f5a';ctx.fillRect(6,5,8,1);ctx.fillStyle='#8a2030';ctx.fillRect(14,5,2,1);},
function(ctx){ctx.fillStyle='#2b2b3d';ctx.fillRect(4,0,12,3);ctx.fillRect(2,2,16,1);ctx.fillStyle='#d83b3b';ctx.fillRect(4,3,12,1);ctx.fillStyle='#111';ctx.fillRect(6,9,5,3);ctx.fillStyle='#fff';ctx.fillRect(13,12,1,1);},
function(ctx){ctx.fillStyle='#6a3fd6';ctx.fillRect(9,0,2,3);ctx.fillRect(6,3,8,2);ctx.fillStyle='#b58cff';ctx.fillRect(9,0,1,1);},
function(ctx){var cs=['#ff4a4a','#ffb14a','#ffe24a','#5ce06a','#4aa8ff','#b56aff'];for(var i=0;i<6;i++){ctx.fillStyle=cs[i];ctx.fillRect(3,2+i*2,14,1);}},
function(ctx){ctx.strokeStyle='#00ffd5';ctx.lineWidth=2;ctx.beginPath();ctx.arc(10,8,7,0,6.283);ctx.stroke();ctx.strokeStyle='#ff2fd5';ctx.lineWidth=1;ctx.beginPath();ctx.arc(10,8,5,0,6.283);ctx.stroke();},
function(ctx){ctx.fillStyle='#ffb7d0';ctx.fillRect(5,1,2,2);ctx.fillRect(13,2,2,2);ctx.fillRect(8,4,2,1);ctx.fillStyle='#fff0f6';ctx.fillRect(5,1,1,1);ctx.fillRect(13,2,1,1);},
function(ctx){ctx.fillStyle='#3fd0e0';ctx.fillRect(2,1,3,3);ctx.fillRect(15,1,3,3);ctx.fillStyle='#a8f2fa';ctx.fillRect(3,2,1,1);ctx.fillRect(16,2,1,1);},
function(ctx){ctx.fillStyle='#ff5a1e';ctx.fillRect(6,13,2,2);ctx.fillRect(12,11,2,3);ctx.fillRect(9,16,2,1);ctx.fillStyle='#ffbe3f';ctx.fillRect(7,14,1,1);ctx.fillRect(13,12,1,1);},
function(ctx){ctx.strokeStyle='#4dffd2';ctx.lineWidth=2;ctx.beginPath();ctx.arc(10,7,7,3.5,5.6);ctx.stroke();ctx.strokeStyle='#8a6bff';ctx.beginPath();ctx.arc(10,7,5,3.6,5.5);ctx.stroke();},
function(ctx){ctx.fillStyle='#ff9ad9';ctx.fillRect(5,0,3,3);ctx.fillRect(12,0,3,3);ctx.fillStyle='#ffe7c9';ctx.fillRect(6,1,1,1);ctx.fillRect(13,1,1,1);},
function(ctx){ctx.fillStyle='#ffd83f';ctx.fillRect(8,0,2,2);ctx.fillRect(6,1,6,1);ctx.fillStyle='#fff2c0';ctx.fillRect(9,0,1,1);ctx.fillRect(5,6,2,2);ctx.fillRect(13,6,2,2);},
function(ctx){ctx.fillStyle='#7a4dff';ctx.fillRect(3,3,2,2);ctx.fillRect(15,5,2,2);ctx.fillRect(6,15,2,2);ctx.fillStyle='#ff7ad9';ctx.fillRect(12,13,1,1);ctx.fillRect(4,10,1,1);}
];
var txt=['..OOOOOOOOOOOOOO....','..OBBBBBBBBBBBBO....','..OBVVVVVVVVVBO....','..OBVlVlVVlVlBO....','..OBVVVVVVVVVVBO....','..OBBBBBBBBBBBBO....','..OAAAAAAAAAAAO....','..OABAAAAAAAAAAO....','..OABAAAAAAAAAAO....','..OAAAAAAAAAAAAO....','...OBBBBBBBBBO.....','...OBBBBBBBBBO.....','....OOO..OOO.......','....OBO..OBO.......','....OOO..OOO.......'];
var skins=window.SKINS||[];if(!skins.length){skins=[];var defaults=['#3d8fd1','#e84a5f','#ffe24a','#5ce06a','#b56aff'];for(var si=0;si<20;si++){var d={name:'skin'+si};d.body=defaults[si%5];d.accent=defaults[(si+1)%5];d.light=defaults[(si+2)%5];d.c1=defaults[(si+3)%5];d.c2=defaults[(si+4)%5];skins.push(d);}}
var makePlayer=function(i){var cvs=document.createElement('canvas');cvs.width=40;cvs.height=40;var ctx=cvs.getContext('2d');var s=skins[i]||{};var body=s.body||'#3d8fd1',accent=s.accent||'#e84a5f',light=s.light||'#ffe24a',c1=s.c1||'#5ce06a',c2=s.c2||'#b56aff';var pal={O:OUT,B:body,V:'#1f2a44',L:light,w:'#ffffff',H:accent,A:accent};try{P(ctx,robot,pal,2);}catch(e){}try{P(ctx,txt,pal,2);}catch(e){}try{if(decos[i]){ctx.save();ctx.scale(2,2);decos[i](ctx,2,pal);ctx.restore();}}catch(e){}return cvs;};
var enemyDefs={
enemy_chaser:[['.................','......OOOOO......','.....ORRRRRO.....','....ORRRRRRRO....','....ORRlRRlRO....','....ORRRRRRRO....','....ORRRRRRRO....','.....ORRRRRO.....','....OORRRRROO....','...OOORRRRROOO...','..OORORRRRROORO..','..OROO.RRRO.ORO..','..O.O..RRO...O...','.......RRR.......','......ORRRO......','.....OO...OO.....','.................','.................'],{O:OUT,R:'#e83a4a',l:'#ffd84a',R2:'#ff6a6a'}],
enemy_patrol:[['.................','..O...........O..','..OO.........OO..','...OOPPPPPPOP O..','....OPPPPPPPO....','....OPPwPwPPO....','....OPPPPPP O....','....OPPPPPPPO....','.....OPPPPPO.....','.....OPPPPPO.....','.....OOPPPOO.....','......OPPO.......','.....OOPPOO......','....OPPO.OPPO....','...OPO....OPO....','...OO......OO....','.................','.................'],{O:OUT,P:'#9a4fe0',w:'#ffffff'}],
enemy_lightshy:[['.................','......OOOOO......','.....OCCCCCO.....','....OCCCCCCCO....','....OCwwwCCCO....','....OCwBwCCCO....','....OCwwwCCCO....','....OCCCCCCCO....','....OCCCCCCCO....','.....OCmCCCO.....','......OCCCO......','......OCCCO......','.....OOCCOO......','.....O....O......','.................','.................','.................','.................'],{O:OUT,C:'#3fd0e0',w:'#ffffff',B:'#1a3a4a',m:'#1a8a9a'}],
enemy_spitter:[['.................','......OOOOO......','.....OGGGGGG.....','....OGGGGGGGG....','....OGGGGGGGG....','....OGkwGGkwGG...','....OGGGGGGGG....','....OGmmmmmmG....','....OGmGGGmG.....','.....OGGGGGG.....','......OGGGO......','......OGGGO......','.....OOGGOO......','.....OGG.GG......','.....OO..OO......','.................','.................','.................'],{O:OUT,G:'#4ed05a',w:'#ffffff',k:'#1a4a2a',m:'#2a8a3a'}],
enemy_dasher:[['.................','........OO.......','.......OOOO......','.......OOOO......','......OOOaOO.....','.....OOOOaOO.....','.....OOaOOaOO....','....OOOOaOOOO....','....OOaOOOOaOO...','...OOOOaOOOOOO...','...OaOOOOOOOOO...','..OOOOOOOOOOOOO..','..OOOOOOOOOOOOO..','.................','.................','.................','.................','.................'],{O:OUT,a:'#ff8a2a'}],
enemy_burst:[['.................','......O..O.......','.....OO.OO.......','....OPPPPPOO.....','...OPPPPPPPPO....','..OPPPPPP PPPPO..','..OPPPPPPPPPPO...','.OPPPPPPPPPPPPO..','.OPPPPPPPPPPPPO..','..OPPPPPPPPPPO...','...OPPPPPPPPO....','....OPPPPPPO.....','.....OOPPOO......','....OO....OO.....','.................','.................','.................','.................'],{O:OUT,P:'#ff6ab4'}],
enemy_moth:[['.................','.......OOOO......','......OmmmmO.....','.....OmmmmmmO....','....OmmmmmmmmO...','...OmmMmmmmMmmO..','..OOOOOOOOOOOOO..','.OmmmmmmmmmmmmmO.','OmmmmmOOmmmmmmmO.','OmmmmOOOmmmmmmmmO','OmmmmmOmmmmmmmO..','.OmmmmmmmmmmmmO..','..OOmmmmmmOOOO...','....OOmmOO.......','......OO.........','.................','.................','.................'],{O:OUT,m:'#e8d8b8',M:'#c8a878'}],
enemy_fake:[['.................','......OOOOO......','.....OGGGGGO.....','....OGGGGGGG O...','....OGGGGGGG O...','....OGwGGwGG O...','....OGGGGGGG O...','....OGGGGGGG O...','....OGGGGGGGO....','.....OGGGGGO.....','.....OGGGGGO.....','......OGGGO......','.....OOGGOO......','.....OGG.GG......','.....OGG.GG......','.....OO..OO......','.................','.................'],{O:OUT,G:'#4ed05a',w:'#ffffff'}],
enemy_thief:[['.................','......OOOOO......','.....OGGGGGO.....','....OGGGGGGGO....','....OGGGGGGGO....','....OGwwGwwGGO...','....OGGGGGGGO....','....OGGGGGGGO....','....OGGGGGGGO....','.....OGGGGGGO....','......OGGGO......','.....OOGGGGO.....','....OGGGGGGGO....','....OGGGGGGGO....','.....OOGGGGOO....','.......OOOO......','.................','.................'],{O:OUT,G:'#8a7a3a',w:'#ffe24a'}]
};
var enemyKeys=['enemy_chaser','enemy_patrol','enemy_lightshy','enemy_spitter','enemy_dasher','enemy_burst','enemy_moth','enemy_fake','enemy_thief'];
var makeEnemy=function(key){var def=enemyDefs[key];if(!def)return null;var cvs=document.createElement('canvas');cvs.width=36;cvs.height=36;var ctx=cvs.getContext('2d');var pal=def[1]||{};pal.O=OUT;try{P(ctx,def[0],pal,2);}catch(e){}return cvs;};
var robotBase=['....................','.......OOOOOO.......','......OBBBBBBO......','.....OBBBBBBBBO.....','.....OBVVVVVVBO.....','.....OBVLwLwVBO.....','.....OBVVVVVVBO.....','......OBBBBBBO......','.......OHHHHO.......','......OAAAAAAO......','.....OABAAAAAAO.....','.....OABAAAAAAO.....','.....OABAAAAAAO.....','......OAAAAAAO......','......OBBBBBBO......','.......OBBBBO.......','......OOBBBBO.......','.....OOBBBBBBOO.....','.....OBBO..OBBO.....','.....OOOO..OOOO.....'];
var makePlayer=function(i){var cvs=document.createElement('canvas');cvs.width=40;cvs.height=40;var ctx=cvs.getContext('2d');ctx.imageSmoothingEnabled=false;var s=skins[i]||{};var body=s.body||'#3d8fd1',accent=s.accent||'#e84a5f',light=s.light||'#ffe24a',c1=s.c1||'#5ce06a',c2=s.c2||'#b56aff';var pal={O:OUT,B:body,V:'#1f2a44',L:light,w:'#ffffff',H:accent,A:accent};try{P(ctx,robotBase,pal,2);}catch(e){}try{P(ctx,txt,pal,2);}catch(e){}try{if(decos[i]){ctx.save();ctx.scale(2,2);decos[i](ctx,2,pal);ctx.restore();}}catch(e){}return cvs;};
var makeBoss=function(){var cvs=document.createElement('canvas');cvs.width=72;cvs.height=72;var ctx=cvs.getContext('2d');ctx.imageSmoothingEnabled=false;var rows=['........................','...OO..............OO...','...OOO............OOO...','...OOOO..OOOO....OOOO...','....OOKKKKKKKKKKKKO.....','...OKKKKKKKKKKKKKKKO....','..OKKKKKKKPPPPPPKKKKO...','..OKKKKKKPPEEEEPPKKKKO..','..OKKKKKPPEEEEEEPPKKKO..','..OKKKKKPPEEEEEEPPKKKO..','..OKKKKKKPPEEEEPPKKKKO..','...OKKKKKKPPPPPPKKKKO...','....OKKKKKKKKKKKKKKO....','.....OKKSKSKSKSKKKO.....','.....OKKSKSKSKSKKKO.....','......OKKKKKKKKKKO......','.......OKKKKKKKKO.......','.....OOKKKKKKKKKKOO.....','....OKKKKKKKKKKKKKKO....','...OKKKKKKKKKKKKKKKKO...','...OKKKKKKOOOKKKKKKKO...','..OKKKKKKO..OKKKKKKKO...','..OKKKKKKO..OKKKKKKKO...','..OKKKKOO....OOKKKKKO...','..OKKKKO......OKKKKKO...','.OOKKKKO......OKKKKKOO..','.OKKKKO........OKKKKKO..','.OOKKO..........OKKKOO..','..OOO............OOO....','........................'];
var pal={O:OUT,K:'#2a103d',P:'#6a2fd0',E:'#ff2a8a',S:'#ff5ad0'};try{P(ctx,rows,pal,3);}catch(e){}return cvs;};
try{window.__pxKeys=window.__pxKeys||[];}catch(e){}
var keys=window.__pxKeys;
var addKey=function(k){try{if(keys.indexOf(k)<0)keys.push(k);}catch(e){}};
var replaceTex=function(scene,key,canvas){try{if(!canvas)return;if(scene.textures.exists(key)){scene.textures.remove(key);}scene.textures.addCanvas(key,canvas);addKey(key);}catch(e){}};
var collectToReplace=function(){var out=[];try{for(var i=0;i<20;i++)out.push({k:'player'+i,c:makePlayer(i)});for(var j=0;j<enemyKeys.length;j++){var k=enemyKeys[j];out.push({k:k,c:makeEnemy(k)});}out.push({k:'enemy_boss',c:makeBoss()});}catch(e){}return out;};
var wrap=function(){try{if(window.makeTextures&&!window.makeTextures.__px1Wrapped){var orig=window.makeTextures;var wrapped=function(scene){try{orig.apply(this,arguments);}catch(e){}try{if(scene&&!scene.__px1Done){scene.__px1Done=true;var list=collectToReplace();for(var i=0;i<list.length;i++){try{replaceTex(scene,list[i].k,list[i].c);}catch(e){}}try{window.__pxDone=true;}catch(e){}}}catch(e){} };wrapped.__px1Wrapped=true;window.makeTextures=wrapped;}else if(window.makeTextures&&window.makeTextures.__px1Wrapped){var w=window.makeTextures;var wrapped2=function(scene){try{w.apply(this,arguments);}catch(e){}try{if(scene&&!scene.__px1Done){scene.__px1Done=true;var list=collectToReplace();for(var i=0;i<list.length;i++){try{replaceTex(scene,list[i].k,list[i].c);}catch(e){}}try{window.__pxDone=true;}catch(e){}}}catch(e){}};wrapped2.__px1Wrapped=true;window.makeTextures=wrapped2;}}catch(e){};};
wrap();
try{window.__pixelSprites={keys:keys,done:function(){return !!window.__pxDone;}};}catch(e){}
try{setInterval(function(){try{var G=window.G;if(!G||!G.boss||!G.boss.sprite)return;var sp=G.boss.sprite;if(sp.texture&&sp.texture.key!=='enemy_boss'){sp.setTexture('enemy_boss');if(sp.clearTint)sp.clearTint();if(sp.setScale)sp.setScale(1.15);}}catch(e){}},300);}catch(e){}
}catch(e){console.warn("px1",e)}})();
/* ===== v22l2a.js V22.2 ===== */
(function(){
if(window.__px2Wrapped)return;
window.__px2Wrapped=true;
try{
window.__pixelSprites=window.__pixelSprites||{keys:[],done:false};
var px=function(ctx,rows,pal,cell){
cell=cell||2;
for(var y=0;y<rows.length;y++){
var r=rows[y];
for(var x=0;x<r.length;x++){
var c=r[x];
if(c==='.')continue;
ctx.fillStyle=pal[c]||'#000';
ctx.fillRect(x*cell,y*cell,cell,cell);
}
}
};
var mkCanvas=function(scene,key,w,h,draw){
var cv=document.createElement('canvas');
cv.width=w;cv.height=h;
var ctx=cv.getContext('2d');
ctx.imageSmoothingEnabled=false;
draw(ctx);
if(scene.textures.exists(key))scene.textures.remove(key);
scene.textures.addCanvas(key,cv);
window.__pxKeys=window.__pxKeys||[];
if(window.__pxKeys.indexOf(key)===-1)window.__pxKeys.push(key);
if(window.__pixelSprites.keys.indexOf(key)===-1)window.__pixelSprites.keys.push(key);
};
// chest 46x38 cell2 => 23x19
var chestRows=[
'.......................',
'.BBBBBBBBBBBBBBBBBBBBB.',
'.BWWWWWWWWWWWWWWWWWWWB.',
'.BWGGGGGGGGGGGGGGGGGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGGGGGGGGGGGGGGGGGWB.',
'.BWWWWWWWWWWWWWWWWWWWB.',
'.BWWWWWWWWKWWKWWWWWWWB.',
'.BBBBBBBBBBBBBBBBBBBBB.',
'.DDDDDDDDDDDDDDDDDDDDD.',
'.......................'
];
var chestPal={B:'#3a1f0a',W:'#8b5a2b',G:'#ffd24a',a:'#a9713c',K:'#ffe97a',D:'#241306'};
// chestOpen 46x38
var chestOpenRows=[
'.......................',
'.BBBBBBBBBBBBBBBBBBBBB.',
'.BYYYYYYYYYYYYYYYYYYYB.',
'.BYYYYYYYYYYYYYYYYYYYB.',
'.BWWWWWWWWWWWWWWWWWWWB.',
'.BWaaaaaaaaaaaaaaaaaWB.',
'.BWaYYYYYYYYYYYYYYYaWB.',
'.BWaYYYYKKKKYYYYYYYaWB.',
'.BWaYYYKYYYYKYYYYYYaWB.',
'.BWaYYYKYYYYKYYYYYYaWB.',
'.BWaYYYYKKKKYYYYYYYaWB.',
'.BWaYYYYYYYYYYYYYYYaWB.',
'.BWaYYYYYYYYYYYYYYYaWB.',
'.BWaaaaaaaaaaaaaaaaaWB.',
'.BWWWWWWWWWWWWWWWWWWWB.',
'.BWWWWWWWWKWWKWWWWWWWB.',
'.BBBBBBBBBBBBBBBBBBBBB.',
'.DDDDDDDDDDDDDDDDDDDDD.',
'.......................'
];
var chestOpenPal={B:'#3a1f0a',W:'#8b5a2b',G:'#ffd24a',a:'#a9713c',K:'#fff7b0',Y:'#ffe066',D:'#241306'};
// save 44x56 cell2 => 22x28
var saveRows=[];
for(var i=0;i<28;i++){
var row='';
for(var j=0;j<22;j++){
if(i===0||i===27||j===0||j===21)row+='B';
else if(i===1||i===26||j===1||j===20)row+='D';
else if(i>=3&&i<=24&&j>=3&&j<=18){
if(i>=4&&i<=22&&j>=5&&j<=16){
// lightning bolt shape
var t=i-4,u=j-5;
var bolt=(t<=4&&u>=6&&u<=8)||(t>=4&&t<=6&&u>=4&&u<=8)||(t>=6&&t<=10&&u>=4&&u<=6)||(t>=10&&t<=12&&u>=2&&u<=6)||(t>=12&&t<=14&&u>=2&&u<=4);
row+=bolt?'L':(t%2===0&&u%2===0?'S':'s');
}else row+='s';
}else row+='.';
}
saveRows.push(row);
}
var savePal={B:'#0a2a2a',D:'#0d3d3d',s:'#114d4d',S:'#1a6b6b',L:'#33ffcc'};
// exit 72x88 cell2 => 36x44
var exitRows=[];
for(var i=0;i<44;i++){
var row='';
for(var j=0;j<36;j++){
if(i===0||i===43||j===0||j===35)row+='B';
else if(i===1||i===42||j===1||j===34)row+='M';
else if(i>=3&&i<=40&&j>=3&&j<=32){
if(i>=6&&i<=37&&j>=6&&j<=29){
// door panel w/ green light
var gx=j-6,gy=i-6;
if(gx>=2&&gx<=21&&gy>=2&&gy<=27){
var panel=(gx%6===0||gy%6===0)?'d':'D';
var glow=(gy>=10&&gy<=17&&gx>=8&&gx<=15&&(gy%2===0||gx%2===0))?'G':'g';
row+=(gy>=8&&gy<=19&&gx>=6&&gx<=17)?glow:panel;
}else row+='M';
}else row+='M';
}else row+='.';
}
exitRows.push(row);
}
var exitPal={B:'#0a1a0a',M:'#2a4a2a',D:'#3a6a3a',d:'#2f552f',g:'#1a7a1a',G:'#3dff3d'};
var orig=Phaser.Scene.prototype.makeTextures;
if(orig&&!orig.__px2){
var wrapped=function(){
var res=orig.apply(this,arguments);
var scene=this;
try{
mkCanvas(scene,'chest',46,38,function(ctx){px(ctx,chestRows,chestPal,2);});
mkCanvas(scene,'chestOpen',46,38,function(ctx){px(ctx,chestOpenRows,chestOpenPal,2);});
mkCanvas(scene,'save',44,56,function(ctx){px(ctx,saveRows,savePal,2);});
mkCanvas(scene,'exit',72,88,function(ctx){px(ctx,exitRows,exitPal,2);});
window.__pxDone=true;
window.__pixelSprites.done=true;
}catch(e){}
return res;
};
wrapped.__px2=true;
Phaser.Scene.prototype.makeTextures=wrapped;
}
}catch(e){}
})();
/* ===== v22l2b.js V22.2 ===== */
(function(){
  try {
    if (window.__px3Wrapped) return;
    window.__px3Wrapped = true;
    window.__pxKeys = window.__pxKeys || [];
    var _makeTextures = makeTextures;
    var ICONS = {
      item_battery: {
        pal: {0:'#000000',1:'#ffffff',2:'#333333',3:'#20c020',4:'#0a6a0a',5:'#a0ffa0'},
        rows: [
          "...........................",
          "...........................",
          ".......00000000000000......",
          ".......0...........00......",
          "......0.............00.....",
          "......0..11111111...00.....",
          "......0..11111111...00.....",
          "......0..15555551...00.....",
          "......0..13333331...00.....",
          "......0..13333331...00.....",
          "......0..13333331...00.....",
          "......0..13333331...00.....",
          "......0..13333331...00.....",
          "......0..13333331...00.....",
          "......0..14444441...00.....",
          "......0..11111111...00.....",
          "......0.............00.....",
          ".......0...........00......",
          ".......00000000000000......",
          "...........................",
          "...........................",
          "...........................",
          "...........................",
          "...........................",
          "..........................."
        ]
      },
      item_repair: {
        pal: {0:'#000000',1:'#ffffff',2:'#e02020',3:'#8a0000',4:'#ff8080'},
        rows: [
          "...........................",
          "...........................",
          "...........000000..........",
          "...........0....0..........",
          "...........0....0..........",
          "......00000000000000.......",
          "......0............0.......",
          "......0............0.......",
          "......0.11111111...0.......",
          "......0.1.....11...0.......",
          "......0.1.....11...0.......",
          "......0.1..22..11..0.......",
          "......0.1..22..11..0.......",
          "......0.1.....11...0.......",
          "......0.1.....11...0.......",
          "......0.12222211...0.......",
          "......0............0.......",
          "......00000000000000.......",
          "...........0....0..........",
          "...........0....0..........",
          "...........000000..........",
          "...........................",
          "...........................",
          "...........................",
          "...........................",
          "..........................."
        ]
      },
      item_core: {
        pal: {0:'#000000',1:'#ffffff',2:'#00e0ff',3:'#0080c0',4:'#c0f0ff'},
        rows: [
          "...........................",
          "...........................",
          "...........000000..........",
          ".........00......00........",
          "........0..........0.......",
          ".......0............0......",
          "......0.....1111.....0.....",
          "......0....122221....0.....",
          "......0...12444421...0.....",
          "......0...12444421...0.....",
          "......0....124421....0.....",
          "......0.....1221.....0.....",
          "......0......11......0.....",
          "......0..............0.....",
          "......0..............0.....",
          ".......0............0......",
          "........0..........0.......",
          ".........00......00........",
          "...........000000..........",
          "...........................",
          "...........................",
          "...........................",
          "...........................",
          "...........................",
          "...........................",
          "..........................."
        ]
      },
      item_shield: {
        pal: {0:'#000000',1:'#ffffff',2:'#3060e0',3:'#183070',4:'#a0c0ff'},
        rows: [
          "...........................",
          "...........................",
          ".......0000000000000.......",
          "......011111111111110......",
          "......012222222222210......",
          "......012222222222210......",
          "......012222222222210......",
          "......012222222222210......",
          "......012222222222210......",
          ".......0122222222210.......",
          ".......0122222222210.......",
          "........01222222210........",
          "........01222222210........",
          ".........012222210.........",
          ".........012222210.........",
          "..........0122210..........",
          "..........0122210..........",
          "...........01210...........",
          "...........01210...........",
          "............010............",
          "............010............",
          ".............0.............",
          "...........................",
          "...........................",
          "...........................",
          "..........................."
        ]
      },
      item_shoes: {
        pal: {0:'#000000',1:'#ffffff',2:'#e06020',3:'#804010',4:'#ffb080'},
        rows: [
          "...........................",
          "...........................",
          "...........................",
          "...........................",
          ".......000000..............",
          ".......0....0..............",
          ".......0....0..............",
          ".......0....0..............",
          ".......0....0..............",
          ".......0....0..............",
          "......00....00.............",
          ".....02222222200...........",
          ".....02222222222000........",
          ".....0222222222222220......",
          ".....02222222222222220.....",
          ".....0222222222222222200...",
          ".....02222222222222222200..",
          ".....02222222222222222220..",
          ".....02222222222222222220..",
          ".....02222222222222222200..",
          ".....0000000000000000000...",
          "...........................",
          "...........................",
          "...........................",
          "...........................",
          "..........................."
        ]
      },
      item_lamp: {
        pal: {0:'#000000',1:'#ffffff',2:'#ffe040',3:'#c0a000',4:'#ffffa0'},
        rows: [
          "...........................",
          "...........................",
          "...........000000..........",
          "..........0......0.........",
          "..........0......0.........",
          "..........0......0.........",
          ".........0........0........",
          ".........0........0........",
          ".........0........0........",
          ".........0........0........",
          ".........0........0........",
          ".........0........0........",
          ".........0........0........",
          "..........0......0.........",
          "..........0......0.........",
          "..........0......0.........",
          "...........000000..........",
          "............0000...........",
          "............0000...........",
          "............0000...........",
          "............0000...........",
          "............0000...........",
          "............0000...........",
          "............0000...........",
          "...........................",
          "..........................."
        ]
      },
      item_frag: {
        pal: {0:'#000000',1:'#ffffff',2:'#8060c0',3:'#402060',4:'#d0b0ff'},
        rows: [
          "...........................",
          "...........................",
          "..........000000...........",
          ".........0......0..........",
          "........0........0.........",
          ".......0..........0........",
          "......0............0.......",
          "......0............0.......",
          "......0............0.......",
          "......0............0.......",
          ".......0..........0........",
          "........0........0.........",
          ".........0......0..........",
          "..........0....0...........",
          "..........0....0...........",
          "...........0..0............",
          "...........0..0............",
          "............00.............",
          "............00.............",
          "............00.............",
          "............................",
          "...........................",
          "...........................",
          "...........................",
          "...........................",
          "..........................."
        ]
      },
      item_talent: {
        pal: {0:'#000000',1:'#ffffff',2:'#ffd020',3:'#a08000',4:'#fff080'},
        rows: [
          "...........................",
          "...........................",
          "...........00000...........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........0.....0..........",
          "..........00000............",
          "...........................",
          "...........................",
          "...........................",
          "..........................."
        ]
      }
    };
    var BULLET = {
      pal: {0:'#000000',1:'#ffffff',2:'#80e0ff',3:'#00a0d0'},
      rows: [
        "............",
        "............",
        "............",
        "............",
        "....0000....",
        "...011110...",
        "..01222210..",
        "..01222210..",
        "...011110...",
        "....0000....",
        "............",
        "............",
      ]
    };
    var ESHOT = {
      pal: {0:'#000000',1:'#ffffff',2:'#ff80c0',3:'#c00060'},
      rows: [
        "............",
        "............",
        "............",
        "....0000....",
        "...011110...",
        "..01222210..",
        "..01222210..",
        "..01222210..",
        "...011110...",
        "....0000....",
        "............",
        "............",
      ]
    };
    function px(ctx, rows, pal, cell) {
      for (var y = 0; y < rows.length; y++) {
        var row = rows[y];
        for (var x = 0; x < row.length; x++) {
          var ch = row.charAt(x);
          if (ch === '.' || ch === ' ') continue;
          var c = pal[ch];
          if (!c) continue;
          ctx.fillStyle = c;
          ctx.fillRect(x * cell, y * cell, cell, cell);
        }
      }
    }
    function drawTex(scene, key, def, cell, size) {
      if (scene.textures.exists(key)) scene.textures.remove(key);
      var cv = document.createElement('canvas');
      cv.width = size; cv.height = size;
      var ctx = cv.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      px(ctx, def.rows, def.pal, cell);
      scene.textures.addCanvas(key, cv);
      window.__pxKeys.push(key);
    }
    makeTextures = function(scene) {
      _makeTextures(scene);
      try {
        var keys = Object.keys(ICONS);
        for (var i = 0; i < keys.length; i++) {
          drawTex(scene, keys[i], ICONS[keys[i]], 2, 26);
        }
        drawTex(scene, 'bullet', BULLET, 1, 12);
        drawTex(scene, 'eshot', ESHOT, 1, 12);
      } catch (e) {
        if (window.console) console.warn('[px3]', e);
      }
      window.__pxDone = true;
    };
  } catch (e) {
    if (window.console) console.warn('[px3 outer]', e);
    window.__pxDone = true;
  }
})();
bootGame();
