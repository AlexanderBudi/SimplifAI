"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { Send, Paperclip, Bot, User, Smile, Mic } from "lucide-react";
import { useAppStore } from "@/lib/store";
import type { ChatMessage } from "@/lib/store";

export default function ChatView() {
  const { state, addChatMessage, getCurrentMessages } = useAppStore();
  const messages = getCurrentMessages();
  const activeLectureId = state.activeLectureId;
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get active lecture name for header
  const activeLecture = useMemo(() => {
    if (activeLectureId) {
      return state.lectures.find((l) => l.id === activeLectureId);
    }
    return null;
  }, [activeLectureId, state.lectures]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isTyping]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now().toString(),
      role: "user" as const,
      content: inputValue.trim(),
      timestamp: Date.now(),
    };
    addChatMessage(userMessage);
    setInputValue("");
    setIsTyping(true);

    // Simulate assistant response (placeholder for real AI integration)
    setTimeout(() => {
      const responses = [
        `That's a great question! Let me help you understand this better. When we talk about electromagnetic theory, we're essentially looking at how electric and magnetic fields interact. Think of it like a dance — one field creates the other! ✨`,
        `I love your curiosity! This is actually a fascinating topic. Let me break it down: electromagnetic forces are what hold atoms together and make your devices work. Pretty amazing, right? 🚀`,
        `You're on the right track! Maxwell's equations describe how electric and magnetic fields are generated and altered by each other. The beauty is in their elegance — four equations that explain almost all of electromagnetism! 🔬`,
        `Excellent thinking! Here's a helpful way to visualize it: imagine space filled with invisible fields. When charges move, they create ripples in these fields — and those ripples travel as electromagnetic waves. That's literally how light works! 💡`,
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];

      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant" as const,
        content: randomResponse,
        timestamp: Date.now() + 1,
      };
      addChatMessage(assistantMessage);
      setIsTyping(false);
    }, 1200 + Math.random() * 800);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setInputValue(`📎 I've uploaded: ${file.name} (${(file.size / 1024).toFixed(1)} KB)\n\nCan you help me understand this better?`);
      inputRef.current?.focus();
    }
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handlePaperclipClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="h-screen flex flex-col" style={{ backgroundColor: "#0d0d14" }}>
      {/* Chat Header - Minimal */}
      <div
        className="flex items-center justify-between px-6 py-3 border-b flex-shrink-0"
        style={{ backgroundColor: "rgba(6, 6, 10, 0.8)", borderColor: "#1a1a2e" }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-white font-semibold text-sm">
              {activeLecture ? activeLecture.name : "SimplifAI Tutor"}
            </h2>
            <p className="text-[10px] flex items-center gap-1" style={{ color: "#64748b" }}>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              {activeLecture ? "Lecture Session" : "Online • Ready to help"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5" title="Emoji">
            <Smile className="w-4 h-4" style={{ color: "#64748b" }} />
          </button>
          <button className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5" title="Voice">
            <Mic className="w-4 h-4" style={{ color: "#64748b" }} />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
        <div className="max-w-3xl mx-auto space-y-5">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-500/20 to-purple-600/20 flex items-center justify-center border border-violet-500/10 mb-2">
                <Bot className="w-10 h-10 text-violet-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-xl mb-2">
                  {activeLecture ? `Start: ${activeLecture.name}` : "Hi there! I'm SimplifAI 👋"}
                </h3>
                <p className="text-sm max-w-sm leading-relaxed" style={{ color: "#64748b" }}>
                  {activeLecture
                    ? "This lecture session is ready. Ask me anything about the topic!"
                    : "I'm your AI study companion. Whether you're struggling with electromagnetic theory, need help with practice problems, or just want to understand a concept better — I'm here to help! Let's learn together."}
                </p>
              </div>
              {!activeLecture && (
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  {[
                    "Explain Maxwell's equations",
                    "Help with electromagnetic waves",
                    "Practice problems",
                    "Key formulas",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        setInputValue(suggestion);
                        inputRef.current?.focus();
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all hover:scale-105 border"
                      style={{
                        backgroundColor: "rgba(139, 92, 246, 0.1)",
                        borderColor: "rgba(139, 92, 246, 0.2)",
                        color: "#a78bfa",
                      }}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {messages.map((msg: ChatMessage, index: number) => {
            const isUser = msg.role === "user";
            const showAvatar =
              index === messages.length - 1 ||
              messages[index + 1]?.role !== msg.role;

            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"} ${
                  !showAvatar ? "mt-1" : "mt-2"
                }`}
              >
                {/* Avatar */}
                {showAvatar && (
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                      isUser
                        ? "bg-gray-700"
                        : "bg-gradient-to-br from-violet-500 to-purple-600 shadow-md shadow-violet-500/15"
                    }`}
                  >
                    {isUser ? (
                      <User className="w-3.5 h-3.5 text-gray-300" />
                    ) : (
                      <Bot className="w-3.5 h-3.5 text-white" />
                    )}
                  </div>
                )}

                {/* Message Bubble */}
                <div className="max-w-[75%] md:max-w-[65%]">
                  <div
                    className={`rounded-2xl px-4 py-3 ${
                      isUser
                        ? "rounded-br-md"
                        : "rounded-bl-md"
                    }`}
                    style={{
                      background: isUser
                        ? "linear-gradient(135deg, #3b82f6, #2563eb)"
                        : "rgba(139, 92, 246, 0.12)",
                      borderBottom: isUser
                        ? "none"
                        : "1px solid rgba(139, 92, 246, 0.15)",
                    }}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap text-white/95">
                      {msg.content}
                    </p>
                  </div>
                  <p
                    className="text-[10px] mt-1 px-1"
                    style={{ color: "#4a5568" }}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-end gap-2.5">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-md shadow-violet-500/15">
                <Bot className="w-3.5 h-3.5 text-white" />
              </div>
              <div
                className="rounded-2xl rounded-bl-md px-4 py-3.5"
                style={{ backgroundColor: "rgba(139, 92, 246, 0.12)" }}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full animate-bounce"
                    style={{ backgroundColor: "#8b5cf6", animationDelay: "0ms" }}
                  />
                  <span
                    className="w-2 h-2 rounded-full animate-bounce"
                    style={{ backgroundColor: "#8b5cf6", animationDelay: "150ms" }}
                  />
                  <span
                    className="w-2 h-2 rounded-full animate-bounce"
                    style={{ backgroundColor: "#8b5cf6", animationDelay: "300ms" }}
                  />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div
        className="border-t px-4 py-4 flex-shrink-0"
        style={{ backgroundColor: "rgba(6, 6, 10, 0.9)", borderColor: "#1a1a2e" }}
      >
        <div className="max-w-3xl mx-auto">
          <div className="flex items-end gap-2">
            {/* File Upload Button */}
            <div className="relative flex-shrink-0">
              <button
                onClick={handlePaperclipClick}
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-105 hover:bg-white/5"
                style={{ backgroundColor: "#1a1a2e" }}
                title="Attach file or image"
              >
                <Paperclip className="w-4 h-4" style={{ color: "#94a3b8" }} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileUpload}
                className="hidden"
                accept="image/*,.pdf,.doc,.docx,.txt,.xlsx"
              />
            </div>

            {/* Text Input */}
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask SimplifAI anything..."
                className="w-full bg-[#1a1a2e] text-white text-sm placeholder-gray-500 outline-none rounded-xl px-4 py-3 pr-12 border border-transparent focus:border-violet-500/50 transition-all duration-200"
              />
            </div>

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105 hover:shadow-lg hover:shadow-violet-500/20 flex-shrink-0"
              style={{
                background: inputValue.trim()
                  ? "linear-gradient(135deg, #8b5cf6, #6d28d9)"
                  : "#1a1a2e",
              }}
            >
              <Send className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Helper text */}
          <p className="text-[10px] text-center mt-2" style={{ color: "#374151" }}>
            SimplifAI can make mistakes. Press Enter to send.
          </p>
        </div>
      </div>
    </div>
  );
}