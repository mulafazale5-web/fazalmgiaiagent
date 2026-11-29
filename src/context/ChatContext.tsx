import React, { createContext, useContext, useEffect, useState } from "react";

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

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem("fazal-chat-sessions");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    if (sessions.length > 0) return sessions[0].id;
    return null;
  });

  useEffect(() => {
    localStorage.setItem("fazal-chat-sessions", JSON.stringify(sessions));
  }, [sessions]);

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
      updatedAt: Date.now(),
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  useEffect(() => {
    if (sessions.length === 0) {
      createNewSession();
    }
  }, []);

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
          // If this is the first message and it's from the user, set the title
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
        setTimeout(createNewSession, 0);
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
