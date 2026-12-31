const fs = require('fs');
const { JSDOM } = require('/home/hatch/workspace/tools/game-frameworks/node_modules/jsdom');
const html = fs.readFileSync('/home/hatch/workspace/your_files/yu-dian/yu-dian-v15.html', 'utf8');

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
    url: 'https://example.com/yu-dian-v15.html',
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
  ok('tutorial z-index > menu', (+win.getComputedStyle(doc.getElementById('tutorial')).zIndex || 0) >= (+win.getComputedStyle(doc.getElementById('menu')).zIndex || 0),
     win.getComputedStyle(doc.getElementById('tutorial')).zIndex + ' vs ' + win.getComputedStyle(doc.getElementById('menu')).zIndex);
  // wardrobe
  g.openWardrobe();
  ok('wardrobe 12 skins', doc.querySelectorAll('#wardrobeGrid .skinBtn').length === 12, doc.querySelectorAll('#wardrobeGrid .skinBtn').length);
  ok('wardrobe visible', win.getComputedStyle(doc.getElementById('wardrobe')).display !== 'none');
  g.closeWardrobe();
  // start -> tutorial (fresh storage)
  doc.getElementById('startBtn').dispatchEvent(new win.PointerEvent('pointerdown', { bubbles: true }));
  await sleep(300);
  ok('after start tutorial/talent/play', ['tutorial', 'talent', 'play'].includes(g.state), g.state);
  if (g.state === 'tutorial') {
    ok('tutorial card visible', win.getComputedStyle(doc.getElementById('tutorial')).display !== 'none');
    ok('tutorial level 0 enemies 3', g.enemies.length === 3, g.enemies.length);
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
    G.scene.keysWASD.D.isDown = true;
    await sleep(600);
    G.scene.keysWASD.D.isDown = false;
    ok('keyboard D displacement (stuck joy)', G.scene.player.x > kx + 5, (G.scene.player.x - kx).toFixed(0));
    // laser hit
    const en = g.enemies.find(e => !e.dead && e.sprite);
    if (en) {
      g.enemies.forEach(e => { if (e !== en && e.sprite) e.sprite.setPosition(G.scene.player.x - 900, G.scene.player.y - 900); });
      en.sprite.setPosition(G.scene.player.x + 70, G.scene.player.y);
      if (en.sprite.body) en.sprite.body.reset(en.sprite.x, en.sprite.y);
      en.x = en.sprite.x; en.y = en.sprite.y; en.stun = 5;
      G.mouseSeen = false; G.joy.active = false; G.energy = 100; G.cdL = 0;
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
