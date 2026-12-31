(function(){if(window.__v21b)return;window.__v21b=true;try{
var G=window.G;G.v21Clock=0;G.echoReadyAt=0;G.decoyReadyAt=0;if(typeof G.bossVulnUntil!=='number'||G.bossVulnUntil>1e6)G.bossVulnUntil=0;
window.__v21=window.__v21||{};G.v21=G.v21||{};
function hint(s){try{if(typeof window.setHint==='function')window.setHint(s)}catch(e){}}
function sound(s){try{if(typeof window.sfx==='function')window.sfx(s)}catch(e){}}
function arr(){for(var i=0;i<arguments.length;i++)if(Array.isArray(arguments[i]))return arguments[i];return[]}
function near(o){return !!(o&&typeof o.x==='number'&&typeof o.y==='number')&&(o.x-G.px)*(o.x-G.px)+(o.y-G.py)*(o.y-G.py)<270400}
function cnt(a){var n=0;a=arr(a);for(var i=0;i<a.length;i++)if(near(a[i]))n++;return n}
function applyLab(){
 if(!G.labBuff||!G.mods)return;var m=G.mods,b=G.labBuff.buff,t=G.talents||{},p=G.powerMods||{};
 if(b==='atk'){var wa=(1+0.15*(t.shadow||0))*(p.atk||1)*1.3;if(Math.abs((m.atk||0)-wa)>0.001)m.atk=wa;m.atkMult=1.3}
 else if(b==='light'){var wl=(1+0.15*(t.flash||0))*(p.light||1)*1.4;if(Math.abs((m.lightRange||0)-wl)>0.001)m.lightRange=wl;m.lightRangeMult=1.4}
 else if(b==='speed'){if(!G._labSpeedApplied){m.speed=(typeof m.speed==='number'?m.speed:1)*1.2;G._labSpeedApplied=true}m.speedMult=1.2}
}
function echoScan(){
 if(G.state!=='play'||G.tutorial||G.paused)return false;var c=G.v21Clock||0;
 if(G.emergencyActive){hint('紧急状态下无法使用回声扫描');return false}
 if(c<(G.echoReadyAt||0)){hint('扫描冷却 '+Math.ceil(G.echoReadyAt-c)+'s');return false}
 if(G.battery<=0.15){hint('电量不足，无法扫描');return false}
 G.battery=Math.max(0,G.battery-0.15);G.echoReadyAt=c+3;G.echoCount=(G.echoCount||0)+1;var now=Date.now();G.echoUntil=now+2500;
 var n=0,es=arr(G.enemies);for(var i=0;i<es.length;i++){var e=es[i];if(near(e)){e.alert=Math.max(e.alert||0,3);e.echoLure={x:G.px,y:G.py,until:now+1800};n++}}
 var st=cnt(arr(G.stations,G.chargeStations,G.data&&G.data.stations,G.scene&&G.scene.stations,G.scene&&G.scene.chargeStations));
 var ch=cnt(arr(G.chargers,G.data&&G.data.chargers,G.scene&&G.scene.chargers)),sv=cnt(G.saves),total=n+st+ch+sv;
 G.echoPings={enemies:n,stations:st,chargers:ch,saves:sv,total:total};sound('pulse');hint('回声扫描：敌人 '+n+'，充电桩 '+(st+ch)+'，其他 '+sv+'，总计 '+total);return true
}
function blocked(x,y){
 if(x<20||y<20||(G.data&&G.data.mapW&&(x>G.data.mapW-20))||(G.data&&G.data.mapH&&(y>G.data.mapH-20)))return true;
 var wr=G.scene&&G.scene.wallRects||[];for(var i=0;i<wr.length;i++){var r=wr[i];if(r&&x>=r.x-r.w/2&&x<=r.x+r.w/2&&y>=r.y-r.h/2&&y<=r.y+r.h/2)return true}
 var rooms=G.data&&G.data.rooms||[];for(var j=0;j<rooms.length;j++){var bs=rooms[j].blocks||[];for(var k=0;k<bs.length;k++){var b=bs[k];if(b&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return true}}
 return false
}
function throwDecoy(){
 if(G.state!=='play'||G.tutorial||G.paused)return false;var c=G.v21Clock||0;
 if(G.emergencyActive){hint('紧急状态下无法投掷诱饵');return false}
 if(c<(G.decoyReadyAt||0)){hint('诱饵冷却 '+Math.ceil(G.decoyReadyAt-c)+'s');return false}
 if(G.battery<0.1){hint('电量不足，无法投掷诱饵');return false}
 var a=G.aimAngle||0,ox=G.px,oy=G.py,x=ox,y=oy;
 for(var d=10;d<=220;d+=10){var nx=ox+Math.cos(a)*d,ny=oy+Math.sin(a)*d;if(blocked(nx,ny))break;x=nx;y=ny}
 G.battery=Math.max(0,G.battery-0.1);G.decoyReadyAt=c+8;G.decoy={x:x,y:y,until:Date.now()+6000,untilClock:c+6};G.decoyActive=true;G.decoyCount=(G.decoyCount||0)+1;sound('decoy');hint('诱饵已投掷，持续6秒');return true
}
window.echoScan=echoScan;window.throwDecoy=throwDecoy;
var of=window.flashBurst;
if(typeof of==='function'&&!of.__v21b){var vf=function(){var prev=G.bossVulnUntil,r;try{r=of.apply(this,arguments)}catch(e){G.bossVulnUntil=prev;return false}if(r!==true){G.bossVulnUntil=prev;return r}if(G.bossAlive&&G.boss){var b=G.boss,dx=b.x-G.px,dy=b.y-G.py;if(dx*dx+dy*dy<102400){G.bossVulnUntil=(G.v21Clock||0)+4;b.stun=Math.max(b.stun||0,1.5);hint('闪光击破吞光者护甲！')}}return r};vf.__v21b=true;window.flashBurst=vf}
if(typeof GameScene!=='undefined'&&GameScene.prototype&&typeof GameScene.prototype.hurtEnemyRef==='function'&&!GameScene.prototype.hurtEnemyRef.__v21b){
 var oh=GameScene.prototype.hurtEnemyRef,h=function(ref,d,kx,ky,stun){var a=Array.prototype.slice.call(arguments);if(ref&&ref.type==='boss'){var vuln=(G.v21Clock||0)<(G.bossVulnUntil||0),want=vuln?2:(G.lightOn?0.4:1),old=G.lightOn?0.4:1;a[1]=d*want/old}try{return oh.apply(this,a)}catch(e){throw e}};h.__v21b=true;GameScene.prototype.hurtEnemyRef=h
}
var os=window.startLevel||(typeof startLevel==='function'?startLevel:null);
if(typeof os==='function'&&!os.__v21b){var ns=function(){var r;try{r=os.apply(this,arguments)}finally{G.echoReadyAt=0;G.decoyReadyAt=0;G.decoyActive=false;G.decoy=null;G.echoCount=0;G.decoyCount=0;G.bossVulnUntil=0;G.labApplied=false;G._labApplied=false;G._labSpeedApplied=false;var r0=document.getElementById('decoyRing');if(r0)r0.style.display='none';var d0=document.getElementById('decoyDot');if(d0)d0.style.display='none'}return r};ns.__v21b=true;window.startLevel=ns}
function ring(){var r=document.getElementById('decoyRing');if(!r){r=document.createElement('div');r.id='decoyRing';(document.body||document.documentElement).appendChild(r)}var s=r.style;s.position='fixed';s.width='64px';s.height='64px';s.border='3px solid #ffe873';s.borderRadius='50%';s.pointerEvents='none';s.zIndex='59';s.transform='translate(-50%,-50%)';s.textAlign='center';s.lineHeight='58px';s.fontSize='12px';s.color='#ffe873';s.background='rgba(0,0,0,.45)';s.boxSizing='border-box';if(!r.textContent)r.textContent='';return r}
var gr=ring();
function cdBtn(id,base,ready,c,echo){var b=document.getElementById(id);if(!b)return;if(!echo){if(!b.__v21base)b.__v21base=(b.textContent||'').replace(/\s*\d+(?:\.\d+)?s\s*$/,'').trim()||base;base=b.__v21base}var rem=ready-c;b.textContent=rem>0?base+' '+Math.ceil(rem)+'s':base;b.style.display=G.state==='play'?'block':'none'}
setInterval(function(){try{
 if(G.state==='play'&&!G.paused){G.v21Clock=Math.round(((G.v21Clock||0)+0.05)*100)/100;applyLab()}
 var c=G.v21Clock||0,d=G.decoy,on=!!(G.decoyActive&&d&&c<d.untilClock),r=gr||ring(),dot=document.getElementById('decoyDot');
 if(on){var rem=d.untilClock-c,off={left:0,top:0};try{var cv=document.querySelector('canvas');if(cv&&cv.getBoundingClientRect)off=cv.getBoundingClientRect()}catch(e){}var cam=G.scene&&G.scene.cameras&&G.scene.cameras.main||{};r.style.left=((off.left||0)+d.x-(cam.scrollX||0))+'px';r.style.top=((off.top||0)+d.y-(cam.scrollY||0))+'px';r.textContent=rem.toFixed(1);r.style.display='block';if(dot)dot.style.display='block'}
 else{if(G.decoyActive&&d&&c>=d.untilClock)G.decoyActive=false;r.style.display='none';if(dot)dot.style.display='none'}
 cdBtn('btnEcho','📡扫描',G.echoReadyAt||0,c,true);cdBtn('btnDecoy','诱饵',G.decoyReadyAt||0,c,false)
}catch(e){console.warn('v21b',e)}},50);
var api={clock:function(){return G.v21Clock||0},echoScan:echoScan,throwDecoy:throwDecoy,labApply:applyLab};Object.assign(window.__v21,api);Object.assign(G.v21,api)
}catch(e){console.warn('v21b',