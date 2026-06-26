export { StoreProvider, useAppStore } from "./appStore";
export type {
  AppState,
  AppContextType,
  AppAction,
  ViewType,
  ChatMessage,
  Lecture,
  Flashcard,
} from "./appStore";
export type {
  Teacher,
  TeacherSubject,
  LearningStyle,
  LearningStylePreferences,
  SubjectCalibration,
  PomodoroState,
  PomodoroSettings,
  PomodoroStateInternal,
  TTSSettings,
} from "../types";
export type { UserProfile, AttentionDiagnosis, Gender, EducationLevel } from "@/lib/profileTypes";
