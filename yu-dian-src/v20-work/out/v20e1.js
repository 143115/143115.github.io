(function(){
try{
var TAG='__v20e1_done';
if(window[TAG])return;
window[TAG]=true;

var wrap=document.createElement('div');
Object.assign(wrap.style,{position:'fixed',top:'12px',left:'50%',transform:'translateX(-50%)',zIndex:'65',width:'320px',padding:'8px 10px',background:'rgba(20,26,34,.82)',border:'1px solid #6b7a8c',borderRadius:'9px',display:'none'});
var nm=document.createElement('div');
nm.textContent='吞光者';
Object.assign(nm.style,{color:'#ffe873',fontSize:'14px',textAlign:'center',marginBottom:'4px'});
var bg=document.createElement('div');
Object.assign(bg.style,{width:'100%',height:'10px',background:'#2a1a3a',borderRadius:'5px',overflow:'hidden'});
var bar=document.createElement('div');
Object.assign(bar.style,{width:'100%',height:'100%',background:'#9d4edd',transition:'width .1s linear'});
bg.appendChild(bar);wrap.appendChild(nm);wrap.appendChild(bg);
document.body.appendChild(wrap);

function resetBoss(){
  G.boss=null;G.bossAlive=false;G.bossSpawned=0;G.bossAbsorb=0;G.bossHits=0;G.bossVulnUntil=0;
  wrap.style.display='none';
}
function setBoss(ref){
  ref.type='boss';ref.name='吞光者';ref.maxhp=420;ref.hp=420;ref.spd=95;ref.dmg=22;
  if(ref.sprite){ref.sprite.setScale(1.9);ref.sprite.setTint(0x1a0533);}
  G.boss=ref;G.bossAlive=true;G.bossSpawned=(G.bossSpawned||0)+1;
  wrap.style.display='block';if(typeof setBanner==='function')setBanner('吞光者已降临！');
}
function dist(a,b){var ax=a.x||a.sprite&&a.sprite.x||0,ay=a.y||a.sprite&&a.sprite.y||0,bx=b.x||b.sprite&&b.sprite.x||0,by=b.y||b.sprite&&b.sprite.y||0;return Math.sqrt((ax-bx)*(ax-bx)+(ay-by)*(ay-by));}

function angDiff(a,b){var d=Math.abs(a-b);while(d>Math.PI)d-=2*Math.PI;return Math.abs(d);}

if(typeof window.startLevel==='function'){
  var oldStart=window.startLevel;
  window.startLevel=function(){var r=oldStart.apply(this,arguments);resetBoss();return r;};
}

setInterval(function(){
  if(G.state!=='play'||G.tutorial||G.level!==5||G.bossAlive||!G.enemies||!G.enemies.length)return;
  var best=null,hp=-1;
  for(var i=0;i<G.enemies.length;i++){var e=G.enemies[i];if(!e.dead&&e.hp>hp){hp=e.hp;best=e;}}
  if(best)setBoss(best);
},400);

if(GameScene&&GameScene.prototype&&typeof GameScene.prototype.enemyAI==='function'){
  var oldAI=GameScene.prototype.enemyAI;
  GameScene.prototype.enemyAI=function(ref,dt){
    if(ref&&ref.type==='boss'){
      var now=performance.now(),s=ref.sprite||{},px=G.px||0,py=G.py||0;
      if(!ref.bossAI)ref.bossAI={lastDmg:0,lastHeal:0};
      var ex=ref.x||s.x||0,ey=ref.y||s.y||0,dx=px-ex,dy=py-ey,d=Math.sqrt(dx*dx+dy*dy);
      if(d>70){
        var sp=(ref.spd||95)*(G.lightOn?1:0.8);
        if(s.body){s.body.velocity.x=(dx/d)*sp;s.body.velocity.y=(dy/d)*sp;}
        ref.state='chase';
      }else{
        if(s.body){s.body.velocity.x=0;s.body.velocity.y=0;}
        ref.state='attack';
      }
      if(d<90&&now-ref.bossAI.lastDmg>1600){G.hp=Math.max(0,(G.hp||0)-12);G.bossHits=(G.bossHits||0)+1;ref.bossAI.lastDmg=now;if(typeof setHint==='function')setHint('吞光者撕咬了你！',1200);}
      var focus=Math.max(0,Math.min(2,G.focus||0));
      var ranges=[430,340,260],halves=[.32,.55,.85];
      var range=(ranges[focus]||260)*(G.mods&&G.mods.lightRange||1);
      var half=halves[focus]||.85;
      var los=typeof G.hasLOS==='function'?G.hasLOS(px,py,ex,ey):true;
      var aToBoss=Math.atan2(ey-py,ex-px);
      var diff=angDiff(aToBoss,G.aimAngle||0);
      var vuln=G.bossVulnUntil&&now<G.bossVulnUntil;
      if(G.lightOn&&d<range&&diff<half&&los&&!vuln){
        ref.state='absorbing';
        if(now-ref.bossAI.lastHeal>1000){
          ref.hp=Math.min(ref.maxhp||420,(ref.hp||0)+18);
          G.bossAbsorb=(G.bossAbsorb||0)+18;
          G.heat=Math.min(100,(G.heat||0)+6);
          ref.bossAI.lastHeal=now;
          if(typeof setHint==='function')setHint('吞光者在吸收光线！',800);
        }
      }else if(!G.lightOn){ref.state='blind';}
      if(vuln&&(ref.stun||0)>=1&&typeof setHint==='function')setHint('吞光者破防了，全力攻击！',800);
      bar.style.width=Math.max(0,Math.min(100,(ref.hp||0)/(ref.maxhp||420)*100))+'%';
      if((ref.hp||0)<=0){ref.dead=true;G.bossAlive=false;wrap.style.display='none';if(typeof setBanner==='function')setBanner('吞光者被击败');}
      return;
    }
    return oldAI.call(this,ref,dt);
  };
}

if(typeof window.flashBurst==='function'){
  var oldFlash=window.flashBurst;
  window.flashBurst=function(){
    var r=oldFlash.apply(this,arguments);
    window.flashCount=(window.flashCount||0)+1;
    try{
      if(G.state==='play'&&G.bossAlive&&G.boss){
        var d=dist({x:G.px,y:G.py},G.boss);
        if(d<320){G.bossVulnUntil=performance.now()+4000;G.boss.stun=(G.boss.stun||0)+1.5;if(typeof setHint==='function')setHint('闪光击破吞光者护甲！',1500);}
      }
    }catch(e){}
    return r;
  };
}

function spawnBossNow(){if(!G.enemies||!G.enemies.length)return;for(var i=0,best=null,hp=-1;i<G.enemies.length;i++){var e=G.enemies[i];if(!e.dead&&e.hp>hp){hp=e.hp;best=e;}}if(best){setBoss(best);}return best;}
resetBoss();

G.v20=G.v20||{};
Object.assign(G.v20,{spawnBossNow:spawnBossNow,get boss(){return G.boss;},resetBoss:resetBoss});
window.__v20=window.__v20||{};
Object.assign(window.__v20,{spawnBossNow:spawnBossNow,boss:G.boss,resetBoss:resetBoss});

}catch(e){console.error('v20e1',e);}
})();