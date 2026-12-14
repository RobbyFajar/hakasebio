type AudioWindow = Window & typeof globalThis & {
  webkitAudioContext?: typeof AudioContext;
};

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  if (!audioContext) {
    const AudioContextClass =
      window.AudioContext || (window as AudioWindow).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }

  if (audioContext.state === 'suspended') {
    void audioContext.resume();
  }

  return audioContext;
}

function tone(frequency: number, startOffset: number, duration: number, volume = 0.035) {
  const context = getAudioContext();
  if (!context) return;

  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime + startOffset;

  oscillator.type = 'square';
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

export function playKeyClick(kind: 'normal' | 'space' | 'enter' = 'normal') {
  const frequency = kind === 'enter' ? 720 : kind === 'space' ? 280 : 520;
  tone(frequency, 0, kind === 'enter' ? 0.09 : 0.045, 0.025);
}

export function playLineOk() {
  tone(880, 0, 0.08, 0.025);
  tone(1320, 0.09, 0.12, 0.02);
}

export function playWelcomeFanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    tone(frequency, index * 0.12, 0.22, 0.03);
  });
}
