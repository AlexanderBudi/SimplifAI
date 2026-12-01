"use client";

import { useState, useRef } from "react";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Play,
  FileText,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Upload,
  X,
  Award,
  AlertTriangle,
  GraduationCap,
  Sparkles,
} from "lucide-react";

// ===== Mock Data =====

const COMPLETED_TOPICS = [
  { id: "t1", name: "Matrix Transformations" },
  { id: "t2", name: "Faraday's Law" },
  { id: "t3", name: "Kirchhoff's Circuit Laws" },
  { id: "t4", name: "Eigenvalues & Eigenvectors" },
  { id: "t5", name: "Electromagnetic Induction" },
];

interface QuizQuestion {
  id: string;
  question: string;
  type: "mcq" | "short";
  options?: string[];
  correctAnswer: string;
  explanation: string;
  aiFeedback?: string;
  marks: number;
}

const QUIZ_EASY: QuizQuestion[] = [
  { id: "qe1", question: "What is the SI unit of magnetic flux?", type: "mcq", options: ["Tesla", "Weber", "Henry", "Ampere"], correctAnswer: "Weber", explanation: "The Weber (Wb) is the SI unit of magnetic flux.", aiFeedback: "Correct! 1 Wb = 1 T·m².", marks: 1 },
  { id: "qe2", question: "For a 3×3 matrix with trace 6, if eigenvalues are 1 and 2, what is the third?", type: "mcq", options: ["3", "4", "5", "6"], correctAnswer: "3", explanation: "Sum of eigenvalues = trace.", aiFeedback: "Correct! Trace equals sum of eigenvalues.", marks: 1 },
];

const QUIZ_MEDIUM: QuizQuestion[] = [
  { id: "qm1", question: "The induced EMF is directly proportional to:", type: "mcq", options: ["The total magnetic flux", "The rate of change of magnetic flux", "The magnetic field strength only", "The current in the conductor"], correctAnswer: "The rate of change of magnetic flux", explanation: "Faraday's Law: ε = -dΦ/dt.", aiFeedback: "Excellent! It's the CHANGE in flux that induces EMF.", marks: 2 },
  { id: "qm2", question: "Explain how Lenz's Law ensures conservation of energy.", type: "short", correctAnswer: "eddy current", explanation: "Opposing force means mechanical work is done.", aiFeedback: "Strong! The opposing force requires work input.", marks: 3 },
  { id: "qm3", question: "Kirchhoff's Current Law states that:", type: "mcq", options: ["Sum of voltages around a loop is zero", "Sum of currents entering a junction equals sum leaving", "Resistance is constant", "Power is conserved"], correctAnswer: "Sum of currents entering a junction equals sum leaving", explanation: "KCL: ΣI_in = ΣI_out.", aiFeedback: "Correct! KCL is based on charge conservation.", marks: 2 },
];

const QUIZ_HARD: QuizQuestion[] = [
  { id: "qh1", question: "The negative sign in Faraday's Law represents:", type: "mcq", options: ["Magnitude of EMF", "Direction of induced current (Lenz's Law)", "Energy loss", "Flux decrease over time"], correctAnswer: "Direction of induced current (Lenz's Law)", explanation: "The negative sign embodies Lenz's Law.", aiFeedback: "Right! It ensures induced effects oppose their cause.", marks: 2 },
  { id: "qh2", question: "What is the relationship between eigenvalues and the characteristic polynomial?", type: "short", correctAnswer: "characteristic", explanation: "Eigenvalues are roots of det(A - λI) = 0.", aiFeedback: "Great! The characteristic polynomial provides the algebraic pathway to eigenvalues.", marks: 3 },
  { id: "qh3", question: "Describe how a changing electric field produces a magnetic field per Maxwell's equations.", type: "short", correctAnswer: "displacement", explanation: "Maxwell-Ampère: ∇×B = μ₀J + μ₀ε₀∂E/∂t.", aiFeedback: "Perfect! The displacement current was Maxwell's genius addition.", marks: 3 },
  { id: "qh4", question: "A rectangular loop (0.3m × 0.2m) moves at 2m/s out of a 0.5T field. Resistance is 4Ω. Find induced current.", type: "short", correctAnswer: "0.05", explanation: "EMF = Blv = 0.2V. I = 0.2/4 = 0.05A.", aiFeedback: "Correct! Use motional EMF formula ε = Blv, then Ohm's law.", marks: 4 },
];

