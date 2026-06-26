"use client";

import { useAppStore } from "@/lib/store";
import type { LearningStyle } from "@/lib/types";
import { useState } from "react";

const STYLE_CONFIG: Record<LearningStyle, { label: string; icon: string; color: string }> = {
  visual: { label: "Visual", icon: "👁️", color: "#8b5cf6" },
  auditory: { label: "Auditory", icon: "👂", color: "#3b82f6" },
  kinesthetic: { label: "Kinesthetic", icon: "🤸", color: "#10b981" },
  readWrite: { label: "Read/Write", icon: "📝", color: "#f59e0b" },
};

export default function LearningStyleSettings() {
  const { state, updateLearningStylePreference, completeCalibration, getCalibrationState, activeTeacherId, toggleAutoPlayTTS } = useAppStore();
  const [showCalibrationResult, setShowCalibrationResult] = useState(false);

  const styles: LearningStyle[] = ["visual", "auditory", "kinesthetic", "readWrite"];
  const prefs = state.learningStylePreferences;
  const calState = getCalibrationState(activeTeacherId);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold" style={{ color: "#f1f5f9" }}>
          Learning Style Preferences
        </h3>
        <p className="text-xs mt-0.5" style={{ color: "#64748b" }}>
          Adjust how content is presented to you
        </p>
      </div>

      {/* Sliders */}
      <div className="space-y-3">
        {styles.map((style) => {
          const config = STYLE_CONFIG[style];
          const value = prefs[style];
          return (
            <div key={style}>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs flex items-center gap-1.5" style={{ color: "#94a3b8" }}>
                  <span>{config.icon}</span>
                  {config.label}
                </label>
                <span className="text-xs font-mono" style={{ color: config.color }}>
                  {value}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={value}
                onChange={(e) => updateLearningStylePreference(style, parseInt(e.target.value))}
                className="slider-track"
                style={{ accentColor: config.color }}
              />
            </div>
          );
        })}
      </div>

      {/* Auto-play for auditory learners */}
      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <span className="text-xs" style={{ color: "#94a3b8" }}>
          Auto-play AI messages (Auditory)
        </span>
        <button
          onClick={() => toggleAutoPlayTTS()}
          className={`w-10 h-5 rounded-full transition-colors ${state.ttsSettings.autoPlayAssistantMessages ? "bg-accent-violet" : "bg-white/10"}`}
        >
          <div
            className={`w-4 h-4 rounded-full bg-white transition-transform mt-0.5 ${state.ttsSettings.autoPlayAssistantMessages ? "translate-x-5" : "translate-x-0.5"}`}
          />
        </button>
      </div>

      {/* Calibration info */}
      {!calState.hasCompletedCalibration && (
        <div className="pt-2 border-t border-white/5">
          <div className="px-3 py-2 rounded-lg" style={{ backgroundColor: "rgba(139, 92, 246, 0.1)" }}>
            <p className="text-xs" style={{ color: "#c4b5fd" }}>
              {4 - calState.interactionCount} more interactions to complete calibration for this subject.
            </p>
          </div>
        </div>
      )}

      {calState.hasCompletedCalibration && (
        <div className="pt-2 border-t border-white/5">
          <div className="px-3 py-2 rounded-lg" style={{ backgroundColor: "rgba(16, 185, 129, 0.1)" }}>
            <p className="text-xs" style={{ color: "#6ee7b7" }}>
              ✓ Calibration complete. Preferred style: {calState.preferredStyle?.replace(/([A-Z])/g, " $1").trim()}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}