/* ===== v20h：watcher 最外层AI重构 + winRule评级提示 + flashCd暂停保护 ===== */
(function(){
  try{
    window.__v20 = window.__v20 || {};
    G.v20 = G.v20 || {};
    var V = window.__v20;
    function angDiff(a,b){var d=(a-b)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;}
    function syncPos(r){var s=r.sprite,so=s&&s.sprite?s.sprite:s;if(so&&typeof so.x==='number'){r.x=so.x;r.y=so.y;return true;}return false;}
    function setVel(r,vx,vy){var b=r.sprite&&r.sprite.body;if(b&&b.velocity){b.velocity.x=vx;b.velocity.y=vy;}}
    function moveTo(r,tx,ty,sp){var dx=tx-r.x,dy=ty-r.y,d=Math.sqrt(dx*dx+dy*dy)||1;setVel(r,dx/d*sp,dy/d*sp);}
    function decoy(){var d=(G.v20&&G.v20.decoy)||(V&&V.decoy);if(!d||typeof d.x!=='number')return null;return (d.t>0||d.active||d.on)?d:null;}
    if(typeof GameScene!=='undefined'&&GameScene.prototype&&GameScene.prototype.enemyAI&&!GameScene.prototype.__v20hAI){
      var origAI=GameScene.prototype.enemyAI;
      GameScene.prototype.enemyAI=function(ref,dt){
        try{
          if(!ref||ref.type!=='watcher'||ref.dead||G.state!=='play'||G.tutorial)return origAI.call(this,ref,dt);
          syncPos(ref);
          var st=null;
          if(G.tide&&G.tide.phase==='active'){
            st='chase';ref.frozen=false;moveTo(ref,G.px,G.py,190);
          }else if(G.lightOn&&G.mods){
            var f=Math.max(0,Math.min(2,G.focus||0));
            var rng=[430,340,260][f]*(G.mods.lightRange||1);
            var dx=ref.x-G.px,dy=ref.y-G.py,dist=Math.sqrt(dx*dx+dy*dy);
            if(dist<=rng&&G.hasLOS(G.px,G.py,ref.x,ref.y)&&Math.abs(angDiff(Math.atan2(dy,dx),G.aimAngle||0))<=[.32,.55,.85][f]){
              st='frozen';setVel(ref,0,0);
            }
          }
          if(!st&&ref.watcherState==='pending'){st='pending';setVel(ref,0,0);}
          if(!st){var dc=decoy();if(dc){st='chase';moveTo(ref,dc.x,dc.y,190);}}
          if(st){ref.state=st;ref.watcherState=st;return;}
          var out=origAI.call(this,ref,dt);
          if(ref.watcherState!==ref.state)ref.watcherState=ref.state;
          return out;
        }catch(e){try{return origAI.call(this,ref,dt);}catch(e2){}}
      };
      GameScene.prototype.__v20hAI=true;
    }
    setInterval(function(){
      try{
        var el=document.getElementById('winRule');
        if(!el)return;
        var t=el.textContent||'';
        if(t.indexOf('怎么算通关')<0){el.textContent='怎么算通关：抵达出口并停留至撤离倒计时结束即获胜。'+t;t=el.textContent;}
        if(t.indexOf('SSS')<0)el.textContent=t+' 评级：SSS≥92 SS≥82 S≥68 A≥52 B≥38';
      }catch(e){}
    },100);
    var fcRec=0;
    setInterval(function(){
      try{
        if(G.paused||G.state!=='play'){G.flashCd=Math.max(G.flashCd||0,fcRec);fcRec=G.flashCd;}
        else fcRec=G.flashCd||0;
      }catch(e){}
    },5);
    function resetSeg(){
      try{
        fcRec=0;
        (G.enemies||[]).forEach(function(en){if(en&&en.type==='watcher')delete en.watcherState;});
      }catch(e){}
    }
    if(!window.__v20hSL){
      var origSL=window.startLevel;
      if(typeof origSL==='function'){
        window.startLevel=function(){
          try{resetSeg();}catch(e){}
          return origSL.apply(this,arguments);
        };
        window.__v20hSL=true;
      }
    }
    var hooks={seg:'v20h',aiWrapped:!!GameScene.prototype.__v20hAI,flashRec:function(){return fcRec;},
      setWatcherState:function(r,s){try{if(r){r.state=s;r.watcherState=s;}}catch(e){}},
      decoyRef:decoy,resetSeg:resetSeg};
    Object.assign(window.__v20,hooks);
    Object.assign(G.v20,hooks);
  }catch(e){}
})();