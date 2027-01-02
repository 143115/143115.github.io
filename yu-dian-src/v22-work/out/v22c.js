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