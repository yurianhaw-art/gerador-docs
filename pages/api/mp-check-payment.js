// pages/api/mp-check-payment.js
// Verifica o status de um pagamento MP pelo ID
// GET /api/mp-check-payment?paymentId=xxx

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();

  const { paymentId } = req.query;
  if (!paymentId) return res.status(400).json({ error: "paymentId é obrigatório." });

  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    return res.status(503).json({ error: "MP_ACCESS_TOKEN não configurado." });
  }

  try {
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(400).json({ error: data.message || "Erro ao verificar pagamento." });
    }

    return res.status(200).json({ status: data.status });
  } catch (err) {
    console.error("Erro MP check-payment:", err);
    return res.status(500).json({ error: "Falha ao verificar pagamento." });
  }
}
