"use client";

import { useState, useCallback, useMemo } from "react";
import {
  DEFAULT_ATTENTION_QUESTIONS,
  ATTENTION_RECOMMENDATIONS,
  PROFILE_STORAGE_KEY,
  ONBOARDING_STORAGE_KEY,
} from "@/lib/profileTypes";
import type {
  Gender,
  EducationLevel,
  AttentionDiagnosis,
  AttentionQuestion,
  UserProfile,
} from "@/lib/profileTypes";
import { CheckCircle2, AlertTriangle, Shield, ChevronRight, ChevronLeft, ChevronDown } from "lucide-react";

type Step = 1 | 2 | 3;

const EDUCATION_LEVELS: EducationLevel[] = [
  "Primary School",
  "Lower Secondary",
  "Upper Secondary",
  "O-Level Student",
  "A-Level Student",
  "Diploma Holder",
  "Bachelor's Degree",
  "Master's Degree",
  "PhD Candidate",
  "Vocational Training",
  "Casual Learner",
  "Other",
];

const EDUCATION_EMOJIS: Record<EducationLevel, string> = {
  "Primary School": "🏫",
  "Lower Secondary": "📚",
  "Upper Secondary": "📖",
  "O-Level Student": "📝",
  "A-Level Student": "🎓",
  "Diploma Holder": "📜",
  "Bachelor's Degree": "🎒",
  "Master's Degree": "📗",
  "PhD Candidate": "🔬",
  "Vocational Training": "🛠️",
  "Casual Learner": "🌟",
  "Other": "❓",
};

interface CustomDropdownProps {
  value: EducationLevel | "";
  onChange: (value: EducationLevel) => void;
  placeholder: string;
}

