# 📄 Gerador de Documentos IA

SaaS de geração de documentos profissionais com IA (Claude), pagamento via Pix/Mercado Pago e envio automático por e-mail (Resend).

---

## 🚀 Rodando localmente com Claude Code

### 1. Clone ou abra o projeto no Claude Code

```bash
cd gerador-docs
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

Copie o arquivo de exemplo e preencha suas chaves:

```bash
cp .env.local.example .env.local
```

Edite `.env.local`:

```env
ANTHROPIC_API_KEY=sk-ant-...       # console.anthropic.com/settings/keys
RESEND_API_KEY=re_...              # resend.com/api-keys
NEXT_PUBLIC_PIX_KEY=seu@email.com  # sua chave Pix
RESEND_FROM_EMAIL=docs@seudominio.com  # domínio verificado no Resend
```

### 4. Rode em desenvolvimento

```bash
npm run dev
```

Acesse: http://localhost:3000

---

## ☁️ Deploy na Vercel (produção)

### 1. Suba para o GitHub

```bash
git init
git add .
git commit -m "feat: gerador de documentos IA"
git remote add origin https://github.com/SEU_USER/gerador-docs.git
git push -u origin main
```

### 2. Importe na Vercel

1. Acesse [vercel.com](https://vercel.com) → "Add New Project"
2. Importe o repositório do GitHub
3. Em **Environment Variables**, adicione todas as variáveis do `.env.local`
4. Clique em **Deploy**

### 3. Configure o domínio no Resend

1. Acesse [resend.com/domains](https://resend.com/domains)
2. Adicione seu domínio e siga as instruções de DNS
3. Atualize `RESEND_FROM_EMAIL` na Vercel com o e-mail do domínio verificado

---

## 💰 Integrando pagamento real (Mercado Pago)

### Pix automático

1. Crie uma conta em [mercadopago.com.br/developers](https://www.mercadopago.com.br/developers)
2. Gere um Access Token de produção
3. Crie uma preference de pagamento via API antes de exibir o QR Code
4. Configure um webhook em `/api/webhook-mp` para receber confirmações
5. Só libere o documento após receber o evento `payment.approved`

### Cartão de crédito

Use o [Checkout Pro do Mercado Pago](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro/landing):
```bash
npm install mercadopago
```

---

## 🏗️ Estrutura do projeto

```
gerador-docs/
├── lib/
│   └── docs.js          # Tipos de doc, campos e builder de prompt
├── pages/
│   ├── _app.js          # App wrapper com CSS global
│   ├── index.js         # App principal (todas as fases)
│   └── api/
│       ├── generate.js  # POST /api/generate → Claude AI
│       └── send-email.js # POST /api/send-email → Resend
├── styles/
│   └── globals.css
├── .env.local.example
├── next.config.js
└── package.json
```

---

## 💡 Como monetizar

| Modelo           | Preço sugerido   | Quando usar          |
|------------------|------------------|----------------------|
| Pay-per-doc      | R$ 7,90–14,90    | Para validar agora   |
| Assinatura mensal| R$ 49–99/mês     | Após primeiros clientes |
| Plano empresarial| R$ 199+/mês      | Para escritórios/MEIs |

### Canais de divulgação

- Grupos de freelancers no WhatsApp e Telegram
- Comunidades de MEIs e autônomos no Facebook
- LinkedIn (posts mostrando o produto em uso)
- TikTok/Reels com demo do produto

---

## 📦 Stack utilizada

- **Next.js 14** — framework React fullstack
- **Anthropic SDK** — geração do documento com Claude
- **Resend** — envio de e-mail transacional
- **Vercel** — hospedagem e CI/CD grátis

---

> Desenvolvido como MVP de renda extra. Escale conforme a demanda!