const PAPER_QUESTIONS = [
  { id: "pp1", question: "A solenoid has N = 100 turns, area A = 0.01 m², resistance R = 5 Ω. B changes from 0.2T to 0.6T in 0.3s.\n(a) Calculate induced EMF.\n(b) Determine induced current.\n(c) State direction.\n\n(10 marks)", marks: 10 },
  { id: "pp2", question: "Explain Lenz's Law and demonstrate how it is a consequence of conservation of energy.\n\n(5 marks)", marks: 5 },
  { id: "pp3", question: "In a Kirchhoff's circuit with two loops, write the system of equations and explain how matrix methods solve it.\n\n(5 marks)", marks: 5 },
];

const GRADDED_MOCK = {
  questionPaper: "PHYSICS MOCK EXAM — Electromagnetism\nTime: 45 min | Total: 20 marks\n\nQ1 (10 marks) — Solenoid Induction\nA solenoid has N = 100 turns, area A = 0.01 m², R = 5 Ω.\nB changes from 0.2T to 0.6T in 0.3s.\n(a) Calculate induced EMF.\n(b) Determine induced current.\n(c) State direction.\n\nQ2 (5 marks) — Lenz's Law & Energy\nExplain conservation of energy.\n\nQ3 (5 marks) — Kirchhoff & Matrices\nWrite system of equations for two-loop circuit.",
  studentScript: "HANDWRITTEN ANSWER SCRIPT\n─────────────────────────\n\nQ1: Given: N=100, A=0.01, R=5\n    B₁=0.2, B₂=0.6, Δt=0.3\n(a) Φ₁=0.002, Φ₂=0.006, ΔΦ=0.004\n    EMF = -100(0.004/0.3) = -1.33V\n    │EMF│ = 1.33V ✓\n(b) I = 1.33/5 = 0.267A ✓\n(c) OPPOSES the increase ✓\n\nQ2: ε = -dΦ/dt\n    Negative sign = opposes change\n    Perpetual motion violation ✓\n\nQ3: Loop1: R₁I₁ + R₃(I₁-I₂) = V₁\n    Loop2: R₂I₂ + R₃(I₂-I₁) = -V₂\n    Matrix: [R][I] = [V]",
  feedbackCards: [
    {
      questionNum: 1,
      questionTitle: "Solenoid Induction",
      parts: [
        {
          partLabel: "1a",
          partTitle: "Magnetic Flux Calculation",
          isCorrect: true,
          marksEarned: 3,
          marksTotal: 3,
          feedback: "Excellent derivation! You correctly identified Φ = BA and substituted the values properly. Φ₁ = 0.2 × 0.01 = 0.002 Wb and Φ₂ = 0.6 × 0.01 = 0.006 Wb. Good job isolating the variables here!",
        },
        {
          partLabel: "1b",
          partTitle: "Induced EMF Calculation",
          isCorrect: true,
          marksEarned: 2,
          marksTotal: 2,
          feedback: "Well done applying Faraday's Law. Your calculation of ΔΦ/Δt = 0.0133 T/s is precise. EMF = -N(ΔΦ/Δt) = -1.33V. The magnitude is correct.",
        },
        {
          partLabel: "1c",
          partTitle: "Induced Current & Direction",
          isCorrect: false,
          marksEarned: 0,
          marksTotal: 2,
          feedback: "Your final calculation here conflicts with the answer scheme. You applied Ohm's law (I = ℰ/R) correctly, but look closely at your derivation from Part B — you dropped the negative sign required by Lenz's law. The induced EMF should be -1.33V, which means the current flows to OPPOSE the increase in flux. Try recalculating the direction of the current using the right-hand rule.",
          expectedNote: "Expected: I = 0.267A flowing to create a field opposing the increase.",
        },
      ],
    },
    {
      questionNum: 2,
      questionTitle: "Lenz's Law & Energy Conservation",
      parts: [
        {
          partLabel: "2a",
          partTitle: "Conceptual Explanation",
          isCorrect: true,
          marksEarned: 3,
          marksTotal: 4,
          feedback: "Your energy conservation argument is sound. You correctly explained that induced effects oppose their cause. However, you missed discussing the role of induced eddy currents in the copper pipe example, which strengthens the argument.",
        },
      ],
    },
    {
      questionNum: 3,
      questionTitle: "Kirchhoff's Circuits & Matrix Methods",
      parts: [
        {
          partLabel: "3a",
          partTitle: "System of Equations",
          isCorrect: true,
          marksEarned: 5,
          marksTotal: 5,
          feedback: "Perfect setup. Your matrix formulation [R][I] = [V] is the standard approach for solving multi-loop circuits. Well explained.",
        },
      ],
    },
  ],
  agnesComment: "Excellent work! Your electromagnetic calculations are spot-on. Review the reference scheme's parameter assumptions for the sign convention. 📚✨",
};

