// lib/docs.js — tipos de documento, campos e builder de prompt

export const DOC_TYPES = [
  { id: "prestacao", icon: "💼", label: "Prestação de Serviços", price: 9.9,  desc: "Para freelancers e MEIs" },
  { id: "nda",       icon: "🔒", label: "NDA / Sigilo",          price: 9.9,  desc: "Acordo de confidencialidade" },
  { id: "proposta",  icon: "📊", label: "Proposta Comercial",    price: 7.9,  desc: "Proposta profissional completa" },
  { id: "parceria",  icon: "🤝", label: "Contrato de Parceria",  price: 12.9, desc: "Entre empresas ou sócios" },
  { id: "locacao",   icon: "🏠", label: "Contrato de Locação",   price: 12.9, desc: "Imóvel residencial ou comercial" },
  { id: "trabalho",  icon: "👔", label: "Contrato de Trabalho",  price: 14.9, desc: "CLT ou temporário" },
];

export const FIELDS = {
  prestacao: [
    { name: "contratante", label: "Contratante (nome/empresa)", placeholder: "Ex: Tech Solutions Ltda" },
    { name: "contratado",  label: "Prestador de serviço",       placeholder: "Ex: Maria Souza - MEI" },
    { name: "servico",     label: "Descrição do serviço",       placeholder: "Ex: Desenvolvimento de sistema web...", multiline: true },
    { name: "prazo",       label: "Prazo de entrega",           placeholder: "Ex: 45 dias corridos" },
    { name: "valor",       label: "Valor total (R$)",           placeholder: "Ex: 5.000,00" },
    { name: "pagamento",   label: "Forma de pagamento",         placeholder: "Ex: 50% entrada, 50% na entrega" },
  ],
  nda: [
    { name: "parte1",     label: "Primeira parte (divulgadora)", placeholder: "Ex: Startup XYZ Ltda" },
    { name: "parte2",     label: "Segunda parte (receptora)",    placeholder: "Ex: João Silva - Consultor" },
    { name: "objeto",     label: "Objeto do sigilo",             placeholder: "Ex: Tecnologia, código-fonte..." },
    { name: "vigencia",   label: "Vigência do acordo",           placeholder: "Ex: 2 anos a partir da assinatura" },
    { name: "penalidade", label: "Penalidade por violação",      placeholder: "Ex: R$ 50.000,00" },
  ],
  proposta: [
    { name: "empresa",      label: "Sua empresa / nome",      placeholder: "Ex: João Dev - Freelancer" },
    { name: "cliente",      label: "Cliente",                 placeholder: "Ex: Loja ABC Moda" },
    { name: "solucao",      label: "Solução proposta",        placeholder: "Ex: E-commerce completo...", multiline: true },
    { name: "diferenciais", label: "Diferenciais",            placeholder: "Ex: Suporte 30 dias, treinamento..." },
    { name: "investimento", label: "Investimento total (R$)", placeholder: "Ex: 8.000,00" },
    { name: "prazo_prop",   label: "Prazo de execução",       placeholder: "Ex: 60 dias úteis" },
    { name: "validade",     label: "Validade da proposta",    placeholder: "Ex: 15 dias" },
  ],
  parceria: [
    { name: "socio1",   label: "Parceiro 1", placeholder: "Ex: Agência Criativa Ltda" },
    { name: "socio2",   label: "Parceiro 2", placeholder: "Ex: Tech Dev ME" },
    { name: "objetivo", label: "Objetivo da parceria", placeholder: "Ex: Produto SaaS conjunto...", multiline: true },
    { name: "divisao",  label: "Divisão de responsabilidades", placeholder: "Ex: Socio1: Design | Socio2: Dev" },
    { name: "receitas", label: "Divisão de receitas",          placeholder: "Ex: 50/50 após custos" },
    { name: "duracao",  label: "Duração",                      placeholder: "Ex: 12 meses, renovável" },
  ],
  locacao: [
    { name: "locador",     label: "Locador (proprietário)", placeholder: "Ex: Carlos Mendes" },
    { name: "locatario",   label: "Locatário (inquilino)",  placeholder: "Ex: Ana Paula Silva" },
    { name: "imovel",      label: "Descrição do imóvel",   placeholder: "Ex: Apto 3 quartos, Rua X, 123...", multiline: true },
    { name: "aluguel",     label: "Valor do aluguel (R$)", placeholder: "Ex: 2.200,00/mês" },
    { name: "duracao_loc", label: "Duração do contrato",   placeholder: "Ex: 30 meses" },
    { name: "garantia",    label: "Tipo de garantia",      placeholder: "Ex: Caução de 2 meses" },
  ],
  trabalho: [
    { name: "empregador",    label: "Empregador",          placeholder: "Ex: Comércio ABC Ltda" },
    { name: "empregado",     label: "Empregado",           placeholder: "Ex: Roberto Santos" },
    { name: "cargo",         label: "Cargo / função",      placeholder: "Ex: Analista de Marketing Pleno" },
    { name: "salario",       label: "Salário (R$)",        placeholder: "Ex: 4.500,00/mês" },
    { name: "jornada",       label: "Jornada de trabalho", placeholder: "Ex: 44h semanais, seg-sex 9h-18h" },
    { name: "tipo_contrato", label: "Tipo de contrato",    placeholder: "Ex: CLT por prazo indeterminado" },
    { name: "beneficios",    label: "Benefícios",          placeholder: "Ex: VT, VR R$30/dia, plano de saúde" },
  ],
};

export function buildPrompt(docType, formData) {
  const docLabel = DOC_TYPES.find((d) => d.id === docType)?.label;
  const dados = Object.entries(formData)
    .filter(([k]) => k !== "email")
    .map(([k, v]) => `- ${k}: ${v}`)
    .join("\n");
  return `Gere um ${docLabel} completo, profissional e juridicamente adequado em português brasileiro.

DADOS:
${dados}

Requisitos:
- Linguagem clara, formal e juridicamente sólida
- Cláusulas bem numeradas e organizadas
- Inclua todas as cláusulas essenciais para este tipo de documento
- Adicione local e data para assinatura ao final
- Seja completo mas objetivo

Gere apenas o documento, sem explicações adicionais.`;
}
