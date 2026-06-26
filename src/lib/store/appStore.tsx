"use client";

import { createContext, Reducer, Dispatch, useContext, useReducer } from "react";
import {
  Teacher,
  LearningStylePreferences,
  SubjectCalibration,
  PomodoroSettings,
  PomodoroStateInternal,
  TTSSettings,
  DEFAULT_TEACHERS,
  DEFAULT_LEARNING_STYLE_PREFERENCES,
  DEFAULT_POMODORO_SETTINGS,
  DEFAULT_TTS_SETTINGS,
  LearningStyle,
  CALIBRATION_STYLES,
  CALIBRATION_INSTRUCTIONS,
} from "../types";
import { setApiKey } from "../apiConfig";
import type { UserProfile } from "@/lib/profileTypes";
import { PROFILE_STORAGE_KEY } from "@/lib/profileTypes";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface Lecture {
  id: string;
  name: string;
  messages: ChatMessage[];
  createdAt: number;
  studyNotes: string;
  teacherId: string;
  flashcards: Flashcard[];
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  createdAt: number;
}

export type ViewType =
  | "chat"
  | "practice"
  | "flashcards"
  | "studyNotes"
  | "cheatSheet"
  | "mindMap"
  | "goals"
  | "introductory"
  | "profile";

export interface GoalItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface AppState {
  activeView: ViewType;
  teachers: Teacher[];
  activeTeacherId: string;
  lectures: Lecture[];
  activeLectureId: string | null;
  draftMessages: ChatMessage[];
  calibrationStates: Record<string, SubjectCalibration>;
  learningStylePreferences: LearningStylePreferences;
  teacherStyleOverrides: Record<string, LearningStylePreferences>;
  apiKey: string | null;
  pomodoro: PomodoroStateInternal;
  pomodoroSettings: PomodoroSettings;
  ttsSettings: TTSSettings;
  dailyGoals: GoalItem[];
  weeklyGoals: GoalItem[];
  dailyStreak: number;
  weeklyStreak: number;
  lastDailyCompletion: string | null;
  lastWeeklyCompletion: string | null;
}

export interface AppContextType {
  state: AppState;
  dispatch: Dispatch<AppAction>;
  teachers: Teacher[];
  activeTeacherId: string;
  setActiveView: (view: ViewType) => void;
  setActiveTeacher: (teacherId: string) => void;
  getActiveTeacher: () => Teacher | undefined;
  getFilteredLectures: (query: string) => Lecture[];
  addChatMessage: (message: ChatMessage) => void;
  clearChatMessages: () => void;
  getCurrentMessages: () => ChatMessage[];
  createLecture: (name?: string) => void;
  deleteLecture: (id: string) => void;
  renameLecture: (id: string, newName: string) => void;
  loadLecture: (id: string) => void;
  setStoredApiKey: (key: string) => void;
  removeApiKey: () => void;
  hasConfiguredApiKey: () => boolean;
  updateLearningStylePreference: (style: LearningStyle, value: number) => void;
  getEffectiveLearningStyles: () => LearningStylePreferences;
  getCalibrationState: (teacherId: string) => SubjectCalibration;
  incrementCalibrationInteraction: (teacherId: string) => number;
  completeCalibration: (teacherId: string, style: LearningStyle) => void;
  getNextCalibrationInstruction: (teacherId: string) => { interactionNumber: number; instructionText: string } | null;
  startPomodoro: () => void;
  pausePomodoro: () => void;
  resetPomodoro: () => void;
  skipPomodoroSession: () => void;
  tickPomodoro: () => void;
  updatePomodoroSettings: (settings: Partial<PomodoroSettings>) => void;
  toggleTTS: () => void;
  toggleAutoPlayTTS: () => void;
  setTTSVoice: (voiceURI: string) => void;
  speakText: (text: string) => void;
  pauseSpeech: () => void;
  resumeSpeech: () => void;
  stopSpeech: () => void;
  toggleDailyGoal: (id: string) => void;
  toggleWeeklyGoal: (id: string) => void;
  addDailyGoal: (text: string) => void;
  addWeeklyGoal: (text: string) => void;
  deleteGoal: (id: string) => void;
  resetAllGoals: () => void;
  evaluateAndIncrementStreaks: () => void;
  forceResetCycle: () => void;
  getUserProfile: () => UserProfile | null;
}

