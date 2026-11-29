import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Code2,
  Languages,
  BookOpen,
  Mic,
  Sun,
  Moon,
  Volume2,
  Download,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const SAMPLE_PROMPTS = [
  {
    label: "Debug a React hook",
    prompt: "Explain why useEffect runs twice in React StrictMode and how to write clean effects.",
  },
  {
    label: "Practice English grammar",
    prompt: "Help me improve my professional English writing with 5 practical tips and examples.",
  },
  {
    label: "Translate & explain in Urdu",
    prompt: "Explain the concept of patience (Sabr) in Islam in both English and Urdu.",
  },
];

export default function Home() {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const launchPrompt = (promptText: string) => {
    navigate(`/chat?prompt=${encodeURIComponent(promptText)}`);
  };

  return (
    <div className="relative flex-1 overflow-hidden">
      {/* Subtle architectural grid & ambient glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-grid-pattern pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-[min(90vw,780px)] h-[380px] rounded-full bg-blue-500/12 dark:bg-blue-500/15 blur-3xl pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-20 space-y-16 lg:space-y-24">
        {/* Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
              <span>Coding</span>
              <span aria-hidden="true">·</span>
              <span>English &amp; Urdu</span>
              <span aria-hidden="true">·</span>
              <span>Islamic &amp; General Knowledge</span>
            </div>

            <h1 className="font-display text-[clamp(2.25rem,4.6vw,3.85rem)] font-bold tracking-tight leading-[1.08] text-slate-950 dark:text-white text-balance">
              Your Smart{" "}
              <span className="text-blue-600 dark:text-blue-400">
                AI Assistant
              </span>
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Ask anything, learn everything. Write cleaner code, practice
              English or Urdu, and explore trustworthy answers in a fast,
              distraction-free workspace built for every screen.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
              <Link
                to="/chat"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 min-h-[48px] text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>

              <Link
                to="/about"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 min-h-[48px] text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap"
              >
                Explore Skills
              </Link>

              <button
                type="button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle color theme"
                className="inline-flex items-center justify-center gap-2 px-4 min-h-[48px] text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap"
              >
                {theme === "dark" ? (
                  <>
                    <Sun className="w-4 h-4 shrink-0" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 shrink-0" />
                    <span>Dark</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Interactive Workspace Preview */}
          <div className="lg:col-span-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  Live Workspace Preview
                </span>
                <span className="font-mono tabular-nums">EN / اردو</span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-end">
                  <div className="bg-blue-600 text-white px-4 py-2.5 rounded-2xl rounded-br-xs max-w-[85%]">
                    How do I debounce search input in React?
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 px-4 py-3 rounded-2xl rounded-bl-xs border border-slate-200/70 dark:border-slate-700/70 max-w-[92%] space-y-2">
                    <p className="leading-relaxed">
                      Use a short <code className="font-mono text-xs px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-700">useEffect</code> timer to delay updates until typing pauses:
                    </p>
                    <pre className="font-mono text-xs bg-slate-900 text-slate-100 p-3 rounded-lg overflow-x-auto">
{`useEffect(() => {
  const id = setTimeout(() => setQuery(text), 300);
  return () => clearTimeout(id);
}, [text]);`}
                    </pre>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  Try a prompt in chat:
                </p>
                <div className="flex flex-col gap-1.5">
                  {SAMPLE_PROMPTS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => launchPrompt(item.prompt)}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2 transition-colors"
                    >
                      <span className="truncate">{item.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Asymmetric Bento Capabilities Grid */}
        <section aria-labelledby="capabilities-heading" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2
                id="capabilities-heading"
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white"
              >
                Built for daily learning and engineering
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
                Fast streaming answers with persistent local history across devices.
              </p>
            </div>
            <Link
              to="/about"
              className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              View full capabilities
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {/* 01 - Wide Marquee Card */}
            <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    01
                  </span>
                  <Code2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950 dark:text-white">
                  Coding &amp; Debugging Assistant
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                  Write, refactor, and debug TypeScript, React, Python, SQL, and
                  backend APIs with clean syntax-formatted code blocks that scroll
                  smoothly even on small mobile screens.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-200/70 dark:border-slate-800/70">
                <span>One-click copy</span>
                <span aria-hidden="true">·</span>
                <span>Markdown tables &amp; snippets</span>
                <span aria-hidden="true">·</span>
                <span>Streaming output</span>
              </div>
            </div>

            {/* 02 */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    02
                  </span>
                  <Languages className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950 dark:text-white">
                  English &amp; Urdu Tutor
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Switch seamlessly between English and Urdu for grammar checks,
                  vocabulary building, and natural bilingual conversation.
                </p>
              </div>
            </div>

            {/* 03 */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    03
                  </span>
                  <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950 dark:text-white">
                  Islamic &amp; General Knowledge
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Explore history, science, everyday questions, and foundational
                  Islamic teachings with clear, respectful explanations.
                </p>
              </div>
            </div>

            {/* 04 - Wide Card */}
            <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    04
                  </span>
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                    <Mic className="w-4 h-4" />
                    <Volume2 className="w-4 h-4" />
                    <Download className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950 dark:text-white">
                  Voice Input, Read-Aloud &amp; Export
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                  Dictate prompts hands-free with your microphone, listen to AI
                  responses read aloud, save multiple chat threads locally, and
                  download any conversation as a clean transcript.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-200/70 dark:border-slate-800/70">
                <span>LocalStorage persistence</span>
                <span aria-hidden="true">·</span>
                <span>Text-to-Speech</span>
                <span aria-hidden="true">·</span>
                <span>Transcript download</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
