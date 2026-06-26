"use client";

import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { useReactToPrint } from "react-to-print";
import {
  Wand2,
  Copy,
  Download,
  Sparkles,
  X,
  Check,
  Settings,
  ChevronDown,
} from "lucide-react";
import "katex/dist/katex.min.css";

// ===== Shared Topic Pill Component =====

interface Topic { id: string; name: string; category: string; }

interface TopicPillProps {
  topic: Topic;
  selected: boolean;
  onToggle: (id: string) => void;
}

function TopicPill({ topic, selected, onToggle }: TopicPillProps) {
  return (
    <button
      onClick={() => onToggle(topic.id)}
      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer hover:scale-105 ${
        selected ? "ring-2 ring-violet-500/50" : ""
      }`}
      style={{
        backgroundColor: selected ? "#8b5cf6" : "rgba(139,92,246,0.08)",
        color: selected ? "#fff" : "#94a3b8",
        border: selected ? "none" : "1px solid #2a2a3e",
      }}
    >
      {topic.name}
    </button>
  );
}

// ===== Shared Topic Selector Pills =====

interface TopicSelectorPillsProps {
  topics: Topic[];
  selectedTopics: string[];
  onSelectAll: () => void;
  onClearAll: () => void;
  onToggle: (id: string) => void;
}

function TopicSelectorPills({ topics, selectedTopics, onSelectAll, onClearAll, onToggle }: TopicSelectorPillsProps) {
  const categories = [...new Set(topics.map((t) => t.category))];
  const hasSelection = selectedTopics.length > 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <label className="text-sm font-medium" style={{ color: "#e2e8f0" }}>Topics to Include</label>
        <div className="flex gap-3">
          <button onClick={onSelectAll} className="text-xs font-medium transition-all hover:scale-105 cursor-pointer" style={{ color: hasSelection ? "#64748b" : "#374151" }}>Select All</button>
          <span className="text-xs" style={{ color: "#374151" }}>|</span>
          <button onClick={onClearAll} className="text-xs font-medium transition-all hover:scale-105 cursor-pointer" style={{ color: selectedTopics.length > 0 ? "#64748b" : "#374151" }}>Clear All</button>
        </div>
      </div>
      {categories.map((cat) => (
        <div key={cat} className="mb-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: "#64748b" }}>{cat}</p>
          <div className="flex flex-wrap gap-2">
            {topics.filter((t) => t.category === cat).map((topic) => (
              <TopicPill key={topic.id} topic={topic} selected={selectedTopics.includes(topic.id)} onToggle={onToggle} />
            ))}
          </div>
        </div>
      ))}
      <p className="text-xs mt-1 text-center" style={{ color: "#64748b" }}>
        {selectedTopics.length} of {topics.length} topics selected
      </p>
    </div>
  );
}

// ===== Custom Dropdown Component =====

interface CustomDropdownOption {
  value: string;
  label: string;
}

interface CustomDropdownProps {
  options: CustomDropdownOption[];
  value: string;
  onChange: (value: string) => void;
}

function CustomDropdown({ options, value, onChange }: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selectedLabel = options.find((o) => o.value === value)?.label || "";

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between rounded-xl px-4 py-2.5 text-sm outline-none border transition-all cursor-pointer hover:border-violet-500/50"
        style={{ backgroundColor: "#0d0d14", color: "#e2e8f0", borderColor: isOpen ? "rgba(139,92,246,0.5)" : "#2a2a3e" }}
      >
        <span>{selectedLabel}</span>
        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} style={{ color: "#64748b" }} />
      </button>
      {isOpen && (
        <div
          className="absolute top-full left-0 right-0 mt-1 rounded-xl border overflow-hidden z-50 shadow-2xl"
          style={{ backgroundColor: "#1a1a2e", borderColor: "#2a2a3e" }}
        >
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => { onChange(opt.value); setIsOpen(false); }}
              className={`w-full text-left px-4 py-2.5 text-sm transition-all cursor-pointer ${
                opt.value === value ? "font-semibold" : ""
              }`}
              style={{
                backgroundColor: opt.value === value ? "rgba(139,92,246,0.15)" : "transparent",
                color: opt.value === value ? "#a78bfa" : "#94a3b8",
              }}
              onMouseEnter={(e) => { if (opt.value !== value) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.05)"; }}
              onMouseLeave={(e) => { if (opt.value !== value) e.currentTarget.style.backgroundColor = "transparent"; }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ===== Compact Mock Data (Optimized for Physical Cheat Sheets) =====
// Word limits: Single Sided ~800 words, Double Sided ~1600 words
// System instruction: "Prioritize formulas, definitions, laws. No explanations. Dense markdown."

const ALL_TOPICS: Topic[] = [
  { id: "t1", name: "Eigenvalues & Eigenvectors", category: "Linear Algebra" },
  { id: "t2", name: "Vector Spaces & Subspaces", category: "Linear Algebra" },
  { id: "t3", name: "Matrix Operations", category: "Linear Algebra" },
  { id: "t4", name: "Linear Transformations", category: "Linear Algebra" },
  { id: "t5", name: "Inner Product Spaces", category: "Linear Algebra" },
  { id: "t6", name: "Diagonalization", category: "Linear Algebra" },
  { id: "t7", name: "Rank-Nullity Theorem", category: "Linear Algebra" },
  { id: "t8", name: "SVD Decomposition", category: "Linear Algebra" },
  { id: "t9", name: "Basic Matrix Math", category: "Foundations" },
  { id: "t10", name: "Graph Theory Basics", category: "Extras" },
];

interface ContentBlock { title: string; content: string; }

// Compact templates: formula-heavy, minimal prose — with proper LaTeX math formatting
const CONTENT_TEMPLATES: Record<string, ContentBlock> = {
  t1: { title: "Eigenvalues & Eigenvectors", content: "Definition: $Av = \\lambda v$\n\nCharacteristic polynomial: $\\det(A - \\lambda I) = 0$\n\n• Trace: $\\operatorname{tr}(A) = \\sum \\lambda_i$\n• Determinant: $\\det(A) = \\prod \\lambda_i$\n• $\\lambda \\neq 0 \\iff A$ is invertible\n• $A$ and $A^\\top$ share eigenvalues\n\nExample matrix:\n$$\nA = \\begin{pmatrix}\n3 & 1 \\\\\n0 & 2\n\\end{pmatrix}\n$$\nEigenvalues: $\\lambda_1 = 3,\\; \\lambda_2 = 2$" },

  t2: { title: "Vector Spaces", content: "Subspace criteria: $0 \\in V$, closed under $+$ and $\\cdot$\n\nBasis: linearly independent, spans $V$\n\n$\\dim(V) = $ number of basis vectors\n\n$\\mathbb{R}^n$ standard basis: $e_1, \\ldots, e_n$\n\nProjection matrix:\n$$\nP = A(A^\\top A)^{-1}A^\\top\n$$" },

  t3: { title: "Matrix Operations", content: "$(A + B)^\\top = A^\\top + B^\\top$\n$(AB)^\\top = B^\\top A^\\top$\n\n$\\det(AB) = \\det(A)\\det(B)$\n$\\det(A^{-1}) = \\frac{1}{\\det(A)}$\n\n$\\operatorname{rank}(A) = \\operatorname{rank}(A^\\top)$\n\nInverse via adjugate:\n$$\nA^{-1} = \\frac{1}{\\det(A)} \\operatorname{adj}(A)\n$$" },

  t4: { title: "Linear Transformations", content: "Linearity: $T(u + v) = T(u) + T(v)$\n$T(cu) = c\\,T(u)$\n\nKernel: $\\ker(T) = \\{v : T(v) = 0\\}$\nImage: $\\operatorname{im}(T) = \\{T(v) : v \\in V\\}$\n\nMatrix representation:\n$$\n[T]_{\\mathcal{B}}^{\\mathcal{C}} = \\big([Tv_1]\\_\\mathcal{C} \\mid \\cdots \\mid [Tv_n]\\_\\mathcal{C}\\big)\n$$" },

  t5: { title: "Inner Product Spaces", content: "Standard inner product: $\\langle u, v \\rangle = u^\\top v = \\sum_i u_i v_i$\n\nCauchy–Schwarz: $|\\langle u, v \\rangle| \\leq \\|u\\|\\,\\|v\\|$\n\nTriangle inequality: $\\|u + v\\| \\leq \\|u\\| + \\|v\\|$\n\nProjection of $v$ onto $u$:\n$$\n\\operatorname{proj}_u(v) = \\frac{\\langle v, u \\rangle}{\\langle u, u \\rangle}\\,u\n$$\n\nOrthonormal: $\\langle e_i, e_j \\rangle = \\delta_{ij}$" },

  t6: { title: "Diagonalization", content: "$A = PDP^{-1}$\n\n$A$ is diagonalizable $\\iff$ $n$ linearly independent eigenvectors\n\nGeometric multiplicity = algebraic multiplicity\n\n$$\nP = \\begin{pmatrix} | & | &  & | \\\\\n v_1 & v_2 & \\cdots & v_n \\\\\\ | & | &  & | \\end{pmatrix},\\quad\nD = \\operatorname{diag}(\\lambda_1, \\ldots, \\lambda_n)\n$$" },

  t7: { title: "Rank–Nullity", content: "$\\operatorname{rank}(A) + \\operatorname{nullity}(A) = n$\n\n$\\operatorname{rank} = \\dim(\\operatorname{im}) =$ number of pivot columns\n$\\operatorname{nullity} = \\dim(\\ker) =$ number of free variables\n\nFull rank $\\implies$ injective\n\n$$\n\\begin{bmatrix}\n1 & 2 & 3 & 4 & 5 \\\\\n0 & 1 & 4 & 5 & 6 \\\\\n0 & 0 & 0 & 1 & 2\n\\end{bmatrix}\n\\xrightarrow{\\text{rref}}\\;\\; \\operatorname{rank} = 3$" },

  t8: { title: "SVD", content: "$A = U\\Sigma V^\\top$\n\n• $U$: $m \\times m$ orthogonal\n• $V$: $n \\times n$ orthogonal\n• $\\Sigma$: $m \\times n$ diagonal, $\\sigma_1 \\geq \\cdots \\geq 0$\n\n$\\sigma_i = \\sqrt{\\lambda_i(A^\\top A)}$\n\n$k$-th low-rank approximation:\n$$\nA_k = \\sum_{i=1}^{k} \\sigma_i\\, u_i v_i^\\top\n$$" },

  t9: { title: "Basic Matrix Types", content: "Identity: $AI = IA = A$\n$A A^{-1} = I$\n\nTranspose: $(A^\\top)_{ij} = A_{ji}$\n\nSymmetric: $A = A^\\top$\nOrthogonal: $A^\\top A = I$\n\n$$\n\\text{Skew-symmetric:}\\quad A^\\top = -A\n$$" },

  t10: { title: "Graph Theory", content: "Adjacency matrix: $A_{ij} = 1$ if edge $(i,j)$\n\nLaplacian: $L = D - A$\n\nNumber of connected components = $\\mu(0)$ (multiplicity of 0 eigenvalue)\n\nAlgebraic connectivity: $\\alpha_2$ (2nd smallest Laplacian eigenvalue)\n\n$$\nL = \\begin{bmatrix}\n\\deg(1) & 0 & \\cdots \\\\\n0 & \\deg(2) & \\cdots \\\\\n\\vdots & \\vdots & \\ddots\n\\end{bmatrix}\n- \\begin{bmatrix}\n0 & A_{12} & \\cdots \\\\\nA_{21} & 0 & \\cdots \\\\\n\\vdots & \\vdots & \\ddots\n\\end{bmatrix}\n$$" },
};

// ===== Page Layout Options (Strictly 2) =====

const LAYOUT_OPTIONS: CustomDropdownOption[] = [
  { value: "single", label: "Single Sided" },
  { value: "double", label: "Double Sided" },
];

// ===== Orientation Options =====

const ORIENTATION_OPTIONS: CustomDropdownOption[] = [
  { value: "portrait", label: "Portrait" },
  { value: "landscape", label: "Landscape" },
];

// ===== Config Modal =====

function ConfigModal({
  isOpen, onClose, onGenerate, selectedTopics, toggleTopic,
  layout, setLayout, orientation, setOrientation,
}: {
  isOpen: boolean; onClose: () => void; onGenerate: () => void;
  selectedTopics: string[]; toggleTopic: (id: string) => void;
  layout: "Single Sided" | "Double Sided";
  setLayout: (v: "Single Sided" | "Double Sided") => void;
  orientation: "Portrait" | "Landscape";
  setOrientation: (v: "Portrait" | "Landscape") => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()} style={{ backgroundColor: "#1a1a2e", borderColor: "#2a2a3e" }}>
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "#2a2a3e" }}>
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5" style={{ color: "#8b5cf6" }} />
            <h2 className="text-white font-bold text-lg">Configure Cheat Sheet</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/10 cursor-pointer">
            <X className="w-4 h-4" style={{ color: "#94a3b8" }} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="px-6 py-5 space-y-5 max-h-[55vh] overflow-y-auto">
          {/* Topic Selector Pills */}
          <TopicSelectorPills
            topics={ALL_TOPICS}
            selectedTopics={selectedTopics}
            onSelectAll={() => ALL_TOPICS.forEach((t) => !selectedTopics.includes(t.id) && toggleTopic(t.id))}
            onClearAll={() => selectedTopics.forEach((id) => toggleTopic(id))}
            onToggle={toggleTopic}
          />

          {/* Layout Dropdown */}
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: "#e2e8f0" }}>Page Layout</label>
            <CustomDropdown options={LAYOUT_OPTIONS} value={layout} onChange={(v) => setLayout(v as "Single Sided" | "Double Sided")} />
          </div>

          {/* Orientation Dropdown */}
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: "#e2e8f0" }}>Orientation</label>
            <CustomDropdown options={ORIENTATION_OPTIONS} value={orientation} onChange={(v) => setOrientation(v as "Portrait" | "Landscape")} />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t" style={{ borderColor: "#2a2a3e" }}>
          <button onClick={onClose} className="text-sm font-medium transition-all hover:scale-105 cursor-pointer" style={{ color: "#64748b" }}>Preview Anyway</button>
          <button onClick={onGenerate} disabled={selectedTopics.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 cursor-pointer"
            style={{ background: selectedTopics.length > 0 ? "linear-gradient(135deg, #8b5cf6, #6d28d9)" : "#1a1a2e" }}>
            <Sparkles className="w-4 h-4" />Generate Cheat Sheet
          </button>
        </div>
      </div>
    </div>
  );
}

// ===== Main Component =====

export default function CheatSheetGeneratorView() {
  const [showConfig, setShowConfig] = useState(true);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(["t1","t2","t3","t4","t5","t6","t7","t8"]);
  const [layout, setLayout] = useState<"Single Sided" | "Double Sided">("Single Sided");
  const [orientation, setOrientation] = useState<"Portrait" | "Landscape">("Portrait");
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: 'My_Cheat_Sheet',
  });

  const toggleTopic = (id: string) => {
    setSelectedTopics((prev) => prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]);
  };

  // Word limit based on layout
  const WORD_LIMIT = layout === "Double Sided" ? "~1600 words" : "~800 words";

  const handleGenerate = () => {
    setShowConfig(false);
    setIsGenerating(true);
    console.log(`[AI Prompt] System: Prioritize formulas, definitions, laws. No explanations. Dense markdown. Limit: ${WORD_LIMIT}`);
    setTimeout(() => {
      const generated = selectedTopics.map((id) => CONTENT_TEMPLATES[id]).filter(Boolean) as ContentBlock[];
      setBlocks(generated);
      setIsGenerating(false);
    }, 1200);
  };

  const handleSkipConfig = () => {
    setShowConfig(false);
    setBlocks([CONTENT_TEMPLATES.t1, CONTENT_TEMPLATES.t3, CONTENT_TEMPLATES.t6]);
  };

  const handleCopyAll = () => {
    const text = blocks.map((b) => `# ${b.title}\n\n${b.content}`).join("\n\n---\n\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Column count based on orientation (for print layout)
  const printColumnClass = orientation === "Portrait" ? "print:columns-2" : "print:columns-3";

  // Custom Markdown components for maximum density
  const markdownComponents = {
    pre: (props: { children?: React.ReactNode }) => <pre className="bg-gray-100 rounded p-0.5 my-0.5 text-[9px]" {...props} />,
    code: (props: { children?: React.ReactNode }) => <code className="bg-gray-100 rounded px-0.5 font-mono text-[9px]" {...props} />,
    h1: (props: { children?: React.ReactNode }) => <h1 className="text-[11px] font-bold mt-0 mb-0.5 text-gray-900" {...props} />,
    h2: (props: { children?: React.ReactNode }) => <h2 className="text-[10px] font-semibold mt-0 mb-0.5 text-gray-900" {...props} />,
    h3: (props: { children?: React.ReactNode }) => <h3 className="text-[10px] font-bold mt-0 mb-0.5 text-gray-900" {...props} />,
    p: (props: { children?: React.ReactNode }) => <p className="mb-0.5" {...props} />,
    ul: (props: { children?: React.ReactNode }) => <ul className="mb-0.5 pl-3" {...props} />,
    ol: (props: { children?: React.ReactNode }) => <ol className="mb-0.5 pl-3" {...props} />,
    li: (props: { children?: React.ReactNode }) => <li className="mb-0" {...props} />,
    strong: (props: { children?: React.ReactNode }) => <strong className="font-bold" {...props} />,
    em: (props: { children?: React.ReactNode }) => <em {...props} />,
    hr: () => <hr className="my-1 border-gray-300" />,
    blockquote: (props: { children?: React.ReactNode }) => <blockquote className="border-l-2 border-gray-300 pl-2 italic" {...props} />,
  };

  return (
    <div className="h-screen flex flex-col" style={{ backgroundColor: "#0a0a0f" }}>
      {/* Top Toolbar */}
      <div className="px-6 py-3 border-b flex items-center justify-between flex-shrink-0 print:hidden" style={{ borderColor: "#1a1a2e", backgroundColor: "#06060a" }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center">
            <Wand2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-base">Cheat Sheet Generator</h1>
            <p className="text-[10px]" style={{ color: "#64748b" }}>
              {blocks.length > 0 ? `${blocks.length} topics • ${layout} • ${orientation}` : "Configure and generate"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowConfig(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105 cursor-pointer" style={{ backgroundColor: "#1a1a2e", color: "#94a3b8" }}>
            <Settings className="w-3.5 h-3.5" />Configure
          </button>
          {blocks.length > 0 && (
            <>
              <button onClick={handleCopyAll} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105 cursor-pointer" style={{ backgroundColor: "#1a1a2e", color: copied ? "#10b981" : "#94a3b8" }}>
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}{copied ? "Copied" : "Copy"}
              </button>
              <button onClick={handlePrint} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105 cursor-pointer" style={{ backgroundColor: "#1a1a2e", color: "#94a3b8" }}>
                <Download className="w-3.5 h-3.5" />Export PDF
              </button>
            </>
          )}
        </div>
      </div>

      {/* Continuous Cheat Sheet Canvas - Screen vs Print */}
      <div className="flex-1 overflow-y-auto print:overflow-visible print:h-auto p-4 md:p-8">
        {isGenerating ? (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="w-10 h-10 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm" style={{ color: "#64748b" }}>Generating your cheat sheet...</p>
          </div>
        ) : (
          <>
            {/* Screen-only header */}
            {blocks.length > 0 && (
              <div className="text-center mb-4 print:hidden">
                <h2 className="text-white font-bold text-xl mb-1">Your Cheat Sheet</h2>
                <p className="text-xs" style={{ color: "#64748b" }}>
                  {blocks.length} topics • {orientation} • {WORD_LIMIT}
                </p>
              </div>
            )}

            {/* Continuous Print Container */}
            <div
              ref={componentRef}
              className={`bg-white text-black text-[10px] leading-tight p-4 md:p-8 w-full max-w-[800px] mx-auto overflow-hidden ${printColumnClass} print:p-0 print:m-0 print:w-full print:max-w-none print:shadow-none`}
            >
              {blocks.length > 0 ? (
                blocks.map((block, idx) => (
                  <div key={idx} className="break-inside-avoid mb-3 last:mb-0">
                    <h3 className="text-[11px] font-bold mb-1 text-gray-900 border-b pb-0.5" style={{ borderBottomColor: "rgba(0,0,0,0.1)" }}>
                      {block.title}
                    </h3>
                    <div className="text-[10px] leading-tight text-black whitespace-pre-wrap">
                      <ReactMarkdown
                        remarkPlugins={[remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                        components={markdownComponents}
                      >
                        {block.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-center h-32 text-center">
                  <p className="text-xs text-gray-400">Configure and generate a cheat sheet to see content here.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Config Modal */}
      <ConfigModal
        isOpen={showConfig}
        onClose={handleSkipConfig}
        onGenerate={handleGenerate}
        selectedTopics={selectedTopics}
        toggleTopic={toggleTopic}
        layout={layout}
        setLayout={setLayout}
        orientation={orientation}
        setOrientation={setOrientation}
      />
    </div>
  );
}