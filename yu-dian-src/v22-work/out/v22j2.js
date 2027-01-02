```js
(function(){
'use strict';
/* ===== 《余电》性能优化附加段 ===== */
var STEPS=[{k:'q',from:'极致',to:'精致'},{k:'q',from:'精致',to:'标准'},{k:'p',from:'高',to:'中'},{k:'p',from:'中',to:'低'},{k:'q',from:'标准',to:'流畅'}];
var now=function(){try{return Date.now();}catch(e){return 0;}};
var state={fps:0,steps:0,lastStepAt:0};
try{window.__perfState=state;}catch(e){}
var lowStreak=0;

function vid(){try{var s=window.__settings||{};return s.video||null;}catch(e){return null;}}
function autoOn(){try{var v=vid();return !v||v.autoPerf!==false;}catch(e){return true;}}
function cur(){try{var v=vid()||{};var q=v.quality||'标准';var p=v.particles||'中';return {q:String(q),p:String(p)};}catch(e){return {q:'标准',p:'中'};}}
function nextStep(){try{var c=cur();for(var i=0;i<STEPS.length;i++){var st=STEPS[i];if(st.k==='q'){if(c.q===st.from)return st;}else{if(c.p===st.from)return st;}}return null;}catch(e){return null;}}
function apply(st){
  try{
    var v=vid();if(!v||!st)return false;
    if(st.k==='q')v.quality=st.to;else v.particles=st.to;
    state.steps++;state.lastStepAt=now();lowStreak=0;
    try{if(typeof window.__saveSettings==='function')window.__saveSettings();}catch(e){}
    try{if(typeof window.__applySettings==='function')window.__applySettings();}catch(e){}
    try{if(typeof window.setHint==='function')window.setHint('已自动降低画质保流畅');}catch(e){}
    return true;
  }catch(e){return false;}
}
function judge(fps,bypass){
  try{
    var f=Number(fps);if(!isFinite(f))f=0;
    state.fps=Math.round(f);
    if(!autoOn())return false;
    if(!bypass&&state.lastStepAt&&(now()-state.lastStepAt)<4000)return false;
    if(f<24){var a=nextStep();return a?apply(a):false;}
    if(f<42){
      lowStreak++;
      if(lowStreak<2)return false;
      lowStreak=0;
      var b=nextStep();return b?apply(b):false;
    }
    lowStreak=0;
    return false;
  }catch(e){return false;}
}

/* 独立 rAF 帧率监测（不依赖显示FPS设置） */
try{
  (function(){
    var frames=0,t0=now();
    function loop(){
      try{
        var t=now();
        var hid=false;
        try{hid=!!document.hidden;}catch(e){}
        if(hid){frames=0;t0=t;}
        else{
          frames++;
          if(t0>0&&(t-t0)>=600){
            judge(frames*1000/(t-t0),false);
            frames=0;t0=t;
          }else if(t0<=0){t0=t;}
        }
      }catch(e){}
      try{requestAnimationFrame(loop);}catch(e){}
    }
    try{requestAnimationFrame(loop);}catch(e){}
  })();
}catch(e){}

/* QA 注入入口：绕过冷却，保留连续2窗逻辑，fps<24 立即降 */
try{
  window.__perfCheck=function(f){
    try{return judge(typeof f==='number'?f:0,true);}catch(e){return false;}
  };
}catch(e){}

/* 首页减量：dust 子 span 裁剪到最多 12 个 */
try{
  var dust=document.getElementById?document.getElementById('v22fdust'):null;
  if(dust&&dust.querySelectorAll){
    var sp=dust.querySelectorAll('span');
    for(var i=12;i<sp.length;i++){
      try{var n=sp[i];if(n&&n.parentNode)n.parentNode.removeChild(n);}catch(e){}
    }
  }
}catch(e){}

/* 首页减量：beam 标准画质降低重绘频率感 */
try{
  var beam=document.getElementById?document.getElementById('v22fbeam'):null;
  var vv=vid();
  if(beam&&beam.style&&vv&&String(vv.quality)==='标准'){beam.style.animationDuration='7s';}
}catch(e){}

/* 调色扫描降频：直接停掉 */
try{
  if(window.__fxPalScan){try{clearInterval(window.__fxPalScan);}catch(e){}window.__fxPalScan=null;}
}catch(e){}

/* spark：改为 2200ms 一次、35% 概率、菜单可见且 fxLevel>0 时小 burst */
try{
  if(window.__fxSpark){try{clearInterval(window.__fxSpark);}catch(e){}window.__fxSpark=null;}
  if(typeof window.__fxBurst==='function'){
    window.__fxSpark=setInterval(function(){
      try{
        if(Math.random()>0.18)return;
        var hidden=false;
        try{
          var m=document.querySelector('#menu,.menu,#v22fmenu,[data-menu]');
          if(m&&window.getComputedStyle){
            var cs=window.getComputedStyle(m);
            if(cs&&(cs.display==='none'||cs.visibility==='hidden'||cs.opacity==='0'||cs.opacity==='0.0'))hidden=true;
            var r=m.getBoundingClientRect?m.getBoundingClientRect():null;
            if(r&&(r.width<=0||r.height<=0))hidden=true;
          }
        }catch(e){}
        if(hidden)return;
        var lv=false;
        try{lv=!!(window.__fxLevel&&window.__fxLevel()>0);}catch(e){lv=false;}
        if(!lv)return;
        var W=window.innerWidth||0,H=window.innerHeight||0;
        window.__fxBurst(W*Math.random(),H*Math.random(),{n:6,tier:3,hue:174,speed:140,size:2,types:['dot']});
      }catch(e){}
    },4200);
  }
}catch(e){}
})();
```