import React from "react";
import { Link } from "react-router-dom";
import { Code2, Languages, BookOpen, Compass, ArrowRight } from "lucide-react";

const SKILLS = [
  {
    index: "01",
    title: "Coding & Software Engineering",
    description:
      "Helps write, debug, and refactor code across JavaScript, TypeScript, React, Python, HTML/CSS, and Node.js with clear explanations.",
    icon: Code2,
  },
  {
    index: "02",
    title: "English Learning & Writing",
    description:
      "Improves grammar, vocabulary, email writing, and conversational fluency through practical examples and gentle corrections.",
    icon: Languages,
  },
  {
    index: "03",
    title: "Islamic Knowledge",
    description:
      "Provides thoughtful summaries on Islamic history, daily practices, ethics, and bilingual English/Urdu explanations.",
    icon: BookOpen,
  },
  {
    index: "04",
    title: "General Help & Research",
    description:
      "Breaks down science, productivity, study topics, and everyday questions into structured, easy-to-follow answers.",
    icon: Compass,
  },
];

export default function About() {
  return (
    <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-16 space-y-12">
      {/* Intro */}
      <section className="space-y-4 max-w-3xl">
        <div className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
          About the Assistant
        </div>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
          Built to answer clearly, teach patiently, and work on every device
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
          Fazal AI Assistant combines fast streaming AI responses with voice
          input, text-to-speech playback, English and Urdu support, and local
          conversation history.
        </p>
      </section>

      {/* Skills Grid */}
      <section aria-labelledby="skills-heading" className="space-y-5">
        <h2
          id="skills-heading"
          className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white"
        >
          Core Skills
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {SKILLS.map((skill) => {
            const Icon = skill.icon;
            return (
              <div
                key={skill.index}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {skill.index}
                  </span>
                  <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                  {skill.title}
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                  {skill.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Creator & Architecture */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
            Creator &amp; Architecture
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Created and configured by Fazal e Mula, a Pakistani student and
            aspiring software engineer focused on full-stack web development and
            intelligent AI applications. Built with React, Tailwind CSS, and
            server-side Gemini API proxy routes, with chat history stored
            locally in your browser.
          </p>
        </div>
        <Link
          to="/chat"
          className="inline-flex items-center justify-center gap-2 px-6 min-h-[46px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <span>Start Chatting</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
