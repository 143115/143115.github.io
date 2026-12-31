/* ===== v20i: watcher AI 自校正 + Boss 击败校正 ===== */
(function(){
  try{
    var CS=(typeof GameScene!=='undefined')?GameScene:(window.GameScene||null);
    var PR=CS?CS.prototype:null;
    var V={wrap:null,orig:null,busy:false,bossGone:false,fixes:0};
    function tideOn(){try{var t=G.tide;if(!t)return false;
      if(t.phase==='active'||t.phase==='blackout'||t.active===true)return true;}catch(e){}return false;}
    function decoyPos(){try{
      var on=(typeof decoyActive!=='undefined'&&decoyActive)||(G&&G.decoyActive);
      if(on){var d=(G.decoy&&G.decoy.x!=null)?G.decoy:(G.decoyX!=null?{x:G.decoyX,y:G.decoyY}:null);if(d)return d;}
    }catch(e){}return null;}
    function stop(ref){var b=ref.sprite&&ref.sprite.body;if(b){b.velocity.x=0;b.velocity.y=0;}}
    function drive(ref,tx,ty,sp){var b=ref.sprite&&ref.sprite.body;if(!b)return;
      var vx=tx-ref.x,vy=ty-ref.y,d=Math.hypot(vx,vy);
      if(d<2){stop(ref);return;}b.velocity.x=vx/d*sp;b.velocity.y=vy/d*sp;}
    function litOn(ref){try{
      if(!G.lightOn||G.paused)return false;
      var f=(G.focus==null||G.focus<0||G.focus>2)?1:G.focus;
      var rng=[430,340,260][f]*((G.mods&&G.mods.lightRange)||1),half=[.32,.55,.85][f];
      var dx=ref.x-G.px,dy=ref.y-G.py;if(Math.hypot(dx,dy)>rng)return false;
      var da=Math.abs(Math.atan2(dy,dx)-G.aimAngle);da=Math.min(da,Math.PI*2-da);
      if(da>half)return false;
      return G.hasLOS?!!G.hasLOS(G.px,G.py,ref.x,ref.y):true;
    }catch(e){return false;}}
    function watcherAI(ref){
      if(ref.sprite){ref.x=ref.sprite.x;ref.y=ref.sprite.y;}
      if(ref.watcherState==='pending'||ref.pending===true){
        ref.watcherState='pending';ref.state='pending';stop(ref);return true;}
      if(tideOn()){ref.watcherState='chase';ref.state='chase';drive(ref,G.px,G.py,190);return true;}
      if(litOn(ref)){ref.watcherState='frozen';ref.state='frozen';stop(ref);return true;}
      var d=decoyPos();
      if(d){ref.watcherState='decoy';ref.state='decoy';drive(ref,d.x,d.y,150);return true;}
      return false;}
    V.wrap=function(ref,dt){
      try{if(!V.busy&&G&&G.state==='play'&&!G.tutorial&&ref&&ref.type==='watcher'&&!ref.dead&&watcherAI(ref))return;}
      catch(e){}
      if(V.busy)return;
      V.busy=true;
      try{return V.orig?V.orig.call(this,ref,dt):undefined;}finally{V.busy=false;}};
    V.wrap.__v20iFix='v20i';
    function ensureWrap(){try{
      if(!PR||!PR.enemyAI||PR.enemyAI===V.wrap)return;
      V.orig=PR.enemyAI;PR.enemyAI=V.wrap;V.fixes++;
    }catch(e){}}
    ensureWrap();
    setInterval(function(){try{
      ensureWrap();
      var b=G&&G.boss;
      if(b&&!V.bossGone&&(b.dead||b.hp<=0)){
        V.bossGone=true;G.bossAlive=false;G.bossDefeated=true;
        var w=document.getElementById('bossBarWrap');
        if(w)w.style.display='none';
        var w2=window.bossBarWrap||G.bossBarWrap;
        if(w2&&w2.style)w2.style.display='none';}
      if(!b)V.bossGone=false;
    }catch(e){}},100);
    try{var _sl=window.startLevel;
      if(_sl&&!_sl.__v20iSL){
        var wsl=function(){V.bossGone=false;return _sl.apply(this,arguments);};
        wsl.__v20iSL=true;window.startLevel=wsl;}
    }catch(e){}
    G.v20=G.v20||{};
    Object.assign(G.v20,{v20i:{name:'v20i',state:V,ensureWrap:ensureWrap,watchWrap:V.wrap}});
    window.__v20=window.__v20||{};
    Object.assign(window.__v20,{v20i:{name:'v20i',state:V,ensureWrap:ensureWrap,watchWrap:V.wrap}});
  }catch(e){}
})();