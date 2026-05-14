// pages/api/send-email.js
// Recebe: { to, docLabel, docText }
// Envia o documento por e-mail usando Resend

import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { to, docLabel, docText } = req.body;
  if (!to || !docLabel || !docText) {
    return res.status(400).json({ error: "Campos obrigatórios ausentes." });
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL || "docs@seudominio.com";

  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to,
      subject: `✅ Seu ${docLabel} está pronto!`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:700px;margin:0 auto;padding:32px 24px;background:#f9fafb;">
          <div style="background:#fff;border-radius:12px;padding:32px;border:1px solid #e5e7eb;">
            <h1 style="font-size:22px;color:#111827;margin-bottom:8px;">📄 ${docLabel}</h1>
            <p style="color:#6b7280;font-size:14px;margin-bottom:28px;">
              Seu documento foi gerado com sucesso. Revise abaixo, cole no Word ou Google Docs, e assine digitalmente.
            </p>
            <div style="background:#f3f4f6;border-radius:8px;padding:24px;border:1px solid #e5e7eb;">
              <pre style="font-family:'Courier New',monospace;font-size:13px;line-height:1.8;color:#1f2937;white-space:pre-wrap;margin:0;">${docText}</pre>
            </div>
            <div style="margin-top:28px;padding:16px;background:#eff6ff;border-radius:8px;border-left:4px solid #3b82f6;">
              <p style="font-size:13px;color:#1d4ed8;margin:0;font-weight:600;">Próximos passos:</p>
              <ol style="font-size:13px;color:#374151;margin:8px 0 0;padding-left:18px;line-height:1.8;">
                <li>Copie o texto e cole no Word ou Google Docs</li>
                <li>Revise os dados e ajuste se necessário</li>
                <li>Assine digitalmente via ZapSign, DocuSign ou D4Sign</li>
                <li>Envie uma cópia para todas as partes</li>
              </ol>
            </div>
            <p style="font-size:12px;color:#9ca3af;margin-top:28px;text-align:center;">
              Gerado por Gerador de Docs IA · Este e-mail é confidencial
            </p>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return res.status(400).json({ error });
    }

    return res.status(200).json({ id: data.id });
  } catch (err) {
    console.error("Erro ao enviar e-mail:", err);
    return res.status(500).json({ error: "Falha ao enviar e-mail." });
  }
}
