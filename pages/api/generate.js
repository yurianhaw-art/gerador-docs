// pages/api/generate.js
// Recebe: { docType, formData }
// Retorna: { text } com o documento gerado pela IA

import Anthropic from "@anthropic-ai/sdk";
import { buildPrompt } from "../../lib/docs";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { docType, formData } = req.body;
  if (!docType || !formData) {
    return res.status(400).json({ error: "docType e formData são obrigatórios." });
  }

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      messages: [{ role: "user", content: buildPrompt(docType, formData) }],
    });

    const text = message.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    return res.status(200).json({ text });
  } catch (err) {
    console.error("Erro ao gerar documento:", err);
    return res.status(500).json({ error: "Falha ao gerar documento com IA." });
  }
}
