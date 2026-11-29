import React, { useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import {
  Moon,
  Sun,
  Menu,
  X,
  MessageSquare,
  Home as HomeIcon,
  Info,
  Plus,
  Trash2,
} from "lucide-react";
import { useChat } from "../context/ChatContext";
import { cn } from "../lib/utils";

export default function Layout() {
  const { theme, setTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const {
    sessions,
    activeSessionId,
    setActiveSession,
    createNewSession,
    deleteSession,
  } = useChat();

  const isChatRoute = location.pathname === "/chat";

  const closeSidebar = () => setSidebarOpen(false);

  const navItems = [
    { to: "/", label: "Home", icon: HomeIcon },
    { to: "/chat", label: "Chat", icon: MessageSquare },
    { to: "/about", label: "About", icon: Info },
  ];

  // Marketing / Informational shell for Home and About
  if (!isChatRoute) {
    return (
      <div className="min-h-[100dvh] flex flex-col bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
        {/* Top Navigation Bar (3-zone contract) */}
        <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#090D16]/85 backdrop-blur-md">
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-8">
            {/* Zone 1: Brand wordmark */}
            <Link
              to="/"
              className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
            >
              Fazal AI
            </Link>

            {/* Zone 2: Desktop/Laptop single-line nav links */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              {navItems.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      "py-1 whitespace-nowrap shrink-0 transition-colors hover:text-slate-950 dark:hover:text-white border-b-2",
                      active
                        ? "text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400"
                        : "border-transparent"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Zone 3: 1 Primary CTA + Mobile drawer trigger */}
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/chat"
                className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                Open Chat
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-50 md:hidden flex"
            role="dialog"
            aria-modal="true"
          >
            <div
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
              onClick={closeSidebar}
            />
            <div className="relative z-10 w-[82vw] max-w-[300px] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col h-full p-4">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Fazal AI
                </span>
                <button
                  type="button"
                  onClick={closeSidebar}
                  aria-label="Close menu"
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 py-4 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={closeSidebar}
                      className={cn(
                        "flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors",
                        active
                          ? "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      )}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <button
                  type="button"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="flex items-center justify-between w-full px-3 min-h-[44px] rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    {theme === "dark" ? (
                      <Sun className="w-5 h-5" />
                    ) : (
                      <Moon className="w-5 h-5" />
                    )}
                    <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 flex flex-col">
          <Outlet />
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#090D16]/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-slate-800 dark:text-slate-200">
                Fazal AI Assistant
              </span>
              <span aria-hidden="true">·</span>
              <span>Built for mobile, laptop, and desktop</span>
            </div>
            <div className="flex items-center gap-5">
              <Link
                to="/"
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Home
              </Link>
              <Link
                to="/chat"
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Chat
              </Link>
              <Link
                to="/about"
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                About
              </Link>
              <button
                type="button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
                <span>{theme === "dark" ? "Light" : "Dark"}</span>
              </button>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // Full-screen Workspace Shell for /chat
  return (
    <div className="flex h-[100dvh] bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100 font-sans overflow-hidden transition-colors duration-200">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs md:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Workspace Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[82vw] max-w-[290px] md:w-72 lg:w-76 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 ease-out md:static md:translate-x-0 shrink-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-4 h-14 sm:h-16 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <Link
            to="/"
            onClick={closeSidebar}
            className="font-display font-bold text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap"
          >
            Fazal AI
          </Link>
          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="p-3 space-y-1 border-b border-slate-200/80 dark:border-slate-800/80 shrink-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={closeSidebar}
                className={cn(
                  "flex items-center gap-3 px-3 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* New Chat + Recent Chats */}
        <div className="p-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              createNewSession();
              closeSidebar();
            }}
            className="w-full flex items-center justify-center gap-2 px-4 min-h-[42px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>New Chat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-3">
          <div className="px-2 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            Recent Conversations
          </div>
          <div className="space-y-1">
            {sessions.map((session) => (
              <div
                key={session.id}
                className={cn(
                  "group flex items-center gap-1 rounded-xl transition-colors",
                  activeSessionId === session.id
                    ? "bg-slate-100 dark:bg-slate-800/90"
                    : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveSession(session.id);
                    closeSidebar();
                  }}
                  className={cn(
                    "flex-1 min-w-0 text-left px-3 py-2.5 text-sm truncate",
                    activeSessionId === session.id
                      ? "text-slate-950 dark:text-white font-medium"
                      : "text-slate-600 dark:text-slate-400"
                  )}
                >
                  {session.title}
                </button>
                <button
                  type="button"
                  onClick={() => deleteSession(session.id)}
                  aria-label={`Delete ${session.title}`}
                  className="p-2 mr-1 rounded-lg text-slate-400 hover:text-red-500 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition-opacity shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Theme Switcher */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="flex items-center justify-between w-full px-3 min-h-[42px] rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span className="flex items-center gap-3">
              {theme === "dark" ? (
                <Sun className="w-4 h-4 shrink-0" />
              ) : (
                <Moon className="w-4 h-4 shrink-0" />
              )}
              <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            </span>
          </button>
        </div>
      </aside>

      {/* Main Chat Viewport */}
      <main className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Compact Mobile Top Bar (< 15% viewport height) */}
        <header className="md:hidden flex items-center justify-between px-3 h-14 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shrink-0 z-30">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open chat history"
            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-base text-slate-900 dark:text-white truncate px-2">
            Fazal AI
          </span>
          <button
            type="button"
            onClick={createNewSession}
            aria-label="New chat"
            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40"
          >
            <Plus className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
