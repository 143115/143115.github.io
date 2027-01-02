const fs=require('fs');
const code=fs.readFileSync('/home/hatch/workspace/yu-dian/v22-work/out/v22e.js','utf8');
const names=['小白','圣诞','探险家','夜行者','金机甲','猫耳','宇航员','忍者','海盗','巫师','熊猫','彩虹','霓虹幻彩','樱花祭','深海机甲','熔岩核心','极光','糖果猫耳','黄金圣诞','星云法师'];
global.SKINS=names.map(n=>({name:n,body:'#888',accent:'#888',light:'#888',icon:'x'}));
global.G={SKINS:global.SKINS,skin:1,unlocked:[0,1,2,6,7],frag:0};
global.window=global;
let usedColors=new Set();
function mkCtx(){const grad={addColorStop:(o,c)=>usedColors.add(c)};
 return new Proxy({},{get(t,p){if(p==='createLinearGradient'||p==='createRadialGradient')return()=>grad;
  if(p==='measureText')return()=>({width:10});
  if(typeof p==='string'&&!(p in t))return()=>{};
  return t[p];},set(t,p,v){t[p]=v;if(p==='fillStyle'||p==='strokeStyle')usedColors.add(v);return true;}});}
function mkCanvas(){return{width:104,height:104,getContext:()=>mkCtx()};}
global.document={createElement:(tag)=>tag==='canvas'?mkCanvas():{style:{},id:'',textContent:''},
 getElementById:()=>null,head:{appendChild(){}},documentElement:{appendChild(){}}};
global.buildWardrobe=()=>{};
let origMT=0;
global.makeTextures=function(sc){origMT++;};
global.drawSkinPreview=function(){};
eval(code);
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m));};
ok(SKINS.length===20,'20 skins');
const triples=SKINS.map(s=>s.c1+'/'+s.c2+'/'+s.accent+'/'+s.eye);
ok(new Set(triples).size===20,'20 distinct color sets: '+new Set(triples).size);
const decos=SKINS.map(s=>s.deco);
ok(new Set(decos).size===20,'20 distinct deco: '+decos.join(','));
SKINS.forEach((s,i)=>{ok(s.body===s.c1&&s.light===s.eye,'fields '+i);});
// preview uses own colors, locked too
for(let i=0;i<20;i++){for(const locked of[false,true]){
 usedColors=new Set();const cv=mkCanvas();drawSkinPreview(cv,i,locked);
 const u=[...usedColors].join(' ');
 ok(u.includes(SKINS[i].accent),'preview accent skin'+i+' locked='+locked);
 ok(u.includes(SKINS[i].eye)||i===10,'preview eye skin'+i+' locked='+locked);
}}
// makeTextures wrapper: 20 textures 40x40, distinct canvases
const tex={};const sc={textures:{exists:k=>k in tex,remove:k=>delete tex[k],addCanvas:(k,c)=>{tex[k]=c;}}};
makeTextures(sc);
ok(origMT===1,'orig makeTextures called');
ok(Object.keys(tex).filter(k=>/^player\d+$/.test(k)).length===20,'20 player textures');
ok(Object.values(tex).every(c=>c.width===40&&c.height===40),'textures 40x40');
makeTextures(sc);ok(Object.keys(tex).length===20,'second call stable');
ok(window.__v22e&&window.__v22e.skins===20,'__v22e');
console.log(`QA skins: PASS ${pass} FAIL ${fail}`);
console.log(SKINS.map((s,i)=>i+s.name+' '+s.c1+'->'+s.c2+' acc'+s.accent+' eye'+s.eye+' '+s.deco).join('\n'));
process.exit(fail?1:0);