export type AppAction =
  | { type: "SET_VIEW"; payload: ViewType }
  | { type: "SET_ACTIVE_TEACHER"; payload: string }
  | { type: "ADD_DRAFT_MESSAGE"; payload: ChatMessage }
  | { type: "ADD_LECTURE_MESSAGE"; payload: { lectureId: string; message: ChatMessage } }
  | { type: "CLEAR_DRAFT_MESSAGES" }
  | { type: "CLEAR_LECTURE_MESSAGES"; payload: string }
  | { type: "CREATE_LECTURE"; payload: { name?: string; teacherId?: string } }
  | { type: "DELETE_LECTURE"; payload: string }
  | { type: "RENAME_LECTURE"; payload: { id: string; name: string } }
  | { type: "LOAD_LECTURE"; payload: string }
  | { type: "UPDATE_NOTES"; payload: { lectureId: string; notes: string } }
  | { type: "INCREMENT_CALIBRATION"; payload: string }
  | { type: "COMPLETE_CALIBRATION"; payload: { teacherId: string; style: LearningStyle } }
  | { type: "UPDATE_LEARNING_STYLE"; payload: { style: LearningStyle; value: number } }
  | { type: "UPDATE_TEACHER_STYLE_OVERRIDE"; payload: { teacherId: string; preferences: LearningStylePreferences } }
  | { type: "SET_API_KEY"; payload: string }
  | { type: "REMOVE_API_KEY" }
  | { type: "START_POMODORO" }
  | { type: "PAUSE_POMODORO" }
  | { type: "RESET_POMODORO" }
  | { type: "SKIP_POMODORO_SESSION" }
  | { type: "TICK_POMODORO" }
  | { type: "UPDATE_POMODORO_SETTINGS"; payload: Partial<PomodoroSettings> }
  | { type: "TOGGLE_TTS" }
  | { type: "TOGGLE_AUTOPLAY_TTS" }
  | { type: "SET_TTS_VOICE"; payload: string }
  | { type: "TOGGLE_DAILY_GOAL"; payload: string }
  | { type: "TOGGLE_WEEKLY_GOAL"; payload: string }
  | { type: "ADD_GOAL"; payload: { id: string; type: "daily" | "weekly"; text: string } }
  | { type: "DELETE_GOAL"; payload: string }
  | { type: "RESET_ALL_GOALS" }
  | { type: "INCREMENT_DAILY_STREAK" }
  | { type: "INCREMENT_WEEKLY_STREAK" }
  | { type: "RESET_STREAK" }
  | { type: "SET_LAST_DAILY_COMPLETION"; payload: string }
  | { type: "SET_LAST_WEEKLY_COMPLETION"; payload: string };

const initialState: AppState = {
  activeView: "introductory",
  teachers: DEFAULT_TEACHERS,
  activeTeacherId: "phys-1",
  lectures: [
    {
      id: "lec-1",
      name: "Kirchhoff's Laws Deep Dive",
      messages: [],
      createdAt: Date.now() - 86400000 * 3,
      studyNotes: "No notes generated.",
      teacherId: "phys-1",
      flashcards: [],
    },
  ],
  activeLectureId: null,
  draftMessages: [],
  calibrationStates: {},
  learningStylePreferences: DEFAULT_LEARNING_STYLE_PREFERENCES,
  teacherStyleOverrides: {},
  apiKey: null,
  pomodoro: {
    status: "idle",
    timeRemaining: DEFAULT_POMODORO_SETTINGS.studyDuration * 60,
    currentSession: 1,
    isRunning: false,
  },
  pomodoroSettings: DEFAULT_POMODORO_SETTINGS,
  ttsSettings: DEFAULT_TTS_SETTINGS,
  dailyGoals: [
    { id: "dg1", text: "Study for 30 minutes", completed: false },
    { id: "dg2", text: "Review flashcards", completed: false },
    { id: "dg3", text: "Practice quiz", completed: false },
  ],
  weeklyGoals: [
    { id: "wg1", text: "Complete project milestone", completed: false },
    { id: "wg2", text: "Read 2 articles", completed: false },
  ],
  dailyStreak: 0,
  weeklyStreak: 0,
  lastDailyCompletion: null,
  lastWeeklyCompletion: null,
};

