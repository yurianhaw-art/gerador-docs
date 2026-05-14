// pages/api/mp-create-pix.js
// Cria um pagamento Pix via Mercado Pago e retorna o QR Code
// Requer: MP_ACCESS_TOKEN no .env.local

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { amount, description, email } = req.body;
  if (!amount || !description) {
    return res.status(400).json({ error: "amount e description são obrigatórios." });
  }

  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    return res.status(503).json({ error: "MP_ACCESS_TOKEN não configurado." });
  }

  try {
    const response = await fetch("https://api.mercadopago.com/v1/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Idempotency-Key": `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      },
      body: JSON.stringify({
        transaction_amount: Number(amount),
        description,
        payment_method_id: "pix",
        payer: { email: email || "cliente@geradordocs.com.br" },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(400).json({ error: data.message || "Erro ao criar pagamento Pix." });
    }

    const txData = data.point_of_interaction?.transaction_data;

    return res.status(200).json({
      paymentId: data.id,
      qrCode: txData?.qr_code,
      qrCodeBase64: txData?.qr_code_base64,
    });
  } catch (err) {
    console.error("Erro MP create-pix:", err);
    return res.status(500).json({ error: "Falha ao criar pagamento Pix." });
  }
}
