import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import { DOC_TYPES, FIELDS } from "../lib/docs";

// ─── Estilos inline ────────────────────────────────────────────────────────────
const S = {
  page:   { minHeight:"100vh", background:"#0a0a0f", color:"#e2e8f0", padding:"32px 16px" },
  wrap:   { maxWidth:680, margin:"0 auto" },
  badge:  { display:"inline-flex", alignItems:"center", background:"rgba(99,102,241,.12)", border:"1px solid rgba(99,102,241,.3)", color:"#818cf8", padding:"5px 14px", borderRadius:100, fontSize:11, fontFamily:"'Inconsolata',monospace", letterSpacing:2, marginBottom:20 },
  h1:     { fontSize:"clamp(28px,5vw,38px)", fontWeight:800, lineHeight:1.1, marginBottom:10, color:"#f8fafc" },
  sub:    { color:"#475569", fontSize:13, marginBottom:40, fontFamily:"'Inconsolata',monospace" },
  card:   { background:"#111118", border:"1px solid #1e1e2e", borderRadius:16, padding:28, marginBottom:20, animation:"fadeUp .4s ease" },
  sec:    { fontSize:11, color:"#6366f1", fontFamily:"'Inconsolata',monospace", letterSpacing:2, marginBottom:16, textTransform:"uppercase" },
  grid:   { display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(175px,1fr))", gap:12 },
  dCard:  a => ({ background:a?"rgba(99,102,241,.1)":"#0f0f1a", border:`1.5px solid ${a?"#6366f1":"#1e1e2e"}`, borderRadius:12, padding:"16px 14px", cursor:"pointer", transition:"all .2s", textAlign:"left" }),
  dPrice: a => ({ fontSize:13, fontWeight:700, color:a?"#818cf8":"#334155", marginTop:10, fontFamily:"'Inconsolata',monospace" }),
  fld:    { marginBottom:16 },
  lbl:    { fontSize:11, color:"#475569", fontFamily:"'Inconsolata',monospace", letterSpacing:1, display:"block", marginBottom:6, textTransform:"uppercase" },
  inp:    { width:"100%", padding:"10px 14px", borderRadius:8, border:"1.5px solid #1e1e2e", background:"#0a0a0f", color:"#e2e8f0", fontSize:14, transition:"border .2s", resize:"vertical" },
  row:    { display:"flex", gap:12, justifyContent:"space-between", alignItems:"center", flexWrap:"wrap" },
  btn:    v => ({ background:v==="primary"?"#6366f1":v==="green"?"#16a34a":v==="ghost"?"transparent":"#1e1e2e", color:v==="ghost"?"#475569":"#fff", border:v==="ghost"?"1px solid #1e1e2e":"none", padding:"12px 24px", borderRadius:8, fontSize:14, fontWeight:700, cursor:"pointer", transition:"all .2s", letterSpacing:.3 }),
  banner: { background:"linear-gradient(135deg,rgba(99,102,241,.15),rgba(139,92,246,.08))", border:"1px solid rgba(99,102,241,.25)", borderRadius:12, padding:"20px 24px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:12, marginBottom:20 },
  pGrid:  { display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:20 },
  pCard:  a => ({ background:a?"rgba(99,102,241,.08)":"#0a0a0f", border:`1.5px solid ${a?"#6366f1":"#1e1e2e"}`, borderRadius:10, padding:"14px 16px", cursor:"pointer", transition:"all .2s" }),
  pixBox: { background:"#0a0a0f", border:"1px solid #1e1e2e", borderRadius:12, padding:24, textAlign:"center" },
  pixKey: { fontFamily:"'Inconsolata',monospace", fontSize:13, color:"#818cf8", background:"#111118", border:"1px solid #1e1e2e", borderRadius:8, padding:"12px 16px", display:"block", marginTop:12, wordBreak:"break-all" },
  result: { background:"#0a0a0f", border:"1px solid #1e1e2e", borderRadius:10, padding:20, maxHeight:420, overflowY:"auto", fontFamily:"'Inconsolata',monospace", fontSize:12.5, lineHeight:1.9, color:"#94a3b8", whiteSpace:"pre-wrap", animation:"fadeUp .4s ease" },
  tag:    c => ({ display:"inline-block", padding:"3px 10px", borderRadius:100, fontSize:10, fontFamily:"'Inconsolata',monospace", letterSpacing:1, background:c==="green"?"rgba(34,197,94,.1)":c==="orange"?"rgba(251,146,60,.1)":"rgba(99,102,241,.1)", color:c==="green"?"#22c55e":c==="orange"?"#fb923c":"#818cf8", border:`1px solid ${c==="green"?"rgba(34,197,94,.2)":c==="orange"?"rgba(251,146,60,.2)":"rgba(99,102,241,.2)"}` }),
  emailCard: s => ({ borderRadius:12, padding:20, marginBottom:20, animation:"fadeUp .4s ease", background:s==="sending"?"rgba(99,102,241,.06)":s==="sent"?"rgba(34,197,94,.06)":"rgba(239,68,68,.06)", border:`1px solid ${s==="sending"?"rgba(99,102,241,.25)":s==="sent"?"rgba(34,197,94,.25)":"rgba(239,68,68,.25)"}` }),
  spinner: { width:18, height:18, border:"2px solid #6366f1", borderTop:"2px solid transparent", borderRadius:"50%", animation:"spin .8s linear infinite", flexShrink:0, display:"inline-block" },
  qrImg:  { width:200, height:200, borderRadius:12, border:"1px solid #1e1e2e", marginTop:16, display:"block", margin:"16px auto 0" },
};

const PIX_KEY = process.env.NEXT_PUBLIC_PIX_KEY || "pagamentos@seudominio.com.br";

// ─── Componentes auxiliares ────────────────────────────────────────────────────
function Field({ f, value, onChange }) {
  return (
    <div style={S.fld}>
      <label style={S.lbl}>{f.label}</label>
      {f.multiline
        ? <textarea name={f.name} value={value} onChange={onChange} placeholder={f.placeholder} style={{ ...S.inp, minHeight:80 }} />
        : <input    name={f.name} value={value} onChange={onChange} placeholder={f.placeholder} style={S.inp} />}
    </div>
  );
}

// ─── Download PDF via janela de impressão ─────────────────────────────────────
function downloadPDF(docLabel, docText) {
  const w = window.open("", "_blank");
  w.document.write(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <title>${docLabel}</title>
  <style>
    body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.8;
           color: #000; background: #fff; max-width: 800px; margin: 40px auto; padding: 0 32px; }
    h1 { font-size: 16pt; text-align: center; margin-bottom: 32px; }
    pre { font-family: 'Times New Roman', serif; white-space: pre-wrap; word-break: break-word; }
    @media print { body { margin: 0; padding: 24px; } }
  </style>
</head>
<body>
  <pre>${docText.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</pre>
  <script>window.onload = () => { window.print(); }<\/script>
</body>
</html>`);
  w.document.close();
}

// ─── App ───────────────────────────────────────────────────────────────────────
export default function Home() {
  const [phase, setPhase]             = useState("select");
  const [docType, setDocType]         = useState(null);
  const [formData, setFormData]       = useState({});
  const [email, setEmail]             = useState("");
  const [payMethod, setPayMethod]     = useState("pix");
  const [payConfirmed, setPayConfirmed] = useState(false);
  const [result, setResult]           = useState("");
  const [loading, setLoading]         = useState(false);
  const [copied, setCopied]           = useState(false);
  const [pixCopied, setPixCopied]     = useState(false);
  const [emailStatus, setEmailStatus] = useState(null);
  const [error, setError]             = useState("");

  // Estado do Pix real (Mercado Pago)
  const [pixData, setPixData]         = useState(null);   // { paymentId, qrCode, qrCodeBase64 }
  const [pixStatus, setPixStatus]     = useState("idle"); // idle | loading | waiting | approved | error | fallback

  const doc    = DOC_TYPES.find(d => d.id === docType);
  const fields = docType ? FIELDS[docType] : [];

  const onChange = e => setFormData(f => ({ ...f, [e.target.name]: e.target.value }));
  const copyText = (t, set) => { navigator.clipboard.writeText(t); set(true); setTimeout(() => set(false), 2000); };

  const reset = () => {
    setPhase("select"); setDocType(null); setFormData({});
    setEmail(""); setResult(""); setPayConfirmed(false);
    setEmailStatus(null); setError("");
    setPixData(null); setPixStatus("idle");
  };

  // ── Polling: verifica pagamento a cada 3s quando waiting ──────────────────
  useEffect(() => {
    if (pixStatus !== "waiting" || !pixData?.paymentId) return;

    const paymentId = pixData.paymentId;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/mp-check-payment?paymentId=${paymentId}`);
        const d   = await res.json();
        if (d.status === "approved") {
          setPixStatus("approved");
          setPayConfirmed(true);
          clearInterval(interval);
        }
      } catch {}
    }, 3000);

    return () => clearInterval(interval);
  }, [pixStatus, pixData?.paymentId]);

  // ── Auto-gera quando pagamento confirmado via polling ─────────────────────
  const generateRef = useRef(null);
  useEffect(() => {
    if (pixStatus === "approved" && generateRef.current) {
      generateRef.current();
    }
  }, [pixStatus]);

  // ── Criar Pix via Mercado Pago ────────────────────────────────────────────
  const createPixPayment = async () => {
    setPixStatus("loading");
    setError("");
    try {
      const res  = await fetch("/api/mp-create-pix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: doc.price,
          description: `Gerador de Docs IA - ${doc.label}`,
          email: email || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao gerar QR Code");
      setPixData(data);
      setPixStatus("waiting");
    } catch (err) {
      setError(err.message);
      // fallback para Pix manual se MP não estiver configurado
      if (err.message.includes("MP_ACCESS_TOKEN")) {
        setPixStatus("fallback");
      } else {
        setPixStatus("error");
      }
    }
  };

  // ── Gerar + enviar e-mail ─────────────────────────────────────────────────
  const generate = async () => {
    setLoading(true);
    setError("");
    try {
      const genRes  = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docType, formData }),
      });
      const genData = await genRes.json();
      if (!genRes.ok) throw new Error(genData.error || "Erro ao gerar.");
      setResult(genData.text);
      setPhase("result");

      if (email) {
        setEmailStatus("sending");
        const mailRes = await fetch("/api/send-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ to: email, docLabel: doc.label, docText: genData.text }),
        });
        setEmailStatus(mailRes.ok ? "sent" : "error");
      }
    } catch (err) {
      setError(err.message || "Erro inesperado. Tente novamente.");
      setPhase("payment");
    } finally {
      setLoading(false);
    }
  };

  // mantém a ref sempre atualizada para o useEffect acima
  generateRef.current = generate;

  // ══════════════════════════════════════════════════════════════════════════════
  // FASE: Selecionar documento
  // ══════════════════════════════════════════════════════════════════════════════
  if (phase === "select") return (
    <>
      <Head><title>Gerador de Documentos IA</title></Head>
      <div style={S.page}>
        <div style={S.wrap}>
          <div style={{ textAlign:"center", marginBottom:40 }}>
            <div style={S.badge}>⚡ GERADOR DE DOCUMENTOS IA</div>
            <h1 style={S.h1}>Documentos profissionais<br /><span style={{color:"#6366f1"}}>em segundos.</span></h1>
            <p style={S.sub}>Escolha o tipo · Preencha · Pague · Receba no e-mail</p>
          </div>
          <div style={S.card}>
            <p style={S.sec}>Selecione o tipo de documento</p>
            <div style={S.grid}>
              {DOC_TYPES.map(d => (
                <div key={d.id} style={S.dCard(docType===d.id)} onClick={() => setDocType(d.id)}>
                  <div style={{fontSize:24,marginBottom:8}}>{d.icon}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#f1f5f9",marginBottom:4}}>{d.label}</div>
                  <div style={{fontSize:11,color:"#475569",fontFamily:"'Inconsolata',monospace"}}>{d.desc}</div>
                  <div style={S.dPrice(docType===d.id)}>R$ {d.price.toFixed(2).replace(".",",")}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={S.row}>
            <div/>
            <button disabled={!docType} onClick={() => setPhase("form")} style={{...S.btn("primary"),opacity:docType?1:.4}}>
              Preencher dados →
            </button>
          </div>
        </div>
      </div>
    </>
  );

  // ══════════════════════════════════════════════════════════════════════════════
  // FASE: Formulário
  // ══════════════════════════════════════════════════════════════════════════════
  if (phase === "form") return (
    <>
      <Head><title>{doc.label} · Gerador IA</title></Head>
      <div style={S.page}>
        <div style={S.wrap}>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:28}}>
            <button onClick={() => setPhase("select")} style={S.btn("ghost")}>← Voltar</button>
            <div style={S.tag("indigo")}>{doc.icon} {doc.label}</div>
          </div>
          <div style={S.card}>
            <p style={S.sec}>Dados do documento</p>
            {fields.map(f => (
              <Field key={f.name} f={f} value={formData[f.name]||""} onChange={onChange}/>
            ))}
          </div>
          <div style={S.row}>
            <div/>
            <button onClick={() => setPhase("payment")} style={S.btn("primary")}>Ir para pagamento →</button>
          </div>
        </div>
      </div>
    </>
  );

  // ══════════════════════════════════════════════════════════════════════════════
  // FASE: Pagamento
  // ══════════════════════════════════════════════════════════════════════════════
  if (phase === "payment") return (
    <>
      <Head><title>Pagamento · Gerador IA</title></Head>
      <div style={S.page}>
        <div style={S.wrap}>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:28}}>
            <button onClick={() => setPhase("form")} style={S.btn("ghost")}>← Voltar</button>
            <div style={S.tag("indigo")}>💳 Pagamento</div>
          </div>

          {/* Banner de preço */}
          <div style={S.banner}>
            <div>
              <p style={{fontSize:12,color:"#475569",fontFamily:"'Inconsolata',monospace",marginBottom:4}}>VOCÊ ESTÁ COMPRANDO</p>
              <p style={{fontSize:16,fontWeight:700,color:"#e2e8f0"}}>{doc.icon} {doc.label}</p>
            </div>
            <div style={{textAlign:"right"}}>
              <p style={{fontSize:26,fontWeight:800,color:"#818cf8"}}>R$ {doc.price.toFixed(2).replace(".",",")}</p>
              <p style={{fontSize:11,color:"#334155",fontFamily:"'Inconsolata',monospace"}}>pagamento único</p>
            </div>
          </div>

          {/* E-mail de entrega */}
          <div style={S.card}>
            <p style={S.sec}>📧 E-mail para receber o documento</p>
            <div style={S.fld}>
              <label style={S.lbl}>Seu e-mail</label>
              <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="voce@email.com" style={S.inp}/>
              <p style={{fontSize:11,color:"#334155",fontFamily:"'Inconsolata',monospace",marginTop:8}}>
                O documento é enviado automaticamente após o pagamento
              </p>
            </div>
          </div>

          {/* Método de pagamento */}
          <div style={S.card}>
            <p style={S.sec}>Método de pagamento</p>
            <div style={S.pGrid}>
              {[{id:"pix",icon:"⚡",label:"Pix",sub:"Aprovação instantânea"},{id:"cartao",icon:"💳",label:"Cartão de crédito",sub:"Via Mercado Pago"}].map(m => (
                <div key={m.id} style={S.pCard(payMethod===m.id)} onClick={()=>{setPayMethod(m.id);setPixData(null);setPixStatus("idle");}}>
                  <div style={{fontSize:20,marginBottom:6}}>{m.icon}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#e2e8f0",marginBottom:2}}>{m.label}</div>
                  <div style={{fontSize:11,color:"#475569",fontFamily:"'Inconsolata',monospace"}}>{m.sub}</div>
                </div>
              ))}
            </div>

            {/* ── PIX ── */}
            {payMethod==="pix" && (
              <div style={S.pixBox}>
                {/* idle: botão para gerar QR Code */}
                {(pixStatus==="idle") && (
                  <>
                    <p style={{fontSize:12,color:"#475569",fontFamily:"'Inconsolata',monospace",marginBottom:16}}>
                      Clique para gerar um QR Code Pix exclusivo para este pedido
                    </p>
                    <button onClick={createPixPayment} style={S.btn("primary")}>
                      ⚡ Gerar QR Code Pix
                    </button>
                  </>
                )}

                {/* loading */}
                {pixStatus==="loading" && (
                  <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,padding:8}}>
                    <div style={S.spinner}/>
                    <span style={{fontSize:13,color:"#818cf8",fontFamily:"'Inconsolata',monospace"}}>Gerando QR Code...</span>
                  </div>
                )}

                {/* waiting: QR code exibido, polling ativo */}
                {pixStatus==="waiting" && pixData && (
                  <>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginBottom:4}}>
                      <div style={{...S.spinner,borderColor:"#fb923c",borderTopColor:"transparent"}}/>
                      <span style={{fontSize:11,color:"#fb923c",fontFamily:"'Inconsolata',monospace",letterSpacing:1}}>AGUARDANDO PAGAMENTO...</span>
                    </div>
                    <p style={{fontSize:11,color:"#334155",fontFamily:"'Inconsolata',monospace",marginBottom:8}}>
                      Escaneie com seu banco ou copie o código Pix
                    </p>
                    {pixData.qrCodeBase64 && (
                      <img
                        src={`data:image/png;base64,${pixData.qrCodeBase64}`}
                        alt="QR Code Pix"
                        style={S.qrImg}
                      />
                    )}
                    <code style={S.pixKey}>{pixData.qrCode}</code>
                    <button onClick={()=>copyText(pixData.qrCode,setPixCopied)} style={{...S.btn("secondary"),marginTop:14,fontSize:12}}>
                      {pixCopied?"✓ Copiado!":"Copiar código Pix"}
                    </button>
                    <p style={{fontSize:11,color:"#334155",marginTop:12,fontFamily:"'Inconsolata',monospace"}}>
                      Valor: R$ {doc.price.toFixed(2).replace(".",",")} · O documento será gerado automaticamente após a confirmação
                    </p>
                  </>
                )}

                {/* approved: pagamento confirmado */}
                {pixStatus==="approved" && (
                  <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,padding:8}}>
                    <div style={{width:32,height:32,borderRadius:"50%",background:"rgba(34,197,94,.15)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>✓</div>
                    <div>
                      <p style={{fontSize:13,fontWeight:700,color:"#22c55e"}}>Pagamento confirmado!</p>
                      <p style={{fontSize:11,color:"#475569",fontFamily:"'Inconsolata',monospace",marginTop:2}}>Gerando seu documento...</p>
                    </div>
                  </div>
                )}

                {/* fallback: MP não configurado — exibe chave manual */}
                {(pixStatus==="fallback") && (
                  <>
                    <p style={{fontSize:11,color:"#fb923c",fontFamily:"'Inconsolata',monospace",marginBottom:12}}>
                      ⚠ Configure MP_ACCESS_TOKEN para Pix automático. Usando chave manual:
                    </p>
                    <p style={{fontSize:12,color:"#475569",fontFamily:"'Inconsolata',monospace",marginBottom:4}}>CHAVE PIX</p>
                    <code style={S.pixKey}>{PIX_KEY}</code>
                    <button onClick={()=>copyText(PIX_KEY,setPixCopied)} style={{...S.btn("secondary"),marginTop:14,fontSize:12}}>
                      {pixCopied?"✓ Copiado!":"Copiar chave Pix"}
                    </button>
                    <p style={{fontSize:11,color:"#334155",marginTop:16,fontFamily:"'Inconsolata',monospace"}}>
                      Valor: R$ {doc.price.toFixed(2).replace(".",",")} · Após pagar, marque a confirmação abaixo
                    </p>
                  </>
                )}

                {/* error: outros erros */}
                {pixStatus==="error" && (
                  <>
                    <p style={{fontSize:12,color:"#f87171",fontFamily:"'Inconsolata',monospace",marginBottom:12}}>
                      ⚠ {error || "Erro ao criar pagamento."}
                    </p>
                    <button onClick={()=>{setPixStatus("idle");setError("");}} style={S.btn("secondary")}>Tentar novamente</button>
                  </>
                )}
              </div>
            )}

            {/* ── CARTÃO ── */}
            {payMethod==="cartao" && (
              <div style={{...S.pixBox,padding:28}}>
                <p style={{fontSize:13,color:"#64748b",marginBottom:16}}>
                  Você será redirecionado para o Mercado Pago para concluir o pagamento com segurança.
                </p>
                <a href="https://www.mercadopago.com.br" target="_blank" rel="noreferrer" style={{...S.btn("primary"),display:"inline-block",textDecoration:"none"}}>
                  Pagar com Mercado Pago →
                </a>
              </div>
            )}
          </div>

          {/* Erro geral */}
          {error && pixStatus!=="error" && pixStatus!=="fallback" && (
            <div style={{background:"rgba(239,68,68,.08)",border:"1px solid rgba(239,68,68,.25)",borderRadius:10,padding:16,marginBottom:16}}>
              <p style={{fontSize:13,color:"#f87171",fontFamily:"'Inconsolata',monospace"}}>⚠ {error}</p>
            </div>
          )}

          {/* Confirmação manual (só para fallback / cartão) */}
          {(pixStatus==="fallback" || payMethod==="cartao") && pixStatus!=="approved" && (
            <div style={{...S.card,background:"rgba(99,102,241,.04)",border:"1px solid rgba(99,102,241,.12)"}}>
              <label style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}}>
                <input type="checkbox" checked={payConfirmed} onChange={e=>setPayConfirmed(e.target.checked)} style={{width:16,height:16,accentColor:"#6366f1"}}/>
                <span style={{fontSize:13,color:"#94a3b8"}}>Já realizei o pagamento</span>
              </label>
            </div>
          )}

          {/* Botão de gerar (só para fluxo manual) */}
          {(pixStatus==="fallback" || payMethod==="cartao") && (
            <div style={S.row}>
              <div/>
              <button disabled={!payConfirmed||loading} onClick={generate} style={{...S.btn("primary"),opacity:payConfirmed&&!loading?1:.4}}>
                {loading ? "Gerando..." : "✨ Gerar e enviar documento →"}
              </button>
            </div>
          )}

          {/* Loading global */}
          {loading && (
            <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,padding:24}}>
              <div style={S.spinner}/>
              <span style={{fontSize:13,color:"#818cf8",fontFamily:"'Inconsolata',monospace"}}>Gerando seu documento com IA...</span>
            </div>
          )}
        </div>
      </div>
    </>
  );

  // ══════════════════════════════════════════════════════════════════════════════
  // FASE: Resultado
  // ══════════════════════════════════════════════════════════════════════════════
  if (phase === "result") return (
    <>
      <Head><title>Documento gerado · {doc.label}</title></Head>
      <div style={S.page}>
        <div style={S.wrap}>

          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:24,flexWrap:"wrap",gap:12}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={S.tag("green")}>✓ DOCUMENTO GERADO</div>
              <div style={S.tag("indigo")}>{doc.icon} {doc.label}</div>
            </div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              <button onClick={()=>copyText(result,setCopied)} style={{...S.btn("secondary"),fontSize:12}}>
                {copied?"✓ Copiado!":"Copiar texto"}
              </button>
              <button onClick={()=>downloadPDF(doc.label,result)} style={{...S.btn("primary"),fontSize:12}}>
                Baixar PDF
              </button>
              <button onClick={reset} style={S.btn("ghost")}>Novo doc</button>
            </div>
          </div>

          {/* Status do e-mail */}
          {email && emailStatus && (
            <div style={S.emailCard(emailStatus)}>
              {emailStatus==="sending" && (
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <div style={S.spinner}/>
                  <div>
                    <p style={{fontSize:13,fontWeight:700,color:"#818cf8"}}>Enviando por e-mail...</p>
                    <p style={{fontSize:11,color:"#475569",fontFamily:"'Inconsolata',monospace",marginTop:2}}>{email}</p>
                  </div>
                </div>
              )}
              {emailStatus==="sent" && (
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <div style={{width:32,height:32,borderRadius:"50%",background:"rgba(34,197,94,.15)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>✓</div>
                  <div>
                    <p style={{fontSize:13,fontWeight:700,color:"#22c55e"}}>E-mail enviado com sucesso!</p>
                    <p style={{fontSize:11,color:"#475569",fontFamily:"'Inconsolata',monospace",marginTop:2}}>{email}</p>
                  </div>
                </div>
              )}
              {emailStatus==="error" && (
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <div style={{width:32,height:32,borderRadius:"50%",background:"rgba(239,68,68,.15)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>✕</div>
                  <div>
                    <p style={{fontSize:13,fontWeight:700,color:"#f87171"}}>Falha no envio do e-mail</p>
                    <p style={{fontSize:11,color:"#475569",fontFamily:"'Inconsolata',monospace",marginTop:2}}>Baixe o PDF pelo botão acima</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Documento */}
          <div style={S.result}>{result}</div>

          {/* Próximos passos */}
          <div style={{...S.card,marginTop:16,background:"#0a0a0f",border:"1px solid #1e1e2e"}}>
            <p style={{...S.sec,marginBottom:10}}>📥 Próximos passos</p>
            <p style={{fontSize:13,color:"#475569",lineHeight:1.8,fontFamily:"'Inconsolata',monospace"}}>
              1. {email?`Verifique seu e-mail: ${email}`:"Baixe o PDF ou copie o texto para o Word"}<br/>
              2. Revise os dados e ajuste se necessário<br/>
              3. Assine digitalmente via ZapSign, DocuSign ou D4Sign<br/>
              4. Envie uma cópia para todas as partes
            </p>
          </div>

        </div>
      </div>
    </>
  );
}
