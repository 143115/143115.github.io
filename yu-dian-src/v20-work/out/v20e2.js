/* ============ v20e2: 吞光者(Boss)受伤倍率 + 出口锁 ============ */
(function(){
  try{
    var TAG='v20e2';
    window.__v20=window.__v20||{};
    G.v20=G.v20||{};
    if(window.__v20[TAG+'_on'])return;            // 防重复执行
    window.__v20[TAG+'_on']=true;
    function st(){return G&&G.state==='play'&&!G.tutorial;}
    function hint(t){try{setHint(t);}catch(e){}}
    function banner(t){try{setBanner(t);}catch(e){hint(t);}}
    function hideBossBar(){try{var el=document.getElementById('bossBarWrap');if(el)el.style.display='none';}catch(e){}}
    function resetBoss(){try{G.bossVulnUntil=0;G.bossAlive=true;G.bossDefeated=false;hideBossBar();}catch(e){}}
    resetBoss();
    /* -- 包装 hurtEnemyRef：boss受击倍率 破防x2/关灯x1/开灯x0.4 -- */
    if(!window.__v20._he20&&typeof window.hurtEnemyRef==='function'){
      window.__v20._he20=true;
      var _hurt=window.hurtEnemyRef;
      window.hurtEnemyRef=function(ref,d,kx,ky,stun){
        try{
          if(ref&&ref.type==='boss'&&st()){
            var m=Date.now()<(G.bossVulnUntil||0)?2:(G.lightOn?0.4:1);
            d=d*m;
            var r=_hurt(ref,d,kx,ky,stun);
            try{
              if(!G.bossDefeated&&ref&&(ref.dead||ref.hp<=0)){
                G.bossAlive=false;G.bossDefeated=true;
                G.battery=Math.min(5,(G.battery||0)+1.5);   // 击杀奖励电量
                banner('吞光者已倒下！出口开启，电量+1.5');
                try{sfx('win');}catch(e){}
                hideBossBar();
              }
            }catch(e){}
            return r;
          }
        }catch(e){}
        return _hurt(ref,d,kx,ky,stun);           // 非boss / 非激活态：原样
      };
    }
    /* -- 包装 finishWin：boss存活时封锁胜利 -- */
    if(!window.__v20._fw20&&typeof window.finishWin==='function'){
      window.__v20._fw20=true;
      var _win=window.finishWin;
      window.finishWin=function(){
        try{
          if(st()&&G.bossAlive){
            hint('出口被吞光者封锁——先击败它！');
            try{sfx('deny');}catch(e){}
            return false;
          }
        }catch(e){}
        return _win.apply(this,arguments);
      };
    }
    /* -- 轮询：boss存活时玩家近出口(<90)则出口进度清零；同步存活标记 -- */
    setInterval(function(){
      try{
        if(!st())return;
        var has=false,i,e;
        for(i=0;G.enemies&&i<G.enemies.length;i++){
          e=G.enemies[i];
          if(e&&e.type==='boss'&&!e.dead&&e.hp>0){has=true;break;}
        }
        if(has&&!G.bossDefeated)G.bossAlive=true;
        if(!G.bossAlive)return;
        if(G.data&&G.data.exit&&typeof G.px==='number'){
          var dx=G.px-G.data.exit.x,dy=G.py-G.data.exit.y;
          if(dx*dx+dy*dy<8100)G.exitSec=0;
        }
      }catch(err){}
    },250);
    /* -- startLevel 后重置本段状态 -- */
    if(!window.__v20._sl20&&typeof window.startLevel==='function'){
      window.__v20._sl20=true;
      var _sl=window.startLevel;
      window.startLevel=function(){
        var r=_sl.apply(this,arguments);
        resetBoss();
        return r;
      };
    }
    /* -- QA 钩子（命名空间合并，不覆盖其他段）-- */
    var A={};
    A.name=TAG;
    A.state=function(){return{alive:!!G.bossAlive,defeated:!!G.bossDefeated,vulnMs:Math.max(0,(G.bossVulnUntil||0)-Date.now())};};
    A.setVuln=function(ms){var t=ms==null?6000:ms;G.bossVulnUntil=Date.now()+t;hint('[QA] 破防窗口 '+Math.round(t/1000)+'s');};
    A.findBoss=function(){for(var i=0;G.enemies&&i<G.enemies.length;i++){var e=G.enemies[i];if(e&&e.type==='boss'&&!e.dead)return e;}return null;};
    A.hurtBoss=function(d){var b=A.findBoss();if(!b){hint('[QA] 场上无boss');return false;}try{hurtEnemyRef(b,d||30,0,0,0);}catch(e){}return true;};
    A.killBoss=function(){var b=A.findBoss();if(!b){hint('[QA] 场上无boss');return false;}try{hurtEnemyRef(b,999999,0,0,0);}catch(e){}return true;};
    A.lockExit=function(){G.bossAlive=true;G.bossDefeated=false;};
    A.unlockExit=function(){G.bossAlive=false;G.bossDefeated=true;hideBossBar();};
    Object.assign(window.__v20,A);
    G.v20[TAG]=Object.assign(G.v20[TAG]||{},A);
  }catch(err){}
})();