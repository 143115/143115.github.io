var __wpnHue=function(q){try{if(typeof QHUE==='function'){var v=QHUE(q);if(v!=null)return v;}if(QHUE&&QHUE[q]!=null)return QHUE[q];}catch(e){}var d=[200,170,285,45];return d[q]!=null?d[q]:200;};
var __wpnCol=function(q){try{if(QCOL&&QCOL[q]!=null)return QCOL[q];}catch(e){}var d=['#9FB4C0','#62F5D2','#B07CFF','#FFC24A'];return d[q]!=null?d[q]:'#9FB4C0';};
var __wpnQName=function(q){try{if(QNAME&&QNAME[q]!=null)return QNAME[q];}catch(e){}var d=['普通','稀有','史诗','传说'];return d[q]!=null?d[q]:'';};
var __wpnEsc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return c==='&'?'&amp;':c==='<'?'&lt;':c==='>'?'&gt;':'&quot;';});};
var __wpnPow=function(b){b=Number(b)||0;if(b<=0.006)return '极低耗电';if(b<=0.02)return '中等耗电';return '高耗电';};
var __wpnHueOf=function(w){try{if(w&&w.particle&&w.particle.hue!=null)return w.particle.hue;}catch(e){}return __wpnHue(w&&w.quality!=null?w.quality:0);};
var __wpnLv=function(id){try{return lv(id);}catch(e){return 0;}};
var __wpnPrevState=null,__wpnCodexPaused=false,__wpnMenuTries=0;
var __wpnRollQ=function(){var r=Math.random()*100;if(r<50)return 0;if(r<80)return 1;if(r<95)return 2;return 3;};
var rollChoices=function(){
  var out=[],used={},i,k,q,pool,cand,pick;
  for(i=0;i<3;i++){
    q=__wpnRollQ();
    try{ if(i===0&&pity>=5){ q=(Math.random()<0.72?2:3); } }catch(e){}
    pool=[];
    for(k=0;k<WEAPONS.length;k++){ if(WEAPONS[k].quality===q&&__wpnLv(WEAPONS[k].id)<5) pool.push(WEAPONS[k]); }
    if(!pool.length){ for(k=0;k<WEAPONS.length;k++){ if(__wpnLv(WEAPONS[k].id)<5) pool.push(WEAPONS[k]); } }
    if(!pool.length){ pool=WEAPONS.slice(); }
    cand=[];
    for(k=0;k<pool.length;k++){ if(!used[pool[k].id]) cand.push(pool[k]); }
    if(!cand.length) cand=pool.slice();
    pick=cand[Math.floor(Math.random()*cand.length)];
    if(!pick) continue;
    used[pick.id]=1;
    out.push(pick);
  }
  try{
    var has=false;
    for(i=0;i<out.length;i++){ if(out[i]&&out[i].quality>=2) has=true; }
    pity=has?0:(pity+1);
    if(pity<0) pity=0;
  }catch(e){}
  try{ chestsOpened++; }catch(e){}
  try{ save(); }catch(e){}
  return out;
};
var __wpnStyle=function(){
  try{
    if(document.getElementById('wpnStyle2')) return;
    var s=document.createElement('style');
    s.id='wpnStyle2';
    s.textContent='#wpnChest,#wpnCodex{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9600;display:none;align-items:center;justify-content:center;background:rgba(3,7,12,.82);color:#E8F4F8;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);}'
      +'.wpnBox{background:rgba(5,11,18,.88);border:1px solid rgba(98,245,210,.45);box-shadow:0 0 42px rgba(98,245,210,.22),inset 0 0 30px rgba(0,0,0,.5);border-radius:14px;padding:18px 16px;max-width:min(94vw,900px);max-height:90vh;overflow:auto;text-align:center;}'
      +'.wpnTitle{font-size:20px;letter-spacing:3px;color:#62F5D2;text-shadow:0 0 14px rgba(98,245,210,.6);margin-bottom:4px;}'
      +'.wpnSub{font-size:12px;opacity:.7;margin-bottom:14px;letter-spacing:2px;}'
      +'.wpnCards{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:stretch;}'
      +'.wpnCard{flex:1 1 200px;min-width:172px;max-width:262px;background:#0C1B27;border:1px solid #2A4256;border-radius:12px;padding:12px 10px 10px;opacity:0;transform:translateY(20px) scale(.94);transition:opacity .42s ease,transform .42s cubic-bezier(.2,.9,.3,1.25),box-shadow .25s ease;cursor:pointer;display:flex;flex-direction:column;gap:6px;}'
      +'.wpnCard.on{opacity:1;transform:none;}'
      +'.wpnCard:hover{box-shadow:0 0 22px rgba(98,245,210,.25);}'
      +'.wpnCardIcon{font-size:34px;line-height:1.1;}'
      +'.wpnCardName{font-size:15px;letter-spacing:2px;}'
      +'.wpnCardQ{font-size:11px;letter-spacing:2px;}'
      +'.wpnCardStats{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;font-size:11px;opacity:.85;}'
      +'.wpnCardStats b{color:#62F5D2;font-weight:600;}'
      +'.wpnCardDesc{font-size:11px;line-height:1.5;opacity:.72;min-height:32px;}'
      +'.wpnCardLv{font-size:11px;color:#62F5D2;letter-spacing:1px;}'
      +'.wpnCardBtn,#wpnDismantle,.wpnClose{margin-top:4px;background:linear-gradient(180deg,rgba(98,245,210,.18),rgba(98,245,210,.05));color:#E8F4F8;border:1px solid rgba(98,245,210,.55);border-radius:8px;padding:8px 10px;font-size:12px;letter-spacing:2px;cursor:pointer;font-family:inherit;}'
      +'.wpnCardBtn:hover,#wpnDismantle:hover,.wpnClose:hover{background:rgba(98,245,210,.28);}'
      +'.wpnFoot{margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;}'
      +'#wpnDismantle{border-color:rgba(255,194,74,.55);background:linear-gradient(180deg,rgba(255,194,74,.14),rgba(255,194,74,.03));}'
      +'.wpnCodexGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:10px;margin-top:8px;}'
      +'.wpnCodexItem{background:#0C1B27;border:1px solid #2A4256;border-radius:10px;padding:10px 8px;font-size:11px;text-align:left;}'
      +'.wpnCodexItem.lock{opacity:.5;filter:grayscale(1);}'
      +'.wpnCodexIcon{font-size:24px;}'
      +'.wpnCodexName{font-size:13px;letter-spacing:1px;margin-top:2px;}'
      +'.wpnCodexQ{font-size:10px;letter-spacing:2px;margin-bottom:4px;}'
      +'.wpnCodexDesc{opacity:.7;line-height:1.45;min-height:30px;}'
      +'@media(max-width:520px){.wpnCard{flex:1 1 100%;max-width:100%;}.wpnBox{padding:14px 10px;}}';
    (document.head||document.documentElement).appendChild(s);
  }catch(e){}
};
var closeWeaponChest=function(){
  try{
    var el=document.getElementById('wpnChest');
    if(el){ el.style.display='none'; el.innerHTML=''; }
    var g=G();
    if(g){
      if(__wpnPrevState==='play'||__wpnPrevState==null) g.state='play';
      g.paused=false;
    }
  }catch(e){}
  try{ window.__wpnPanelOpen=false; }catch(e){}
};
var __wpnHoverBurst=function(ev,w){
  try{
    var x=(ev&&ev.clientX!=null)?ev.clientX:window.innerWidth/2;
    var y=(ev&&ev.clientY!=null)?ev.clientY:window.innerHeight/2;
    var o={weapon:true,n:10,hue:__wpnHueOf(w),speed:1.7,size:2.4,types:['dot','spark']};
    if(window.__fxBurst) window.__fxBurst(x,y,o);
    else if(wBurst&&w&&w.particle) wBurst(x,y,{hue:w.particle.hue,color:w.particle.color,n:8,size:2.4,types:['dot']});
  }catch(e){}
};
var chooseWeapon=function(w){
  try{
    if(!w||!w.id) return;
    var i,known=false,slot=-1,own=-1;
    for(i=0;i<slots.length;i++){ if(slots[i]===w.id){ own=i; break; } }
    if(own>=0){
      var cur=__wpnLv(w.id);
      try{ levels[w.id]=Math.min(5,cur+1); }catch(e){}
      try{ hint('升级 '+w.name+' → Lv.'+Math.min(5,cur+1)); }catch(e){}
      try{ sfxN('upgrade'); }catch(e){}
    }else{
      for(i=0;i<slots.length;i++){ if(!slots[i]){ slot=i; break; } }
      if(slot>=0){
        try{ slots[slot]=w.id; current=slot; }catch(e){}
        try{ hint('装备 '+w.name); }catch(e){}
      }else{
        try{ slots[current]=w.id; }catch(e){}
        try{ hint('替换为 '+w.name); }catch(e){}
      }
      try{ sfxN('equip'); }catch(e){}
    }
    for(i=0;i<codex.length;i++){ if(codex[i]===w.id) known=true; }
    if(!known){ try{ codex.push(w.id); }catch(e){} }
    try{ save(); }catch(e){}
    try{ syncHud(); }catch(e){}
    try{
      var g=G();
      if(g&&wBurst&&w.particle) wBurst(g.px,g.py,{hue:w.particle.hue,color:w.particle.color,types:w.particle.types||['dot'],trailTypes:w.particle.trailTypes||[],size:w.particle.size||3,speed:w.particle.speed||2,n:26});
    }catch(e){}
  }catch(e){}
  try{ closeWeaponChest(); }catch(e){}
};
var dismantle=function(){
  try{
    var g=G();
    if(g) g.battery=clampN(Number(g.battery)||0,0,5)+0;
    var b=(Number(g&&g.battery)||0)+0.3;
    if(g) g.battery=Math.min(5,b);
    try{ hint('补给已分解 · 电量 +0.3%'); }catch(e){}
    try{ sfxN('ui'); }catch(e){}
    try{ save(); }catch(e){}
    try{ syncHud(); }catch(e){}
  }catch(e){}
  try{ closeWeaponChest(); }catch(e){}
};
var openWeaponChest=function(chestRef){
  try{
    if(window.__wpnPanelOpen) return;
    var choices=[];
    try{ choices=rollChoices()||[]; }catch(e){ choices=[]; }
    if(!choices.length) return;
    window.__wpnPanelOpen=true;
    var g=G();
    __wpnPrevState=gs();
    if(g){ g.state='weapon'; g.paused=true; }
    __wpnStyle();
    var el=document.getElementById('wpnChest');
    if(!el){ el=document.createElement('div'); el.id='wpnChest'; el.className='wpnChest'; document.body.appendChild(el); }
    var maxQ=0,i;
    for(i=0;i<choices.length;i++){ if(choices[i]&&choices[i].quality>maxQ) maxQ=choices[i].quality; }
    var sc=[window.innerWidth/2,window.innerHeight/2];
    try{ var s=screenCenter(); if(s&&s.length>=2) sc=s; }catch(e){}
    try{ if(window.__fxBurst) window.__fxBurst(sc[0],sc[1],{weapon:true,n:40,tier:1,hue:__wpnHue(maxQ),speed:2.8,size:3.4,types:['star','dot','spark']}); }catch(e){}
    try{ sfxN('chest'); }catch(e){}
    var html='<div class="wpnBox"><div class="wpnTitle">◇ 发现武器补给 ◇</div><div class="wpnSub">选择一件武器</div><div class="wpnCards">';
    for(i=0;i<choices.length;i++){
      var w=choices[i]; if(!w) continue;
      var col=__wpnCol(w.quality),own=-1;
      for(var j=0;j<slots.length;j++){ if(slots[j]===w.id){ own=j; break; } }
      var free=false;
      for(j=0;j<slots.length;j++){ if(!slots[j]){ free=true; break; } }
      var L=__wpnLv(w.id),btn;
      if(own>=0) btn=(L>=5?'已满级 Lv.5':'升级 Lv.'+L+'→'+(L+1));
      else if(free) btn='装备';
      else btn='替换当前';
      html+='<div class="wpnCard" data-wpn-card="'+i+'" style="border-color:'+col+';box-shadow:0 0 18px '+col+'33">'
        +'<div class="wpnCardIcon" style="color:'+col+';text-shadow:0 0 18px '+col+'">'+__wpnEsc(w.icon)+'</div>'
        +'<div class="wpnCardName" style="color:'+col+'">'+__wpnEsc(w.name)+'</div>'
        +'<div class="wpnCardQ" style="color:'+col+'">'+__wpnQName(w.quality)+(own>=0?' · Lv.'+L:'')+'</div>'
        +'<div class="wpnCardStats"><span>伤害 <b>'+__wpnEsc(Math.round(w.damage||0))+'</b></span><span>耗电 <b>'+__wpnPow(w.battery)+'</b></span></div>'
        +'<div class="wpnCardDesc">'+__wpnEsc(w.desc)+'</div>'
        +'<button class="wpnCardBtn" data-wpn-pick="'+i+'">'+__wpnEsc(btn)+'</button>'
        +'</div>';
    }
    html+='</div><div class="wpnFoot"><button id="wpnDismantle">全部分解 · 恢复0.3%电量</button></div></div>';
    el.innerHTML=html;
    el.style.display='flex';
    var cards=el.querySelectorAll('.wpnCard');
    for(i=0;i<cards.length;i++){
      (function(c,idx){
        var w=choices[idx]; if(!w) return;
        c.addEventListener('mouseenter',function(ev){ __wpnHoverBurst(ev,w); });
        c.addEventListener('click',function(ev){
          var t=ev&&ev.target;
          if(t&&t.tagName==='BUTTON'&&t.getAttribute('data-wpn-pick')!=null&&t.getAttribute('data-wpn-pick')!==String(idx)) return;
          chooseWeapon(w);
        });
        window.setTimeout(function(){ try{ c.classList.add('on'); }catch(e){ c.style.opacity='1'; c.style.transform='none'; } },110+idx*110);
      })(cards[i],i);
    }
    var db=el.querySelector('#wpnDismantle');
    if(db) db.addEventListener('click',function(){ dismantle(); });
  }catch(e){}
};
var renderCodex=function(){
  try{
    __wpnStyle();
    var el=document.getElementById('wpnCodex');
    if(!el){ el=document.createElement('div'); el.id='wpnCodex'; el.className='wpnCodex'; document.body.appendChild(el); }
    var html='<div class="wpnBox"><div class="wpnTitle">武器图鉴</div><div class="wpnSub">已解锁 '+codex.length+' / '+WEAPONS.length+' · 开箱累计 '+chestsOpened+'</div><div class="wpnCodexGrid">';
    for(var i=0;i<WEAPONS.length;i++){
      var w=WEAPONS[i],un=false;
      for(var j=0;j<codex.length;j++){ if(codex[j]===w.id) un=true; }
      var col=__wpnCol(w.quality);
      if(un){
        html+='<div class="wpnCodexItem" data-wpn-codex="'+__wpnEsc(w.id)+'" style="border-color:'+col+'">'
          +'<div class="wpnCodexIcon" style="color:'+col+'">'+__wpnEsc(w.icon)+'</div>'
          +'<div class="wpnCodexName" style="color:'+col+'">'+__wpnEsc(w.name)+'</div>'
          +'<div class="wpnCodexQ" style="color:'+col+'">'+__wpnQName(w.quality)+'</div>'
          +'<div class="wpnCodexDesc">'+__wpnEsc(w.desc)+'</div>'
          +'<div class="wpnCodexQ" style="color:#62F5D2">最高 Lv.'+__wpnLv(w.id)+'</div></div>';
      }else{
        html+='<div class="wpnCodexItem lock" data-wpn-codex="'+__wpnEsc(w.id)+'">'
          +'<div class="wpnCodexIcon">❔ ???</div>'
          +'<div class="wpnCodexName">'+__wpnEsc(w.name)+'</div>'
          +'<div class="wpnCodexQ" style="color:'+col+'">'+__wpnQName(w.quality)+'</div>'
          +'<div class="wpnCodexDesc">开宝箱获取</div></div>';
      }
    }
    html+='</div><div class="wpnFoot"><button class="wpnClose" id="wpnCodexClose">关闭</button></div></div>';
    el.innerHTML=html;
    var cb=el.querySelector('#wpnCodexClose');
    if(cb) cb.addEventListener('click',function(){ closeCodex(); });
    el.onclick=function(ev){ if(ev&&ev.target===el) closeCodex(); };
  }catch(e){}
};
var openCodex=function(){
  try{
    if(window.__wpnPanelOpen) return;
    var g=G();
    __wpnCodexPaused=false;
    if(g&&gs()==='play'){ g.paused=true; __wpnCodexPaused=true; }
    renderCodex();
    var el=document.getElementById('wpnCodex');
    if(el) el.style.display='flex';
    window.__wpnPanelOpen=true;
    try{ sfxN('ui'); }catch(e){}
  }catch(e){}
};
var closeCodex=function(){
  try{
    var el=document.getElementById('wpnCodex');
    if(el){ el.style.display='none'; }
    var g=G();
    if(g&&__wpnCodexPaused){ g.paused=false; }
    __wpnCodexPaused=false;
    window.__wpnPanelOpen=false;
  }catch(e){}
};
try{ window.__wpnOpenCodex=openCodex; window.__wpnCloseCodex=closeCodex; }catch(e){}
var __wpnAddMenuBtn=function(){
  try{
    var box=document.querySelector('#menu .menuBtns');
    if(!box){
      __wpnMenuTries++;
      if(__wpnMenuTries<80){ window.setTimeout(__wpnAddMenuBtn,250); }
      return;
    }
    if(document.getElementById('wpnMenuCodexBtn')) return;
    var b=document.createElement('button');
    b.id='wpnMenuCodexBtn';
    b.className='menuBtn';
    b.textContent='武器图鉴';
    b.addEventListener('click',function(ev){ if(ev) ev.preventDefault(); openCodex(); });
    box.appendChild(b);
  }catch(e){}
};
__wpnAddMenuBtn();
try{
  window.setInterval(function(){ try{ if(!document.getElementById('wpnMenuCodexBtn')) __wpnAddMenuBtn(); }catch(e){} },2000);
}catch(e){}
try{
  document.addEventListener('keydown',function(ev){
    try{
      if(!ev||ev.key!=='Escape') return;
      if(document.getElementById('wpnChest')&&window.__wpnPanelOpen&&document.getElementById('wpnChest').style.display==='flex'){ dismantle(); }
      else if(document.getElementById('wpnCodex')&&document.getElementById('wpnCodex').style.display==='flex'){ closeCodex(); }
    }catch(e){}
  });
}catch(e){}
try{
  var __wpnInstallChest=function(){
    var Target=null;
    if(typeof window.GameScene==='function')Target=window.GameScene;
    else if(window.G&&window.G.scene&&window.G.scene.constructor)Target=window.G.scene.constructor;
    if(!Target||!Target.prototype)return false;
    if(Target.prototype.__wpnWrapped)return true;
    if(typeof Target.prototype.openChest!=='function')return false;
    var orig=Target.prototype.openChest;
    var nw=function(){
      var r;try{r=orig.apply(this,arguments);}catch(e2){r=undefined;}
      try{var g=G();var ref=(arguments&&arguments.length>0)?arguments[0]:this;
        if(g&&!g.tutorial&&gs()==='play'){window.setTimeout(function(){try{openWeaponChest(ref);}catch(e3){}},350);}
      }catch(e){}
      return r;
    };
    nw.__wpnWrapped=true;Target.prototype.openChest=nw;Target.prototype.__wpnWrapped=true;
    return true;
  };
  if(!__wpnInstallChest()){var __wpnChestTimer=setInterval(function(){try{if(__wpnInstallChest())clearInterval(__wpnChestTimer);}catch(e){}},300);}
}catch(e){}
try{
  if(typeof window.startLevel==='function'&&!window.startLevel.__wpnWrapped){
    (function(){
      var orig=window.startLevel;
      var nw=function(n,t){
        var prevLevel=0,prevState=null;
        try{ var g=G(); if(g&&g.level!=null) prevLevel=g.level; prevState=gs(); }catch(e){}
        var r=orig.apply(this,arguments);
        try{
          if(!t){
            if(!(n>prevLevel)){
              if(prevState==='menu'||prevState==='dead'||prevState==='win'||prevState==='result'){ resetRun(); }
            }
          }
          syncHud();
        }catch(e){}
        return r;
      };
      nw.__wpnWrapped=true;
      window.startLevel=nw;
    })();
  }
}catch(e){}
try{
  if(typeof window.doDeath==='function'&&!window.doDeath.__wpnWrapped){
    (function(){
      var orig=window.doDeath;
      var nw=function(){
        var r=orig.apply(this,arguments);
        try{ resetRun(); }catch(e){}
        try{ syncHud(); }catch(e){}
        return r;
      };
      nw.__wpnWrapped=true;
      window.doDeath=nw;
    })();
  }
}catch(e){}
try{
  window.__weapons={
    list:WEAPONS,
    state:function(){ try{ return {slots:slots.slice(),current:current,levels:Object.assign({},levels),codex:codex.slice(),pity:pity,chestsOpened:chestsOpened}; }catch(e){ return null; } },
    fire:function(){ try{ return fireCurrent(false); }catch(e){} },
    special:function(){ try{ return fireCurrent(true); }catch(e){} },
    switch:switchWeapon,
    openCodex:openCodex,
    closeCodex:closeCodex,
    openChest:openWeaponChest,
    roll:rollChoices
  };
}catch(e){}
try{ syncHud(); }catch(e){}
try{ save(); }catch(e){}