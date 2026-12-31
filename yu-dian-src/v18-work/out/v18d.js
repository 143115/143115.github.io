;(function(){
  try{
    if (typeof G === 'undefined' || !G) return;
    if (G._v18d) return;
    G._v18d = true;

    var nowMs = function(){ return Date.now(); };
    function sceneProto(){
      try{
        var s = G.scene;
        if (s && s.constructor && s.constructor.prototype) return s.constructor.prototype;
      }catch(e){}
      try{ if (window.GameScene && window.GameScene.prototype) return window.GameScene.prototype; }catch(e){}
      return null;
    }
    function pick(holderA, holderB, key){
      try{ if (holderA && typeof holderA[key] !== 'undefined') return holderA[key]; }catch(e){}
      try{ if (holderB && typeof holderB[key] !== 'undefined') return holderB[key]; }catch(e){}
      return undefined;
    }
    function computeRemain(lock, heat){
      var r = 0;
      try{
        if (typeof lock === 'number' && lock > r) r = lock;
        var h = Math.max(0, ((typeof heat === 'number' ? heat : 0) - 40) / 22);
        if (h > r) r = h;
      }catch(e){}
      return Math.round(r * 10) / 10;
    }
    function norm(a){
      while (a > Math.PI) a -= Math.PI * 2;
      while (a < -Math.PI) a += Math.PI * 2;
      return a;
    }

    /* ---------- #heatTxt ---------- */
    function ensureHeatTxt(){
      var el = document.getElementById('heatTxt');
      if (!el){
        el = document.createElement('div');
        el.id = 'heatTxt';
        el.style.cssText = 'position:fixed;left:50%;top:48px;transform:translateX(-50%);z-index:26;' +
          'font:12px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;color:#ff9a3c;' +
          'pointer-events:none;white-space:nowrap;text-shadow:0 1px 3px #000;display:none;';
        (document.body || document.documentElement).appendChild(el);
      }
      try{
        var wrap = document.getElementById('heatBarWrap') || document.getElementById('heatBar');
        if (wrap && wrap.getBoundingClientRect){
          var r = wrap.getBoundingClientRect();
          if (r && r.height) el.style.top = Math.max(2, Math.round(r.bottom + 4)) + 'px';
        }
      }catch(e){}
      return el;
    }

    var proto = sceneProto();

    /* ---------- 1. 过热同步：包装 update ---------- */
    if (proto && typeof proto.update === 'function' && !proto.update.__v18d){
      var origUpdate = proto.update;
      var wUpdate = function(time, delta){
        var r = origUpdate.apply(this, arguments);
        try{
          var s = this, g = G;
          var hasS = (s && typeof s.heat !== 'undefined');
          var heat = hasS ? (s.heat || 0) : (g.heat || 0);
          var lock = hasS ? (s.heatLock || 0) : (g.heatLock || 0);
          var over = hasS ? !!s.overheated : !!g.overheated;
          var dt = delta;
          if (typeof dt !== 'number' || !isFinite(dt) || dt <= 0) dt = 16;
          if (dt > 3) dt = dt / 1000;
          if (dt > 0.5) dt = 0.5;
          if (over && lock <= 0){
            var nh = Math.max(0, heat - 22 * dt);
            heat = nh;
            if (hasS) s.heat = nh; else g.heat = nh;
            if (nh < 40){
              over = false;
              if (hasS) s.overheated = false; else g.overheated = false;
            }
          }
          var remain = over ? computeRemain(lock, heat) : 0;
          g.heatRemain = remain;
          var el = ensureHeatTxt();
          if (over){
            el.textContent = '🔥 过热散热中 ' + remain.toFixed(1) + 's';
            el.style.display = 'block';
          } else {
            el.textContent = '';
            el.style.display = 'none';
          }
        }catch(e){}
        return r;
      };
      wUpdate.__v18d = true;
      proto.update = wUpdate;
    }

    /* ---------- 1b. 包装 toggleLight ---------- */
    try{
      var tgt = null;
      if (typeof window.toggleLight === 'function') tgt = window;
      if (!tgt && typeof G.toggleLight === 'function') tgt = G;
      if (tgt && typeof tgt.toggleLight === 'function' && !tgt.toggleLight.__v18d){
        var origToggle = tgt.toggleLight;
        var wToggle = function(){
          try{
            var over = !!pick(G, G.scene, 'overheated');
            var lock = pick(G, G.scene, 'heatLock') || 0;
            var heat = pick(G, G.scene, 'heat') || 0;
            var lightOn = !!pick(G, G.scene, 'lightOn');
            if (!lightOn && (over || lock > 0)){
              var remain = computeRemain(lock, heat);
              G.heatRemain = remain;
              G.heatHintSec = remain;
              if (typeof G.setHint === 'function') G.setHint('手电过热，散热中 ' + remain.toFixed(1) + 's');
              return false;
            }
          }catch(e){}
          return origToggle.apply(this, arguments);
        };
        wToggle.__v18d = true;
        tgt.toggleLight = wToggle;
      }
    }catch(e){}

    /* ---------- 2. 受击方向用实际来源 ---------- */
    function startHurtDirLock(){
      try{
        if (G._hurtDirTimer){ clearInterval(G._hurtDirTimer); G._hurtDirTimer = null; }
        var end = nowMs() + 650;
        var tick = function(){
          try{
            if (nowMs() > end){
              if (G._hurtDirTimer){ clearInterval(G._hurtDirTimer); G._hurtDirTimer = null; }
              return;
            }
            var src = G.lastHurtSrc;
            if (!src || typeof src.x !== 'number') return;
            var ang = Math.atan2((src.y || 0) - (G.py || 0), (src.x || 0) - (G.px || 0));
            G.lastHurtAngle = ang;
            G.lastHurtAt = nowMs();
            var el = document.getElementById('hurtDir');
            if (el){
              el.style.display = 'block';
              el.style.transform = 'rotate(' + (ang * 180 / Math.PI + 90) + 'deg)';
            }
          }catch(e){}
        };
        tick();
        G._hurtDirTimer = setInterval(tick, 50);
      }catch(e){}
    }

    if (proto){
      var srcHooks = ['onEshotPlayer', 'onEnemyTouch'];
      for (var hi = 0; hi < srcHooks.length; hi++){
        (function(name){
          try{
            var f = proto[name];
            if (typeof f !== 'function' || f.__v18d) return;
            var w = function(){
              try{
                var s = arguments[1];
                if (s && typeof s.x === 'number' && typeof s.y === 'number'){
                  G._pendingHurtSrc = { x: s.x, y: s.y, at: nowMs() };
                }
              }catch(e){}
              return f.apply(this, arguments);
            };
            w.__v18d = true;
            proto[name] = w;
          }catch(e){}
        })(srcHooks[hi]);
      }

      try{
        if (typeof proto.hurtPlayer === 'function' && !proto.hurtPlayer.__v18d){
          var origHurt = proto.hurtPlayer;
          var wHurt = function(d, dr, src){
            var source = null;
            try{
              if (src && typeof src.x === 'number' && typeof src.y === 'number') source = { x: src.x, y: src.y };
              if (!source){
                var p = G._pendingHurtSrc;
                if (p && typeof p.x === 'number' && (nowMs() - p.at) < 500) source = { x: p.x, y: p.y };
              }
            }catch(e){}
            if (source){
              G.lastHurtSrc = source;
              G.lastHurtAngle = Math.atan2(source.y - (G.py || 0), source.x - (G.px || 0));
              G.lastHurtAt = nowMs();
            }
            var r = origHurt.apply(this, arguments);
            if (source) startHurtDirLock();
            return r;
          };
          wHurt.__v18d = true;
          proto.hurtPlayer = wHurt;
        }
      }catch(e){}
    }

    /* ---------- 3. 墙体阴影 + 低电闪烁 ---------- */
    function v18dDarkOverlay(){
      var canvas = document.getElementById('darkCanvas');
      if (!canvas || !canvas.getContext) return;
      var ctx = canvas.getContext('2d');
      if (!ctx) return;
      var st = String(pick(G, G.scene, 'state') || '');
      var lightOn = !!pick(G, G.scene, 'lightOn');
      var okState = (st === 'play' || st === 'talent' || st === 'wardrobe' || st === 'win' || st === 'dead');
      G.shadowOk = false;
      G.shadowCount = 0;
      if (!lightOn || !okState) return;
      var cam = null;
      try{ cam = (G.scene && G.scene.cameras && G.scene.cameras.main) ? G.scene.cameras.main : null; }catch(e){}
      if (!cam) return;
      var rect = canvas.getBoundingClientRect();
      if (!rect || !rect.width || !rect.height) return;
      var camW = cam.width || 0;
      if (!camW){
        try{ camW = (G.scene.game && G.scene.game.config && G.scene.game.config.width) || 960; }catch(e){ camW = 960; }
      }
      var k = rect.width / camW;
      if (!(k > 0)) return;
      var dpr = 1;
      try{ dpr = Math.min(2, window.devicePixelRatio || 1); }catch(e){ dpr = 1; }
      var sx0 = cam.scrollX || 0, sy0 = cam.scrollY || 0;
      var ppx = ((G.px || 0) - sx0) * k, ppy = ((G.py || 0) - sy0) * k;
      var focus = parseInt(pick(G, G.scene, 'focus'), 10);
      if (!(focus >= 0 && focus <= 2)) focus = 0;
      var ranges = [430, 340, 260];
      var reach = ranges[focus] + 80;
      var aim = (typeof pick(G, G.scene, 'aimAngle') === 'number') ? pick(G, G.scene, 'aimAngle') : 0;
      var rooms = (G.data && G.data.rooms) ? G.data.rooms : [];
      var count = 0;
      var d260 = 260 * k;
      ctx.save();
      try{ ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }catch(e){}
      ctx.fillStyle = 'rgba(1,3,10,0.92)';
      for (var ri = 0; ri < rooms.length; ri++){
        var bl = rooms[ri] && rooms[ri].blocks;
        if (!bl) continue;
        for (var bi = 0; bi < bl.length; bi++){
          try{
            var b = bl[bi];
            if (!b) continue;
            var cx = (b.x || 0) + (b.w || 0) / 2;
            var cy = (b.y || 0) + (b.h || 0) / 2;
            var dx = cx - (G.px || 0), dy = cy - (G.py || 0);
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > reach) continue;
            if (Math.abs(norm(Math.atan2(dy, dx) - aim)) >= 1.2) continue;
            var corners = [
              [(b.x || 0) - sx0, (b.y || 0) - sy0],
              [(b.x || 0) + (b.w || 0) - sx0, (b.y || 0) - sy0],
              [(b.x || 0) + (b.w || 0) - sx0, (b.y || 0) + (b.h || 0) - sy0],
              [(b.x || 0) - sx0, (b.y || 0) + (b.h || 0) - sy0]
            ];
            var pts = [], i, minX = 0, maxX = 0, minA = Infinity, maxA = -Infinity, a;
            for (i = 0; i < 4; i++){
              var pxs = corners[i][0] * k, pys = corners[i][1] * k;
              a = Math.atan2(pys - ppy, pxs - ppx);
              pts.push({ x: pxs, y: pys, a: a });
              if (a < minA){ minA = a; minX = i; }
              if (a > maxA){ maxA = a; maxX = i; }
            }
            var n1 = pts[minX], n2 = pts[maxX];
            function proj(p){
              var vx = p.x - ppx, vy = p.y - ppy;
              var L = Math.sqrt(vx * vx + vy * vy) || 1;
              return { x: p.x + vx / L * d260, y: p.y + vy / L * d260 };
            }
            var q1 = proj(n1), q2 = proj(n2);
            ctx.beginPath();
            ctx.moveTo(n1.x, n1.y);
            ctx.lineTo(n2.x, n2.y);
            ctx.lineTo(q2.x, q2.y);
            ctx.lineTo(q1.x, q1.y);
            ctx.closePath();
            ctx.fill();
            count++;
          }catch(e){}
        }
      }
      G.shadowCount = count;
      G.shadowOk = true;

      var battery = pick(G, G.scene, 'battery');
      if (typeof battery === 'number' && battery < 0.8){
        var alpha = 0.10 + 0.10 * Math.sin(nowMs() / 90);
        if (Math.random() < 0.05) alpha = 0.25;
        ctx.fillStyle = 'rgba(1,3,10,' + alpha.toFixed(3) + ')';
        ctx.fillRect(0, 0, rect.width, rect.height);
        G.flickerOk = true;
        G.flickerAlpha = alpha;
      } else {
        G.flickerOk = false;
        G.flickerAlpha = 0;
      }
      try{ ctx.restore(); }catch(e){}
    }

    if (proto && typeof proto.updateDarkness === 'function' && !proto.updateDarkness.__v18d){
      var origDark = proto.updateDarkness;
      var wDark = function(){
        var r = origDark.apply(this, arguments);
        try{ v18dDarkOverlay(); }catch(e){}
        return r;
      };
      wDark.__v18d = true;
      proto.updateDarkness = wDark;
    }
  }catch(err){ if (window && window.console && console.warn) console.warn('[v18d]', err); }
})();