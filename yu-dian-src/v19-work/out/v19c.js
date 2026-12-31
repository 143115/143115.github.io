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