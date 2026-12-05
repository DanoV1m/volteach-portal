import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const MAX_PROMPT_LENGTH = 2000;

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    next();
  });

  app.use(express.json({ limit: "32kb" }));

  // Server-side proxy endpoint for Gemini (keeps GEMINI_API_KEY off the client)
  app.post("/api/gemini", async (req, res) => {
    try {
      const { prompt } = req.body ?? {};
      if (typeof prompt !== "string" || prompt.trim().length === 0) {
        return res.status(400).json({ error: "Prompt must be a non-empty string." });
      }
      if (prompt.length > MAX_PROMPT_LENGTH) {
        return res.status(400).json({ error: `Prompt exceeds ${MAX_PROMPT_LENGTH} characters.` });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({ error: "GEMINI_API_KEY is not configured on the server." });
      }

      const ai = new GoogleGenAI({ apiKey });
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });

      res.json({ text: response.text ?? "" });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Internal server error";
      console.error("Gemini API server-side error:", message);
      res.status(500).json({ error: "Failed to generate explanation." });
    }
  });

  // Collect Web Vitals from production clients (sendBeacon payload)
  app.post('/api/vitals', (req, res) => {
    const { name, value, rating, path: urlPath } = (req.body ?? {}) as {
      name?: string;
      value?: number;
      rating?: string;
      path?: string;
    };
    if (name && typeof value === 'number' && Number.isFinite(value)) {
      const badge =
        rating === 'good' ? '✅' :
        rating === 'needs-improvement' ? '⚠️' : '❌';
      const display =
        name === 'CLS'
          ? value.toFixed(3)
          : `${Math.round(value)}ms`;
      console.log(`[Vitals] ${badge} ${name}: ${display}  path=${urlPath ?? '/'}`);
    }
    res.status(204).end();
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
