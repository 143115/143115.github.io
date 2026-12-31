(function(){
if(window.__v21c)return;window.__v21c=true;
try{
var G=window.GameScene;
if(!G){try{var sc=window.game&&window.game.scene&&window.game.scene.getScene&&window.game.scene.getScene('GameScene');if(sc&&sc.constructor)G=sc.constructor;}catch(e){}}
if(G)window.GameScene=G;
function reclaim(){
try{
var fn=window.__v21&&window.__v21.enemyAI;
if(fn&&G&&G.prototype){if(G.prototype.enemyAI!==fn)G.prototype.enemyAI=fn;
var st=G.v20&&G.v20.v20i&&G.v20.v20i.state;
if(st){st.wrap=fn;st.orig=fn;st.busy=false;}}
document.title='余电 v21 · 只剩5%电量';
if(G)G.version='v21';
}catch(e){console.warn('v21c',e);}}
var t=window.__v21=window.__v21||{};
if(!('reclaim' in t))t.reclaim=reclaim;
if(G){var v=G.v21=G.v21||{};if(!('reclaim' in v))v.reclaim=reclaim;}
reclaim();
setInterval(reclaim,30);
}catch(e){console.warn('v21c',e);}
})();