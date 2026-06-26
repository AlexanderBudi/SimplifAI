"use client";

import { useState } from "react";
import {
  RefreshCw,
  Brain,
  Lightbulb,
  Bookmark,
} from "lucide-react";

// ===== Flashcard Data (Linear Algebra) =====

interface Flashcard {
  id: string;
  front: string;
  back: string;
  category: "core" | "weak";
}

const FLASHCARDS: Flashcard[] = [
  { id: "fc1", front: "Eigenvalues", back: "Scalar λ such that Av = λv for nonzero vector v. They reveal the intrinsic scaling factors of a linear transformation.", category: "core" },
  { id: "fc2", front: "Eigenvectors", back: "Nonzero vectors v that only change by a scalar factor when a linear transformation is applied: Av = λv.", category: "core" },
  { id: "fc3", front: "Null Space", back: "The set of all vectors x such that Ax = 0. Also called the kernel. dim(Nul(A)) = nullity(A).", category: "weak" },
  { id: "fc4", front: "Span", back: "The set of all possible linear combinations of a set of vectors. Span{v₁,...,vₖ} = {c₁v₁+...+cₖvₖ | cᵢ ∈ ℝ}.", category: "core" },
  { id: "fc5", front: "Matrix Multiplication", back: "If A is m×n and B is n×p, then AB is m×p where (AB)ᵢⱼ = Σₖ aᵢₖbₖⱼ. Not commutative: AB ≠ BA in general.", category: "core" },
  { id: "fc6", front: "Determinant", back: "Scalar value det(A) representing the volume scaling factor of the linear transformation. det(A) = 0 iff A is singular.", category: "core" },
  { id: "fc7", front: "Identity Matrix", back: "Square matrix I with 1s on the diagonal and 0s elsewhere. AI = IA = A for any conformable matrix A.", category: "core" },
  { id: "fc8", front: "Transpose", back: "Aᵀ swaps rows and columns: (Aᵀ)ᵢⱼ = Aⱼᵢ. Properties: (Aᵀ)ᵀ = A, (A+B)ᵀ = Aᵀ+Bᵀ, (AB)ᵀ = BᵀAᵀ.", category: "core" },
  { id: "fc9", front: "Rank", back: "The dimension of the column space (or row space). rank(A) = number of linearly independent columns.", category: "weak" },
  { id: "fc10", front: "Dot Product", back: "u · v = Σ uᵢvᵢ = ‖u‖‖v‖cos(θ). Vectors are orthogonal iff u · v = 0.", category: "core" },
  { id: "fc11", front: "Inverse Matrix", back: "A⁻¹ exists iff det(A) ≠ 0. AA⁻¹ = A⁻¹A = I. Computed via Gauss-Jordan elimination or adjugate formula.", category: "weak" },
  { id: "fc12", front: "Linear Transformation", back: "A function T: V → W preserving addition and scalar multiplication: T(u+v) = T(u)+T(v) and T(cv) = cT(v).", category: "core" },
];

// ===== Individual Flashcard Component =====

function FlashcardItem({ card }: { card: Flashcard }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <button
      onClick={() => setIsFlipped(!isFlipped)}
      className="w-full h-72 min-h-[16rem] rounded-2xl transition-all duration-500 ease-in-out cursor-pointer hover:scale-[1.02] active:scale-[0.98] focus:outline-none"
      style={{
        perspective: "1000px",
      }}
    >
      <div
        className="w-full h-full relative"
        style={{
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
          transition: "transform 0.6s ease-in-out",
        }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-5 border"
          style={{
            backfaceVisibility: "hidden",
            backgroundColor: "#1a1a2e",
            borderColor: "#2a2a3e",
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            {card.category === "core" ? (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium" style={{ backgroundColor: "rgba(16,185,129,0.15)", color: "#10b981" }}>
                Core
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium" style={{ backgroundColor: "rgba(245,158,11,0.15)", color: "#f59e0b" }}>
                Review
              </span>
            )}
          </div>
          <Bookmark className="w-5 h-5 mb-3" style={{ color: "#8b5cf6" }} />
          <h3 className="text-base font-bold text-white text-center leading-tight">{card.front}</h3>
          <p className="text-[10px] mt-3 flex items-center gap-1" style={{ color: "#64748b" }}>
            <Lightbulb className="w-3 h-3" />Click to flip
          </p>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 rounded-2xl flex flex-col items-start justify-start p-5 border"
          style={{
            backfaceVisibility: "hidden",
            backgroundColor: "#1e1b4b",
            borderColor: "rgba(99,102,241,0.4)",
            transform: "rotateY(180deg)",
          }}
        >
          <span className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: "#818cf8" }}>Definition</span>
          <p className="text-xs font-medium text-white leading-relaxed flex-1 overflow-y-auto">{card.back}</p>
        </div>
      </div>
    </button>
  );
}

