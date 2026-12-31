if(window.GameScene){
GameScene.prototype.updateSystems=function(dt){
var p=this.player,B=setBanner,H=setHint,F=floatText,S=sfx,Q=dist,D=G.diff,M=Math,i,s,e,k,r,x,y,tp,d,ex;
if(!G.tutorial){var t=G.tide;
if(t.phase==='idle'){t.next-=dt;if(t.next<=0){t.phase='warn';t.t=6;B('断电潮');S('warn')}}
else if(t.phase==='warn'){t.t-=dt;B('断电 '+M.ceil(t.t));if(t.t<=0){t.phase='active';t.t=D.tideDur;S('tide');B('失效')}}
else{t.t-=dt;B('断电 '+M.ceil(t.t));var sh=0;for(i=0;i<G.saves.length;i++){s=G.saves[i];if(Q(p.x,p.y,s.x,s.y)<70){sh=1;break}}if(!sh)G.battery=M.max(0,G.battery-.004*dt);if(t.t<=0){t.phase='idle';t.next=D.tideNext;B('');H('电稳')}}}
G.charging=false;
var sv=this.data.saves||[];
for(i=0;i<sv.length;i++){s=sv[i];if(Q(p.x,p.y,s.x,s.y)<56){
if(!s.active){s.active=true;G.respawn={x:s.x,y:s.y};F(this,s.x,s.y,'激活','#8fb');S('save')}
if(s.uses<=0){if(!s.ht||G.time-s.ht>1.5){s.ht=G.time;H('耗尽')}}
else if(G.lightOn){if(!s.ht||G.time-s.ht>1.5){s.ht=G.time;H('关灯')}}
else{G.battery=M.min(BATT_MAX5,G.battery+.25*dt);G.hp=M.min(G.hpMax,G.hp+6*dt);G.energy=M.min(100,G.energy+20*dt);s.acc+=.25*dt;G.charging=true;tutEvent('charge');
if(s.acc>=1.5){s.acc-=1.5;s.uses--;F(this,s.x,s.y,'剩'+s.uses,'#8fb');S('charge')}
for(var j=0;j<G.enemies.length;j++){e=G.enemies[j];if(!e.dead&&Q(p.x,p.y,e.x,e.y)<820)e.alert=1}}
}}
ex=this.data.exit;d=Q(p.x,p.y,ex.x,ex.y);
if(G.tutorial&&d<90)tutEvent('exit');
if(d<74){
if(G.lightOn){G.chargeT=M.max(0,G.chargeT-dt*.5);H('关灯')}
else if(G.battery>.30){G.chargeT=M.min(1,G.chargeT+dt/5);G.battery=M.max(.30,G.battery-.26*dt);H('输电'+M.round(G.chargeT*100)+'%');if(G.chargeT>=1||G.battery<=.3005){finishWin();return}}
else H('电少');
}else G.chargeT=M.max(0,G.chargeT-dt*.5);
G.spawnT+=dt;
if(G.spawnT>=25){G.spawnT=0;if(G.items.length<8&&rand()<.3*D.dropMul){for(k=0;k<8;k++){r=choice(this.data.rooms);x=r.x+rand()*r.w;y=r.y+rand()*r.h;if(Q(p.x,p.y,x,y)>200){tp=choice(Object.keys(ITEM_DEFS));if(tp==='frag'&&rand()<.65)tp='battery';this.dropItem(x,y,tp);break}}}}
if(!G.allClearGiven){var ac=1;for(i=0;i<G.enemies.length;i++)if(!G.enemies[i].dead){ac=0;break}if(ac){G.allClearGiven=true;G.battery=M.min(BATT_MAX5,G.battery+.05);G.energy=M.min(100,G.energy+12);F(this,p.x,p.y,'清','#fe8');S('clear')}}
};
GameScene.prototype.checkPickups=function(){var p=this.player;for(var i=G.items.length-1;i>=0;i--){var it=G.items[i],sp=it.sprite;if(sp&&dist(p.x,p.y,sp.x,sp.y)<30){this.applyItemRef(it);if(sp.destroy)sp.destroy();G.items.splice(i,1)}}};
GameScene.prototype.applyItemRef=function(it){
var t=it.type,p=this.player;
if(t==='battery')G.battery=Math.min(BATT_MAX5,G.battery+.8);
else if(t==='repair')G.hp=Math.min(G.hpMax,G.hp+35);
else if(t==='core')G.energy=Math.min(100,G.energy+40);
else if(t==='shield')G.shield=1;
else if(t==='shoes')G.inv.shoes=8;
else if(t==='lamp')G.inv.lamp=Math.min(3,(G.inv.lamp||0)+1);
else if(t==='frag'){G.frag++;if(G.frag>=3){G.frag-=3;for(var i=0;i<SKINS.length;i++)if(G.unlocked.indexOf(i)<0){G.unlocked.push(i);setHint('解锁 '+SKINS[i].name);break}buildWardrobe();saveProgress()}}
else if(t==='talent')showTalentChoice(null);
var d=ITEM_DEFS[t]||{};floatText(this,p.x,p.y,d.txt||d.name||t,d.color||'#fff');sfx('pick');updateHUD();
};
}