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
o=o||{};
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