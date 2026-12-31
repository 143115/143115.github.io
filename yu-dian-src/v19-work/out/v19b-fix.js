```javascript
function hookWin(){try{if(typeof window.finishWin==='function'&&!window.finishWin.__v19b){var o=window.finishWin;var w=function(){try{o.apply(this,arguments)}catch(e){}try{if(G&&G.tutorial)return;if(!G||G.state!=='win')return;if(bOK()&&window.BGM.playWin)window.BGM.playWin()}catch(e){}};w.__v19b=true;window.finishWin=w}}catch(e){}}
```