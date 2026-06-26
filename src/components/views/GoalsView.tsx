"use client";

import { useState, useEffect, useRef } from "react";
import {
  Flame,
  CheckCircle2,
  Circle,
  RotateCcw,
  Trophy,
  Calendar,
  Target,
  Trash2,
  Plus,
} from "lucide-react";
import { useAppStore } from "@/lib/store";

export default function GoalsView() {
  const {
    state,
    dispatch,
    toggleDailyGoal,
    toggleWeeklyGoal,
    resetAllGoals,
    addDailyGoal,
    addWeeklyGoal,
    deleteGoal,
    forceResetCycle,
  } = useAppStore();

  const { dailyGoals, weeklyGoals, dailyStreak, weeklyStreak, lastDailyCompletion, lastWeeklyCompletion } = state;

  // Local state for add goal inputs
  const [dailyInput, setDailyInput] = useState("");
  const [weeklyInput, setWeeklyInput] = useState("");
  const dailyInputRef = useRef<HTMLInputElement>(null);
  const weeklyInputRef = useRef<HTMLInputElement>(null);

  // ---- Streak Evaluation Effects ----
  // Daily streak: increment when all daily goals are complete and not completed today
  useEffect(() => {
    const allDailyDone = dailyGoals.length > 0 && dailyGoals.every((g) => g.completed);
    const today = new Date().toDateString();
    if (allDailyDone && lastDailyCompletion !== today) {
      dispatch({ type: "INCREMENT_DAILY_STREAK" });
      dispatch({ type: "SET_LAST_DAILY_COMPLETION", payload: today });
    }
  }, [dailyGoals, lastDailyCompletion, dispatch]);

  // Weekly streak: increment when all weekly goals are complete and not completed today
  useEffect(() => {
    const allWeeklyDone = weeklyGoals.length > 0 && weeklyGoals.every((g) => g.completed);
    const today = new Date().toDateString();
    if (allWeeklyDone && lastWeeklyCompletion !== today) {
      dispatch({ type: "INCREMENT_WEEKLY_STREAK" });
      dispatch({ type: "SET_LAST_WEEKLY_COMPLETION", payload: today });
    }
  }, [weeklyGoals, lastWeeklyCompletion, dispatch]);

  // Format date for display
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "Not completed yet";
    // dateStr is from toDateString(), e.g. "Sat Jun 25 2026"
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const handleAddDaily = () => {
    const text = dailyInput.trim();
    if (text) {
      addDailyGoal(text);
      setDailyInput("");
      dailyInputRef.current?.focus();
    }
  };

  const handleAddWeekly = () => {
    const text = weeklyInput.trim();
    if (text) {
      addWeeklyGoal(text);
      setWeeklyInput("");
      weeklyInputRef.current?.focus();
    }
  };

  const handleDeleteGoal = (id: string) => {
    deleteGoal(id);
  };

  // Counts
  const dailyDone = dailyGoals.filter((g) => g.completed).length;
  const weeklyDone = weeklyGoals.filter((g) => g.completed).length;
  const dailyTotal = dailyGoals.length;
  const weeklyTotal = weeklyGoals.length;
  const dailyPercent = dailyTotal > 0 ? Math.round((dailyDone / dailyTotal) * 100) : 0;
  const weeklyPercent = weeklyTotal > 0 ? Math.round((weeklyDone / weeklyTotal) * 100) : 0;
  const dailyComplete = dailyDone === dailyTotal && dailyTotal > 0;
  const weeklyComplete = weeklyDone === weeklyTotal && weeklyTotal > 0;

  return (
    <div className="h-screen overflow-y-auto" style={{ backgroundColor: "#0d0d14" }}>
      {/* Header with Streak */}
      <div className="px-8 py-6 border-b" style={{ borderColor: "#1a1a2e" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
              <Target className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-2xl">Goals</h1>
              <p className="text-sm" style={{ color: "#64748b" }}>
                Track your daily and weekly progress
              </p>
            </div>
          </div>

          {/* Streak Badges */}
          <div className="flex items-center gap-3">
            {/* Daily Streak Badge */}
            <div
              className="px-5 py-3 rounded-2xl border flex items-center gap-3"
              style={{
                backgroundColor: dailyStreak > 0 ? "rgba(249,115,22,0.1)" : "#1a1a2e",
                borderColor: dailyStreak > 0 ? "rgba(249,115,22,0.3)" : "#2a2a3e",
              }}
            >
              <Flame className={`w-6 h-6 ${dailyStreak > 0 ? "text-orange-500" : "text-gray-600"}`} />
              <div>
                <p className="text-2xl font-bold text-white">{dailyStreak}</p>
                <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color: "#64748b" }}>
                  Daily Streak
                </p>
              </div>
            </div>

            {/* Weekly Streak Badge */}
            <div
              className="px-5 py-3 rounded-2xl border flex items-center gap-3"
              style={{
                backgroundColor: weeklyStreak > 0 ? "rgba(139,92,246,0.1)" : "#1a1a2e",
                borderColor: weeklyStreak > 0 ? "rgba(139,92,246,0.3)" : "#2a2a3e",
              }}
            >
              <Trophy className={`w-6 h-6 ${weeklyStreak > 0 ? "text-purple-400" : "text-gray-600"}`} />
              <div>
                <p className="text-2xl font-bold text-white">{weeklyStreak}</p>
                <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color: "#64748b" }}>
                  Weekly Streak
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Split Column */}
      <div className="px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Goals */}
          <div className="rounded-2xl border p-6" style={{ backgroundColor: "#1a1a2e", borderColor: "#2a2a3e" }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-400" />
                <h2 className="text-white font-bold text-lg">Daily Goals</h2>
              </div>
              <span className="text-sm font-medium" style={{ color: dailyComplete ? "#10b981" : "#94a3b8" }}>
                {dailyDone}/{dailyTotal}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="mb-5 h-3 rounded-full overflow-hidden" style={{ backgroundColor: "#0d0d14" }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${dailyPercent}%`,
                  background: dailyComplete
                    ? "linear-gradient(90deg, #10b981, #14b8a6)"
                    : "linear-gradient(90deg, #3b82f6, #6366f1)",
                }}
              />
            </div>

            {/* Status */}
            <div className="mb-4 p-3 rounded-xl flex items-center gap-2" style={{ backgroundColor: dailyComplete ? "rgba(16,185,129,0.1)" : "rgba(59,130,246,0.1)" }}>
              {dailyComplete ? (
                <>
                  <Trophy className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm font-medium text-emerald-400">All done! Daily streak incremented! 🔥</span>
                </>
              ) : (
                <>
                  <Target className="w-4 h-4 text-blue-400" />
                  <span className="text-sm font-medium" style={{ color: "#93c5fd" }}>
                    {dailyTotal - dailyDone} goal{dailyTotal - dailyDone !== 1 ? "s" : ""} remaining
                  </span>
                </>
              )}
            </div>

            {/* Last Completion Date */}
            <div className="mb-4 text-xs" style={{ color: "#64748b" }}>
              Last completed: <span style={{ color: "#94a3b8" }}>{formatDate(lastDailyCompletion)}</span>
            </div>

            {/* Checklist */}
            <div className="space-y-1 mb-4">
              {dailyGoals.map((goal) => (
                <div
                  key={goal.id}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all hover:bg-white/5 group"
                >
                  <button
                    onClick={() => toggleDailyGoal(goal.id)}
                    className="flex-shrink-0"
                  >
                    {goal.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-600" />
                    )}
                  </button>
                  <span
                    className={`flex-1 text-sm ${goal.completed ? "line-through opacity-50" : ""}`}
                    style={{ color: goal.completed ? "#64748b" : "#e2e8f0" }}
                  >
                    {goal.text}
                  </span>
                  <button
                    onClick={() => handleDeleteGoal(goal.id)}
                    className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Delete goal"
                  >
                    <Trash2 className="w-4 h-4 text-gray-600 hover:text-red-400" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Goal Input */}
            <div className="flex items-center gap-2">
              <input
                ref={dailyInputRef}
                type="text"
                value={dailyInput}
                onChange={(e) => setDailyInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleAddDaily(); }}
                placeholder="Add new daily goal..."
                className="flex-1 bg-transparent text-sm outline-none placeholder-gray-600 text-white border-b border-transparent focus:border-violet-500/50 transition-all pb-1"
              />
              <button
                onClick={handleAddDaily}
                disabled={!dailyInput.trim()}
                className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                style={{
                  background: dailyInput.trim() ? "linear-gradient(135deg, #8b5cf6, #6d28d9)" : "#1a1a2e",
                  color: dailyInput.trim() ? "#fff" : "#64748b",
                }}
                title="Add goal"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekly Goals */}
          <div className="rounded-2xl border p-6" style={{ backgroundColor: "#1a1a2e", borderColor: "#2a2a3e" }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-purple-400" />
                <h2 className="text-white font-bold text-lg">Weekly Goals</h2>
              </div>
              <span className="text-sm font-medium" style={{ color: weeklyComplete ? "#10b981" : "#94a3b8" }}>
                {weeklyDone}/{weeklyTotal}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="mb-5 h-3 rounded-full overflow-hidden" style={{ backgroundColor: "#0d0d14" }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${weeklyPercent}%`,
                  background: weeklyComplete
                    ? "linear-gradient(90deg, #10b981, #14b8a6)"
                    : "linear-gradient(90deg, #8b5cf6, #6d28d9)",
                }}
              />
            </div>

            {/* Status */}
            <div className="mb-4 p-3 rounded-xl flex items-center gap-2" style={{ backgroundColor: weeklyComplete ? "rgba(16,185,129,0.1)" : "rgba(139,92,246,0.1)" }}>
              {weeklyComplete ? (
                <>
                  <Trophy className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm font-medium text-emerald-400">All done! Weekly streak incremented! 🎉</span>
                </>
              ) : (
                <>
                  <Target className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-medium" style={{ color: "#c4b5fd" }}>
                    {weeklyTotal - weeklyDone} goal{weeklyTotal - weeklyDone !== 1 ? "s" : ""} remaining
                  </span>
                </>
              )}
            </div>

            {/* Last Completion Date */}
            <div className="mb-4 text-xs" style={{ color: "#64748b" }}>
              Last completed: <span style={{ color: "#94a3b8" }}>{formatDate(lastWeeklyCompletion)}</span>
            </div>

            {/* Checklist */}
            <div className="space-y-1 mb-4">
              {weeklyGoals.map((goal) => (
                <div
                  key={goal.id}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all hover:bg-white/5 group"
                >
                  <button
                    onClick={() => toggleWeeklyGoal(goal.id)}
                    className="flex-shrink-0"
                  >
                    {goal.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-600" />
                    )}
                  </button>
                  <span
                    className={`flex-1 text-sm ${goal.completed ? "line-through opacity-50" : ""}`}
                    style={{ color: goal.completed ? "#64748b" : "#e2e8f0" }}
                  >
                    {goal.text}
                  </span>
                  <button
                    onClick={() => handleDeleteGoal(goal.id)}
                    className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Delete goal"
                  >
                    <Trash2 className="w-4 h-4 text-gray-600 hover:text-red-400" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Goal Input */}
            <div className="flex items-center gap-2">
              <input
                ref={weeklyInputRef}
                type="text"
                value={weeklyInput}
                onChange={(e) => setWeeklyInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleAddWeekly(); }}
                placeholder="Add new weekly goal..."
                className="flex-1 bg-transparent text-sm outline-none placeholder-gray-600 text-white border-b border-transparent focus:border-violet-500/50 transition-all pb-1"
              />
              <button
                onClick={handleAddWeekly}
                disabled={!weeklyInput.trim()}
                className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                style={{
                  background: weeklyInput.trim() ? "linear-gradient(135deg, #8b5cf6, #6d28d9)" : "#1a1a2e",
                  color: weeklyInput.trim() ? "#fff" : "#64748b",
                }}
                title="Add goal"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Reset Button */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={resetAllGoals}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all hover:scale-105"
            style={{ backgroundColor: "#1a1a2e", color: "#94a3b8", border: "1px solid #2a2a3e" }}
          >
            <RotateCcw className="w-4 h-4" />
            Reset All Goals
          </button>
        </div>

        {/* Hidden Test Function */}
        <div className="mt-4 flex justify-center">
          <button
            onClick={() => {
              forceResetCycle();
            }}
            className="px-4 py-2 rounded-lg text-[10px] font-mono transition-all opacity-20 hover:opacity-100"
            style={{ backgroundColor: "#0d0d14", color: "#374151" }}
            title="Hidden test: Ctrl+Shift+T"
          >
            [forceResetCycle]
          </button>
        </div>
      </div>
    </div>
  );
}