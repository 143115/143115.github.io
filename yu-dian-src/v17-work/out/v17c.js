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