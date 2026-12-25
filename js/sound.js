// Dosyasız ses efektleri (WebAudio)
let ac = null, on = true;
export const setSound = v => { on = v; };
export const unlock = () => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch {} };
function note(f, t, d, type = 'sine', v = .12, to = f) { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .008); g.gain.exponentialRampToValueAtTime(.0008, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d + .02); }
const FX = {
  coin() { note(988, 0, .08, 'square', .035); note(1319, .07, .22, 'square', .035); },
  tap() { note(520, 0, .07, 'triangle', .1, 760); },
  buy() { note(392, 0, .1, 'triangle', .12); note(587, .07, .16, 'triangle', .12); },
  build() { for (let i = 0; i < 3; i++) note(150 - i * 14, i * .13, .12, 'square', .06, 70); [523, 659, 784, 1047].forEach((f, i) => note(f, .42 + i * .08, .25, 'triangle', .1)); },
  star() { [659, 784, 988, 1319, 1568].forEach((f, i) => note(f, i * .07, .35, 'triangle', .09)); },
  thunder() { const n = ac.sampleRate * 2.2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let q = 0; for (let i = 0; i < n; i++) { q = q * .985 + (Math.random() * 2 - 1) * .06; d[i] = q * Math.min(1, i / 900) * Math.exp(-i / n * 4.5); } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = .55; s.connect(g).connect(ac.destination); s.start(ac.currentTime + .5); },
  no() { note(190, 0, .14, 'sawtooth', .05, 130); },
};
export const play = k => { if (on && ac && ac.state === 'running') try { FX[k](); } catch {} };
