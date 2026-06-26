"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  PomodoroState as PomodoroStatus,
  PomodoroSettings,
  PomodoroStateInternal,
  DEFAULT_POMODORO_SETTINGS,
} from "./types";

// Notification sound (using Web Audio API for a beep)
function playNotificationSound(enabled: boolean): void {
  if (!enabled) return;
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
    oscillator.frequency.setValueAtTime(660, audioCtx.currentTime + 0.1);
    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime + 0.2);

    gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);

    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + 0.5);
  } catch {
    // Audio not available, silently fail
  }
}

interface UsePomodoroResult {
  status: PomodoroStatus;
  timeRemaining: number; // seconds
  currentSession: number;
  isRunning: boolean;
  settings: PomodoroSettings;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  skipSession: () => void;
  updateSettings: (newSettings: Partial<PomodoroSettings>) => void;
  getIdleWarningText: () => string;
}

export function usePomodoro(settings?: Partial<PomodoroSettings>): UsePomodoroResult {
  const mergedSettings: PomodoroSettings = {
    ...DEFAULT_POMODORO_SETTINGS,
    ...settings,
  };

  const [status, setStatus] = useState<PomodoroStatus>("idle");
  const [timeRemaining, setTimeRemaining] = useState(mergedSettings.studyDuration * 60);
  const [currentSession, setCurrentSession] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [localSettings, setLocalSettings] = useState<PomodoroSettings>(mergedSettings);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Calculate total seconds for current mode (unused but kept for API compatibility)
  const getTotalSeconds = useCallback(() => {
    if (status === "break") {
      return localSettings.breakDuration * 60;
    }
    return localSettings.studyDuration * 60;
  }, [status, localSettings]);

  // Reset timer when switching modes
  const resetTimerDisplay = useCallback(() => {
    const total = status === "study"
      ? localSettings.studyDuration * 60
      : status === "break"
        ? localSettings.breakDuration * 60
        : localSettings.studyDuration * 60;
    setTimeRemaining(total);
  }, [status, localSettings]);

  // Start the timer
  const startTimer = useCallback(() => {
    if (status === "idle") {
      setStatus("study");
      setTimeRemaining(localSettings.studyDuration * 60);
    }
    setIsRunning(true);
  }, [status, localSettings.studyDuration]);

  // Pause the timer
  const pauseTimer = useCallback(() => {
    setIsRunning(false);
  }, []);

  // Reset the timer completely
  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setStatus("idle");
    setTimeRemaining(localSettings.studyDuration * 60);
    setCurrentSession(1);
  }, [localSettings.studyDuration]);

  // Skip to next session
  const skipSession = useCallback(() => {
    setIsRunning(false);
    playNotificationSound(localSettings.enableNotifications);

    if (status === "study") {
      if (currentSession >= localSettings.sessionsBeforeLongBreak) {
        setStatus("break");
        setTimeRemaining(localSettings.longBreakDuration * 60);
      } else {
        setStatus("break");
        setTimeRemaining(localSettings.breakDuration * 60);
      }
    } else {
      setStatus("study");
      setTimeRemaining(localSettings.studyDuration * 60);
      setCurrentSession((prev: number) => prev + 1);
    }
  }, [status, currentSession, localSettings]);

  // Update settings
  const updateSettings = useCallback((newSettings: Partial<PomodoroSettings>) => {
    setLocalSettings((prev: PomodoroSettings) => {
      const updated = { ...prev, ...newSettings };
      // If timer is idle, update initial display
      if (status === "idle") {
        setTimeRemaining(updated.studyDuration * 60);
      }
      return updated;
    });
  }, [status]);

  // Timer countdown effect
  useEffect(() => {
    if (isRunning && status !== "idle") {
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            // Timer finished
            setIsRunning(false);
            playNotificationSound(localSettings.enableNotifications);

            if (status === "study") {
              // Transition to break
              if (currentSession >= localSettings.sessionsBeforeLongBreak) {
                setStatus("break");
                return localSettings.longBreakDuration * 60;
              } else {
                setStatus("break");
                return localSettings.breakDuration * 60;
              }
            } else {
              // Transition to study
              setStatus("study");
              setCurrentSession((s: number) => s + 1);
              return localSettings.studyDuration * 60;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, status, currentSession, localSettings]);

  // Format time display
  const formatTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }, []);

  // Idle warning text
  const getIdleWarningText = useCallback((): string => {
    const mins = Math.floor(timeRemaining / 60);
    const secs = timeRemaining % 60;
    if (status === "study") {
      return `Focus mode: ${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")} remaining`;
    } else if (status === "break") {
      return `Break time: ${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")} remaining`;
    }
    return "Ready to start your Pomodoro?";
  }, [timeRemaining, status]);

  return {
    status,
    timeRemaining,
    currentSession,
    isRunning,
    settings: localSettings,
    startTimer,
    pauseTimer,
    resetTimer,
    skipSession,
    updateSettings,
    getIdleWarningText,
  };
}

export { playNotificationSound };