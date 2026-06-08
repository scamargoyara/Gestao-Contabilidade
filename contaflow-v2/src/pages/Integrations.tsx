import { useState } from "react";
import { ExternalLink, AlertCircle, CheckCircle, X, Plug, Building2 } from "lucide-react";
import { useAuthStore } from "../store";
import { cn } from "../lib/utils";

interface Integration {
  id: string;
  name: string;
  desc: string;
  category: "fiscal" | "banking" | "accounting" | "hr" | "email";
  logo: string;
  ipss_only?: boolean;
  status: "active" | "available" | "demo";
  cost: string;
  docs_url?: string;
  steps: string[];
  env_vars: string[];
}

const INTEGRATIONS: Integration[] = [
  {
    id: "f3m", name: "F3M Software", desc: "Importação automática de recibos de donativos emitidos no F3M. Elimina registo manual no mapa de tesouraria.",
    category: "hr", logo: "F3M", ipss_only: true, status: "demo",
    cost: "Incluído na licença F3M", docs_url: "https://www.f3m.pt",
    steps: ["Aceder ao F3M → Configurações → Integrações API", "Gerar token de acesso para leitura de recibos", "Colar token em Configurações → Integrações → F3M", "Testar importação com mês corrente"],
    env_vars: ["VITE_F3M_API_TOKEN", "VITE_F3M_COMPANY_ID"],
  },
  {
    id: "seniorbiz", name: "SeniorBiz / SAF-T", desc: "Importação de faturas emitidas no SeniorBiz e geração automática de ficheiro SAF-T para comunicação à AT.",
    category: "fiscal", logo: "SB", ipss_only: true, status: "demo",
    cost: "Incluído na licença SeniorBiz", docs_url: "https://www.seniorsoftware.pt",
    steps: ["SeniorBiz → Configurações → API → Gerar chave", "Configurar chave em Integrações → SeniorBiz", "Testar exportação de faturas do mês corrente"],
    env_vars: ["VITE_SENIORBIZ_API_KEY", "VITE_SENIORBIZ_ORG_ID"],
  },
  {
    id: "grupo_your", name: "Portal Grupo YOUR", desc: "Envio automático de documentos mensais para o portal do contabilista Grupo YOUR. Pasta dedicada com checklist mensal.",
    category: "accounting", logo: "GY", ipss_only: true, status: "demo",
    cost: "Incluído no contrato Grupo YOUR",
    steps: ["Solicitar credenciais de API ao Grupo YOUR", "Configurar URL do portal e token de acesso", "Mapear pastas locais com as categorias do portal YOUR"],
    env_vars: ["VITE_GRUPO_YOUR_TOKEN", "VITE_GRUPO_YOUR_PORTAL_URL"],
  },
  {
    id: "gmail", name: "Gmail — Faturas Automáticas", desc: "Leitura automática de emails com faturas de fornecedores. Deteta NIF, valor e vencimento. Importa para o mapa de tesouraria.",
    category: "email", logo: "GM", status: "demo",
    cost: "Gratuito (Google Cloud Console)", docs_url: "https://developers.google.com/gmail/api",
    steps: ["Google Cloud Console → criar projeto", "Ativar Gmail API", "Criar credenciais OAuth2 (tipo: aplicação web)", "Adicionar VITE_GOOGLE_CLIENT_ID ao projeto Lovable", "Autorizar acesso ao Gmail na primeira utilização"],
    env_vars: ["VITE_GOOGLE_CLIENT_ID", "VITE_GOOGLE_CLIENT_SECRET"],
  },
  {
    id: "efatura_at", name: "AT — e-Fatura", desc: "Submissão de faturas à Autoridade Tributária e consulta de estado. WebService SOAP oficial.",
    category: "fiscal", logo: "AT", status: "available",
    cost: "Gratuito + certificado digital (€50–150/ano)",
    steps: ["Portal das Finanças → credenciais da empresa", "Certificado Multicert ou DigitalSign para produção", "Colar NIF de utilizador e password em Integrações"],
    env_vars: ["VITE_AT_USERNAME", "VITE_AT_PASSWORD"],
  },
  {
    id: "novobanco", name: "Novo Banco — Open Banking", desc: "Ligação PSD2 via Nordigen. Saldos e movimentos em tempo real.",
    category: "banking", logo: "NB", status: "available",
    cost: "Gratuito até 200 conexões (Nordigen)",
    steps: ["Registar em ob.nordigen.com", "Criar app e obter Secret ID + Secret Key", "Ligar conta Novo Banco no dashboard de banca"],
    env_vars: ["VITE_NORDIGEN_SECRET_ID", "VITE_NORDIGEN_SECRET_KEY"],
  },
  {
    id: "montepio", name: "Montepio — Open Banking", desc: "Ligação PSD2 via Nordigen. Saldos e movimentos em tempo real.",
    category: "banking", logo: "MP", status: "available",
    cost: "Gratuito (mesmas credenciais Nordigen)",
    steps: ["Utiliza as mesmas credenciais Nordigen configuradas acima", "Ligar conta Montepio no dashboard de banca"],
    env_vars: [],
  },
  {
    id: "millennium", name: "Millennium BCP — Open Banking", desc: "Ligação PSD2 via Nordigen. Saldos e movimentos em tempo real.",
    category: "banking", logo: "ML", status: "available",
    cost: "Gratuito (mesmas credenciais Nordigen)",
    steps: ["Utiliza as mesmas credenciais Nordigen configuradas acima", "Ligar conta Millennium no dashboard de banca"],
    env_vars: [],
  },
  {
    id: "primavera", name: "Primavera ERP", desc: "Sincronização com Primavera/Jasmin. Faturas, pagamentos e plano de contas.",
    category: "accounting", logo: "PV", status: "available",
    cost: "API gratuita (requer licença Primavera)",
    steps: ["developer.primaverabss.com → criar app OAuth2", "Copiar Client ID, Secret e Tenant ID"],
    env_vars: ["VITE_PRIMAVERA_CLIENT_ID", "VITE_PRIMAVERA_CLIENT_SECRET", "VITE_PRIMAVERA_TENANT"],
  },
];

