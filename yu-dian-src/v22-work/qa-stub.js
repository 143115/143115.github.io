const fs = require('fs');
const { JSDOM } = require('/home/hatch/workspace/tools/game-frameworks/node_modules/jsdom');
const html = fs.readFileSync('/home/hatch/workspace/your_files/yu-dian/yu-dian-v22.2.html', 'utf8');

function canvasStub(window) {
  const grad = { addColorStop() {} };
  const ctx = new Proxy({}, {
    get(t, p) {
      if (p === 'canvas') return t._c || null;
      if (p === 'measureText') return () => ({ width: 10 });
      if (p === 'createRadialGradient' || p === 'createLinearGradient' || p === 'createPattern') return () => grad;
      if (p === 'getImageData') return (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)), width: w, height: h });
      if (p === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h });
      if (typeof p === 'string' && !(p in t)) return () => {};
      return t[p];
    },
    set(t, p, v) { t[p] = v; return true; }
  });
  window.HTMLCanvasElement.prototype.getContext = function (type) { if (type && type !== '2d') return null; ctx._c = this; return ctx; };
  window.HTMLCanvasElement.prototype.toDataURL = () => 'data:,';
  window.matchMedia = window.matchMedia || (q => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
  window.HTMLElement.prototype.getBoundingClientRect=function(){return{width:window.innerWidth,height:window.innerHeight,top:0,left:0,right:window.innerWidth,bottom:window.innerHeight,x:0,y:0}};
Object.defineProperty(window.HTMLElement.prototype,'clientWidth',{get(){return window.innerWidth}});
Object.defineProperty(window.HTMLElement.prototype,'clientHeight',{get(){return window.innerHeight}});
window.Image=class{constructor(){this.width=32;this.height=32}set src(v){this._src=v;setTimeout(()=>{this.onload&&this.onload()},0)}get src(){return this._src}};
window.__audioStats={osc:0,gain:0,filter:0,started:0};
  const mkParam=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
  window.AudioContext = class { constructor() { this.state='suspended'; this.currentTime=0; this.destination={}; }
    createOscillator(){ window.__audioStats.osc++; return {connect(){},disconnect(){},start(){window.__audioStats.started++},stop(){},frequency:mkParam(),detune:mkParam(),type:''}; }
    createGain(){ window.__audioStats.gain++; return {connect(){},disconnect(){},gain:mkParam()}; }
    createBiquadFilter(){ window.__audioStats.filter++; return {connect(){},disconnect(){},frequency:mkParam(),Q:mkParam(),type:''}; }
    createDynamicsCompressor(){ return {connect(){},threshold:mkParam(),ratio:mkParam()}; }
    resume(){ this.state='running'; return Promise.resolve(); }
    suspend(){ this.state='suspended'; return Promise.resolve(); }
    createBuffer(){return{}} decodeAudioData(){return Promise.resolve({})} };
  window.webkitAudioContext = window.AudioContext; window.focus = () => {};
  window.CanvasRenderingContext2D = class {};
  window.Path2D = class { moveTo(){} lineTo(){} arc(){} rect(){} closePath(){} };
  window.ImageData = class { constructor(w,h){ this.width=w; this.height=h; this.data=new Uint8ClampedArray(w*h*4); } };
}

module.exports={canvasStub};
