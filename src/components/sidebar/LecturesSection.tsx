"use client";

import { useState, useRef, useEffect } from "react";
import {
  BookOpen,
  Plus,
  Search,
  MoreVertical,
  Pencil,
  Trash2,
  Clock,
  X,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import type { Lecture } from "@/lib/store";

export default function LecturesSection() {
  const { state, createLecture, deleteLecture, renameLecture, loadLecture, getFilteredLectures } = useAppStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [contextMenu, setContextMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  // New state for create modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newLectureName, setNewLectureName] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const modalInputRef = useRef<HTMLInputElement>(null);

  // Close context menu on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setContextMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Focus input when editing
  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  // Focus modal input when shown
  useEffect(() => {
    if (showCreateModal && modalInputRef.current) {
      modalInputRef.current.focus();
    }
  }, [showCreateModal]);

  const filteredLectures = getFilteredLectures(searchQuery);

  const handleContextMenu = (e: React.MouseEvent, lecture: Lecture) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ id: lecture.id, x: e.clientX, y: e.clientY });
  };

  const handleRename = (lecture: Lecture) => {
    setEditingId(lecture.id);
    setEditValue(lecture.name);
    setContextMenu(null);
  };

  const handleRenameSubmit = () => {
    if (editingId && editValue.trim()) {
      renameLecture(editingId, editValue.trim());
    }
    setEditingId(null);
    setEditValue("");
  };

  const handleDeleteRequest = (id: string) => {
    setConfirmDelete(id);
    setContextMenu(null);
  };

  const handleDeleteConfirm = () => {
    if (confirmDelete) {
      deleteLecture(confirmDelete);
      setConfirmDelete(null);
    }
  };

  const handleLoadLecture = (id: string) => {
    loadLecture(id);
    setContextMenu(null);
  };

  // New handlers for create modal
  const handleOpenCreateModal = () => {
    setShowCreateModal(true);
    setNewLectureName("");
    setContextMenu(null);
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
    setNewLectureName("");
  };

  const handleCreateConfirm = () => {
    const name = newLectureName.trim();
    if (name) {
      createLecture(name);
      handleCloseCreateModal();
    }
  };

  const handleCreateKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCreateConfirm();
    }
    if (e.key === "Escape") {
      handleCloseCreateModal();
    }
  };

  const formatDate = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(hours / 24);

    if (hours < 1) return "Just now";
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <div className="px-3 mb-2">
      {/* Section Header */}
      <div className="flex items-center justify-between px-3 mb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#64748b" }}>
          Lectures
        </h3>
        <button
          onClick={handleOpenCreateModal}
          className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-all hover:scale-105"
          style={{ backgroundColor: "rgba(139, 92, 246, 0.15)", color: "#a78bfa" }}
          title="Create New Lecture"
        >
          <Plus className="w-3 h-3" />
          New
        </button>
      </div>

      {/* Search Bar */}
      <div className="px-3 mb-2">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl border transition-colors focus-within:border-violet-500/40" style={{ backgroundColor: "#0d0d14", borderColor: "#1a1a2e" }}>
          <Search className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "#4a5568" }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search lectures..."
            className="flex-1 bg-transparent text-xs outline-none placeholder-gray-600"
            style={{ color: "#f1f5f9" }}
          />
        </div>
      </div>

      {/* Lecture List */}
      <div className="space-y-0.5 max-h-48 overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
        {filteredLectures.length === 0 ? (
          <div className="px-3 py-6 text-center">
            <p className="text-xs" style={{ color: "#4a5568" }}>
              {searchQuery ? "No lectures match your search" : "No lectures yet"}
            </p>
          </div>
        ) : (
          filteredLectures.map((lecture) => (
            <div
              key={lecture.id}
              className="group relative"
            >
              {/* Delete Confirmation Overlay */}
              {confirmDelete === lecture.id && (
                <div
                  className="absolute inset-0 z-10 rounded-xl flex items-center justify-center gap-2 backdrop-blur-sm"
                  style={{ backgroundColor: "rgba(10, 10, 15, 0.85)" }}
                >
                  <span className="text-[10px]" style={{ color: "#ef4444" }}>Delete?</span>
                  <button
                    onClick={handleDeleteConfirm}
                    className="px-2 py-0.5 rounded text-[10px] font-medium text-white"
                    style={{ backgroundColor: "#ef4444" }}
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => setConfirmDelete(null)}
                    className="px-2 py-0.5 rounded text-[10px] font-medium border"
                    style={{ borderColor: "#374151", color: "#9ca3af" }}
                  >
                    No
                  </button>
                </div>
              )}

              <div
                onClick={() => handleLoadLecture(lecture.id)}
                onContextMenu={(e) => handleContextMenu(e, lecture)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-200 group/item cursor-pointer ${
                  state.activeLectureId === lecture.id
                    ? "bg-active-bg"
                    : "hover:bg-hover-bg/50"
                }`}
                style={{
                  borderLeft: state.activeLectureId === lecture.id
                    ? "2px solid #8b5cf6"
                    : "2px solid transparent",
                }}
              >
                <BookOpen className="w-3.5 h-3.5 flex-shrink-0 transition-colors" style={{ color: state.activeLectureId === lecture.id ? "#8b5cf6" : "#4a5568" }} />

                {editingId === lecture.id ? (
                  <input
                    ref={inputRef}
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={handleRenameSubmit}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleRenameSubmit();
                      if (e.key === "Escape") {
                        setEditingId(null);
                        setEditValue("");
                      }
                    }}
                    className="flex-1 bg-transparent text-xs outline-none border-b border-violet-500 truncate"
                    style={{ color: "#f1f5f9" }}
                  />
                ) : (
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: "#e2e8f0" }}>
                      {lecture.name}
                    </p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Clock className="w-2.5 h-2.5" style={{ color: "#4a5568" }} />
                      <span className="text-[10px]" style={{ color: "#4a5568" }}>
                        {formatDate(lecture.createdAt)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Hover Actions */}
                {!editingId && (
                  <div className="flex items-center gap-0.5 opacity-0 group-hover/item:opacity-100 transition-opacity">
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRename(lecture);
                      }}
                      className="p-1 rounded transition-colors hover:bg-white/10 cursor-pointer"
                      title="Rename"
                    >
                      <Pencil className="w-3 h-3" style={{ color: "#94a3b8" }} />
                    </span>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteRequest(lecture.id);
                      }}
                      className="p-1 rounded transition-colors hover:bg-red-500/20 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3 text-red-400/70" />
                    </span>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        handleContextMenu(e, lecture);
                      }}
                      className="p-1 rounded transition-colors hover:bg-white/10 cursor-pointer"
                      title="More"
                    >
                      <MoreVertical className="w-3 h-3" style={{ color: "#94a3b8" }} />
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div
          ref={menuRef}
          className="fixed z-50 rounded-xl border shadow-xl overflow-hidden py-1 min-w-[160px]"
          style={{
            backgroundColor: "#1a1a2e",
            borderColor: "#2a2a3e",
            left: Math.min(contextMenu.x, typeof window !== "undefined" ? window.innerWidth - 180 : contextMenu.x),
            top: Math.min(contextMenu.y, typeof window !== "undefined" ? window.innerHeight - 120 : contextMenu.y),
          }}
        >
          {/* Find Lecture */}
          {filteredLectures.find((l) => l.id === contextMenu.id) && (
            <>
              <button
                onClick={() => handleLoadLecture(contextMenu.id)}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors hover:bg-white/5 text-left"
                style={{ color: "#e2e8f0" }}
              >
                <BookOpen className="w-3.5 h-3.5" style={{ color: "#8b5cf6" }} />
                Load Lecture
              </button>
              <div className="my-1 border-t" style={{ borderColor: "#2a2a3e" }} />
              <button
                onClick={() => {
                  const lecture = filteredLectures.find((l) => l.id === contextMenu.id);
                  if (lecture) handleRename(lecture);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors hover:bg-white/5 text-left"
                style={{ color: "#e2e8f0" }}
              >
                <Pencil className="w-3.5 h-3.5" style={{ color: "#94a3b8" }} />
                Rename
              </button>
              <button
                onClick={() => handleDeleteRequest(contextMenu.id)}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors hover:bg-red-500/10 text-left"
                style={{ color: "#f87171" }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </>
          )}
        </div>
      )}

      {/* Create Lecture Modal Overlay */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}
          onClick={handleCloseCreateModal}
        >
          <div
            className="w-full max-w-sm rounded-2xl border p-6 shadow-2xl"
            style={{ backgroundColor: "#1a1a2e", borderColor: "#2a2a3e" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold text-base">New Lecture</h3>
              <button
                onClick={handleCloseCreateModal}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-white/10"
                title="Cancel"
              >
                <X className="w-4 h-4" style={{ color: "#94a3b8" }} />
              </button>
            </div>

            {/* Input Field */}
            <div className="mb-5">
              <label className="block text-xs font-medium mb-2" style={{ color: "#94a3b8" }}>
                Lecture Name
              </label>
              <input
                ref={modalInputRef}
                type="text"
                value={newLectureName}
                onChange={(e) => setNewLectureName(e.target.value)}
                onKeyDown={handleCreateKeyDown}
                placeholder="Enter lecture name..."
                className="w-full bg-[#0d0d14] text-white text-sm outline-none rounded-xl px-4 py-3 border border-transparent focus:border-violet-500/50 transition-all placeholder-gray-600"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={handleCloseCreateModal}
                className="px-4 py-2 rounded-xl text-xs font-medium transition-all hover:scale-105"
                style={{ backgroundColor: "#0d0d14", color: "#94a3b8", border: "1px solid #2a2a3e" }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateConfirm}
                disabled={!newLectureName.trim()}
                className="px-5 py-2 rounded-xl text-xs font-medium text-white transition-all hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: newLectureName.trim()
                    ? "linear-gradient(135deg, #8b5cf6, #6d28d9)"
                    : "#1a1a2e",
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}