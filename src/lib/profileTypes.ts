export type Gender = "male" | "female" | "other";
export type EducationLevel =
  | "Primary School"
  | "Lower Secondary"
  | "Upper Secondary"
  | "O-Level Student"
  | "A-Level Student"
  | "Diploma Holder"
  | "Bachelor's Degree"
  | "Master's Degree"
  | "PhD Candidate"
  | "Vocational Training"
  | "Casual Learner"
  | "Other";
export type AttentionDiagnosis = "none" | "mild" | "moderate";

export interface AttentionQuestion {
  questionIndex: number;
  question: string;
  options: Array<{
    label: string;
    score: number;
  }>;
  selectedScore: number | null;
}

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  educationLevel: EducationLevel;
  attentionAssessment: {
    questions: AttentionQuestion[];
    totalScore: number;
    diagnosis: AttentionDiagnosis;
    recommendations: string[];
  };
  memberSince: string;
  assessmentCompletedAt: string | null;
  aiFeedback: string[];
}

export interface ProfileState {
  profile: UserProfile | null;
  hasCompletedOnboarding: boolean;
}

export const DEFAULT_ATTENTION_QUESTIONS: Omit<AttentionQuestion, "selectedScore">[] = [
  {
    questionIndex: 1,
    question: "How long can you study before needing a break?",
    options: [
      { label: "Less than 10 min", score: 3 },
      { label: "10-30 min", score: 2 },
      { label: "More than 30 min", score: 1 },
    ],
  },
  {
    questionIndex: 2,
    question: "How often do external things distract you while studying?",
    options: [
      { label: "Always", score: 3 },
      { label: "Sometimes", score: 2 },
      { label: "Rarely", score: 1 },
    ],
  },
  {
    questionIndex: 3,
    question: "Do you feel the need to move around or fidget when sitting still?",
    options: [
      { label: "Constantly", score: 3 },
      { label: "Occasionally", score: 2 },
      { label: "No", score: 1 },
    ],
  },
  {
    questionIndex: 4,
    question: "Do you start multiple tasks and struggle to finish them?",
    options: [
      { label: "Always", score: 3 },
      { label: "Sometimes", score: 2 },
      { label: "No", score: 1 },
    ],
  },
];

export const ATTENTION_RECOMMENDATIONS: Record<AttentionDiagnosis, string[]> = {
  none: [
    "Great focus! You can study for extended periods without frequent breaks.",
    "Try the Pomodoro timer with longer study sessions (30-40 min).",
    "Challenge yourself with complex topics that require deep concentration.",
    "Help others study — your focus skills are strong!",
  ],
  mild: [
    "Take short breaks every 15-20 minutes to recharge.",
    "Study in a quiet space with minimal distractions.",
    "Try the Pomodoro technique (25 min study / 5 min break).",
    "Keep a water bottle nearby and stay hydrated while studying.",
  ],
  moderate: [
    "Use shorter study intervals (10-15 minutes) with frequent breaks.",
    "Study with a friend or in a group setting for accountability.",
    "Try active learning techniques — stand up, walk while reviewing notes.",
    "Consider a distraction-free environment like a library.",
  ],
};

export const PROFILE_STORAGE_KEY = "agnes_user_profile";
export const ONBOARDING_STORAGE_KEY = "agnes_has_completed_onboarding";