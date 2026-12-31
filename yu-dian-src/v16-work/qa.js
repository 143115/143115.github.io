const fs = require('fs');
const { JSDOM } = require('/home/hatch/workspace/tools/game-frameworks/node_modules/jsdom');
const html = fs.readFileSync('/home/hatch/workspace/your_files/yu-dian/yu-dian-v16.html', 'utf8');

function canvasStub(window) {
  const grad = { addColorStop() {} };
  const ctx = new Proxy({}, {
    get(t, p) {
      if (p === 'canvas') return t._c || null;
      if (p === 'measureText') return () => ({ width: 10 });
      if (p === 'createRadialGradient' || p === 'createLinearGradient' || p === 'createPattern') return () => grad;
      if (p === 'getImageData') return (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)), width: w, height: h });
      if (p === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h });
      if (typeof p === 'string' && !(p in t)) return () => {};
      return t[p];
    },
    set(t, p, v) { t[p] = v; return true; }
  });
  window.HTMLCanvasElement.prototype.getContext = function (type) { if (type && type !== '2d') return null; ctx._c = this; return ctx; };
  window.HTMLCanvasElement.prototype.toDataURL = () => 'data:,';
  window.matchMedia = window.matchMedia || (q => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
  window.HTMLElement.prototype.getBoundingClientRect=function(){return{width:window.innerWidth,height:window.innerHeight,top:0,left:0,right:window.innerWidth,bottom:window.innerHeight,x:0,y:0}};
Object.defineProperty(window.HTMLElement.prototype,'clientWidth',{get(){return window.innerWidth}});
Object.defineProperty(window.HTMLElement.prototype,'clientHeight',{get(){return window.innerHeight}});
window.Image=class{constructor(){this.width=32;this.height=32}set src(v){this._src=v;setTimeout(()=>{this.onload&&this.onload()},0)}get src(){return this._src}};
window.AudioContext = class { constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; }
    createOscillator() { return { connect() {}, start() {}, stop() {}, frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, type: '' }; }
    createGain() { return { connect() {}, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } }; }
    resume() {} suspend() {} createBuffer(){return{}} decodeAudioData(){return Promise.resolve({})} };
  window.webkitAudioContext = window.AudioContext; window.focus = () => {};
  window.CanvasRenderingContext2D = class {};
  window.Path2D = class { moveTo(){} lineTo(){} arc(){} rect(){} closePath(){} };
  window.ImageData = class { constructor(w,h){ this.width=w; this.height=h; this.data=new Uint8ClampedArray(w*h*4); } };
}

