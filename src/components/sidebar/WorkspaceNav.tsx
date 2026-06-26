import { Home, Plus } from "lucide-react";

const workspaces = [
  { name: "Introductory", icon: Home, active: true },
];

export default function WorkspaceNav() {
  return (
    <div className="px-3 mb-2">
      {/* Section Header */}
      <div className="flex items-center justify-between px-3 mb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          Navigation
        </h3>
      </div>

      {/* Workspace List */}
      <div className="space-y-0.5">
        {workspaces.map((workspace) => (
          <button
            key={workspace.name}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group ${
              workspace.active
                ? "bg-active-bg text-text-primary"
                : "text-text-secondary hover:bg-hover-bg hover:text-text-primary"
            }`}
          >
            <workspace.icon
              className={`w-4 h-4 flex-shrink-0 transition-colors ${
                workspace.active
                  ? "text-accent-blue"
                  : "text-text-muted group-hover:text-text-secondary"
              }`}
            />
            <span className="truncate font-medium">{workspace.name}</span>
          </button>
        ))}

        {/* Add Workspace Button */}
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-text-muted hover:text-text-secondary hover:bg-hover-bg transition-all duration-200 group mt-1">
          <Plus className="w-4 h-4 flex-shrink-0 transition-colors" />
          <span className="font-medium">New Workspace</span>
        </button>
      </div>
    </div>
  );
}