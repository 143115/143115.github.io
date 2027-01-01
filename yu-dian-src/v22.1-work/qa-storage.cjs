'use strict';
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {join}=require('node:path');
const {chromium}=require('playwright');
const url=process.argv[2]||pathToFileURL(join(__dirname,'../versions/yu-dian-v22.1.html')).href;

(async()=>{
  const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'msedge'});
  try{
    const ctx=await browser.newContext(),errors=[];
    ctx.setDefaultTimeout(12000);
    const open=async()=>{
      const page=await ctx.newPage();
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(url,{timeout:30000});
      await page.waitForFunction(()=>window.G?.phaserOk&&G.state==='menu');
      return page;
    };
    const a=await open();
    const save=()=>a.evaluate(()=>localStorage.yudian_run_1);
    await a.evaluate(()=>{G.tutDone=true;startLevel(3)});
    await a.waitForFunction(()=>G.time>.2&&localStorage.yudian_run_1);
    await a.keyboard.press('p');
    await a.click('#pauseMenuBtn');
    const original=await save();
    await a.click('#menuTutBtn');
    await a.waitForFunction(()=>G.tutorial&&G.state==='play');
    await a.click('#tutSkip');
    await a.waitForFunction(()=>G.state==='menu');
    assert.equal(await save(),original);
    console.log('PASS tutorial leaves the active run intact');

    await a.click('#resumeRun');
    await a.waitForFunction(()=>G.state==='play'&&G.time>.3);
    await a.keyboard.press('p');
    const b=await open();
    await b.click('#resumeRun');
    await b.waitForFunction(()=>G.state==='play'&&G.time>.4);
    await b.evaluate(()=>{G.hp=56;openWardrobe()});
    const later=await save();
    assert.equal(JSON.parse(later).stats.hp,56);
    await a.waitForFunction(()=>document.querySelector('#saveStatus').textContent.includes('其他标签页'));
    await a.click('#pauseResumeBtn');
    await a.evaluate(()=>{G.respawn=null;G.hp=0});
    await a.waitForFunction(()=>G.state==='dead');
    let confirmation='';
    a.once('dialog',async d=>{confirmation=d.type();await d.dismiss()});
    await a.click('#retryBtn');
    assert.equal(confirmation,'confirm');
    assert.equal(await save(),later);
    assert.equal(await a.evaluate(()=>G.state),'dead');
    await b.close();
    console.log('PASS stale tab cannot silently overwrite a newer game');

    await a.evaluate(()=>{localStorage.yudian_run_1='{broken'});
    await a.reload();
    await a.waitForSelector('#runNotice');
    assert(!await a.isVisible('#resumeRun'));
    a.once('dialog',d=>d.accept());
    await a.click('#newBtn');
    await a.locator('.talentCard').first().click();
    await a.waitForFunction(()=>G.state==='play'&&G.time>.2);
    await a.keyboard.press('p');
    assert.equal(JSON.parse(await save()).level,1);
    console.log('PASS damaged save can be replaced after confirmation');

    await a.evaluate(()=>{
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k==='yudian_run_1')throw new DOMException('Full','QuotaExceededError');
        return set.call(this,k,v);
      };
    });
    const previous=await save();
    let failurePrompt=false;
    a.once('dialog',async d=>{failurePrompt=d.type()==='confirm';await d.dismiss()});
    await a.click('#pauseMenuBtn');
    assert(failurePrompt);
    assert(await a.isVisible('#saveStatus.warning'));
    assert.equal(await save(),previous);
    assert.deepEqual(errors,[]);
    console.log('PASS failed write warns and preserves the last good save');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
