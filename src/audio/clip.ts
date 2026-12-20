// Plays a short recorded clip shipped with the site (public/sounds/). Only on a tap.
import { speechVolume, stopSpeaking } from './speech';

let current: HTMLAudioElement | null = null;

export function playClip(file: string): void {
  stopSpeaking();
  current?.pause();
  const a = new Audio(`${import.meta.env.BASE_URL}sounds/${file}`);
  a.volume = Math.max(0, Math.min(1, speechVolume()));
  current = a;
  void a.play().catch(() => { /* a missing clip simply stays silent */ });
}
