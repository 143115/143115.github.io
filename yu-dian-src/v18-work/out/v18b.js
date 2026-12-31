(function(){
  try{
    if(typeof G==='undefined'||!G) return;
    if(G._v18b) return;
    G._v18b=true;

    // ---------- 1. DOM 元素 ----------
    function el(id,tag,css,parent){
      var e=document.getElementById(id);
      if(!e){
        e=document.createElement(tag||'div');
        e.id=id;
        if(css) e.style.cssText=css;
        (parent||document.body).appendChild(e);
      }
      return e;
    }
    var goalTip=el('goalTip','div','position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:26;background:rgba(10,14,22,.78);color:#e8f0ff;font:13px/1.5 "Microsoft YaHei",sans-serif;padding:8px 16px;border-radius:10px;pointer-events:none;display:none;max-width:88vw;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.4);');
    var barWrap=el('exitBarWrap','div','position:fixed;left:50%;bottom:12%;transform:translateX(-50%);z-index:27;width:min(420px,80vw);background:rgba(8,10,16,.8);border:1px solid rgba(255,215,80,.35);border-radius:10px;padding:8px 10px 10px;pointer-events:none;display:none;text-align:center;box-shadow:0 2px 12px rgba(0,0,0,.5);');
    var barTrack=document.createElement('div');
    barTrack.style.cssText='width:100%;height:12px;background:rgba(255,255,255,.08);border-radius:6px;overflow:hidden;margin-top:2px;';
    var barFill=el('exitBarFill','div','height:100%;width:0%;background:linear-gradient(90deg,#ffd24a,#ffb020);border-radius:6px;transition:width .08s linear;');
    barTrack.appendChild(barFill);
    barWrap.appendChild(barTrack);
    var barTxt=el('exitBarTxt','div','color:#ffe28a;font:12px/1.6 "Microsoft YaHei",sans-serif;margin-top:5px;');
    barTxt.textContent='输电进度 0.0 / 3.0 秒';
    barWrap.appendChild(barTxt);

    // ---------- 5. 教程最后一步文案 ----------
    try{
      if(typeof TUT_STEPS!=='undefined'&&TUT_STEPS&&TUT_STEPS.length>=6){
        TUT_STEPS[5].title='🚪 通关：关灯输电3秒';
        TUT_STEPS[5].body='找到金色出口门，关灯站进金圈，电量≥0.8%时持续输电3秒即通关；开灯或离开金圈进度会衰减。';
      }
    }catch(e2){}

    // ---------- 2 & 3. 包装 update ----------
    var lastGoalT=0;
    function distExit(){
      try{
        if(!G.data||!G.data.exit) return 99999;
        var dx=(G.px||0)-G.data.exit.x, dy=(G.py||0)-G.data.exit.y;
        return Math.sqrt(dx*dx+dy*dy);
      }catch(e){ return 99999; }
    }
    if(typeof GameScene!=='undefined'&&GameScene.prototype&&GameScene.prototype.update){
      var _u18b=GameScene.prototype.update;
      if(!_u18b.__v18b){
        var wrapped=function(time,delta){
          if(typeof _u18b==='function'){ try{ _u18b.call(this,time,delta); }catch(e){} }
          try{
            var now=(typeof performance!=='undefined'?performance.now():Date.now());
            var isPlay=(G.state==='play');
            // goalTip
            if(isPlay){
              if(now-lastGoalT>150){
                lastGoalT=now;
                var d=distExit();
                var bat=+(G.battery||0);
                var txt='';
                if(d>260){
                  txt='🎯 目标：找到金色出口门（小地图金块）';
                }else if(d<=74){
                  if(G.lightOn){
                    txt='⚠️ 开着灯不能输电，先关灯（F）';
                  }else if(bat<0.8){
                    txt='🔋 电量不足0.8%，先去充电桩关灯充电';
                  }else{
                    txt='⚡ 输电中…保持关灯别离开金圈';
                  }
                }else{
                  if(G.lightOn){
                    txt='🚪 出口就在附近！关灯（F）站进金圈输电';
                  }else{
                    txt='🚪 出口就在附近！站进金圈（保持关灯）';
                  }
                }
                if(goalTip.textContent!==txt) goalTip.textContent=txt;
                G.goalText=txt;
              }
              goalTip.style.display='block';
            }else{
              goalTip.style.display='none';
              G.goalText='';
            }
            // exit bar
            var d2=isPlay?distExit():99999;
            var inCircle=(d2<=74);
            var sec=+(G.exitSec||0);
            if(isPlay&&(sec>0||inCircle)){
              var pct=Math.max(0,Math.min(100,sec/3*100));
              G.exitBarPct=pct;
              barFill.style.width=pct+'%';
              barTxt.textContent='输电进度 '+sec.toFixed(1)+' / 3.0 秒';
              barWrap.style.display='block';
            }else{
              G.exitBarPct=0;
              barWrap.style.display='none';
            }
          }catch(e){}
        };
        wrapped.__v18b=true;
        GameScene.prototype.update=wrapped;
      }
    }

    // ---------- 4. 菜单说明 ----------
    function injectWinRule(){
      try{
        var panel=document.querySelector('#menu .panel');
        if(!panel) return;
        var w=document.getElementById('winRule');
        var txt='🏆 怎么算通关：找到金色出口门 → 关灯站进金圈 → 电量≥0.8% 持续输电3秒（开灯/离开进度会衰减）→ 通关进下一关。评级看剩余电量：S≥3.4%且零死亡击杀≥2，A≥2.2%，B≥1.2%。';
        if(!w){
          w=document.createElement('div');
          w.id='winRule';
          w.style.cssText='margin-top:10px;padding:8px 10px;background:rgba(0,0,0,.35);border-radius:8px;color:#cfd8e8;font-size:12px;line-height:1.6;text-align:left;';
          panel.appendChild(w);
        }
        if(w.textContent!==txt) w.textContent=txt;
      }catch(e){}
    }
    if(typeof showMenu==='function'){
      var _m18b=showMenu;
      if(!_m18b.__v18b){
        var wm=function(){
          var r=_m18b.apply(this,arguments);
          try{ injectWinRule(); }catch(e){}
          return r;
        };
        wm.__v18b=true;
        if(typeof window!=='undefined') window.showMenu=wm; else showMenu=wm;
      }
    }
    try{ injectWinRule(); }catch(e){}

    // ---------- 6. 结算说明 ----------
    if(typeof showResult==='function'){
      var _r18b=showResult;
      if(!_r18b.__v18b){
        var wr=function(){
          var r=_r18b.apply(this,arguments);
          try{
            if(G.state==='win'){
              var body=document.getElementById('resultBody');
              if(body&&(body.innerHTML||'').indexOf('评级规则')===-1){
                var line=document.createElement('div');
                line.style.cssText='margin-top:8px;padding:6px 8px;background:rgba(0,0,0,.3);border-radius:6px;color:#aebacb;font-size:12px;line-height:1.6;text-align:left;';
                line.innerHTML='<b>评级规则</b>：S＝剩电≥3.4% 且零死亡且击杀≥2；A＝剩电≥2.2%；B＝剩电≥1.2%；否则 C。';
                body.appendChild(line);
              }
            }
          }catch(e){}
          return r;
        };
        wr.__v18b=true;
        if(typeof window!=='undefined') window.showResult=wr; else showResult=wr;
      }
    }
  }catch(err){ if(typeof console!=='undefined'&&console.warn) console.warn('[v18b]',err); }
})();