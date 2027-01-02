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