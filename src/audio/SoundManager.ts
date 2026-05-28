import { synthSoundEngine, type SoundCue } from "./synthSounds";

class SoundManager {
  private enabled = true;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  play(cue: SoundCue) {
    if (!this.enabled) {
      return;
    }

    synthSoundEngine.play(cue);
  }
}

export const soundManager = new SoundManager();
