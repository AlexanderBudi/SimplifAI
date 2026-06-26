// ===== Subject/Teacher Types =====

export type LearningStyle = "visual" | "auditory" | "kinesthetic" | "readWrite";

export type TeacherSubject = "physics" | "biology" | "chemistry" | "mathematics" | "history" | "custom";

export interface Teacher {
  id: string;
  name: string;
  subject: TeacherSubject;
  avatar?: string;
  greeting: string;
}

export interface LearningStylePreferences {
  visual: number;        // 0-100
  auditory: number;      // 0-100
  kinesthetic: number;   // 0-100
  readWrite: number;     // 0-100
}

export interface SubjectCalibration {
  hasCompletedCalibration: boolean;
  interactionCount: number; // Tracks total messages in calibration (after file attachment)
  currentStyleIndex: number; // 0=visual, 1=auditory, 2=kinesthetic, 3=readWrite
  styleScores: {
    visual: number;        // 1-10
    auditory: number;      // 1-10
    kinesthetic: number;   // 1-10
    readWrite: number;     // 1-10
  };
  preferredStyle?: LearningStyle;
}

// ===== Pomodoro Timer Types =====

export type PomodoroState = "idle" | "study" | "break";

export interface PomodoroSettings {
  studyDuration: number;    // minutes
  breakDuration: number;    // minutes
  longBreakDuration: number; // minutes
  sessionsBeforeLongBreak: number;
  enableNotifications: boolean;
  idleThresholdMinutes: number; // Threshold for idle detection (default: 10)
}

export interface PomodoroStateInternal {
  status: PomodoroState;
  timeRemaining: number; // seconds
  currentSession: number; // which session count
  isRunning: boolean;
}

// ===== TTS Types =====

export interface TTSControlState {
  isPlaying: boolean;
  currentTime: number; // seconds into speech
  volume: number; // 0-1
  rate: number; // speech rate (0.5-2)
}

export interface TTSSettings {
  enabled: boolean;
  autoPlayAssistantMessages: boolean; // For auditory learners
  voiceURI: string | null;
}

// ===== Chat/Message Types =====

export interface CalibrationInstruction {
  interactionNumber: number; // 1-4
  stylePriority: LearningStyle;
  instructionText: string;
}

export const CALIBRATION_STYLES: LearningStyle[] = ["visual", "auditory", "kinesthetic", "readWrite"];

export const CALIBRATION_INSTRUCTIONS: Record<LearningStyle, string> = {
  visual: "INSTRUCTION: Teach this first chunk prioritizing VISUAL analogies. Use diagrams, color-coding, spatial arrangements, and visual metaphors in your explanation.",
  auditory: "INSTRUCTION: Teach this next chunk prioritizing AUDITORY/conversational explanations. Use rhythmic patterns, mnemonics, discussions, and phonetic associations.",
  kinesthetic: "INSTRUCTION: Teach this next chunk prioritizing KINESTHETIC (physical real-world activities). Use hands-on examples, simulations, movement-based learning, and practical applications.",
  readWrite: "INSTRUCTION: Teach this next chunk prioritizing READ/WRITE (summarization). Use lists, definitions, reading assignments, and written explanations.",
};

export interface ActiveRecallMethod {
  type: "feynman" | "blurt";
  prompt: string;
}

export const ACTIVE_RECALL_METHODS: ActiveRecallMethod[] = [
  {
    type: "feynman",
    prompt: "INSTRUCTION: Use the Feynman Technique. Ask the student to explain the concept they just learned as if teaching it to a complete novice. Provide guidance if they struggle.",
  },
  {
    type: "blurt",
    prompt: "INSTRUCTION: Use the Blunting Method. Ask the student to rewrite everything they remember about the topic from memory without looking at the chat, then offer to fill in the gaps.",
  },
];

// ===== Default Values =====

export const DEFAULT_TEACHERS: Teacher[] = [
  { id: "phys-1", name: "Dr. Maxwell", subject: "physics", greeting: "Let's unravel the mysteries of the universe!", avatar: "⚛️" },
  { id: "bio-1", name: "Prof. Darwin", subject: "biology", greeting: "Life is fascinating — let's explore it!", avatar: "🧬" },
  { id: "chem-1", name: "Dr. Curie", subject: "chemistry", greeting: "Everything is chemistry!", avatar: "⚗️" },
  { id: "math-1", name: "Prof. Euler", subject: "mathematics", greeting: "Numbers tell the story of reality.", avatar: "📐" },
  { id: "hist-1", name: "Prof. Herodotus", subject: "history", greeting: "Let's learn from the past to build the future.", avatar: "📜" },
];

export const DEFAULT_POMODORO_SETTINGS: PomodoroSettings = {
  studyDuration: 25,
  breakDuration: 5,
  longBreakDuration: 15,
  sessionsBeforeLongBreak: 4,
  enableNotifications: true,
  idleThresholdMinutes: 10,
};

export const DEFAULT_LEARNING_STYLE_PREFERENCES: LearningStylePreferences = {
  visual: 50,
  auditory: 50,
  kinesthetic: 50,
  readWrite: 50,
};

export const DEFAULT_TTS_SETTINGS: TTSSettings = {
  enabled: true,
  autoPlayAssistantMessages: false,
  voiceURI: null,
};