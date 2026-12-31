function installPointer16(){
 const aimAt=(cx,cy)=>{
  const c=document.querySelector('#game canvas')||document.querySelector('#game');
  const r=c.getBoundingClientRect(),cam=G.scene.cameras.main;
  G.aimAngle=Math.atan2(cy-r.top+cam.scrollY-G.py,cx-r.left+cam.scrollX-G.px);
  G.aimLockUntil=Date.now()+500;
 };
 const near=(t,s)=>!!(t&&t.closest&&t.closest(s));
 const inGame=t=>near(t,'#game');
 window.addEventListener('pointerdown',e=>{
  ensureAudio();
  if(G.state!=='play')return;
  if(near(e.target,'button,.overlay,#tutorial,#joyBase,#touchBtns,#hud,#wardrobeBtn'))return;
  if(!inGame(e.target))return;
  if(e.pointerType==='mouse'){
   G.mouseSeen=true;
   if(typeof __focusCanvas==='function')__focusCanvas();
   aimAt(e.clientX,e.clientY);
   if(e.button===0)fireLaser();
   else if(e.button===2){e.preventDefault();firePulse();}
  }else{
   const id=e.pointerId,x=e.clientX,y=e.clientY;
   G._tap={id,t:Date.now(),x,y,long:false};
   setTimeout(()=>{
    const tp=G._tap;
    if(tp&&tp.id===id&&G.state==='play'){tp.long=true;aimAt(x,y);firePulse();}
   },450);
  }
 });
 window.addEventListener('pointerup',e=>{
  const tap=G._tap;
  if(tap&&e.pointerId===tap.id){
   if(!tap.long&&Date.now()-tap.t<450&&G.state==='play'){aimAt(e.clientX,e.clientY);fireLaser();}
   G._tap=null;
  }
 });
 window.addEventListener('pointercancel',()=>{G._tap=null;});
 document.addEventListener('contextmenu',e=>{if(inGame(e.target))e.preventDefault();});
 document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')G.mouseSeen=true;});
}