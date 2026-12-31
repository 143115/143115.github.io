/* ===== v20f2 修复段：紧急电源/闪光CD/评级清理/输电提示 ===== */
(function(){try{
if(window.__v20f2)return;window.__v20f2=1;
G.v20=G.v20||{};window.__v20=window.__v20||{};
var RULE='评级规则：SSS≥92 · S≥80 · A≥65 · B≥50 · C及以下存活';
var F={flashRec:0,emShown:false};
function bar(id,txt,top,bg,fg,bd){var e=document.getElementById(id);
 if(!e){e=document.createElement('div');e.id=id;
  e.style.cssText='position:fixed;left:50%;transform:translateX(-50%);z-index:70;padding:9px 14px;border-radius:10px;font-size:14px;display:none;background:'+bg+';color:'+fg+';border:1px solid '+bd;
  e.textContent=txt;document.body.appendChild(e);}
 e.style.top=top;return e;}
function syncEm(on){try{
 var a=bar('emergencyOverlay','⚡ 紧急电源：前往充电桩重启！','26%','rgba(60,10,10,.85)','#ffd7d7','#ff9c6b');
 var b=bar('emergencyGuide','靠近充电桩（黄圈）保持接触即可重启','33%','rgba(20,26,34,.82)','#ffe873','#6b7a8c');
 var d=on?'block':'none';a.style.display=d;b.style.display=d;F.emShown=!!on;
}catch(e){}}
function postCheck(){try{
 if(G.emergencyActive&&G.hp>0&&G.state==='play')syncEm(true);
 else if(!G.emergencyActive||G.hp<=0||G.state==='dead')syncEm(false);
}catch(e){}}
/* 1) 最外层包装 doDeath / showResult（防重复标记） */
['doDeath','showResult'].forEach(function(n){var f=window[n];
 if(typeof f!=='function'||f.__v20f2)return;
 var w=function(){var r=f.apply(this,arguments);try{postCheck();}catch(e){}return r;};
 w.__v20f2=1;window[n]=w;});
/* startLevel 包装重置本段状态 */
var sl=window.startLevel;
if(typeof sl==='function'&&!sl.__v20f2){
 var sw=function(){var r=sl.apply(this,arguments);
  try{F.flashRec=0;syncEm(false);}catch(e){}return r;};
 sw.__v20f2=1;window.startLevel=sw;}
/* 1b) 100ms 校正：紧急电源显示/清理；battery>0.15 且 active 时不重置 */
setInterval(function(){try{
 postCheck();
 if(G.emergencyActive&&G.battery>0.15)G.emergencyActive=true;
}catch(e){}},100);
/* 2) 30ms 闪光CD：暂停/非play时冻结不低于记录值；正常时仅记录 */
setInterval(function(){try{
 if(G.paused||G.state!=='play'){
  G.flashCd=Math.max(G.flashCd||0,F.flashRec);
  F.flashRec=G.flashCd||0;
 }else{F.flashRec=G.flashCd||0;}
}catch(e){}},30);
/* 3) 300ms 评级清理 + 4) 输电提示改写 */
setInterval(function(){try{
 var rb=document.getElementById('resultBody');
 if(rb){
  var k=[].slice.call(rb.children),i;
  for(i=k.length-1;i>=0;i--)
   if((k[i].textContent||'').indexOf('剩电≥3.4%')>=0)k[i].remove();
  var rs=document.querySelectorAll('#v20ResultRule'),i2;
  for(i2=1;i2<rs.length;i2++)rs[i2].remove();
  var ex=document.getElementById('v20ResultRule');
  if(!ex){ex=document.createElement('div');ex.id='v20ResultRule';
   ex.style.cssText='color:#ffe873;font-size:12px;margin-top:4px';
   if(rb.firstChild)rb.insertBefore(ex,rb.firstChild);else rb.appendChild(ex);}
  if((ex.textContent||'').indexOf('SSS≥92')<0)ex.textContent=RULE;
 }
 if(G.transmitting&&G.exitSec>0){
  var els=document.querySelectorAll('#hint,#goalTip,#tipText,#goal'),j;
  for(j=0;j<els.length;j++){
   var t=els[j].textContent||'';
   if(t.indexOf('电量不足')>=0)els[j].textContent='⚡ 输电中…保持关灯别离开金圈';
  }
 }
}catch(e){}},300);
/* QA 钩子 */
F.fixState=function(){try{return{
 flashRec:F.flashRec,emShown:F.emShown,
 emActive:!!G.emergencyActive,battery:G.battery,
 hp:G.hp,state:G.state,paused:!!G.paused,
 flashCd:G.flashCd||0,
 ruleOk:!!document.getElementById('v20ResultRule'),
 emOverlay:!!document.getElementById('emergencyOverlay')
};}catch(e){return null;}};
F.syncEm=syncEm;F.postCheck=postCheck;
Object.assign(G.v20,{fixState:F.fixState,syncEm:syncEm,postCheck:postCheck,flashRec:F.flashRec,emShown:F.emShown});
Object.assign(window.__v20,{fixState:F.fixState,syncEm:syncEm,postCheck:postCheck});
}catch(e){}})();