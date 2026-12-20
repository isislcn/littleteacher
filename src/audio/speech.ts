// Web Speech API. Speaks only when called from a tap: never autoplay.
let chosen: SpeechSynthesisVoice | null = null;
let preferredURI: string | undefined;
let volume = 0.9;

const synth = (): SpeechSynthesis | null => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

export function speechAvailable(): boolean {
  return !!synth();
}

export function englishVoices(): SpeechSynthesisVoice[] {
  const s = synth();
  if (!s) return [];
  return s.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang));
}

function rank(v: SpeechSynthesisVoice): number {
  // British English first (content uses British spelling), then other English.
  // Local voices are preferred: they work offline and send nothing anywhere.
  let r = 0;
  if (/en[-_]GB/i.test(v.lang)) r += 100;
  else if (/en[-_](US|AU|IE|NZ|CA)/i.test(v.lang)) r += 50;
  if (v.localService) r += 30;
  if (/female|samantha|serena|kate|libby|sonia|martha|google uk english female/i.test(v.name)) r += 5;
  return r;
}

export function pickVoice(): SpeechSynthesisVoice | null {
  const voices = englishVoices();
  if (!voices.length) return null;
  const pref = preferredURI ? voices.find((v) => v.voiceURI === preferredURI) : undefined;
  chosen = pref ?? [...voices].sort((a, b) => rank(b) - rank(a))[0];
  return chosen;
}

export function configureSpeech(opts: { voiceURI?: string; volume?: number }): void {
  preferredURI = opts.voiceURI;
  if (typeof opts.volume === 'number') volume = opts.volume;
  pickVoice();
}

export function initSpeech(onVoices?: () => void): void {
  const s = synth();
  if (!s) return;
  pickVoice();
  s.addEventListener?.('voiceschanged', () => {
    pickVoice();
    onVoices?.();
  });
}

export interface VoiceStyle { pitch?: number; rate?: number }

export interface SpeakOptions {
  quiet?: boolean;
  /** Who is talking. Omit for the teacher / narrator. */
  voice?: VoiceStyle;
  onWord?: (charIndex: number) => void;
  onEnd?: () => void;
}

// Kept so the browser cannot garbage-collect a line mid-sentence (a Chrome/Safari bug
// that silently stops speech and drops onend).
let current: SpeechSynthesisUtterance | null = null;
let pendingTimer: ReturnType<typeof setTimeout> | undefined;

export function speak(text: string, opts: SpeakOptions = {}): void {
  const s = synth();
  if (!s) {
    opts.onEnd?.();
    return;
  }
  const u = new SpeechSynthesisUtterance(text);
  if (!chosen) pickVoice();
  if (chosen) {
    u.voice = chosen;
    u.lang = chosen.lang;
  } else u.lang = 'en-GB';
  u.rate = opts.voice?.rate ?? 0.85; // a little slower for early readers
  u.pitch = opts.voice?.pitch ?? 1.0;
  u.volume = Math.max(0, Math.min(1, volume * (opts.quiet ? 0.8 : 1)));
  if (opts.onWord) u.onboundary = (e) => e.name === 'word' && opts.onWord!(e.charIndex);
  u.onend = () => { if (current === u) current = null; opts.onEnd?.(); };
  u.onerror = () => { if (current === u) current = null; opts.onEnd?.(); };

  clearTimeout(pendingTimer);
  const busy = s.speaking || s.pending;
  if (busy) s.cancel();
  if (s.paused) s.resume();
  current = u;
  // Safari drops a line spoken straight after cancel(), so wait a moment when we
  // had to stop something. The first tap never waits (iOS needs it inside the tap).
  if (busy) pendingTimer = setTimeout(() => { if (current === u) s.speak(u); }, 80);
  else s.speak(u);
}

export function stopSpeaking(): void {
  clearTimeout(pendingTimer);
  current = null;
  synth()?.cancel();
}

/** The volume a grown-up chose, for other sounds (clips) to match. */
export function speechVolume(): number {
  return volume;
}
