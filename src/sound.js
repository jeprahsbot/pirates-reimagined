// Small sounds made on the spot: no files.
let audio = null; const on = () => document.getElementById('sound')?.checked ?? true;
export function sound(kind, vol = 1) {
  if (!on()) return; try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); const t = audio.currentTime, out = audio.createGain(); out.connect(audio.destination);
    const ring = (f, len, v, type = 'triangle') => { const o = audio.createOscillator(), g = audio.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.96, t + len); g.gain.setValueAtTime(v * vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); };
    const hiss = (len, freq, v) => { const n = audio.sampleRate * len, b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8; g.gain.value = v * vol; s.connect(f).connect(g).connect(out); s.start(t); };
    if (kind === 'clash') { const f = 1900 + Math.random() * 700; ring(f, 0.35, 0.05); ring(f * 1.51, 0.25, 0.035); ring(f * 2.27, 0.16, 0.025, 'square'); hiss(0.05, 4000, 0.15); }
    if (kind === 'hit') { hiss(0.12, 500, 0.4); ring(140, 0.12, 0.08); }
    if (kind === 'step') hiss(0.06, 320, 0.09);
    if (kind === 'glass') { hiss(0.25, 5200, 0.3); ring(3100, 0.2, 0.03); ring(4300, 0.15, 0.025); }
    if (kind === 'alarm') { ring(620, 0.9, 0.09); ring(931, 0.7, 0.05); }
    if (kind === 'huh') { ring(210, 0.16, 0.05, 'sawtooth'); }
    if (kind === 'thunder') { hiss(1.9, 90, 0.9); hiss(0.5, 210, 0.4); }
    if (kind === 'bell') { ring(1180, 0.9, 0.06); ring(1770, 0.6, 0.03); }
    if (kind === 'lock') hiss(0.03, 2600, 0.2);
    if (kind === 'coin') { ring(2600, 0.3, 0.04); ring(3900, 0.25, 0.03); }
  } catch { /* no sound on this device */ }
}
