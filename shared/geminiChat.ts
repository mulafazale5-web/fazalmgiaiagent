import { GoogleGenAI, type Content } from "@google/genai";
import { buildSystemInstruction } from "./prompt";

export const CHAT_MODEL = "gemini-4-hydrogen";

export interface IncomingChatMessage {
  role?: string;
  text?: string;
}

export function normalizeChatContents(
  messages: IncomingChatMessage[]
): Content[] {
  const normalized: Content[] = [];

  for (const msg of messages) {
    const text = typeof msg.text === "string" ? msg.text.trim() : "";
    if (!text) continue;

    const role: "user" | "model" =
      msg.role === "ai" || msg.role === "assistant" || msg.role === "model"
        ? "model"
        : "user";

    // Skip previously persisted error notices so they do not pollute model context
    if (role === "model" && text.startsWith("Error: ")) {
      continue;
    }

    // Gemini conversations must begin with a user turn
    if (normalized.length === 0 && role === "model") {
      continue;
    }

    const last = normalized[normalized.length - 1];
    if (last && last.role === role) {
      last.parts = [...(last.parts || []), { text }];
    } else {
      normalized.push({
        role,
        parts: [{ text }],
      });
    }
  }

  return normalized;
}

function getErrorStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  if ("status" in error && typeof (error as { status: unknown }).status === "number") {
    return (error as { status: number }).status;
  }
  if ("code" in error && typeof (error as { code: unknown }).code === "number") {
    return (error as { code: number }).code;
  }
  return undefined;
}

function isTransientError(error: unknown): boolean {
  const status = getErrorStatus(error);
  if (status === 503 || status === 502 || status === 504) return true;
  const msg = error instanceof Error ? error.message.toLowerCase() : "";
  return (
    msg.includes("unavailable") ||
    msg.includes("overloaded") ||
    msg.includes("timeout") ||
    msg.includes("econnreset") ||
    msg.includes("fetch failed")
  );
}

export function formatGeminiError(error: unknown): {
  status: number;
  message: string;
} {
  const upstreamStatus = getErrorStatus(error);
  const rawMessage =
    error instanceof Error ? error.message : String(error || "Unknown error");
  const lower = rawMessage.toLowerCase();

  if (
    upstreamStatus === 400 &&
    (lower.includes("api_key_invalid") || lower.includes("api key"))
  ) {
    return {
      status: 400,
      message:
        "Invalid GEMINI_API_KEY. Please check your API key in Settings > Secrets.",
    };
  }

  if (
    upstreamStatus === 403 ||
    lower.includes("permission_denied") ||
    lower.includes("api_key_invalid")
  ) {
    return {
      status: 403,
      message:
        "Gemini API access denied. Please verify your GEMINI_API_KEY in Settings > Secrets.",
    };
  }

  if (upstreamStatus === 429 || lower.includes("resource_exhausted")) {
    return {
      status: 429,
      message:
        "Rate limit or quota exceeded on Gemini API. Please wait a moment and try again.",
    };
  }

  if (upstreamStatus === 404 || lower.includes("not_found")) {
    return {
      status: 502,
      message: `Selected AI model (${CHAT_MODEL}) was unavailable. Please try again.`,
    };
  }

  if (upstreamStatus === 400) {
    return {
      status: 400,
      message: rawMessage || "Invalid chat request.",
    };
  }

  return {
    status: upstreamStatus && upstreamStatus >= 400 && upstreamStatus < 600 ? upstreamStatus : 502,
    message: rawMessage || "Unable to reach the AI service right now. Please try again.",
  };
}

export async function createGeminiChatStream(
  apiKey: string,
  messages: IncomingChatMessage[],
  language?: "en" | "ur"
) {
  const contents = normalizeChatContents(messages);
  if (contents.length === 0) {
    const err = new Error("Please enter a valid message.");
    (err as Error & { status?: number }).status = 400;
    throw err;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await ai.models.generateContentStream({
        model: CHAT_MODEL,
        contents,
        config: {
          systemInstruction: buildSystemInstruction(language),
        },
      });
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts && isTransientError(error)) {
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
        continue;
      }
      throw error;
    }
  }

  throw lastError;
}
