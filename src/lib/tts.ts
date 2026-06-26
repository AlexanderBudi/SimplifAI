"use client";

/**
 * Text-to-Speech Utility using Web Speech API
 * Provides TTS controls and auto-play functionality
 */

interface TTSState {
  utterance: SpeechSynthesisUtterance | null;
  isPlaying: boolean;
  isPaused: boolean;
  currentText: string;
  voices: SpeechSynthesisVoice[];
}

let ttsState: TTSState = {
  utterance: null,
  isPlaying: false,
  isPaused: false,
  currentText: "",
  voices: [],
};

// Available voices cache
let availableVoices: SpeechSynthesisVoice[] = [];

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return [];
  }
  return window.speechSynthesis.getVoices();
}

// Initialize voices (Chrome loads voices asynchronously)
export async function initializeVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return [];
  }

  return new Promise<SpeechSynthesisVoice[]>((resolve) => {
    const loadVoices = () => {
      availableVoices = window.speechSynthesis.getVoices();
      ttsState.voices = availableVoices;
      resolve(availableVoices);
    };

    if (window.speechSynthesis.getVoices().length > 0) {
      loadVoices();
    } else {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  });
}

/**
 * Speak text using Web Speech API
 */
export function speakText(
  text: string,
  options?: {
    rate?: number;
    pitch?: number;
    volume?: number;
    voiceURI?: string | null;
    onEnd?: () => void;
    onError?: (error: Error) => void;
  }
): SpeechSynthesisUtterance {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    console.warn("Speech Synthesis API not available");
    return new SpeechSynthesisUtterance();
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  // Set voice if specified
  if (options?.voiceURI) {
    const selectedVoice = availableVoices.find(
      (v) => v.voiceURI === options.voiceURI
    );
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
  }

  utterance.rate = options?.rate ?? 1;
  utterance.pitch = options?.pitch ?? 1;
  utterance.volume = options?.volume ?? 1;

  utterance.onend = () => {
    ttsState.isPlaying = false;
    ttsState.isPaused = false;
    ttsState.currentText = "";
    if (options?.onEnd) options.onEnd();
  };

  utterance.onerror = (event: SpeechSynthesisErrorEvent) => {
    ttsState.isPlaying = false;
    ttsState.isPaused = false;
    if (options?.onError) {
      options.onError(new Error(event.error));
    }
  };

  window.speechSynthesis.speak(utterance);
  ttsState.isPlaying = true;
  ttsState.isPaused = false;
  ttsState.currentText = text;
  ttsState.utterance = utterance;

  return utterance;
}

/**
 * Pause ongoing speech
 */
export function pauseSpeech(): boolean {
  if (typeof window === "undefined" || !window.speechSynthesis) return false;
  if (!ttsState.isPlaying) return false;

  window.speechSynthesis.pause();
  ttsState.isPaused = true;
  return true;
}

/**
 * Resume paused speech
 */
export function resumeSpeech(): boolean {
  if (typeof window === "undefined" || !window.speechSynthesis) return false;
  if (!ttsState.isPaused) return false;

  window.speechSynthesis.resume();
  ttsState.isPaused = false;
  return true;
}

/**
 * Stop ongoing speech
 */
export function stopSpeech(): boolean {
  if (typeof window === "undefined" || !window.speechSynthesis) return false;

  window.speechSynthesis.cancel();
  ttsState.isPlaying = false;
  ttsState.isPaused = false;
  ttsState.currentText = "";
  return true;
}

/**
 * Get current TTS state
 */
export function getTTSState(): TTSState {
  return { ...ttsState };
}

/**
 * Check if speech is supported in this browser
 */
export function isTTSSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/**
 * Clean up TTS on unmount
 */
export function cleanupTTS(): void {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  ttsState = {
    utterance: null,
    isPlaying: false,
    isPaused: false,
    currentText: "",
    voices: [],
  };
}