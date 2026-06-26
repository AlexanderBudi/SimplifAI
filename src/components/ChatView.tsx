"use client";

import { useAppStore } from "@/lib/store";
import { CALIBRATION_INSTRUCTIONS, ACTIVE_RECALL_METHODS, LearningStylePreferences, CALIBRATION_STYLES } from "@/lib/types";
import type { LearningStyle } from "@/lib/types";
import { sendChatRequest, hasApiKey } from "@/lib/apiConfig";
import { useIdleDetection } from "@/lib/idleDetection";
import { speakText as ttsSpeak } from "@/lib/tts";
import TTSControls from "@/components/TTSControls";
import { Send, Loader2, AlertCircle, Paperclip, X } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import katex from "katex";

function renderMarkdown(text: string): string {
  // First, protect code blocks by replacing them with placeholders
  const codeBlocks: string[] = [];
  text = text.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang: string, code: string) => {
    const placeholder = `%%CODEBLOCK_${codeBlocks.length}%%`;
    codeBlocks.push(`<pre><code>${code.trim()}</code></pre>`);
    return placeholder;
  });

  // Protect inline code
  const inlineCodes: string[] = [];
  text = text.replace(/`([^`]+)`/g, (_, code: string) => {
    const placeholder = `%%INLINECODE_${inlineCodes.length}%%`;
    inlineCodes.push(`<code>${code}</code>`);
    return placeholder;
  });

  // Process LaTeX math expressions
  let processedText = text;

  // Display math: $$...$$
  const displayMaths: string[] = [];
  processedText = processedText.replace(/\$\$([\s\S]*?)\$\$/g, (_, latex: string) => {
    const placeholder = `%%MATH_${displayMaths.length}%%`;
    try {
      const html = katex.renderToString(latex.trim(), {
        throwOnError: false,
        displayMode: true,
      });
      displayMaths.push(`<div class="katex-display">${html}</div>`);
    } catch {
      displayMaths.push(`<div class="katex-display"><span class="text-danger-red">Math Error</span></div>`);
    }
    return placeholder;
  });

  // Inline math: $...$
  const inlineMaths: string[] = [];
  processedText = processedText.replace(/\$([^\$\n]+)\$/g, (_, latex: string) => {
    const placeholder = `%%IMATH_${inlineMaths.length}%%`;
    try {
      const html = katex.renderToString(latex.trim(), {
        throwOnError: false,
        displayMode: false,
      });
      inlineMaths.push(html);
    } catch {
      inlineMaths.push(latex);
    }
    return placeholder;
  });

  // Bold
  processedText = processedText.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  // Italic
  processedText = processedText.replace(/\*(.+?)\*/g, "<em>$1</em>");

  // Headers
  processedText = processedText.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  processedText = processedText.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  processedText = processedText.replace(/^# (.+)$/gm, "<h1>$1</h1>");

  // Line breaks and paragraphs
  processedText = processedText.replace(/\n\n/g, "</p><p>");
  processedText = processedText.replace(/\n/g, "<br/>");

  // Wrap in paragraph
  if (!processedText.startsWith("<")) {
    processedText = `<p>${processedText}</p>`;
  }

  // Restore code blocks
  codeBlocks.forEach((block, i) => {
    processedText = processedText.replace(`%%CODEBLOCK_${i}%%`, block);
  });

  // Restore inline code
  inlineCodes.forEach((code, i) => {
    processedText = processedText.replace(`%%INLINECODE_${i}%%`, code);
  });

  // Restore display math
  displayMaths.forEach((math, i) => {
    processedText = processedText.replace(`%%MATH_${i}%%`, math);
  });

  // Restore inline math
  inlineMaths.forEach((math, i) => {
    processedText = processedText.replace(`%%IMATH_${i}%%`, math);
  });

  return processedText;
}

export default function ChatView() {
  const {
    state,
    getCurrentMessages,
    addChatMessage,
    createLecture,
    loadLecture,
    getCalibrationState,
    incrementCalibrationInteraction,
    completeCalibration,
    getNextCalibrationInstruction,
    getEffectiveLearningStyles,
    updateLearningStylePreference,
    activeTeacherId,
    speakText,
  } = useAppStore();

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showCalibrationSummary, setShowCalibrationSummary] = useState(false);
  const [calibrationSummary, setCalibrationSummary] = useState<{visual: number; auditory: number; kinesthetic: number; readWrite: number} | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileData, setFileData] = useState<string>("");
  const [pendingSubmission, setPendingSubmission] = useState<{text: string, hasFile: boolean} | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const messages = getCurrentMessages();
  const calState = getCalibrationState(activeTeacherId);
  const learningStyles = getEffectiveLearningStyles();

  // Idle detection for Pomodoro
  const { isIdle, idleSeconds, resetIdleTimer } = useIdleDetection({
    thresholdMinutes: state.pomodoroSettings.idleThresholdMinutes,
    onIdle: () => {
      if (state.pomodoro.status === "study" && state.pomodoro.isRunning) {
        // Trigger TTS idle warning
        if (state.ttsSettings.enabled) {
          ttsSpeak("You still there? Keep focusing!");
        }
      }
    },
  });

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  // Auto-play TTS for assistant messages if enabled
  useEffect(() => {
    if (state.ttsSettings.autoPlayAssistantMessages && streamingContent) {
      // Find latest assistant message
      const lastMsg = [...messages].reverse().find((m) => m.role === "assistant");
      if (lastMsg && !lastMsg.content.includes("[STREAMING]")) {
        speakText(lastMsg.content);
      }
    }
  }, [messages.length]);

  // Parse profile_data from AI response - handles both individual and complete scores
  const parseProfileData = (content: string, interactionCount: number): { scores: { visual: number; auditory: number; kinesthetic: number; readWrite: number }; isComplete: boolean } | null => {
    const match = content.match(/<profile_data>\s*(\{[^}]+\})\s*<\/profile_data>/);
    if (match) {
      try {
        const data = JSON.parse(match[1]);
        
        // Check for complete calibration (all 4 scores)
        const hasAllScores = data.visual !== undefined && data.auditory !== undefined && 
                            data.kinesthetic !== undefined && data.readWrite !== undefined;
        if (hasAllScores) {
          const scores = {
            visual: Math.min(10, Math.max(1, data.visual)),
            auditory: Math.min(10, Math.max(1, data.auditory)),
            kinesthetic: Math.min(10, Math.max(1, data.kinesthetic)),
            readWrite: Math.min(10, Math.max(1, data.readWrite)),
          };
          return { scores, isComplete: true };
        }
        
        // Check for individual style score (currentStyleScore)
        if (data.currentStyleScore !== undefined) {
          const score = Math.min(10, Math.max(1, data.currentStyleScore));
          // Determine which style based on interaction count (use count-1 because increment happens before response)
          const styleIdx = Math.max(0, interactionCount - 1) % 4;
          const styleName = CALIBRATION_STYLES[styleIdx] as keyof { visual: number; auditory: number; kinesthetic: number; readWrite: number };
          
          // Build accumulated scores
          const accumulated = { visual: 0, auditory: 0, kinesthetic: 0, readWrite: 0 };
          accumulated[styleName] = score;
          
          // Check if all 4 styles have been assessed
          const allFilled = interactionCount >= 4;
          
          return { scores: accumulated, isComplete: allFilled };
        }
      } catch {
        return null;
      }
    }
    return null;
  };

  // Build system prompt
  const buildSystemPrompt = (): string => {
    // Get teacher name for personalized prompt
    const teacher = state.teachers.find(t => t.id === activeTeacherId);
    const teacherName = teacher?.name || "your tutor";

    // Determine current calibration phase (4 total = 1 interaction per style)
    const isCalibrating = !calState.hasCompletedCalibration && calState.interactionCount < 4;
    const currentStyleIndex = isCalibrating ? Math.min(calState.interactionCount, 3) : 3;
    const currentStyle = CALIBRATION_STYLES[currentStyleIndex];
    const isLastInteraction = calState.interactionCount === 3; // 4th interaction (0-indexed: 3)

    let prompt = `You are ${teacherName}, a highly interactive, optimistic, step-by-step tutor. Use colloquial, accessible language. Never just give the answer; use the Socratic method to ask probing questions.

