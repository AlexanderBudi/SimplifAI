"use client";

import { useState } from "react";
import {
  LayoutGrid,
  Zap,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Briefcase,
  Star,
  Plus,
  BookOpen,
} from "lucide-react";

import WorkspaceNav from "./WorkspaceNav";
import LecturesSection from "./LecturesSection";
import CoreFeatures from "./CoreFeatures";
import SidebarFooter from "./SidebarFooter";
import TeacherSelector from "./TeacherSelector";
import PomodoroTimer from "@/components/PomodoroTimer";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`relative h-screen flex flex-col border-r border-sidebar-border transition-all duration-300 ease-in-out ${
        collapsed ? "w-[72px]" : "w-[280px]"
      }`}
      style={{ backgroundColor: "#06060a" }}
    >
      {/* Header / Logo Area */}
      <div
        className={`flex items-center h-14 border-b border-sidebar-border px-4 transition-all duration-300 ${
          collapsed ? "justify-center" : "justify-between"
        }`}
        style={{ backgroundColor: "#06060a" }}
      >
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
              <LayoutGrid className="w-4 h-4 text-white" />
            </div>
            <span className="text-text-primary font-bold text-lg tracking-tight">
              SimplifAI
            </span>
          </div>
        )}
        {collapsed && (
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
            <LayoutGrid className="w-4 h-4 text-white" />
          </div>
        )}

        {/* Collapse Toggle Button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-hover-bg transition-colors duration-200"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4 text-text-secondary" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-text-secondary" />
          )}
        </button>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden py-4">
        {/* Pomodoro Timer */}
        {!collapsed && <PomodoroTimer />}

        {/* Workspace Navigation Section */}
        {!collapsed && <WorkspaceNav />}
        {collapsed && (
          <div className="flex flex-col items-center gap-1 py-2">
            <button
              className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-hover-bg transition-colors duration-200 group relative"
              title="Workspaces"
            >
              <Briefcase className="w-5 h-5 text-text-secondary group-hover:text-text-primary transition-colors" />
            </button>
          </div>
        )}

        {/* Divider */}
        {!collapsed && (
          <div className="mx-4 my-4 border-t border-sidebar-border" />
        )}

        {/* Teacher Selector */}
        {!collapsed && <TeacherSelector />}

        {/* Lectures Section */}
        {!collapsed && <LecturesSection />}
        {collapsed && (
          <div className="flex flex-col items-center gap-1 py-2">
            <button
              className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-hover-bg transition-colors duration-200 group relative"
              title="Lectures"
            >
              <BookOpen className="w-5 h-5 text-text-secondary group-hover:text-text-primary transition-colors" />
            </button>
          </div>
        )}

        {/* Divider */}
        {!collapsed && (
          <div className="mx-4 my-4 border-t border-sidebar-border" />
        )}

        {/* Core Features Section */}
        {!collapsed && <CoreFeatures />}
        {collapsed && (
          <div className="flex flex-col items-center gap-1 py-2">
            <button
              className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-hover-bg transition-colors duration-200 group relative"
              title="Study Tools"
            >
              <Zap className="w-5 h-5 text-text-secondary group-hover:text-text-primary transition-colors" />
            </button>
          </div>
        )}
      </div>

      {/* Footer Area */}
      {!collapsed && <SidebarFooter />}
      {collapsed && (
        <div
          className="flex flex-col items-center gap-1 pb-4 pt-2 border-t border-sidebar-border"
          style={{ backgroundColor: "#06060a" }}
        >
          <button
            className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-hover-bg transition-colors duration-200 group"
            title="Settings"
          >
            <Settings className="w-5 h-5 text-text-secondary group-hover:text-text-primary transition-colors" />
          </button>
          <button
            className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-hover-bg transition-colors duration-200 group"
            title="Tutorial"
          >
            <HelpCircle className="w-5 h-5 text-text-secondary group-hover:text-text-primary transition-colors" />
          </button>
        </div>
      )}
    </aside>
  );
}