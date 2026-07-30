import type { SoundEvent } from "./types";

type SubtitleHandler = (event: SoundEvent) => void;

export class AudioEngine {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private volume = 0.7;
  private subtitles = true;
  private subtitleHandler: SubtitleHandler | null = null;
  private lastAmbient = 0;
  private ambientStep = 0;

  configure(volume: number, subtitles: boolean): void {
    this.volume = Math.max(0, Math.min(1, volume));
    this.subtitles = subtitles;
    if (this.master) this.master.gain.value = this.volume * 0.34;
  }

  onSubtitle(handler: SubtitleHandler): void {
    this.subtitleHandler = handler;
  }

  resume(): void {
    if (!this.context) {
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.volume * 0.34;
      this.master.connect(this.context.destination);
    }
    void this.context.resume();
  }

  play(event: SoundEvent): void {
    this.resume();
    if (this.subtitles) this.subtitleHandler?.(event);
    if (!this.context || !this.master || this.volume <= 0) return;
    const now = this.context.currentTime;
    switch (event.category) {
      case "break":
        this.noiseBurst(now, 0.08, 340, 0.12);
        this.tone(now, 120, 0.07, "square", 0.09, 70);
        break;
      case "place":
        this.tone(now, 145, 0.08, "triangle", 0.12, 105);
        break;
      case "hit":
        this.noiseBurst(now, 0.1, 160, 0.18);
        this.tone(now, 82, 0.11, "sawtooth", 0.1, 50);
        break;
      case "step":
        this.noiseBurst(now, 0.035, 240, 0.05);
        break;
      case "ui":
        this.tone(now, 510, 0.045, "sine", 0.05, 670);
        break;
      case "ambient":
        this.tone(now, 180, 0.7, "sine", 0.025, 120);
        break;
    }
  }

  updateAmbient(elapsed: number, rootFrequency: number, isNight: boolean): void {
    if (!this.context || elapsed - this.lastAmbient < (isNight ? 3.6 : 4.8) || this.volume <= 0) return;
    this.lastAmbient = elapsed;
    const scale = isNight ? [1, 1.2, 1.5, 1.8, 1.35] : [1, 1.25, 1.5, 2, 1.5, 1.25];
    const note = rootFrequency * scale[this.ambientStep % scale.length];
    this.ambientStep += 1;
    const now = this.context.currentTime;
    this.tone(now, note, 1.8, "sine", 0.018, note * 0.997);
    this.tone(now + 0.06, note / 2, 2.1, "triangle", 0.009, note / 2);
  }

  private tone(time: number, frequency: number, duration: number, type: OscillatorType, gain: number, endFrequency: number): void {
    if (!this.context || !this.master) return;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, time);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), time + duration);
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.exponentialRampToValueAtTime(gain, time + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    oscillator.connect(envelope);
    envelope.connect(this.master);
    oscillator.start(time);
    oscillator.stop(time + duration + 0.02);
  }

  private noiseBurst(time: number, duration: number, cutoff: number, gain: number): void {
    if (!this.context || !this.master) return;
    const length = Math.max(1, Math.floor(this.context.sampleRate * duration));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const envelope = this.context.createGain();
    filter.type = "lowpass";
    filter.frequency.value = cutoff;
    envelope.gain.setValueAtTime(gain, time);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    source.buffer = buffer;
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(this.master);
    source.start(time);
  }
}
