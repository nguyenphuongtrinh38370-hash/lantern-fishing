// All sound is synthesized with WebAudio: no audio files, nothing fetched.
// A splash, a bite plip, a reel whirr, a catch chime and coins.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let reelOsc = null;
  let reelGain = null;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const c = ensure();
    if (!c || muted) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    gain.gain.setValueAtTime(vol, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    osc.connect(gain).connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + dur);
  }

  function noise(dur, vol, lowpass) {
    const c = ensure();
    if (!c || muted) return;
    const len = Math.floor(c.sampleRate * dur);
    const buffer = c.createBuffer(1, len, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = c.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(c.destination);
    src.start();
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; if (reelOsc) this.stopReel(); return muted; },
    get muted() { return muted; },
    splash() { noise(0.35, 0.25, 900); tone(320, 0.18, 'sine', 0.12, 90); },
    plip() { tone(880, 0.12, 'sine', 0.18, 1320); },
    bite() { tone(660, 0.09, 'square', 0.12); tone(990, 0.14, 'square', 0.12, 660); },
    snap() { noise(0.2, 0.3, 2400); tone(220, 0.25, 'sawtooth', 0.15, 60); },
    escape() { tone(420, 0.4, 'sine', 0.12, 160); },
    coin() { tone(1180, 0.09, 'sine', 0.14); setTimeout(() => tone(1560, 0.16, 'sine', 0.14), 80); },
    catch() {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.16), i * 90));
    },
    buy() { tone(740, 0.1, 'triangle', 0.14); setTimeout(() => tone(988, 0.18, 'triangle', 0.14), 90); },
    startReel() {
      const c = ensure();
      if (!c || muted || reelOsc) return;
      reelOsc = c.createOscillator();
      reelGain = c.createGain();
      reelOsc.type = 'sawtooth';
      reelOsc.frequency.value = 70;
      reelGain.gain.value = 0.03;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 400;
      reelOsc.connect(filter).connect(reelGain).connect(c.destination);
      reelOsc.start();
    },
    stopReel() {
      if (reelOsc) { try { reelOsc.stop(); } catch { /* already stopped */ } reelOsc = null; reelGain = null; }
    },
  };
}
