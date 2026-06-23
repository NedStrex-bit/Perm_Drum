const SOUND_URLS = {
  hit: "/sounds/drum-hit.mp3",
  soft: "/sounds/drum-soft.mp3",
  deep: "/sounds/drum-deep.mp3",
};

let audioContext;
let masterGain;
const buffers = new Map();

export async function initAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    throw new Error("Web Audio API is not supported");
  }

  if (!audioContext) {
    audioContext = new AudioContextClass();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.72;
    masterGain.connect(audioContext.destination);
  }

  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }

  loadOptionalSamples();
}

export function isAudioReady() {
  return Boolean(audioContext && audioContext.state === "running");
}

export function playDrum(soundName = "hit") {
  if (!isAudioReady()) {
    return false;
  }

  const buffer = buffers.get(soundName);

  if (buffer) {
    const source = audioContext.createBufferSource();
    const gain = audioContext.createGain();
    source.buffer = buffer;
    gain.gain.value = soundName === "deep" ? 0.82 : 0.68;
    source.connect(gain);
    gain.connect(masterGain);
    source.start();
    return true;
  }

  playSyntheticHit(soundName);
  return true;
}

function loadOptionalSamples() {
  Object.entries(SOUND_URLS).forEach(([name, url]) => {
    if (buffers.has(name)) {
      return;
    }

    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Sound ${url} was not found`);
        }
        return response.arrayBuffer();
      })
      .then((arrayBuffer) => audioContext.decodeAudioData(arrayBuffer))
      .then((buffer) => buffers.set(name, buffer))
      .catch(() => {
        // Synthetic percussion remains the supported fallback for the MVP.
      });
  });
}

function playSyntheticHit(soundName) {
  const now = audioContext.currentTime;
  const settings = {
    hit: { base: 145, end: 62, duration: 0.18, noise: 0.06, gain: 0.95 },
    soft: { base: 210, end: 90, duration: 0.13, noise: 0.035, gain: 0.54 },
    deep: { base: 96, end: 42, duration: 0.26, noise: 0.08, gain: 1 },
  }[soundName] || { base: 145, end: 62, duration: 0.18, noise: 0.06, gain: 0.9 };

  const osc = audioContext.createOscillator();
  const oscGain = audioContext.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(settings.base, now);
  osc.frequency.exponentialRampToValueAtTime(settings.end, now + settings.duration);
  oscGain.gain.setValueAtTime(0.0001, now);
  oscGain.gain.exponentialRampToValueAtTime(settings.gain, now + 0.01);
  oscGain.gain.exponentialRampToValueAtTime(0.0001, now + settings.duration);
  osc.connect(oscGain);
  oscGain.connect(masterGain);
  osc.start(now);
  osc.stop(now + settings.duration + 0.02);

  const noiseSource = audioContext.createBufferSource();
  const noiseGain = audioContext.createGain();
  const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 0.09, audioContext.sampleRate);
  const data = noiseBuffer.getChannelData(0);

  for (let i = 0; i < data.length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  }

  noiseSource.buffer = noiseBuffer;
  noiseGain.gain.setValueAtTime(settings.noise, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  noiseSource.connect(noiseGain);
  noiseGain.connect(masterGain);
  noiseSource.start(now);
}
