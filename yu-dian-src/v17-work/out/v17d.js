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