;(function(){try{
var D={audio:{master:80,bgm:70,combat:80,env:70,lowBattWarn:true,bgMute:true},video:{quality:'标准',fpsCap:60,fullscreen:false,dynLight:true,volLight:true,particles:true,shake:true,uiScale:100,showFps:false,menuAnim:true,autoPerf:true},controls:{sens:100,lightFollow:'跟随鼠标',lightToggle:'按键切换',aimAssist:false,joySize:100,joyOpacity:80,hand:'右手',keys:{light:'f',focus:'c',laser:'j',pulse:'k',blade:'l',pause:'p'}},game:{antiExit:false,autoSave:true,blurPause:true,dmgNum:true,enemyHp:true,lowBattRemind:20,hints:true,skipIntro:false,reduceFlash:false,colorBlind:'无'}};
function cl(o){return JSON.parse(JSON.stringify(o))}
function me(t,s){for(var k in s){if(s[k]&&typeof s[k]==='object'&&!Array.isArray(s[k])){if(!t[k]||typeof t[k]!=='object')t[k]={};me(t[k],s[k])}else t[k]=s[k]}return t}
var S=cl(D);try{var r0=localStorage.getItem('yudian_settings_v22');if(r0)me(S,JSON.parse(r0))}catch(e){}
function save(){try{localStorage.setItem('yudian_settings_v22',JSON.stringify(S))}catch(e){}}
window.__settings=S;window.__saveSettings=save;window.__settingsDefaults=D;
function ap(){save();if(window.__applySettings){try{window.__applySettings()}catch(e){}}}
function gv(o,p){return p.split('.').reduce(function(a,k){return a?a[k]:undefined},o)}
function sv2(o,p,v){var ks=p.split('.'),l=ks.pop();ks.reduce(function(a,k){return a[k]},o)[l]=v}
function el(t,c){var e=document.createElement(t);if(c)e.className=c;return e}
function $(s){return document.querySelector(s)}
function hint(t,b){if(typeof window.setHint==='function'){try{window.setHint(t);return}catch(e){}}if(b){var o=b.textContent;b.textContent=t;clearTimeout(b.__ht);b.__ht=setTimeout(function(){b.textContent=o},1600)}}
var CATS=['音频','画面','操作','游戏','数据管理'],curTab='音频',bindingKey=null,openFlag=false,wasPlaying=false,armed=false,clrT=0;
var KB=[['light','手电'],['focus','调焦'],['laser','激光'],['pulse','脉冲'],['blade','光刃'],['pause','暂停']];
var ROWS=[
['音频','audio.master','主音量',['range',0,100]],['音频','audio.bgm','BGM音量',['range',0,100]],['音频','audio.combat','战斗音效',['range',0,100]],['音频','audio.env','环境音效',['range',0,100]],['音频','audio.lowBattWarn','低电量警报音','check'],['音频','audio.bgMute','后台静音','check'],
['画面','video.quality','画质',['select',['流畅','标准','精致','极致']]],['画面','video.fpsCap','帧率上限',['select',[30,60,120,0]]],['画面','video.fullscreen','全屏','check'],['画面','video.dynLight','动态光影','check'],['画面','video.volLight','体积光','check'],['画面','video.particles','粒子效果','check'],['画面','video.shake','屏幕震动','check'],['画面','video.uiScale','界面缩放',['range',80,120]],['画面','video.showFps','显示FPS','check'],['画面','video.menuAnim','菜单动态效果','check'],['画面','video.autoPerf','自动性能优化','check'],
['操作','controls.sens','鼠标灵敏度',['range',50,200]],['操作','controls.lightFollow','光源朝向',['select',['跟随鼠标','跟随移动方向','固定前方']]],['操作','controls.lightToggle','手电模式',['select',['按键切换','按住开启']]],['操作','controls.aimAssist','瞄准辅助','check'],['操作','controls.joySize','摇杆大小',['range',70,140]],['操作','controls.joyOpacity','摇杆透明度',['range',30,100]],['操作','controls.hand','操作手',['select',['右手','左手']]],
['游戏','game.antiExit','防误退确认','check'],['游戏','game.autoSave','自动保存','check'],['游戏','game.blurPause','切窗自动暂停','check'],['游戏','game.dmgNum','伤害数字','check'],['游戏','game.enemyHp','敌人血条','check'],['游戏','game.lowBattRemind','低电量提醒阈值%',['range',0,50]],['游戏','game.hints','操作提示','check'],['游戏','game.skipIntro','跳过开场动画','check'],['游戏','game.reduceFlash','减少闪烁','check'],['游戏','game.colorBlind','色盲模式',['select',['无','红绿色盲','蓝黄色盲','全色盲']]]];
function lbl(p,v){return p==='video.fpsCap'&&v==0?'不限':String(v)}
function rowEl(path,label,type){var row=el('div','setRow'),lab=el('span');lab.textContent=label;row.appendChild(lab);var c=el('div','setCtrl');
if(type==='check'){var i=el('input');i.type='checkbox';i.checked=!!gv(S,path);i.onchange=function(){sv2(S,path,i.checked);ap()};c.appendChild(i)}
else if(type[0]==='range'){var w=el('div','rngWrap'),r=el('input'),b=el('b');r.type='range';r.min=type[1];r.max=type[2];r.value=gv(S,path);b.textContent=gv(S,path);r.oninput=function(){sv2(S,path,+r.value);b.textContent=r.value;ap()};w.appendChild(r);w.appendChild(b);c.appendChild(w)}
else{var sel=el('select');type[1].forEach(function(o){var op=el('option');op.value=String(o);op.textContent=lbl(path,o);sel.appendChild(op)});sel.value=String(gv(S,path));sel.onchange=function(){var v=sel.value;sv2(S,path,/^\d+$/.test(v)?+v:v);ap()};c.appendChild(sel)}
row.appendChild(c);return row}
function keyRows(body){var row=el('div','setRow'),lab=el('span');lab.textContent='键位绑定';row.appendChild(lab);var c=el('div','keyGrid');
KB.forEach(function(k){var b=el('button','keyBtn');b.textContent=k[1]+'：'+String(gv(S,'controls.keys.'+k[0])||'?').toUpperCase();b.onclick=function(){bindingKey=k[0];b.textContent=k[1]+'：按任意键…'};c.appendChild(b)});row.appendChild(c);body.appendChild(row)}
function mkBtn(t,f){var b=el('button','dataBtn');b.textContent=t;b.onclick=f;return b}
function refreshInfo(info){var G=window.G||{};var skin='默认';try{skin=G.SKINS[G.skin].name}catch(e){}
var un=G.unlocked||0;if(Array.isArray(un))un=un.length;else if(un&&typeof un==='object')un=Object.keys(un).length;
info.textContent='最高关 '+(G.bestLevel!=null?G.bestLevel:1)+' · 当前皮肤 '+skin+' · 碎片 '+(G.frag||0)+' · 已解锁 '+un+'/20'}
function doImport(d){try{localStorage.setItem('yudian_backup_v22',JSON.stringify({save:localStorage.getItem('yudian_v15')||'{}',settings:localStorage.getItem('yudian_settings_v22')||'{}'}))}catch(e){}
try{if(d.save!=null)localStorage.setItem('yudian_v15',typeof d.save==='string'?d.save:JSON.stringify(d.save))}catch(e){}
if(d.levelMax!=null)try{localStorage.setItem('yudian_level_max',String(d.levelMax))}catch(e){}
if(d.settings){try{me(S,typeof d.settings==='string'?JSON.parse(d.settings):d.settings)}catch(e){}save()}
if(window.loadProgress)loadProgress();renderBody();ap()}
function dataTab(body){var info=el('div');info.id='setSaveInfo';body.appendChild(info);refreshInfo(info);
var bs=el('div','dataBtns');
var b1=mkBtn('手动保存',function(){if(window.saveProgress)saveProgress();hint('已保存到本机',b1)});
var b2=mkBtn('导出存档JSON',function(){var d={save:{},settings:S,levelMax:0};try{d.save=JSON.parse(localStorage.getItem('yudian_v15')||'{}')}catch(e){}try{d.levelMax=localStorage.getItem('yudian_level_max')||0}catch(e){}
var bl=new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),a=el('a');a.href=URL.createObjectURL(bl);a.download='yudian-save.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);hint('已导出存档文件',b2)});
var b3=mkBtn('导入存档',function(){fi.click()});
var b4=mkBtn('恢复备份',function(){var b=null;try{b=JSON.parse(localStorage.getItem('yudian_backup_v22'))}catch(e){}if(!b){hint('无备份可恢复',b4);return}doImport(b);hint('已恢复备份',b4)});
var b5=mkBtn('重置设置',function(){S=cl(D);save();renderBody();ap();hint('设置已重置',b5)});
var b6=mkBtn('清除存档',function(){if(!armed){armed=true;b6.textContent='再次点击确认清除';b6.classList.add('danger');clearTimeout(clrT);clrT=setTimeout(function(){armed=false;b6.textContent='清除存档';b6.classList.remove('danger')},3000)}else{clearTimeout(clrT);armed=false;b6.textContent='清除存档';b6.classList.remove('danger');try{localStorage.removeItem('yudian_v15');localStorage.removeItem('yudian_level_max')}catch(e){}if(window.loadProgress)loadProgress();if(window.showMenu)showMenu();hint('存档已清除')}});
[b1,b2,b3,b4,b5,b6].forEach(function(b){bs.appendChild(b)});body.appendChild(bs)}
function renderBody(){var body=$('#setBody');body.innerHTML='';Array.prototype.forEach.call($('#setTabs').children,function(b){b.classList.toggle('on',b.textContent===curTab)});
if(curTab==='数据管理'){dataTab(body);return}
ROWS.forEach(function(r){if(r[0]===curTab)body.appendChild(rowEl(r[1],r[2],r[3]))});
if(curTab==='操作')keyRows(body)}
if(!$('#v22gstyle')){var st=el('style');st.id='v22gstyle';st.textContent='#settingsBtn{position:fixed;top:12px;right:12px;z-index:80;width:44px;height:44px;border-radius:50%;border:1px solid rgba(98,245,210,.3);background:rgba(10,22,32,.6);color:#62F5D2;font-size:20px;cursor:pointer}#settingsPanel{position:fixed;inset:0;z-index:200;display:none;align-items:center;justify-content:center;background:rgba(5,11,18,.72);backdrop-filter:blur(6px)}.setBox{width:min(780px,94vw);height:min(86vh,720px);display:flex;flex-direction:column;background:rgba(12,27,39,.92);border:1px solid rgba(98,245,210,.35);border-radius:18px;box-shadow:0 0 40px rgba(98,245,210,.18);color:#E8F4F8;overflow:hidden}.setHead{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;font-size:18px;font-weight:bold}.setX{background:none;border:none;color:#E8F4F8;font-size:18px;cursor:pointer}.setTabs{display:flex;gap:6px;padding:0 12px;overflow-x:auto;flex-shrink:0}.setTab{background:none;border:none;color:#B9D8E0;border-bottom:2px solid transparent;padding:8px 14px;cursor:pointer;white-space:nowrap}.setTab.on{color:#62F5D2;border-bottom-color:#62F5D2}.setBody{overflow:auto;padding:6px 18px;flex:1}.setRow{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06);gap:10px;flex-wrap:wrap}.setCtrl input[type=checkbox]{width:18px;height:18px;accent-color:#62F5D2}.setRow input[type=range]{accent-color:#62F5D2;width:150px}.setRow select,.setRow button,.dataBtn button,.setFoot button{background:rgba(20,40,55,.9);color:#E8F4F8;border:1px solid rgba(98,245,210,.3);border-radius:8px;padding:6px 10px;cursor:pointer}.rngWrap{display:flex;align-items:center;gap:8px}.rngWrap b{min-width:34px;text-align:right;color:#62F5D2}.keyGrid{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}.dataBtns{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}#setSaveInfo{padding:10px 12px;border:1px solid rgba(98,245,210,.2);border-radius:10px;margin-top:10px;font-size:13px;color:#B9D8E0}.setFoot{display:flex;justify-content:space-between;align-items:center;padding:10px 18px;font-size:12px;color:#7fbfae;border-top:1px solid rgba(255,255,255,.06)}button.danger{background:rgba(120,20,20,.9)!important;border-color:#f66!important;color:#fff!important}';document.head.appendChild(st)}
var panel=el('div');panel.id='settingsPanel';
panel.innerHTML='<div class="setBox"><div class="setHead"><span>⚙ 设置</span><button id="setClose" class="setX">✕</button></div><div class="setTabs" id="setTabs"></div><div class="setBody" id="setBody"></div><div class="setFoot"><span>设置自动保存到本机</span><button id="setResetAll">重置设置</button></div></div>';
document.body.appendChild(panel);
CATS.forEach(function(c){var b=el('button','setTab');b.textContent=c;b.onclick=function(){curTab=c;renderBody()};$('#setTabs').appendChild(b)});
$('#setClose').onclick=closeSettings;
$('#setResetAll').onclick=function(){S=cl(D);save();renderBody();ap();hint('设置已重置',this)};
panel.addEventListener('pointerdown',function(e){if(e.target===panel)closeSettings()});
var fi=el('input');fi.type='file';fi.accept='.json,application/json';fi.style.display='none';document.body.appendChild(fi);
fi.onchange=function(){var f=fi.files&&fi.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){try{doImport(JSON.parse(rd.result));hint('存档已导入')}catch(e){hint('导入失败：格式错误')}};rd.readAsText(f);fi.value=''};
function openSettings(){if(openFlag)return;openFlag=true;panel.style.display='flex';var G=window.G;if(G&&G.state==='play'&&!G.paused){wasPlaying=true;G.paused=true;try{G.scene.physics.world.pause()}catch(e){}}renderBody()}
function closeSettings(){if(!openFlag)return;openFlag=false;panel.style.display='none';bindingKey=null;if(wasPlaying){var G=window.G;if(G){try{G.scene.physics.world.resume()}catch(e){}G.paused=false}wasPlaying=false}}
window.openSettings=openSettings;window.closeSettings=closeSettings;
document.addEventListener('keydown',function(e){if(bindingKey){if(e.key==='Escape'){e.stopPropagation();e.preventDefault();bindingKey=null;renderBody();return}if(e.key&&e.key.length===1){e.stopPropagation();e.preventDefault();sv2(S,'controls.keys.'+bindingKey,e.key.toLowerCase());bindingKey=null;ap();renderBody()}return}
if(openFlag&&e.key==='Escape'){e.stopPropagation();e.preventDefault();closeSettings()}},true);
function bindOpen(el2){var last=0;var f=function(){var n=Date.now();if(n-last<350)return;last=n;openSettings()};el2.addEventListener('pointerdown',f);el2.addEventListener('click',f)}
var gb=el('button');gb.id='settingsBtn';gb.textContent='⚙';document.body.appendChild(gb);bindOpen(gb);
function ensureMenuBtn(){var m=$('.menuBtns');if(m&&!m.querySelector('#menuSettingsBtn')){var b=el('button','menuBtn');b.id='menuSettingsBtn';b.textContent='设置';m.appendChild(b);bindOpen(b)}}
ensureMenuBtn();setInterval(ensureMenuBtn,1000);
renderBody();ap();
}catch(e){console.warn('settings init err',e)}})();