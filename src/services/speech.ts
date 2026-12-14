import { Platform } from 'react-native';

export interface SpeakOptions {
  slow?: boolean;
  rate?: number;
  onStart?: () => void;
  onDone?: () => void;
}

function pickNaturalEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;
  const preferred =
    voices.find((v) => /en-US/i.test(v.lang) && /(Google US English|Samantha|Aria|Jenny|Natural)/i.test(v.name)) ??
    voices.find((v) => /en-US/i.test(v.lang)) ??
    voices.find((v) => /^en/i.test(v.lang));
  return preferred ?? null;
}

export async function speakEnglish(
  text: string,
  options: SpeakOptions = {}
): Promise<void> {
  const rate = options.rate ?? (options.slow ? 0.68 : 0.95);

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = rate;
      const voice = pickNaturalEnglishVoice();
      if (voice) utterance.voice = voice;

      let finished = false;
      const finishOnce = () => {
        if (finished) return;
        finished = true;
        clearTimeout(safetyTimer);
        options.onDone?.();
      };
      const approxWords = Math.max(1, text.trim().split(/\s+/).length);
      const safetyMs = Math.min(18000, Math.max(2400, Math.round((approxWords * 520) / Math.max(0.5, rate)) + 1600));
      const safetyTimer = setTimeout(finishOnce, safetyMs);

      utterance.onstart = () => options.onStart?.();
      utterance.onend = finishOnce;
      utterance.onerror = finishOnce;
      window.speechSynthesis.speak(utterance);
      return;
    }
    options.onDone?.();
    return;
  }

  try {
    const Speech = await import('expo-speech');
    Speech.stop();
    Speech.speak(text, {
      language: 'en-US',
      rate,
      onStart: options.onStart,
      onDone: options.onDone,
      onStopped: options.onDone,
      onError: () => options.onDone?.(),
    });
  } catch {
    options.onDone?.();
  }
}

export async function stopSpeaking(): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    return;
  }
  try {
    const Speech = await import('expo-speech');
    Speech.stop();
  } catch {
    // Ignore when native module is unavailable in test environments.
  }
}

interface SpeechRecognitionResultItem {
  isFinal?: boolean;
  [j: number]: { transcript: string; confidence?: number };
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous?: boolean;
  start: () => void;
  stop: () => void;
  onresult:
    | ((event: { results: ArrayLike<SpeechRecognitionResultItem> }) => void)
    | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export function isLiveSpeechRecognitionSupported(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  const win = window as unknown as Record<string, unknown>;
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function startSpeechCapture(callbacks: {
  onTranscript: (text: string) => void;
  onInterim?: (partialText: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): (() => void) | null {
  if (!isLiveSpeechRecognitionSupported()) {
    callbacks.onError('Live microphone recognition is unavailable on this device.');
    callbacks.onEnd();
    return null;
  }

  const win = window as unknown as Record<string, new () => BrowserSpeechRecognition>;
  const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalTranscript = '';

  recognition.onresult = (event) => {
    let interim = '';
    let latestFinal = '';
    for (let i = 0; i < event.results.length; i++) {
      const res = event.results[i];
      const text = res?.[0]?.transcript ?? '';
      if (res?.isFinal) {
        latestFinal += `${text} `;
      } else {
        interim += `${text} `;
      }
    }
    const cleanFinal = latestFinal.trim();
    const cleanInterim = (latestFinal + interim).trim();
    if (cleanInterim) {
      callbacks.onInterim?.(cleanInterim);
    }
    if (cleanFinal) {
      finalTranscript = cleanFinal;
      callbacks.onTranscript(cleanFinal);
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'no-speech') {
      callbacks.onError('No voice detected. Move closer to the mic and try again.');
      return;
    }
    callbacks.onError(
      event.error === 'not-allowed'
        ? 'Microphone permission was denied. You can still practice with Guided Shadowing.'
        : 'Could not hear speech clearly. Try again or use Guided Shadowing.'
    );
  };

  recognition.onend = () => {
    if (finalTranscript) {
      callbacks.onTranscript(finalTranscript);
    }
    callbacks.onEnd();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError('Microphone could not start. Tap again or use Guided Shadowing.');
    callbacks.onEnd();
    return null;
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      // Recognition already ended.
    }
  };
}
