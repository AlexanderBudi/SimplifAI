"use client";

import { useAppStore } from "@/lib/store";
import { useState, useEffect } from "react";
import { X, Key, Check, Eye, EyeOff } from "lucide-react";

interface APISettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function APISettingsModal({ isOpen, onClose }: APISettingsModalProps) {
  const { state, setStoredApiKey, removeApiKey, hasConfiguredApiKey } = useAppStore();
  const [apiKey, setApiKey] = useState(state.apiKey || "");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setApiKey(state.apiKey || "");
      setSaved(false);
    }
  }, [isOpen, state.apiKey]);

  const handleSave = () => {
    if (apiKey.trim()) {
      setStoredApiKey(apiKey.trim());
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleRemove = () => {
    removeApiKey();
    setApiKey("");
    setSaved(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative rounded-2xl border p-6 w-full max-w-md" style={{ backgroundColor: "#0d0d14", borderColor: "rgba(139, 92, 246, 0.2)" }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4" style={{ color: "#8b5cf6" }} />
            <h2 className="text-sm font-semibold" style={{ color: "#f1f5f9" }}>API Settings</h2>
          </div>
          <button onClick={onClose} className="w-6 h-6 rounded flex items-center justify-center hover:bg-white/10 transition-colors">
            <X className="w-3.5 h-3.5" style={{ color: "#64748b" }} />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4">
          <div>
            <label className="text-xs block mb-1.5" style={{ color: "#94a3b8" }}>
              OpenAI API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full px-3 py-2 rounded-lg text-sm font-mono"
                style={{
                  backgroundColor: "rgba(255,255,255,0.05)",
                  color: "#f1f5f9",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              />
              <button
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center"
                style={{ color: "#64748b" }}
              >
                {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {hasConfiguredApiKey() ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ backgroundColor: "rgba(16, 185, 129, 0.1)" }}>
              <Check className="w-3.5 h-3.5 text-success-green" />
              <span className="text-xs" style={{ color: "#6ee7b7" }}>
                API key is configured and ready
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ backgroundColor: "rgba(245, 158, 11, 0.1)" }}>
              <span className="text-xs" style={{ color: "#fcd34d" }}>
                ⚠️ API key not set. Chat features require an API key.
              </span>
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={!apiKey.trim()}
              className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                saved
                  ? "bg-success-green/20 text-success-green"
                  : "bg-accent-violet/20 text-accent-violet hover:bg-accent-violet/30"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {saved ? "✓ Saved" : "Save Key"}
            </button>
            <button
              onClick={handleRemove}
              className="px-3 py-2 rounded-lg text-xs font-medium bg-white/5 text-text-secondary hover:bg-white/10 transition-colors"
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}