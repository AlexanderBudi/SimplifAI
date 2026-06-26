"use client";

import { useEffect, useState } from "react";
import { ONBOARDING_STORAGE_KEY } from "@/lib/profileTypes";
import Sidebar from "@/components/sidebar/Sidebar";
import ViewRouter from "@/components/ViewRouter";
import Mascot from "@/components/Mascot";
import OnboardingWizard from "@/components/OnboardingWizard";

export default function AppWrapper({ children }: { children: React.ReactNode }) {
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const hasOnboarded = localStorage.getItem(ONBOARDING_STORAGE_KEY);
      if (!hasOnboarded) {
        setShowOnboarding(true);
      }
    }
  }, []);

  if (showOnboarding) {
    return (
      <div className="h-screen w-screen overflow-y-auto" style={{ backgroundColor: "#0a0a0f" }}>
        <OnboardingWizard />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      {/* Fixed Sidebar */}
      <Sidebar />

      {/* Main Content Canvas - View Swapping Area */}
      <main className="flex-1 h-screen overflow-hidden" style={{ backgroundColor: "#0d0d14" }}>
        <ViewRouter />
      </main>

      {/* Global Mascot */}
      <Mascot />
    </div>
  );
}