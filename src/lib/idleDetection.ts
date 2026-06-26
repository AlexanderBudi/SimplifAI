"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface IdleDetectionOptions {
  /** Minutes of idle time before triggering callback (default: 10) */
  thresholdMinutes?: number;
  /** Callback fired when user is detected as idle */
  onIdle?: () => void;
  /** Callback fired when user becomes active again */
  onActive?: () => void;
}

interface UseIdleResult {
  isIdle: boolean;
  idleSeconds: number;
  resetIdleTimer: () => void;
}

// Module-level state for idle tracking (non-reactive, for module-level functions)
let idleSecondsCounter = 0;
let isIdleState = false;
let idleTimerInterval: ReturnType<typeof setInterval> | null = null;
let lastActivityTime = Date.now();
const activityEvents = ["mousedown", "keydown", "scroll", "touchstart", "mousemove", "click"];

/**
 * Start monitoring idle state globally (non-react)
 */
export function startIdleMonitoring(options: IdleDetectionOptions = {}): void {
  const { thresholdMinutes = 10, onIdle, onActive } = options;

  if (!idleTimerInterval) {
    idleTimerInterval = setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastActivityTime;
      idleSecondsCounter = Math.floor(elapsed / 1000);
      isIdleState = idleSecondsCounter >= (thresholdMinutes ?? 10) * 60;

      if (isIdleState && onIdle) {
        onIdle();
      } else if (!isIdleState && onActive) {
        onActive();
      }
    }, 1000);
  }
}

/**
 * Stop idle monitoring
 */
export function stopIdleMonitoring(): void {
  if (idleTimerInterval) {
    clearInterval(idleTimerInterval);
    idleTimerInterval = null;
  }
  idleSecondsCounter = 0;
  isIdleState = false;
  lastActivityTime = Date.now();
}

/**
 * Reset the idle timer manually
 */
export function resetIdleTimer(): void {
  lastActivityTime = Date.now();
  idleSecondsCounter = 0;
  isIdleState = false;
}

/**
 * Get current idle state
 */
export function getIdleState(): { isIdle: boolean; idleSeconds: number } {
  return { isIdle: isIdleState, idleSeconds: idleSecondsCounter };
}

/**
 * React hook for idle detection within components
 */
export function useIdleDetection(options: IdleDetectionOptions = {}): UseIdleResult {
  const { thresholdMinutes = 10, onIdle, onActive } = options;
  const thresholdMs = (thresholdMinutes ?? 10) * 60;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [idleSeconds, setIdleSeconds] = useState(0);
  const [isIdle, setIsIdle] = useState(false);
  const isIdleRef = useRef(isIdle);

  // Keep ref in sync
  useEffect(() => {
    isIdleRef.current = isIdle;
  }, [isIdle]);

  const resetIdleTimer = useCallback(() => {
    lastActivityTime = Date.now();
    setIdleSeconds(0);
    setIsIdle(false);
  }, []);

  useEffect(() => {
    // Set up activity listeners
    const handleActivity = () => {
      lastActivityTime = Date.now();
      setIdleSeconds(0);
      setIsIdle(false);
    };

    activityEvents.forEach((event) => {
      window.addEventListener(event, handleActivity);
    });

    // Start idle counting interval
    intervalRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - lastActivityTime) / 1000);
      setIdleSeconds(elapsed);
      const wasIdle = isIdleRef.current;
      setIsIdle(elapsed >= thresholdMs);

      if (elapsed >= thresholdMs && !wasIdle) {
        onIdle?.();
      } else if (elapsed < thresholdMs && wasIdle) {
        onActive?.();
      }
    }, 1000);

    return () => {
      activityEvents.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [thresholdMs, onIdle, onActive]);

  return { isIdle, idleSeconds, resetIdleTimer };
}

export type { IdleDetectionOptions, UseIdleResult };