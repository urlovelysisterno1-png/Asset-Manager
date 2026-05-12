let audioCtx: AudioContext | null = null;
let ringInterval: ReturnType<typeof setInterval> | null = null;
let activeNodes: (OscillatorNode | GainNode)[] = [];

function getAudioContext(): AudioContext {
  if (!audioCtx || audioCtx.state === "closed") {
    audioCtx = new AudioContext();
  }
  return audioCtx;
}

function playRingBurst(ctx: AudioContext) {
  const duration = 0.8;
  const now = ctx.currentTime;

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0, now);
  masterGain.gain.linearRampToValueAtTime(0.35, now + 0.03);
  masterGain.gain.setValueAtTime(0.35, now + duration - 0.05);
  masterGain.gain.linearRampToValueAtTime(0, now + duration);
  masterGain.connect(ctx.destination);
  activeNodes.push(masterGain);

  const frequencies = [
    { freq: 1200, type: "sine" as OscillatorType },
    { freq: 800, type: "sine" as OscillatorType },
    { freq: 1600, type: "triangle" as OscillatorType },
  ];

  frequencies.forEach(({ freq, type }, i) => {
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    if (i === 0) {
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 1.05, now + 0.1);
      osc.frequency.linearRampToValueAtTime(freq, now + 0.2);
      osc.frequency.linearRampToValueAtTime(freq * 1.05, now + 0.3);
      osc.frequency.linearRampToValueAtTime(freq, now + duration);
    }

    oscGain.gain.setValueAtTime(i === 0 ? 0.6 : i === 1 ? 0.3 : 0.15, now);

    osc.connect(oscGain);
    oscGain.connect(masterGain);

    osc.start(now);
    osc.stop(now + duration);

    activeNodes.push(osc, oscGain);
  });

  const distortion = ctx.createWaveShaper();
  const curve = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const x = (i * 2) / 256 - 1;
    curve[i] = (Math.PI + 80) * x / (Math.PI + 80 * Math.abs(x));
  }
  distortion.curve = curve;

  setTimeout(() => {
    activeNodes = activeNodes.filter(n => {
      try {
        if (n instanceof OscillatorNode) return false;
        return true;
      } catch {
        return false;
      }
    });
  }, (duration + 0.1) * 1000);
}

export function startRingtone() {
  stopRingtone();

  const ctx = getAudioContext();
  if (ctx.state === "suspended") {
    ctx.resume();
  }

  playRingBurst(ctx);

  ringInterval = setInterval(() => {
    const c = getAudioContext();
    if (c.state === "suspended") c.resume();
    playRingBurst(c);
  }, 2000);
}

export function stopRingtone() {
  if (ringInterval !== null) {
    clearInterval(ringInterval);
    ringInterval = null;
  }

  activeNodes.forEach(node => {
    try {
      if (node instanceof OscillatorNode) {
        node.stop();
      }
      node.disconnect();
    } catch {
    }
  });
  activeNodes = [];
}

export function resumeAudioContext() {
  const ctx = getAudioContext();
  if (ctx.state === "suspended") {
    ctx.resume();
  }
}
