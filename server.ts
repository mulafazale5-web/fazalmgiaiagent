import "dotenv/config";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { buildSystemInstruction } from "./shared/prompt";
import { verifyBearerToken } from "./shared/firebaseAdmin";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Verify regular user Firebase session
  app.get("/api/auth/session", async (req, res) => {
    const decoded = await verifyBearerToken(req.headers.authorization);
    if (!decoded) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    return res.json({
      uid: decoded.uid,
      email: decoded.email || "",
      displayName: decoded.name || "",
    });
  });

  // Protected AI chat streaming endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const decoded = await verifyBearerToken(req.headers.authorization);
      if (!decoded) {
        return res.status(401).json({
          error: "Authentication required. Please sign in to use Fazal AI.",
        });
      }

      const { messages, language } = req.body;

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Messages array is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error:
            "GEMINI_API_KEY is missing. Configure it in Settings > Secrets (AI Studio) or Environment Variables.",
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const chatContents = messages.map((m: { role?: string; text?: string }) => ({
        role:
          m.role === "ai" || m.role === "assistant" || m.role === "model"
            ? "model"
            : "user",
        parts: [{ text: m.text || "" }],
      }));

      const response = await ai.models.generateContentStream({
        model: "gemini-3.1-flash-lite",
        contents: chatContents,
        config: {
          systemInstruction: buildSystemInstruction(language),
        },
      });

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      for await (const chunk of response) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
      res.write("data: [DONE]\n\n");
      res.end();
    } catch (error) {
      console.error("Chat error:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to process chat" });
      } else {
        res.write(`data: ${JSON.stringify({ error: "Stream interrupted" })}\n\n`);
        res.end();
      }
    }
  });


  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
