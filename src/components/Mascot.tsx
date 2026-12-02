"use client";

import { useState, useEffect, useCallback } from "react";
import { Sparkles, X, ChevronRight } from "lucide-react";

// ===== Message Pool =====

const MESSAGES = [
  // Study Tips
  { text: "Take a 5-minute break every 25 minutes to stay fresh! 🧠", type: "tip" },
  { text: "Teach what you learn — it's the best way to remember 💡", type: "tip" },
  { text: "Space out your study sessions for better retention 📚", type: "tip" },
  { text: "Draw diagrams to visualize complex concepts ✍️", type: "tip" },
  { text: "Start with the hardest topics while your brain is fresh 🎯", type: "tip" },
  { text: "Use flashcards for quick review sessions 🃏", type: "tip" },
  { text: "Summarize each chapter in your own words 📝", type: "tip" },
  { text: "Stay hydrated — your brain runs on water! 💧", type: "tip" },
  // Motivational Quotes
  { text: "You're one step closer to your goals! 🚀", type: "motivation" },
  { text: "Every expert was once a beginner. Keep going! 💪", type: "motivation" },
  { text: "Small progress is still progress ✨", type: "motivation" },
  { text: "Your future self will thank you for studying today 🌟", type: "motivation" },
  { text: "Learning is not about being perfect — it's about trying 🎓", type: "motivation" },
  { text: "Believe in yourself — you've got this! ⭐", type: "motivation" },
  { text: "Consistency beats intensity in the long run 🔥", type: "motivation" },
  { text: "Today's effort is tomorrow's success 🏆", type: "motivation" },
];

export default function Mascot() {
  const [isVisible, setIsVisible] = useState(false);
  const [currentMessage, setCurrentMessage] = useState("");
  const [messageType, setMessageType] = useState<"tip" | "motivation">("tip");
  const [isDismissed, setIsDismissed] = useState(false);
  const [showDismiss, setShowDismiss] = useState(false);

  // Random message picker
  const getRandomMessage = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * MESSAGES.length);
    return MESSAGES[randomIndex];
  }, []);

  // Show notification
  const showNotification = useCallback(() => {
    const msg = getRandomMessage();
    setCurrentMessage(msg.text);
    setMessageType(msg.type as "tip" | "motivation");
    setIsVisible(true);
    setIsDismissed(false);
    setShowDismiss(false);
  }, [getRandomMessage]);

  // Dismiss notification
  const dismissNotification = useCallback(() => {
    setIsDismissed(true);
    setTimeout(() => {
      setIsVisible(false);
      setIsDismissed(false);
    }, 300);
  }, []);

  // Snooze (show "Not now" button briefly)
  const snoozeNotification = useCallback(() => {
    dismissNotification();
    // Will show again after 60 seconds (handled by interval)
  }, [dismissNotification]);

  // Auto-show after 5 seconds, then every 30 seconds
  useEffect(() => {
    const initialDelay = setTimeout(() => {
      showNotification();
    }, 5000);

    const interval = setInterval(() => {
      showNotification();
    }, 30000);

    return () => {
      clearTimeout(initialDelay);
      clearInterval(interval);
    };
  }, [showNotification]);

  // Auto-dismiss after 5 seconds
  useEffect(() => {
    if (isVisible && !isDismissed) {
      const timer = setTimeout(() => {
        dismissNotification();
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [isVisible, isDismissed, dismissNotification]);

  // Show "Not now" button after 1 second
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        setShowDismiss(true);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  return (
    <>
      {/* Mascot Icon */}
      <button
        onClick={dismissNotification}
        className="fixed bottom-6 right-6 z-[9999] w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 focus:outline-none"
        style={{
          background: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
          boxShadow: "0 4px 20px rgba(139, 92, 246, 0.4)",
          animation: "mascotFloat 3s ease-in-out infinite",
        }}
        aria-label="SimplifAI Mascot"
      >
        <Sparkles className="w-6 h-6 text-white" />
      </button>

      {/* Chat Bubble */}
      {isVisible && (
        <>
          {/* Backdrop to dismiss */}
          <div
            className="fixed inset-0 z-[9998]"
            onClick={dismissNotification}
          />

          {/* Bubble */}
          <div
            className="fixed bottom-20 right-6 z-[9999] max-w-xs sm:max-w-sm md:max-w-md animate-bubblePop"
            style={{
              animation: "bubblePop 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
            }}
          >
            <div
              className="rounded-2xl border p-4 shadow-xl"
              style={{
                backgroundColor: messageType === "tip" ? "rgba(59, 130, 246, 0.1)" : "rgba(16, 185, 129, 0.1)",
                borderColor: messageType === "tip" ? "rgba(59, 130, 246, 0.3)" : "rgba(16, 185, 129, 0.3)",
              }}
            >
              {/* Message Content */}
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{
                    background: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
                  }}
                >
                  <Sparkles className="w-4 h-4 text-white" />
                </div>

                {/* Text */}
                <div className="flex-1">
                  <p className="text-sm font-medium text-white mb-1">
                    SimplifAI
                  </p>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: "#e2e8f0" }}
                  >
                    {currentMessage}
                  </p>
                </div>

                {/* Close Button */}
                <button
                  onClick={dismissNotification}
                  className="w-6 h-6 rounded-full flex items-center justify-center transition-colors hover:bg-white/10 flex-shrink-0"
                >
                  <X className="w-3 h-3" style={{ color: "#94a3b8" }} />
                </button>
              </div>

              {/* Action Button */}
              {showDismiss && (
                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    onClick={snoozeNotification}
                    className="px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all hover:scale-105"
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.05)",
                      color: "#94a3b8",
                    }}
                  >
                    Not now
                  </button>
                  <button
                    onClick={dismissNotification}
                    className="px-3 py-1.5 rounded-lg text-[10px] font-medium text-white transition-all hover:scale-105 flex items-center gap-1"
                    style={{
                      background: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
                    }}
                  >
                    Got it!
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            {/* Bubble tail */}
            <div
              className="absolute -bottom-2 right-6 w-4 h-4 rotate-45"
              style={{
                backgroundColor: messageType === "tip" ? "rgba(59, 130, 246, 0.1)" : "rgba(16, 185, 129, 0.1)",
                borderRight: messageType === "tip" ? "1px solid rgba(59, 130, 246, 0.3)" : "1px solid rgba(16, 185, 129, 0.3)",
                borderBottom: messageType === "tip" ? "1px solid rgba(59, 130, 246, 0.3)" : "1px solid rgba(16, 185, 129, 0.3)",
              }}
            />
          </div>
        </>
      )}

      {/* Global CSS Animations */}
      <style jsx global>{`
        @keyframes mascotFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-6px);
          }
        }

        @keyframes bubblePop {
          0% {
            opacity: 0;
            transform: scale(0.5) translateY(20px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>
    </>
  );
}