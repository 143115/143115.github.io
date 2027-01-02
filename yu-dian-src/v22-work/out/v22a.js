try{
if(typeof SKINS=='object'&&SKINS&&SKINS.length<20){SKINS.push(
{name:'霓虹幻彩',body:'#0d001a',accent:'#00ffee',light:'#ff2fd6',icon:'🌈',deco:'glow'},
{name:'樱花祭',body:'#fff0f5',accent:'#ff85a2',light:'#ffd6e0',icon:'🌸',deco:'sakura'},
{name:'深海机甲',body:'#0a2540',accent:'#00d4ff',light:'#8fe3ff',icon:'🤖',deco:'mecha'},
{name:'熔岩核心',body:'#2b0a00',accent:'#ff4500',light:'#ffb347',icon:'🌋',deco:'lava'},
{name:'极光',body:'#04102a',accent:'#00ff9d',light:'#b388ff',icon:'🌌',deco:'aurora'},
{name:'糖果猫耳',body:'#ffd6e7',accent:'#ff69b4',light:'#fff44f',icon:'🐱',deco:'cat'},
{name:'黄金圣诞',body:'#8b0000',accent:'#ffd700',light:'#ffffff',icon:'🎄',deco:'xmas'},
{name:'星云法师',body:'#1a0a3e',accent:'#b388ff',light:'#ffd54f',icon:'🔮',deco:'nebula'});}
var _mt22=makeTextures;
makeTextures=function(sc){try{if(typeof _mt22=='function')_mt22(sc);}catch(e){}
try{for(var i=12;i<20;i++){try{
var k='player'+i;
if(sc&&sc.textures&&sc.textures.exists&&sc.textures.exists(k))continue;
var s=SKINS[i];if(!s)continue;
var g=sc.make.graphics({x:0,y:0},false);
var B=parseInt(s.body.slice(1),16),A=parseInt(s.accent.slice(1),16),L=parseInt(s.light.slice(1),16);
g.lineStyle(3,A,0.35);g.strokeCircle(20,20,17.5);g.lineStyle(1,L,0.9);g.strokeCircle(20,20,14.5);
g.fillStyle(B,1);g.fillCircle(20,20,12);
g.fillStyle(0x000000,0.35);g.fillEllipse(20,18,15,9);
g.fillStyle(0xffffff,1);g.fillCircle(15.5,18,2.2);g.fillCircle(24.5,18,2.2);
g.fillStyle(0x14141f,1);g.fillCircle(15.5,18.4,1.1);g.fillCircle(24.5,18.4,1.1);
g.fillStyle(0xffffff,0.95);g.fillCircle(16.1,17.3,0.4);g.fillCircle(25.1,17.3,0.4);
g.lineStyle(2,A,1);g.lineBetween(20,8,20,3.5);g.fillStyle(L,1);g.fillCircle(20,3,2.6);
var d=s.deco||'';
if(d=='glow'){g.lineStyle(1.5,A,0.85);g.strokeCircle(20,20,8.5);g.lineStyle(1,L,0.5);g.strokeCircle(20,20,5);}
else if(d=='sakura'){var pc=[0xffb7c5,0xffe4ec,0xff9db8,0xffd9e2,0xffb7c5,0xffe4ec];for(var q=0;q<6;q++){var a=q*1.047;g.fillStyle(pc[q],1);g.fillCircle(20+Math.cos(a)*7.5,20+Math.sin(a)*7.5,1.9);}}
else if(d=='mecha'){g.fillStyle(A,0.95);g.fillRect(3.5,13,8,9);g.fillRect(28.5,13,8,9);g.fillStyle(0x082038,0.7);g.fillRect(5.5,15.5,4,2);g.fillRect(30.5,15.5,4,2);g.lineStyle(1.6,L,1);g.lineBetween(24,8.5,26.5,3.5);g.fillStyle(0xff3b3b,1);g.fillCircle(26.5,3.2,2);}
else if(d=='lava'){g.lineStyle(1.5,0xff6a00,0.95);g.lineBetween(12,14,18,20);g.lineBetween(18,20,14,26);g.lineBetween(23,13,21.5,20);g.lineBetween(21.5,20,27,25);g.lineStyle(1,0xffd27f,0.9);g.lineBetween(18,20,21.5,20);}
else if(d=='aurora'){var cs=[0x00ff9d,0x35c3ff,0xcf6bff];for(var q=0;q<3;q++)for(var t=0;t<10;t++){g.fillStyle(cs[q],0.9-q*0.18);g.fillCircle(6.5+t*3.1,12.5+Math.sin(t/9*3.14)*3.5-q*3,1.3);}}
else if(d=='cat'){g.fillStyle(A,1);g.fillTriangle(8.5,15,12,3.5,17,11.5);g.fillTriangle(23,11.5,28,3.5,31.5,15);g.fillStyle(L,1);g.fillTriangle(11,12.5,12.6,6.5,15.3,11);g.fillTriangle(24.7,11,27.4,6.5,29,12.5);}
else if(d=='xmas'){g.fillStyle(0xd42a2a,1);g.fillTriangle(11,12,29,12,26,3);g.fillRect(10,10.5,20,3.2);g.fillStyle(0xffffff,1);g.fillCircle(26,2.8,2.3);g.fillStyle(0xffd700,1);g.fillCircle(13,26,1.6);g.fillCircle(27,26,1.6);}
else if(d=='nebula'){g.fillStyle(0x7b2ff7,0.5);g.fillEllipse(16,22,12,8);g.fillEllipse(25,17,10,7);g.fillStyle(0xffffff,1);g.fillCircle(9,9,1);g.fillCircle(31,8,1.2);g.fillCircle(29,29,1);g.fillCircle(7,27,1.1);g.fillCircle(34,18,0.8);g.fillStyle(L,1);g.fillCircle(20,24,1.3);}
g.generateTexture(k,40,40);g.destroy();
}catch(e){}}}catch(e){}};
G.version='v22.2';
document.title='余电 V22.2 · 只剩5%电量';
window.__v22={version:'v22.2',skins:(typeof SKINS=='object'&&SKINS)?SKINS.length:0};
}catch(e){}