Base your teachings strictly on the conversation context.

`;

    if (isCalibrating) {
      // Calibration mode - teach one learning style per interaction
      const styleInstructions: Record<LearningStyle, string> = {
        visual: "Prioritize visual analogies, diagrams described in text, color-coding concepts, and spatial arrangements.",
        auditory: "Prioritize conversational explanations, rhythmic patterns, mnemonics, and phonetic associations.",
        kinesthetic: "Prioritize hands-on examples, physical real-world activities, simulations, and movement-based learning.",
        readWrite: "Prioritize lists, definitions, reading summaries, and written explanations.",
      };
      prompt += `*** CALIBRATION: Assessing user's "${currentStyle.toUpperCase()}" learning preference for this topic ***
Teach using ${styleInstructions[currentStyle] || "a mix of approaches"}.

`;

      if (isLastInteraction) {
        // Final calibration interaction - output all 4 scores
        prompt += `THIS IS THE FINAL CALIBRATION INTERACTION. You have now assessed the user with all 4 learning styles.
You must output a hidden JSON block wrapped in <profile_data> tags containing your assessment score (1-10) for EACH learning style:
<profile_data>{"visual": 7, "auditory": 5, "kinesthetic": 8, "readWrite": 6}</profile_data>
(The scores are integers from 1-10, where 10 means the user strongly prefers that style.)
After outputting the scores, write a friendly summary message telling the user their dominant learning styles and remind them they can adjust the sliders in 'My Profile' if they disagree.
Then ask the next relevant question about the subject matter.`;
      } else {
        // Score this style and move to next
        const nextStyle = CALIBRATION_STYLES[currentStyleIndex + 1];
        prompt += `After this interaction, you must output a hidden JSON block wrapped in <profile_data> tags with your 1-10 score for this learning style:
