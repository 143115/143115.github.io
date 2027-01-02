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