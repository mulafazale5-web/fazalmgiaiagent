import "dotenv/config";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { verifyBearerToken } from "./shared/firebaseAdmin";
import {
  createGeminiChatStream,
  formatGeminiError,
} from "./shared/geminiChat";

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

      const { messages, language } = (req.body || {}) as {
        messages?: Array<{ role?: string; text?: string }>;
        language?: "en" | "ur";
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Messages array is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        return res.status(500).json({
          error:
            "GEMINI_API_KEY is missing. Configure it in Settings > Secrets or Environment Variables.",
        });
      }

      const response = await createGeminiChatStream(apiKey, messages, language);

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
      const formatted = formatGeminiError(error);
      if (!res.headersSent) {
        res.status(formatted.status).json({ error: formatted.message });
      } else {
        res.write(
          `data: ${JSON.stringify({ error: formatted.message })}\n\n`
        );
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
