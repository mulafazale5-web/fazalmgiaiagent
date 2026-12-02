import { GoogleGenAI } from "@google/genai";
import { buildSystemInstruction } from "../../shared/prompt";
import { verifyBearerToken } from "../../shared/firebaseAdmin";

interface ChatMessageInput {
  role: string;
  text?: string;
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const decoded = await verifyBearerToken(req.headers.get("authorization"));
  if (!decoded) {
    return new Response(
      JSON.stringify({
        error: "Authentication required. Please sign in to use Fazal AI.",
      }),
      {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  try {
    const body = (await req.json()) as {
      messages?: ChatMessageInput[];
      language?: "en" | "ur";
    };
    const { messages, language } = body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: "Messages array is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error:
            "GEMINI_API_KEY is not configured. Set it in Netlify Site settings > Environment variables.",
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const chatContents = messages.map((m) => ({
      role:
        m.role === "ai" || m.role === "assistant" || m.role === "model"
          ? "model"
          : "user",
      parts: [{ text: m.text || "" }],
    }));

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3.1-flash-lite",
      contents: chatContents,
      config: {
        systemInstruction: buildSystemInstruction(language),
      },
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of responseStream) {
            const text = chunk.text;
            if (text) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
              );
            }
          }
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (err) {
          console.error("Stream error:", err);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: "Stream interrupted" })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Netlify chat error:", error);
    return new Response(JSON.stringify({ error: "Failed to process chat" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
