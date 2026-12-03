import React, { useState, useRef, useEffect, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useChat } from "../context/ChatContext";
import { useAuth } from "../context/AuthContext";
import FeedbackModal from "../components/FeedbackModal";
import StarRating from "../components/StarRating";
import {
  Send,
  Mic,
  MicOff,
  Trash2,
  Copy,
  Check,
  Download,
  Loader2,
  Bot,
  Volume2,
  VolumeX,
  Languages,
  AlertCircle,
  Code2,
  BookOpen,
  Sparkles,
  MessageSquarePlus,
  ArrowDown,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "../lib/utils";

const QUICK_PROMPTS = [
  {
    title: "Coding help",
    prompt: "Write a clean responsive navbar component in React and Tailwind CSS.",
    icon: Code2,
  },
  {
    title: "English practice",
    prompt: "Give me 5 common English idioms with meanings and example sentences.",
    icon: Sparkles,
  },
  {
    title: "Islamic knowledge",
    prompt: "Summarize the importance of honesty and kindness in Islam.",
    icon: BookOpen,
  },
  {
    title: "Urdu & English",
    prompt: "Translate 'Knowledge is the light of the mind' into Urdu and explain it.",
    icon: Languages,
  },
];

export default function Chat() {
  const { sessions, activeSessionId, addMessage, clearChat } = useChat();
  const { getIdToken, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [language, setLanguage] = useState<"en" | "ur">("en");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackReference, setFeedbackReference] = useState("");
  const [feedbackRating, setFeedbackRating] = useState<number>(0);
  const [ratingsByMessageId, setRatingsByMessageId] = useState<
    Record<string, number>
  >({});
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const handledQueryPromptRef = useRef<string | null>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId);
  const messages = activeSession?.messages || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 160);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, streamingText]);

  // Auto-resize textarea height smoothly up to 160px
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  // Auto-reset two-step clear confirmation
  useEffect(() => {
    if (!confirmClear) return;
    const timer = setTimeout(() => setConfirmClear(false), 3000);
    return () => clearTimeout(timer);
  }, [confirmClear]);

  const sendMessageText = useCallback(
    async (textToSend: string) => {
      if (!textToSend.trim() || !activeSessionId || isTyping) return;

      const userText = textToSend.trim();
      setInput("");
      setErrorMsg(null);
      addMessage(userText, "user");
      setIsTyping(true);
      setStreamingText("");

      try {
        const token = await getIdToken();
        if (!token) {
          await logout();
          navigate("/login", { replace: true });
          return;
        }

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            messages: [...messages, { role: "user", text: userText }],
            language,
          }),
        });

        if (response.status === 401) {
          await logout();
          navigate("/login", { replace: true });
          return;
        }

        if (!response.ok) {
          let serverError = "Failed to fetch response from server.";
          try {
            const errData = await response.json();
            if (errData?.error) serverError = errData.error;
          } catch {
            // ignore JSON parse failure
          }
          throw new Error(serverError);
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder("utf-8");

        if (!reader) throw new Error("No reader available");

        let fullText = "";
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith("data: ") && trimmed !== "data: [DONE]") {
              let data: { text?: string; error?: string } | null = null;
              try {
                data = JSON.parse(trimmed.slice(6)) as {
                  text?: string;
                  error?: string;
                };
              } catch (err) {
                if (
                  err instanceof Error &&
                  err.message !== "Unexpected end of JSON input"
                ) {
                  console.warn("Error parsing stream chunk:", err);
                }
              }

              if (data?.error) {
                throw new Error(data.error);
              }
              if (data?.text) {
                fullText += data.text;
                setStreamingText(fullText);
              }
            }
          }
        }

        if (fullText) {
          addMessage(fullText, "ai");
        } else {
          throw new Error("Empty response received from AI.");
        }
      } catch (error) {
        const msg =
          error instanceof Error
            ? error.message
            : "Sorry, I encountered an error while processing your request.";
        setErrorMsg(msg);
      } finally {
        setStreamingText("");
        setIsTyping(false);
      }
    },
    [
      activeSessionId,
      addMessage,
      getIdToken,
      isTyping,
      language,
      logout,
      messages,
      navigate,
    ]
  );

  // Support launching a prompt directly from Home page (?prompt=...)
  useEffect(() => {
    const queryPrompt = searchParams.get("prompt");
    if (
      queryPrompt &&
      activeSessionId &&
      handledQueryPromptRef.current !== queryPrompt
    ) {
      handledQueryPromptRef.current = queryPrompt;
      setInput(queryPrompt);
      setSearchParams({}, { replace: true });
      inputRef.current?.focus();
    }
  }, [searchParams, setSearchParams, activeSessionId]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await sendMessageText(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Web Speech API for voice input
  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    if (
      !("webkitSpeechRecognition" in window) &&
      !("SpeechRecognition" in window)
    ) {
      setErrorMsg("Speech recognition is not supported in this browser.");
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = language === "ur" ? "ur-PK" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.start();
    setIsListening(true);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const speechResult = event.results[0][0].transcript;
      setInput((prev) => prev + (prev ? " " : "") + speechResult);
      setIsListening(false);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      console.error("Speech error", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1500);
  };

  const downloadChat = () => {
    if (!activeSession) return;
    const content = activeSession.messages
      .map((m) => `${m.role === "user" ? "You" : "Fazal AI"}:\n${m.text}\n`)
      .join("\n");
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fazal-ai-chat-${activeSession.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const speakText = (id: string, text: string) => {
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();

    const cleanText = text.replace(/[#*`_]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language === "ur" ? "ur-PK" : "en-US";
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    window.speechSynthesis.speak(utterance);
    setSpeakingId(id);
  };

  const handleClearClick = () => {
    if (!activeSessionId) return;
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearChat(activeSessionId);
    setConfirmClear(false);
  };

  const openFeedbackForMessage = (index: number) => {
    const aiMsg = messages[index];
    const prevUserMsg =
      index > 0 && messages[index - 1]?.role === "user"
        ? messages[index - 1].text
        : "";
    const parts: string[] = [];
    if (prevUserMsg) {
      parts.push(`Q: ${prevUserMsg.slice(0, 160)}`);
    }
    if (aiMsg?.text) {
      parts.push(`A: ${aiMsg.text.slice(0, 220)}`);
    }
    setFeedbackReference(parts.join(" | "));
    setFeedbackRating((aiMsg && ratingsByMessageId[aiMsg.id]) || 0);
    setFeedbackOpen(true);
  };

  const handleRateMessage = (messageId: string, rating: number) => {
    setRatingsByMessageId((prev) => ({
      ...prev,
      [messageId]: rating,
    }));
  };

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  if (!activeSessionId) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-500 p-6 text-center">
        Select or create a chat to begin.
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-slate-50 dark:bg-[#090D16] relative">
      {/* Chat Workspace Header */}
      <div className="flex items-center justify-between gap-2 px-3 sm:px-6 h-12 sm:h-16 border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md shrink-0 z-10">
        <div className="min-w-0 flex items-center gap-2">
          <h1 className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white truncate">
            {activeSession?.title || "New Chat"}
          </h1>
          <span className="hidden sm:inline text-xs text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
            · {messages.length} {messages.length === 1 ? "message" : "messages"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setFeedbackReference("");
              setFeedbackRating(0);
              setFeedbackOpen(true);
            }}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 min-h-[36px] text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-lg transition-colors whitespace-nowrap"
            title="Submit Feedback"
          >
            <MessageSquarePlus className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Feedback</span>
          </button>

          <button
            type="button"
            onClick={() => setLanguage((prev) => (prev === "en" ? "ur" : "en"))}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 min-h-[36px] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-lg transition-colors whitespace-nowrap"
            title="Switch Language (English / Urdu)"
          >
            <Languages className="w-3.5 h-3.5 shrink-0" />
            <span>{language === "en" ? "EN" : "اردو"}</span>
          </button>

          <button
            type="button"
            onClick={downloadChat}
            disabled={messages.length === 0}
            className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] px-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            title="Download Chat Transcript"
            aria-label="Download Chat Transcript"
          >
            <Download className="w-4 h-4 shrink-0" />
          </button>

          <button
            type="button"
            onClick={handleClearClick}
            disabled={messages.length === 0}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 rounded-lg border text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap",
              confirmClear
                ? "bg-red-600 text-white border-red-600 hover:bg-red-700"
                : "text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 bg-slate-100/80 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700/80"
            )}
            title="Clear Chat"
            aria-label="Clear Chat"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            {confirmClear && <span>Confirm</span>}
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div className="max-w-4xl w-full mx-auto px-3 sm:px-6 pt-3 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs sm:text-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="truncate sm:whitespace-normal">{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-xs font-semibold underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Messages Viewport */}
      <div className="relative flex-1 min-h-0 flex flex-col">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6"
        >
        <div className="max-w-3xl lg:max-w-4xl mx-auto h-full flex flex-col">
          {messages.length === 0 && !isTyping ? (
            <div className="my-auto py-8 flex flex-col items-center text-center space-y-6">
              <div className="w-14 h-14 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center shadow-xs">
                <Bot className="w-7 h-7 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
                  {language === "ur"
                    ? "آج میں آپ کی کیا مدد کر سکتا ہوں؟"
                    : "How can I help you today?"}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Ask a question, paste code to debug, or choose a starter below.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl text-left">
                {QUICK_PROMPTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => sendMessageText(item.prompt)}
                      className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 dark:hover:border-blue-500/60 transition-colors flex items-start gap-3 text-left"
                    >
                      <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                      <div className="min-w-0 space-y-1">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {item.prompt}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-5 pb-2">
              {messages.map((message, index) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex w-full gap-3",
                    message.role === "user" ? "justify-end" : "justify-start items-start"
                  )}
                >
                  {message.role === "ai" && (
                    <div
                      aria-hidden="true"
                      className="hidden sm:flex w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 items-center justify-center shrink-0 mt-0.5 text-blue-600 dark:text-blue-400"
                    >
                      <Bot className="w-4 h-4" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "min-w-0 max-w-[92%] sm:max-w-[80%] lg:max-w-[75%] rounded-2xl px-4 py-3 sm:px-5 sm:py-4",
                      message.role === "user"
                        ? "bg-blue-600 text-white rounded-br-xs"
                        : "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-bl-xs border border-slate-200 dark:border-slate-800"
                    )}
                  >
                    {message.role === "ai" ? (
                      <>
                        <div className="markdown-body prose prose-slate dark:prose-invert max-w-none">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {message.text}
                          </ReactMarkdown>
                        </div>
                        <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                            <button
                              type="button"
                              onClick={() => speakText(message.id, message.text)}
                              className="inline-flex items-center gap-1.5 px-2.5 min-h-[34px] sm:min-h-[32px] rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                              {speakingId === message.id ? (
                                <>
                                  <VolumeX className="w-3.5 h-3.5" />
                                  <span>Stop</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3.5 h-3.5" />
                                  <span>Listen</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                copyToClipboard(message.id, message.text)
                              }
                              className="inline-flex items-center gap-1.5 px-2.5 min-h-[34px] sm:min-h-[32px] rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                              {copiedId === message.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />
                                  <span className="text-green-600 dark:text-green-400">
                                    Copied
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => openFeedbackForMessage(index)}
                              className={cn(
                                "inline-flex items-center gap-1.5 px-2.5 min-h-[34px] sm:min-h-[32px] rounded-lg text-xs font-medium transition-colors",
                                ratingsByMessageId[message.id]
                                  ? "text-blue-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-950/70"
                                  : "text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                              )}
                            >
                              <MessageSquarePlus className="w-3.5 h-3.5" />
                              <span>
                                {ratingsByMessageId[message.id]
                                  ? "Submit Feedback"
                                  : "Feedback"}
                              </span>
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <StarRating
                              size="sm"
                              value={ratingsByMessageId[message.id] || 0}
                              onChange={(r) => handleRateMessage(message.id, r)}
                              label="Rate this AI response"
                            />
                            {ratingsByMessageId[message.id] ? (
                              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                                {ratingsByMessageId[message.id]}/5
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </>
                    ) : (
                      <p className="whitespace-pre-wrap text-sm sm:text-[15px] leading-relaxed break-words">
                        {message.text}
                      </p>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && streamingText && (
                <div className="flex w-full justify-start items-start gap-3">
                  <div
                    aria-hidden="true"
                    className="hidden sm:flex w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 items-center justify-center shrink-0 mt-0.5 text-blue-600 dark:text-blue-400"
                  >
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 max-w-[92%] sm:max-w-[80%] lg:max-w-[75%] rounded-2xl rounded-bl-xs px-4 py-3 sm:px-5 sm:py-4 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800">
                    <div className="markdown-body prose prose-slate dark:prose-invert max-w-none">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {streamingText}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              )}

              {isTyping && !streamingText && (
                <div className="flex w-full justify-start items-start gap-3">
                  <div
                    aria-hidden="true"
                    className="hidden sm:flex w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 items-center justify-center shrink-0 mt-0.5 text-blue-600 dark:text-blue-400"
                  >
                    <Bot className="w-4 h-4" />
                  </div>
                  <div
                    aria-label="Fazal AI is typing"
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl rounded-bl-xs px-5 py-4 flex items-center space-x-1.5"
                  >
                    <span
                      className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Scroll to Bottom Button */}
      {showScrollBottom && messages.length > 0 && (
        <button
          type="button"
          onClick={scrollToBottom}
          aria-label="Scroll to bottom"
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      )}
      </div>

      {/* Bottom Input Composer */}
      <div className="px-3 sm:px-6 lg:px-8 py-3 sm:py-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shrink-0">
        <form
          onSubmit={handleSend}
          className="max-w-3xl lg:max-w-4xl mx-auto relative flex items-end bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all"
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              language === "ur"
                ? "اپنا پیغام لکھیں..."
                : "Ask Fazal AI anything..."
            }
            className="flex-1 max-h-[160px] min-h-[52px] w-full resize-none bg-transparent py-3.5 pl-4 pr-28 focus:outline-none text-sm sm:text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            rows={1}
            disabled={isTyping}
          />

          <div className="flex items-center gap-1.5 p-1.5 absolute right-1 bottom-1">
            <button
              type="button"
              onClick={toggleListening}
              className={cn(
                "inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl transition-colors",
                isListening
                  ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800"
              )}
              title="Voice Input"
              aria-label="Voice Input"
            >
              {isListening ? (
                <MicOff className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl bg-blue-600 text-white disabled:opacity-45 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
              title="Send message"
              aria-label="Send message"
            >
              {isTyping ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
        </form>
        <div className="max-w-3xl lg:max-w-4xl mx-auto flex items-center justify-between text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-2 px-1">
          <span>Fazal AI can make mistakes. Verify important details.</span>
          <span className="hidden sm:inline">Enter to send · Shift+Enter for new line</span>
        </div>
      </div>

      <FeedbackModal
        isOpen={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        initialReference={feedbackReference}
        initialRating={feedbackRating}
      />
    </div>
  );
}
