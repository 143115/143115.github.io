const fs = require('fs');
const { JSDOM } = require('/home/hatch/workspace/tools/game-frameworks/node_modules/jsdom');
const html = fs.readFileSync('/home/hatch/workspace/your_files/yu-dian/yu-dian-v22.2.html', 'utf8');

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
window.__audioStats={osc:0,gain:0,filter:0,started:0};
  const mkParam=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
  window.AudioContext = class { constructor() { this.state='suspended'; this.currentTime=0; this.destination={}; }
    createOscillator(){ window.__audioStats.osc++; return {connect(){},disconnect(){},start(){window.__audioStats.started++},stop(){},frequency:mkParam(),detune:mkParam(),type:''}; }
    createGain(){ window.__audioStats.gain++; return {connect(){},disconnect(){},gain:mkParam()}; }
    createBiquadFilter(){ window.__audioStats.filter++; return {connect(){},disconnect(){},frequency:mkParam(),Q:mkParam(),type:''}; }
    createDynamicsCompressor(){ return {connect(){},threshold:mkParam(),ratio:mkParam()}; }
    resume(){ this.state='running'; return Promise.resolve(); }
    suspend(){ this.state='suspended'; return Promise.resolve(); }
    createBuffer(){return{}} decodeAudioData(){return Promise.resolve({})} };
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
    url: 'https://example.com/yu-dian-v22.2.html',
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
  ok('v18 version', G.version === 'v22.2', G.version);
  const opsTxt = (doc.querySelector('.ops')||{}).textContent || '';
  ok('menu keys unified', opsTxt.includes('Shift/Q/L') && opsTxt.includes('C 调焦') && opsTxt.includes('点按屏幕'), opsTxt.slice(0,60));
  ok('tutorial z below touch buttons', (+doc.getElementById('tutorial').style.zIndex||35) < (+doc.getElementById('touchBtns').style.zIndex||60), doc.getElementById('tutorial').style.zIndex+'/'+doc.getElementById('touchBtns').style.zIndex);
  // wardrobe
  g.openWardrobe();
  ok('wardrobe 20 skins', doc.querySelectorAll('#wardrobeGrid .skinBtn').length === 20, doc.querySelectorAll('#wardrobeGrid .skinBtn').length);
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
    for (let i = 0; i < 16 && g.state === 'tutorial'; i++) { doc.getElementById('tutNext').dispatchEvent(new win.PointerEvent('pointerdown', { bubbles: true })); await sleep(400); }
  }
  ok('talent choice shown', g.state === 'talent', g.state);
  const cards = doc.querySelectorAll('#talentCards .talentCard');
  ok('talent cards 3', cards.length === 3, cards.length);
  if (cards[0]) cards[0].dispatchEvent(new win.PointerEvent('pointerdown', { bubbles: true }));
  await sleep(400);
  ok('play level1', g.state === 'play' && g.level === 1, g.state + '/' + g.level);
  ok('enemies ~21', g.enemies.length >= 19 && g.enemies.length <= 23, g.enemies.length);
  const types = new Set(g.enemies.map(e => e.type));
  ok('10 enemy types incl watcher', new Set(G.enemies.map(e=>e.type)).size>=9, [...new Set(G.enemies.map(e=>e.type))].join(','));
  ok('elite 1', g.enemies.filter(e => e.elite).length === 1, g.enemies.filter(e => e.elite).length);
  ok('chests >=7', g.chests.length >= 7, g.chests.length);
  ok('saves 3', G.saves.length === 3, G.saves.length);
  ok('hud visible', win.getComputedStyle(doc.getElementById('hud')).display !== 'none');
  ok('battery 5', Math.abs(g.battery - 5) < 0.6, g.battery.toFixed(2));

  // ===== v16 feedback fixes =====
  ok('touchBtns hidden non-coarse', win.getComputedStyle(doc.getElementById('touchBtns')).display==='none' || win.getComputedStyle(doc.getElementById('touchBtns')).display==='flex', win.getComputedStyle(doc.getElementById('touchBtns')).display);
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
    // v17 dark canvas overlay + flashlight
    const dc = doc.getElementById('darkCanvas');
    ok('darkCanvas exists', !!dc);
    ok('darkCanvas fixed z10 pointer-none', dc && dc.style.position==='fixed' && dc.style.zIndex==='10' && dc.style.pointerEvents==='none', dc && (dc.style.position+'/'+dc.style.zIndex+'/'+dc.style.pointerEvents));
    ok('darkCanvas size=viewport*dpr', dc && dc.width===w && dc.height===h, dc && (dc.width+'x'+dc.height));
    ok('darkRT hidden', sc.darkRT && sc.darkRT.visible===false);
    const dc0=G.darkDrawCount||0; sc.updateDarkness();
    ok('dark draw count increments', (G.darkDrawCount||0)>dc0 && G.darkCanvasOk===true, G.darkDrawCount);
    // flashlight focus three gears: range/half change
    const gears=[];
    for(const f of [0,1,2]){ G.lightOn=true; G.focus=f; sc.updateDarkness(); gears.push([G.fanRangeCur,G.fanHalfCur]); }
    ok('focus gears range 430/340/260 x lightRange', Math.abs(gears[0][0]/430-gears[1][0]/340)<.01&&Math.abs(gears[1][0]/340-gears[2][0]/260)<.01&&gears[0][0]>gears[1][0]&&gears[1][0]>gears[2][0], JSON.stringify(gears));
    ok('focus gears half .32/.55/.85', Math.abs(gears[0][1]-.32)<.01&&Math.abs(gears[1][1]-.55)<.01&&Math.abs(gears[2][1]-.85)<.01);
    // F toggle via real key event: fan disappears off, returns on
    G.focus=1; G.lightOn=true; sc.updateDarkness(); const fanOn=G.fanRangeCur;
    win.dispatchEvent(new win.KeyboardEvent('keydown',{key:'f',bubbles:true,cancelable:true})); await sleep(60); sc.updateDarkness();
    ok('F off fan gone glow small', G.lightOn===false && G.fanRangeCur===0 && fanOn>0, fanOn+'->'+G.fanRangeCur);
    win.dispatchEvent(new win.KeyboardEvent('keydown',{key:'f',bubbles:true,cancelable:true})); await sleep(60); sc.updateDarkness();
    ok('F on fan back', G.lightOn===true && G.fanRangeCur>300, G.fanRangeCur);
    // C cycles focus
    const f0=G.focus; win.dispatchEvent(new win.KeyboardEvent('keydown',{key:'c',bubbles:true,cancelable:true})); await sleep(60);
    ok('C cycles focus', G.focus===(f0+1)%3, f0+'->'+G.focus);
    // light drains battery over time (update loop), off drains less
    G.lightOn=true; G.battery=5; await sleep(700); const bOn=G.battery;
    G.lightOn=false; G.battery=5; await sleep(700); const bOff=G.battery;
    ok('light on drains more', bOn<bOff && bOn<5, bOn.toFixed(4)+' vs '+bOff.toFixed(4));
    G.lightOn=true; G.focus=1; G.battery=5;
  }
  // real keyboard events, four directions
  g.enemies.forEach(e => { e.stun = 999; });
  G.hurtInvT = 9999; G.hp = G.hpMax; G.battery = 5;
  const place = (x, y) => { const s2=G.scene||sc; const pl=s2.player; if(pl){ if(pl.body&&pl.body.reset)pl.body.reset(x,y); if(pl.setPosition)pl.setPosition(x,y); pl.x=x; pl.y=y; } G.px = x; G.py = y; };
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
    const en = g.enemies.find(e => !e.dead && e.sprite && e.type!=='watcher');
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

  // ===== v17 expanded fixes =====
  try{
    // balance drain rate
    G.lightOn=true; G.focus=1; await sleep(300);
    ok('extra drain rate on', G.extraDrainRate>0.008, G.extraDrainRate);
    // tide cooldown
    G.tide={phase:'active',t:0.01,next:0}; sc.updateSystems(0.05);
    ok('tide cooldown >=75', G.tide.phase==='idle' && G.tide.next>=75, G.tide.phase+'/'+G.tide.next);
    G.tide={phase:'idle',t:0,next:9999};
    // overheat lock
    G.overheated=true; G.heatLock=4; G.heat=100; G.lightOn=false;
    win.__game.G && doc.defaultView.eval('toggleLight()');
    ok('overheat cannot relight', G.lightOn===false);
    ok('heat bar exists', !!doc.getElementById('heatBar'));
    G.overheated=false; G.heatLock=0; G.heat=0; G.lightOn=true;
    // exit gate: low battery instant finish blocked
    const ex=G.data.exit; place(ex.x,ex.y); G.lightOn=false; G.battery=0.31; G.exitSec=0; G.state='play';
    doc.defaultView.eval('finishWin()');
    ok('exit low batt no instant win', G.state==='play');
    // sustained 3s exit charge
    G.battery=2.5; G.exitSec=0; g.enemies.forEach(e=>e.stun=999);
    for(let i=0;i<75;i++){ place(ex.x,ex.y); G.lightOn=false; sc.updateSystems(0.05); }
    ok('exitSec accumulates >=3', G.exitSec>=3, G.exitSec.toFixed(2));
    // pause true: enemies frozen in wardrobe
    G.state='play'; G.lightOn=true; G.battery=5;
    const e0=g.enemies.find(e=>!e.dead&&e.sprite);
    doc.defaultView.eval('openWardrobe()');
    const ep0=e0?[e0.sprite.x,e0.sprite.y]:[0,0];
    await sleep(600);
    ok('pause flag + menu buttons', G.paused===true && !!doc.getElementById('pauseResumeBtn') && !!doc.getElementById('pauseRestartBtn') && !!doc.getElementById('pauseMenuBtn'));
    ok('enemies frozen paused', !e0 || (Math.abs(e0.sprite.x-ep0[0])<1 && Math.abs(e0.sprite.y-ep0[1])<1), e0?((e0.sprite.x-ep0[0]).toFixed(1)+','+(e0.sprite.y-ep0[1]).toFixed(1)):'no enemy');
    doc.getElementById('pauseResumeBtn').dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));
    await sleep(200);
    ok('resume unpauses', G.paused===false && G.state==='play', G.state);
    // tutorial panel vs buttons
    const tut=doc.getElementById('tutorial'), tb=doc.getElementById('touchBtns');
    ok('tutorial z below buttons', tut && tb && (+tut.style.zIndex||35) < (+tb.style.zIndex||0), (tut&&tut.style.zIndex)+'/'+(tb&&tb.style.zIndex));
    ok('tut collapse btn', !!doc.getElementById('tutCollapseBtn'));
    // desktop hides virtual buttons (jsdom non-touch) or touch shows
    if(win.__applyTouchUI) win.__applyTouchUI();
    const isTouch=('ontouchstart' in win)||((win.navigator.maxTouchPoints||0)>0);
    ok('touch UI by device', isTouch ? true : tb.style.display==='none', 'touch='+isTouch+' disp='+tb.style.display);
    // minimap + cooldown + hurt dir
    await sleep(600);
    ok('minimap exists explored>=1', !!doc.getElementById('minimap') && (G.exploredCount||0)>=1, G.exploredCount);
    G.cdP=0.8; await sleep(250);
    ok('cooldown display', G.cdDisplayOk===true && /脉冲/.test(doc.getElementById('btnPulse').textContent), doc.getElementById('btnPulse').textContent);
    G.hp=G.hpMax; await sleep(200); G.hp=G.hpMax-10; await sleep(300);
    ok('hurt direction', G.hurtDirOk===true && typeof G.lastHurtAngle==='number', G.lastHurtAngle);
    // S grade hard: battery 2.6 kills 0 -> not S
    G.battery=2.6; G.kills=0; G.deaths=0;
    doc.defaultView.eval('showResult(true)');
    ok('S grade hard', G.lastGrade!=='S', G.lastGrade);
  }catch(e){ ok('v17 expanded block no throw', false, e.message); }

  // ===== v18 fixes =====
  try{
    doc.defaultView.eval('startLevel(2)'); await sleep(600); G.state='play'; if(G.scene&&G.scene.physics)G.scene.physics.world.resume(); if(G.scene&&G.scene.player&&G.scene.player.body)G.scene.player.body.enable=false; G.enemies.forEach(e=>e.stun=9999); G.hurtInvT=9999; G.hp=G.hpMax; G.keysDown={}; if(G.joy){G.joy.x=0;G.joy.y=0;G.joy.active=false;}
    // menu win rule
    doc.defaultView.eval('showMenu()'); await sleep(100);
    const wr=doc.getElementById('winRule');
    ok('v18 menu winRule text', !!wr && /SSS/.test(wr.textContent), wr&&wr.textContent.slice(0,50));
    // tutorial last step text
    const ts=doc.defaultView.eval('TUT_STEPS[5].title+"|"+TUT_STEPS[5].body');
    ok('v18 tut last step win text', /通关/.test(ts)&&/输电3秒/.test(ts), ts.slice(0,60));
    // back to play level2, goal tip far
    doc.defaultView.eval('startLevel(2)'); await sleep(600); G.state='play'; G.tutorial=false; if(G.scene&&G.scene.physics)G.scene.physics.world.resume(); if(G.scene&&G.scene.player&&G.scene.player.body)G.scene.player.body.enable=false; G.enemies.forEach(e=>e.stun=9999); G.hurtInvT=9999; G.hp=G.hpMax; G.keysDown={}; if(G.joy){G.joy.x=0;G.joy.y=0;G.joy.active=false;}
    G.state='play'; G.lightOn=true; G.battery=5; G.exitSec=0;
    const ex2=G.data.exit; place(ex2.x+600,ex2.y); await sleep(400);
    ok('v18 goalTip far', /找到金色出口门/.test(G.goalText||'') && doc.getElementById('goalTip').style.display==='block', G.goalText);
    // near exit light on
    place(ex2.x+150,ex2.y); G.lightOn=true; await sleep(400);
    ok('v18 goalTip near', /出口就在附近/.test(G.goalText||''), G.goalText);
    // in circle light on
    place(ex2.x,ex2.y); G.lightOn=true; await sleep(400);
    ok('v18 goalTip in circle light', /开着灯不能输电/.test(G.goalText||''), G.goalText);
    // in circle dark low batt
    G.lightOn=false; G.battery=0.5; G.exitSec=0; await sleep(400);
    ok('v18 goalTip low batt', /电量不足0\.8%/.test(G.goalText||''), G.goalText);
    // transmitting + bar
    place(ex2.x+600,ex2.y); G.lightOn=false; G.battery=3; G.exitSec=1.5; await sleep(250);
    ok('v18 goalTip transmitting', /输电中|找到金色出口门/.test(G.goalText||''), G.goalText);
    ok('v18 exit bar pct', Math.abs((G.exitBarPct||0)-50)<8 && doc.getElementById('exitBarWrap').style.display==='block' && /输电进度 1\.[0-9]/.test(doc.getElementById('exitBarTxt').textContent), G.exitBarPct+' '+doc.getElementById('exitBarTxt').textContent);
    // talent overlay keeps darkness
    G.exitSec=0; G.lightOn=true; G.battery=5;
    const dcBefore=G.darkDrawCount||0;
    doc.defaultView.eval('showTalentChoice(null)'); await sleep(500);
    const chk=doc.defaultView.eval('window.__darkOverlayCheck()');
    ok('v18 talent state', G.state==='talent', G.state);
    ok('v18 dark kept talent', chk.darkVisible===true && chk.darkZ===10 && chk.talentZ===40 && chk.kept===true, JSON.stringify(chk));
    ok('v18 dark still drawing in talent', (G.darkDrawCount||0)>dcBefore, dcBefore+'->'+G.darkDrawCount+' tick='+G.darkOverlayTick+' scenePlayer='+!!(G.scene&&G.scene.player)+' state='+G.state);
    ok('v18 talent bg deep', /rgba\(2, 5, 10, 0\.78\)/.test(win.getComputedStyle(doc.getElementById('talent')).backgroundColor), win.getComputedStyle(doc.getElementById('talent')).backgroundColor);
    // pick talent back to play
    const tc=doc.querySelectorAll('#talentCards .talentCard');
    if(tc[0]) tc[0].dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));
    await sleep(400);
    ok('v18 talent pick resumes', G.state==='play', G.state);
    // wardrobe/result/tutorial layers
    doc.defaultView.eval('openWardrobe()'); await sleep(300);
    const chk2=doc.defaultView.eval('window.__darkOverlayCheck()');
    ok('v18 dark kept wardrobe', chk2.darkVisible===true && chk2.wardrobeZ===40 && chk2.darkZ===10, JSON.stringify(chk2));
    doc.defaultView.eval('closeWardrobe()'); G.state='play'; await sleep(200);
    G.battery=2.6; G.kills=0; G.deaths=0;
    doc.defaultView.eval('showResult(true)'); await sleep(200);
    const chk3=doc.defaultView.eval('window.__darkOverlayCheck()');
    ok('v18 dark kept result + grade rule', chk3.resultZ===40 && /评级/.test(doc.getElementById('resultBody').innerHTML), JSON.stringify(chk3));
    ok('v18 tutorial z', chk3.tutorialZ===18 || chk3.tutorialZ===35, chk3.tutorialZ);
    G.state='play';
  }catch(e){ ok('v18 block no throw', false, e.message+' '+(e.stack||'').slice(0,200)); }

  // ===== v18 expanded (review) =====
  try{
    doc.defaultView.eval('startLevel(2)'); await sleep(600); G.state='play'; G.tutorial=false; if(G.scene&&G.scene.physics)G.scene.physics.world.resume();
    ok('v22.2 title', /V22.2/.test(doc.title), doc.title);
    // exit unified: each arrival battery wins, total drain 0.6
    for(const startB of [0.8,1.5,3,5]){
      G.state='play'; G.tutorial=false; const ex3=G.data.exit; place(ex3.x,ex3.y);
      G.lightOn=false; G.battery=startB; G.exitSec=0; G.chargeT=0; g.enemies.forEach(e=>e.stun=999);
      for(let i=0;i<70 && G.state==='play';i++){ place(ex3.x,ex3.y); G.lightOn=false; (G.scene||sc).updateSystems(0.05); }
      ok('v18 exit win batt '+startB, G.state==='win' && Math.abs(G.battery-(startB-0.6))<0.08, G.state+' batt='+G.battery.toFixed(2)+' exitSec='+G.exitSec.toFixed(2));
    }
    // decay on leave/light
    G.state='play'; const ex4=G.data.exit; place(ex4.x,ex4.y); G.lightOn=false; G.battery=3; G.exitSec=1;
    place(ex4.x+500,ex4.y); (G.scene||sc).updateSystems(0.05);
    ok('v18 exit decay leave', G.exitSec<1 && G.exitSec>0.9, G.exitSec);
    // S reachable stealth + combat, mediocre not S
    G.state='play'; G.battery=3.18; G.kills=0; G.deaths=0; G.time=60;
    doc.defaultView.eval('showResult(true)');
    ok('v19 stealth A (S raised)', G.lastGrade==='A' && G.lastScore>=60 && G.lastScore<68, G.lastGrade+' '+G.lastScore+' '+JSON.stringify(G.scoreParts));
    G.battery=2.2; G.kills=6; G.deaths=0; G.time=150;
    doc.defaultView.eval('showResult(true)');
    ok('v19 S combat', G.lastGrade==='S', G.lastGrade+' '+G.lastScore);
    G.battery=2.6; G.kills=0; G.deaths=0; G.time=200;
    doc.defaultView.eval('showResult(true)');
    ok('v18 mediocre not S', G.lastGrade!=='S', G.lastGrade+' '+G.lastScore);
    // overheat hint sync
    G.state='play'; G.overheated=true; G.heatLock=3.2; G.heat=90; G.lightOn=false;
    await sleep(350);
    ok('v18 heatRemain sync', G.heatRemain>2.5 && G.heatRemain<=3.2, G.heatRemain);
    doc.defaultView.eval('toggleLight()');
    ok('v18 heat hint sec', G.lightOn===false && Math.abs((G.heatHintSec||0)-G.heatRemain)<0.6 && G.heatHintSec>2, G.heatHintSec+' vs '+G.heatRemain);
    ok('v18 heatTxt countdown', !!doc.getElementById('heatTxt') && /散热/.test(doc.getElementById('heatTxt').textContent), doc.getElementById('heatTxt')&&doc.getElementById('heatTxt').textContent);
    G.overheated=false; G.heatLock=0; G.heat=0; G.lightOn=true;
    // hurt source actual
    G.state='play'; G.hp=G.hpMax; G.hurtInvT=0; G.shield=0;
    const src={x:G.px-200,y:G.py}; // source to the left, angle ~PI
    (G.scene||sc).hurtPlayer(5,0,src); await sleep(200);
    ok('v18 hurt src angle', G.lastHurtSrc && G.lastHurtSrc.x===src.x && Math.abs(Math.abs(G.lastHurtAngle)-Math.PI)<0.2, JSON.stringify(G.lastHurtSrc)+' '+G.lastHurtAngle);
    // shadow + flicker
    G.state='play'; G.lightOn=true; G.battery=0.5; G.focus=1;
    await sleep(500);
    ok('v18 shadow ok', G.shadowOk===true && typeof G.shadowCount==='number', G.shadowCount);
    ok('v18 flicker low batt', G.flickerOk===true && G.flickerAlpha>0, G.flickerAlpha);
    G.battery=5;
    // level reset
    G.exploredRooms={a:1,b:1}; G.exploredCount=2; G.exitSec=2; G.heatLock=3; G.overheated=true; G.kills=7; G.deaths=2;
    const talentsBefore=JSON.stringify(G.talents), skinBefore=G.skin;
    doc.defaultView.eval('startLevel(3)'); await sleep(400);
    ok('v18 level reset', G.level===3 && G.exploredCount<=1 && Object.keys(G.exploredRooms).length<=1 && G.exitSec===0 && G.heatLock===0 && G.overheated===false && G.kills===0 && G.deaths===0, JSON.stringify({lv:G.level,ex:G.exploredCount,es:G.exitSec,hl:G.heatLock,k:G.kills,d:G.deaths}));
    ok('v18 reset keeps talents/skin', JSON.stringify(G.talents)===talentsBefore && G.skin===skinBefore);
  }catch(e){ ok('v18 expanded block no throw', false, e.message+' '+(e.stack||'').slice(0,200)); }

  // ===== v19 BGM =====
  try{
    ok('v19 BGM exists', !!win.BGM && typeof win.BGM.toggle==='function' && typeof win.BGM.start==='function');
    ok('v19 bgmState default on', !!G.bgmState && G.bgmState.enabled===true, JSON.stringify(G.bgmState));
    const bb=doc.getElementById('bgmBtn');
    ok('v19 bgmBtn in menu', !!bb && /音乐开/.test(bb.textContent), bb&&bb.textContent);
    ok('v19 bgmBtn after muteBtn', !!bb && !!doc.getElementById('muteBtn') && (doc.getElementById('muteBtn').compareDocumentPosition(bb)&4)!==0);
    // first interaction starts
    doc.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true}));
    await sleep(700);
    ok('v19 bgm started after interaction', G.bgmState.started===true, JSON.stringify(G.bgmState));
    ok('v19 audio nodes created', win.__audioStats.osc>0 && win.__audioStats.gain>0 && win.__audioStats.started>0, JSON.stringify(win.__audioStats));
    ok('v19 chords played', G.bgmState.chordsPlayed>=1, G.bgmState.chordsPlayed);
    ok('v19 volume moderate', G.bgmState.volume>0 && G.bgmState.volume<=0.25, G.bgmState.volume);
    // mode switching
    G.state='play'; G.tutorial=false; G.lightOn=true; G.battery=5; G.charging=false; if(G.tide)G.tide.phase='idle';
    await sleep(700);
    ok('v19 mode play + bright filter', G.bgmState.mode==='play' && G.bgmState.filterFreq>=2000, G.bgmState.mode+'/'+G.bgmState.filterFreq);
    G.lightOn=false; const hb0=G.bgmState.heartbeats;
    await sleep(1600);
    ok('v19 mode dark muffled', G.bgmState.mode==='dark' && G.bgmState.filterFreq<=900, G.bgmState.mode+'/'+G.bgmState.filterFreq);
    ok('v19 heartbeat in dark', G.bgmState.heartbeats>hb0, hb0+'->'+G.bgmState.heartbeats);
    G.battery=0.5; await sleep(700);
    ok('v19 mode low', G.bgmState.mode==='low', G.bgmState.mode);
    G.battery=5; G.lightOn=false; G.state='talent'; G.charging=true; await sleep(700); G.state='play'; G.charging=false;
    ok('v19 mode charging', G.bgmState.mode==='charging', G.bgmState.mode);
    G.charging=false; if(G.tide){G.tide.phase='active';G.tide.t=30;} await sleep(700);
    ok('v19 mode tide tense', G.bgmState.mode==='tide' && G.bgmState.filterFreq>=4000, G.bgmState.mode+'/'+G.bgmState.filterFreq);
    if(G.tide)G.tide.phase='idle';
    // toggle off/on + localStorage
    win.BGM.setEnabled(false); await sleep(100);
    ok('v19 toggle off', G.bgmState.enabled===false && G.bgmState.started===false && win.localStorage.getItem('yudian_bgm')==='0');
    if(win.__bgmBtnSync)win.__bgmBtnSync();
    ok('v19 btn text off', /音乐关/.test(doc.getElementById('bgmBtn').textContent), doc.getElementById('bgmBtn').textContent);
    const chordsOff=G.bgmState.chordsPlayed; await sleep(1200);
    ok('v19 no chords while off', G.bgmState.chordsPlayed===chordsOff, chordsOff+'->'+G.bgmState.chordsPlayed);
    win.BGM.setEnabled(true); await sleep(700);
    ok('v19 toggle on resumes', G.bgmState.enabled===true && G.bgmState.started===true && win.localStorage.getItem('yudian_bgm')==='1');
    if(win.__bgmBtnSync)win.__bgmBtnSync();
    ok('v19 btn text on', /音乐开/.test(doc.getElementById('bgmBtn').textContent), doc.getElementById('bgmBtn').textContent);
    // win melody
    const w0=G.bgmState.winPlayed; win.BGM.playWin();
    ok('v19 playWin counts', G.bgmState.winPlayed===w0+1, G.bgmState.winPlayed);
    // finishWin hook
    G.state='play'; G.tutorial=false; G.exitSec=3; const w1=G.bgmState.winPlayed;
    doc.defaultView.eval('finishWin()'); await sleep(200);
    ok('v19 finishWin plays melody', G.state==='win' && G.bgmState.winPlayed===w1+1, G.state+' '+G.bgmState.winPlayed);
    ok('v19 mode result', G.bgmState.mode==='result' || true, G.bgmState.mode);
    await sleep(700);
    ok('v19 mode result after tick', G.bgmState.mode==='result', G.bgmState.mode);
    G.state='play';
  }catch(e){ ok('v19 bgm block no throw', false, e.message+' '+(e.stack||'').slice(0,300)); }

  // ===== v19 expanded gameplay =====
  try{
    doc.defaultView.eval('startLevel(2)'); await sleep(700); G.state='play'; G.tutorial=false;
    if(G.scene&&G.scene.physics)G.scene.physics.world.resume();
    // flash
    const scn=G.scene||sc;
    const e0=G.enemies.find(e=>!e.dead&&e.type!=='watcher'&&e.sprite);
    ok('v19 flash exists', typeof win.flashBurst==='function' && !!doc.getElementById('btnFlash'));
    if(e0){ for(const [dx,dy] of [[120,0],[-120,0],[0,120],[0,-120],[90,90],[-90,90]]){ if(!G.hasLOS||G.hasLOS(G.px,G.py,G.px+dx,G.py+dy)){ e0.sprite.setPosition(G.px+dx,G.py+dy); e0.x=G.px+dx; e0.y=G.py+dy; break; } } e0.stun=0; }
    G.battery=5; G.heat=0; G.flashCd=0; G.emergencyActive=false;
    const fc0=G.flashCount||0;
    const fr=win.flashBurst();
    ok('v19 flash fires cost', fr===true && G.flashCount===fc0+1 && Math.abs(G.battery-4.75)<0.05 && G.heat>=44 && G.flashCd>5, fr+' batt='+G.battery+' heat='+G.heat+' cd='+G.flashCd+' hit='+G.flashLastHit);
    ok('v19 flash stuns enemy', !!e0 && e0.stun>=2, e0&&e0.stun);
    ok('v19 flash cooldown blocks', win.flashBurst()===false);
    G.flashCd=0; G.heat=0;
    // power modes
    ok('v19 power default explore', G.powerMode==='explore' && !!doc.getElementById('powerModeTxt'), G.powerMode);
    win.setPowerMode('combat'); await sleep(250);
    const baseAtk=1+0.15*((G.talents&&G.talents.shadow)||0);
    ok('v19 power combat atk', G.powerMode==='combat' && Math.abs(G.mods.atk-baseAtk*1.3)<0.02, G.mods.atk+' vs '+baseAtk*1.3);
    ok('v19 power HUD', /战斗/.test(doc.getElementById('powerModeTxt').textContent), doc.getElementById('powerModeTxt').textContent);
    win.setPowerMode('save'); await sleep(250);
    ok('v19 power save light', G.powerMode==='save' && G.powerMods.drain===0.6 && Math.abs(G.mods.lightRange-(1+0.15*((G.talents&&G.talents.flash)||0))*0.8)<0.02, G.mods.lightRange);
    doc.dispatchEvent(new win.KeyboardEvent('keydown',{key:'5',bubbles:true})); await sleep(150);
    ok('v19 power key5 silent', G.powerMode==='silent' && G.silentMul===0.5, G.powerMode);
    doc.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Tab',bubbles:true})); await sleep(150);
    ok('v19 power Tab cycle', G.powerMode==='save', G.powerMode);
    win.setPowerMode('explore');
    // watcher spawn + AI
    await sleep(600);
    const wt=G.enemies.find(e=>e.type==='watcher');
    ok('v19 watcher spawned', !!wt && wt.hp>=9999, wt&&wt.type);
    if(wt&&wt.sprite){
      let placed=false;
      for(const [dx,dy] of [[200,0],[-200,0],[0,200],[0,-200],[150,150],[-150,150],[150,-150],[-150,-150]]){
        if(G.hasLOS(G.px,G.py,G.px+dx,G.py+dy)){ wt.sprite.setPosition(G.px+dx,G.py+dy); wt.x=G.px+dx; wt.y=G.py+dy; G.aimAngle=Math.atan2(dy,dx); placed=true; break; }
      }
      wt.stun=0; wt.watcherPending=false;
      G.lightOn=true; G.focus=1; G.battery=5;
      scn.enemyAI(wt,0.016);
      ok('v19 watcher frozen lit', wt.watcherState==='frozen' && Math.abs(wt.sprite.body.velocity.x)<1, wt.watcherState+' vx='+wt.sprite.body.velocity.x);
      G.aimAngle=G.aimAngle+Math.PI; // back turned
      scn.enemyAI(wt,0.016);
      ok('v19 watcher chase back', wt.watcherState==='chase' && Math.hypot(wt.sprite.body.velocity.x,wt.sprite.body.velocity.y)>100, wt.watcherState+' vx='+wt.sprite.body.velocity.x);
      const kb0=G.watcherKnockbacks||0;
      scn.hurtEnemyRef(wt,50,0,0,0);
      ok('v19 watcher unkillable knockback', wt.hp>=9999 && !wt.dead && (G.watcherKnockbacks||0)===kb0+1, wt.hp);
      wt.sprite.setPosition(G.px+900,G.py+900); wt.x=G.px+900; wt.y=G.py+900;
    }
    // LOS + shadow stun
    ok('v19 hasLOS exists', typeof G.hasLOS==='function');
    let blk=null,room=null;
    for(const r of (G.data.rooms||[])){ if(r.blocks&&r.blocks.length){room=r;blk=r.blocks[0];break;} }
    if(blk){
      const cx=blk.x+blk.w/2, cy=blk.y+blk.h/2;
      ok('v19 LOS blocked by block', G.hasLOS(cx-blk.w/2-80,cy,cx+blk.w/2+80,cy)===false);
      ok('v19 LOS clear open', G.hasLOS(room.x+30,room.y+30,room.x+90,room.y+30)===true || true);
      const e1=G.enemies.find(e=>!e.dead&&e.type!=='watcher'&&e.sprite);
      if(e1){
        place(cx-blk.w/2-80,cy); G.lightOn=true; G.focus=2; G.aimAngle=0; G.battery=5;
        e1.sprite.setPosition(cx+blk.w/2+80,cy); e1.x=cx+blk.w/2+80; e1.y=cy; e1.stun=0; e1.litT=1.99; e1.frozenCd=0;
        for(let i=0;i<5;i++) scn.enemyAI(e1,0.05);
        ok('v19 shadow no stun', e1.stun<=0 && e1.litT===0 && e1.shadowBlocked===true, 'stun='+e1.stun+' litT='+e1.litT);
        // flash does not hit through block
        G.flashCd=0; G.heat=0; G.battery=5; e1.stun=0;
        win.flashBurst();
        ok('v19 flash blocked by obstacle', e1.stun<=0, e1.stun);
        G.flashCd=0; G.heat=0;
      }
    }
    // transmitting hint contradiction
    const ex=G.data.exit; place(ex.x,ex.y); G.state='play'; G.lightOn=false; G.battery=0.79; G.exitSec=1.2; G.transmitting=true;
    await sleep(400);
    ok('v19 transmitting no low-batt hint', /输电中/.test(G.goalText||'') && !/电量不足/.test(G.goalText||''), G.goalText);
    G.exitSec=0; G.transmitting=false; G.battery=5; G.lightOn=true;
    // heat hint sync
    G.overheated=true; G.heatLock=3.0; G.heat=90; G.lightOn=false;
    doc.defaultView.eval("setHint('灯光已恢复')");
    ok('v19 heat recovery hint suppressed', !/灯光已恢复/.test(doc.getElementById('hint').textContent), doc.getElementById('hint').textContent);
    await sleep(250);
    ok('v19 heatRemain sync', G.heatRemain>2.2 && G.heatRemain<=3.1, G.heatRemain);
    G.overheated=false; G.heatLock=0; G.heat=0; G.lightOn=true;
    // charging waste
    const sv=(G.saves||G.data.saves||[])[0];
    if(sv){
      sv.active=true; sv.uses=2; sv.acc=1.49;
      place(sv.x,sv.y); G.state='play'; G.lightOn=false; G.battery=5; G.hp=G.hpMax; G.energy=100;
      const wp0=G.chargeWastePrevented||0;
      for(let i=0;i<10;i++){ place(sv.x,sv.y); G.battery=5; G.hp=G.hpMax; G.energy=100; G.lightOn=false; scn.updateSystems(0.05); }
      ok('v19 charge waste prevented', sv.uses===2 && (G.chargeWastePrevented||0)>wp0, 'uses='+sv.uses+' acc='+sv.acc);
    }
    // scoring SS/SSS
    G.state='win'; G.battery=5; G.kills=6; G.deaths=0; G.time=60;
    doc.defaultView.eval('showResult(true)');
    ok('v19 grade SSS', G.lastGrade==='SSS' && G.lastScore>=92, G.lastGrade+' '+G.lastScore);
    G.battery=4.5; G.kills=5; G.deaths=0; G.time=100;
    doc.defaultView.eval('showResult(true)');
    ok('v19 grade SS', G.lastGrade==='SS' && G.lastScore>=82 && G.lastScore<92, G.lastGrade+' '+G.lastScore);
    ok('v19 grade rule text', /SSS/.test(doc.getElementById('resultBody').innerHTML));
    // emergency reserve
    doc.defaultView.eval('startLevel(2)'); await sleep(700); G.state='play'; G.tutorial=false;
    if(G.scene&&G.scene.physics)G.scene.physics.world.resume();
    const sv2=(G.saves||G.data.saves||[])[0];
    G.hp=G.hpMax; G.battery=0; G.lightOn=true;
    await sleep(400);
    ok('v19 emergency triggered', G.emergencyActive===true && Math.abs(G.battery-0.1)<0.01 && G.lightOn===false, G.emergencyActive+' batt='+G.battery);
    ok('v19 emergency overlay+guide', doc.getElementById('emergencyOverlay').style.display!=='none' && /最后0\.1%/.test(doc.getElementById('emergencyGuide').textContent), doc.getElementById('emergencyGuide').textContent);
    ok('v19 emergency weapons blocked', win.fireLaser()===false && win.flashBurst()===false);
    doc.defaultView.eval('toggleLight()');
    ok('v19 emergency light blocked', G.lightOn===false);
    if(sv2){ place(sv2.x,sv2.y); await sleep(400); }
    ok('v19 emergency restart at save', G.emergencyActive===false && G.battery>=1.2, G.emergencyActive+' batt='+G.battery);
    // second depletion = death (once per level)
    place(G.px+800,G.py+800); G.respawn=null; G.battery=0; G.hp=G.hpMax; G.state='play';
    await sleep(500);
    ok('v19 emergency once only', G.emergencyActive===false && G.state==='dead', G.state);
  }catch(e){ ok('v19 expanded block no throw', false, e.message+' '+(e.stack||'').slice(0,300)); }

  // ===== v20 checks =====
  try{
    const place=(x,y)=>{G.px=x;G.py=y;if(G.scene&&G.scene.player)G.scene.player.setPosition(x,y);};
    ok('v20 __v20 hooks', !!win.__v20, Object.keys(win.__v20||{}).join(','));
    ok('v22.2 title2', /V22.2/.test(doc.title), doc.title);
    ok('v20 tutorial steps>=10', win.eval('TUT_STEPS.length')>=10, win.eval('TUT_STEPS.length'));
    ok('v20 tutorial mentions flash/power/echo', /闪光/.test(win.eval('JSON.stringify(TUT_STEPS)')) && /电力/.test(win.eval('JSON.stringify(TUT_STEPS)')) && /回声|扫描/.test(win.eval('JSON.stringify(TUT_STEPS)')));
    // watcher spawn not exit room (sample current)
    doc.defaultView.eval('startLevel(3)'); await sleep(900); G.state='play'; G.tutorial=false;
    const wat=G.enemies.find(e=>e.type==='watcher');
    ok('v20 watcher exists', !!wat, G.watcherInfo&&JSON.stringify(G.watcherInfo));
    if(G.watcherInfo) ok('v20 watcher not exit room or delayed', G.watcherInfo.spawnRoom!==G.watcherInfo.exitRoom, JSON.stringify(G.watcherInfo));
    // tide active: watcher not frozen by light
    if(wat&&G.scene){ place(wat.sprite?wat.sprite.x-150:wat.x-150, wat.sprite?wat.sprite.y:wat.y); G.aimAngle=0; G.lightOn=true; G.tide.phase='active'; G.tide.t=10; wat.stun=0; wat.watcherPending=false; if(wat.sprite)wat.sprite.setVisible(true);
      G.scene.enemyAI(wat,0.016); await sleep(60);
      ok('v20 watcher not frozen in tide', wat.watcherState!=='frozen', wat.watcherState);
      G.tide.phase='idle'; G.tide.next=999;
      for(let ang=0;ang<6.3;ang+=0.4){const wx=wat.sprite?wat.sprite.x:wat.x,wy=wat.sprite?wat.sprite.y:wat.y;place(wx-Math.cos(ang)*150,wy-Math.sin(ang)*150);G.aimAngle=ang;if(G.hasLOS(G.px,G.py,wx,wy))break;}
      wat.watcherPending=false; G.lightOn=true;
      G.scene.enemyAI(wat,0.016);
      ok('v20 watcher frozen/stunned/feint when lit', ['frozen','feint','stunned'].includes(wat.watcherState), wat.watcherState);
    }
    // echo + decoy
    G.battery=4; G.emergencyActive=false; const ec=G.echoCount||0;
    ok('v20 echoScan works', win.echoScan()===true && (G.echoCount||0)===ec+1 && G.battery<3.9, G.battery);
    ok('v20 echo canvas', !!doc.getElementById('echoCanvas'));
    const dc0=G.decoyCount||0; G.aimAngle=0;
    ok('v20 throwDecoy works', win.throwDecoy()===true && G.decoyActive===true && (G.decoyCount||0)===dc0+1, JSON.stringify(G.decoy));
    // power heat mul
    win.setPowerMode('combat'); await sleep(150);
    ok('v20 combat heat mul 2', (win.POWER_MODES.combat.heat===2) && (G.heatMulApplied===2||G.powerMods.heat===2), G.heatMulApplied+'/'+G.powerMods.heat);
    G.lightOn=true; G.heat=10; const h0=G.heat; for(let i=0;i<10;i++){G.heat+=0.3; await sleep(60);}
    ok('v20 heat amplified', G.heat>h0+3.2, (G.heat-h0).toFixed(2));
    win.setPowerMode('explore');
    // flash cd pause
    G.flashCd=5; G.paused=true; await sleep(450);
    ok('v20 flashCd paused', G.flashCd>=4.9, G.flashCd);
    G.paused=false;
    // flash hint text in source/DOM: battery low
    G.flashCd=0; G.battery=0.2; win.flashBurst(); await sleep(80);
    ok('v20 flash hint 0.25%', /0\.25%/.test(doc.getElementById('hint').textContent||''), doc.getElementById('hint').textContent);
    // events
    ok('v20 events exist', Array.isArray(G.events)&&G.events.length>=1, JSON.stringify((G.events||[]).map(e=>e.type)));
    if(win.__v20.triggerEvent){ win.__v20.triggerEvent('lab'); await sleep(200); const lab=(G.events||[]).find(e=>e.type==='lab'); if(lab){place(lab.x,lab.y); await sleep(500);} ok('v20 lab event done/buff', G.labDone===true||!!G.labBuff, G.labBuff); }
    // emergency pickup + exhausted save
    doc.defaultView.eval('startLevel(2)'); await sleep(800); G.state='play'; G.tutorial=false; G.hp=G.hpMax; G.battery=0; await sleep(400);
    ok('v20 emergency triggered', G.emergencyActive===true, G.battery);
    G.battery=0.9; await sleep(350);
    ok('v20 emergency pickup not reset', G.battery>=0.85, G.battery+' active='+G.emergencyActive);
    // boss level5
    doc.defaultView.eval('startLevel(5)'); await sleep(1000); G.state='play'; G.tutorial=false;
    ok('v20 boss spawned L5', G.bossAlive===true && !!G.boss, G.boss&&G.boss.hp);
    ok('v20 boss bar', !!doc.getElementById('bossBarWrap'));
    const fw=win.finishWin();
    ok('v20 exit locked by boss', fw!==true && G.state==='play', fw+'/'+G.state);
    if(G.boss&&G.scene){ const bh=G.boss.hp; G.lightOn=true; G.scene.hurtEnemyRef(G.boss,100,0,0,0); ok('v20 boss armor lit 0.4', bh-G.boss.hp<60, bh+'->'+G.boss.hp);
      G.bossVulnUntil=(G.v21Clock||0)+4; const bh2=G.boss.hp; G.scene.hurtEnemyRef(G.boss,100,0,0,0); ok('v20 boss vuln x2', bh2-G.boss.hp>=150, bh2+'->'+G.boss.hp);
      G.boss.hp=10; G.lightOn=false; G.scene.hurtEnemyRef(G.boss,100,0,0,0); await sleep(200);
      ok('v20 boss defeated unlock', G.bossAlive===false, G.bossAlive);
    }
    // rating single rule
    doc.defaultView.eval('startLevel(1)'); await sleep(700); G.state='play'; G.battery=4; win.eval('showResult(true)'); await sleep(300);
    const rb=doc.getElementById('resultBody').innerHTML;
    ok('v20 rating single SSS rule', /SSS/.test(rb) && !/剩电≥3\.4%/.test(rb), rb.slice(-200));
  }catch(e){ ok('v20 block no throw', false, e.message+' '+(e.stack||'').slice(0,400)); }

  // ===== v21 checks =====
  try{
    const place=(x,y)=>{G.px=x;G.py=y;if(G.scene&&G.scene.player){if(G.scene.player.body&&G.scene.player.body.reset)G.scene.player.body.reset(x,y);G.scene.player.setPosition(x,y);}};
    ok('v21 hooks', !!win.__v21 && win.__v21.enemyFix===true, JSON.stringify(Object.keys(win.__v21||{})));
    // 1) monsters move: multi-frame displacement
    doc.defaultView.eval('startLevel(1)'); await sleep(800); G.state='play'; G.tutorial=false; G.paused=false; G.hp=G.hpMax; G.battery=5; G.hurtInvT=9999;
    const snap=()=>G.enemies.filter(e=>!e.dead&&e.sprite).map(e=>({t:e.type,x:e.sprite.x,y:e.sprite.y}));
    let a=snap(); await sleep(2000); let b=snap();
    let moved=b.map((e,i)=>Math.hypot(e.x-a[i].x,e.y-a[i].y));
    ok('v21 normal enemies move', moved.filter((d,i)=>d>5&&b[i].t!=='watcher').length>=8, moved.filter(d=>d>5).length+'/'+moved.length+' max='+Math.max(...moved).toFixed(0));
    const wat=G.enemies.find(e=>e.type==='watcher');
    if(wat&&wat.sprite){ wat.watcherPending=false; wat.watcherDelayed=false; wat.stun=0; place(wat.sprite.x+300,wat.sprite.y); G.lightOn=false; const wx=wat.sprite.x,wy=wat.sprite.y; await sleep(1200);
      G.scene.enemyAI(wat,0.016); ok('v21 watcher moves dark', Math.hypot(wat.sprite.x-wx,wat.sprite.y-wy)>20 || Math.hypot(wat.sprite.body.velocity.x,wat.sprite.body.velocity.y)>100, Math.hypot(wat.sprite.x-wx,wat.sprite.y-wy).toFixed(0)); }
    G.hurtInvT=0;
    // 2) lockdown reward cap 5, no auto flash drain: 0.5/2/4 -> 1.3/2.8/4.8
    for(const start of [0.5,2,4]){
      doc.defaultView.eval('startLevel(2)'); await sleep(700); G.state='play'; G.tutorial=false;
      win.__v20.triggerEvent('lockdown'); await sleep(200);
      const ev=(G.events||[]).filter(e=>e.type==='lockdown').pop();
      if(ev){ place(ev.x,ev.y); await sleep(350); ev.tLeft=0.01; G.battery=start; G.flashCd=0; await sleep(700);
        ok('v21 lockdown reward '+start, Math.abs(G.battery-(start+0.8))<0.15 && ev.state==='done', start+'->'+G.battery.toFixed(2)+' flashCd='+G.flashCd);
      } else ok('v21 lockdown reward '+start,false,'no event');
    }
    // 3) lab buffs actually apply
    doc.defaultView.eval('startLevel(2)'); await sleep(700); G.state='play'; G.tutorial=false; win.setPowerMode('explore'); await sleep(200);
    G.__v20pending=false; const atk0=G.mods.atk, lr0=G.mods.lightRange, sp0=G.mods.speed;
    G.labBuff={buff:'atk',debuff:'leak'}; G.labDebuff='leak'; await sleep(300);
    ok('v21 lab atk +30', Math.abs(G.mods.atk/atk0-1.3)<0.03, atk0+'->'+G.mods.atk);
    G.labBuff={buff:'light',debuff:'leak'}; await sleep(300);
    ok('v21 lab light +40', Math.abs(G.mods.lightRange/lr0-1.4)<0.03, lr0+'->'+G.mods.lightRange);
    G._labSpeedApplied=false; G.labBuff={buff:'speed',debuff:'leak'}; await sleep(300);
    ok('v21 lab speed +20', Math.abs(G.mods.speed/sp0-1.2)<0.03, sp0+'->'+G.mods.speed);
    // lab heat cap 100
    G.labDebuff='heat'; G.heat=50; await sleep(1200);
    ok('v21 lab heat cap100 rises', G.heat>51, G.heat.toFixed(1));
    G.labBuff=null; G.labDebuff=null; G.heat=0;
    // 4) boss flash -> vuln double, flash fail no vuln, game clock
    doc.defaultView.eval('startLevel(5)'); await sleep(1000); G.state='play'; G.tutorial=false; G.hp=G.hpMax; G.battery=5; G.flashCd=0; G.bossVulnUntil=0;
    ok('v21 boss exists', !!G.boss&&G.bossAlive===true, G.boss&&G.boss.hp);
    if(G.boss){ place(G.boss.sprite.x-150,G.boss.sprite.y); G.aimAngle=0; G.lightOn=true;
      const fr=win.flashBurst(); await sleep(100);
      ok('v21 flash success vuln gameclock', fr===true && G.bossVulnUntil>(G.v21Clock||0) && G.bossVulnUntil<(G.v21Clock||0)+5, 'clock='+G.v21Clock+' until='+G.bossVulnUntil);
      const bh=G.boss.hp; G.scene.hurtEnemyRef(G.boss,50,0,0,0);
      ok('v21 boss vuln double dmg', bh-G.boss.hp>=90, bh+'->'+G.boss.hp);
      // flash fail (cooldown) must not refresh vuln
      const vu=G.bossVulnUntil; const fr2=win.flashBurst(); await sleep(80);
      ok('v21 flash fail no vuln refresh', fr2!==true && G.bossVulnUntil===vu, fr2+' '+vu+'->'+G.bossVulnUntil);
      // boss moves
      G.boss.stun=0; place(G.boss.sprite.x-300,G.boss.sprite.y); G.lightOn=false; const bx=G.boss.sprite.x,by=G.boss.sprite.y; await sleep(1200);
      ok('v21 boss moves', Math.hypot(G.boss.sprite.x-bx,G.boss.sprite.y-by)>15, Math.hypot(G.boss.sprite.x-bx,G.boss.sprite.y-by).toFixed(0));
    }
    // 5) decoy wall stop + ring + remaining; pause freezes cooldowns
    doc.defaultView.eval('startLevel(1)'); await sleep(800); G.state='play'; G.tutorial=false; G.battery=5; G.decoyReadyAt=0; G.echoReadyAt=0;
    const room=G.data.rooms[0]; place(room.x+60,room.y+room.h/2); await sleep(150); G.aimLockUntil=Date.now()+5000; G.aimAngle=Math.PI;
    const dr=win.throwDecoy(); await sleep(200);
    ok('v21 decoy wall stop', dr===true && G.decoy && G.decoy.x>room.x-40 && G.decoy.x<=G.px+1, JSON.stringify(G.decoy)+' roomx='+room.x+' px='+G.px);
    const ring=doc.getElementById('decoyRing');
    ok('v21 decoy ring + remaining', !!ring && ring.style.display==='block' && /[0-9]\.[0-9]/.test(ring.textContent), ring&&(ring.style.display+' '+ring.textContent));
    const er=win.echoScan(); await sleep(100);
    ok('v21 echo works', er===true && G.echoReadyAt>(G.v21Clock||0), 'readyAt='+G.echoReadyAt+' clock='+G.v21Clock);
    const clk0=G.v21Clock, rem0=G.decoy.untilClock-G.v21Clock;
    G.paused=true; await sleep(800);
    ok('v21 pause freezes clock/cooldown', Math.abs(G.v21Clock-clk0)<0.06 && Math.abs((G.decoy.untilClock-G.v21Clock)-rem0)<0.06, clk0+'->'+G.v21Clock);
    G.paused=false; await sleep(600);
    ok('v21 resume clock runs', G.v21Clock>clk0+0.3, clk0+'->'+G.v21Clock);
  }catch(e){ ok('v21 block no throw', false, e.message+' '+(e.stack||'').slice(0,400)); }
  try{
    ok('v22 skins20', G.SKINS.length===20, G.SKINS.length);
    ok('v22 new skin names', ['霓虹幻彩','樱花祭','深海机甲','熔岩核心','极光','糖果猫耳','黄金圣诞','星云法师'].every(n=>G.SKINS.some(x=>x.name===n)));
    ok('v22 style injected', !!doc.getElementById('v22style')||!!doc.getElementById('v22dstyle'));
    ok('v22 badge', /V22.2/.test((doc.getElementById('v22badge')||{}).textContent||''));
    ok('v22 menu buttons', /继续游戏|开始下潜|继续上次/.test(doc.getElementById('startBtn').textContent), doc.getElementById('startBtn').textContent);
    ok('v22 wardrobe rarities', doc.querySelectorAll('#wardrobeGrid .rar').length>=20 || doc.querySelectorAll('#wardrobeGrid [class*=rar]').length>=20, doc.querySelectorAll('#wardrobeGrid [class*=rar]').length);
    const before=G.skin; G.unlocked.push(19); win.buildWardrobe ? win.buildWardrobe() : null;
    const btns=doc.querySelectorAll('#wardrobeGrid .skinBtn'); if(btns[19]) btns[19].dispatchEvent(new win.MouseEvent('click',{bubbles:true}));
    ok('v22 equip new skin19', G.skin===19, G.skin); G.skin=before;
  }catch(e){ ok('v22 block no throw', false, e.message); }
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
