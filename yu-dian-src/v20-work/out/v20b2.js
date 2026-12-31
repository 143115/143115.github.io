(function(){
  try{
    var W=window,D=document,S={cleaned:0,runs:0};
    var WIN='通关说明：达到出口撤离；评级：SSS≥92 SS≥82 S≥68 A≥52 B≥38';
    var RULE='评级：SSS≥92　SS≥82　S≥68　A≥52　B≥38';
    var TID='v20ResultRule',HELP='v20Help';
    try{if(W.__v20b2Timer)clearInterval(W.__v20b2Timer);}catch(e){}
    function ruleText(t){
      t=String(t||'');
      return /S＝片段|S=片段|评级规则|评分规则/.test(t)||
        (t.indexOf('剩电')>=0&&(t.indexOf('3.4')>=0||t.indexOf('≥')>=0||t.indexOf('>=')>=0))||
        (t.indexOf('SSS')>=0&&(t.indexOf('≥')>=0||t.indexOf('=')>=0))||
        (/(评级|评分)/.test(t)&&/\d/.test(t))||
        /SS≥82|S≥68|A≥52|B≥38/.test(t);
    }
    function clean(){
      try{
        var rb=D.getElementById('resultBody');
        if(rb){
          var own=Array.prototype.slice.call(rb.querySelectorAll?rb.querySelectorAll('#'+TID):[]);
          for(var i=1;i<own.length;i++)if(own[i].parentNode)own[i].parentNode.removeChild(own[i]);
          var els=Array.prototype.slice.call(rb.querySelectorAll?rb.querySelectorAll('div,p,li,section,span'):[]);
          for(i=els.length-1;i>=0;i--){
            var el=els[i];
            if(!el||el.id===TID)continue;
            if(el.querySelector&&el.querySelector('#'+TID))continue;
            if(el.children&&el.children.length)continue;
            if(ruleText(el.textContent)&&el.parentNode)el.parentNode.removeChild(el);
          }
          var nodes=Array.prototype.slice.call(rb.childNodes||[]);
          for(i=0;i<nodes.length;i++){
            var n=nodes[i];
            if(n.nodeType!==3)continue;
            var txt=n.nodeValue||'';
            if(txt.indexOf('\n')>=0){
              n.nodeValue=txt.split('\n').filter(function(x){return !ruleText(x);}).join('\n');
            }else if(ruleText(txt)&&txt.length<180&&n.parentNode)n.parentNode.removeChild(n);
          }
          if(!D.getElementById(TID)){
            var d=D.createElement('div');
            d.id=TID;d.textContent=RULE;
            d.style.cssText='margin-top:8px;color:#ffe873;line-height:1.45;';
            rb.appendChild(d);
          }
          S.cleaned++;
        }
        var wr=D.getElementById('winRule');
        if(wr&&wr.textContent!==WIN)wr.textContent=WIN;
      }catch(e){}
    }
    function ensureTutorial(){
      try{
        if(typeof TUT_STEPS==='undefined'||!TUT_STEPS||!TUT_STEPS.push)return;
        var has=TUT_STEPS.some(function(s){return s&&s.__v20b2;});
        if(has)return;
        function step(title,text){
          return {title:title,name:title,text:text,desc:text,body:text,tip:text,task:'attack',__v20b2:1};
        }
        TUT_STEPS.push(
          step('闪光 R','按 R 释放闪光，消耗电量并控制近身敌人；闪光有冷却，注意剩余电量。'),
          step('电力 Tab / 1-5','按 Tab 循环切换电力模式，或按 1-5 直接选择；模式会改变耗电、攻击、照明与移动。'),
          step('窥视者 + 紧急电源','窥视者会混入敌群，注意辨认；电量归零会触发 10 秒紧急电源，及时到充电桩重启。'),
          step('回声 E + 诱饵 G','按 E 释放回声探查周围，按 G 投放诱饵吸引敌人，两者都可用来争取撤离时间。')
        );
      }catch(e){}
    }
    function menuHelp(){
      try{
        var el=D.getElementById(HELP),host=null;
        if(!el){
          host=D.getElementById('menu')||D.getElementById('menuPanel')||
            D.getElementById('startMenu')||D.querySelector('.menu')||D.querySelector('.menuBox');
          if(!host){
            var bs=Array.prototype.slice.call(D.querySelectorAll?D.querySelectorAll('button'):[]);
            for(var i=0;i<bs.length;i++)if(/开始|进入游戏|新游戏/.test(bs[i].textContent||'')){host=bs[i].parentElement;break;}
          }
          el=D.createElement('div');el.id=HELP;
          el.style.cssText=(host&&host!==D.body?'':'position:fixed;left:14px;bottom:14px;z-index:65;')+
            'margin-top:10px;padding:7px 10px;background:rgba(20,26,34,.82);color:#ffe873;'+
            'border:1px solid #6b7a8c;border-radius:9px;font-size:12px;line-height:1.35;max-width:92vw;';
          (host||D.body).appendChild(el);
        }
        el.textContent='操作：WASD移动｜闪光R｜电力Tab/1-5｜窥视者与紧急电源｜回声E｜诱饵G｜左键手电';
      }catch(e){}
    }
    function apply(){
      try{if(G)G.version='v20';}catch(e){}
      try{D.title='余电 v20 · 只剩5%电量';}catch(e){}
      clean();menuHelp();
    }
    var oldShow=W.showResult;
    if(typeof oldShow==='function'&&!oldShow.__v20b2Wrapped){
      var wrapped=function(){
        var r=oldShow.apply(this,arguments);
        try{clean();setTimeout(clean,0);setTimeout(clean,80);}catch(e){}
        return r;
      };
      wrapped.__v20b2Wrapped=true;wrapped.__v20b2Orig=oldShow;
      W.showResult=wrapped;
      try{showResult=wrapped;}catch(e){}
    }
    ensureTutorial();apply();
    W.__v20b2Timer=setInterval(function(){
      try{ensureTutorial();apply();}catch(e){}
    },400);
    var api={
      version:'v20b2',winRule:WIN,rule:RULE,state:S,
      clean:clean,apply:apply,ensureTutorial:ensureTutorial,menuHelp:menuHelp,
      tutorialSteps:function(){return TUT_STEPS.filter(function(s){return s&&s.__v20b2;});}
    };
    try{if(G){G.v20=G.v20||{};Object.assign(G.v20,api);}}catch(e){}
    W.__v20=W.__v20||{};Object.assign(W.__v20,api);
  }catch(e){}
})();