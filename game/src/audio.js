// Procedural Web Audio coastal ambience, maritime foley, and character dialogue voice blips.

export function createAudio() {
  let ctx = null, master = null, noiseBuf = null, amb = false, muted = false, lastBlip = 0;

  function ensure() {
    if (ctx) return ctx;
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.42;
      master.connect(ctx.destination);
      const len = ctx.sampleRate * 2;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0, last = 0; i < len; i++) {
        last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04;
        d[i] = last * 3.2;
      }
    } catch { ctx = null; }
    return ctx;
  }

  function startAmbience() {
    if (amb || !ctx || !master || !noiseBuf) return;
    amb = true;
    try {
      const surf = ctx.createBufferSource();
      surf.buffer = noiseBuf;
      surf.loop = true;
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 340;
      const sg = ctx.createGain();
      sg.gain.value = 0.14;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.13;
      const ld = ctx.createGain();
      ld.gain.value = 0.08;
      lfo.connect(ld);
      ld.connect(sg.gain);
      surf.connect(filt);
      filt.connect(sg);
      sg.connect(master);
      surf.start();
      lfo.start();

      const wind = ctx.createOscillator();
      wind.frequency.value = 82.4;
      const wg = ctx.createGain();
      wg.gain.value = 0.024;
      wind.connect(wg);
      wg.connect(master);
      wind.start();
    } catch {}
  }

  function unlock() {
    const c = ensure();
    if (!c) return;
    if (c.state === 'suspended') c.resume().then(startAmbience).catch(() => {});
    else startAmbience();
  }

  function setMuted(v) {
    muted = Boolean(v);
    if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.42, ctx.currentTime, 0.03);
  }

  function tone(f0, dur, type = 'sine', vol = 0.14, f1 = f0, delay = 0) {
    if (!ctx || !master || muted || ctx.state !== 'running') return;
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.015, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function burst(dur, freq, q, vol = 0.12, delay = 0) {
    if (!ctx || !master || !noiseBuf || muted || ctx.state !== 'running') return;
    const t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf;
    f.type = 'bandpass';
    f.frequency.setValueAtTime(freq, t);
    f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(master);
    s.start(t);
    s.stop(t + dur + 0.02);
  }

  function play(name) {
    if (!ctx || muted || ctx.state !== 'running') return;
    if (name === 'step') { tone(115 + Math.random() * 25, 0.06, 'triangle', 0.06, 62); burst(0.05, 420, 1.5, 0.045); }
    else if (name === 'bell') { tone(392, 2.2, 'sine', 0.22); tone(784, 1.4, 'sine', 0.11); tone(1046.5, 1.0, 'triangle', 0.08); tone(1568, 0.6, 'sine', 0.05); }
    else if (name === 'pickup' || name === 'paper') { burst(0.09, 1400, 1.2, 0.09); tone(440, 0.11, 'triangle', 0.1, 587); tone(659, 0.16, 'sine', 0.09, 659, 0.07); }
    else if (name === 'oil') { burst(0.22, 2600, 3.2, 0.15); tone(220, 0.25, 'sawtooth', 0.06, 360, 0.08); tone(480, 0.14, 'triangle', 0.08, 410, 0.22); }
    else if (name === 'dial') { tone(520, 0.055, 'triangle', 0.11, 310); tone(880, 0.04, 'sine', 0.06, 740, 0.025); }
    else if (name === 'door') { tone(140, 0.14, 'triangle', 0.12, 84); burst(0.14, 340, 1.4, 0.1, 0.04); }
    else if (name === 'gull') { tone(1080, 0.14, 'sine', 0.12, 1380); tone(1320, 0.2, 'sine', 0.1, 860, 0.13); }
    else if (name === 'clock') { tone(840, 0.06, 'triangle', 0.1); tone(1120, 0.08, 'sine', 0.09, 1120, 0.07); }
    else if (name === 'talk') tone(240, 0.08, 'triangle', 0.07, 290);
    else if (name === 'click') tone(640, 0.04, 'triangle', 0.08, 480);
    else if (name === 'error') { tone(175, 0.16, 'sawtooth', 0.09, 125); tone(140, 0.18, 'triangle', 0.09, 110, 0.11); }
    else if (name === 'beacon') [261.6, 329.6, 392, 493.9, 587.3, 784].forEach((f, i) => tone(f, 2.2 - i * 0.14, i % 2 ? 'sine' : 'triangle', 0.11, f * 1.003, i * 0.09));
  }

  function playVoiceBlip(portrait) {
    if (!ctx || muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (now - lastBlip < 0.058) return;
    lastBlip = now;
    if (portrait === 'barnaby') tone(132 + Math.random() * 34, 0.045, 'sawtooth', 0.042, 118);
    else if (portrait === 'sable') tone(740 + Math.random() * 140, 0.036, 'triangle', 0.045, 920);
    else if (portrait === 'pip') tone(980 + Math.random() * 180, 0.04, 'sine', 0.04, 1180);
    else tone(340 + Math.random() * 64, 0.042, 'triangle', 0.042, 370);
  }

  function flushQueue(state) {
    while (state.soundQueue.length) play(state.soundQueue.shift());
  }

  return { unlock, setMuted, play, playVoiceBlip, flushQueue };
}
