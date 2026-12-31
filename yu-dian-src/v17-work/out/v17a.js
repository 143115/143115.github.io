(function(){
try{
  if(typeof GameScene==='undefined') return;
  var G = window.G || (window.G = {});
  var DC=null, DCTX=null, dpr=1, cw=0, ch=0;

  function resizeDark(){
    try{
      if(!DC) return;
      var w=Math.max(1, window.innerWidth||1);
      var h=Math.max(1, window.innerHeight||1);
      var d=Math.min(2, window.devicePixelRatio||1);
      if(w===cw && h===ch && d===dpr) return;
      cw=w; ch=h; dpr=d;
      DC.width=Math.round(w*d);
      DC.height=Math.round(h*d);
    }catch(e){}
  }

  function ensureDarkCanvas(){
    try{
      if(DC && document.body && document.body.contains(DC)) return DC;
      DC=document.getElementById('darkCanvas');
      if(!DC){
        DC=document.createElement('canvas');
        DC.id='darkCanvas';
      }
      var s=DC.style;
      s.position='fixed';
      s.left='0px'; s.top='0px';
      if('inset' in s) s.inset='0';
      s.width='100%'; s.height='100%';
      s.zIndex='10';
      s.pointerEvents='none';
      s.display='block';
      if(document.body && !document.body.contains(DC)) document.body.appendChild(DC);
      DCTX=DC.getContext('2d');
      if(DCTX){ cw=0; ch=0; dpr=1; resizeDark(); }
    }catch(e){ DC=null; DCTX=null; }
    return DC;
  }

  try{
    window.addEventListener('resize', resizeDark);
    window.addEventListener('orientationchange', function(){ setTimeout(resizeDark,120); });
  }catch(e){}

  function clampi(v){ v=v|0; if(v<0)v=0; if(v>2)v=2; return v; }

  function worldToScreen(scene, x, y, cam, k, rect){
    return [ (x - cam.scrollX)*k + rect.left, (y - cam.scrollY)*k + rect.top ];
  }

  var _prevUpdateDarkness = (typeof GameScene.prototype.updateDarkness==='function') ? GameScene.prototype.updateDarkness : null;

  GameScene.prototype.updateDarkness = function(){
    try{
      if(!this._darkHidden){
        this._darkHidden = true;
        try{
          if(this.darkRT && typeof this.darkRT.setVisible==='function') this.darkRT.setVisible(false);
          if(this.darkRT && this.darkRT.visible===undefined) this.darkRT.visible=false;
        }catch(e){}
      }

      ensureDarkCanvas();
      if(!DC || !DCTX){ G.darkCanvasOk=false; return; }
      resizeDark();

      DCTX.setTransform(dpr,0,0,dpr,0,0);
      DCTX.globalCompositeOperation='source-over';

      if(G.state!=='play' || !this.player){
        DCTX.clearRect(0,0,cw,ch);
        G.darkCanvasOk=true;
        return;
      }

      var p=this.player;
      if(!p || (typeof p.x!=='number')) return;
      var px=(typeof p.x==='number')?p.x:(G.px||0);
      var py=(typeof p.y==='number')?p.y:(G.py||0);

      var cam=this.cameras.main;
      if(!cam) return;

      var el=document.querySelector('#game canvas');
      var rect=el?el.getBoundingClientRect():DC.getBoundingClientRect();
      if(!rect || !rect.width || !rect.height) return;

      var camW=cam.width||1;
      var k=rect.width/camW;
      if(!isFinite(k) || k<=0) k=1;

      var scr=worldToScreen(this,px,py,cam,k,rect);
      var sx=scr[0], sy=scr[1];

      var tide=!!(G.tide && G.tide.phase==='active');
      var lightOn=!!G.lightOn;
      var focus=clampi(G.focus||0);

      var dp=G.darkParams||{};
      var fr=(dp.fanRange&&dp.fanRange[focus]!==undefined)?dp.fanRange[focus]:(dp.fanRange?dp.fanRange[0]:430);
      var fh=(dp.fanHalf&&dp.fanHalf[focus]!==undefined)?dp.fanHalf[focus]:(dp.fanHalf?dp.fanHalf[0]:0.32);
      var mods=G.mods||{};

      var alpha = tide ? 0.99 : (lightOn ? 0.94 : 0.985);
      var b=G.battery;
      if(typeof b==='number'){
        var bv=(b<=1)?b:(b/100);
        if(bv<0.5) alpha+=0.02;
      }
      if(alpha>0.995) alpha=0.995;

      DCTX.globalCompositeOperation='source-over';
      DCTX.fillStyle='rgba(1,3,10,'+alpha+')';
      DCTX.fillRect(0,0,cw,ch);

      DCTX.globalCompositeOperation='destination-out';

      var gr = tide ? 44 : (lightOn ? 92 : ((typeof mods.nvR==='number')?mods.nvR:78));
      if(gr<1) gr=1;
      var gi = tide ? 0.8 : (lightOn ? 1 : Math.min(1, ((typeof mods.nvA==='number')?mods.nvA:0)+0.35));
      var grPx=Math.max(1, gr*k);
      var g1=DCTX.createRadialGradient(sx,sy,0,sx,sy,grPx);
      g1.addColorStop(0,'rgba(0,0,0,'+gi+')');
      g1.addColorStop(0.55,'rgba(0,0,0,'+(gi*0.55)+')');
      g1.addColorStop(1,'rgba(0,0,0,0)');
      DCTX.beginPath();
      DCTX.arc(sx,sy,grPx,0,Math.PI*2);
      DCTX.fillStyle=g1;
      DCTX.fill();

      var fanRangeCur=0;
      var aim=(typeof G.aimAngle==='number')?G.aimAngle:0;
      var lr=(typeof mods.lightRange==='number')?mods.lightRange:1;
      var range=fr*lr;
      if(lightOn && !tide && range>1){
        fanRangeCur=range;
        var rPx=Math.max(2, range*k);
        var g2=DCTX.createRadialGradient(sx,sy,0,sx,sy,rPx);
        g2.addColorStop(0,'rgba(0,0,0,1)');
        g2.addColorStop(0.55,'rgba(0,0,0,0.92)');
        g2.addColorStop(0.85,'rgba(0,0,0,0.45)');
        g2.addColorStop(1,'rgba(0,0,0,0)');
        for(var pass=0;pass<2;pass++){
          DCTX.beginPath();
          DCTX.moveTo(sx,sy);
          DCTX.arc(sx,sy,rPx,aim-fh,aim+fh);
          DCTX.closePath();
          DCTX.fillStyle=g2;
          DCTX.fill();
        }
      }

      var saves=G.saves;
      if(saves && saves.length){
        for(var i=0;i<saves.length;i++){
          var sp=saves[i];
          if(!sp) continue;
          var spx=null, spy=null;
          if(typeof sp==='number'){ continue; }
          if(typeof sp.x==='number' && typeof sp.y==='number'){ spx=sp.x; spy=sp.y; }
          else if(sp.pos && typeof sp.pos.x==='number' && typeof sp.pos.y==='number'){ spx=sp.pos.x; spy=sp.pos.y; }
          else if(sp[0] && typeof sp[0].x==='number'){ spx=sp[0].x; spy=sp[0].y; }
          if(spx===null || spy===null) continue;
          if(sp.active===false || sp.on===false || sp.lit===false) continue;
          var s2=worldToScreen(this,spx,spy,cam,k,rect);
          var rr=Math.max(1,70*k);
          var g3=DCTX.createRadialGradient(s2[0],s2[1],0,s2[0],s2[1],rr);
          g3.addColorStop(0,'rgba(0,0,0,0.65)');
          g3.addColorStop(0.55,'rgba(0,0,0,0.36)');
          g3.addColorStop(1,'rgba(0,0,0,0)');
          DCTX.beginPath();
          DCTX.arc(s2[0],s2[1],rr,0,Math.PI*2);
          DCTX.fillStyle=g3;
          DCTX.fill();
        }
      }

      DCTX.globalCompositeOperation='source-over';

      if(lightOn && !tide && fanRangeCur>1){
        var wPx=Math.max(2, fanRangeCur*k);
        var g4=DCTX.createRadialGradient(sx,sy,0,sx,sy,wPx);
        g4.addColorStop(0,'rgba(255,240,190,0.20)');
        g4.addColorStop(0.6,'rgba(255,230,170,0.08)');
        g4.addColorStop(1,'rgba(255,230,170,0)');
        DCTX.beginPath();
        DCTX.moveTo(sx,sy);
        DCTX.arc(sx,sy,wPx,aim-fh,aim+fh);
        DCTX.closePath();
        DCTX.fillStyle=g4;
        DCTX.fill();
      }

      G.darkAlpha=alpha;
      G.glowRadius=gr;
      G.fanRangeCur=fanRangeCur;
      G.fanHalfCur=fh;
      G.darkCanvasOk=true;
      G.darkDrawCount=(G.darkDrawCount||0)+1;
    }catch(e){}
  };

  ensureDarkCanvas();
}catch(e){}
})();