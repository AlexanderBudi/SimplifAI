"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { marked } from "marked";

// Configure marked for GitHub Flavored Markdown
marked.setOptions({
  gfm: true,
  breaks: true,
});

// Convert markdown to HTML for TipTap editor
async function markdownToHtml(md: string): Promise<string> {
  try {
    const rawHtml = await marked.parse(md);
    return typeof rawHtml === "string" ? rawHtml : String(rawHtml);
  } catch {
    return md;
  }
}
import {
  BookOpen,
  Edit3,
  Check,
  FileText,
  Quote,
  Download,
  Bold,
  Italic,
  Strikethrough,
  Heading1,
  Heading2,
  List,
  Code,
  Image as ImageIcon,
  Sigma,
  X,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import "katex/dist/katex.min.css";

// ===== Toolbar Button Component =====

interface ToolbarButtonProps {
  onClick: () => void;
  isActive: boolean;
  children: React.ReactNode;
  title: string;
}

function ToolbarButton({ onClick, isActive, children, title }: ToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      className="w-8 h-8 rounded flex items-center justify-center transition-all cursor-pointer"
      style={{
        backgroundColor: isActive ? "rgba(139,92,246,0.3)" : "transparent",
        color: isActive ? "#e2e8f0" : "#94a3b8",
        border: isActive ? "1px solid rgba(139,92,246,0.5)" : "1px solid #1e293b",
      }}
      title={title}
    >
      {children}
    </button>
  );
}

// ===== Horizontal Toolbar Button (for top toolbar) =====

interface HToolbarButtonProps {
  onClick: () => void;
  isActive?: boolean;
  children: React.ReactNode;
  title: string;
}

function HToolbarButton({ onClick, isActive, children, title }: HToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      className="w-7 h-7 rounded flex items-center justify-center transition-all cursor-pointer"
      style={{
        backgroundColor: isActive ? "rgba(139,92,246,0.3)" : "transparent",
        color: isActive ? "#e2e8f0" : "#94a3b8",
        border: isActive ? "1px solid rgba(139,92,246,0.5)" : "1px solid transparent",
      }}
      title={title}
    >
      {children}
    </button>
  );
}

// ===== Equation Modal Component =====

interface EquationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (latex: string) => void;
}

const EQUATION_SYMBOLS = [
  { label: "π", value: "\\pi" },
  { label: "θ", value: "\\theta" },
  { label: "α", value: "\\alpha" },
  { label: "β", value: "\\beta" },
  { label: "γ", value: "\\gamma" },
  { label: "∞", value: "\\infty" },
  { label: "≈", value: "\\approx" },
  { label: "≠", value: "\\neq" },
  { label: "≤", value: "\\leq" },
  { label: "≥", value: "\\geq" },
  { label: "√", value: "\\sqrt{}" },
  { label: "∫", value: "\\int_" },
  { label: "Σ", value: "\\sum_" },
  { label: "Π", value: "\\prod_" },
  { label: "lim", value: "\\lim_" },
  { label: "±", value: "\\pm" },
  { label: "×", value: "\\times" },
  { label: "÷", value: "\\div" },
  { label: "½", value: "\\frac{}{}" },
  { label: "^", value: "^{}" },
];

