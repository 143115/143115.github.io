(function(){
var G=window.G||{};window.G=G;
if(G._v19a)return;G._v19a=true;
try{G.version='v19';}catch(e){}
try{if(typeof document!=='undefined'&&document)document.title='余电 v19 · 只剩5%电量';}catch(e){}
try{
var enabled=true;
try{enabled=(window.localStorage&&localStorage.getItem('yudian_bgm')!=='0');}catch(e){}
var CHORDS=[[220,261.63,329.63,440],[174.61,220,261.63,329.63],[130.81,164.81,196,246.94],[164.81,207.65,246.94,293.66]];
var PENTA=[440,523.25,587.33,659.25,783.99,880];
G.bgmState={enabled:enabled,started:false,mode:'menu',filterFreq:3200,nodesCreated:0,notesPlayed:0,heartbeats:0,chordsPlayed:0,winPlayed:0,volume:0.16};
var _g=null,_timer=null,_nextChord=0,_nextHB=0,_ci=0;
function ensureGraph(){
 var ac=window._ac,st=G.bgmState;
 if(!ac)return null;
 if(_g)return _g;
 try{
  var master=ac.createGain();
  try{master.gain.setValueAtTime(0.16,ac.currentTime);}catch(e){}
  st.nodesCreated++;
  var f=null;
  try{
   if(ac.createBiquadFilter){
    f=ac.createBiquadFilter();f.type='lowpass';
    try{f.frequency.setValueAtTime(st.filterFreq,ac.currentTime);}catch(e){}
    master.connect(f);f.connect(ac.destination);st.nodesCreated++;
   }else master.connect(ac.destination);
  }catch(e){try{master.connect(ac.destination);}catch(e2){}}
  _g={master:master,filter:f};
  return _g;
 }catch(e){return null;}
}
function pad(t,freqs,vol){
 var ac=window._ac,st=G.bgmState;
 try{
  for(var i=0;i<freqs.length;i++){
   try{
    var f=freqs[i];
    var o1=ac.createOscillator(),o2=ac.createOscillator(),gn=ac.createGain();
    st.nodesCreated+=3;
    o1.type='triangle';o2.type='sine';
    try{o1.frequency.setValueAtTime(f*1.0023,ac.currentTime);}catch(e){}
    try{o2.frequency.setValueAtTime(f*0.9977,ac.currentTime);}catch(e){}
    gn.gain.setValueAtTime(0.0001,t);
    gn.gain.exponentialRampToValueAtTime(vol,t+1.3);
    gn.gain.exponentialRampToValueAtTime(0.0001,t+4.2);
    o1.connect(gn);o2.connect(gn);gn.connect(_g.master);
    o1.start(t);o2.start(t);
    try{o1.stop(t+4.5);o2.stop(t+4.5);}catch(e){}
   }catch(e){}
  }
  st.chordsPlayed++;
 }catch(e){}
}
function mel(t,f){
 var ac=window._ac,st=G.bgmState;
 try{
  var o1=ac.createOscillator(),o2=ac.createOscillator(),gn=ac.createGain();
  st.nodesCreated+=3;
  o1.type='sine';o2.type='triangle';
  try{o1.frequency.setValueAtTime(f,ac.currentTime);}catch(e){}
  try{o2.frequency.setValueAtTime(f*1.0023,ac.currentTime);}catch(e){}
  gn.gain.setValueAtTime(0.09,t);
  try{gn.gain.exponentialRampToValueAtTime(0.0001,t+1.8);}catch(e){}
  o1.connect(gn);o2.connect(gn);gn.connect(_g.master);
  o1.start(t);o2.start(t);
  try{o1.stop(t+2);o2.stop(t+2);}catch(e){}
  st.notesPlayed++;
 }catch(e){}
}
function thump(t){
 var ac=window._ac,st=G.bgmState;
 try{
  var o=ac.createOscillator(),gn=ac.createGain();
  st.nodesCreated+=2;
  o.type='sine';
  try{o.frequency.setValueAtTime(58,t);o.frequency.exponentialRampToValueAtTime(40,t+0.16);}catch(e){}
  gn.gain.setValueAtTime(0.22,t);
  try{gn.gain.exponentialRampToValueAtTime(0.0001,t+0.16);}catch(e){}
  o.connect(gn);gn.connect(_g.master);
  o.start(t);try{o.stop(t+0.25);}catch(e){}
  st.heartbeats++;
 }catch(e){}
}
function scheduleChord(t,mode){
 try{
  var freqs,tvol=0.05;
  if(mode==='tide'){var r=CHORDS[_ci%4][0];freqs=[r,r*1.059];tvol=0.075;}
  else freqs=CHORDS[_ci%4];
  _ci++;
  pad(t,freqs,tvol);
  if(mode==='charging'){
   var arp=[523.25,659.25,783.99];
   for(var i=0;i<3;i++)mel(t+0.18*i,arp[i]);
  }
  if(mode!=='result'){
   var n=(mode==='low')?(Math.random()<0.5?0:1):(1+Math.floor(Math.random()*2));
   for(var j=0;j<n;j++){
    var f=PENTA[Math.floor(Math.random()*PENTA.length)];
    if(mode==='low')f*=0.94;
    mel(t+Math.random()*2.4,f);
   }
  }
 }catch(e){}
}
function determine(){
 try{
  var s=(typeof G.state==='string')?G.state:'';
  if(s==='win'||s==='dead'||G.win||G.dead)return 'result';
  if(G.tide&&G.tide.phase==='active')return 'tide';
  if(G.charging)return 'charging';
  if(typeof G.battery==='number'&&G.battery<1)return 'low';
  if(s==='play'&&!G.lightOn)return 'dark';
  if(s==='play')return 'play';
  return 'menu';
 }catch(e){return 'menu';}
}
function setFilter(target){
 var st=G.bgmState;
 if(st.filterFreq===target)return;
 st.filterFreq=target;
 try{
  var f=_g&&_g.filter,ac=window._ac;
  if(f&&ac){
   if(f.frequency.setTargetAtTime)f.frequency.setTargetAtTime(target,ac.currentTime,0.25);
   else f.frequency.setValueAtTime(target,ac.currentTime);
  }
 }catch(e){}
}
function tick(){
 try{
  var ac=window._ac,st=G.bgmState;
  if(!st.started||!ac||!_g)return;
  var now=ac.currentTime;
  if(G.muted){_nextChord=now+0.5;_nextHB=now+0.5;return;}
  var mode=determine();
  st.mode=mode;
  var FT={dark:650,play:3200,menu:3200,low:900,tide:5000,charging:2600,result:1800};
  setFilter(FT[mode]||3200);
  if(_nextChord<now-0.5)_nextChord=now+0.1;
  var guard=0;
  while(_nextChord<now+0.7&&guard++<4){scheduleChord(_nextChord,mode);_nextChord+=4;}
  var hbi={dark:1.1,low:0.85,tide:0.6}[mode];
  if(hbi){
   if(_nextHB<now-0.5)_nextHB=now+0.2;
   var g2=0;
   while(_nextHB<now+0.7&&g2++<4){thump(_nextHB);thump(_nextHB+0.22);_nextHB+=hbi;}
  }else _nextHB=0;
 }catch(e){}
}
function updateBtn(v){
 try{
  if(typeof window.el!=='function')return;
  var b=el('btnBgm')||el('bgmBtn')||el('btnMusic');
  if(b)b.textContent=v?'🔊 音乐:开':'🔇 音乐:关';
 }catch(e){}
}
function start(){
 var st=G.bgmState;
 if(!st.enabled)return false;
 try{if(typeof window.ensureAudio==='function')ensureAudio();}catch(e){}
 if(!window._ac)return false;
 if(!ensureGraph())return false;
 st.started=true;
 try{
  var ac=window._ac;
  if(ac.resume&&ac.state==='suspended'){var p=ac.resume();if(p&&p.catch)p.catch(function(){});}
  var now=ac.currentTime;
  if(_g.master.gain.setTargetAtTime)_g.master.gain.setTargetAtTime(0.16,now,0.3);
  else _g.master.gain.setValueAtTime(0.16,now);
 }catch(e){}
 try{
  var now2=window._ac.currentTime;
  _nextChord=now2+0.1;_nextHB=now2+0.6;
  if(!_timer)_timer=setInterval(tick,500);
  tick();
 }catch(e){}
 return true;
}
function stop(){
 var st=G.bgmState;
 st.started=false;
 try{
  var ac=window._ac;
  if(_g&&ac){
   if(_g.master.gain.setTargetAtTime)_g.master.gain.setTargetAtTime(0.0001,ac.currentTime,0.5);
   else _g.master.gain.setValueAtTime(0.0001,ac.currentTime);
  }
 }catch(e){}
 try{if(_timer){clearInterval(_timer);_timer=null;}}catch(e){}
 return false;
}
function setEnabled(v){
 var st=G.bgmState;
 st.enabled=!!v;
 try{if(window.localStorage)localStorage.setItem('yudian_bgm',v?'1':'0');}catch(e){}
 updateBtn(st.enabled);
 if(v)start();else stop();
 return st.enabled;
}
function playWin(){
 var st=G.bgmState;
 st.winPlayed++;
 try{
  if(!st.started||!st.enabled||!window._ac||!_g)return;
  var ac=window._ac,t=ac.currentTime+0.05;
  var seq=[523.25,659.25,783.99,1046.5];
  for(var i=0;i<4;i++){
   var tt=t+i*0.16;
   var o=ac.createOscillator(),gn=ac.createGain();
   st.nodesCreated+=2;
   o.type='triangle';
   try{o.frequency.setValueAtTime(seq[i],ac.currentTime);}catch(e){}
   gn.gain.setValueAtTime(0.12,tt);
   try{gn.gain.exponentialRampToValueAtTime(0.0001,tt+0.9);}catch(e){}
   o.connect(gn);gn.connect(_g.master);
   o.start(tt);try{o.stop(tt+1);}catch(e){}
  }
 }catch(e){}
}
window.BGM={start:start,stop:stop,toggle:function(){return setEnabled(!G.bgmState.enabled);},setEnabled:setEnabled,playWin:playWin,isEnabled:function(){return G.bgmState.enabled;}};
window.__bgm=window.BGM;
try{
 if(typeof document!=='undefined'&&document&&document.addEventListener){
  var onI=function(){try{if(G.bgmState.enabled&&!G.bgmState.started)start();else if(G.bgmState.enabled)start();}catch(e){}};
  document.addEventListener('pointerdown',onI);
  document.addEventListener('keydown',onI);
  document.addEventListener('touchstart',onI);
 }
}catch(e){}
}catch(e){}
})();