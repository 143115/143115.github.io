try{
drawSkinPreview=function(cv,i,locked){try{
var ctx=cv.getContext('2d'),W=cv.width,H=cv.height,s=SKINS[i]||{},c1=s.c1||'#7ec8ff',c2=s.c2||'#3a7bd5',ac=s.accent||'#8cf',cx=W/2,cy=H*0.56,r=W*0.28;
ctx.clearRect(0,0,W,H);
var g=ctx.createRadialGradient(cx,cy,r*0.2,cx,cy,W*0.55);g.addColorStop(0,ac);g.addColorStop(1,'rgba(0,0,0,0)');
ctx.save();ctx.globalAlpha=0.4;ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,W*0.55,0,7);ctx.fill();ctx.restore();
function rp(x,y,w,h,rd){ctx.beginPath();ctx.moveTo(x+rd,y);ctx.arcTo(x+w,y,x+w,y+h,rd);ctx.arcTo(x+w,y+h,x,y+h,rd);ctx.arcTo(x,y+h,x,y,rd);ctx.arcTo(x,y,x+w,y,rd);ctx.closePath();}
var bw=r*2.1,bh=r*1.7,bx=cx-bw/2,by=cy-bh/2,rr=r*0.4;
var bg=ctx.createLinearGradient(bx,by,bx,by+bh);bg.addColorStop(0,c1);bg.addColorStop(1,c2);
rp(bx,by,bw,bh,rr);ctx.fillStyle=bg;ctx.fill();
ctx.save();rp(bx,by,bw,bh,rr);ctx.clip();
var hg=ctx.createLinearGradient(bx,by,bx+bw,by+bh*0.6);hg.addColorStop(0,'rgba(255,255,255,.5)');hg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=hg;ctx.fillRect(bx,by,bw,bh*0.6);
var mw=bw*0.66,mh=bh*0.44,mx=cx-mw/2,my=cy-bh*0.26;
ctx.fillStyle='rgba(10,16,30,.85)';rp(mx,my,mw,mh,mh*0.5);ctx.fill();
ctx.shadowColor='#aef';ctx.shadowBlur=r*0.35;ctx.fillStyle='#e8f8ff';
var ey=my+mh*0.52,er=r*0.09;
ctx.beginPath();ctx.arc(cx-mw*0.22,ey,er,0,7);ctx.fill();ctx.beginPath();ctx.arc(cx+mw*0.22,ey,er,0,7);ctx.fill();ctx.restore();ctx.shadowBlur=0;
ctx.strokeStyle='rgba(170,225,255,.85)';ctx.lineWidth=Math.max(1,W*0.012);ctx.beginPath();ctx.moveTo(cx-mw*0.18,my+mh*0.88);ctx.lineTo(cx+mw*0.18,my+mh*0.88);ctx.stroke();
ctx.strokeStyle=ac;ctx.lineWidth=Math.max(1.5,W*0.02);ctx.beginPath();ctx.moveTo(cx,by);ctx.lineTo(cx,by-r*0.5);ctx.stroke();
ctx.shadowColor=ac;ctx.shadowBlur=r*0.4;ctx.fillStyle=ac;ctx.beginPath();ctx.arc(cx,by-r*0.65,r*0.11,0,7);ctx.fill();ctx.shadowBlur=0;
var d=s.deco||'';
if(d==='cat'){ctx.fillStyle=c1;ctx.beginPath();ctx.moveTo(bx+bw*0.12,by+3);ctx.lineTo(bx+bw*0.02,by-r*0.6);ctx.lineTo(bx+bw*0.4,by-r*0.06);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(bx+bw*0.88,by+3);ctx.lineTo(bx+bw*0.98,by-r*0.6);ctx.lineTo(bx+bw*0.6,by-r*0.06);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(255,150,190,.85)';ctx.beginPath();ctx.moveTo(bx+bw*0.12,by);ctx.lineTo(bx+bw*0.07,by-r*0.3);ctx.lineTo(bx+bw*0.26,by-r*0.1);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(bx+bw*0.88,by);ctx.lineTo(bx+bw*0.93,by-r*0.3);ctx.lineTo(bx+bw*0.74,by-r*0.1);ctx.closePath();ctx.fill();}
else if(d==='xmas'){ctx.fillStyle='#e34';ctx.beginPath();ctx.moveTo(bx+bw*0.1,by+2);ctx.quadraticCurveTo(cx-r*0.3,by-r*1.4,cx+r*0.55,by-r*1.05);ctx.lineTo(bx+bw*0.78,by+2);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';rp(bx+bw*0.02,by-r*0.3,bw*0.84,r*0.3,r*0.15);ctx.fill();ctx.beginPath();ctx.arc(cx+r*0.58,by-r*1.1,r*0.13,0,7);ctx.fill();}
else if(d==='sakura'){for(var k=0;k<5;k++){var a=-Math.PI/2+k*1.2566;ctx.fillStyle='rgba(255,165,200,.9)';ctx.beginPath();ctx.ellipse(cx+Math.cos(a)*r*0.16,by-r*0.35+Math.sin(a)*r*0.16,r*0.13,r*0.06,a,0,7);ctx.fill();}ctx.fillStyle='#ffd45e';ctx.beginPath();ctx.arc(cx,by-r*0.35,r*0.06,0,7);ctx.fill();for(k=0;k<3;k++){ctx.fillStyle='rgba(255,180,210,.55)';ctx.beginPath();ctx.ellipse(bx-6+k*(bw+12),by-r*0.15-k*r*0.25,r*0.08,r*0.04,k,0,7);ctx.fill();}}
else if(d==='nebula'){for(var k2=0;k2<14;k2++){var a2=k2*2.4+i,rd2=r*(0.5+((k2*37)%45)/50);ctx.fillStyle='rgba(255,255,255,'+(0.35+((k2*13)%55)/100)+')';ctx.beginPath();ctx.arc(cx+Math.cos(a2)*rd2,cy+Math.sin(a2)*rd2*0.85,r*0.025+(k2%3)*r*0.015,0,7);ctx.fill();}}
else if(d==='lava'){ctx.save();rp(bx,by,bw,bh,rr);ctx.clip();ctx.shadowColor='#f80';ctx.shadowBlur=r*0.3;ctx.strokeStyle='#fa3';ctx.lineWidth=Math.max(1.5,W*0.02);for(var k3=0;k3<4;k3++){var lx=bx+bw*(0.18+k3*0.22);ctx.beginPath();ctx.moveTo(lx,by+bh*0.22);ctx.lineTo(lx-bw*0.06,by+bh*0.55);ctx.lineTo(lx+bw*0.05,by+bh*0.9);ctx.stroke();}ctx.restore();ctx.shadowBlur=0;}
else if(d==='aurora'){var cs=['rgba(110,255,190,.7)','rgba(130,180,255,.65)','rgba(200,140,255,.6)'];for(var k4=0;k4<3;k4++){ctx.strokeStyle=cs[k4];ctx.lineWidth=Math.max(1.5,W*0.022);ctx.beginPath();ctx.arc(cx,by+bh*0.5,r*(1.05+k4*0.15),-Math.PI*0.85,-Math.PI*0.15);ctx.stroke();}}
else if(d==='mecha'){ctx.fillStyle='#8fa0b4';ctx.fillRect(bx-r*0.34,by+bh*0.12,r*0.36,bh*0.62);ctx.fillRect(bx+bw-r*0.02,by+bh*0.12,r*0.36,bh*0.62);ctx.fillStyle='#cfe0f2';ctx.fillRect(bx-r*0.26,by+bh*0.24,r*0.2,r*0.16);ctx.fillRect(bx+bw+r*0.06,by+bh*0.24,r*0.2,r*0.16);}
else if(d==='glow'){ctx.shadowColor=ac;ctx.shadowBlur=r*0.5;ctx.strokeStyle=ac;ctx.lineWidth=Math.max(2,W*0.025);ctx.beginPath();ctx.arc(cx,cy,r*1.22,0,7);ctx.stroke();ctx.shadowBlur=0;}
else{ctx.save();ctx.globalAlpha=0.35;ctx.strokeStyle=ac;ctx.lineWidth=Math.max(1.5,W*0.018);ctx.beginPath();ctx.arc(cx,cy,r*1.22,0,7);ctx.stroke();ctx.restore();}
if(locked){ctx.fillStyle='rgba(8,12,24,.62)';ctx.fillRect(0,0,W,H);ctx.font=(W*0.36)+'px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('🔒',cx,cy);}
}catch(e){}};
buildWardrobe=function(){try{
var grid=el('wardrobeGrid');if(!grid)return;grid.innerHTML='';
var ft=el('fragTxt');if(ft)ft.textContent='🔩 碎片 x'+G.frag+' · 已解锁 '+(G.unlocked||[]).length+'/20';
for(var i=0;i<20;i++)(function(i){
try{
var sk=SKINS[i]||{},ul=(G.unlocked||[]).indexOf(i)>=0,on=G.skin===i;
var b=document.createElement('button');b.className='skinBtn'+(on?' on':'')+(ul?'':' lock');
var cv=document.createElement('canvas');cv.width=104;cv.height=104;
var nm=document.createElement('div');nm.className='nm';nm.textContent=(sk.icon||'🤖')+' '+(sk.name||'皮肤'+(i+1));
var t=i<6?0:i<12?1:i<17?2:3;
var rar=document.createElement('div');rar.className='rar rar'+t;rar.textContent=['普通','稀有','史诗','传说'][t];
b.appendChild(cv);b.appendChild(nm);b.appendChild(rar);
if(on){var u=document.createElement('div');u.className='use';u.textContent='使用中';b.appendChild(u);}
else if(!ul){var lk=document.createElement('div');lk.className='lk';lk.textContent='🔒 3碎片解锁';b.appendChild(lk);}
drawSkinPreview(cv,i,!ul);
b.onclick=function(){try{
if((G.unlocked||[]).indexOf(i)>=0){G.skin=i;saveProgress();buildWardrobe();drawSkinPreview(el('skinPreview'),i,false);var ms=el('menuSkinName');if(ms)ms.textContent=(sk.icon||'🤖')+' '+(sk.name||'');try{if(G.scene&&G.scene.player)G.scene.player.setTexture('player'+i);}catch(e){}}
else setHint('碎片不足，解锁「'+(sk.name||'皮肤')+'」需要 3 碎片');
}catch(e){}};
grid.appendChild(b);
}catch(e){}})(i);
}catch(e){}}
}catch(e){}