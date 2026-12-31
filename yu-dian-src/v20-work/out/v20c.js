(function () {
  try {
    if (window.__v20cLoaded) return;
    window.__v20cLoaded = true;
    var nowMs = function () { return Date.now(); };
    var finite = function (v) { return typeof v === 'number' && isFinite(v); };
    var num = function (v, d) { return finite(v) ? v : d; };
    var playMode = function () {
      return !!(G && G.state === 'play' && !G.tutorial);
    };
    var hint = function (s) {
      try {
        if (typeof window.setHint === 'function') window.setHint(s);
        else if (typeof setHint === 'function') setHint(s);
      } catch (e) {}
    };
    var sound = function (s) {
      try {
        if (typeof window.sfx === 'function') window.sfx(s);
        else if (typeof sfx === 'function') sfx(s);
      } catch (e) {}
    };

    var echoReadyAt = 0;
    var decoyReadyAt = 0;
    var echoDrawing = false;
    var canvas = document.getElementById('echoCanvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'echoCanvas';
      document.body.appendChild(canvas);
    }
    canvas.style.position = 'fixed';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '58';
    canvas.style.display = 'block';

    var resizeCanvas = function () {
      var r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width || window.innerWidth || 800));
      canvas.height = Math.max(1, Math.round(r.height || window.innerHeight || 600));
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, false);

    var makeButton = function (id, bottom, text) {
      var b = document.getElementById(id);
      if (!b) {
        b = document.createElement('button');
        b.id = id;
        document.body.appendChild(b);
      }
      b.textContent = text;
      b.style.position = 'fixed';
      b.style.right = '14px';
      b.style.bottom = bottom;
      b.style.zIndex = '65';
      b.style.padding = '9px 12px';
      b.style.background = 'rgba(20,26,34,.82)';
      b.style.color = '#ffe873';
      b.style.border = '1px solid #6b7a8c';
      b.style.borderRadius = '9px';
      b.style.cursor = 'pointer';
      b.style.display = 'none';
      b.style.userSelect = 'none';
      return b;
    };
    var btnEcho = makeButton('btnEcho', '278px', '📡扫描');
    var btnDecoy = makeButton('btnDecoy', '332px', '💡诱饵');
    btnEcho.onclick = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      window.echoScan();
    };
    btnDecoy.onclick = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      window.throwDecoy();
    };

    var dot = document.getElementById('decoyDot');
    if (!dot) {
      dot = document.createElement('div');
      dot.id = 'decoyDot';
      document.body.appendChild(dot);
    }
    dot.style.position = 'fixed';
    dot.style.width = '18px';
    dot.style.height = '18px';
    dot.style.left = '0';
    dot.style.top = '0';
    dot.style.borderRadius = '50%';
    dot.style.background = '#fff59d';
    dot.style.border = '2px solid #fff';
    dot.style.boxShadow = '0 0 14px 6px rgba(255,238,88,.72),0 0 32px 12px rgba(120,240,255,.25)';
    dot.style.pointerEvents = 'none';
    dot.style.zIndex = '59';
    dot.style.display = 'none';

    var viewInfo = function () {
      var r = canvas.getBoundingClientRect();
      var cam = G.scene && G.scene.cameras && G.scene.cameras.main;
      var w = r.width || window.innerWidth || 800;
      var h = r.height || window.innerHeight || 600;
      var out = {
        left: r.left || 0, top: r.top || 0, width: w, height: h,
        ox: 0, oy: 0, sx: 1, sy: 1, center: true
      };
      if (!cam) return out;
      var wv = cam.worldView || {};
      out.ox = finite(cam.scrollX) ? cam.scrollX : num(wv.x, 0);
      out.oy = finite(cam.scrollY) ? cam.scrollY : num(wv.y, 0);
      var ww = finite(wv.width) && wv.width > 0 ? wv.width : w;
      var wh = finite(wv.height) && wv.height > 0 ? wv.height : h;
      out.sx = w / ww;
      out.sy = h / wh;
      out.center = false;
      return out;
    };
    var toScreen = function (x, y, vi) {
      vi = vi || viewInfo();
      if (vi.center) {
        return { x: vi.left + vi.width / 2, y: vi.top + vi.height / 2 };
      }
      return {
        x: vi.left + (x - vi.ox) * vi.sx,
        y: vi.top + (y - vi.oy) * vi.sy
      };
    };

    var enemyPos = function (e) {
      var s = e && e.sprite;
      var inner = s && s.sprite;
      var x = e && finite(e.x) ? e.x :
        (s && finite(s.x) ? s.x : inner && num(inner.x, NaN));
      var y = e && finite(e.y) ? e.y :
        (s && finite(s.y) ? s.y : inner && num(inner.y, NaN));
      return { x: x, y: y };
    };
    var bodyOf = function (e) {
      var s = e && e.sprite;
      return (s && s.body) ||
        (s && s.sprite && s.sprite.body) ||
        (e && e.body) || null;
    };
    var setVelocity = function (e, vx, vy) {
      var b = bodyOf(e);
      if (!b) return false;
      try {
        if (typeof b.setVelocity === 'function') b.setVelocity(vx, vy);
        if (!b.velocity) b.velocity = { x: 0, y: 0 };
        b.velocity.x = vx;
        b.velocity.y = vy;
        return true;
      } catch (err) { return false; }
    };
    var moveToward = function (e, tx, ty, speed) {
      var p = enemyPos(e);
      if (!finite(p.x) || !finite(p.y)) return false;
      var dx = tx - p.x;
      var dy = ty - p.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d < 0.001) return setVelocity(e, 0, 0);
      return setVelocity(e, dx / d * speed, dy / d * speed);
    };
    var distToRect = function (px, py, r) {
      var x = num(r.x, 0), y = num(r.y, 0);
      var w = num(r.w, 0), h = num(r.h, 0);
      var dx = Math.max(x - px, 0, px - (x + w));
      var dy = Math.max(y - py, 0, py - (y + h));
      return Math.sqrt(dx * dx + dy * dy);
    };
    var dist = function (x1, y1, x2, y2) {
      if (!finite(x1) || !finite(y1) || !finite(x2) || !finite(y2)) return Infinity;
      return Math.hypot(x2 - x1, y2 - y1);
    };
    var circle = function (ctx, p, r, color) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    };

    var drawEcho = function () {
      var ctx = canvas.getContext('2d');
      if (!ctx) return;
      var now = nowMs();
      if (!G.echoUntil || now >= G.echoUntil) {
        if (echoDrawing) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          echoDrawing = false;
        }
        return;
      }
      echoDrawing = true;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var vi = viewInfo();
      var px = num(G.px, 0), py = num(G.py, 0);
      var pp = toScreen(px, py, vi);
      var started = G.echoUntil - 2500;
      var prog = Math.max(0, Math.min(1, (now - started) / 2500));
      var scale = (vi.sx + vi.sy) / 2;

      ctx.save();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(70,240,255,' + (0.8 - prog * 0.45) + ')';
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, Math.max(8, 520 * prog * scale), 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(70,240,255,.2)';
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, Math.max(4, 520 * prog * 0.72 * scale), 0, Math.PI * 2);
      ctx.stroke();

      var rooms = G.data && Array.isArray(G.data.rooms) ? G.data.rooms : [];
      for (var r = 0; r < rooms.length; r++) {
        var rm = rooms[r];
        if (!rm) continue;
        if (distToRect(px, py, rm) < 520) {
          var a = toScreen(num(rm.x, 0), num(rm.y, 0), vi);
          var b = toScreen(num(rm.x, 0) + num(rm.w, 0), num(rm.y, 0) + num(rm.h, 0), vi);
          ctx.strokeStyle = 'rgba(60,235,255,.24)';
          ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
        }
        var blocks = Array.isArray(rm.blocks) ? rm.blocks : [];
        for (var k = 0; k < blocks.length; k++) {
          var bl = blocks[k];
          if (!bl || distToRect(px, py, bl) >= 520) continue;
          var p0 = toScreen(num(bl.x, 0), num(bl.y, 0), vi);
          var p1 = toScreen(num(bl.x, 0) + num(bl.w, 0), num(bl.y, 0) + num(bl.h, 0), vi);
          ctx.strokeStyle = 'rgba(80,240,255,.48)';
          ctx.strokeRect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);
        }
      }

      var enemies = Array.isArray(G.enemies) ? G.enemies : [];
      for (var i = 0; i < enemies.length; i++) {
        var e = enemies[i];
        if (!e || e.dead) continue;
        var ep = enemyPos(e);
        if (dist(px, py, ep.x, ep.y) < 520) circle(ctx, toScreen(ep.x, ep.y, vi), 4.5, '#ff4d5e');
      }
      var saves = Array.isArray(G.saves) ? G.saves : [];
      for (var s = 0; s < saves.length; s++) {
        var sv = saves[s];
        if (sv && dist(px, py, sv.x, sv.y) < 520) {
          circle(ctx, toScreen(sv.x, sv.y, vi), 4.5, '#4dff91');
        }
      }
      var ex = G.data && G.data.exit;
      if (ex) circle(ctx, toScreen(ex.x, ex.y, vi), 6, '#ffd84d');
      ctx.restore();
    };

    window.echoScan = function () {
      try {
        if (!playMode()) return false;
        var now = nowMs();
        if (G.emergencyActive) {
          hint('紧急电源中无法使用回声扫描');
          return false;
        }
        if (now < echoReadyAt) {
          hint('扫描冷却中：' + Math.ceil((echoReadyAt - now) / 1000) + 's');
          return false;
        }
        var battery = num(G.battery, 0);
        if (!(battery > 0.15)) {
          hint('电量不足：回声扫描需要电量 > 0.15%');
          return false;
        }
        G.battery = Math.max(0, battery - 0.15);
        echoReadyAt = now + 3000;
        G.echoCount = (G.echoCount || 0) + 1;
        G.echoUntil = now + 2500;
        echoDrawing = true;

        var enemyCount = 0;
        var stationCount = 0;
        var px = num(G.px, 0), py = num(G.py, 0);
        var enemies = Array.isArray(G.enemies) ? G.enemies : [];
        for (var i = 0; i < enemies.length; i++) {
          var e = enemies[i];
          if (!e || e.dead) continue;
          var p = enemyPos(e);
          if (dist(px, py, p.x, p.y) < 520) {
            enemyCount++;
            e.alert = Math.max(num(e.alert, 0), 3);
            e.echoLure = { x: px, y: py, until: now + 1800 };
          }
        }
        var saves = Array.isArray(G.saves) ? G.saves : [];
        for (var j = 0; j < saves.length; j++) {
          var sv = saves[j];
          if (sv && dist(px, py, sv.x, sv.y) < 520) stationCount++;
        }
        G.echoPings = {
          enemies: enemyCount,
          stations: stationCount,
          chargers: stationCount,
          saves: stationCount,
          total: enemyCount + stationCount
        };
        sound('pulse');
        hint('📡 回声扫描：声波吸引了怪物（敌人 ' + enemyCount + '，充电桩 ' + stationCount + '）');
        drawEcho();
        updateButtons();
        return true;
      } catch (err) {
        return false;
      }
    };

    window.throwDecoy = function () {
      try {
        if (!playMode()) return false;
        var now = nowMs();
        if (now < decoyReadyAt) {
          hint('诱饵冷却中：' + Math.ceil((decoyReadyAt - now) / 1000) + 's');
          return false;
        }
        var battery = num(G.battery, 0);
        if (battery < 0.1) {
          hint('电量不足：投掷诱饵需要 0.1% 电量');
          return false;
        }
        var angle = 0;
        try {
          angle = typeof aimAngle === 'number' ? aimAngle : num(G.aimAngle, 0);
        } catch (ignore) {
          angle = num(G.aimAngle, 0);
        }
        var x = num(G.px, 0) + Math.cos(angle) * 220;
        var y = num(G.py, 0) + Math.sin(angle) * 220;
        var mw = num(G.data && G.data.mapW, num(G.mapW, 0));
        var mh = num(G.data && G.data.mapH, num(G.mapH, 0));
        if (mw > 0) x = Math.max(0, Math.min(mw, x));
        if (mh > 0) y = Math.max(0, Math.min(mh, y));

        G.battery = Math.max(0, battery - 0.1);
        decoyReadyAt = now + 8000;
        G.decoy = { x: x, y: y, until: now + 6000 };
        G.decoyActive = true;
        G.decoyCount = (G.decoyCount || 0) + 1;
        dot.style.display = 'block';
        sound('pulse');
        hint('💡 发光诱饵已投掷');
        updateButtons();
        return true;
      } catch (err) {
        return false;
      }
    };

    function updateButtons() {
      var now = nowMs();
      var show = playMode() ? 'block' : 'none';
      btnEcho.style.display = show;
      btnDecoy.style.display = show;
      var ec = Math.max(0, Math.ceil((echoReadyAt - now) / 1000));
      var dc = Math.max(0, Math.ceil((decoyReadyAt - now) / 1000));
      btnEcho.textContent = ec > 0 ? '📡扫描 ' + ec + 's' : '📡扫描';
      btnDecoy.textContent = dc > 0 ? '💡诱饵 ' + dc + 's' : '💡诱饵';
    }

    var tick = function () {
      try {
        var now = nowMs();
        drawEcho();
        var decoyOK = !!(G.decoyActive && G.decoy && G.decoy.until > now);
        if (G.decoyActive && !decoyOK) G.decoyActive = false;
        if (!decoyOK) {
          dot.style.display = 'none';
        } else {
          var dp = toScreen(G.decoy.x, G.decoy.y);
          dot.style.left = dp.x + 'px';
          dot.style.top = dp.y + 'px';
          var bright = now % 260 < 150;
          dot.style.opacity = bright ? '1' : '.42';
          dot.style.transform = bright ?
            'translate(-50%,-50%) scale(1.12)' : 'translate(-50%,-50%) scale(.88)';
        }

        var enemies = Array.isArray(G.enemies) ? G.enemies : [];
        for (var i = 0; i < enemies.length; i++) {
          var e = enemies[i];
          if (!e || e.dead) continue;
          var p = enemyPos(e);
          var usedDecoy = false;
          if (decoyOK && e.type !== 'watcher' && !e.stun) {
            if (dist(p.x, p.y, G.decoy.x, G.decoy.y) <= 360) {
              var sp = Number(e.spd);
              if (!(sp > 0)) sp = 90;
              moveToward(e, G.decoy.x, G.decoy.y, sp);
              usedDecoy = true;
            }
          }
          if (!usedDecoy && e.echoLure) {
            if (e.echoLure.until > now) {
              moveToward(e, e.echoLure.x, e.echoLure.y, 60);
            } else {
              e.echoLure = null;
            }
          }
        }
        updateButtons();
      } catch (err) {}
    };

    var resetState = function () {
      echoReadyAt = 0;
      decoyReadyAt = 0;
      echoDrawing = false;
      G.echoCount = 0;
      G.echoUntil = 0;
      G.echoPings = null;
      G.decoy = null;
      G.decoyActive = false;
      G.decoyCount = 0;
      dot.style.display = 'none';
      try {
        var ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      } catch (err) {}
      var enemies = Array.isArray(G.enemies) ? G.enemies : [];
      for (var i = 0; i < enemies.length; i++) {
        if (enemies[i]) enemies[i].echoLure = null;
      }
      updateButtons();
    };

    var oldStart = window.startLevel;
    try {
      if (typeof oldStart !== 'function' && typeof startLevel === 'function') oldStart = startLevel;
    } catch (ignore) {}
    if (typeof oldStart === 'function' && !oldStart.__v20cWrapped) {
      var wrappedStart = function () {
        try {
          return oldStart.apply(this, arguments);
        } finally {
          resetState();
        }
      };
      wrappedStart.__v20cWrapped = true;
      wrappedStart.__v20cOriginal = oldStart;
      window.startLevel = wrappedStart;
      try { startLevel = wrappedStart; } catch (ignore2) {}
    }

    window.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var t = document.activeElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      var key = (ev.key || '').toLowerCase();
      var code = ev.code || '';
      if (key === 'e' || code === 'KeyE') {
        if (window.echoScan() && ev.preventDefault) ev.preventDefault();
      } else if (key === 'g' || code === 'KeyG') {
        if (window.throwDecoy() && ev.preventDefault) ev.preventDefault();
      }
    }, false);

    if (typeof G.decoyActive !== 'boolean') G.decoyActive = false;
    if (!finite(G.decoyCount)) G.decoyCount = 0;
    if (!finite(G.echoCount)) G.echoCount = 0;

    G.v20 = (G.v20 && typeof G.v20 === 'object') ? G.v20 : {};
    Object.assign(G.v20, {
      echoScan: window.echoScan,
      throwDecoy: window.throwDecoy
    });
    window.__v20 = window.__v20 || {};
    Object.assign(window.__v20, {
      echoScan: window.echoScan,
      throwDecoy: window.throwDecoy
    });

    updateButtons();
    var timer = setInterval(tick, 50);
    if (timer && typeof timer.unref === 'function') timer.unref();
  } catch (err) {
    try { if (window.console && console.error) console.error('v20c', err); } catch (ignore) {}
  }
})();