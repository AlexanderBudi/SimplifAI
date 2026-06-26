import { LogOut, User, FileText } from "lucide-react";
import { useAppStore } from "@/lib/store";

export default function SidebarFooter() {
  const { setActiveView, state } = useAppStore();

  return (
    <div className="border-t border-sidebar-border mx-3 mt-2 pt-2">
      {/* My Profile */}
      <div className="space-y-0.5">
        <button
          onClick={() => setActiveView("profile")}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group ${
            state.activeView === "profile"
              ? "bg-active-bg text-text-primary"
              : "text-text-secondary hover:bg-hover-bg hover:text-text-primary"
          }`}
        >
          <FileText className="w-4 h-4 flex-shrink-0 transition-colors duration-200" style={{ color: state.activeView === "profile" ? "#3b82f6" : "" }} />
          <span className="text-text-secondary group-hover:text-text-primary font-medium transition-colors duration-200 text-xs">
            My Profile
          </span>
        </button>
      </div>

      {/* User Profile Area */}
      <div className="mt-3 pt-3 border-t border-sidebar-border/50">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 hover:bg-hover-bg group">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center flex-shrink-0">
            <User className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="flex flex-col items-start truncate flex-1">
            <span className="text-text-primary font-medium text-xs truncate">
              User Account
            </span>
            <span className="text-text-muted text-[10px] truncate">
              user@simplifai.app
            </span>
          </div>
          <LogOut className="w-3.5 h-3.5 text-text-muted opacity-0 group-hover:opacity-100 transition-all duration-200" />
        </button>
      </div>
    </div>
  );
}