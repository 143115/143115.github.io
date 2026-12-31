G.darkParams={on:.94,off:.985,tide:.99,glowOn:92,fanRange:[430,340,260],fanHalf:[.32,.55,.85]};
GameScene.prototype.updateDarkness=function(){
const rt=this.darkRT,p=this.player;
if(!rt||!p)return;
const cam=this.cameras.main;
if(rt.width!==cam.width||rt.height!==cam.height)rt.resize(cam.width,cam.height);
const sx=p.x-cam.scrollX,sy=p.y-cam.scrollY,T=G.tide&&G.tide.phase==='active';
let a=T?.99:G.lightOn?.94:.985;
if(G.battery<.5)a=Math.min(.995,a+.02);
rt.clear();rt.fill(0x01030a,a);
const gr=T?44:G.lightOn?92:(G.mods&&G.mods.nvR||78),gi=this.glowImg,fi=this.fanImg;
if(gi){
gi.setPosition(sx,sy).setScale(gr*2/256).setAlpha(G.lightOn?1:Math.min(1,(G.mods&&G.mods.nvA||.55)+.35));
rt.erase(gi);rt.erase(gi);rt.erase(gi);
}
let rng=0;
if(G.lightOn&&!T&&fi){
const f=G.focus||0,R=G.darkParams.fanRange[f]||G.darkParams.fanRange[0],H=G.darkParams.fanHalf[f]||G.darkParams.fanHalf[0];
rng=R*(G.mods&&G.mods.lightRange||1);
fi.setOrigin(0,.5).setPosition(sx,sy).setRotation(G.aimAngle||0).setScale(rng/500,rng/500*H).setAlpha(1);
rt.erase(fi);rt.erase(fi);rt.erase(fi);rt.erase(fi);
}
if(gi&&G.saves&&G.saves.forEach){
G.saves.forEach(s=>{
if(!(s&&(s.active||s.on||s.activated)))return;
const x=s.x-cam.scrollX,y=s.y-cam.scrollY;
if(x<-80||y<-80||x>cam.width+80||y>cam.height+80)return;
gi.setPosition(x,y).setScale(70*2/256).setAlpha(.65);
rt.erase(gi);rt.erase(gi);
});
}
G.darkAlpha=a;G.glowRadius=gr;G.fanRangeCur=G.lightOn&&!T?rng:0;
G.fanHalfCur=G.darkParams.fanHalf[G.focus||0]||G.darkParams.fanHalf[0];
if(this.aimDot)this.aimDot.setDepth(95);
};