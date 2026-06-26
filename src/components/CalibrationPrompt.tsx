"use client";

import { useAppStore } from "@/lib/store";
import { useEffect, useState } from "react";

interface CalibrationPromptProps {
  onComplete: (style: string) => void;
}

export default function CalibrationPrompt({ onComplete }: CalibrationPromptProps) {
  const { state, activeTeacherId, getCalibrationState } = useAppStore();
  const [selectedStyle, setSelectedStyle] = useState<string>("");

  const calState = getCalibrationState(activeTeacherId);

  const styles = [
    { id: "visual", label: "Visual", desc: "Diagrams, colors, spatial layouts", icon: "👁️" },
    { id: "auditory", label: "Auditory", desc: "Discussions, rhythm, mnemonics", icon: "👂" },
    { id: "kinesthetic", desc: "Hands-on, physical activities", label: "Kinesthetic", icon: "🤸" },
    { id: "readWrite", label: "Read/Write", desc: "Lists, definitions, reading", icon: "📝" },
  ];

  if (calState.hasCompletedCalibration) return null;

  return (
    <div className="mb-4 p-3 rounded-xl border calibration-badge" style={{ backgroundColor: "rgba(139, 92, 246, 0.05)", borderColor: "rgba(139, 92, 246, 0.2)" }}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm">🎯</span>
        <span className="text-xs font-semibold" style={{ color: "#c4b5fd" }}>
          Learning Style Calibration
        </span>
      </div>
      <p className="text-xs mb-3" style={{ color: "#94a3b8" }}>
        Complete {4 - calState.interactionCount} more interaction{4 - calState.interactionCount !== 1 ? "s" : ""} to finish calibration, then select your preferred learning style.
      </p>

      {calState.interactionCount >= 4 && (
        <div className="space-y-2">
          <p className="text-xs font-medium" style={{ color: "#e2e8f0" }}>
            Which style helped you learn best?
          </p>
          <div className="grid grid-cols-2 gap-2">
            {styles.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedStyle(s.id)}
                className={`p-2 rounded-lg border text-left transition-all ${
                  selectedStyle === s.id
                    ? "border-accent-violet bg-accent-violet/10"
                    : "border-white/5 hover:border-white/10"
                }`}
              >
                <span className="text-sm">{s.icon}</span>
                <p className="text-xs font-medium mt-0.5" style={{ color: "#e2e8f0" }}>{s.label}</p>
                <p className="text-[10px]" style={{ color: "#64748b" }}>{s.desc}</p>
              </button>
            ))}
          </div>
          <button
            onClick={() => onComplete(selectedStyle)}
            disabled={!selectedStyle}
            className="w-full py-1.5 rounded-lg text-xs font-medium transition-all bg-accent-violet/20 text-accent-violet hover:bg-accent-violet/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save Preference
          </button>
        </div>
      )}
    </div>
  );
}