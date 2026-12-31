```js
const SFX = {
  shoot: [880, 0.07],
  pick: [990, 0.12],
  hurt: [140, 0.2],
  click: [660, 0.05],
  win: [784, 0.5]
};

function ensureAudio() {
  if (!window._ac) window._ac = new AudioContext();
  if (window._ac.state === "suspended") window._ac.resume();
}

function sfx(name) {
  ensureAudio();
  if (typeof G !== "undefined" && G.muted) return;
  const cfg = SFX[name];
  if (!cfg) return;
  const [freq, dur] = cfg;
  const c = window._ac;
  const o = c.createOscillator();
  const g = c.createGain();
  o.frequency.value = freq;
  o.connect(g);
  g.connect(c.destination);
  const t = c.currentTime;
  g.gain.setValueAtTime(0.1, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.start(t);
  o.stop(t + dur);
}
```