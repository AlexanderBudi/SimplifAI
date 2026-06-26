"use client";

import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { useAppStore } from "@/lib/store";

// Lazy load views for better performance
const ChatView = lazy(() => import("@/components/ChatView"));
const PracticeView = lazy(() => import("@/components/views/PracticeView"));
const FlashcardsView = lazy(() => import("@/components/views/FlashcardsView"));
const StudyNotesView = lazy(() => import("@/components/views/StudyNotesView"));
const CheatSheetGeneratorView = lazy(() => import("@/components/views/CheatSheetGeneratorView"));
const MindMapView = lazy(() => import("@/components/views/MindMapView"));
const GoalsView = lazy(() => import("@/components/views/GoalsView"));
const IntroductoryView = lazy(() => import("@/components/views/IntroductoryView"));
const ProfilePage = lazy(() => import("@/components/ProfilePage"));

function LoadingSpinner() {
  return (
    <div className="h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: "#8b5cf6" }} />
        <p className="text-sm" style={{ color: "#64748b" }}>
          Loading...
        </p>
      </div>
    </div>
  );
}

function ViewContent() {
  const { state } = useAppStore();

  const renderView = () => {
    switch (state.activeView) {
      case "introductory":
        return <IntroductoryView />;
      case "chat":
        return <ChatView />;
      case "practice":
        return <PracticeView />;
      case "flashcards":
        return <FlashcardsView />;
      case "studyNotes":
        return <StudyNotesView />;
      case "cheatSheet":
        return <CheatSheetGeneratorView />;
      case "mindMap":
        return <MindMapView />;
      case "goals":
        return <GoalsView />;
      case "profile":
        return <ProfilePage />;
      default:
        return <IntroductoryView />;
    }
  };

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <div className="h-screen">{renderView()}</div>
    </Suspense>
  );
}

export default function ViewRouter() {
  return <ViewContent />;
}