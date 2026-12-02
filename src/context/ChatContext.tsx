import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";

export interface Message {
  id: string;
  role: "user" | "ai";
  text: string;
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

interface ChatContextState {
  sessions: ChatSession[];
  activeSessionId: string | null;
  createNewSession: () => void;
  setActiveSession: (id: string) => void;
  addMessage: (text: string, role: "user" | "ai") => void;
  clearChat: (id: string) => void;
  deleteSession: (id: string) => void;
  updateMessage: (id: string, text: string) => void;
}

const ChatContext = createContext<ChatContextState | undefined>(undefined);

function createEmptySession(): ChatSession {
  return {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
    title: "New Chat",
    messages: [],
    updatedAt: Date.now(),
  };
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const storageKey = user
    ? `fazal-chat-sessions-${user.uid}`
    : "fazal-chat-sessions-guest";

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [hydratedKey, setHydratedKey] = useState<string>("");

  // Load user-scoped localStorage chat sessions when auth state changes
  useEffect(() => {
    let loaded: ChatSession[] = [];
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) loaded = parsed;
      } catch {
        loaded = [];
      }
    }

    if (loaded.length === 0) {
      const initial = createEmptySession();
      loaded = [initial];
    }

    setSessions(loaded);
    setActiveSessionId(loaded[0].id);
    setHydratedKey(storageKey);
  }, [storageKey]);

  // Persist localStorage only after hydration for the current user key
  useEffect(() => {
    if (hydratedKey !== storageKey || sessions.length === 0) return;
    localStorage.setItem(storageKey, JSON.stringify(sessions));
  }, [sessions, storageKey, hydratedKey]);

  const createNewSession = () => {
    const newSession = createEmptySession();
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  const setActiveSession = (id: string) => {
    setActiveSessionId(id);
  };

  const addMessage = (text: string, role: "user" | "ai") => {
    if (!activeSessionId) return;

    const newMessage: Message = {
      id: Date.now().toString() + Math.random().toString(36).substring(7),
      role,
      text,
      timestamp: Date.now(),
    };

    setSessions((prev) =>
      prev.map((session) => {
        if (session.id === activeSessionId) {
          let title = session.title;
          if (session.messages.length === 0 && role === "user") {
            title = text.slice(0, 30) + (text.length > 30 ? "..." : "");
          }
          return {
            ...session,
            title,
            messages: [...session.messages, newMessage],
            updatedAt: Date.now(),
          };
        }
        return session;
      })
    );
  };

  const updateMessage = (id: string, text: string) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id === activeSessionId) {
          return {
            ...session,
            messages: session.messages.map((m) =>
              m.id === id ? { ...m, text } : m
            ),
          };
        }
        return session;
      })
    );
  };

  const clearChat = (id: string) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id === id) {
          return { ...session, messages: [], updatedAt: Date.now() };
        }
        return session;
      })
    );
  };

  const deleteSession = (id: string) => {
    setSessions((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      if (updated.length === 0) {
        const fresh = createEmptySession();
        setActiveSessionId(fresh.id);
        return [fresh];
      } else if (activeSessionId === id) {
        setActiveSessionId(updated[0].id);
      }
      return updated;
    });
  };

  return (
    <ChatContext.Provider
      value={{
        sessions,
        activeSessionId,
        createNewSession,
        setActiveSession,
        addMessage,
        clearChat,
        deleteSession,
        updateMessage,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined)
    throw new Error("useChat must be used within a ChatProvider");
  return context;
};
