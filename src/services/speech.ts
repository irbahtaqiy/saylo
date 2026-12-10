import { Platform } from 'react-native';

export interface SpeakOptions {
  slow?: boolean;
  onStart?: () => void;
  onDone?: () => void;
}

export async function speakEnglish(
  text: string,
  options: SpeakOptions = {}
): Promise<void> {
  const rate = options.slow ? 0.68 : 0.95;

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = rate;
      utterance.onstart = () => options.onStart?.();
      utterance.onend = () => options.onDone?.();
      utterance.onerror = () => options.onDone?.();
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

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: { [k: number]: { [j: number]: { transcript: string } } } }) => void) | null;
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
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript ?? '';
    if (transcript) callbacks.onTranscript(transcript);
  };
  recognition.onerror = (event) => {
    callbacks.onError(
      event.error === 'not-allowed'
        ? 'Microphone permission was denied. You can still practice with Guided Shadowing.'
        : 'Could not hear speech clearly. Try again or use Guided Shadowing.'
    );
  };
  recognition.onend = () => callbacks.onEnd();
  recognition.start();

  return () => {
    try {
      recognition.stop();
    } catch {
      // Recognition already ended.
    }
  };
}
