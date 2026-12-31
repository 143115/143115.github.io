(function () {
  try {
    if (window.__v20b1Repair) return;
    window.__v20b1Repair = true;
    var S = { emExt: false, keepBattery: null, lastHeat: null, lastFlashCd: null, exhaustHintT: 0 };

    function hideEmergencyDOM() {
      if (typeof document === 'undefined') return;
      ['emergencyOverlay', 'emergencyGuide'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.style.display = 'none';
      });
    }

    function cleanupEmergency() {
      try {
        G.emergencyActive = false;
        G.emergencyT = 0;
        hideEmergencyDOM();
        S.emExt = false;
        S.keepBattery = null;
      } catch (e) {}
    }

    function wrapWindow(name, after) {
      var fn = window[name];
      if (typeof fn !== 'function' || fn.__v20b1Repair) return;
      var wrapped = function () {
        var r;
        try { r = fn.apply(this, arguments); } finally { after(); }
        return r;
      };
      wrapped.__v20b1Repair = true;
      wrapped.__orig = fn;
      window[name] = wrapped;
    }

    wrapWindow('doDeath', cleanupEmergency);
    wrapWindow('showResult', cleanupEmergency);
    wrapWindow('startLevel', function () {
      S.emExt = false;
      S.keepBattery = null;
      S.exhaustHintT = 0;
      S.lastHeat = G.heat;
      S.lastFlashCd = G.flashCd;
    });

    function setHeatRates() {
      var PM = typeof POWER_MODES !== 'undefined' ? POWER_MODES : window.POWER_MODES;
      if (!PM) return null;
      if (PM.save) PM.save.heat = 0.6;
      if (PM.combat) PM.combat.heat = 2.0;
      if (PM.explore) PM.explore.heat = 1.2;
      if (PM.emergency) PM.emergency.heat = 0.8;
      if (PM.silent) PM.silent.heat = 0.5;
      return PM;
    }
    setHeatRates();

    setInterval(function () {
      try {
        if (G.hp <= 0 || G.state === 'dead') {
          cleanupEmergency();
          return;
        }
        if (G.state !== 'play' || G.tutorial) return;
        var now = Date.now();
        if (G.emergencyActive) {
          if (G.battery >= 0.8) {
            G.emergencyActive = false;
            G.emergencyT = 0;
            S.emExt = false;
            S.keepBattery = null;
            hideEmergencyDOM();
            if (typeof setHint === 'function') setHint('电力已恢复，紧急电源结束');
          } else if (G.battery > 0.15) {
            if (S.keepBattery == null || G.battery > S.keepBattery) S.keepBattery = G.battery;
            else if (G.battery < S.keepBattery) G.battery = S.keepBattery;
            if (!S.emExt) {
              G.emergencyT = Math.max(Number(G.emergencyT) || 0, 5);
              S.emExt = true;
            }
            if (typeof setHint === 'function') {
              setHint('紧急电源运行中，当前电量 ' + Math.round(G.battery * 100) + '%');
            }
          } else {
            S.keepBattery = G.battery;
          }
        } else {
          S.emExt = false;
          S.keepBattery = null;
        }
        var saves = G.saves || [];
        for (var i = 0; i < saves.length; i++) {
          var s = saves[i];
          if (!s || s.uses > 0) continue;
          var dx = (s.x || 0) - G.px, dy = (s.y || 0) - G.py;
          if (Math.sqrt(dx * dx + dy * dy) < 56 && now - S.exhaustHintT >= 2000) {
            S.exhaustHintT = now;
            if (typeof setHint === 'function') setHint('充电桩已耗尽，无法重启');
            break;
          }
        }
      } catch (e) {}
    }, 100);

    setInterval(function () {
      try {
        var PM = setHeatRates();
        var mul = PM && PM[G.powerMode] ? PM[G.powerMode].heat : 1;
        G.heatMulApplied = mul;
        var cd = G.flashCd;
        if (G.paused || G.state !== 'play') {
          if (S.lastFlashCd != null) G.flashCd = S.lastFlashCd;
        } else {
          S.lastFlashCd = cd;
        }
        var h = Number(G.heat) || 0, prev = S.lastHeat;
        S.lastHeat = h;
        if (G.state !== 'play' || G.tutorial || prev == null) return;
        var d = h - prev;
        if (G.lightOn && d > 0 && d <= 3) {
          G.heat = Math.max(0, Math.min(100, h + d * (mul - 1)));
        }
        if (G.heat >= 100) {
          G.heat = 100;
          G.overheated = true;
          G.heatLock = 4;
          G.lightOn = false;
        }
        S.lastHeat = G.heat;
      } catch (e) {}
    }, 50);

    G.v20 = G.v20 || {};
    Object.assign(G.v20, { cleanupEmergency: cleanupEmergency });
    window.__v20 = window.__v20 || {};
    Object.assign(window.__v20, { cleanupEmergency: cleanupEmergency });
  } catch (e) {}
})();