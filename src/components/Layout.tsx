import React, { useState, useEffect, useRef } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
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
  LogOut,
  LogIn,
  ChevronRight,
} from "lucide-react";
import { useChat } from "../context/ChatContext";
import { cn } from "../lib/utils";

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function Layout() {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const {
    sessions,
    activeSessionId,
    setActiveSession,
    createNewSession,
    deleteSession,
  } = useChat();

  const isChatRoute = location.pathname === "/chat";
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerCloseButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  const closeSidebar = () => setSidebarOpen(false);

  // Close drawer on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Escape key, focus management & scroll lock while mobile drawer is open
  useEffect(() => {
    if (sidebarOpen) {
      wasOpenRef.current = true;
      const focusTimer = setTimeout(() => {
        drawerCloseButtonRef.current?.focus();
      }, 50);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setSidebarOpen(false);
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      const prevOverflow = document.body.style.overflow;
      if (!isChatRoute) {
        document.body.style.overflow = "hidden";
      }
      return () => {
        clearTimeout(focusTimer);
        window.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = prevOverflow;
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
  }, [sidebarOpen, isChatRoute]);

  const handleLogout = async () => {
    closeSidebar();
    await logout();
    navigate("/login", { replace: true });
  };

  const navItems = [
    { to: "/", label: "Home", icon: HomeIcon },
    { to: "/chat", label: "Chat", icon: MessageSquare },
    { to: "/about", label: "About", icon: Info },
  ];

  // Top Bar shell for Home, About, Login, and Signup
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

            {/* Zone 3: 1 Primary CTA + Mobile/Tablet Hamburger Trigger */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              {user ? (
                <Link
                  to="/chat"
                  className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Open Chat</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </Link>
              )}

              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={sidebarOpen}
                aria-controls="mobile-nav-drawer"
                className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md text-slate-700 dark:text-slate-200 hover:border-blue-500/40 hover:bg-slate-100/80 dark:hover:bg-slate-800/90 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Responsive Animated Hamburger Drawer */}
        <div
          id="mobile-nav-drawer"
          className={cn(
            "fixed inset-0 z-50 md:hidden flex transition-[opacity,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            sidebarOpen
              ? "opacity-100 visible pointer-events-auto"
              : "opacity-0 invisible pointer-events-none"
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          aria-hidden={!sidebarOpen}
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-md"
            onClick={closeSidebar}
          />
          <div
            className={cn(
              "relative z-10 w-[84vw] max-w-[320px] bg-white/92 dark:bg-[#0B1120]/92 backdrop-blur-xl border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col h-[100dvh] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform",
              sidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}
          >
            {/* Subtle futuristic ambient wash inside drawer */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-blue-600/10 via-indigo-500/5 to-transparent"
            />

            {/* Drawer Header */}
            <div className="relative flex items-center justify-between px-4 h-16 border-b border-slate-200/80 dark:border-slate-800/80 shrink-0">
              <Link
                to="/"
                onClick={closeSidebar}
                className="font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white"
              >
                Fazal AI
              </Link>
              <button
                ref={drawerCloseButtonRef}
                type="button"
                onClick={closeSidebar}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Drawer Content */}
            <div className="relative flex-1 overflow-y-auto p-4 space-y-5">
              {user && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-100/75 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-800/80">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                    {getInitials(user.displayName, user.email)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-950 dark:text-white truncate">
                      {user.displayName || "Registered User"}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {user.email}
                    </div>
                  </div>
                </div>
              )}

              <nav aria-label="Mobile navigation" className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={closeSidebar}
                      className={cn(
                        "flex items-center justify-between px-3.5 min-h-[46px] rounded-xl text-sm font-medium transition-all duration-150 border",
                        active
                          ? "bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 border-blue-500/25"
                          : "border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70"
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="w-5 h-5 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      <ChevronRight
                        className={cn(
                          "w-4 h-4 shrink-0",
                          active ? "opacity-90" : "opacity-35"
                        )}
                      />
                    </Link>
                  );
                })}
              </nav>

              {!user && (
                <div className="pt-2 space-y-2.5">
                  <Link
                    to="/login"
                    onClick={closeSidebar}
                    className="flex items-center justify-center gap-2 w-full min-h-[44px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                  >
                    <LogIn className="w-4 h-4 shrink-0" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    to="/signup"
                    onClick={closeSidebar}
                    className="flex items-center justify-center gap-2 w-full min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-medium transition-colors"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>Create Account</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2 shrink-0 bg-slate-50/60 dark:bg-slate-950/40">
              <button
                type="button"
                role="switch"
                aria-checked={theme === "dark"}
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="flex items-center justify-between w-full px-3.5 min-h-[44px] rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="flex items-center gap-3">
                  {theme === "dark" ? (
                    <Sun className="w-5 h-5 text-amber-400" />
                  ) : (
                    <Moon className="w-5 h-5 text-slate-600" />
                  )}
                  <span>{theme === "dark" ? "Dark Mode" : "Light Mode"}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "w-10 h-6 rounded-full p-0.5 transition-colors flex items-center",
                    theme === "dark"
                      ? "bg-blue-600 justify-end"
                      : "bg-slate-300 justify-start"
                  )}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                </span>
              </button>

              {user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-3.5 min-h-[44px] rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                >
                  <LogOut className="w-5 h-5 shrink-0" />
                  <span>Logout</span>
                </button>
              )}
            </div>
          </div>
        </div>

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
              <span>Created by Fazal e Mula</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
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
              {user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400 hover:underline transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              )}
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // Full-screen Workspace Shell for /chat
  return (
    <div className="flex h-[100dvh] bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100 font-sans overflow-hidden transition-colors duration-200">
      {/* Mobile Sidebar Backdrop with Smooth Blur Fade */}
      <div
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-md md:hidden transition-[opacity,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          sidebarOpen
            ? "opacity-100 visible pointer-events-auto"
            : "opacity-0 invisible pointer-events-none"
        )}
        onClick={closeSidebar}
      />

      {/* Workspace Sidebar */}
      <aside
        id="chat-sidebar-drawer"
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[84vw] max-w-[300px] md:w-72 lg:w-76 bg-white/95 dark:bg-[#0B1120]/95 md:bg-white md:dark:bg-slate-900 backdrop-blur-xl md:backdrop-blur-none border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col transition-[transform,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:static md:translate-x-0 md:visible shrink-0 shadow-2xl md:shadow-none will-change-transform",
          sidebarOpen ? "translate-x-0 visible" : "-translate-x-full invisible md:visible"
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
            ref={drawerCloseButtonRef}
            type="button"
            className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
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
                  "flex items-center gap-3 px-3 min-h-[42px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap",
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
            className="w-full flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap"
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

        {/* Account, Theme & Logout Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 shrink-0 space-y-1.5">
          {user && (
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-xs">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                {getInitials(user.displayName, user.email)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-slate-900 dark:text-white truncate">
                  {user.displayName || "User"}
                </div>
                <div className="text-slate-500 dark:text-slate-400 truncate">
                  {user.email}
                </div>
              </div>
            </div>
          )}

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

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 min-h-[42px] rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Logout</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Chat Viewport */}
      <main className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Compact Mobile Top Bar (< 15% viewport height) */}
        <header className="md:hidden flex items-center justify-between px-3 h-12 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shrink-0 z-30">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open chat menu"
            aria-expanded={sidebarOpen}
            aria-controls="chat-sidebar-drawer"
            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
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