export default function PracticeView() {
  const [phase, setPhase] = useState<"selection" | "difficulty" | "quiz" | "paper" | "graded">("selection");
  const [selectedMode, setSelectedMode] = useState<"quiz" | "paper" | null>(null);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [answerSubmitted, setAnswerSubmitted] = useState(false);
  const [optionSelected, setOptionSelected] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getQuestions = () => {
    if (difficulty === "easy") return QUIZ_EASY;
    if (difficulty === "medium") return QUIZ_MEDIUM;
    return QUIZ_HARD;
  };

  const questions = getQuestions();
  const currentQ = questions[quizIndex];
  const isCorrect = optionSelected === currentQ?.correctAnswer ||
    (currentQ?.type === "short" && answerSubmitted && quizAnswers[currentQ.id]?.length > 5);

  const handleTopicToggle = (topicId: string) => {
    setSelectedTopics((prev) => prev.includes(topicId) ? prev.filter((t) => t !== topicId) : [...prev, topicId]);
  };

  const handleClearAll = () => {
    setSelectedTopics([]);
  };

  const handleMCQSelect = (option: string) => {
    if (answerSubmitted) return;
    setOptionSelected(option);
    setQuizAnswers((p) => ({ ...p, [currentQ!.id]: option }));
    setAnswerSubmitted(true);
  };

  const handleShortAnswer = (ans: string) => {
    if (answerSubmitted) return;
    setQuizAnswers((p) => ({ ...p, [currentQ.id]: ans }));
  };

  const handleSubmitAnswer = () => {
    if (!quizAnswers[currentQ.id]?.trim()) return;
    setAnswerSubmitted(true);
  };

  const handleUpload = (fl: FileList) => {
    const names: string[] = [];
    for (let i = 0; i < fl.length; i++) names.push(fl[i].name);
    setUploadedFiles((p) => [...p, ...names]);
    setTimeout(() => setPhase("graded"), 500);
  };

  const reset = () => {
    setPhase("selection");
    setSelectedMode(null);
    setSelectedTopics([]);
    setDifficulty("easy");
    setQuizIndex(0);
    setQuizAnswers({});
    setAnswerSubmitted(false);
    setOptionSelected(null);
    setDragOver(false);
    setUploadedFiles([]);
  };

  // ==================== SELECTION SCREEN ====================
  if (phase === "selection") {
    const hasSelection = selectedTopics.length > 0;
    return (
      <div className="h-screen flex flex-col overflow-y-auto" style={{ backgroundColor: "#0d0d14" }}>
        {/* Header */}
        <div className="px-8 py-6 border-b flex-shrink-0" style={{ borderColor: "#1a1a2e" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-2xl">Practice</h1>
              <p className="text-sm" style={{ color: "#64748b" }}>Select topics and test your knowledge</p>
            </div>
          </div>
        </div>
        {/* Centered Content Area */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 gap-6">
          {/* Topics Checklist */}
          <div className="w-full max-w-3xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold text-lg flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                Your Completed Topics
              </h2>
              <div className="flex items-center gap-4">
                <button onClick={handleClearAll}
                  className="text-xs font-medium transition-all hover:scale-105 cursor-pointer" style={{ color: "#64748b" }}>
                  Clear All
                </button>
                <span className="text-xs" style={{ color: "#374151" }}>|</span>
                <button onClick={() => setSelectedTopics(COMPLETED_TOPICS.map((t) => t.id))}
                  className="text-xs font-medium transition-all hover:scale-105 cursor-pointer" style={{ color: "#8b5cf6" }}>
                  Select All
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {COMPLETED_TOPICS.map((t) => (
                <button key={t.id} onClick={() => handleTopicToggle(t.id)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border transition-all cursor-pointer hover:scale-[1.01]"
                  style={{
                    backgroundColor: selectedTopics.includes(t.id) ? "rgba(16,185,129,0.1)" : "#1a1a2e",
                    borderColor: selectedTopics.includes(t.id) ? "rgba(16,185,129,0.5)" : "#2a2a3e",
                  }}>
                  {selectedTopics.includes(t.id) ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-600 flex-shrink-0" />
                  )}
                  <span className="text-sm" style={{ color: selectedTopics.includes(t.id) ? "#fff" : "#94a3b8" }}>{t.name}</span>
                </button>
              ))}
            </div>
            <p className="text-xs mt-3 text-center" style={{ color: "#64748b" }}>
              {selectedTopics.length} of {COMPLETED_TOPICS.length} topics selected
            </p>
          </div>

          {/* Mode Selection */}
          <div className="w-full max-w-3xl">
            <h2 className="text-white font-semibold text-lg mb-4 text-center">Choose Your Mode</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button onClick={() => { setSelectedMode("quiz"); }} disabled={!hasSelection}
                className={`p-6 rounded-2xl border text-left transition-all hover:scale-[1.02] cursor-pointer ${!hasSelection ? "opacity-50 cursor-not-allowed" : ""}`}
                style={{ backgroundColor: "#1a1a2e", borderColor: selectedMode === "quiz" ? "#10b981" : "#2a2a3e" }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center"><Play className="w-5 h-5 text-white" /></div>
                  <div><h3 className="text-white font-semibold">Quiz Me</h3><p className="text-xs" style={{ color: "#64748b" }}>MCQ + Short Response</p></div>
                </div>
                <p className="text-sm" style={{ color: "#94a3b8" }}>Instant feedback with AI grading.</p>
              </button>
              <button onClick={() => { setSelectedMode("paper"); }} disabled={!hasSelection}
                className={`p-6 rounded-2xl border text-left transition-all hover:scale-[1.02] cursor-pointer ${!hasSelection ? "opacity-50 cursor-not-allowed" : ""}`}
                style={{ backgroundColor: "#1a1a2e", borderColor: selectedMode === "paper" ? "#3b82f6" : "#2a2a3e" }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center"><FileText className="w-5 h-5 text-white" /></div>
                  <div><h3 className="text-white font-semibold">Practice Paper</h3><p className="text-xs" style={{ color: "#64748b" }}>Mock exam + upload</p></div>
                </div>
                <p className="text-sm" style={{ color: "#94a3b8" }}>Upload script, get 3-pane graded view.</p>
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            {selectedMode === "quiz" && hasSelection && (
              <button onClick={() => { setPhase("difficulty"); }}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl text-white font-medium transition-all hover:scale-105 cursor-pointer">
                <Sparkles className="w-4 h-4" />Start Quiz
              </button>
            )}
            {selectedMode === "paper" && hasSelection && (
              <button onClick={() => setPhase("paper")}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl text-white font-medium transition-all hover:scale-105 cursor-pointer">
                <FileText className="w-4 h-4" />Start Practice Paper
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== DIFFICULTY SELECTOR ====================
  if (phase === "difficulty") {
    return (
      <div className="h-screen flex flex-col items-center justify-center" style={{ backgroundColor: "#0d0d14" }}>
        <div className="max-w-2xl w-full px-8">
          <div className="text-center mb-8">
            <h1 className="text-white font-bold text-3xl mb-2">Select Difficulty</h1>
            <p className="text-sm" style={{ color: "#64748b" }}>{selectedTopics.length} topics selected</p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {([
              { key: "easy" as const, label: "Easy", desc: "2 quick questions", color: "#10b981", time: "~5 min" },
              { key: "medium" as const, label: "Medium", desc: "3 mixed questions", color: "#f59e0b", time: "~15 min" },
              { key: "hard" as const, label: "Hard", desc: "4 challenging questions", color: "#ef4444", time: "~25 min" },
            ]).map((d) => (
              <button key={d.key} onClick={() => { setDifficulty(d.key); setQuizIndex(0); setQuizAnswers({}); setAnswerSubmitted(false); setOptionSelected(null); setPhase("quiz"); }}
                className="p-6 rounded-2xl border text-center transition-all hover:scale-105 cursor-pointer"
                style={{ backgroundColor: "#1a1a2e", borderColor: `${d.color}40` }}>
                <h3 className="text-white font-bold text-lg mb-1" style={{ color: d.color }}>{d.label}</h3>
                <p className="text-xs mb-2" style={{ color: "#94a3b8" }}>{d.desc}</p>
                <p className="text-[10px]" style={{ color: "#64748b" }}>{d.time}</p>
              </button>
            ))}
          </div>
          <div className="text-center mt-6">
            <button onClick={() => setPhase("selection")} className="text-sm transition-all hover:scale-105 cursor-pointer" style={{ color: "#64748b" }}>← Back to Topics</button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== QUIZ INTERFACE ====================
  if (phase === "quiz" && currentQ) {
    return (
      <div className="h-screen flex flex-col overflow-y-auto" style={{ backgroundColor: "#0d0d14" }}>
        {/* Header */}
        <div className="px-8 py-4 border-b flex items-center justify-between flex-shrink-0" style={{ borderColor: "#1a1a2e" }}>
          <div className="flex items-center gap-3">
            <button onClick={reset} className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105 cursor-pointer" style={{ backgroundColor: "#1a1a2e", color: "#94a3b8" }}>Back</button>
            <div><h1 className="text-white font-bold text-lg">Quiz Me</h1><p className="text-xs" style={{ color: "#64748b" }}>{difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} • {currentQ.type === "mcq" ? "MCQ" : "Short Response"}</p></div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium" style={{ color: "#94a3b8" }}>{quizIndex + 1} / {questions.length}</span>
            <div className="w-32 h-2 rounded-full overflow-hidden" style={{ backgroundColor: "#1a1a2e" }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${((quizIndex + 1) / questions.length) * 100}%`, background: "linear-gradient(90deg, #10b981, #14b8a6)" }} />
            </div>
          </div>
        </div>
        {/* Centered Question Card */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-3xl">
            <div className="rounded-2xl p-6 border" style={{ backgroundColor: "#1a1a2e", borderColor: "#2a2a3e" }}>
              <div className="flex items-start gap-3 mb-4">
                <span className="px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider" style={{ backgroundColor: currentQ.type === "mcq" ? "rgba(139,92,246,0.2)" : "rgba(59,130,246,0.2)", color: currentQ.type === "mcq" ? "#a78bfa" : "#60a5fa" }}>
                  {currentQ.type === "mcq" ? "MCQ" : "Short"}
                </span>
                <span className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold text-white" style={{ backgroundColor: "#1e1b4b" }}>{quizIndex + 1}</span>
                <p className="text-white font-medium text-lg flex-1">{currentQ.question}</p>
              </div>

              {/* MCQ */}
              {currentQ.type === "mcq" && currentQ.options && (
                <div className="space-y-2">
                  {currentQ.options.map((opt, idx) => {
                    const sel = optionSelected === opt;
                    const corr = opt === currentQ.correctAnswer;
                    const showCorrect = answerSubmitted && corr;
                    const showWrong = answerSubmitted && sel && !corr;
                    return (
                      <button key={idx} onClick={() => handleMCQSelect(opt)} disabled={answerSubmitted}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm transition-all cursor-pointer ${showCorrect ? "border-emerald-500 bg-emerald-500/10" : showWrong ? "border-red-500 bg-red-500/10" : sel ? "border-violet-500 bg-violet-500/10" : ""}`}
                        style={{ backgroundColor: !sel && !showCorrect && !showWrong ? "#0d0d14" : undefined, borderColor: !sel && !showCorrect && !showWrong ? "#1a1a2e" : undefined, borderWidth: "1px" }}>
                        <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ backgroundColor: showCorrect ? "#10b981" : showWrong ? "#ef4444" : sel ? "#8b5cf6" : "#1a1a2e", color: (showCorrect || showWrong || sel) ? "#fff" : "#94a3b8" }}>
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className={showCorrect ? "text-emerald-400" : showWrong ? "text-red-400" : "text-gray-300"}>{opt}</span>
                        {showCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 ml-auto" />}
                        {showWrong && <X className="w-4 h-4 text-red-400 ml-auto" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Short Response */}
              {currentQ.type === "short" && (
                <div>
                  <textarea value={quizAnswers[currentQ.id] || ""} onChange={(e) => handleShortAnswer(e.target.value)} disabled={answerSubmitted} placeholder="Type your answer here..." rows={4}
                    className={`w-full text-white text-sm rounded-xl px-4 py-3 border outline-none resize-none cursor-text ${answerSubmitted ? "opacity-60" : "focus:border-violet-500/50"}`}
                    style={{ backgroundColor: answerSubmitted ? "#0a0a0f" : "#0d0d14", borderColor: "#1a1a2e" }} />
                  {!answerSubmitted && (
                    <button onClick={handleSubmitAnswer} disabled={!quizAnswers[currentQ.id]?.trim()}
                      className="mt-3 flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-all hover:scale-105 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ background: "linear-gradient(135deg, #8b5cf6, #6d28d9)" }}>
                      Submit Answer
                    </button>
                  )}
                </div>
              )}

              {/* AI Feedback */}
              {answerSubmitted && (
                <div className={`mt-4 p-4 rounded-xl border`} style={{ backgroundColor: isCorrect ? "rgba(16,185,129,0.05)" : "rgba(245,158,11,0.05)", borderColor: isCorrect ? "rgba(16,185,129,0.3)" : "rgba(245,158,11,0.3)" }}>
                  <div className="flex items-center gap-2 mb-2">
                    {isCorrect ? <Award className="w-5 h-5 text-emerald-400" /> : <AlertTriangle className="w-5 h-5 text-amber-400" />}
                    <span className={`font-medium text-sm ${isCorrect ? "text-emerald-400" : "text-amber-400"}`}>{isCorrect ? "Correct!" : "Good attempt"}</span>
                  </div>
                  <p className="text-xs font-semibold mb-1" style={{ color: "#94a3b8" }}>AI Feedback:</p>
                  <p className="text-sm leading-relaxed" style={{ color: "#cbd5e1" }}>{currentQ.aiFeedback || currentQ.explanation}</p>
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-6">
              <button onClick={() => { if (quizIndex > 0) { setQuizIndex((p) => p - 1); setAnswerSubmitted(false); setOptionSelected(null); } }} disabled={quizIndex === 0}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105 cursor-pointer" style={{ backgroundColor: "#1a1a2e", color: "#94a3b8" }}>
                <ChevronLeft className="w-4 h-4" />Previous
              </button>
              {answerSubmitted && quizIndex < questions.length - 1 && (
                <button onClick={() => { setQuizIndex((p) => p + 1); setAnswerSubmitted(false); setOptionSelected(null); }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-all hover:scale-105 cursor-pointer" style={{ background: "linear-gradient(135deg, #10b981, #14b8a6)" }}>
                  Next Question <ChevronRight className="w-4 h-4" />
                </button>
              )}
              {answerSubmitted && quizIndex === questions.length - 1 && (
                <button onClick={reset} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all hover:scale-105 cursor-pointer" style={{ backgroundColor: "#1a1a2e", color: "#94a3b8" }}>
                  <RotateCcw className="w-4 h-4" />Back to Topics
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== PAPER INTERFACE ====================
  if (phase === "paper") {
    return (
      <div className="h-screen flex flex-col" style={{ backgroundColor: "#0d0d14" }}>
        <div className="px-8 py-4 border-b flex items-center justify-between flex-shrink-0" style={{ borderColor: "#1a1a2e" }}>
          <div className="flex items-center gap-3">
            <button onClick={reset} className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105 cursor-pointer" style={{ backgroundColor: "#1a1a2e", color: "#94a3b8" }}>Back</button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center"><FileText className="w-4 h-4 text-white" /></div>
              <div><h1 className="text-white font-bold text-lg">Practice Paper</h1><p className="text-xs" style={{ color: "#64748b" }}>Total: {PAPER_QUESTIONS.reduce((s, q) => s + q.marks, 0)} marks</p></div>
            </div>
          </div>
        </div>
        {/* Centered Document */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-3xl">
            <div className="rounded-2xl p-8 border" style={{ backgroundColor: "#fafaf5", borderColor: "#e5e5e0" }}>
              <h2 className="text-center text-lg font-bold mb-1" style={{ color: "#1a1a2e" }}>PHYSICS MOCK EXAM — Electromagnetism</h2>
              <p className="text-center text-xs mb-6" style={{ color: "#64748b" }}>Time: 45 minutes | Total: {PAPER_QUESTIONS.reduce((s, q) => s + q.marks, 0)} marks</p>
              {PAPER_QUESTIONS.map((q, idx) => (
                <div key={q.id} className="mb-6 pb-6 border-b last:border-0" style={{ borderColor: "#e5e5e0" }}>
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ backgroundColor: "#1a1a2e", color: "#fff" }}>{idx + 1}</span>
                    <div className="flex-1">
                      <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "#2d2d2d" }}>{q.question}</p>
                      <span className="text-xs font-medium mt-1 inline-block" style={{ color: "#8b5cf6" }}>{q.marks} marks</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Centered Upload Zone */}
        <div className="flex-shrink-0 border-t p-6 flex items-center justify-center" style={{ borderColor: "#1a1a2e", backgroundColor: "#0a0a0f" }}>
          <div className="w-full max-w-2xl">
            <div onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files.length) handleUpload(e.dataTransfer.files); }}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-all ${dragOver ? "border-blue-500 bg-blue-500/5" : ""}`}
              style={{ backgroundColor: "#1a1a2e", borderColor: dragOver ? "#3b82f6" : "#2a2a3e" }}>
              <Upload className="w-8 h-8 mx-auto mb-2" style={{ color: dragOver ? "#3b82f6" : "#4a5568" }} />
              <p className="text-sm font-medium text-white mb-1">{dragOver ? "Drop files here" : "Drag & drop your answer script or click to browse"}</p>
              <p className="text-xs" style={{ color: "#64748b" }}>JPG, PNG, PDF (Max 10MB)</p>
              <input ref={fileInputRef} type="file" multiple onChange={(e) => e.target.files && handleUpload(e.target.files)} className="hidden" accept="image/*,.pdf" />
            </div>
            {uploadedFiles.length > 0 && (
              <div className="mt-3 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-xs" style={{ color: "#94a3b8" }}>{uploadedFiles.join(", ")} uploaded — grading...</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== GRADED VIEW (3-PANE LAYOUT) ====================
  return (
    <div className="h-screen flex flex-col" style={{ backgroundColor: "#0d0d14" }}>
      {/* Header */}
      <div className="px-8 py-4 border-b flex items-center justify-between flex-shrink-0" style={{ borderColor: "#1a1a2e" }}>
        <div className="flex items-center gap-3">
          <button onClick={reset} className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105 cursor-pointer" style={{ backgroundColor: "#1a1a2e", color: "#94a3b8" }}>Back</button>
          <div className="flex items-center gap-2"><GraduationCap className="w-5 h-5 text-emerald-400" /><h1 className="text-white font-bold text-xl">Graded Submission</h1></div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl" style={{ backgroundColor: "#1a1a2e", border: "1px solid #2a2a3e" }}>
          <Award className="w-5 h-5 text-amber-400" /><span className="text-sm font-semibold" style={{ color: "#fbbf24" }}>Score: 15/20 (75%)</span>
        </div>
      </div>

      {/* Widened 3-Pane Layout */}
      <div className="flex-1 flex overflow-hidden" style={{ padding: "0 2rem" }}>
        {/* LEFT: Question Paper */}
        <div className="flex-1 overflow-y-auto border-r pr-6" style={{ borderColor: "#1a1a2e", backgroundColor: "#0f0f18" }}>
          <h3 className="text-sm font-semibold uppercase tracking-wider mb-4 text-center" style={{ color: "#64748b" }}>Question Paper</h3>
          <div className="rounded-xl p-6 border text-left h-fit" style={{ backgroundColor: "#fafaf5", borderColor: "#e5e5e0" }}>
            <pre className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: "#2d2d2d", fontFamily: "'Courier New', monospace" }}>{GRADDED_MOCK.questionPaper}</pre>
          </div>
        </div>

        {/* CENTER: AI Feedback - Granular Feedback Cards */}
        <div className="flex-[1.5] overflow-y-auto border-r px-6" style={{ borderColor: "#1a1a2e" }}>
          <h3 className="text-sm font-semibold uppercase tracking-wider mb-4 text-center" style={{ color: "#64748b" }}>AI Feedback & Correctness</h3>
          <div className="space-y-4">
            {GRADDED_MOCK.feedbackCards.map((card) => (
              <div key={card.questionNum} className="rounded-xl border p-5" style={{ backgroundColor: "#1a1a2e", borderColor: "#2a2a3e" }}>
                {/* Question Header */}
                <div className="flex items-center gap-3 mb-4 pb-3 border-b" style={{ borderColor: "#2a2a3e" }}>
                  <span className="text-sm font-bold px-3 py-1 rounded-md" style={{ backgroundColor: "rgba(139,92,246,0.2)", color: "#a78bfa" }}>Q{card.questionNum}</span>
                  <h4 className="text-base font-semibold text-white">{card.questionTitle}</h4>
                </div>
                {/* Part Feedback Cards */}
                <div className="space-y-4">
                  {card.parts.map((part) => (
                    <div key={part.partLabel} className="rounded-lg p-4 border-l-4" style={{
                      backgroundColor: part.isCorrect ? "rgba(16,185,129,0.05)" : "rgba(249,115,22,0.05)",
                      borderColor: part.isCorrect ? "#10b981" : "#f97316",
                    }}>
                      <div className="flex items-start gap-3 mb-3">
                        {part.isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-bold" style={{ color: part.isCorrect ? "#10b981" : "#f97316" }}>{part.partLabel}</span>
                            <span className="text-sm font-medium" style={{ color: "#e2e8f0" }}>{part.partTitle}</span>
                          </div>
                          <p className="text-sm leading-relaxed" style={{ color: "#cbd5e1" }}>{part.feedback}</p>
                        </div>
                      </div>
                      {/* Score for this part */}
                      <div className="flex items-center justify-end mt-3 pt-2 border-t" style={{ borderColor: "#2a2a3e" }}>
                        <span className="text-xs" style={{ color: "#64748b" }}>{part.marksEarned}/{part.marksTotal} marks</span>
                      </div>
                      {/* Expected note for incorrect */}
                      {part.expectedNote && (
                        <div className="mt-3 p-3 rounded-lg text-left" style={{ backgroundColor: "rgba(249,115,22,0.08)" }}>
                          <p className="text-xs font-mono" style={{ color: "#fdba74" }}>{part.expectedNote}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {/* Agnes Comment */}
            <div className="rounded-xl p-5 border text-center" style={{ backgroundColor: "rgba(139,92,246,0.08)", borderColor: "rgba(139,92,246,0.2)" }}>
              <p className="text-sm leading-relaxed" style={{ color: "#c4b5fd" }}><strong>SimplifAI:</strong> {GRADDED_MOCK.agnesComment}</p>
            </div>
          </div>
        </div>

        {/* RIGHT: Student's Script */}
        <div className="flex-1 overflow-y-auto pl-6" style={{ backgroundColor: "#0f0f18" }}>
          <h3 className="text-sm font-semibold uppercase tracking-wider mb-4 text-center" style={{ color: "#64748b" }}>Student's Answer Script</h3>
          <div className="rounded-xl p-6 border text-left h-fit" style={{
            backgroundColor: "#fafaf5",
            borderColor: "#e5e5e0",
            fontFamily: "'Courier New', monospace",
            backgroundImage: "repeating-linear-gradient(transparent, transparent 27px, #e5e5e0 27px, #e5e5e0 28px)",
            backgroundSize: "100% 28px",
          }}>
            <pre className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: "#2d2d2d", lineHeight: "28px" }}>{GRADDED_MOCK.studentScript}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}