;(function(){
'use strict';
try{
  if(typeof G==='undefined'||!G)return;
  if(G._v18c)return;
  G._v18c=true;
  var RULE='评级规则：综合分=剩余电量(40)+击杀(25)+零死亡(20)+时间(15)，S≥60 A≥50 B≥38。潜行快通或战斗清怪都能S。';
  var WIN_DESC = '🏆 怎么算通关：找到金色出口门 → 关灯站进金圈 → 电量≥0.8% 持续输电3秒（总耗电0.6%，开灯/离开进度衰减）→ 通关进下一关。';
  function fixWinRule(){
    try{
      var el=document.getElementById('winRule');
      if(el){el.innerHTML=WIN_DESC+RULE;}
    }catch(e){}
  }
  try{
    if(typeof GameScene!=='undefined'&&GameScene.prototype&&typeof GameScene.prototype.updateSystems==='function'){
      var _upd=GameScene.prototype.updateSystems;
      GameScene.prototype.updateSystems=function(dt){
        var d=(typeof dt==='number'&&isFinite(dt))?Math.min(0.05,Math.max(0,dt)):0;
        var sB=Number(G.battery)||0,sE=Number(G.exitSec)||0;
        _upd.call(this,d);
        try{
          if(G.state==='win')return;
          if(G.tutorial)return;
          if(G.state!=='play')return;
          var ex=G.data&&G.data.exit;
          if(!ex||typeof ex.x!=='number'||typeof ex.y!=='number')return;
          var dx=(Number(G.px)||0)-ex.x,dy=(Number(G.py)||0)-ex.y;
          var dist=Math.sqrt(dx*dx+dy*dy);
          var inside=dist<74;
          var lightOff=!G.lightOn;
          if(inside&&lightOff&&(sB>=0.8||sE>0)){
            G.exitSec=sE+d;
            G.battery=Math.max(0,sB-0.20*d);
            G.chargeT=G.exitSec/3;
            G.transmitting=true;
            if(G.exitSec>=3&&typeof finishWin==='function')finishWin();
          }else if(inside&&lightOff){
            G.battery=sB;
            G.exitSec=Math.max(0,sE-d*0.5);
            G.transmitting=false;
          }else{
            G.exitSec=Math.max(0,sE-d*0.5);
            G.transmitting=false;
            if(inside&&G.lightOn)G.battery=sB;
          }
        }catch(e){}
      };
    }
  }catch(e){}
  function gradeOf(t){return t>=60?'S':t>=50?'A':t>=38?'B':'C';}
  try{
    var _sr=(typeof showResult==='function')?showResult:null;
    if(_sr){
      window.showResult=function(){
        var r=_sr.apply(this,arguments);
        try{
          if(arguments[0]){
            var batt=Math.max(0,Math.min(5,Number(G.battery)||0));
            var kills=Number(G.kills)||0,deaths=Number(G.deaths)||0,time=Number(G.time)||0;
            var pB=batt/5*40,pK=Math.min(kills,6)/6*25;
            var pD=deaths===0?20:Math.max(0,20-deaths*8);
            var pT=time<=90?15:time<=180?10:time<=300?5:0;
            var total=Math.round((pB+pK+pD+pT)*10)/10;
            G.lastScore=total;
            G.scoreParts={batt:Math.round(pB*10)/10,kill:Math.round(pK*10)/10,death:pD,time:pT};
            var g=gradeOf(total);
            G.lastGrade=g;
            var el=document.getElementById('resultBody');
            if(el){
              var h=el.innerHTML||'';
              h=h.replace(/<b>[^<]*<\/b>/,'<b>'+g+'</b>');
              h=h.replace(/评级规则[^<]*/g,'');
              if(h.indexOf(RULE)<0){h+='<br>'+RULE;}
              el.innerHTML=h;
            }
          }
        }catch(e){}
        return r;
      };
    }
  }catch(e){}
  try{
    if(typeof showMenu==='function'){
      var _sm=showMenu;
      window.showMenu=function(){
        var r=_sm.apply(this,arguments);
        try{fixWinRule();}catch(e){}
        return r;
      };
    }
  }catch(e){}
  try{
    if(typeof startLevel==='function'){
      var _sl=startLevel;
      window.startLevel=function(){
        var r=_sl.apply(this,arguments);
        try{
          G.exploredRooms={};G.exploredCount=0;G.exitSec=0;G.chargeT=0;
          G.heatLock=0;G.overheated=false;G.heat=0;G.kills=0;G.deaths=0;
          G.goalText='';G.exitBarPct=0;G.transmitting=false;
        }catch(e){}
        return r;
      };
    }
  }catch(e){}
  try{
    G.version='v18';
    if(typeof document!=='undefined'&&document){
      document.title='余电 v18 · 只剩5%电量';
      var sels=['h1','.title','#menuLevel','.subtitle'];
      for(var i=0;i<sels.length;i++){
        var list=document.querySelectorAll(sels[i]);
        for(var j=0;j<list.length;j++){
          var n=list[j];
          if(n&&n.innerHTML&&/v16|V16/.test(n.innerHTML)){
            n.innerHTML=n.innerHTML.replace(/v16/g,'v18').replace(/V16/g,'V18');
          }
        }
      }
      fixWinRule();
    }
  }catch(e){}
}catch(e){}
})();