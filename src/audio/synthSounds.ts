export type SoundCue =
  | "correct"
  | "block"
  | "word"
  | "sentence"
  | "complete"
  | "purchase"
  | "wrong"
  | "button";

type OscillatorTypeName = OscillatorType;

interface ToneOptions {
  frequency: number;
  endFrequency?: number;
  duration: number;
  gain: number;
  type?: OscillatorTypeName;
  delay?: number;
}

function createContext(): AudioContext | null {
  const AudioContextClass =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioContextClass) {
    return null;
  }

  return new AudioContextClass();
}

export class SynthSoundEngine {
  private context: AudioContext | null = null;

  play(cue: SoundCue) {
    const context = this.getContext();
    if (!context) {
      return;
    }

    if (context.state === "suspended") {
      void context.resume();
    }

    switch (cue) {
      case "correct":
        this.tone({ frequency: 720, duration: 0.048, gain: 0.022, type: "sine" });
        break;
      case "block":
        this.blockPop();
        break;
      case "word":
        this.tone({ frequency: 620, endFrequency: 830, duration: 0.13, gain: 0.032 });
        this.tone({
          frequency: 980,
          duration: 0.12,
          gain: 0.018,
          delay: 0.035,
          type: "triangle",
        });
        break;
      case "sentence":
        this.tone({ frequency: 520, endFrequency: 720, duration: 0.17, gain: 0.034 });
        this.tone({
          frequency: 880,
          endFrequency: 1120,
          duration: 0.18,
          gain: 0.022,
          delay: 0.06,
          type: "triangle",
        });
        break;
      case "complete":
        this.tone({ frequency: 392, endFrequency: 588, duration: 0.34, gain: 0.034 });
        this.tone({
          frequency: 588,
          endFrequency: 880,
          duration: 0.32,
          gain: 0.028,
          delay: 0.06,
          type: "triangle",
        });
        this.tone({
          frequency: 784,
          endFrequency: 1176,
          duration: 0.42,
          gain: 0.022,
          delay: 0.14,
          type: "sine",
        });
        break;
      case "purchase":
        this.tone({ frequency: 880, endFrequency: 1180, duration: 0.16, gain: 0.032 });
        this.tone({
          frequency: 1320,
          duration: 0.12,
          gain: 0.019,
          delay: 0.08,
          type: "sine",
        });
        break;
      case "wrong":
        this.tone({
          frequency: 180,
          endFrequency: 130,
          duration: 0.095,
          gain: 0.022,
          type: "triangle",
        });
        break;
      case "button":
        this.tone({ frequency: 480, duration: 0.04, gain: 0.018, type: "sine" });
        break;
    }
  }

  private getContext() {
    if (typeof window === "undefined") {
      return null;
    }

    this.context ??= createContext();
    return this.context;
  }

  private tone(options: ToneOptions) {
    const context = this.getContext();
    if (!context) {
      return;
    }

    const start = context.currentTime + (options.delay ?? 0);
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();

    oscillator.type = options.type ?? "sine";
    oscillator.frequency.setValueAtTime(options.frequency, start);

    if (options.endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(
        options.endFrequency,
        start + options.duration,
      );
    }

    gainNode.gain.setValueAtTime(0.0001, start);
    gainNode.gain.exponentialRampToValueAtTime(options.gain, start + 0.012);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, start + options.duration);

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + options.duration + 0.03);
  }

  private blockPop() {
    const context = this.getContext();
    if (!context) {
      return;
    }

    const start = context.currentTime;
    const bufferSize = Math.floor(context.sampleRate * 0.07);
    const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
    const channel = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i += 1) {
      const fade = 1 - i / bufferSize;
      channel[i] = (Math.random() * 2 - 1) * fade * 0.085;
    }

    const noise = context.createBufferSource();
    noise.buffer = buffer;

    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 760;

    const gainNode = context.createGain();
    gainNode.gain.setValueAtTime(0.0001, start);
    gainNode.gain.exponentialRampToValueAtTime(0.024, start + 0.012);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, start + 0.07);

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(context.destination);
    noise.start(start);
    noise.stop(start + 0.08);
  }
}

export const synthSoundEngine = new SynthSoundEngine();