async function runSize(w, h, round) {
  const errors = [];
  const { VirtualConsole } = require('/home/hatch/workspace/tools/game-frameworks/node_modules/jsdom');
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail && e.detail.message || e.message)));
  vc.on('error', m => errors.push('console.error: ' + m));
  const dom = new JSDOM(html, {
    url: 'https://example.com/yu-dian-v16.html',
    runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(window) {
      Object.defineProperty(window, 'innerWidth', { value: w, configurable: true });
      Object.defineProperty(window, 'innerHeight', { value: h, configurable: true });
      canvasStub(window);
      window.addEventListener('error', e => errors.push('window.onerror: ' + e.message));
    }
  });
  const win = dom.window, doc = win.document;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  await sleep(900);
  const R = [];
  const ok = (name, cond, extra) => R.push((cond ? 'PASS' : 'FAIL') + ' ' + name + (extra !== undefined ? ' [' + extra + ']' : ''));
  const g = win.__game;
  ok('__game exists', !!g);
  if (!g) { console.log(`\n=== ${w}x${h} round${round} ===`); R.forEach(r => console.log(r)); console.log('errors:', errors.slice(0, 8)); win.close(); return R; }
  const G = g.G;
  ok('phaserOk', g.phaserOk === true, g.phaserOk);
  ok('initial state menu', g.state === 'menu', g.state);
  ok('menu visible computed', win.getComputedStyle(doc.getElementById('menu')).display !== 'none');
  ok('menu position fixed', win.getComputedStyle(doc.getElementById('menu')).position === 'fixed');
  ok('v16 version', G.version === 'v16', G.version);
  const opsTxt = (doc.querySelector('.ops')||{}).textContent || '';
  ok('menu keys unified', opsTxt.includes('Shift/Q/L') && opsTxt.includes('C 调焦') && opsTxt.includes('点按屏幕'), opsTxt.slice(0,60));
  ok('tutorial z-index > menu', (+win.getComputedStyle(doc.getElementById('tutorial')).zIndex || 0) >= (+win.getComputedStyle(doc.getElementById('menu')).zIndex || 0),
     win.getComputedStyle(doc.getElementById('tutorial')).zIndex + ' vs ' + win.getComputedStyle(doc.getElementById('menu')).zIndex);
  // wardrobe
  g.openWardrobe();
  ok('wardrobe 12 skins', doc.querySelectorAll('#wardrobeGrid .skinBtn').length === 12, doc.querySelectorAll('#wardrobeGrid .skinBtn').length);
  ok('wardrobe visible', win.getComputedStyle(doc.getElementById('wardrobe')).display !== 'none');
  const skinBtns = doc.querySelectorAll('#wardrobeGrid .skinBtn');
  if (skinBtns[1]) skinBtns[1].dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  ok('wardrobe change skin', G.skin === 1, G.skin);
  if (skinBtns[0]) skinBtns[0].dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  ok('wardrobe skin back', G.skin === 0, G.skin);
  g.closeWardrobe();
  // start -> tutorial (fresh storage)
  doc.getElementById('startBtn').dispatchEvent(new win.PointerEvent('pointerdown', { bubbles: true }));
  await sleep(300);
  ok('after start tutorial/talent/play', ['tutorial', 'talent', 'play'].includes(g.state), g.state);
  if (g.state === 'tutorial') {
    ok('tutorial card visible', win.getComputedStyle(doc.getElementById('tutorial')).display !== 'none');
    ok('tutorial level 0 enemies 3', g.enemies.length === 3, g.enemies.length);
    ok('tutorial map text', (doc.getElementById('tutBody').textContent||'').includes('16个房间'), doc.getElementById('tutBody').textContent.slice(0,40));
    const p0 = { ...g.player };
    g.movePlayer(1, 0, 0.5);
    ok('tutorial move displacement', g.player.x > p0.x + 50, (g.player.x - p0.x).toFixed(0));
    for (let i = 0; i < 8 && g.state === 'tutorial'; i++) { doc.getElementById('tutNext').dispatchEvent(new win.PointerEvent('pointerdown', { bubbles: true })); await sleep(400); }
  }
  ok('talent choice shown', g.state === 'talent', g.state);
  const cards = doc.querySelectorAll('#talentCards .talentCard');
  ok('talent cards 3', cards.length === 3, cards.length);
  if (cards[0]) cards[0].dispatchEvent(new win.PointerEvent('pointerdown', { bubbles: true }));
  await sleep(400);
  ok('play level1', g.state === 'play' && g.level === 1, g.state + '/' + g.level);
  ok('enemies ~21', g.enemies.length >= 19 && g.enemies.length <= 23, g.enemies.length);
  const types = new Set(g.enemies.map(e => e.type));
  ok('9 enemy types', types.size === 9, [...types].join(','));
  ok('elite 1', g.enemies.filter(e => e.elite).length === 1, g.enemies.filter(e => e.elite).length);
  ok('chests >=7', g.chests.length >= 7, g.chests.length);
  ok('saves 3', G.saves.length === 3, G.saves.length);
  ok('hud visible', win.getComputedStyle(doc.getElementById('hud')).display !== 'none');
  ok('battery 5', Math.abs(g.battery - 5) < 0.6, g.battery.toFixed(2));

  // ===== v16 feedback fixes =====
  ok('touchBtns resident flex', win.getComputedStyle(doc.getElementById('touchBtns')).display === 'flex', win.getComputedStyle(doc.getElementById('touchBtns')).display);
  ok('hud keys hint', (doc.getElementById('infoTxt').textContent||'').includes('Shift/Q光刃'), doc.getElementById('infoTxt').textContent);
  ok('mapInfo 16 rooms', G.mapInfo && G.mapInfo.rooms === 16 && G.WALL_T === 28 && G.GAPD === 96, JSON.stringify(G.mapInfo));
  const sc = G.scene;
  ok('corridors 24', sc && sc.corridorRects && sc.corridorRects.length === 24, sc && sc.corridorRects && sc.corridorRects.length);
  ok('boundary walls 4', sc && sc.wallRects.filter(r2 => r2.kind === 'boundary').length === 4);
  if (sc && sc.walls) {
    const kids = sc.walls.getChildren().slice(0, 30);
    ok('wall visual=collision size', kids.length > 10 && kids.every(k2 => Math.abs(k2.body.width - k2.displayWidth) < 2 && Math.abs(k2.body.height - k2.displayHeight) < 2), kids.length);
    const inWall = o => sc.wallRects.some(r2 => Math.abs(o.x - r2.x) < r2.w/2 && Math.abs(o.y - r2.y) < r2.h/2);
    const ents = [...g.enemies, ...g.chests, ...g.items, ...G.saves, G.data.spawn, G.data.exit];
    ok('entities not in walls', ents.filter(inWall).length === 0, ents.filter(inWall).length + '/' + ents.length);
  }
  // darkness numeric
  if (sc && sc.updateDarkness) {
    G.lightOn = true; G.battery = 5; G.focus = 1; sc.updateDarkness();
    ok('dark on alpha .94', Math.abs(G.darkAlpha - .94) < .001, G.darkAlpha);
    ok('glow on 92 fan>0', G.glowRadius === 92 && G.fanRangeCur > 300 && Math.abs(G.fanHalfCur - .55) < .01, G.glowRadius + '/' + G.fanRangeCur);
    G.lightOn = false; G.mods.nvR = 78; G.mods.nvA = .55; sc.updateDarkness();
    ok('dark off alpha .985', Math.abs(G.darkAlpha - .985) < .001, G.darkAlpha);
    ok('glow off 78 fan 0', G.glowRadius === 78 && G.fanRangeCur === 0, G.glowRadius);
    G.mods.nvR = 180; sc.updateDarkness();
    ok('nightvision glow 180', G.glowRadius === 180, G.glowRadius);
    G.lightOn = true;
  }
  // real keyboard events, four directions
  g.enemies.forEach(e => { e.stun = 999; });
  G.hurtInvT = 9999; G.hp = G.hpMax; G.battery = 5;
  const place = (x, y) => { sc.player.body.reset(x, y); sc.player.setPosition(x, y); G.px = x; G.py = y; };
  const keyEv = (type, key) => win.dispatchEvent(new win.KeyboardEvent(type, { key, bubbles: true, cancelable: true }));
  const spawn = G.data.spawn;
  for (const [key, axis, sign] of [['d','x',1],['a','x',-1],['s','y',1],['w','y',-1],['ArrowRight','x',1]]) {
    place(spawn.x, spawn.y); await sleep(120);
    const before = sc.player[axis];
    keyEv('keydown', key); await sleep(500); keyEv('keyup', key);
    ok('real key ' + key + ' displacement', (sc.player[axis] - before) * sign > 20, (sc.player[axis] - before).toFixed(0));
  }
  // overlay pause then resume with fresh key
  place(spawn.x, spawn.y); await sleep(120);
  g.openWardrobe();
  const ox = sc.player.x;
  keyEv('keydown', 'd'); await sleep(350);
  ok('overlay pauses movement', Math.abs(sc.player.x - ox) < 3, (sc.player.x - ox).toFixed(0));
  g.closeWardrobe(); keyEv('keyup', 'd');
  keyEv('keydown', 'd'); await sleep(500); keyEv('keyup', 'd');
  ok('after overlay key moves', sc.player.x - ox > 20, (sc.player.x - ox).toFixed(0));
  // blur clears, then key works again
  place(spawn.x, spawn.y); await sleep(120);
  const bx = sc.player.x;
  keyEv('keydown', 'd'); win.dispatchEvent(new win.Event('blur')); await sleep(350);
  ok('blur stops movement', Math.abs(sc.player.x - bx) < 3, (sc.player.x - bx).toFixed(0));
  keyEv('keydown', 'd'); await sleep(500); keyEv('keyup', 'd');
  ok('after blur key moves', sc.player.x - bx > 20, (sc.player.x - bx).toFixed(0));
  // wall / boundary collision
  place(90, G.data.mapH / 2); await sleep(120);
  keyEv('keydown', 'a'); await sleep(900); keyEv('keyup', 'a');
  ok('cannot exit map boundary', sc.player.x >= 38 && sc.player.x < 90, sc.player.x.toFixed(0));
  // corridor traversal into adjacent room
  const corr = sc.corridorRects.find(r2 => r2.w > r2.h);
  place(corr.x - corr.w/2 - 50, corr.y); await sleep(120);
  keyEv('keydown', 'd'); await sleep(1700); keyEv('keyup', 'd');
  ok('corridor into adjacent room', sc.player.x > corr.x + corr.w/2 + 10, sc.player.x.toFixed(0) + ' vs ' + (corr.x + corr.w/2).toFixed(0));
  // unified keys F/C/J/K/L/Q/Shift/Space
  place(spawn.x, spawn.y); G.energy = 100; G.cdL = G.cdP = G.cdB = 0; G.aimLockUntil = 0;
  const lo = G.lightOn; keyEv('keydown', 'f'); keyEv('keyup', 'f');
  ok('key F toggles light', G.lightOn === !lo); keyEv('keydown', 'f'); keyEv('keyup', 'f');
  const fc = G.focus; keyEv('keydown', 'c'); keyEv('keyup', 'c');
  ok('key C cycles focus', G.focus !== fc, fc + '->' + G.focus);
  const atkKey = async (key, cdName) => { G.energy = 100; G.cdL = G.cdP = G.cdB = 0; const sh = G.shots; keyEv('keydown', key); keyEv('keyup', key); await sleep(60); return G.shots > sh && G[cdName] > 0; };
  ok('key J laser', await atkKey('j', 'cdL'));
  ok('key K pulse', await atkKey('k', 'cdP'));
  ok('key Space pulse', await atkKey(' ', 'cdP'));
  ok('key L blade', await atkKey('l', 'cdB'));
  ok('key Q blade', await atkKey('q', 'cdB'));
  ok('key Shift blade', await atkKey('Shift', 'cdB'));
  // mouse click attacks with aim direction
  const canvas = doc.querySelector('#game canvas');
  const ptr = (type, x, y, button, pointerType) => canvas.dispatchEvent(new win.PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button, pointerType, pointerId: 7 }));
  place(spawn.x, spawn.y); await sleep(200);
  let cam = sc.cameras.main, sx = G.px - cam.scrollX, sy = G.py - cam.scrollY;
  G.energy = 100; G.cdL = 0; let sh0 = G.shots;
  ptr('pointerdown', sx + 200, sy, 0, 'mouse'); await sleep(80);
  ok('mouse left laser aim right', G.shots > sh0 && Math.abs(G.aimAngle) < .35, G.shots + '/' + G.aimAngle.toFixed(2));
  G.energy = 100; G.cdP = 0; sh0 = G.shots;
  ptr('pointerdown', sx, sy + 200, 2, 'mouse'); await sleep(80);
  ok('mouse right pulse aim down', G.shots > sh0 && Math.abs(G.aimAngle - Math.PI/2) < .35, G.aimAngle.toFixed(2));
  // touch tap = laser toward tap, long press = pulse
  place(spawn.x, spawn.y); await sleep(200);
  cam = sc.cameras.main; sx = G.px - cam.scrollX; sy = G.py - cam.scrollY;
  G.energy = 100; G.cdL = 0; sh0 = G.shots;
  ptr('pointerdown', sx, sy + 200, 0, 'touch'); await sleep(80);
  ptr('pointerup', sx, sy + 200, 0, 'touch'); await sleep(80);
  ok('touch tap laser aim down', G.shots > sh0 && Math.abs(G.aimAngle - Math.PI/2) < .35, G.aimAngle.toFixed(2));
  G.energy = 100; G.cdP = 0; G.cdL = 0; sh0 = G.shots;
  ptr('pointerdown', sx + 200, sy, 0, 'touch'); await sleep(650);
  ok('touch long press pulse', G.shots > sh0 && G.cdP > 0, G.shots - sh0);
  ptr('pointerup', sx + 200, sy, 0, 'touch'); await sleep(80);
  ok('long press no extra laser', G.cdL === 0, G.cdL);
  // attack buttons
  for (const [id, cdName] of [['btnFire','cdL'],['btnPulse','cdP'],['btnBlade','cdB']]) {
    G.energy = 100; G.cdL = G.cdP = G.cdB = 0; const sh = G.shots;
    doc.getElementById(id).dispatchEvent(new win.PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    await sleep(60);
    ok('button ' + id + ' fires', G.shots > sh && G[cdName] > 0, id);
    await sleep(400);
  }
  G.hurtInvT = 0; g.enemies.forEach(e => { e.stun = 0; });

  // movement + stuck joystick + blur
  const p1 = { ...g.player };
  g.movePlayer(0, 1, 0.5);
  ok('move displacement Y', g.player.y > p1.y + 50, (g.player.y - p1.y).toFixed(0));
  G.joy.active = true; G.joy.x = 0; G.joy.y = 0;
  win.dispatchEvent(new win.Event('blur'));
  ok('blur clears joystick', G.joy.active === false);
  // attacks
  G.energy = 100; G.cdL = G.cdP = G.cdB = 0;
  const e0 = G.energy;
  ok('fireLaser', g.fireLaser() === true && G.energy < e0, 'energy ' + e0 + '->' + G.energy);
  G.energy = 100; G.cdP = 0;
  ok('firePulse', g.firePulse() === true);
  G.energy = 100; G.cdB = 0;
  ok('fireBlade', g.fireBlade() === true);
  // light toggle + darkness contrast
  const wasLight = G.lightOn;
  g.toggleLight();
  ok('toggleLight flips', G.lightOn === !wasLight);
  if (G.scene && G.scene.updateDarkness) {
    G.lightOn = true; G.scene.updateDarkness(); const aOn = G.darkAlpha;
    G.lightOn = false; G.scene.updateDarkness(); const aOff = G.darkAlpha;
    ok('darkness alpha off>on', aOff > aOn, aOn + ' vs ' + aOff);
  } else ok('darkness alpha (no scene, skipped check)', false, 'no scene');
  // chest open
  if (G.scene && G.scene.hurtChestRef && g.chests[0]) {
    const itemsBefore = g.items.length;
    G.scene.hurtChestRef(g.chests[0], 9999);
    ok('chest opens on attack', g.chests[0].opened === true);
    ok('chest drops items', g.items.length > itemsBefore, itemsBefore + '->' + g.items.length);
  } else ok('chest opens (no scene)', false, 'no scene');
  // charging: light off at save
  if (G.scene && G.scene.updateSystems && G.saves[0]) {
    const s = G.saves[0];
    if (G.scene.player) G.scene.player.setPosition(s.x, s.y);
    G.px = s.x; G.py = s.y; G.lightOn = false; G.battery = 2;
    G.scene.updateSystems(1);
    ok('charging light-off at save', G.battery > 2 && G.charging === true, G.battery.toFixed(2));
    G.lightOn = true; const bBefore = G.battery;
    G.scene.updateSystems(1);
    ok('no charging light-on', G.battery <= bBefore + 0.001, bBefore.toFixed(2) + '->' + G.battery.toFixed(2));
  } else ok('charging (no scene)', false, 'no scene');
  // keyboard displacement + stuck joystick priority
  if (G.scene && G.scene.player && G.scene.keysWASD) {
    G.joy.active = true; G.joy.x = 0; G.joy.y = 0;
    const kx = G.scene.player.x;
    win.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'd', bubbles: true, cancelable: true }));
    await sleep(600);
    win.dispatchEvent(new win.KeyboardEvent('keyup', { key: 'd', bubbles: true, cancelable: true }));
    ok('keyboard D displacement (stuck joy)', G.scene.player.x > kx + 5, (G.scene.player.x - kx).toFixed(0));
    // laser hit
    const en = g.enemies.find(e => !e.dead && e.sprite);
    if (en) {
      g.enemies.forEach(e => { if (e !== en && e.sprite) e.sprite.setPosition(G.scene.player.x - 900, G.scene.player.y - 900); });
      G.scene.player.body.reset(G.data.spawn.x, G.data.spawn.y); G.px = G.data.spawn.x; G.py = G.data.spawn.y;
      g.chests.forEach(c => { if (c.sprite) c.sprite.setPosition(G.data.spawn.x - 900, G.data.spawn.y - 900); });
      en.sprite.setPosition(G.scene.player.x + 70, G.scene.player.y);
      if (en.sprite.body) en.sprite.body.reset(en.sprite.x, en.sprite.y);
      en.x = en.sprite.x; en.y = en.sprite.y; en.stun = 5;
      G.mouseSeen = false; G.joy.active = false; G.energy = 100; G.cdL = 0; G.aimLockUntil = 0;
      const hp0 = en.hp;
      g.fireLaser();
      await sleep(1600);
      ok('laser hit enemy', en.hp < hp0 || en.dead, hp0.toFixed(0) + '->' + en.hp.toFixed(0));
    }
  }
  // pause via wardrobe
  g.openWardrobe();
  ok('pause wardrobe state', g.state === 'wardrobe', g.state);
  g.closeWardrobe();
  ok('resume play', g.state === 'play', g.state);
  // death -> retry
  G.respawn = null; G.hp = 0; g.doDeath();
  ok('death result', g.state === 'dead' && win.getComputedStyle(doc.getElementById('result')).display !== 'none', g.state);
  doc.getElementById('retryBtn').dispatchEvent(new win.PointerEvent('pointerdown', { bubbles: true }));
  await sleep(400);
  ok('retry play', g.state === 'play', g.state);
  // win -> next level
  g.finishWin();
  ok('win result', g.state === 'win', g.state);
  doc.getElementById('nextBtn').dispatchEvent(new win.PointerEvent('pointerdown', { bubbles: true }));
  await sleep(400);
  ok('next level 2 play', g.state === 'play' && g.level === 2, g.state + '/' + g.level);
  // diff checks
  const d1 = g.diffFor(1), d6 = g.diffFor(6);
  ok('diff L1 protected elite1', d1.protected === true && d1.elite === 1);
  ok('diff L6 jump', d6.protected === false && d6.elite >= 3 && d6.countMul > 1.2, JSON.stringify({ e: d6.elite, c: d6.countMul }));
  ok('no uncaught errors', errors.length === 0, errors.slice(0, 5).join(' | '));
  console.log(`\n=== ${w}x${h} round${round} phaserOk=${g.phaserOk} ===`);
  R.forEach(r => console.log(r));
  if (errors.length) console.log('ERRORS:', errors.slice(0, 10));
  win.close();
  return R;
}

(async () => {
  const sizes = [[390, 844], [768, 1024], [1366, 768]];
  let all = [];
  for (let round = 1; round <= 2; round++)
    for (const [w, h] of sizes) all = all.concat(await runSize(w, h, round));
  const fails = all.filter(r => r.startsWith('FAIL'));
  console.log(`\nTOTAL ${all.length} checks, PASS ${all.length - fails.length}, FAIL ${fails.length}`);
  fails.forEach(f => console.log(f));
})();
