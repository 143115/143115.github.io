```javascript
(function(){
if(window.__px2Wrapped)return;
window.__px2Wrapped=true;
try{
window.__pixelSprites=window.__pixelSprites||{keys:[],done:false};
var px=function(ctx,rows,pal,cell){
cell=cell||2;
for(var y=0;y<rows.length;y++){
var r=rows[y];
for(var x=0;x<r.length;x++){
var c=r[x];
if(c==='.')continue;
ctx.fillStyle=pal[c]||'#000';
ctx.fillRect(x*cell,y*cell,cell,cell);
}
}
};
var mkCanvas=function(scene,key,w,h,draw){
var cv=document.createElement('canvas');
cv.width=w;cv.height=h;
var ctx=cv.getContext('2d');
ctx.imageSmoothingEnabled=false;
draw(ctx);
if(scene.textures.exists(key))scene.textures.remove(key);
scene.textures.addCanvas(key,cv);
window.__pxKeys=window.__pxKeys||[];
if(window.__pxKeys.indexOf(key)===-1)window.__pxKeys.push(key);
if(window.__pixelSprites.keys.indexOf(key)===-1)window.__pixelSprites.keys.push(key);
};
// chest 46x38 cell2 => 23x19
var chestRows=[
'.......................',
'.BBBBBBBBBBBBBBBBBBBBB.',
'.BWWWWWWWWWWWWWWWWWWWB.',
'.BWGGGGGGGGGGGGGGGGGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGaaaaaaaaaaaaaaaGWB.',
'.BWGGGGGGGGGGGGGGGGGWB.',
'.BWWWWWWWWWWWWWWWWWWWB.',
'.BWWWWWWWWKWWKWWWWWWWB.',
'.BBBBBBBBBBBBBBBBBBBBB.',
'.DDDDDDDDDDDDDDDDDDDDD.',
'.......................'
];
var chestPal={B:'#3a1f0a',W:'#8b5a2b',G:'#ffd24a',a:'#a9713c',K:'#ffe97a',D:'#241306'};
// chestOpen 46x38
var chestOpenRows=[
'.......................',
'.BBBBBBBBBBBBBBBBBBBBB.',
'.BYYYYYYYYYYYYYYYYYYYB.',
'.BYYYYYYYYYYYYYYYYYYYB.',
'.BWWWWWWWWWWWWWWWWWWWB.',
'.BWaaaaaaaaaaaaaaaaaWB.',
'.BWaYYYYYYYYYYYYYYYaWB.',
'.BWaYYYYKKKKYYYYYYYaWB.',
'.BWaYYYKYYYYKYYYYYYaWB.',
'.BWaYYYKYYYYKYYYYYYaWB.',
'.BWaYYYYKKKKYYYYYYYaWB.',
'.BWaYYYYYYYYYYYYYYYaWB.',
'.BWaYYYYYYYYYYYYYYYaWB.',
'.BWaaaaaaaaaaaaaaaaaWB.',
'.BWWWWWWWWWWWWWWWWWWWB.',
'.BWWWWWWWWKWWKWWWWWWWB.',
'.BBBBBBBBBBBBBBBBBBBBB.',
'.DDDDDDDDDDDDDDDDDDDDD.',
'.......................'
];
var chestOpenPal={B:'#3a1f0a',W:'#8b5a2b',G:'#ffd24a',a:'#a9713c',K:'#fff7b0',Y:'#ffe066',D:'#241306'};
// save 44x56 cell2 => 22x28
var saveRows=[];
for(var i=0;i<28;i++){
var row='';
for(var j=0;j<22;j++){
if(i===0||i===27||j===0||j===21)row+='B';
else if(i===1||i===26||j===1||j===20)row+='D';
else if(i>=3&&i<=24&&j>=3&&j<=18){
if(i>=4&&i<=22&&j>=5&&j<=16){
// lightning bolt shape
var t=i-4,u=j-5;
var bolt=(t<=4&&u>=6&&u<=8)||(t>=4&&t<=6&&u>=4&&u<=8)||(t>=6&&t<=10&&u>=4&&u<=6)||(t>=10&&t<=12&&u>=2&&u<=6)||(t>=12&&t<=14&&u>=2&&u<=4);
row+=bolt?'L':(t%2===0&&u%2===0?'S':'s');
}else row+='s';
}else row+='.';
}
saveRows.push(row);
}
var savePal={B:'#0a2a2a',D:'#0d3d3d',s:'#114d4d',S:'#1a6b6b',L:'#33ffcc'};
// exit 72x88 cell2 => 36x44
var exitRows=[];
for(var i=0;i<44;i++){
var row='';
for(var j=0;j<36;j++){
if(i===0||i===43||j===0||j===35)row+='B';
else if(i===1||i===42||j===1||j===34)row+='M';
else if(i>=3&&i<=40&&j>=3&&j<=32){
if(i>=6&&i<=37&&j>=6&&j<=29){
// door panel w/ green light
var gx=j-6,gy=i-6;
if(gx>=2&&gx<=21&&gy>=2&&gy<=27){
var panel=(gx%6===0||gy%6===0)?'d':'D';
var glow=(gy>=10&&gy<=17&&gx>=8&&gx<=15&&(gy%2===0||gx%2===0))?'G':'g';
row+=(gy>=8&&gy<=19&&gx>=6&&gx<=17)?glow:panel;
}else row+='M';
}else row+='M';
}else row+='.';
}
exitRows.push(row);
}
var exitPal={B:'#0a1a0a',M:'#2a4a2a',D:'#3a6a3a',d:'#2f552f',g:'#1a7a1a',G:'#3dff3d'};
var orig=Phaser.Scene.prototype.makeTextures;
if(orig&&!orig.__px2){
var wrapped=function(){
var res=orig.apply(this,arguments);
var scene=this;
try{
mkCanvas(scene,'chest',46,38,function(ctx){px(ctx,chestRows,chestPal,2);});
mkCanvas(scene,'chestOpen',46,38,function(ctx){px(ctx,chestOpenRows,chestOpenPal,2);});
mkCanvas(scene,'save',44,56,function(ctx){px(ctx,saveRows,savePal,2);});
mkCanvas(scene,'exit',72,88,function(ctx){px(ctx,exitRows,exitPal,2);});
window.__pxDone=true;
window.__pixelSprites.done=true;
}catch(e){}
return res;
};
wrapped.__px2=true;
Phaser.Scene.prototype.makeTextures=wrapped;
}
}catch(e){}
})();
```