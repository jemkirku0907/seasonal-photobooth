import { ThemeMusicProfile } from "@/lib/themes/types";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private isMusicPlaying = false;
  private muted = true; // Muted by default per requirements
  private stepIdx = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx?.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted: boolean, profile?: ThemeMusicProfile) {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
    } else if (profile) {
      this.startMusic(profile);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  playCountdownTick(final = false) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(final ? 880 : 587.33, now);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playShutter() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Crisp mechanical camera shutter burst (filtered noise + low thump)
    const bufferSize = ctx.sampleRate * 0.08;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  startMusic(profile: ThemeMusicProfile) {
    this.stopMusic();
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isMusicPlaying = true;
    this.stepIdx = 0;
    const intervalMs = Math.round((60 / profile.tempoBpm) * 1000);

    const playStep = () => {
      if (!this.isMusicPlaying || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const noteFreq = profile.notes[this.stepIdx % profile.notes.length];

      // Soft bell/melody voice
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = profile.waveform;
      osc.frequency.setValueAtTime(noteFreq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + intervalMs / 1000);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + intervalMs / 1000 + 0.05);

      // Warm pad chord every 4 beats
      if (this.stepIdx % 4 === 0 && profile.padChords.length > 0) {
        const chord = profile.padChords[Math.floor(this.stepIdx / 4) % profile.padChords.length];
        for (const freq of chord) {
          const padOsc = this.ctx.createOscillator();
          const padGain = this.ctx.createGain();
          padOsc.type = "sine";
          padOsc.frequency.setValueAtTime(freq, now);
          padGain.gain.setValueAtTime(0.001, now);
          padGain.gain.linearRampToValueAtTime(0.015, now + 0.4);
          padGain.gain.exponentialRampToValueAtTime(0.0008, now + (intervalMs * 3.8) / 1000);
          padOsc.connect(padGain);
          padGain.connect(this.ctx.destination);
          padOsc.start(now);
          padOsc.stop(now + (intervalMs * 4) / 1000);
        }
      }

      this.stepIdx++;
    };

    playStep();
    this.musicTimer = window.setInterval(playStep, intervalMs);
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