function CustomDropdown({ value, onChange, placeholder }: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all cursor-pointer text-left flex items-center justify-between"
        style={{
          backgroundColor: "rgba(255,255,255,0.05)",
          color: value ? "#f1f5f9" : "#64748b",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <span className="truncate">
          {value ? `${EDUCATION_EMOJIS[value]} ${value}` : placeholder}
        </span>
        <ChevronDown className="w-4 h-4 flex-shrink-0 ml-2 transition-transform" style={{ color: "#94a3b8", transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }} />
      </button>

      {isOpen && (
        <div className="relative z-50">
          <div className="absolute z-50 w-full mt-1 rounded-xl border overflow-hidden shadow-xl" style={{ backgroundColor: "#1a1a2e", borderColor: "rgba(139, 92, 246, 0.3)", maxHeight: "280px" }}>
            <div className="overflow-y-auto" style={{ maxHeight: "280px", scrollbarWidth: "thin", scrollbarColor: "rgba(139, 92, 246, 0.5) transparent" }}>
              {EDUCATION_LEVELS.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => { onChange(level); setIsOpen(false); }}
                  className={`w-full px-4 py-2.5 text-left text-sm transition-all flex items-center gap-3 ${
                    value === level ? "font-medium" : ""
                  }`}
                  style={{
                    backgroundColor: value === level ? "rgba(139, 92, 246, 0.2)" : "transparent",
                    color: value === level ? "#c4b5fd" : "#cbd5e1",
                  }}
                  onMouseEnter={(e) => {
                    if (value !== level) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.05)";
                  }}
                  onMouseLeave={(e) => {
                    if (value !== level) e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  <span>{EDUCATION_EMOJIS[level]}</span>
                  <span className="truncate">{level}</span>
                  {value === level && <span className="ml-auto text-accent-violet">✓</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OnboardingWizard() {
  const [step, setStep] = useState<Step>(1);

  // Step 1: Basic Info
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [age, setAge] = useState("");
  const [ageError, setAgeError] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [educationLevel, setEducationLevel] = useState<EducationLevel | "">("");

  // Step 2: Attention Assessment
  const [answers, setAnswers] = useState<Record<number, number>>({});

  // Step 1 validation
  const validateStep1 = (): boolean => {
    let valid = true;
    setNameError("");
    setAgeError("");

    if (name.trim().length < 2) {
      setNameError("Name must be at least 2 characters.");
      valid = false;
    }

    const ageNum = parseInt(age, 10);
    if (isNaN(ageNum) || ageNum < 5 || ageNum > 100) {
      setAgeError("Age must be between 5 and 100.");
      valid = false;
    }

    if (!gender) {
      valid = false;
    }

    if (!educationLevel) {
      valid = false;
    }

    return valid;
  };

  const canProceedToStep3 = useMemo(() => {
    return Object.keys(answers).length === 4;
  }, [answers]);

  const handleStep1Next = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleAnswerChange = (questionIndex: number, score: number) => {
    setAnswers((prev) => ({ ...prev, [questionIndex]: score }));
  };

  // Calculate score and diagnosis
  const scoreData = useMemo(() => {
    const totalScore = Object.values(answers).reduce((sum, s) => sum + s, 0);
    let diagnosis: AttentionDiagnosis = "none";
    if (totalScore >= 10) diagnosis = "moderate";
    else if (totalScore >= 7) diagnosis = "mild";

    const recommendations =
      ATTENTION_RECOMMENDATIONS[diagnosis].slice(0, Math.min(4, Object.keys(answers).length === 4 ? 4 : 0));

    return { totalScore, diagnosis, recommendations };
  }, [answers]);

  const handleComplete = (): UserProfile => {
    const profile: UserProfile = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      age: parseInt(age, 10),
      gender: gender as Gender,
      educationLevel: educationLevel as EducationLevel,
      attentionAssessment: {
        questions: DEFAULT_ATTENTION_QUESTIONS.map((q) => ({
          ...q,
          selectedScore: answers[q.questionIndex] ?? null,
        })),
        totalScore: scoreData.totalScore,
        diagnosis: scoreData.diagnosis,
        recommendations: scoreData.recommendations,
      },
      memberSince: new Date().toISOString(),
      assessmentCompletedAt: new Date().toISOString(),
      aiFeedback: [],
    };

    if (typeof window !== "undefined") {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      localStorage.setItem(ONBOARDING_STORAGE_KEY, "true");
    }

    return profile;
  };

  const handleStartLearning = () => {
    handleComplete();
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-8 px-4" style={{ backgroundColor: "#0a0a0f" }}>
      <div className="w-full max-w-2xl rounded-2xl border p-8 overflow-y-auto" style={{ backgroundColor: "#0d0d14", borderColor: "rgba(255,255,255,0.08)", maxHeight: "90vh" }}>
        {/* Progress Bar */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div
                className={`h-1.5 rounded-full transition-all ${s <= step ? "flex-1" : "flex-1"}`}
                style={{
                  backgroundColor: s <= step ? "#8b5cf6" : "rgba(255,255,255,0.1)",
                }}
              />
            </div>
          ))}
        </div>

        {/* Step Indicator */}
        <div className="text-center mb-8">
          <span className="text-xs font-medium" style={{ color: "#8b5cf6" }}>
            Step {step} of 3
          </span>
        </div>

        {/* STEP 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-center" style={{ color: "#f1f5f9" }}>
              Welcome to SimplifAI 👋
            </h2>
            <p className="text-center text-sm" style={{ color: "#94a3b8" }}>
              Let's get to know you better to personalize your learning experience.
            </p>

            <div className="space-y-6">
              {/* Name */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "#cbd5e1" }}>
                  Your Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setNameError(""); }}
                  placeholder="Enter your name"
                  className="w-full px-4 py-2.5 rounded-lg text-sm outline-none transition-all"
                  style={{
                    backgroundColor: "rgba(255,255,255,0.05)",
                    color: "#f1f5f9",
                    border: nameError ? "1px solid #ef4444" : "1px solid rgba(255,255,255,0.1)",
                  }}
                />
                {nameError && <p className="text-xs mt-1" style={{ color: "#ef4444" }}>{nameError}</p>}
              </div>

              {/* Age */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "#cbd5e1" }}>
                  Age *
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => { setAge(e.target.value); setAgeError(""); }}
                  placeholder="Enter your age"
                  min={5}
                  max={100}
                  className="w-full px-4 py-2.5 rounded-lg text-sm outline-none transition-all"
                  style={{
                    backgroundColor: "rgba(255,255,255,0.05)",
                    color: "#f1f5f9",
                    border: ageError ? "1px solid #ef4444" : "1px solid rgba(255,255,255,0.1)",
                  }}
                />
                {ageError && <p className="text-xs mt-1" style={{ color: "#ef4444" }}>{ageError}</p>}
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "#cbd5e1" }}>
                  Gender *
                </label>
                <div className="flex gap-3">
                  {(["male", "female", "other"] as Gender[]).map((g) => (
                    <button
                      key={g}
                      onClick={() => setGender(g)}
                      className={`flex-1 py-2.5 rounded-lg text-xs font-medium transition-all capitalize ${
                        gender === g ? "ring-2 ring-accent-violet" : ""
                      }`}
                      style={{
                        backgroundColor: gender === g ? "rgba(139, 92, 246, 0.2)" : "rgba(255,255,255,0.05)",
                        color: gender === g ? "#c4b5fd" : "#94a3b8",
                        border: "1px solid rgba(255,255,255,0.1)",
                      }}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Education Level */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "#cbd5e1" }}>
                  Education Level *
                </label>
                <CustomDropdown
                  value={educationLevel}
                  onChange={setEducationLevel}
                  placeholder="Select your education level"
                />
              </div>
            </div>

            <button
              onClick={handleStep1Next}
              className="w-full py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all mt-4"
              style={{ backgroundColor: "rgba(139, 92, 246, 0.2)", color: "#c4b5fd", border: "1px solid rgba(139, 92, 246, 0.3)" }}
            >
              Continue <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: Attention Assessment */}
        {step === 2 && (
          <div className="space-y-8">
            <h2 className="text-xl font-bold text-center" style={{ color: "#f1f5f9" }}>
              Attention Assessment 🎯
            </h2>
            <p className="text-center text-sm" style={{ color: "#94a3b8" }}>
              Answer these questions honestly. There are no right or wrong answers!
            </p>

            <div className="space-y-8">
              {DEFAULT_ATTENTION_QUESTIONS.map((q) => (
                <div key={q.questionIndex} className="space-y-3">
                  <p className="text-sm font-medium" style={{ color: "#e2e8f0" }}>
                    {q.questionIndex}. {q.question}
                  </p>
                  <div className="flex gap-2">
                    {q.options.map((opt) => (
                      <button
                        key={opt.score}
                        onClick={() => handleAnswerChange(q.questionIndex, opt.score)}
                        className={`flex-1 py-2 px-3 rounded-lg text-xs transition-all ${
                          answers[q.questionIndex] === opt.score ? "ring-2 ring-accent-violet" : ""
                        }`}
                        style={{
                          backgroundColor:
                            answers[q.questionIndex] === opt.score
                              ? "rgba(139, 92, 246, 0.2)"
                              : "rgba(255,255,255,0.03)",
                          color:
                            answers[q.questionIndex] === opt.score ? "#c4b5fd" : "#94a3b8",
                          border: `1px solid ${
                            answers[q.questionIndex] === opt.score ? "#8b5cf6" : "rgba(255,255,255,0.1)"
                          }`,
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all"
                style={{ backgroundColor: "rgba(255,255,255,0.05)", color: "#94a3b8" }}
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!canProceedToStep3}
                className="flex-1 py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: "rgba(139, 92, 246, 0.2)", color: "#c4b5fd", border: "1px solid rgba(139, 92, 246, 0.3)" }}
              >
                Continue <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Summary */}
        {step === 3 && (
          <div className="space-y-8">
            <h2 className="text-xl font-bold text-center" style={{ color: "#f1f5f9" }}>
              Your Profile Summary ✨
            </h2>

            {/* Personal Info Card */}
            <div className="p-5 rounded-xl border space-y-4" style={{ backgroundColor: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.08)" }}>
              <h3 className="text-sm font-semibold" style={{ color: "#e2e8f0" }}>Personal Information</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span style={{ color: "#64748b" }}>Name:</span>{" "}
                  <span style={{ color: "#cbd5e1" }}>{name}</span>
                </div>
                <div>
                  <span style={{ color: "#64748b" }}>Age:</span>{" "}
                  <span style={{ color: "#cbd5e1" }}>{age}</span>
                </div>
                <div>
                  <span style={{ color: "#64748b" }}>Gender:</span>{" "}
                  <span style={{ color: "#cbd5e1" }}>{gender}</span>
                </div>
                <div>
                  <span style={{ color: "#64748b" }}>Education:</span>{" "}
                  <span style={{ color: "#cbd5e1" }}>{educationLevel}</span>
                </div>
              </div>
            </div>

            {/* Assessment Results Card */}
            <div className="p-5 rounded-xl border space-y-4" style={{ backgroundColor: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.08)" }}>
              <h3 className="text-sm font-semibold" style={{ color: "#e2e8f0" }}>Attention Assessment</h3>

              {/* Score Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span style={{ color: "#64748b" }}>Score</span>
                  <span style={{ color: "#cbd5e1" }}>{scoreData.totalScore} / 12</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: "rgba(255,255,255,0.1)" }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${((scoreData.totalScore - 4) / 8) * 100}%`,
                      backgroundColor:
                        scoreData.diagnosis === "none"
                          ? "#10b981"
                          : scoreData.diagnosis === "mild"
                            ? "#f59e0b"
                            : "#ef4444",
                    }}
                  />
                </div>
              </div>

              {/* Diagnosis Badge */}
              <div className="flex items-center gap-2">
                {scoreData.diagnosis === "none" && (
                  <CheckCircle2 className="w-5 h-5 text-success-green" />
                )}
                {scoreData.diagnosis === "mild" && (
                  <AlertTriangle className="w-5 h-5 text-warning-yellow" />
                )}
                {scoreData.diagnosis === "moderate" && (
                  <Shield className="w-5 h-5 text-danger-red" />
                )}
                <span className="text-sm font-medium capitalize" style={{ color: "#e2e8f0" }}>
                  {scoreData.diagnosis === "none"
                    ? "Good Focus"
                    : scoreData.diagnosis === "mild"
                      ? "Mild Attention Concerns"
                      : "Moderate Attention Concerns"}
                </span>
              </div>

              {/* Recommendations */}
              {scoreData.recommendations.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium" style={{ color: "#94a3b8" }}>Recommendations:</p>
                  {scoreData.recommendations.map((rec, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs">
                      <span style={{ color: "#8b5cf6" }}>•</span>
                      <span style={{ color: "#cbd5e1" }}>{rec}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all"
                style={{ backgroundColor: "rgba(255,255,255,0.05)", color: "#94a3b8" }}
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={handleStartLearning}
                className="flex-1 py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all"
                style={{ backgroundColor: "rgba(139, 92, 246, 0.2)", color: "#c4b5fd", border: "1px solid rgba(139, 92, 246, 0.3)" }}
              >
                Start Learning <CheckCircle2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}