const CATEGORY_LABELS = { fiscal: "Fiscal", banking: "Banca", accounting: "Contabilidade", hr: "Gestão", email: "Email" };
const CATEGORY_COLORS: Record<string, string> = {
  fiscal: "bg-emerald-50 text-emerald-700", banking: "bg-blue-50 text-blue-700",
  accounting: "bg-violet-50 text-violet-700", hr: "bg-amber-50 text-amber-700", email: "bg-red-50 text-red-600",
};

export default function IntegracoesPage() {
  const { org } = useAuthStore();
  const brand = org?.brand_color || "#4F46E5";
  const isIpss = org?.type === "ipss";
  const [selected, setSelected] = useState<Integration | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("todas");

  const list = INTEGRATIONS.filter(i => {
    if (i.ipss_only && !isIpss) return false;
    if (activeCategory !== "todas" && i.category !== activeCategory) return false;
    return true;
  });

  const activeCount = INTEGRATIONS.filter(i => i.status === "active").length;

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Integrações Disponíveis", value: list.length },
          { label: "Ativas", value: activeCount },
          { label: "Em Demonstração", value: list.filter(i => i.status === "demo").length },
          { label: "Bancos Suportados", value: "3", sub: "NB · MP · ML" },
        ].map(k => (
          <div key={k.label} className="bg-white rounded-xl border border-gray-100 p-4">
            <p className="text-xs text-gray-500 mb-1">{k.label}</p>
            <p className="text-2xl font-bold font-display text-gray-900">{k.value}</p>
            {k.sub && <p className="text-xs text-gray-400 mt-0.5">{k.sub}</p>}
          </div>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 w-fit shadow-sm">
        {["todas", "fiscal", "banking", "accounting", "hr", "email"].map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)}
            className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize",
              activeCategory === cat ? "text-white shadow-sm" : "text-gray-500 hover:text-gray-700")}
            style={activeCategory === cat ? { background: brand } : undefined}>
            {cat === "todas" ? "Todas" : CATEGORY_LABELS[cat as keyof typeof CATEGORY_LABELS]}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {list.map(intg => (
          <button key={intg.id} onClick={() => setSelected(intg)}
            className="flex items-start gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all text-left">
            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center font-bold text-xs text-gray-600 flex-shrink-0">
              {intg.logo}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-sm font-semibold text-gray-800">{intg.name}</p>
                {intg.ipss_only && <span className="text-[9px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded font-medium">IPSS</span>}
              </div>
              <p className="text-xs text-gray-500 leading-relaxed mb-2">{intg.desc}</p>
              <div className="flex items-center gap-2">
                <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-medium", CATEGORY_COLORS[intg.category])}>
                  {CATEGORY_LABELS[intg.category]}
                </span>
                {intg.status === "active"
                  ? <span className="flex items-center gap-1 text-[10px] text-emerald-600"><CheckCircle className="w-3 h-3" /> Ativo</span>
                  : intg.status === "demo"
                  ? <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-medium">Demo</span>
                  : <span className="text-[10px] text-gray-400">Configurar</span>
                }
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center font-bold text-xs text-gray-600">{selected.logo}</div>
                <h2 className="text-sm font-semibold text-gray-900">{selected.name}</h2>
              </div>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-gray-600 leading-relaxed">{selected.desc}</p>
              <div className="flex items-center gap-2">
                <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", CATEGORY_COLORS[selected.category])}>{CATEGORY_LABELS[selected.category]}</span>
                <span className="text-xs text-gray-400">{selected.cost}</span>
              </div>

              {selected.status === "demo" && (
                <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-700">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  <span><strong>Modo demonstração ativo.</strong> Os dados mostrados são simulados. Ativa a integração real seguindo os passos abaixo.</span>
                </div>
              )}

              <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                <p className="text-xs font-semibold text-amber-800 mb-2">Passos de Ativação</p>
                <ol className="space-y-1.5">
                  {selected.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-amber-700">
                      <span className="w-4 h-4 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center flex-shrink-0 mt-0.5 font-semibold text-[10px]">{i + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
                {selected.docs_url && (
                  <a href={selected.docs_url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-3 text-xs text-amber-700 underline">
                    Documentação oficial <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {selected.env_vars.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-700 mb-2">Variáveis de Ambiente (Lovable → Settings → Env Vars)</p>
                  <div className="space-y-2">
                    {selected.env_vars.map(v => (
                      <div key={v} className="flex items-center gap-2">
                        <code className="flex-1 text-[11px] font-mono bg-gray-100 px-2 py-1.5 rounded text-gray-700">{v}</code>
                        <span className="text-xs text-gray-400">→ configurar após ativação</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm hover:bg-gray-50">Fechar</button>
                <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ background: brand }}>
                  <Plug className="w-4 h-4" /> Configurar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
