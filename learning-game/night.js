'use strict';
// Night sounds for the home page and the game menu, made in the browser so there are no files to load.
const NIGHT_SECONDS = 12;
let nightBuffer = null;

// Two crickets, one on each side, over soft water. Ends where it starts, so it can repeat.
function makeNight(context) {
  const rate = 22050;
  const length = rate * NIGHT_SECONDS;
  const buffer = context.createBuffer(2, length, rate);
  const crickets = [
    { pitch: 4100, every: 1.5, pulses: 4, loud: 0.16, sides: [1, 0.3] },
    { pitch: 3500, every: 2.4, pulses: 3, loud: 0.11, sides: [0.25, 1] },
  ];
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side);
    // Water: noise with the sharpness taken off, rising and falling slowly.
    let slow = 0;
    let slower = 0;
    const overlap = rate;
    const water = new Float32Array(length + overlap);
    for (let i = 0; i < water.length; i++) {
      slow += 0.35 * (Math.random() * 2 - 1 - slow);
      slower += 0.08 * (slow - slower);
      water[i] = slow - slower;
    }
    for (let i = 0; i < length; i++) {
      // The end is blended into the beginning so there is no click.
      const blend = Math.min(1, i / overlap);
      const noise = water[i] * Math.sqrt(blend) + (i < overlap ? water[length + i] * Math.sqrt(1 - blend) : 0);
      const swell = 0.7 + 0.3 * Math.sin((2 * Math.PI * 2 * i) / length + side);
      data[i] = noise * swell * 0.12;
    }
    for (const { pitch, every, pulses, loud, sides } of crickets) {
      for (let at = 0.4; at < NIGHT_SECONDS - 0.5; at += every) {
        for (let p = 0; p < pulses; p++) {
          const from = Math.floor((at + p * 0.045) * rate);
          const long = Math.floor(0.03 * rate);
          for (let i = 0; i < long; i++) {
            data[from + i] += Math.sin((2 * Math.PI * pitch * i) / rate) * Math.sin((Math.PI * i) / long) ** 2 * loud * sides[side];
          }
        }
      }
    }
  }
  return buffer;
}

// Fades the night in, and returns its volume control.
function startNight(context, loud) {
  const night = context.createBufferSource();
  night.buffer = nightBuffer ??= makeNight(context);
  night.loop = true;
  const volume = context.createGain();
  volume.gain.setValueAtTime(0, context.currentTime);
  volume.gain.linearRampToValueAtTime(loud, context.currentTime + 1.5);
  night.connect(volume).connect(context.destination);
  night.start();
  return volume;
}

// A frog's "rib-bit": quick clicks, each one ringing for a moment like a small hollow throat.
function makeCroak(context) {
  const rate = 22050;
  const buffer = context.createBuffer(1, rate * 0.5, rate);
  const data = buffer.getChannelData(0);
  const calls = [
    { at: 0.02, long: 0.14, clicks: 70, low: 720, high: 1500 },
    { at: 0.21, long: 0.2, clicks: 88, low: 950, high: 1950 },
  ];
  for (const { at, long, clicks, low, high } of calls) {
    for (let t = 0; t < long; t += 1 / clicks) {
      const swell = Math.sin((Math.PI * (t + 0.01)) / (long + 0.02));
      const from = Math.floor((at + t) * rate);
      for (let i = 0; i < 0.03 * rate; i++) {
        const s = i / rate;
        data[from + i] += swell * 0.36 * Math.exp(-s * 130) * (Math.sin(2 * Math.PI * low * s) + 0.6 * Math.sin(2 * Math.PI * high * s));
      }
    }
  }
  return buffer;
}

function croak(context) {
  const frog = context.createBufferSource();
  frog.buffer = makeCroak(context);
  frog.connect(context.destination);
  frog.start();
}
