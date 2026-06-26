"use client";

import { useAppStore } from "@/lib/store";
import type { Teacher } from "@/lib/types";

export default function TeacherSelector() {
  const { state, setActiveTeacher, teachers, activeTeacherId } = useAppStore();

  return (
    <div className="px-3 mb-2">
      {/* Section Header */}
      <div className="flex items-center justify-between px-3 mb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#64748b" }}>
          Teachers
        </h3>
      </div>

      {/* Teacher List */}
      <div className="space-y-0.5">
        {teachers.map((teacher: Teacher) => {
          const isActive = teacher.id === activeTeacherId;
          return (
            <button
              key={teacher.id}
              onClick={() => setActiveTeacher(teacher.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group ${
                isActive
                  ? "bg-active-bg text-text-primary"
                  : "text-text-secondary hover:bg-hover-bg hover:text-text-primary"
              }`}
            >
              <span className="text-lg flex-shrink-0">{teacher.avatar || "👨‍🏫"}</span>
              <div className="flex flex-col items-start truncate flex-1">
                <span className="font-medium text-xs truncate">{teacher.name}</span>
                <span className="text-text-muted text-[10px] truncate capitalize">
                  {teacher.subject}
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