function EquationModal({ isOpen, onClose, onInsert }: EquationModalProps) {
  const [formulaInput, setFormulaInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setFormulaInput("");
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleInsert = () => {
    if (formulaInput.trim()) {
      onInsert(formulaInput.trim());
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleInsert();
    if (e.key === "Escape") onClose();
  };

  const insertSymbol = (symbol: string) => {
    setFormulaInput((prev) => prev + symbol);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center backdrop-blur-sm"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border p-6 shadow-2xl"
        style={{ backgroundColor: "#1a1a2e", borderColor: "#2a2a3e" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold text-base flex items-center gap-2">
            <Sigma className="w-5 h-5" style={{ color: "#8b5cf6" }} />
            Insert Equation
          </h3>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-white/10 cursor-pointer"
            title="Cancel"
          >
            <X className="w-4 h-4" style={{ color: "#94a3b8" }} />
          </button>
        </div>

        {/* Input Field */}
        <div className="mb-4">
          <label className="block text-xs font-medium mb-2" style={{ color: "#94a3b8" }}>
            LaTeX Formula
          </label>
          <input
            ref={inputRef}
            type="text"
            value={formulaInput}
            onChange={(e) => setFormulaInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g., E = mc^2"
            className="w-full bg-[#0d0d14] text-white text-sm outline-none rounded-xl px-4 py-3 border border-transparent focus:border-violet-500/50 transition-all placeholder-gray-600"
          />
        </div>

        {/* Symbol Grid */}
        <div className="mb-5">
          <p className="text-[10px] font-medium mb-2" style={{ color: "#64748b" }}>Quick Symbols</p>
          <div className="grid grid-cols-5 gap-1.5">
            {EQUATION_SYMBOLS.map((sym) => (
              <button
                key={sym.value}
                onClick={() => insertSymbol(sym.value)}
                className="px-2 py-1.5 rounded text-xs font-medium transition-all hover:scale-105 cursor-pointer"
                style={{
                  backgroundColor: "#0d0d14",
                  color: "#e2e8f0",
                  border: "1px solid #1e293b",
                }}
                title={sym.value}
              >
                {sym.label}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium transition-all hover:scale-105 cursor-pointer"
            style={{ backgroundColor: "#0d0d14", color: "#94a3b8", border: "1px solid #2a2a3e" }}
          >
            Cancel
          </button>
          <button
            onClick={handleInsert}
            disabled={!formulaInput.trim()}
            className="px-5 py-2 rounded-xl text-xs font-medium text-white transition-all hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            style={{
              background: formulaInput.trim()
                ? "linear-gradient(135deg, #8b5cf6, #6d28d9)"
                : "#1a1a2e",
            }}
          >
            Insert Equation
          </button>
        </div>
      </div>
    </div>
  );
}

// ===== Main Component =====

export default function StudyNotesView() {
  const { state, dispatch } = useAppStore();
  const lectures = state.lectures;
  const activeLectureId = state.activeLectureId;

  // Local state
  const [activeNoteId, setActiveNoteId] = useState<string | null>(activeLectureId);
  const [editMode, setEditMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showMathModal, setShowMathModal] = useState(false);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Sync activeNoteId when activeLectureId changes
  useEffect(() => {
    if (activeLectureId && !activeNoteId) {
      setActiveNoteId(activeLectureId);
    }
  }, [activeLectureId, activeNoteId]);

  // Close export menu on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Get the active lecture's notes
  const activeLecture = lectures.find((l) => l.id === activeNoteId);

  // Debounced auto-save
  const handleSave = useCallback((htmlContent: string) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    setSaveStatus("saving");
    saveTimeoutRef.current = setTimeout(() => {
      if (activeNoteId) {
        dispatch({
          type: "UPDATE_NOTES",
          payload: { lectureId: activeNoteId, notes: htmlContent },
        });
      }
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    }, 500);
  }, [activeNoteId, dispatch]);

  // TipTap Editor
  const editor = useEditor({
    extensions: [StarterKit, Image],
    content: "<p></p>",
    editorProps: {
      attributes: {
        class: "prose prose-invert max-w-none focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      if (editMode) {
        handleSave(editor.getHTML());
      }
    },
    editable: editMode,
  });

  // Convert markdown to HTML and set in editor when entering edit mode
  useEffect(() => {
    if (editMode && editor && activeLecture) {
      markdownToHtml(activeLecture.studyNotes || "").then((html) => {
        const currentHtml = editor.getHTML();
        if (currentHtml !== html && html !== "") {
          editor.commands.setContent(html);
        }
      });
    }
  }, [editMode, activeNoteId, editor, activeLecture]);

  // Format lecture name
  const formatLectureName = (name: string) => {
    return name.length > 28 ? name.slice(0, 25) + "..." : name;
  };

  // Handle image file upload
  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editor) {
      const reader = new FileReader();
      reader.onload = () => {
        editor.chain().focus().setImage({ src: reader.result as string }).run();
      };
      reader.readAsDataURL(file);
      e.target.value = "";
    }
  }, [editor]);

  const triggerImageUpload = useCallback(() => {
    imageInputRef.current?.click();
  }, []);

  // Export handlers
  const exportAsPDF = () => {
    window.print();
    setShowExportMenu(false);
  };

  const exportAsWord = () => {
    if (!activeLecture || !editor) return;
    const htmlContent = editor.getHTML();
    const wordHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>${activeLecture.name}</title>
      <style>body{font-family:Arial,sans-serif;color:#e2e8f0;background:#111827;margin:40px;}h1{color:#f1f5f9;font-size:24px;}h2{color:#e2e8f0;font-size:18px;border-bottom:1px solid #1e293b;}h3{color:#cbd5e1;font-size:16px;}p{color:#94a3b8;font-size:14px;line-height:1.75;}</style>
      </head><body>
      <h1>${activeLecture.name}</h1>
      ${htmlContent}
      </body></html>
    `;
    const blob = new Blob([wordHtml], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeLecture.name.replace(/[^a-z0-9]/gi, "_")}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  // Handle equation insert from modal
  const handleInsertEquation = useCallback((latex: string) => {
    if (editor) {
      editor.chain().focus().insertContent(
        `<div style="background:#0d0d14;border:1px solid #8b5cf6;border-radius:8px;padding:16px;margin:8px 0;text-align:center;font-family:monospace;font-size:18px;color:#e2e8f0;">$$${latex}$$</div>`
      ).run();
    }
  }, [editor]);

  // Character count from editor
  const charCount = useMemo(() => {
    if (!editor) return 0;
    return editor.state.doc.textContent.length;
  }, [editor, activeNoteId]);

  return (
    <div className="h-screen flex flex-col" style={{ backgroundColor: "#0d0d14" }}>
      {/* Hidden file input for image upload */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* Top Action Toolbar */}
      <div className="px-6 py-3 border-b flex items-center justify-between flex-shrink-0" style={{ borderColor: "#1a1a2e", backgroundColor: "#06060a" }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-base">Study Notes</h1>
            <p className="text-[10px]" style={{ color: "#64748b" }}>
              {lectures.length} sessions • Auto-saving enabled
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Save Status */}
          {editMode && (
            <span className="text-[10px] font-medium transition-all mr-1" style={{
              color: saveStatus === "saving" ? "#f59e0b" : saveStatus === "saved" ? "#10b981" : "#64748b",
            }}>
              {saveStatus === "saving" && "Saving..."}
              {saveStatus === "saved" && <span className="inline-flex items-center gap-1"><Check className="w-3 h-3" />Saved</span>}
            </span>
          )}

          {/* Edit Toggle */}
          <button
            onClick={() => {
              setEditMode(!editMode);
              if (editor) {
                editor.setEditable(!editMode);
              }
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              editMode ? "ring-2 ring-violet-500" : ""
            }`}
            style={{
              backgroundColor: editMode ? "rgba(139,92,246,0.2)" : "#1a1a2e",
              color: editMode ? "#a78bfa" : "#94a3b8",
            }}
          >
            <Edit3 className="w-3.5 h-3.5" />
            {editMode ? "Editing" : "Edit"}
          </button>

          {/* Export Dropdown */}
          <div className="relative" ref={exportMenuRef}>
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105 cursor-pointer"
              style={{ backgroundColor: "#1a1a2e", color: "#94a3b8" }}
            >
              <Download className="w-3.5 h-3.5" />Export
            </button>
            {showExportMenu && (
              <div
                className="absolute right-0 top-full mt-1 rounded-xl border overflow-hidden z-50 min-w-[180px]"
                style={{ backgroundColor: "#1a1a2e", borderColor: "#2a2a3e", boxShadow: "0 20px 40px rgba(0,0,0,0.4)" }}
              >
                <button
                  onClick={exportAsPDF}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-all hover:bg-white/5 cursor-pointer"
                  style={{ color: "#94a3b8" }}
                >
                  <FileText className="w-4 h-4" />Export as PDF
                </button>
                <button
                  onClick={exportAsWord}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-all hover:bg-white/5 cursor-pointer"
                  style={{ color: "#94a3b8" }}
                >
                  <BookOpen className="w-4 h-4" />Export as Word
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area - Flex Row: Sidebar | Editor + Right Toolbar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation - Lecture List */}
        <div
          className="w-48 flex-shrink-0 border-r overflow-y-auto py-4 px-2"
          style={{ borderColor: "#1a1a2e", backgroundColor: "#08080f" }}
        >
          <p className="text-[9px] font-semibold uppercase tracking-widest px-3 mb-3" style={{ color: "#4a5568" }}>
            Sessions
          </p>
          <div className="space-y-0.5">
            {lectures.map((lecture) => (
              <button
                key={lecture.id}
                onClick={() => {
                  setActiveNoteId(lecture.id);
                  if (editMode) setEditMode(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-all ${
                  activeNoteId === lecture.id ? "" : "hover:bg-white/5"
                }`}
                style={{
                  backgroundColor: activeNoteId === lecture.id ? "rgba(139,92,246,0.12)" : "transparent",
                  borderLeft: activeNoteId === lecture.id ? "2px solid #8b5cf6" : "2px solid transparent",
                }}
              >
                <BookOpen className="w-3 h-3 flex-shrink-0" style={{ color: activeNoteId === lecture.id ? "#8b5cf6" : "#4a5568" }} />
                <span className="text-[11px] font-medium truncate" style={{ color: activeNoteId === lecture.id ? "#e2e8f0" : "#94a3b8" }}>
                  {formatLectureName(lecture.name)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Document Viewer / Editor + Right Toolbar */}
        <div className="flex-1 flex overflow-hidden">
          {/* Editor Area */}
          <div className="flex-1 flex flex-col overflow-hidden pr-4">
            {activeLecture ? (
              <div className="flex items-start justify-center py-8 flex-shrink-0">
                {/* Document Container */}
                <div
                  className="w-full max-w-4xl mx-auto px-12 py-16 shadow-xl rounded-xl relative flex flex-col"
                  style={{
                    backgroundColor: "#111827",
                    maxHeight: "calc(100vh - 260px)",
                    border: "1px solid #1e293b",
                  }}
                >
                  {/* Lecture Title - fixed at top */}
                  <div className="mb-6 pb-4 border-b flex-shrink-0" style={{ borderColor: "#1e293b" }}>
                    <p className="text-xs font-medium mb-2" style={{ color: "#8b5cf6" }}>
                      Study Session • {lectures.findIndex((l) => l.id === activeNoteId) + 1} of {lectures.length}
                    </p>
                    <h1 className="text-3xl font-bold text-white mb-2">{activeLecture.name}</h1>
                    <p className="text-xs" style={{ color: "#4a5568" }}>
                      {charCount} characters
                    </p>
                  </div>

                  {/* Inline Toolbar (above editor, visible only in edit mode) */}
                  {editMode && editor && (
                    <div
                      className="flex items-center gap-1 mb-4 p-2 rounded-lg flex-wrap flex-shrink-0"
                      style={{ backgroundColor: "#0d0d14", border: "1px solid #1e293b" }}
                    >
                      <HToolbarButton
                        onClick={() => editor.chain().focus().toggleBold().run()}
                        isActive={editor.isActive("bold")}
                        title="Bold"
                      >
                        <Bold className="w-4 h-4" />
                      </HToolbarButton>
                      <HToolbarButton
                        onClick={() => editor.chain().focus().toggleItalic().run()}
                        isActive={editor.isActive("italic")}
                        title="Italic"
                      >
                        <Italic className="w-4 h-4" />
                      </HToolbarButton>
                      <HToolbarButton
                        onClick={() => editor.chain().focus().toggleStrike().run()}
                        isActive={editor.isActive("strike")}
                        title="Strikethrough"
                      >
                        <Strikethrough className="w-4 h-4" />
                      </HToolbarButton>
                      <div className="w-px h-6 mx-1" style={{ backgroundColor: "#1e293b" }} />
                      <HToolbarButton
                        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                        isActive={editor.isActive("heading", { level: 1 })}
                        title="Heading 1"
                      >
                        <Heading1 className="w-4 h-4" />
                      </HToolbarButton>
                      <HToolbarButton
                        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                        isActive={editor.isActive("heading", { level: 2 })}
                        title="Heading 2"
                      >
                        <Heading2 className="w-4 h-4" />
                      </HToolbarButton>
                      <HToolbarButton
                        onClick={() => editor.chain().focus().toggleBulletList().run()}
                        isActive={editor.isActive("bulletList")}
                        title="Bullet List"
                      >
                        <List className="w-4 h-4" />
                      </HToolbarButton>
                      <div className="w-px h-6 mx-1" style={{ backgroundColor: "#1e293b" }} />
                      <HToolbarButton
                        onClick={triggerImageUpload}
                        isActive={false}
                        title="Insert Image (local file)"
                      >
                        <ImageIcon className="w-4 h-4" />
                      </HToolbarButton>
                      <HToolbarButton
                        onClick={() => setShowMathModal(true)}
                        isActive={false}
                        title="Insert Equation"
                      >
                        <Sigma className="w-4 h-4" />
                      </HToolbarButton>
                    </div>
                  )}

                  {/* TipTap Editor Scrollable Area (Edit Mode) */}
                  {editMode ? (
                    <div
                      className="flex-1 overflow-y-auto min-h-0"
                      style={{
                        maxHeight: "calc(100vh - 420px)",
                      }}
                    >
                      <EditorContent editor={editor} />
                    </div>
                  ) : (
                    /* Read-Only Mode: Render Markdown with LaTeX Math */
                    <div
                      className="flex-1 overflow-y-auto min-h-0 prose prose-invert max-w-none"
                      style={{ maxHeight: "calc(100vh - 420px)" }}
                    >
                      <ReactMarkdown
                        remarkPlugins={[remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                        components={{
                          h1: ({ children }) => <h1 className="text-2xl font-bold mb-2 text-white">{children}</h1>,
                          h2: ({ children }) => <h2 className="text-xl font-semibold mb-2 text-white">{children}</h2>,
                          h3: ({ children }) => <h3 className="text-lg font-semibold mb-1 text-white">{children}</h3>,
                          p: ({ children }) => <p className="mb-2 text-gray-300">{children}</p>,
                          ul: ({ children }) => <ul className="mb-2 list-disc pl-5 text-gray-300">{children}</ul>,
                          ol: ({ children }) => <ol className="mb-2 list-decimal pl-5 text-gray-300">{children}</ol>,
                          li: ({ children }) => <li className="mb-0.5">{children}</li>,
                          strong: ({ children }) => <strong className="font-bold text-white">{children}</strong>,
                          em: ({ children }) => <em className="text-gray-300">{children}</em>,
                          code: ({ children }) => <code className="bg-gray-700 rounded px-1.5 py-0.5 text-sm font-mono text-pink-300">{children}</code>,
                          pre: ({ children }) => <pre className="bg-gray-800 rounded-lg p-3 mb-2 overflow-x-auto">{children}</pre>,
                          blockquote: ({ children }) => <blockquote className="border-l-4 border-violet-500 pl-4 italic my-2 text-gray-400">{children}</blockquote>,
                          hr: () => <hr className="my-4 border-gray-600" />,
                        }}
                      >
                        {activeLecture.studyNotes || "*No notes yet. Click Edit to start writing.*"}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <FileText className="w-10 h-10 mb-3" style={{ color: "#4a5568" }} />
                <p className="text-white font-medium">Select a session from the sidebar</p>
              </div>
            )}
          </div>

          {/* Right Toolbar - Vertical formatting tools */}
          {editMode && editor ? (
            <div
              className="w-14 flex flex-col items-center gap-1.5 border-l pl-2 py-4 overflow-y-auto"
              style={{ borderColor: "#1e293b", backgroundColor: "#0d0d14" }}
            >
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBold().run()}
                isActive={editor.isActive("bold")}
                title="Bold"
              >
                <strong className="text-sm">B</strong>
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleItalic().run()}
                isActive={editor.isActive("italic")}
                title="Italic"
              >
                <em className="text-sm">I</em>
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleStrike().run()}
                isActive={editor.isActive("strike")}
                title="Strikethrough"
              >
                <span className="text-sm line-through">S</span>
              </ToolbarButton>
              <div className="w-8" style={{ borderTop: "1px solid #1e293b" }} />
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                isActive={editor.isActive("heading", { level: 1 })}
                title="Heading 1"
              >
                <span className="text-xs font-bold">H1</span>
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                isActive={editor.isActive("heading", { level: 2 })}
                title="Heading 2"
              >
                <span className="text-xs font-bold">H2</span>
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                isActive={editor.isActive("bulletList")}
                title="Bullet List"
              >
                <List className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                isActive={editor.isActive("codeBlock")}
                title="Code Block"
              >
                <Code className="w-4 h-4" />
              </ToolbarButton>
              <div className="w-8" style={{ borderTop: "1px solid #1e293b" }} />
              <ToolbarButton
                onClick={triggerImageUpload}
                isActive={false}
                title="Insert Image (local file)"
              >
                <ImageIcon className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => setShowMathModal(true)}
                isActive={false}
                title="Insert Equation"
              >
                <Sigma className="w-4 h-4" />
              </ToolbarButton>
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="px-6 py-2 border-t flex items-center justify-between flex-shrink-0" style={{ borderColor: "#1a1a2e", backgroundColor: "#06060a" }}>
        <p className="text-[10px]" style={{ color: "#4a5568" }}>
          {editMode ? "Edit mode • Use toolbar to format • Auto-saves as you type" : "Read-only mode • Click Edit to modify"}
        </p>
        <div className="flex items-center gap-3">
          <Quote className="w-3 h-3" style={{ color: "#374151" }} />
        </div>
      </div>

      {/* Equation Modal */}
      <EquationModal
        isOpen={showMathModal}
        onClose={() => setShowMathModal(false)}
        onInsert={handleInsertEquation}
      />
    </div>
  );
}