<profile_data>{"currentStyleScore": 7}</profile_data>
Then transition to teaching the NEXT learning style (${nextStyle}) in your next response.`;
      }
    } else if (learningStyles.visual > 60 || learningStyles.auditory > 60 || learningStyles.kinesthetic > 60 || learningStyles.readWrite > 60) {
      // Post-calibration - use learned preferences
      prompt += `Learning style preferences for this session:
- Visual: ${learningStyles.visual}%
- Auditory: ${learningStyles.auditory}%
- Kinesthetic: ${learningStyles.kinesthetic}%
- Read/Write: ${learningStyles.readWrite}%

${learningStyles.visual > 60 ? "Prioritize visual analogies, diagrams described in text, color-coding concepts, and spatial arrangements." : ""}
${learningStyles.auditory > 60 ? "Prioritize conversational explanations, rhythmic patterns, mnemonics, and phonetic associations." : ""}
${learningStyles.kinesthetic > 60 ? "Prioritize hands-on examples, physical real-world activities, simulations, and movement-based learning." : ""}
${learningStyles.readWrite > 60 ? "Prioritize lists, definitions, reading summaries, and written explanations." : ""}

`;
    }


    // Active recall check (every 4 messages)
    const totalMessages = messages.length;
    if (totalMessages > 0 && totalMessages % 4 === 0 && totalMessages >= 8) {
      const method = ACTIVE_RECALL_METHODS[Math.floor(Math.random() * ACTIVE_RECALL_METHODS.length)];
      prompt += `\nPERIODIC REVIEW: ${method.prompt}\n`;
    }

    return prompt;
  };

  // Build full user message with calibration/instruction injection
  const buildFullUserMessage = (text: string): string => {
    let fullText = text;

    // Add calibration instruction for first 4 interactions
    if (!calState.hasCompletedCalibration && calState.interactionCount < 4) {
      const instruction = getNextCalibrationInstruction(activeTeacherId);
      if (instruction) {
        fullText += `\n\n${instruction.instructionText}`;
      }
    }

    // Add file context instruction with actual file content
    if (selectedFile) {
      fullText += `\n\n[SYSTEM INSTRUCTION: The user has attached a file "${selectedFile.name}" to this message. You must actively read its contents and base your subsequent teaching, explanations, and Socratic questioning directly on the material provided in this file.]`;
      
      // Include the actual file content if it was read
      if (fileData && fileData.length > 0 && fileData.length < 50000) {
        fullText += `\n\n--- FILE CONTENT ---\n${fileData}\n--- END FILE CONTENT ---`;
      } else if (fileData && fileData.length >= 50000) {
        fullText += `\n\n--- FILE CONTENT ---\n[File "${selectedFile.name}" is too large to display fully (${fileData.length} characters). Only the first 49999 characters are shown above.]\n--- END FILE CONTENT ---`;
      } else if (selectedFile.type === "application/pdf") {
        fullText += `\n\n--- FILE CONTENT ---\n[PDF file "${selectedFile.name}" was attached but the content could not be read. Please ask the user to paste the relevant text content directly.]\n--- END FILE CONTENT ---`;
      }
    }

    return fullText;
  };

  const handleSubmit = async () => {
    if (isLoading) return;
    if (!input.trim() && !selectedFile) return;

    // Ensure a lecture is active
    if (!state.activeLectureId) {
      const textToSubmit = input.trim();
      // Queue the submission and create lecture first
      setPendingSubmission({ text: textToSubmit, hasFile: !!selectedFile });
      createLecture();
      setInput("");
      return;
    }

    doSubmit();
  };

  // Separate function to submit with a specific text (used after lecture creation)
  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setFileData(event.target?.result as string);
      };
      if (file.type.startsWith("image/")) {
        reader.readAsDataURL(file);
      } else if (file.type === "application/pdf") {
        reader.readAsText(file);
      }
    }
  };

  const clearAttachment = () => {
    setSelectedFile(null);
    setFileData("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const doSubmitWithText = useCallback(async (text: string) => {
    setInput("");
    setError(null);
    setIsLoading(true);

    // Clear attachment immediately when submitting
    clearAttachment();

    // Add user message
    const userMsg: typeof state.draftMessages[number] = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: Date.now(),
    };
    addChatMessage(userMsg);

    // Build system + conversation messages for API
    const systemPrompt = buildSystemPrompt();
    const apiMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({ role: m.role as "system" | "user" | "assistant", content: m.content })),
      { role: "user", content: buildFullUserMessage(text) },
    ];

    try {
      // Stream response
      let fullResponse = "";
      await sendChatRequest(apiMessages, (chunk) => {
        fullResponse += chunk;
        setStreamingContent(fullResponse + "[STREAMING]");
      });

      // Add assistant message FIRST before any processing
      const assistantMsg: typeof state.draftMessages[number] = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: fullResponse || "I'm sorry, I couldn't generate a response. Please try again.",
        timestamp: Date.now(),
      };
      addChatMessage(assistantMsg);

      // Clear streaming display after message is saved
      setStreamingContent("");

      // Get fresh calibration state BEFORE increment
      const preCalState = getCalibrationState(activeTeacherId);
      
      // Increment calibration if not completed
      if (!preCalState.hasCompletedCalibration && preCalState.interactionCount < 4) {
        incrementCalibrationInteraction(activeTeacherId);
      }

      // Get fresh calibration state AFTER increment
      const freshCalState = getCalibrationState(activeTeacherId);
      const profileData = parseProfileData(fullResponse, freshCalState.interactionCount);
      
      // Debug: log what we received
      console.log("Calibration debug:", {
        interactionCount: freshCalState.interactionCount,
        hasCompletedCalibration: freshCalState.hasCompletedCalibration,
        profileDataFound: !!profileData,
        profileDataComplete: profileData?.isComplete,
        profileScores: profileData?.scores
      });
      
      // Check if calibration should complete
      let shouldCompleteCalibration = false;
      let finalScores = { visual: 5, auditory: 5, kinesthetic: 5, readWrite: 5 }; // Default scores
      
      if (!freshCalState.hasCompletedCalibration) {
        if (profileData && profileData.isComplete) {
          // AI provided scores
          shouldCompleteCalibration = true;
          finalScores = profileData.scores;
        } else if (freshCalState.interactionCount >= 4) {
          // Fallback: AI didn't provide scores but we're at 4/4
          // Generate default scores
          shouldCompleteCalibration = true;
          finalScores = { visual: 5, auditory: 5, kinesthetic: 5, readWrite: 5 };
        }
      }
      
      if (shouldCompleteCalibration) {
        // Update learning style preferences based on scores (convert 1-10 to 0-100)
        updateLearningStylePreference("visual", finalScores.visual * 10);
        updateLearningStylePreference("auditory", finalScores.auditory * 10);
        updateLearningStylePreference("kinesthetic", finalScores.kinesthetic * 10);
        updateLearningStylePreference("readWrite", finalScores.readWrite * 10);
        
        // Store summary for popup
        setCalibrationSummary(finalScores);
        setShowCalibrationSummary(true);
        
        completeCalibration(activeTeacherId, "visual" as LearningStyle);
      }

    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Unknown error occurred";
      setError(errMsg);
      setStreamingContent("");
    } finally {
      setIsLoading(false);
    }
  }, [state.draftMessages, calState, activeTeacherId, updateLearningStylePreference, completeCalibration, clearAttachment, buildSystemPrompt, buildFullUserMessage, messages, addChatMessage, incrementCalibrationInteraction]);

  const doSubmit = () => {
    const userText = input.trim();
    if (!userText && !selectedFile) return;
    doSubmitWithText(userText);
  };

  // Function to queue message submission (used after lecture creation)
  const queueMessageSubmission = useCallback((text: string) => {
    doSubmitWithText(text);
  }, [doSubmitWithText]);

  // When activeLectureId is set, submit the pending message
  useEffect(() => {
    if (state.activeLectureId && pendingSubmission) {
      const text = pendingSubmission.text;
      setPendingSubmission(null);
      // Only submit if there's text; files alone don't trigger submission
      if (text) {
        queueMessageSubmission(text);
      }
    }
  }, [state.activeLectureId, pendingSubmission, queueMessageSubmission]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Calibration Status Indicator */}
      {!calState.hasCompletedCalibration && calState.interactionCount > 0 && (
        <div className="mx-4 mt-2 p-2 rounded-lg flex items-center gap-2" style={{ backgroundColor: "rgba(139, 92, 246, 0.1)", border: "1px solid rgba(139, 92, 246, 0.2)" }}>
          <Loader2 className="w-4 h-4 animate-spin text-accent-violet flex-shrink-0" />
          <span className="text-xs" style={{ color: "#c4b5fd" }}>
            Calibration in progress... ({calState.interactionCount}/4 interactions)
          </span>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="mx-4 mt-2 p-2 rounded-lg flex items-center gap-2" style={{ backgroundColor: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
          <AlertCircle className="w-4 h-4 text-danger-red flex-shrink-0" />
          <span className="text-xs" style={{ color: "#fca5a5" }}>{error}</span>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="text-4xl mb-3">🧠</div>
            <h2 className="text-lg font-semibold mb-2" style={{ color: "#f1f5f9" }}>
              Welcome! I'm here to help you learn.
            </h2>
            <p className="text-sm mb-3" style={{ color: "#94a3b8" }}>
              Tell me what you'd like to learn about, or attach a file for me to read.
            </p>
            <div className="space-y-2 mb-4 max-w-md">
              <p className="text-xs" style={{ color: "#64748b" }}>
                💡 <strong>How to get started:</strong>
              </p>
              <div className="text-left text-xs space-y-1" style={{ color: "#94a3b8" }}>
                <p>• Type a topic you want to learn (e.g., "Explain quantum mechanics")</p>
                <p>• Or attach a PDF/image file for me to read and teach from</p>
                <p>• I'll adapt my teaching style to help you learn best!</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setInput("Explain Newton's First Law with visual analogies")}
                className="px-3 py-1.5 rounded-lg text-xs transition-colors"
                style={{ backgroundColor: "rgba(139, 92, 246, 0.1)", color: "#c4b5fd", border: "1px solid rgba(139, 92, 246, 0.2)" }}
              >
                Try Physics example
              </button>
              <button
                onClick={() => setInput("Teach me about photosynthesis using hands-on examples")}
                className="px-3 py-1.5 rounded-lg text-xs transition-colors"
                style={{ backgroundColor: "rgba(16, 185, 129, 0.1)", color: "#6ee7b7", border: "1px solid rgba(16, 185, 129, 0.2)" }}
              >
                Try Biology example
              </button>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                msg.role === "user"
                  ? "bg-accent-violet/20 border-accent-violet/30"
                  : "border border-white/5"
              }`}
              style={{
                backgroundColor: msg.role === "user" ? "rgba(139, 92, 246, 0.15)" : "rgba(255,255,255,0.02)",
                borderColor: msg.role === "user" ? "rgba(139, 92, 246, 0.2)" : "rgba(255,255,255,0.05)",
              }}
            >
              <div
                className="text-sm chat-content"
                style={{ color: "#e2e8f0" }}
                dangerouslySetInnerHTML={{
                  __html: msg.role === "user"
                    ? msg.content.replace(/\n/g, "<br/>")
                    : renderMarkdown(msg.content),
                }}
              />
              {msg.role === "assistant" && (
                <TTSControls text={msg.content} />
              )}
            </div>
          </div>
        ))}

        {/* Streaming response */}
        {streamingContent && streamingContent.endsWith("[STREAMING]") && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-2xl px-4 py-3 border" style={{ backgroundColor: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.05)" }}>
              <div className="text-sm chat-content" style={{ color: "#e2e8f0" }}>
                <div
                  dangerouslySetInnerHTML={{
                    __html: renderMarkdown(streamingContent.slice(0, -12)),
                  }}
                />
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                <Loader2 className="w-3 h-3 animate-spin" style={{ color: "#8b5cf6" }} />
                <span className="text-[10px]" style={{ color: "#64748b" }}>Thinking...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Input Area */}
      <div className="p-4 border-t" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
        <div className="max-w-4xl mx-auto space-y-2">
          {/* Attachment Indicator */}
          {selectedFile && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl max-w-fit" style={{ backgroundColor: "rgba(139, 92, 246, 0.1)", border: "1px solid rgba(139, 92, 246, 0.2)" }}>
              <span className="text-xs truncate" style={{ color: "#c4b5fd" }}>
                📎 {selectedFile.name}
              </span>
              <button
                onClick={clearAttachment}
                className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center transition-colors hover:bg-accent-violet/30"
                style={{ color: "#c4b5fd" }}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Input Container */}
          <div className="flex items-end gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:bg-white/5"
              style={{ color: "#94a3b8" }}
              title="Attach file"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask your teacher anything..."
              rows={1}
              className="flex-1 px-4 py-2.5 rounded-xl resize-none text-sm outline-none"
              style={{
                backgroundColor: "rgba(255,255,255,0.05)",
                color: "#f1f5f9",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
              disabled={isLoading}
            />
            <button
              onClick={handleSubmit}
              disabled={(!input.trim() && !selectedFile) || isLoading}
              className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all bg-accent-violet/20 hover:bg-accent-violet/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-accent-violet" />
              ) : (
                <Send className="w-4 h-4 text-accent-violet" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Calibration Summary Modal */}
      {showCalibrationSummary && calibrationSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: "rgba(0,0,0,0.7)" }}>
          <div className="max-w-md w-full mx-4 rounded-2xl border p-6" style={{ backgroundColor: "#0d0d14", borderColor: "rgba(139, 92, 246, 0.3)" }}>
            <div className="text-center mb-4">
              <div className="text-3xl mb-2">🎉</div>
              <h3 className="text-lg font-semibold" style={{ color: "#f1f5f9" }}>
                Calibration Complete!
              </h3>
              <p className="text-sm mt-1" style={{ color: "#94a3b8" }}>
                Here's what I noticed about your learning preferences:
              </p>
            </div>
            
            {/* Scores display */}
            <div className="space-y-3 mb-4">
              {[
                { key: "visual" as const, label: "Visual", icon: "👁️" },
                { key: "auditory" as const, label: "Auditory", icon: "👂" },
                { key: "kinesthetic" as const, label: "Kinesthetic", icon: "🤸" },
                { key: "readWrite" as const, label: "Read/Write", icon: "📝" },
              ].map(({ key, label, icon }) => (
                <div key={key} className="flex items-center gap-3">
                  <span className="text-lg">{icon}</span>
                  <span className="text-sm flex-1" style={{ color: "#e2e8f0" }}>{label}</span>
                  <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: "rgba(255,255,255,0.1)" }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${(calibrationSummary[key] / 10) * 100}%`,
                        backgroundColor: key === "visual" ? "#8b5cf6" : key === "auditory" ? "#06b6d4" : key === "kinesthetic" ? "#10b981" : "#f59e0b",
                      }}
                    />
                  </div>
                  <span className="text-sm font-medium w-6 text-right" style={{ color: "#f1f5f9" }}>{calibrationSummary[key]}/10</span>
                </div>
              ))}
            </div>
            
            <p className="text-xs text-center mb-4" style={{ color: "#64748b" }}>
              💡 You can adjust these preferences anytime in "My Profile"
            </p>
            
            <button
              onClick={() => setShowCalibrationSummary(false)}
              className="w-full py-2.5 rounded-xl font-medium transition-all"
              style={{ backgroundColor: "rgba(139, 92, 246, 0.2)", color: "#c4b5fd", border: "1px solid rgba(139, 92, 246, 0.3)" }}
            >
              Got it, let's continue!
            </button>
          </div>
        </div>
      )}

      {/* Idle overlay */}
      {isIdle && state.pomodoro.status === "study" && state.pomodoro.isRunning && (
        <div className="fixed inset-0 z-50 idle-overlay flex items-center justify-center" style={{ backgroundColor: "rgba(0,0,0,0.7)" }}>
          <div className="text-center p-6 rounded-2xl border max-w-sm" style={{ backgroundColor: "#0d0d14", borderColor: "rgba(139, 92, 246, 0.3)" }}>
            <div className="text-3xl mb-3">⏰</div>
            <h3 className="text-base font-semibold mb-2" style={{ color: "#f1f5f9" }}>
              You still there?
            </h3>
            <p className="text-sm mb-4" style={{ color: "#94a3b8" }}>
              Move your mouse or press a key to resume your focus session.
            </p>
            <button
              onClick={resetIdleTimer}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-accent-violet/20 text-accent-violet hover:bg-accent-violet/30 transition-colors"
            >
              I'm back!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}