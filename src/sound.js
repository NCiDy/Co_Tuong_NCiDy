const rand = (a, b) => a + Math.random() * (b - a);
// ---------- Am thanh ----------
export const Snd = (() => {
  let ac, out, buf, on = true;
  const init = () => {
    if (ac) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    const comp = ac.createDynamicsCompressor();
    out = ac.createGain(); out.gain.value = on ? 0.7 : 0;
    out.connect(comp); comp.connect(ac.destination);
    buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  const env = (g, t, vol, dur, atk) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
  const noise = (type, f0, f1, dur, vol, at = 0, q = 1, atk = 0.005) => {
    if (!ac) return;
    const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, vol, dur, atk); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur);
  };
  const tone = (type, f0, f1, dur, vol, at = 0, atk = 0.004) => {
    if (!ac) return;
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, vol, dur, atk); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur);
  };
  const boom = (v = 1, at = 0) => { tone('sine', 130, 28, 0.9, v, at); noise('lowpass', 1800, 60, 0.9, v * 0.8, at); };
  return {
    wake() { init(); if (ac && ac.state === 'suspended') ac.resume(); },
    set(v) { on = v; if (out) out.gain.value = v ? 0.7 : 0; },
    tock() { tone('triangle', 900, 260, 0.07, 0.5); noise('bandpass', 2400, 900, 0.05, 0.5); },
    lift() { tone('sine', 520, 780, 0.09, 0.14); },
    whoosh(d = 0.4, at = 0) { noise('bandpass', 300, 2600, d, 0.5, at, 1.5, d * 0.6); },
    crack(at = 0) { noise('highpass', 3000, 900, 0.22, 0.6, at); for (let i = 0; i < 6; i++) tone('triangle', rand(1500, 4200), 800, 0.08, 0.13, at + rand(0, 0.2)); },
    boom,
    hoof(at) { tone('sine', 220, 80, 0.09, 0.6, at); noise('bandpass', 900, 300, 0.06, 0.5, at); },
    blade(at = 0) { noise('highpass', 5200, 2600, 0.3, 0.4, at); [2637, 3951, 5274].forEach((f) => tone('sine', f, f * 0.99, 0.55, 0.09, at)); },
    thud(at = 0) { tone('sine', 190, 60, 0.13, 0.55, at); noise('bandpass', 1500, 500, 0.06, 0.4, at); },
    roar() { tone('sawtooth', 70, 125, 0.7, 0.24, 0, 0.2); tone('sawtooth', 128, 48, 1, 0.26, 0.6, 0.05); noise('bandpass', 260, 750, 1.5, 0.75, 0, 3, 0.5); },
    neigh() { for (const [d, v] of [[0, 0.16], [0.012, 0.1]]) { tone('sawtooth', 620, 1150, 0.18, v, d, 0.03); for (let i = 0; i < 6; i++) tone('sawtooth', 1120 - i * 110, 900 - i * 110, 0.09, v, d + 0.18 + i * 0.075, 0.015); } noise('bandpass', 1800, 700, 0.6, 0.12, 0.1, 2, 0.1); },
    thunder(v = 0.7) { noise('lowpass', 900, 50, 2.6, v, 0, 1, 0.03); tone('sine', 60, 26, 1.8, v * 0.7, 0.05); },
    chain() { for (let i = 0; i < 14; i++) tone('triangle', rand(1400, 3000), rand(700, 1100), 0.09, 0.13, i * 0.045); noise('highpass', 2500, 1600, 0.6, 0.12); },
    bell() { [523, 1046, 1571, 2217].forEach((f, i) => tone('sine', f, f * 0.998, 3 - i * 0.6, 0.2 / (i + 1))); },
    splash() { noise('bandpass', 1500, 500, 0.4, 0.4, 0, 1, 0.02); },
    drum() { [0, 0.16, 0.42].forEach((a, i) => { tone('sine', 150, 52, 0.45, i === 2 ? 1 : 0.6, a); noise('lowpass', 600, 100, 0.12, 0.4, a); }); },
    gong() { [98, 147.3, 221, 311, 466].forEach((f, i) => tone('sine', f, f * 0.985, 4.2 - i * 0.5, 0.26 / (1 + i * 0.4), 0, 0.02)); noise('bandpass', 1300, 260, 1.6, 0.14, 0, 1); },
  };
})();

