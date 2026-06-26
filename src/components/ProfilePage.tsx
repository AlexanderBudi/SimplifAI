"use client";

import { useState } from "react";
import { PROFILE_STORAGE_KEY, ONBOARDING_STORAGE_KEY } from "@/lib/profileTypes";
import type { UserProfile, AttentionDiagnosis } from "@/lib/profileTypes";
import { CheckCircle2, AlertTriangle, Shield, Trash2, User, Calendar, Brain, BookOpen, Lock, Unlock } from "lucide-react";
import { useAppStore } from "@/lib/store";
import type { LearningStyle } from "@/lib/types";

const STYLE_CONFIG: Record<LearningStyle, { label: string; icon: string; color: string }> = {
  visual: { label: "Visual", icon: "👁️", color: "#8b5cf6" },
  auditory: { label: "Auditory", icon: "👂", color: "#3b82f6" },
  kinesthetic: { label: "Kinesthetic", icon: "🤸", color: "#10b981" },
  readWrite: { label: "Read/Write", icon: "📝", color: "#f59e0b" },
};

export default function ProfilePage() {
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const { getCalibrationState, activeTeacherId, updateLearningStylePreference, state } = useAppStore();

  const profile: UserProfile | null = typeof window !== "undefined"
    ? JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || "null")
    : null;

  const calState = getCalibrationState(activeTeacherId);
  const isCalibrated = calState.hasCompletedCalibration;
  const prefs = state.learningStylePreferences;

  const handleReset = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(PROFILE_STORAGE_KEY);
      localStorage.removeItem(ONBOARDING_STORAGE_KEY);
      window.location.href = "/onboarding";
    }
  };

  if (!profile) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <User className="w-12 h-12 mx-auto" style={{ color: "#64748b" }} />
          <h2 className="text-lg font-semibold" style={{ color: "#94a3b8" }}>
            No profile found
          </h2>
          <p className="text-sm" style={{ color: "#64748b" }}>
            Please complete onboarding first.
          </p>
        </div>
      </div>
    );
  }

  const getDiagnosisIcon = (diagnosis: AttentionDiagnosis) => {
    switch (diagnosis) {
      case "none":
        return <CheckCircle2 className="w-5 h-5 text-success-green" />;
      case "mild":
        return <AlertTriangle className="w-5 h-5 text-warning-yellow" />;
      case "moderate":
        return <Shield className="w-5 h-5 text-danger-red" />;
    }
  };

  const getDiagnosisLabel = (diagnosis: AttentionDiagnosis) => {
    switch (diagnosis) {
      case "none":
        return "Good Focus";
      case "mild":
        return "Mild Attention Concerns";
      case "moderate":
        return "Moderate Attention Concerns";
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(139, 92, 246, 0.2)" }}>
            <User className="w-6 h-6 text-accent-violet" />
          </div>
          <div>
            <h1 className="text-xl font-bold" style={{ color: "#f1f5f9" }}>My Profile</h1>
            <p className="text-xs" style={{ color: "#94a3b8" }}>Manage your learning profile</p>
          </div>
        </div>

        {/* Personal Information Card */}
        <div className="p-5 rounded-xl border" style={{ backgroundColor: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.08)" }}>
          <div className="flex items-center gap-2 mb-4">
            <User className="w-4 h-4" style={{ color: "#8b5cf6" }} />
            <h2 className="text-sm font-semibold" style={{ color: "#e2e8f0" }}>Personal Information</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs" style={{ color: "#64748b" }}>Name</p>
              <p className="text-sm font-medium" style={{ color: "#cbd5e1" }}>{profile.name}</p>
            </div>
            <div>
              <p className="text-xs" style={{ color: "#64748b" }}>Age</p>
              <p className="text-sm font-medium" style={{ color: "#cbd5e1" }}>{profile.age}</p>
            </div>
            <div>
              <p className="text-xs" style={{ color: "#64748b" }}>Gender</p>
              <p className="text-sm font-medium capitalize" style={{ color: "#cbd5e1" }}>{profile.gender}</p>
            </div>
            <div>
              <p className="text-xs" style={{ color: "#64748b" }}>Education</p>
              <p className="text-sm font-medium" style={{ color: "#cbd5e1" }}>{profile.educationLevel}</p>
            </div>
          </div>
        </div>

        {/* Assessment Results Card */}
        <div className="p-5 rounded-xl border" style={{ backgroundColor: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.08)" }}>
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-4 h-4" style={{ color: "#8b5cf6" }} />
            <h2 className="text-sm font-semibold" style={{ color: "#e2e8f0" }}>Attention Assessment</h2>
          </div>

          {/* Individual Answers */}
          <div className="space-y-3 mb-4">
            {profile.attentionAssessment.questions.map((q) => (
              <div key={q.questionIndex} className="space-y-1.5">
                <p className="text-xs" style={{ color: "#94a3b8" }}>
                  {q.questionIndex}. {q.question}
                </p>
                <p className="text-xs font-medium" style={{ color: "#c4b5fd" }}>
                  Selected: {q.options.find((o) => o.score === q.selectedScore)?.label || "N/A"}
                </p>
              </div>
            ))}
          </div>

          {/* Score */}
          <div className="space-y-2 p-3 rounded-lg" style={{ backgroundColor: "rgba(255,255,255,0.03)" }}>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: "#64748b" }}>Total Score</span>
              <span className="font-bold" style={{ color: "#e2e8f0" }}>{profile.attentionAssessment.totalScore} / 12</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: "rgba(255,255,255,0.1)" }}>
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${((profile.attentionAssessment.totalScore - 4) / 8) * 100}%`,
                  backgroundColor:
                    profile.attentionAssessment.diagnosis === "none"
                      ? "#10b981"
                      : profile.attentionAssessment.diagnosis === "mild"
                        ? "#f59e0b"
                        : "#ef4444",
                }}
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              {getDiagnosisIcon(profile.attentionAssessment.diagnosis)}
              <span className="text-xs font-medium capitalize" style={{ color: "#e2e8f0" }}>
                {getDiagnosisLabel(profile.attentionAssessment.diagnosis)}
              </span>
            </div>
          </div>

          {/* Recommendations */}
          {profile.attentionAssessment.recommendations.length > 0 && (
            <div className="mt-4 space-y-1.5">
              <p className="text-xs font-medium mb-2" style={{ color: "#94a3b8" }}>Recommendations:</p>
              {profile.attentionAssessment.recommendations.map((rec, i) => (
                <div key={i} className="flex items-start gap-2 text-xs">
                  <span style={{ color: "#8b5cf6" }}>•</span>
                  <span style={{ color: "#cbd5e1" }}>{rec}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Account Info Card */}
        <div className="p-5 rounded-xl border" style={{ backgroundColor: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.08)" }}>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4" style={{ color: "#8b5cf6" }} />
            <h2 className="text-sm font-semibold" style={{ color: "#e2e8f0" }}>Account Info</h2>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span style={{ color: "#64748b" }}>Member Since</span>
              <span style={{ color: "#cbd5e1" }}>{formatDate(profile.memberSince)}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "#64748b" }}>Assessment Completed</span>
              <span style={{ color: "#cbd5e1" }}>{profile.assessmentCompletedAt ? formatDate(profile.assessmentCompletedAt) : "N/A"}</span>
            </div>
          </div>
        </div>

        {/* Learning Style Preferences */}
        <div className="p-5 rounded-xl border" style={{ backgroundColor: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.08)" }}>
          <div className="flex items-center gap-2 mb-1">
            {isCalibrated ? (
              <Unlock className="w-4 h-4 text-success-green" />
            ) : (
              <Lock className="w-4 h-4 text-warning-yellow" />
            )}
            <h2 className="text-sm font-semibold" style={{ color: "#e2e8f0" }}>Learning Style Preferences</h2>
          </div>
          <p className="text-xs mb-4" style={{ color: "#64748b" }}>
            {isCalibrated
              ? "Adjust how content is presented to you. These settings were auto-populated after calibration."
              : "Complete at least 4 interactions with your teacher to unlock personalized learning style preferences."
            }
          </p>

          <div className="space-y-4">
            {(["visual", "auditory", "kinesthetic", "readWrite"] as LearningStyle[]).map((style) => {
              const config = STYLE_CONFIG[style];
              const value = prefs[style];
              return (
                <div key={style}>
                  <div className="flex items-center justify-between mb-1.5">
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
                    disabled={!isCalibrated}
                    onChange={(e) => updateLearningStylePreference(style, parseInt(e.target.value))}
                    className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                    style={{
                      backgroundColor: isCalibrated ? `${config.color}30` : "rgba(255,255,255,0.1)",
                      pointerEvents: isCalibrated ? "auto" : "none",
                      filter: isCalibrated ? "none" : "grayscale(100%)",
                    }}
                  />
                </div>
              );
            })}
          </div>

          {!isCalibrated && (
            <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.2)" }}>
              <p className="text-xs flex items-start gap-2" style={{ color: "#fcd34d" }}>
                <span>🔒</span>
                <span>Calibration in progress. Interactions completed: {calState.interactionCount}/4</span>
              </p>
            </div>
          )}

          {isCalibrated && (
            <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.2)" }}>
              <p className="text-xs flex items-start gap-2" style={{ color: "#6ee7b7" }}>
                <span>✓</span>
                <span>Calibration complete. You can adjust these settings anytime.</span>
              </p>
            </div>
          )}
        </div>

        {/* Reset Profile Button */}
        <div className="pt-4 border-t" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
          <button
            onClick={() => setShowConfirmReset(true)}
            className="w-full py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all"
            style={{ backgroundColor: "rgba(239, 68, 68, 0.1)", color: "#fca5a5", border: "1px solid rgba(239, 68, 68, 0.2)" }}
          >
            <Trash2 className="w-4 h-4" /> Reset Profile
          </button>
        </div>

        {/* Confirmation Modal */}
        {showConfirmReset && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.7)" }}>
            <div className="w-full max-w-md rounded-2xl border p-6" style={{ backgroundColor: "#0d0d14", borderColor: "rgba(255,255,255,0.1)" }}>
              <BookOpen className="w-10 h-10 mb-4" style={{ color: "#ef4444" }} />
              <h3 className="text-lg font-semibold mb-2" style={{ color: "#f1f5f9" }}>Reset Profile?</h3>
              <p className="text-sm mb-6" style={{ color: "#94a3b8" }}>
                This will permanently delete your profile and all associated data. You'll need to complete onboarding again.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmReset(false)}
                  className="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
                  style={{ backgroundColor: "rgba(255,255,255,0.05)", color: "#94a3b8" }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleReset}
                  className="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
                  style={{ backgroundColor: "rgba(239, 68, 68, 0.2)", color: "#fca5a5", border: "1px solid rgba(239, 68, 68, 0.3)" }}
                >
                  Yes, Reset
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}