(function(){var P=GameScene.prototype,_u=P.update,_ac=P.aimCalc;
function sy(o,k,v){if(o&&o[k])o[k].isDown=!!v}
if(_u)P.update=function(time,delta){var k=G.keysDown||{},w=this.keysWASD||{},c=this.cursors||{};
var W=(k.W!==undefined?k.W:k.w),A=(k.A!==undefined?k.A:k.a),S=(k.S!==undefined?k.S:k.s),D=(k.D!==undefined?k.D:k.d);
sy(w,'W',W);sy(w,'A',A);sy(w,'S',S);sy(w,'D',D);
sy(c,'up',W||k.arrowup);sy(c,'down',S||k.arrowdown);sy(c,'left',A||k.arrowleft);sy(c,'right',D||k.arrowright);
return _u.call(this,time,delta)};
if(_ac)P.aimCalc=function(){if(Date.now()<(G.aimLockUntil||0)){var a=G.aimAngle||0;if(this.aimDot){this.aimDot.x=G.px+Math.cos(a)*30;this.aimDot.y=G.py+Math.sin(a)*30;this.aimDot.visible=true}return a}return _ac.apply(this,arguments)};
var _sl16=startLevel;startLevel=function(n,t){var r=_sl16(n,t);el('touchBtns').style.display='flex';el('joyBase').style.display=(('ontouchstart'in window)||navigator.maxTouchPoints>0)?'block':'none';G.keysDown={};if(window.__focusCanvas)__focusCanvas();return r};
var _ow=openWardrobe,_cw=closeWardrobe;
openWardrobe=function(){G.keysDown={};if(G.joy){G.joy.active=false;G.joy.id=null;G.joy.dx=0;G.joy.dy=0}var p=G.scene&&G.scene.player;if(p&&p.body)p.body.setVelocity(0,0);return _ow.apply(this,arguments)};
closeWardrobe=function(){var r=_cw.apply(this,arguments);if(window.__focusCanvas)__focusCanvas();return r};
})();