const appReducer: Reducer<AppState, AppAction> = (state, action) => {
  switch (action.type) {
    case "SET_VIEW":
      return { ...state, activeView: action.payload };
    case "SET_ACTIVE_TEACHER": {
      const filtered = state.lectures.filter((l) => l.teacherId === action.payload);
      return { ...state, activeTeacherId: action.payload, activeLectureId: null, lectures: filtered, activeView: "chat" };
    }
    case "ADD_DRAFT_MESSAGE":
      return { ...state, draftMessages: [...state.draftMessages, action.payload] };
    case "ADD_LECTURE_MESSAGE":
      return {
        ...state,
        lectures: state.lectures.map((l) =>
          l.id === action.payload.lectureId ? { ...l, messages: [...l.messages, action.payload.message] } : l
        ),
      };
    case "CLEAR_DRAFT_MESSAGES":
      return { ...state, draftMessages: [] };
    case "CLEAR_LECTURE_MESSAGES":
      return { ...state, lectures: state.lectures.map((l) => (l.id === action.payload ? { ...l, messages: [] } : l)) };
    case "CREATE_LECTURE": {
      const nl: Lecture = {
        id: `lec-${Date.now()}`,
        name: action.payload.name || `Session ${state.lectures.length + 1}`,
        messages: [],
        createdAt: Date.now(),
        studyNotes: "No notes.",
        teacherId: action.payload.teacherId ?? state.activeTeacherId,
        flashcards: [],
      };
      return { ...state, lectures: [nl, ...state.lectures], activeLectureId: nl.id };
    }
    case "DELETE_LECTURE": {
      const f = state.lectures.filter((l) => l.id !== action.payload);
      return { ...state, lectures: f, activeLectureId: state.activeLectureId === action.payload ? null : state.activeLectureId };
    }
    case "RENAME_LECTURE":
      return { ...state, lectures: state.lectures.map((l) => (l.id === action.payload.id ? { ...l, name: action.payload.name } : l)) };
    case "LOAD_LECTURE":
      return { ...state, activeLectureId: action.payload, activeView: "chat" };
    case "UPDATE_NOTES":
      return { ...state, lectures: state.lectures.map((l) => (l.id === action.payload.lectureId ? { ...l, studyNotes: action.payload.notes } : l)) };
    case "INCREMENT_CALIBRATION": {
      const defaultCal: SubjectCalibration = {
        hasCompletedCalibration: false,
        interactionCount: 0,
        currentStyleIndex: 0,
        styleScores: { visual: 5, auditory: 5, kinesthetic: 5, readWrite: 5 },
      };
      const cur = state.calibrationStates[action.payload] || defaultCal;
      return {
        ...state,
        calibrationStates: { ...state.calibrationStates, [action.payload]: { ...cur, interactionCount: cur.interactionCount + 1 } },
      };
    }
    case "COMPLETE_CALIBRATION":
      return {
        ...state,
        calibrationStates: {
          ...state.calibrationStates,
          [action.payload.teacherId]: {
            hasCompletedCalibration: true,
            interactionCount: 4,
            currentStyleIndex: 4,
            styleScores: { visual: 5, auditory: 5, kinesthetic: 5, readWrite: 5 },
            preferredStyle: action.payload.style,
          },
        },
      };
    case "UPDATE_LEARNING_STYLE":
      return { ...state, learningStylePreferences: { ...state.learningStylePreferences, [action.payload.style]: action.payload.value } };
    case "UPDATE_TEACHER_STYLE_OVERRIDE":
      return { ...state, teacherStyleOverrides: { ...state.teacherStyleOverrides, [action.payload.teacherId]: action.payload.preferences } };
    case "SET_API_KEY":
      return { ...state, apiKey: action.payload };
    case "REMOVE_API_KEY":
      return { ...state, apiKey: null };
    case "START_POMODORO":
      return { ...state, pomodoro: { ...state.pomodoro, status: "study", isRunning: true, timeRemaining: state.pomodoro.timeRemaining || state.pomodoroSettings.studyDuration * 60 } };
    case "PAUSE_POMODORO":
      return { ...state, pomodoro: { ...state.pomodoro, isRunning: false } };
    case "RESET_POMODORO":
      return { ...state, pomodoro: { status: "idle", timeRemaining: state.pomodoroSettings.studyDuration * 60, currentSession: 1, isRunning: false } };
    case "SKIP_POMODORO_SESSION": {
      const wasStudy = state.pomodoro.status === "study";
      return {
        ...state,
        pomodoro: {
          ...state.pomodoro,
          status: wasStudy ? "break" : "study",
          timeRemaining: wasStudy ? state.pomodoroSettings.breakDuration * 60 : state.pomodoroSettings.studyDuration * 60,
          currentSession: wasStudy ? state.pomodoro.currentSession + 1 : state.pomodoro.currentSession,
          isRunning: false,
        },
      };
    }
    case "TICK_POMODORO": {
      if (!state.pomodoro.isRunning) return state;
      const newTime = state.pomodoro.timeRemaining - 1;
      if (newTime <= 0) {
        const wasStudy = state.pomodoro.status === "study";
        return {
          ...state,
          pomodoro: {
            status: wasStudy ? "break" : "study",
            timeRemaining: wasStudy ? state.pomodoroSettings.breakDuration * 60 : state.pomodoroSettings.studyDuration * 60,
            currentSession: wasStudy ? state.pomodoro.currentSession + 1 : state.pomodoro.currentSession,
            isRunning: false,
          },
        };
      }
      return { ...state, pomodoro: { ...state.pomodoro, timeRemaining: newTime } };
    }
    case "UPDATE_POMODORO_SETTINGS": {
      const u = { ...state.pomodoroSettings, ...action.payload };
      return { ...state, pomodoroSettings: u, pomodoro: state.pomodoro.status === "idle" ? { ...state.pomodoro, timeRemaining: u.studyDuration * 60 } : state.pomodoro };
    }
    case "TOGGLE_TTS":
      return { ...state, ttsSettings: { ...state.ttsSettings, enabled: !state.ttsSettings.enabled } };
    case "TOGGLE_AUTOPLAY_TTS":
      return { ...state, ttsSettings: { ...state.ttsSettings, autoPlayAssistantMessages: !state.ttsSettings.autoPlayAssistantMessages } };
    case "SET_TTS_VOICE":
      return { ...state, ttsSettings: { ...state.ttsSettings, voiceURI: action.payload } };
    case "TOGGLE_DAILY_GOAL":
      return { ...state, dailyGoals: state.dailyGoals.map((g) => (g.id === action.payload ? { ...g, completed: !g.completed } : g)) };
    case "TOGGLE_WEEKLY_GOAL":
      return { ...state, weeklyGoals: state.weeklyGoals.map((g) => (g.id === action.payload ? { ...g, completed: !g.completed } : g)) };
    case "ADD_GOAL":
      return action.payload.type === "daily"
        ? { ...state, dailyGoals: [...state.dailyGoals, { id: action.payload.id, text: action.payload.text, completed: false }] }
        : { ...state, weeklyGoals: [...state.weeklyGoals, { id: action.payload.id, text: action.payload.text, completed: false }] };
    case "DELETE_GOAL":
      return { ...state, dailyGoals: state.dailyGoals.filter((g) => g.id !== action.payload), weeklyGoals: state.weeklyGoals.filter((g) => g.id !== action.payload) };
    case "RESET_ALL_GOALS":
      return { ...state, dailyGoals: state.dailyGoals.map((g) => ({ ...g, completed: false })), weeklyGoals: state.weeklyGoals.map((g) => ({ ...g, completed: false })) };
    case "INCREMENT_DAILY_STREAK":
      return { ...state, dailyStreak: state.dailyStreak + 1 };
    case "INCREMENT_WEEKLY_STREAK":
      return { ...state, weeklyStreak: state.weeklyStreak + 1 };
    case "RESET_STREAK":
      return { ...state, dailyStreak: 0, weeklyStreak: 0 };
    case "SET_LAST_DAILY_COMPLETION":
      return { ...state, lastDailyCompletion: action.payload };
    case "SET_LAST_WEEKLY_COMPLETION":
      return { ...state, lastWeeklyCompletion: action.payload };
    default:
      return state;
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const setActiveView = (view: ViewType) => dispatch({ type: "SET_VIEW", payload: view });
  const setActiveTeacher = (teacherId: string) => dispatch({ type: "SET_ACTIVE_TEACHER", payload: teacherId });
  const getActiveTeacher = () => state.teachers.find((t) => t.id === state.activeTeacherId);

  const addChatMessage = (message: ChatMessage) => {
    if (state.activeLectureId) {
      dispatch({ type: "ADD_LECTURE_MESSAGE", payload: { lectureId: state.activeLectureId, message } });
    } else {
      dispatch({ type: "ADD_DRAFT_MESSAGE", payload: message });
    }
  };

  const clearChatMessages = () => {
    if (state.activeLectureId) {
      dispatch({ type: "CLEAR_LECTURE_MESSAGES", payload: state.activeLectureId });
    } else {
      dispatch({ type: "CLEAR_DRAFT_MESSAGES" });
    }
  };

  const getCurrentMessages = (): ChatMessage[] => {
    if (state.activeLectureId) {
      const lecture = state.lectures.find((l) => l.id === state.activeLectureId);
      return lecture?.messages || [];
    }
    return state.draftMessages;
  };

  const createLecture = (name?: string) => dispatch({ type: "CREATE_LECTURE", payload: { name, teacherId: state.activeTeacherId } });
  const deleteLecture = (id: string) => dispatch({ type: "DELETE_LECTURE", payload: id });
  const renameLecture = (id: string, newName: string) => dispatch({ type: "RENAME_LECTURE", payload: { id, name: newName } });
  const loadLecture = (id: string) => dispatch({ type: "LOAD_LECTURE", payload: id });

  const getFilteredLectures = (query: string) => {
    const filtered = state.lectures.filter((l) => l.teacherId === state.activeTeacherId);
    if (!query.trim()) return filtered;
    return filtered.filter((l) => l.name.toLowerCase().includes(query.toLowerCase()));
  };

  const setStoredApiKey = (key: string) => {
    dispatch({ type: "SET_API_KEY", payload: key });
    if (typeof window !== "undefined") setApiKey(key);
  };
  const removeApiKey = () => {
    dispatch({ type: "REMOVE_API_KEY" });
    if (typeof window !== "undefined") localStorage.removeItem("agnes_ai_api_key");
  };
  const hasConfiguredApiKey = () => !!state.apiKey;

  const updateLearningStylePreference = (style: LearningStyle, value: number) =>
    dispatch({ type: "UPDATE_LEARNING_STYLE", payload: { style, value } });

  const getEffectiveLearningStyles = (): LearningStylePreferences => {
    const override = state.teacherStyleOverrides[state.activeTeacherId];
    return override || state.learningStylePreferences;
  };

  const getCalibrationState = (teacherId: string): SubjectCalibration => {
    return state.calibrationStates[teacherId] || {
      hasCompletedCalibration: false,
      interactionCount: 0,
      currentStyleIndex: 0,
      styleScores: { visual: 5, auditory: 5, kinesthetic: 5, readWrite: 5 },
    };
  };

  // Generate random score 1-10 for demo
  const generateRandomScore = (): number => Math.floor(Math.random() * 10) + 1;

  const incrementCalibrationInteraction = (teacherId: string): number => {
    dispatch({ type: "INCREMENT_CALIBRATION", payload: teacherId });
    const cs = getCalibrationState(teacherId);
    return cs.interactionCount;
  };

  const completeCalibration = (teacherId: string, style: LearningStyle) => {
    dispatch({ type: "COMPLETE_CALIBRATION", payload: { teacherId, style } });
  };

  const getNextCalibrationInstruction = (teacherId: string): { interactionNumber: number; instructionText: string } | null => {
    const cs = getCalibrationState(teacherId);
    if (cs.hasCompletedCalibration) return null;
    // 4 interactions per learning style
    const styleIndex = Math.min(cs.interactionCount % 4, 3);
    const styleName = CALIBRATION_STYLES[styleIndex] as LearningStyle;
    const interactionInStyle = (cs.interactionCount / 4) + 1;
    return {
      interactionNumber: interactionInStyle,
      instructionText: CALIBRATION_INSTRUCTIONS[styleName],
    };
  };

  const startPomodoro = () => dispatch({ type: "START_POMODORO" });
  const pausePomodoro = () => dispatch({ type: "PAUSE_POMODORO" });
  const resetPomodoro = () => dispatch({ type: "RESET_POMODORO" });
  const skipPomodoroSession = () => dispatch({ type: "SKIP_POMODORO_SESSION" });
  const tickPomodoro = () => dispatch({ type: "TICK_POMODORO" });
  const updatePomodoroSettings = (s: Partial<PomodoroSettings>) => dispatch({ type: "UPDATE_POMODORO_SETTINGS", payload: s });

  const toggleTTS = () => dispatch({ type: "TOGGLE_TTS" });
  const toggleAutoPlayTTS = () => dispatch({ type: "TOGGLE_AUTOPLAY_TTS" });
  const setTTSVoice = (v: string) => dispatch({ type: "SET_TTS_VOICE", payload: v });
  const speakText = (text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(u);
  };
  const pauseSpeech = () => { if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.pause(); };
  const resumeSpeech = () => { if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.resume(); };
  const stopSpeech = () => { if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel(); };

  const toggleDailyGoal = (id: string) => dispatch({ type: "TOGGLE_DAILY_GOAL", payload: id });
  const toggleWeeklyGoal = (id: string) => dispatch({ type: "TOGGLE_WEEKLY_GOAL", payload: id });
  const addDailyGoal = (text: string) => dispatch({ type: "ADD_GOAL", payload: { id: `dg-${Date.now()}`, type: "daily", text } });
  const addWeeklyGoal = (text: string) => dispatch({ type: "ADD_GOAL", payload: { id: `wg-${Date.now()}`, type: "weekly", text } });
  const deleteGoal = (id: string) => dispatch({ type: "DELETE_GOAL", payload: id });
  const resetAllGoals = () => dispatch({ type: "RESET_ALL_GOALS" });

  const evaluateAndIncrementStreaks = () => {
    const today = new Date().toDateString();
    const allDaily = state.dailyGoals.length > 0 && state.dailyGoals.every((g) => g.completed);
    const allWeekly = state.weeklyGoals.length > 0 && state.weeklyGoals.every((g) => g.completed);
    if (allDaily && state.lastDailyCompletion !== today) {
      dispatch({ type: "INCREMENT_DAILY_STREAK" });
      dispatch({ type: "SET_LAST_DAILY_COMPLETION", payload: today });
    }
    if (allWeekly && state.lastWeeklyCompletion !== today) {
      dispatch({ type: "INCREMENT_WEEKLY_STREAK" });
      dispatch({ type: "SET_LAST_WEEKLY_COMPLETION", payload: today });
    }
  };

  const forceResetCycle = () => {
    dispatch({ type: "RESET_ALL_GOALS" });
    dispatch({ type: "RESET_STREAK" });
  };

  const getUserProfile = (): UserProfile | null => {
    if (typeof window === "undefined") return null;
    const data = localStorage.getItem(PROFILE_STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  };

  const value: AppContextType = {
    state, dispatch, teachers: state.teachers, activeTeacherId: state.activeTeacherId,
    setActiveView, setActiveTeacher, getActiveTeacher, getFilteredLectures,
    addChatMessage, clearChatMessages, getCurrentMessages,
    createLecture, deleteLecture, renameLecture, loadLecture,
    setStoredApiKey, removeApiKey, hasConfiguredApiKey,
    updateLearningStylePreference, getEffectiveLearningStyles,
    getCalibrationState, incrementCalibrationInteraction, completeCalibration, getNextCalibrationInstruction,
    startPomodoro, pausePomodoro, resetPomodoro, skipPomodoroSession, tickPomodoro, updatePomodoroSettings,
    toggleTTS, toggleAutoPlayTTS, setTTSVoice, speakText, pauseSpeech, resumeSpeech, stopSpeech,
    toggleDailyGoal, toggleWeeklyGoal, addDailyGoal, addWeeklyGoal, deleteGoal, resetAllGoals,
    evaluateAndIncrementStreaks, forceResetCycle, getUserProfile,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore(): AppContextType {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppStore must be used within StoreProvider");
  }
  return context;
}