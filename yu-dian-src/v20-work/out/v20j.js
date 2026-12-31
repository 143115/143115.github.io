(function(){
 try{
  var NS=window.__v20=window.__v20||{};
  function hideBossBar(){try{var el=document.getElementById('bossBarWrap');if(el)el.style.display='none';}catch(_e){}}
  function bossState(){try{return{bossDefeated:!!G.bossDefeated,bossAlive:!!G.bossAlive,level:G.level,state:G.state};}catch(_e){return{bossDefeated:false,bossAlive:false,level:0,state:''};}}
  function hideSprite(sp){try{if(!sp)return;if(typeof sp.setVisible==='function')sp.setVisible(false);else if('visible' in sp)sp.visible=false;if('alpha' in sp)sp.alpha=0;}catch(_e){}}
  function purgeBosses(){try{if(!G)return 0;var n=0;if(G.enemies){for(var i=0;i<G.enemies.length;i++){var e=G.enemies[i];if(e&&e.type==='boss'){e.dead=true;hideSprite(e.sprite);n++;}}}G.bossAlive=false;hideBossBar();return n;}catch(_e){return -1;}}
  if(!NS.__v20jBossGuard){NS.__v20jBossGuard=true;setInterval(function(){try{if(!G||G.state!=='play'||G.tutorial||G.level!==5||!G.bossDefeated)return;purgeBosses();}catch(_e){}},80);}
  if(typeof window.startLevel==='function'&&!window.startLevel.__v20jWrapped){
   var oldStart=window.startLevel;
   var newStart=function(){var r=oldStart.apply(this,arguments);try{if(G){G.bossDefeated=false;G.bossAlive=false;if(G.level!==5&&G.enemies){for(var i=0;i<G.enemies.length;i++){var e=G.enemies[i];if(e&&e.type==='boss'){e.dead=true;hideSprite(e.sprite);}}}}hideBossBar();}catch(_e){}return r;};
   newStart.__v20jWrapped=true;window.startLevel=newStart;
  }
  var api={v20j:'bossDefeatedGuard',bossDefeatedState:bossState,purgeBosses:purgeBosses,hideBossBar:hideBossBar};
  Object.assign(NS,api);
  if(typeof G!=='undefined'){G.v20=G.v20||{};Object.assign(G.v20,api);}
 }catch(_e){}
})();