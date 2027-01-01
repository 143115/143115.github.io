'use strict';

// Isolated browser profile. No existing browser sessions or player saves are read.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const url = process.argv[2] || pathToFileURL(path.join(__dirname,'../versions/yu-dian-v22.1.html')).href;

async function test(browser) {
  const ctx = await browser.newContext({viewport:{width:1152,height:720}});
  const errors = [];
  let p;

  // Simulate termination with NO chance to write a final snapshot. Only the
  // abrupt-close case sets this flag. Other runs use the actual page handlers.
  await ctx.addInitScript(() => {
    for (const name of ['beforeunload','pagehide','visibilitychange','freeze','blur','unload']) {
      window.addEventListener(name, event => {
        if (window.testAbruptClose) event.stopImmediatePropagation();
      }, {capture:true});
    }
  });
  const until = fn => p.waitForFunction(fn, null, {timeout:12000});
  const click = selector => p.locator(selector).first().click({timeout:6000});
  const inPlay = () => until(() => G.state==='play' && !G.tutorial && !G.paused &&
    G.scene?.player?.body?.enable && G.time > .1);
  const loaded = () => until(() => window.G?.state==='menu' && G.phaserOk &&
    document.querySelector('#menu')?.offsetWidth);
  async function open() {
    p = await ctx.newPage();
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url, {timeout:30000});
    await loaded();
  }
  async function resume() {
    await click('#resumeRun');
    await inPlay();
    await p.waitForTimeout(350);  // Allow delayed spawn and mode updates to run.
  }
  async function snapshot() {
    return p.evaluate(() => {
      const at = obj => [Math.round(obj.x),Math.round(obj.y)];
      return {
        level:G.level, hp:G.hp, battery:G.battery, time:G.time, pos:at(G.scene.player),
        talents:G.talents, lamp:G.inv.lamp, focus:G.focus, light:G.lightOn, mode:G.powerMode,
        exit:at(G.data.exit), spawn:at(G.data.spawn),
        map:G.data.rooms.map(r=>r.blocks.map(b=>[...at(b),Math.round(b.w),Math.round(b.h)])),
        pickups:G.items.map(i=>[i.type,...at(i)]).sort(),
        chests:G.chests.map(c=>[...at(c),c.opened]).sort(),
        stations:G.saves.map(s=>[...at(s),s.uses]).sort(),
        kills:G.kills, living:G.enemies.filter(e=>!e.dead).map(e=>e.type).sort()
      };
    });
  }
  async function verify(expected, label, lag=1) {
    const actual = await snapshot();
    for (const key of Object.keys(expected)) {
      if (key==='time') {
        assert(actual.time>=expected.time-lag && actual.time<expected.time+4, label+' elapsed time');
      } else if (key==='battery') {
        assert(Math.abs(actual.battery-expected.battery)<.12, label+' battery');
      } else if (key==='pos') {
        assert(Math.hypot(actual.pos[0]-expected.pos[0],actual.pos[1]-expected.pos[1])<4,label+' position');
      } else {
        assert.deepEqual(actual[key],expected[key],label+' '+key);
      }
    }
    console.log('PASS',label,{hp:actual.hp,position:actual.pos,level:actual.level,kills:actual.kills});
  }
  async function protectedReload(accept) {
    // Start a real reload after a trusted user gesture. Playwright's default
    // automatic dismissal is disabled by registering the dialog waiter first.
    const dialog = p.waitForEvent('dialog',{timeout:7000});
    await p.evaluate(()=>{setTimeout(()=>location.reload(),10)});
    const d = await dialog;
    assert.equal(d.type(),'beforeunload');
    if (accept) {
      await Promise.all([p.waitForEvent('load',{timeout:18000}),d.accept()]);
      await loaded();
    } else {
      await d.dismiss();
      await p.waitForTimeout(300);
      if (await p.isVisible('#pauseResumeBtn')) await click('#pauseResumeBtn');
      await inPlay();
    }
  }
  async function cleared(label) {
    // A result screen must not keep an active game or prompt on reload.
    const prompts=[];
    const dismiss = async dialog=>{prompts.push(dialog.type());await dialog.accept()};
    p.on('dialog',dismiss);
    try {await p.reload({timeout:18000});await loaded()}
    finally {p.off('dialog',dismiss)}
    await p.waitForTimeout(300);
    assert.deepEqual(prompts,[],label+' stale exit listener');
    assert(!await p.isVisible('#resumeRun'),label+' stale save');
    assert(await p.evaluate(()=>G.tutDone),label+' erased tutorial progress');
    console.log('PASS',label+' clears the run and retains progress');
  }

  try {
    await open();
    assert(!await p.isVisible('#resumeRun'),'fresh profile should not have a save');
    await click('#startBtn');
    await click('#tutSkip');
    await click('.talentCard');
    await inPlay();
    const x0=await p.evaluate(()=>G.px);
    await p.keyboard.down('d');
    await p.waitForFunction(x=>G.px>x+28,x0,{timeout:4000});
    await p.keyboard.up('d');
    await p.keyboard.press('c');
    await p.keyboard.press('1');
    await p.waitForTimeout(300);
    await p.evaluate(()=>{
      G.hurtInvT=100;
      for(const e of G.enemies)e.stun=120;
      G.scene.hurtEnemyRef(G.enemies.find(e=>!e.dead&&e.type==='patrol') ||
        G.enemies.find(e=>e.type==='chaser'),10000,0,0,0);
      G.scene.openChest(G.chests[0]);
      G.saves[0].uses=1;
      G.hp=63; G.battery=3.42; G.inv.lamp=2;
    });
    const before=await snapshot();
    assert(before.pos[0]>x0+20 && before.kills>=1 && before.chests.some(c=>c[2]));
    await protectedReload(false);
    await verify(before,'cancel browser exit');
    const preReload=await snapshot();
    await protectedReload(true);
    await resume();
    await verify(preReload,'accept browser exit and restore');
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
    await until(()=>G.paused);
    const pauseTime=await p.evaluate(()=>G.time);
    await p.waitForTimeout(300);
    assert.equal(await p.evaluate(()=>G.time),pauseTime,'window lost focus but game still running');
    const paused=await snapshot();
    await click('#pauseMenuBtn');
    await loaded();
    await resume();
    await verify(paused,'pause to menu and restore');

    // Distinct values force this test to verify the periodic save rather than
    // a snapshot retained from the previous manual menu exit.
    await p.keyboard.press('2');
    await p.evaluate(()=>{G.heat=99.99;G.overheated=false;G.lightOn=true;G.hurtInvT=120});
    await until(()=>G.overheated&&!G.lightOn&&JSON.parse(localStorage.yudian_run_1).stats.overheated);
    await p.evaluate(()=>{G.heat=0;G.heatLock=0;G.overheated=false;G.lightOn=false});
    await p.waitForTimeout(350);
    await p.evaluate(()=>{G.hp=47;G.battery=2.73;G.inv.lamp=1});
    await p.waitForTimeout(4600);
    const periodic=await snapshot();
    assert.equal(periodic.hp,47);
    await p.evaluate(()=>{window.testAbruptClose=true});
    await p.close({runBeforeUnload:false});
    await open();
    await resume();
    await verify(periodic,'periodic save after abrupt tab loss',3.5);

    // Force deterministic terminal states without depending on the random map.
    await p.evaluate(()=>{G.respawn=null;G.hp=0});
    await until(()=>G.state==='dead');
    await cleared('death');
    await click('#startBtn');
    await click('.talentCard');
    await inPlay();
    await p.evaluate(()=>{
      G.events=[];G.hurtInvT=120;G.lightOn=false;G.battery=4;
      for (const e of G.enemies)e.stun=120;
      const {x,y}=G.data.exit;
      G.scene.player.body.reset(x,y);G.px=x;G.py=y;
    });
    await until(()=>G.state==='win');
    await cleared('win');
    assert(await p.evaluate(()=>G.bestLevel>=2),'lost highest level after victory');
    assert.deepEqual(errors,[]);
  } catch(err) {
    console.error(await p?.evaluate(()=>({state:G.state,level:G.level,paused:G.paused,version:G.version})).catch(()=>null),errors);
    throw err;
  } finally { await ctx.close() }
}

(async()=>{
  const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'msedge'});
  try {await test(browser)} finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
