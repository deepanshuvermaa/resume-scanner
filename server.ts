import express from "express";
import { createServer as createViteServer } from "vite";
import multer from "multer";
import * as pdfParseModule from "pdf-parse";
const pdf = (pdfParseModule as any).default || pdfParseModule;
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const upload = multer({ storage: multer.memoryStorage() });

type AIProvider = 'openai' | 'groq';

async function getAIResponse(provider: AIProvider, extractedText: string, role: string): Promise<any> {
  const systemPrompt = `You are an expert ATS (Applicant Tracking System) and Senior Tech Recruiter. Evaluate the provided resume text against the target job role: "${role}". Be highly critical but constructive. Return response as valid JSON with keys: atsScore (number 0-100), missingKeywords (string[]), weakActionVerbs (string[]), formattingIssues (string[]), sectionBreakdown ({Summary, Experience, Skills, Education} each string), prioritizedFixes (string[]).`;

  if (provider === 'groq') {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "mixtral-8x7b-32768",
        messages: [{ role: "system", content: systemPrompt }, { role: "user", content: `Resume text:\n\n${extractedText}` }],
        temperature: 0.7,
      }),
    });
    if (!res.ok) throw new Error(`Groq API error: ${await res.text()}`);
    const data = await res.json();
    const text = data.choices[0].message.content;
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("Could not parse Groq response as JSON");
    return JSON.parse(match[0]);
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "system", content: systemPrompt }, { role: "user", content: `Resume text:\n\n${extractedText}` }],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "resume_evaluation",
        strict: true,
        schema: {
          type: "object",
          properties: {
            atsScore: { type: "number" },
            missingKeywords: { type: "array", items: { type: "string" } },
            weakActionVerbs: { type: "array", items: { type: "string" } },
            formattingIssues: { type: "array", items: { type: "string" } },
            sectionBreakdown: {
              type: "object",
              properties: { Summary: { type: "string" }, Experience: { type: "string" }, Skills: { type: "string" }, Education: { type: "string" } },
              required: ["Summary", "Experience", "Skills", "Education"],
              additionalProperties: false,
            },
            prioritizedFixes: { type: "array", items: { type: "string" } },
          },
          required: ["atsScore", "missingKeywords", "weakActionVerbs", "formattingIssues", "sectionBreakdown", "prioritizedFixes"],
          additionalProperties: false,
        },
      },
    },
  });
  const result = completion.choices[0].message.content;
  if (!result) throw new Error("OpenAI returned empty response.");
  return JSON.parse(result);
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

  app.post("/api/scan", upload.single("file"), async (req, res): Promise<any> => {
    try {
      const file = req.file;
      const role = req.body.role;
      if (!file) return res.status(400).json({ error: "No resume file uploaded." });
      if (!role) return res.status(400).json({ error: "Target job role is required." });

      const hasOpenAI = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "YOUR_OPENAI_API_KEY";
      const hasGroq = process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== "YOUR_GROQ_API_KEY";
      if (!hasOpenAI && !hasGroq) return res.status(500).json({ error: "No API keys configured." });

      const provider: AIProvider = hasGroq ? 'groq' : 'openai';

      let extractedText = "";
      if (file.mimetype === "application/pdf") {
        extractedText = (await pdf(file.buffer)).text;
      } else if (file.mimetype === "text/plain") {
        extractedText = file.buffer.toString("utf-8");
      } else {
        return res.status(400).json({ error: "Only PDF and TXT supported." });
      }

      if (extractedText.trim().length < 50) return res.status(400).json({ error: "Not enough text extracted." });

      const result = await getAIResponse(provider, extractedText, role);
      return res.status(200).json(result);
    } catch (error: any) {
      console.error("Scan Error:", error);
      return res.status(500).json({ error: error.message || "Unexpected error." });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => res.sendFile(path.join(distPath, "index.html")));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
