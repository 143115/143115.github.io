(function(){try{
if(typeof window==='undefined')return;
if(!window.G)window.G={};
var G=window.G;
if(G._v18a)return;
G._v18a=true;

var KEEP=['talent','wardrobe','win','dead'];

function el(id){try{return document.getElementById(id);}catch(e){return null;}}

function isTutorialOpen(){
  try{
    var t=el('tutorial');
    if(!t)return false;
    var cs=getComputedStyle(t);
    return cs.display!=='none'&&cs.visibility!=='hidden';
  }catch(e){return false;}
}

/* ---- A1: 包装 updateDarkness，防止遮罩被清空 ---- */
try{
  if(window.GameScene&&GameScene.prototype&&GameScene.prototype.updateDarkness&&!GameScene.prototype.updateDarkness.__v18a){
    var origUD=GameScene.prototype.updateDarkness;
    var wrapped=function(){
      try{
        var st=G.state;
        var tutOpen=isTutorialOpen();
        var keep=(KEEP.indexOf(st)>=0)||(tutOpen&&st!=='menu');
        var hasPlayer=!!(this&&this.player)||G.px!=null||G.py!=null;
        var hasScene=!!G.scene;
        if(keep&&st!=='menu'&&hasScene&&hasPlayer){
          var prev=G.state;
          G.state='play';
          try{
            return origUD.apply(this,arguments);
          }finally{
            G.state=prev;
          }
        }
        return origUD.apply(this,arguments);
      }catch(e){
        try{
          if(G.state)G.state=G.state;
          return origUD.apply(this,arguments);
        }catch(_){return undefined;}
      }
    };
    wrapped.__v18a=true;
    GameScene.prototype.updateDarkness=wrapped;
  }
}catch(e){}

/* ---- A2: 强制层级与背景 ---- */
function forceDarkStyles(){
  try{
    var dc=el('darkCanvas');
    if(dc&&dc.style){
      dc.style.zIndex='10';
      dc.style.display='block';
      dc.style.visibility='visible';
      try{dc.style.position='fixed';}catch(e){}
    }
    var ovs=document.querySelectorAll('.overlay');
    for(var i=0;i<ovs.length;i++){
      var ov=ovs[i];
      if(!ov||!ov.style)continue;
      if(ov.id==='tutorial'){
        ov.style.zIndex='35';
        ov.style.background='rgba(2,5,10,.78)';
        ov.style.backgroundColor='rgba(2,5,10,.78)';
      }else{
        ov.style.zIndex='40';
        ov.style.background='rgba(2,5,10,.78)';
        ov.style.backgroundColor='rgba(2,5,10,.78)';
      }
    }
  }catch(e){}
}

function markKeep(){
  try{
    forceDarkStyles();
    G.darkOverlayKept=true;
    G.darkOverlayState=G.state;
  }catch(e){}
}

/* ---- 包装全局 overlay 打开函数 ---- */
function wrapGlobal(name){
  try{
    var f=window[name];
    if(typeof f==='function'&&!f.__v18a){
      var w=function(){
        var r;
        try{r=f.apply(this,arguments);}finally{}
        try{markKeep();}catch(e){}
        try{setTimeout(markKeep,0);}catch(e){}
        try{setTimeout(markKeep,120);}catch(e){}
        return r;
      };
      w.__v18a=true;
      window[name]=w;
    }
  }catch(e){}
}
wrapGlobal('showTalentChoice');
wrapGlobal('openWardrobe');
wrapGlobal('showResult');

try{forceDarkStyles();}catch(e){}
try{setTimeout(markKeep,300);}catch(e){}

/* ---- A3: QA 检查 ---- */
function readZ(id){
  try{
    var e2=el(id);
    if(!e2)return null;
    var cs=getComputedStyle(e2);
    var v=parseInt(cs.zIndex,10);
    if(isNaN(v))v=parseInt(e2.style.zIndex,10);
    return isNaN(v)?null:v;
  }catch(e){return null;}
}
window.__darkOverlayCheck=function(){
  try{
    var dc=el('darkCanvas');
    var darkVisible=false;
    if(dc){
      var cs=getComputedStyle(dc);
      darkVisible=(cs.display!=='none')&&(cs.visibility!=='hidden');
    }
    return {
      darkVisible:darkVisible,
      darkZ:readZ('darkCanvas'),
      talentZ:readZ('talent'),
      wardrobeZ:readZ('wardrobe'),
      resultZ:readZ('result'),
      tutorialZ:readZ('tutorial'),
      state:G.state,
      kept:!!G.darkOverlayKept
    };
  }catch(e){
    return {error:String(e)};
  }
};
}catch(e){if(window.G)window.G._v18a=window.G._v18a||true;}
})();