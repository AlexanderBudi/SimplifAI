"use client";

import { useAppStore } from "@/lib/store";
import { Play, Pause, RotateCcw, SkipForward, Settings } from "lucide-react";
import { useState, useEffect } from "react";

export default function PomodoroTimer() {
  const { state, startPomodoro, pausePomodoro, resetPomodoro, skipPomodoroSession, updatePomodoroSettings, tickPomodoro } = useAppStore();
  const [showSettings, setShowSettings] = useState(false);
  const [localStudyDuration, setLocalStudyDuration] = useState(state.pomodoroSettings.studyDuration);
  const [localBreakDuration, setLocalBreakDuration] = useState(state.pomodoroSettings.breakDuration);

  // Tick interval
  useEffect(() => {
    if (!state.pomodoro.isRunning) return;
    const interval = setInterval(() => tickPomodoro(), 1000);
    return () => clearInterval(interval);
  }, [state.pomodoro.isRunning, tickPomodoro]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getStatusColor = () => {
    if (state.pomodoro.status === "break") return "text-success-green";
    return "text-accent-blue";
  };

  const getStatusBg = () => {
    if (state.pomodoro.status === "break") return "border-success-green/30 bg-success-green/5";
    return "border-accent-blue/30 bg-accent-blue/5";
  };

  const circumference = 2 * Math.PI * 54;
  const progress = state.pomodoro.timeRemaining / (state.pomodoro.status === "study" ? state.pomodoroSettings.studyDuration * 60 : state.pomodoroSettings.breakDuration * 60);
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="px-3 mb-2">
      <div className={`rounded-xl border p-3 ${getStatusBg()} transition-all duration-300`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#94a3b8" }}>
            Focus Timer
          </span>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="w-6 h-6 rounded flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" style={{ color: "#64748b" }} />
          </button>
        </div>

        {/* Timer Circle */}
        <div className="flex items-center justify-center py-2">
          <div className="relative w-28 h-28">
            <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="54"
                stroke="#1a1a2e"
                strokeWidth="6"
                fill="none"
              />
              <circle
                cx="60"
                cy="60"
                r="54"
                stroke="currentColor"
                strokeWidth="6"
                fill="none"
                strokeLinecap="round"
                style={{
                  strokeDasharray: circumference,
                  strokeDashoffset: dashOffset,
                  transition: "stroke-dashoffset 1s linear",
                }}
                className={getStatusColor()}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-mono font-bold" style={{ color: "#f1f5f9" }}>
                {formatTime(state.pomodoro.timeRemaining)}
              </span>
              <span className="text-[10px] uppercase tracking-wider font-medium" style={{ color: state.pomodoro.status === "break" ? "#10b981" : "#3b82f6" }}>
                {state.pomodoro.status === "idle" ? "ready" : state.pomodoro.status}
              </span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-2 mt-2">
          {state.pomodoro.status === "idle" || !state.pomodoro.isRunning ? (
            <button
              onClick={state.pomodoro.status === "idle" ? startPomodoro : startPomodoro}
              className="w-8 h-8 rounded-full bg-accent-blue/20 flex items-center justify-center hover:bg-accent-blue/30 transition-colors"
            >
              <Play className="w-3.5 h-3.5 text-accent-blue" />
            </button>
          ) : (
            <button
              onClick={pausePomodoro}
              className="w-8 h-8 rounded-full bg-warning-orange/20 flex items-center justify-center hover:bg-warning-orange/30 transition-colors"
            >
              <Pause className="w-3.5 h-3.5 text-warning-orange" />
            </button>
          )}
          <button
            onClick={skipPomodoroSession}
            className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <SkipForward className="w-3.5 h-3.5" style={{ color: "#94a3b8" }} />
          </button>
          <button
            onClick={resetPomodoro}
            className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" style={{ color: "#94a3b8" }} />
          </button>
        </div>

        {/* Session indicator */}
        <div className="flex items-center justify-center gap-1 mt-2">
          {Array.from({ length: state.pomodoroSettings.sessionsBeforeLongBreak }).map((_, i) => (
            <div
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                i < (state.pomodoro.status === "study" ? state.pomodoro.currentSession : state.pomodoro.currentSession - 1)
                  ? "bg-accent-blue"
                  : "bg-white/10"
              }`}
            />
          ))}
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="mt-2 pt-2 border-t border-white/5 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px]" style={{ color: "#94a3b8" }}>Study (min)</label>
              <input
                type="number"
                value={localStudyDuration}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 25;
                  setLocalStudyDuration(val);
                  updatePomodoroSettings({ studyDuration: val });
                }}
                className="w-12 px-1 py-0.5 rounded text-[10px] text-center"
                style={{ backgroundColor: "rgba(255,255,255,0.05)", color: "#f1f5f9", border: "1px solid rgba(255,255,255,0.1)" }}
                min={1}
                max={60}
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-[10px]" style={{ color: "#94a3b8" }}>Break (min)</label>
              <input
                type="number"
                value={localBreakDuration}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 5;
                  setLocalBreakDuration(val);
                  updatePomodoroSettings({ breakDuration: val });
                }}
                className="w-12 px-1 py-0.5 rounded text-[10px] text-center"
                style={{ backgroundColor: "rgba(255,255,255,0.05)", color: "#f1f5f9", border: "1px solid rgba(255,255,255,0.1)" }}
                min={1}
                max={30}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}