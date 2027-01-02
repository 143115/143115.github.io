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