if(window.Phaser){
function makeTextures(scene){
if(scene.textures.exists('wall'))return;
var g=scene.make.graphics({x:0,y:0},false);
function hx(c){if(typeof c==='number')return c;try{return Phaser.Display.Color.HexStringToColor(c||'#ffffff').color;}catch(e){return 0xffffff;}}
function clear(){g.clear();}
function gen(k