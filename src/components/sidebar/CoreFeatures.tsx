"use client";

import {
  Zap,
  MessageSquare,
  BarChart3,
  Database,
  PenTool,
  LayoutGrid,
  Target,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import type { ViewType } from "@/lib/store";

const features = [
  { name: "AI Assistant", icon: Zap, view: "chat" as ViewType, description: "Chat with SimplifAI" },
  { name: "Practice", icon: PenTool, view: "practice" as ViewType, description: "Test yourself" },
  { name: "Flashcards", icon: LayoutGrid, view: "flashcards" as ViewType, description: "Review terms" },
  { name: "Study Notes", icon: MessageSquare, view: "studyNotes" as ViewType, description: "Organize info" },
  { name: "Cheat Sheet", icon: BarChart3, view: "cheatSheet" as ViewType, description: "Generate summaries" },
  { name: "Mind Map", icon: Database, view: "mindMap" as ViewType, description: "Visual learning" },
  { name: "Goals", icon: Target, view: "goals" as ViewType, description: "Track progress" },
];

export default function CoreFeatures() {
  const { state, setActiveView } = useAppStore();

  return (
    <div className="px-3 mb-2">
      {/* Section Header */}
      <div className="flex items-center justify-between px-3 mb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          Study Tools
        </h3>
      </div>

      {/* Feature List */}
      <div className="space-y-0.5">
        {features.map((feature) => {
          const isActive = state.activeView === feature.view;
          return (
            <button
              key={feature.name}
              onClick={() => setActiveView(feature.view)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group ${
                isActive
                  ? "bg-active-bg text-text-primary"
                  : "text-text-secondary hover:bg-hover-bg hover:text-text-primary"
              }`}
            >
              <feature.icon
                className={`w-4 h-4 flex-shrink-0 transition-colors ${
                  isActive
                    ? "text-accent-blue"
                    : "text-text-muted group-hover:text-accent-violet"
                }`}
              />
              <div className="flex flex-col items-start truncate flex-1">
                <span className="font-medium transition-colors duration-200 truncate text-xs">
                  {feature.name}
                </span>
                <span className="text-text-muted text-[10px] leading-none transition-colors duration-200 truncate">
                  {feature.description}
                </span>
              </div>
              {isActive && (
                <div className="w-1.5 h-1.5 rounded-full bg-accent-blue flex-shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}