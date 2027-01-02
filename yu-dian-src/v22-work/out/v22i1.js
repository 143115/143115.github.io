;(function(){try{
var cv=document.getElementById('v22fxCanvas');
if(!cv){cv=document.createElement('canvas');cv.id='v22fxCanvas';(document.body||document.documentElement).appendChild(cv);}
var ctx=cv.getContext('2d'),W=0,H=0,DPR=1;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);W=window.innerWidth;H=window.innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cv.style.cssText='position:fixed;left:0;top:0;width:'+W+'px;height:'+H+'px;z-index:55;pointer-events:none;';ctx.setTransform(DPR,0,0,DPR,0,0);}
resize();window.addEventListener('resize',resize);window.addEventListener('orientationchange',resize);
var P=[],CAP=1000;window.__fxParts=P;
function lv(){try{var s=(window.__settings&&window.__settings.video)||{};if(s.particles===false||s.quality==='流畅')return 0;var b=1,p=s.particles;if(p==='低')b=.35;else if(p==='高')b=1.8;else b=1;var m=1;if(s.quality==='精致')m=1.6;else if(s.quality==='极致')m=2.6;return b*m;}catch(e){return 1;}}
window.__fxLevel=lv;
window.__fxCount=function(){return P.length;};
function R(a,b){return a+Math.random()*(b-a);}
function hsl(h,s,l,a){return 'hsla('+(((h%360)+360)%360)+','+s+'%,'+l+'%,'+a+')';}
function mkP(x,y,o){if(P.length>=CAP)return null;var p={x:x,y:y,vx:o.vx||0,vy:o.vy||0,grav:o.grav||0,type:o.type||'dot',hue:o.hue,size:o.size||2.5,life:1,decay:o.decay||R(.5,1.1),rot:R(0,6.283),vr:R(-7,7),r0:o.r0||0,r1:o.r1||0};P.push(p);return p;}
window.__fxBurst=function(x,y,o){try{
o=o||{};var L=lv();if(!L)return 0;
var n=Math.round((o.n||20)*L);if(n<=0)return 0;
if(x==null)x=W/2;if(y==null)y=H/2;
var types=(o.types&&o.types.length)?o.types:['dot'];
var hue=(o.hue==null)?'rainbow':o.hue;
var sp=(o.speed||140),sz=(o.size||3);
var gr=(o.grav!=null)?o.grav:70;
var ang=o.angle,spread=(o.spread!=null)?o.spread:6.283;
var up=o.up||0,c=0;
for(var i=0;i<n;i++){
var a=(ang!=null)?ang+R(-spread/2,spread/2):R(0,6.283);
var v=sp*R(.35,1.05);
var h=(hue==='rainbow')?R(0,360):(hue+R(-18,18));
if(o.ring&&i===0){mkP(x,y,{type:'ring',hue:h,size:sz,decay:R(.8,1.3),r0:2,r1:sz*R(10,22),grav:0});}
else{mkP(x,y,{type:types[Math.floor(Math.random()*types.length)],hue:h,size:sz*R(.5,1.3),vx:Math.cos(a)*v,vy:Math.sin(a)*v-up,grav:gr,decay:R(.5,1.2)});}
c++;}
return c;}catch(e){return 0;}};
window.__fxRain=function(n){try{n=n||40;var L=lv();if(!L)return 0;n=Math.max(1,Math.round(n*Math.min(L,2)));var c=0;
for(var i=0;i<n;i++){mkP(R(0,W),R(-80,-10),{type:'confetti',hue:R(0,360),size:R(4,9),vx:R(-35,35),vy:R(60,170),grav:50,decay:R(.12,.28),vr:R(-9,9)});c++;}
return c;}catch(e){return 0;}};
function menuOn(){try{var m=document.getElementById('menu');if(!m)return false;var d=m.style.display;if(d)return d!=='none';return getComputedStyle(m).display!=='none';}catch(e){return false;}}
var last=performance.now();
function frame(now){try{
var dt=Math.min(.05,(now-last)/1000);if(dt<0)dt=0;last=now;
ctx.clearRect(0,0,W,H);
var L=lv();
if(L>0){
if(menuOn()){
if(Math.random()<.28*L){mkP(R(0,W),H+8,{type:'dot',hue:R(0,360),size:R(1,2.6),vx:R(-10,10),vy:R(-50,-18),grav:0,decay:R(.2,.5)});}
if(Math.random()<.12*L){mkP(R(0,W),R(H*.3,H*.95),{type:'spark',hue:R(0,360),size:R(1.4,2.4),vx:R(-70,70),vy:R(-70,20),grav:90,decay:R(1,2.2)});}
if(Math.random()<.003*L){mkP(R(-80,W*.6),R(-40,H*.35),{type:'spark',hue:R(0,360),size:R(2,3.2),vx:R(320,560),vy:R(200,380),grav:0,decay:R(.5,1)});}
}else{
if(Math.random()<.5*L){var ang=(window.G&&window.G.aimAngle)||0;var cx=W/2,cy=H/2;var d=R(50,Math.min(W,H)*.45);
mkP(cx+Math.cos(ang)*d+R(-14,14),cy+Math.sin(ang)*d+R(-14,14),{type:'dot',hue:(R(0,360)),size:R(1.2,2.6),vx:R(-18,18),vy:R(-35,-6),grav:-6,decay:R(.6,1.3)});}
}}
ctx.globalCompositeOperation='lighter';
for(var i=P.length-1;i>=0;i--){var p=P[i];
p.life-=p.decay*dt;
if(p.life<=0){P.splice(i,1);continue;}
p.vy+=p.grav*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;
if(p.type==='confetti')continue;
var al=Math.max(0,Math.min(1,p.life));
if(p.type==='ring'){
var rr=p.r0+(p.r1-p.r0)*(1-p.life);
ctx.globalAlpha=al;ctx.shadowColor=hsl(p.hue,100,60,.9);ctx.shadowBlur=8;
ctx.strokeStyle=hsl(p.hue,100,65,.85);ctx.lineWidth=Math.max(.5,2.5*al);
ctx.beginPath();ctx.arc(p.x,p.y,rr,0,6.283);ctx.stroke();ctx.shadowBlur=0;
}else if(p.type==='star'){
ctx.globalAlpha=al;ctx.shadowColor=hsl(p.hue,100,60,.9);ctx.shadowBlur=p.size*3;
ctx.fillStyle=hsl(p.hue,100,68,.9);var r=p.size*(0.7+0.5*al);
ctx.beginPath();
for(var k=0;k<8;k++){var a2=k*Math.PI/4;var rr2=(k%2)?r*.35:r;var px=p.x+Math.cos(a2+p.rot)*rr2,py=p.y+Math.sin(a2+p.rot)*rr2;if(k)ctx.lineTo(px,py);else ctx.moveTo(px,py);}
ctx.closePath();ctx.fill();ctx.shadowBlur=0;
}else if(p.type==='spark'){
ctx.globalAlpha=al;ctx.shadowColor=hsl(p.hue,100,65,.9);ctx.shadowBlur=p.size*2.5;
ctx.strokeStyle=hsl(p.hue,100,72,.9);ctx.lineWidth=Math.max(.4,p.size*al);ctx.lineCap='round';
ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.06,p.y-p.vy*.06);ctx.stroke();ctx.shadowBlur=0;
}else{
ctx.globalAlpha=al;ctx.shadowColor=hsl(p.hue,100,60,.9);ctx.shadowBlur=p.size*3;
ctx.fillStyle=hsl(p.hue,100,65,.85);
ctx.beginPath();ctx.arc(p.x,p.y,p.size*(.6+.4*al),0,6.283);ctx.fill();
ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,'+(al*.9)+')';
ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.3,p.size*.4*al),0,6.283);ctx.fill();
}}
ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';
for(var j=0;j<P.length;j++){var q=P[j];if(q.type!=='confetti')continue;
var qa=Math.max(0,Math.min(1,q.life));
ctx.globalAlpha=qa;ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);
ctx.scale(1,Math.abs(Math.sin(q.rot*1.3))*.7+.3);
ctx.fillStyle=hsl(q.hue,95,60,1);
ctx.fillRect(-q.size/2,-q.size/3,q.size,q.size*.66);ctx.restore();}
ctx.globalAlpha=1;
}catch(e){}
requestAnimationFrame(frame);}
requestAnimationFrame(frame);
}catch(e){}})();