// ===== Main Component =====

export default function FlashcardsView() {
  const [activeFilter, setActiveFilter] = useState<"all" | "core" | "weak">("all");
  const [currentPage, setCurrentPage] = useState(0);

  const cardsPerPage = 9;

  // Filter cards based on active tab
  const filteredCards = FLASHCARDS.filter((card) => {
    if (activeFilter === "all") return true;
    return card.category === activeFilter;
  });

  // Pagination based on filtered array
  const totalPages = Math.ceil(filteredCards.length / cardsPerPage);
  const visibleCards = filteredCards.slice(currentPage * cardsPerPage, (currentPage + 1) * cardsPerPage);

  const coreCount = FLASHCARDS.filter((c) => c.category === "core").length;
  const weakCount = FLASHCARDS.filter((c) => c.category === "weak").length;

  const handleFilterChange = (filter: "all" | "core" | "weak") => {
    setActiveFilter(filter);
    setCurrentPage(0); // Reset to first page when filter changes
  };

  const handlePrev = () => {
    if (currentPage > 0) setCurrentPage((p) => p - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages - 1) setCurrentPage((p) => p + 1);
  };

  const handleReset = () => {
    setActiveFilter("all");
    setCurrentPage(0);
  };

  return (
    <div className="h-screen overflow-y-auto" style={{ backgroundColor: "#0d0d14" }}>
      {/* Header */}
      <div className="px-8 py-6 border-b" style={{ borderColor: "#1a1a2e" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-2xl">Flashcards</h1>
              <p className="text-sm" style={{ color: "#64748b" }}>
                {FLASHCARDS.length} cards • {coreCount} core • {weakCount} review
              </p>
            </div>
          </div>
          <button onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all hover:scale-105 cursor-pointer"
            style={{ backgroundColor: "#1a1a2e", color: "#94a3b8" }}>
            <RefreshCw className="w-4 h-4" />Reset All
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-8 py-4 border-b" style={{ borderColor: "#1a1a2e" }}>
        <div className="flex gap-3">
          {[
            { key: "all" as const, label: "All Flashcards", count: FLASHCARDS.length },
            { key: "core" as const, label: "Core Concepts", count: coreCount },
            { key: "weak" as const, label: "Weaker Topics", count: weakCount },
          ].map((tab) => (
            <button key={tab.key} onClick={() => handleFilterChange(tab.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 cursor-pointer ${
                activeFilter === tab.key ? "text-white" : ""
              }`}
              style={{
                backgroundColor: activeFilter === tab.key ? "#8b5cf6" : "#1a1a2e",
                color: activeFilter === tab.key ? "#fff" : "#64748b",
                border: activeFilter === tab.key ? "none" : "1px solid #2a2a3e",
              }}>
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {/* Full-Height Flex Wrapper */}
      <div className="flex flex-col h-full min-h-[85vh] w-full max-w-[100rem] px-8 mx-auto flex-1 pt-8">
        {/* Fixed Grid Space */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 min-h-[940px]">
          {visibleCards.map((card) => (
            <FlashcardItem key={card.id} card={card} />
          ))}
        </div>

        {/* Locked Pagination (The Floor) */}
        <div className="pt-8 pb-4 flex items-center justify-center gap-4">
          <button onClick={handlePrev} disabled={currentPage === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105"
            style={{ backgroundColor: "#1a1a2e", color: currentPage === 0 ? "#374151" : "#94a3b8" }}>
            ← Previous
          </button>
          <span className="text-sm font-medium" style={{ color: "#94a3b8" }}>
            Page {currentPage + 1} of {totalPages}
          </span>
          <button onClick={handleNext} disabled={currentPage === totalPages - 1}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105"
            style={{ backgroundColor: "#1a1a2e", color: currentPage === totalPages - 1 ? "#374151" : "#94a3b8" }}>
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}
