```js
/* ================= v17e 覆盖补丁：技能冷却显示 / 受击方向提示 / 小地图 ================= */
(function () {
  try {
    var G = window.G || (window.G = {});
    if (G._v17e) return;
    G._v17e = true;

    /* ---------------- 1. 技能冷却显示 ---------------- */
    try {
      var cdList = [
        { id: 'btnFire',  label: '激光', key: 'cdL' },
        { id: 'btnPulse', label: '脉冲', key: 'cdP' },
        { id: 'btnBlade', label: '光刃', key: 'cdB' }
      ];
      var lightBtn = document.getElementById('btnLight');
      var allBtns = cdList.map(function (c) { return document.getElementById(c.id); });

      [lightBtn].concat(allBtns).forEach(function (b) {
        if (!b) return;
        try {
          b.style.whiteSpace = 'pre-line';
          b.style.lineHeight = '1.15';
          b.style.textAlign = 'center';
          b.style.transition = 'opacity .12s linear';
          b.style.webkitUserSelect = 'none';
          b.style.userSelect = 'none';
          b.style.touchAction = 'none';
        } catch (e) {}
      });

      function lightLocked() {
        return !!(G.overheatLock || G.heatLock || G.lightLock || G.lightLocked ||
                  G.overheated || G.cooling || G.locked);
      }

      setInterval(function () {
        try {
          for (var i = 0; i < cdList.length; i++) {
            var btn = allBtns[i];
            if (!btn) continue;
            var cd = Number(G[cdList[i].key]);
            if (!isFinite(cd) || cd < 0) cd = 0;
            if (cd > 0) {
              btn.textContent = cdList[i].label + '\n' + cd.toFixed(1);
              btn.style.opacity = '0.55';
            } else {
              btn.textContent = cdList[i].label;
              btn.style.opacity = '1';
            }
          }
          if (lightBtn) {
            if (lightLocked()) {
              lightBtn.textContent = '散热中';
              lightBtn.style.opacity = '0.55';
            } else {
              lightBtn.textContent = G.lightOn ? '手电开' : '手电关';
              lightBtn.style.opacity = '1';
            }
          }
          G.cdDisplayOk = true;
        } catch (e) {}
      }, 100);
    } catch (e) {}

    /* ---------------- 2. 受击方向提示 ---------------- */
    try {
      var hurtDir = null, lastHp = null, hideTimer = null, edgeTimer = null;

      function ensureHurtDir() {
        if (hurtDir && document.body && document.body.contains(hurtDir)) return hurtDir;
        var d = document.getElementById('hurtDir');
        if (!d) {
          d = document.createElement('div');
          d.id = 'hurtDir';
          d.style.position = 'fixed';
          d.style.left = '50%';
          d.style.top = '50%';
          d.style.width = '120px';
          d.style.height = '120px';
          d.style.marginLeft = '-60px';
          d.style.marginTop = '-60px';
          d.style.pointerEvents = 'none';
          d.style.zIndex = '30';
          d.style.display = 'none';
          d.style.transformOrigin = '50% 50%';
          var a = document.createElement('div');
          a.textContent = '▲';
          a.style.position = 'absolute';
          a.style.top = '0px';
          a.style.left = '0px';
          a.style.right = '0px';
          a.style.textAlign = 'center';
          a.style.fontSize = '30px';
          a.style.lineHeight = '1';
          a.style.color = '#ff3b3b';
          a.style.textShadow = '0 0 10px rgba(255,40,40,.9)';
          d.appendChild(a);
          document.body.appendChild(d);
        }
        d.style.display = 'none';
        d.style.transform = 'rotate(0deg)';
        hurtDir = d;
        return d;
      }

      function flashEdge() {
        try {
          var t = document.body || document.documentElement;
          if (!t) return;
          t.style.boxShadow = 'inset 0 0 90px rgba(255,40,40,.55)';
          if (edgeTimer) clearTimeout(edgeTimer);
          edgeTimer = setTimeout(function () {
            try { if (t) t.style.boxShadow = ''; } catch (e) {}
          }, 600);
        } catch (e) {}
      }

      function nearestEnemy() {
        try {
          var arr = G.enemies, best = null, bd = Infinity;
          if (!arr || !arr.length) return null;
          for (var i = 0; i < arr.length; i++) {
            var e = arr[i];
            if (!e || e.dead) continue;
            if (typeof e.x !== 'number' || typeof e.y !== 'number') continue;
            var dx = e.x - G.px, dy = e.y - G.py, d = dx * dx + dy * dy;
            if (d < bd) { bd = d; best = e; }
          }
          return best;
        } catch (e) { return null; }
      }

      setInterval(function () {
        try {
          var hp = Number(G.hp);
          if (!isFinite(hp)) { lastHp = null; return; }
          if (lastHp !== null && hp < lastHp - 0.0001) {
            var d = ensureHurtDir();
            var e = nearestEnemy();
            if (e) {
              var ang = Math.atan2(e.y - G.py, e.x - G.px);
              G.lastHurtAngle = ang;
              d.style.display = 'block';
              d.style.transform = 'rotate(' + (ang * 180 / Math.PI + 90) + 'deg)';
              if (hideTimer) clearTimeout(hideTimer);
              hideTimer = setTimeout(function () {
                try { if (hurtDir) hurtDir.style.display = 'none'; } catch (e2) {}
              }, 600);
            }
            flashEdge();
            G.hurtDirOk = true;
          }
          lastHp = hp;
        } catch (e) {}
      }, 80);
    } catch (e) {}

    /* ---------------- 3. 小地图 ---------------- */
    try {
      var mm = null, mmCtx = null;
      if (!G.exploredRooms || typeof G.exploredRooms !== 'object') G.exploredRooms = {};

      function ensureMinimap() {
        if (mm && document.body && document.body.contains(mm)) return mm;
        var c = document.getElementById('minimap');
        if (!c) {
          c = document.createElement('canvas');
          c.id = 'minimap';
          c.width = 132;
          c.height = 132;
          document.body.appendChild(c);
        }
        c.style.position = 'fixed';
        c.style.top = '64px';
        c.style.right = '12px';
        c.style.width = '132px';
        c.style.height = '132px';
        c.style.zIndex = '15';
        c.style.pointerEvents = 'none';
        c.style.background = 'rgba(5,10,18,.72)';
        c.style.border = '1px solid rgba(120,180,255,.38)';
        c.style.borderRadius = '10px';
        c.style.boxShadow = '0 2px 10px rgba(0,0,0,.45)';
        mm = c;
        mmCtx = c.getContext ? c.getContext('2d') : null;
        return mm;
      }

      function roomKey(r, i) {
        if (r && typeof r.gx === 'number' && typeof r.gy === 'number') return r.gx + ',' + r.gy;
        if (r && (r.idx !== undefined)) return 'i' + r.idx;
        return 'r' + i;
      }

      function roomOf(x, y, rooms) {
        if (typeof x !== 'number' || typeof y !== 'number' || !rooms) return null;
        for (var i = 0; i < rooms.length; i++) {
          var r = rooms[i];
          if (!r) continue;
          if (typeof r.x !== 'number' || typeof r.y !== 'number') continue;
          if (x >= r.x && x <= r.x + (r.w || 0) && y >= r.y && y <= r.y + (r.h || 0)) return r;
        }
        return null;
      }

      setInterval(function () {
        try {
          var c = ensureMinimap();
          if (G.state !== 'play' || !G.data || !G.data.rooms || !G.data.rooms.length) {
            c.style.display = 'none';
            return;
          }
          c.style.display = 'block';
          if (!mmCtx) return;

          var ctx = mmCtx, S = 132;
          var d = G.data;
          var mw = Number(d.mapW) > 0 ? Number(d.mapW) : 1;
          var mh = Number(d.mapH) > 0 ? Number(d.mapH) : 1;
          var sx = S / mw, sy = S / mh;
          var rooms = d.rooms;

          ctx.clearRect(0, 0, S, S);

          var pr = roomOf(G.px, G.py, rooms);
          if (pr) G.exploredRooms[roomKey(pr, rooms.indexOf(pr))] = true;

          for (var i = 0; i < rooms.length; i++) {
            var r = rooms[i];
            if (!r || typeof r.x !== 'number' || typeof r.y !== 'number') continue;
            var k = roomKey(r, i);
            var ex = !!G.exploredRooms[k];
            var rx = r.x * sx, ry = r.y * sy;
            var rw = Math.max(2, (r.w || 0) * sx), rh = Math.max(2, (r.h || 0) * sy);
            if (ex) {
              ctx.fillStyle = 'rgba(110,180,255,.35)';
              ctx.fillRect(rx, ry, rw, rh);
              ctx.strokeStyle = 'rgba(150,205,255,.85)';
              ctx.lineWidth = 1;
              ctx.strokeRect(rx + .5, ry + .5, rw - 1, rh - 1);
            } else {
              ctx.fillStyle = 'rgba(255,255,255,.05)';
              ctx.fillRect(rx, ry, rw, rh);
              ctx.strokeStyle = 'rgba(255,255,255,.12)';
              ctx.lineWidth = 1;
              ctx.strokeRect(rx + .5, ry + .5, rw - 1, rh - 1);
              ctx.fillStyle = 'rgba(255,255,255,.32)';
              ctx.font = '10px monospace';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('?', rx + rw / 2, ry + rh / 2);
            }
          }

          var saves = d.saves || [];
          for (var s = 0; s < saves.length; s++) {
            var sv = saves[s];
            if (!sv || typeof sv.x !== 'number' || typeof sv.y !== 'number') continue;
            var sr = roomOf(sv.x, sv.y, rooms);
            if (!sr) continue;
            if (!G.exploredRooms[roomKey(sr, rooms.indexOf(sr))]) continue;
            ctx.fillStyle = '#4dff88';
            ctx.beginPath();
            ctx.arc(sv.x * sx, sv.y * sy, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }

          var ex2 = d.exit;
          if (ex2 && typeof ex2.x === 'number' && typeof ex2.y === 'number') {
            var er = roomOf(ex2.x, ex2.y, rooms);
            if (er && G.exploredRooms[roomKey(er, rooms.indexOf(er))]) {
              ctx.fillStyle = '#ffd24d';
              ctx.fillRect(ex2.x * sx - 3.5, ex2.y * sy - 3.5, 7, 7);
            }
          }

          if (typeof G.px === 'number' && typeof G.py === 'number') {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(G.px * sx, G.py * sy, 3, 0, Math.PI * 2);
            ctx.fill();
          }

          try { G.exploredCount = Object.keys(G.exploredRooms).length; } catch (e2) { G.exploredCount = 0; }
          G.minimapOk = true;
        } catch (e) {}
      }, 250);
    } catch (e) {}
  } catch (e) {}
})();
/* ================= v17e 补丁结束 ================= */
```