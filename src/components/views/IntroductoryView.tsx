"use client";

import { BookOpen, Clock, Headphones, Brain, Sparkles, ArrowRight, CheckCircle } from "lucide-react";

export default function IntroductoryView() {
  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full" style={{ backgroundColor: "rgba(139, 92, 246, 0.1)", border: "1px solid rgba(139, 92, 246, 0.2)" }}>
            <Sparkles className="w-4 h-4 text-accent-violet" />
            <span className="text-sm font-medium" style={{ color: "#c4b5fd" }}>Welcome to SimplifAI</span>
          </div>
          <h1 className="text-3xl font-bold" style={{ color: "#f1f5f9" }}>
            Your Intelligent Study Companion
          </h1>
          <p className="text-base max-w-2xl mx-auto" style={{ color: "#94a3b8" }}>
            SimplifAI adapts to how you learn best. Here's a quick overview of how to get started and make the most of your study sessions.
          </p>
        </div>

        {/* Quick Start Steps */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2" style={{ color: "#f1f5f9" }}>
            <CheckCircle className="w-5 h-5 text-success-green" />
            Getting Started
          </h2>
          
          <div className="grid gap-3">
            {[
              { step: 1, icon: BookOpen, title: "Choose a Teacher", desc: "Select a subject teacher from the sidebar (Physics, Biology, Chemistry, Math, or History). Each teacher specializes in their subject and adapts to your learning style.", color: "#3b82f6" },
              { step: 2, icon: Brain, title: "Start a Conversation", desc: "Type any question or topic you want to learn about. The AI tutor will guide you step-by-step using the Socratic method — asking probing questions instead of just giving answers.", color: "#8b5cf6" },
              { step: 3, icon: Headphones, title: "Enable Audio (Optional)", desc: "Go to Settings and enable TTS to hear responses spoken aloud. If you're an auditory learner, the app can auto-play every AI response.", color: "#10b981" },
              { step: 4, icon: Clock, title: "Use the Pomodoro Timer", desc: "Start the focus timer before studying. It defaults to 25-minute study sessions with 5-minute breaks. The app will notify you when it's time to switch.", color: "#f59e0b" },
            ].map((item) => (
              <div
                key={item.step}
                className="flex items-start gap-4 p-4 rounded-xl border transition-all hover:scale-[1.01]"
                style={{ backgroundColor: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.05)" }}
              >
                <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${item.color}20` }}>
                  <item.icon className="w-5 h-5" style={{ color: item.color }} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono" style={{ color: item.color }}>Step {item.step}</span>
                    <h3 className="font-semibold text-sm" style={{ color: "#e2e8f0" }}>{item.title}</h3>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: "#94a3b8" }}>{item.desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 flex-shrink-0" style={{ color: "#64748b" }} />
              </div>
            ))}
          </div>
        </div>

        {/* Key Features */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold" style={{ color: "#f1f5f9" }}>
            Key Features
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { icon: "🎯", title: "Learning Style Calibration", desc: "The first 4 interactions with each subject calibrate to your preferred learning style. After that, you choose your favorite." },
              { icon: "📊", title: "Adaptive Teaching", desc: "High Visual? Expect diagrams and spatial analogies. High Kinesthetic? You'll get hands-on examples and real-world activities." },
              { icon: "🔄", title: "Active Recall", desc: "Every 4 messages, the app prompts you to review using the Feynman Technique or Blurting Method for better retention." },
              { icon: "🔔", title: "Idle Detection", desc: "If you're in focus mode and inactive for too long, SimplifAI will audibly ask 'You still there?' to bring you back." },
              { icon: "📝", title: "Math Rendering", desc: "All mathematical expressions using LaTeX are beautifully rendered. Use $...$ for inline and $$...$$ for display math." },
              { icon: "🎧", title: "Text-to-Speech", desc: "Every AI response has audio controls: Play, Pause, Skip +5s, Skip -5s. Perfect for multitasking or auditory learners." },
            ].map((feature, i) => (
              <div
                key={i}
                className="p-4 rounded-xl border space-y-2"
                style={{ backgroundColor: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.05)" }}
              >
                <div className="text-2xl">{feature.icon}</div>
                <h3 className="font-semibold text-sm" style={{ color: "#e2e8f0" }}>{feature.title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: "#94a3b8" }}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Study Workflow */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold" style={{ color: "#f1f5f9" }}>
            Recommended Study Workflow
          </h2>
          
          <div className="p-5 rounded-xl border" style={{ backgroundColor: "rgba(139, 92, 246, 0.05)", borderColor: "rgba(139, 92, 246, 0.15)" }}>
            <ol className="space-y-3">
              {[
                "Open the Pomodoro timer and start a 25-minute study session",
                "Select your teacher/subject from the sidebar",
                "Type your first question or topic to learn",
                "Engage with the Socratic dialogue — think before answering",
                "Use TTS controls if you prefer audio learning",
                "When the timer rings, take your 5-minute break",
                "After 4 sessions, take a longer 15-minute break",
                "At the end, review your chat history and generated flashcards",
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium" style={{ backgroundColor: "rgba(139, 92, 246, 0.2)", color: "#c4b5fd" }}>
                    {i + 1}
                  </span>
                  <span className="text-sm" style={{ color: "#cbd5e1" }}>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Tips */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2" style={{ color: "#f1f5f9" }}>
            💡 Pro Tips
          </h2>
          <div className="space-y-2">
            {[
              "Use the learning style sliders in Settings to fine-tune how content is presented",
              "Enable auto-play TTS if you're an auditory learner",
              "The calibration phase helps personalize your experience — don't skip it!",
              "Use keyboard shortcut: Enter to send messages, Shift+Enter for new line",
              "Check the generated study notes and flashcards after your session for review",
            ].map((tip, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-success-green mt-0.5">✓</span>
                <span className="text-xs" style={{ color: "#94a3b8" }}>{tip}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Learning Style Calibration */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2" style={{ color: "#f1f5f9" }}>
            🎯 Learning Style Calibration
          </h2>
          
          <div className="p-5 rounded-xl border space-y-4" style={{ backgroundColor: "rgba(139, 92, 246, 0.05)", borderColor: "rgba(139, 92, 246, 0.15)" }}>
            <p className="text-sm" style={{ color: "#cbd5e1" }}>
              When you start learning with a new teacher, SimplifAI spends the first <strong style={{ color: "#e2e8f0" }}>4 interactions</strong> figuring out your preferred learning style. Here's how it works:
            </p>

            <div className="space-y-3">
              {[
                { num: 1, style: "VISUAL", desc: "The AI teaches using diagrams, colors, spatial arrangements, and visual metaphors. Look for formatted content with clear structure.", color: "#8b5cf6" },
                { num: 2, style: "AUDITORY", desc: "The AI uses conversational explanations, mnemonics, rhythm, and phonetic associations. Pay attention to the flow and cadence of the teaching.", color: "#3b82f6" },
                { num: 3, style: "KINESTHETIC", desc: "The AI incorporates physical activities, real-world examples, and hands-on simulations. Expect tasks you can do or imagine doing.", color: "#10b981" },
                { num: 4, style: "READ/WRITE", desc: "The AI presents information through lists, definitions, summaries, and written explanations. Great for traditional learners.", color: "#f59e0b" },
              ].map((phase) => (
                <div key={phase.num} className="flex items-start gap-3 p-3 rounded-lg" style={{ backgroundColor: "rgba(255,255,255,0.03)" }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm" style={{ backgroundColor: `${phase.color}20`, color: phase.color }}>
                    {phase.num}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold uppercase tracking-wider" style={{ color: phase.color }}>{phase.style}</span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: "#94a3b8" }}>{phase.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-lg mt-3" style={{ backgroundColor: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.2)" }}>
              <p className="text-xs flex items-start gap-2" style={{ color: "#6ee7b7" }}>
                <span>💡</span>
                <span>After each phase, you tell the AI whether or not you like that teaching style and from then on it will prioritize those teaching methods but update them if it sees that you respond better to other styles in the future. You can also update your preferred style in the settings</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
