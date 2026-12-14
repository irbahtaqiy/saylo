import { Platform } from 'react-native';

// Pure Web Audio synthesizer for soft tactile marimba feedback (100% offline, zero audio files).
let audioCtx: AudioContext | null = null;
let muted = false;

function getAudioContext(): AudioContext | null {
  if (muted || Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  volume = 0.08,
  type: OscillatorType = 'sine'
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function setSoundMuted(nextMuted: boolean): void {
  muted = nextMuted;
}

export function isSoundMuted(): boolean {
  return muted;
}

export function playTapPop(): void {
  playTone(540, 0, 0.065, 0.045, 'triangle');
}

// Harmonic C-major pentatonic pitches for unique tactile dock clicks
const DOCK_NOTES = [523.25, 659.25, 783.99];

export function playTabChord(tabIndex: number): void {
  const base = DOCK_NOTES[tabIndex % DOCK_NOTES.length] ?? 523.25;
  playTone(base, 0, 0.095, 0.055, 'sine');
  playTone(base * 1.5, 0.035, 0.11, 0.03, 'triangle');
}

export function playOrbSparkle(): void {
  playTone(783.99, 0, 0.08, 0.06, 'sine');
  playTone(1046.5, 0.055, 0.14, 0.065, 'triangle');
}

export function playSuccessChime(): void {
  playTone(587.33, 0, 0.14, 0.07, 'sine');
  playTone(880.0, 0.09, 0.22, 0.08, 'sine');
}

export function playGentleRetry(): void {
  playTone(320, 0, 0.12, 0.05, 'triangle');
  playTone(260, 0.08, 0.16, 0.045, 'triangle');
}

export function playAchievementFanfare(): void {
  playTone(523.25, 0, 0.14, 0.065, 'sine');
  playTone(659.25, 0.09, 0.15, 0.07, 'sine');
  playTone(783.99, 0.18, 0.18, 0.075, 'sine');
  playTone(1046.5, 0.28, 0.34, 0.085, 'triangle');
}

export function playSloGiggle(): void {
  playTone(660, 0, 0.07, 0.055, 'sine');
  playTone(820, 0.075, 0.07, 0.06, 'sine');
  playTone(960, 0.15, 0.09, 0.055, 'triangle');
}

export function playSloGrumble(): void {
  playTone(230, 0, 0.11, 0.065, 'sawtooth');
  playTone(175, 0.09, 0.15, 0.055, 'triangle');
}

export function playSloPout(): void {
  playTone(390, 0, 0.13, 0.05, 'sine');
  playTone(310, 0.12, 0.18, 0.045, 'sine');
}
