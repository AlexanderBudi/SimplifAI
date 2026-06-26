"use client";

import { useAppStore } from "@/lib/store";
import { Play, Pause, SkipBack, SkipForward } from "lucide-react";
import { useState, useRef, useCallback, useEffect } from "react";

interface TTSControlsProps {
  text: string;
}

export default function TTSControls({ text }: TTSControlsProps) {
  const { state, speakText, pauseSpeech, resumeSpeech, stopSpeech } = useAppStore();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const handlePlay = useCallback(() => {
    if (isPaused) {
      window.speechSynthesis?.resume();
      setIsPaused(false);
      return;
    }
    stopSpeech();
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.onend = () => setIsPlaying(false);
      u.onerror = () => setIsPlaying(false);
      utteranceRef.current = u;
      window.speechSynthesis.speak(u);
      setIsPlaying(true);
    }
  }, [text, isPaused, stopSpeech]);

  const handlePause = useCallback(() => {
    window.speechSynthesis?.pause();
    setIsPaused(true);
    setIsPlaying(false);
  }, []);

  const handleStop = useCallback(() => {
    stopSpeech();
    setIsPlaying(false);
    setIsPaused(false);
  }, [stopSpeech]);

  const handleSkipForward = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const words = text.split(" ");
      let skippedWords = 0;
      let remainingText = "";
      for (const word of words) {
        const utt = new SpeechSynthesisUtterance(word);
        const rate = 1;
        const estimatedDuration = (word.length / (150 * rate)) * 1000;
        if (skippedWords + estimatedDuration / (60000 / rate) < 5) {
          skippedWords++;
        } else {
          remainingText = words.slice(skippedWords).join(" ");
          break;
        }
      }
      if (remainingText) {
        speakText(remainingText);
        setIsPlaying(true);
      }
    }
  }, [text, speakText]);

  const handleSkipBackward = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const words = text.split(" ");
      const skipWordCount = Math.max(1, Math.floor(words.length * 0.15));
      const newText = words.slice(skipWordCount).join(" ");
      if (newText) {
        speakText(newText);
        setIsPlaying(true);
      }
    }
  }, [text, speakText]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  if (!state.ttsSettings.enabled) return null;

  const btnClass = "w-5 h-5 rounded flex items-center justify-center transition-colors hover:bg-white/10";
  const primaryBtnClass = "w-7 h-7 rounded-full flex items-center justify-center transition-all bg-accent-violet/20 hover:bg-accent-violet/30";

  return (
    <div className="flex items-center gap-1 mt-2">
      {!isPlaying ? (
        <button onClick={handlePlay} className={primaryBtnClass} aria-label="Play">
          <Play className="w-3.5 h-3.5 text-accent-violet" />
        </button>
      ) : !isPaused ? (
        <button onClick={handlePause} className={primaryBtnClass} aria-label="Pause">
          <Pause className="w-3.5 h-3.5 text-accent-violet" />
        </button>
      ) : (
        <button onClick={handlePlay} className={primaryBtnClass} aria-label="Resume">
          <Play className="w-3.5 h-3.5 text-accent-violet" />
        </button>
      )}
      <button onClick={handleStop} className={btnClass} aria-label="Stop">
        <SkipBack className="w-3 h-3" style={{ color: "#64748b" }} />
      </button>
      <button onClick={handleSkipBackward} className={btnClass} aria-label="Skip back 5s">
        <span className="text-[8px] font-bold" style={{ color: "#64748b" }}>
          -5
        </span>
      </button>
      <button onClick={handleSkipForward} className={btnClass} aria-label="Skip forward 5s">
        <span className="text-[8px] font-bold" style={{ color: "#64748b" }}>
          +5
        </span>
      </button>
    </div>
  );
}