(function(){try{
var PAL={cyan:174,orange:38,red:352,gold:45};
window.__fxPalette=PAL;
var W=[[PAL.cyan,0.55],[PAL.orange,0.25],[PAL.red,0.12],[PAL.gold,0.08]];
function wrap(h){return ((h%360)+360)%360;}
function jit(){return Math.random()*20-10;}
function keep(h){return (h>=160&&h<=195)||(h>=22&&h<=58)||(h>=338&&h<=360)||(h>=0&&h<=12);}
function pick(){var r=Math.random(),a=0;for(var i=0;i<W.length;i++){a+=W[i][1];if(r<=a)return wrap(W[i][0]+jit());}return PAL.cyan;}
if(!window.__fxPalScan){window.__fxPalScan=setInterval(function(){try{
var ps=window.__fxParts;if(!ps||!ps.length)return;
for(var i=0;i<ps.length;i++){var p=ps[i];if(!p||p.__pal)continue;p.__pal=1;
var h=(typeof p.hue==='number')?wrap(p.hue):PAL.cyan;
p.hue=keep(h)?h:(Math.random()<0.8?pick():h);
if(p.color&&p.hue!==h){try{p.color='';}catch(e){}}
}
}catch(e){}},40);}
function menuVisible(){try{
var el=document.querySelector('#menu,.menu,#mainMenu,[data-menu],.main-menu');
if(!el)return false;var s=window.getComputedStyle(el);
return s.display!=='none'&&s.visibility!=='hidden'&&parseFloat(s.opacity||'1')>0.05&&el.getClientRects().length>0;
}catch(e){return false;}}
function pos(menu){var w=window.innerWidth,h=window.innerHeight;
if(menu)return{x:Math.random()*w,y:Math.random()*h};
return{x:w*0.5+(Math.random()-0.5)*w*0.34,y:h*0.5+(Math.random()-0.5)*h*0.3};}
function fire(hue,p){try{
if(typeof window.__fxBurst!=='function')return;
var q=pos(p);
window.__fxBurst({n:10,x:q.x,y:q.y,hue:hue,speed:260,size:2,types:['spark','dot']});
}catch(e){}}
if(!window.__fxSpark){window.__fxSpark=setInterval(function(){try{
if(typeof window.__fxLevel!=='function')return;
var lv=window.__fxLevel();if(!(lv>0))return;
var m=menuVisible();
fire(PAL.cyan,m);
if(lv>2&&Math.random()<0.35){try{
var w=window.innerWidth,h=window.innerHeight,x=w*0.5+(Math.random()-0.5)*w*(m?0.9:0.22);
var y=h*0.5+(Math.random()-0.5)*h*(m?0.9:0.22);
if(typeof window.__fxBurst==='function'){
window.__fxBurst({n:10,x:m?Math.random()*w:x,y:m?Math.random()*h:y,hue:PAL.orange,speed:260,size:2,types:['spark','dot']});}
}catch(e){}}
}catch(e){}},900);}
}catch(e){}})();