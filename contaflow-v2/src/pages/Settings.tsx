import { useState } from "react";
import { Save, CheckCircle, AlertCircle, Building2, Palette, Shield, Users, Bell, Smartphone } from "lucide-react";
import { useAuthStore, useAppStore } from "../store";
import { cn, hexToHsl } from "../lib/utils";

const PRESET_COLORS = [
  { name: "Índigo", value: "#4F46E5" },
  { name: "Dourado (IPSS)", value: "#C8A84B" },
  { name: "Azul", value: "#2563EB" },
  { name: "Esmeralda", value: "#059669" },
  { name: "Violeta", value: "#7C3AED" },
  { name: "Rosa", value: "#DB2777" },
  { name: "Ardósia", value: "#475569" },
  { name: "Ciano", value: "#0891B2" },
];

export default function ConfiguracoesPage() {
  const { org, setOrg } = useAuthStore();
  const brand = org?.brand_color || "#4F46E5";
  const isIpss = org?.type === "ipss";
  const [activeTab, setActiveTab] = useState("organizacao");
  const [saved, setSaved] = useState(false);
  const [localOrg, setLocalOrg] = useState({ ...org });

  const handleSave = () => {
    if (org && localOrg) setOrg({ ...org, ...localOrg } as any);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const applyColor = (color: string) => {
    setLocalOrg(prev => ({ ...prev, brand_color: color }));
    const hsl = hexToHsl(color);
    document.documentElement.style.setProperty("--brand-hsl", hsl);
  };

  const tabs = [
    { id: "organizacao", label: "Organização", icon: Building2 },
    { id: "aparencia", label: "Aparência", icon: Palette },
    { id: "notificacoes", label: "Notificações", icon: Bell },
    { id: "utilizadores", label: "Utilizadores", icon: Users },
    { id: "seguranca", label: "Segurança", icon: Shield },
    { id: "mobile", label: "App Mobile", icon: Smartphone },
  ];

  return (
    <div className="space-y-5">
      {/* Tab bar */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="flex border-b border-gray-100 overflow-x-auto scrollbar-thin">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={cn("flex items-center gap-2 px-4 py-3 text-xs font-medium whitespace-nowrap border-b-2 transition-all",
                  activeTab === tab.id ? "border-brand-600 text-gray-900" : "border-transparent text-gray-400 hover:text-gray-600")}
                style={activeTab === tab.id ? { borderColor: brand, color: brand } : undefined}>
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
          <div className="ml-auto px-4 py-3 flex items-center">
            <button onClick={handleSave}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-xs font-medium transition-all"
              style={{ background: saved ? "#10B981" : brand }}>
              {saved ? <CheckCircle className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              {saved ? "Guardado!" : "Guardar"}
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* ── ORGANIZAÇÃO ── */}
          {activeTab === "organizacao" && (
            <div className="max-w-2xl space-y-5">
              <div className="flex items-center gap-3 mb-4 p-3 rounded-xl border"
                style={{ background: brand + "10", borderColor: brand + "30" }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm" style={{ background: brand }}>
                  {isIpss ? "🏛️" : "🏢"}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{isIpss ? "Modo IPSS/OSFL" : "Modo Empresa"}</p>
                  <p className="text-xs text-gray-500">
                    {isIpss ? "Rubricas IPSS, F3M, SeniorBiz, Grupo YOUR activos" : "Rubricas comerciais standard activas"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Nome da Organização *", key: "name", type: "text" },
                  { label: "NIF", key: "nif", type: "text" },
                  { label: "Email", key: "email", type: "email" },
                  { label: "Telefone", key: "phone", type: "tel" },
                  { label: "Morada", key: "address", type: "text", col: 2 },
                  { label: "Cidade", key: "city", type: "text" },
                ].map(f => (
                  <div key={f.key} className={f.col === 2 ? "col-span-2" : ""}>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">{f.label}</label>
                    <input type={f.type} value={(localOrg as any)?.[f.key] || ""}
                      onChange={e => setLocalOrg(prev => ({ ...prev, [f.key]: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500" />
                  </div>
                ))}
              </div>

              {/* IPSS-specific fields */}
              {isIpss && (
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-xs font-semibold text-amber-700 mb-3">🏛️ Campos específicos IPSS</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1.5">Nº Registo IPSS</label>
                      <input type="text" value={(localOrg as any)?.ipss_number || ""}
                        onChange={e => setLocalOrg(prev => ({ ...prev, ipss_number: e.target.value }))}
                        placeholder="IPSS/2024/001"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20" />
                    </div>
                  </div>
                  <div className="mt-3 space-y-2">
                    {[
                      { key: "f3m_enabled", label: "F3M Software", desc: "Importação automática de recibos de donativos" },
                      { key: "seniorbiz_enabled", label: "SeniorBiz", desc: "Importação de faturas e geração SAF-T" },
                      { key: "grupo_your_enabled", label: "Grupo YOUR (Contabilista)", desc: "Envio de documentos mensais ao portal" },
                    ].map(sw => (
                      <div key={sw.key} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                        <div>
                          <p className="text-xs font-medium text-gray-700">{sw.label}</p>
                          <p className="text-[11px] text-gray-400">{sw.desc}</p>
                        </div>
                        <button
                          onClick={() => setLocalOrg(prev => ({ ...prev, [sw.key]: !(prev as any)?.[sw.key] }))}
                          className={cn("relative w-10 h-5 rounded-full transition-colors flex-shrink-0",
                            (localOrg as any)?.[sw.key] ? "bg-emerald-500" : "bg-gray-200")}>
                          <span className={cn("absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform",
                            (localOrg as any)?.[sw.key] ? "left-5.5 translate-x-0.5" : "left-0.5")} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Empresa-specific fields */}
              {!isIpss && (
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-xs font-semibold text-brand-700 mb-3">🏢 Campos específicos Empresa</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1.5">CAE</label>
                      <input type="text" value={(localOrg as any)?.cae || ""}
                        onChange={e => setLocalOrg(prev => ({ ...prev, cae: e.target.value }))}
                        placeholder="62010"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1.5">Software Contabilidade</label>
                      <select value={(localOrg as any)?.accounting_software || ""}
                        onChange={e => setLocalOrg(prev => ({ ...prev, accounting_software: e.target.value }))}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                        {["", "Primavera", "PHC", "SAGE", "Moloni", "TOConline", "Outro"].map(s => <option key={s} value={s}>{s || "Selecionar..."}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── APARÊNCIA ── */}
          {activeTab === "aparencia" && (
            <div className="max-w-2xl space-y-6">
              <div>
                <p className="text-sm font-semibold text-gray-800 mb-1">Cor Principal</p>
                <p className="text-xs text-gray-400 mb-4">Aplicada ao sidebar, botões e destaques em todo o sistema</p>
                <div className="flex flex-wrap gap-3 mb-4">
                  {PRESET_COLORS.map(p => (
                    <button key={p.value} onClick={() => applyColor(p.value)} title={p.name}
                      className={cn("w-9 h-9 rounded-xl transition-transform hover:scale-110 ring-2 ring-offset-2",
                        (localOrg?.brand_color || brand) === p.value ? "ring-gray-700 scale-110" : "ring-transparent")}
                      style={{ background: p.value }} />
                  ))}
                </div>
                <div className="flex items-end gap-4">
                  <div>
                    <p className="text-xs font-medium text-gray-600 mb-1.5">Cor personalizada</p>
                    <div className="flex items-center gap-2">
                      <input type="color" value={localOrg?.brand_color || brand}
                        onChange={e => applyColor(e.target.value)}
                        className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200 p-0.5" />
                      <input type="text" value={localOrg?.brand_color || brand}
                        onChange={e => { if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) applyColor(e.target.value); }}
                        className="w-28 font-mono text-xs border border-gray-200 rounded-lg px-3 py-2 focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-2">Preview</p>
                    <div className="flex gap-2 items-center">
                      <div className="px-3 py-1.5 rounded-lg text-white text-xs font-medium" style={{ background: localOrg?.brand_color || brand }}>Botão primário</div>
                      <div className="px-3 py-1.5 rounded-lg border text-xs font-medium" style={{ color: localOrg?.brand_color || brand, borderColor: localOrg?.brand_color || brand }}>Outline</div>
                      <div className="w-4 h-4 rounded-full" style={{ background: localOrg?.brand_color || brand }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <p className="text-sm font-semibold text-gray-800 mb-4">Logótipo</p>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-gray-400 transition-colors group">
                    <div className="text-center">
                      <Building2 className="w-6 h-6 text-gray-300 mx-auto mb-1 group-hover:text-gray-400" />
                      <p className="text-[9px] text-gray-300">Carregar</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 leading-relaxed">PNG ou SVG com fundo transparente<br />Recomendado: 256×256px, máx. 2MB</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <p className="text-sm font-semibold text-gray-800 mb-2">Integração como módulo (Lovable)</p>
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-xs text-blue-700">
                  <div className="flex gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Para usar como módulo num sistema existente</p>
                      <p>O sistema lê automaticamente a cor de marca configurada aqui. Em alternativa, pode ser passada via prop:</p>
                      <code className="block mt-2 bg-blue-100 rounded p-2 font-mono text-[11px]">
                        {'<ContaFlowModule brandColor="#4F46E5" orgType="ipss" />'}
                      </code>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── NOTIFICAÇÕES ── */}
          {activeTab === "notificacoes" && (
            <div className="max-w-xl space-y-1">
              {[
                { label: "Documentos pendentes de aprovação", email: true, app: true },
                { label: "Pagamentos próximos do vencimento", email: true, app: true },
                { label: "Pedidos de férias para aprovar", email: true, app: true },
                isIpss && { label: "F3M — Recibos por importar", email: false, app: true },
                isIpss && { label: "Grupo YOUR — prazo de entrega mensal", email: true, app: true },
                { label: "Sincronização bancária completa", email: false, app: true },
                { label: "Relatório mensal disponível", email: true, app: false },
                { label: "Erros de integração", email: true, app: true },
              ].filter(Boolean).map((item: any) => (
                <div key={item.label} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                  <p className="text-sm text-gray-700">{item.label}</p>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer">
                      <input type="checkbox" defaultChecked={item.email} className="rounded border-gray-300 text-brand-600" />Email
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer">
                      <input type="checkbox" defaultChecked={item.app} className="rounded border-gray-300 text-brand-600" />App
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── UTILIZADORES ── */}
          {activeTab === "utilizadores" && (
            <div className="max-w-2xl space-y-4">
              <div className="flex justify-end">
                <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-white text-sm font-medium" style={{ background: brand }}>
                  <Users className="w-4 h-4" /> Convidar
                </button>
              </div>
              <div className="space-y-2">
                {[
                  { name: "Administrador", email: "admin@demo.pt", role: "Administrador", status: "active" },
                  { name: "Contabilista", email: "conta@demo.pt", role: "Contabilista", status: "active" },
                  { name: "RH Manager", email: "rh@demo.pt", role: "RH Manager", status: "active" },
                ].map(u => (
                  <div key={u.email} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:bg-gray-50">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: brand }}>
                      {u.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">{u.role}</span>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">Ativo</span>
                    <button className="text-xs text-gray-400 hover:text-gray-600">Editar</button>
                  </div>
                ))}
              </div>
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-xs text-amber-700">
                <div className="flex gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <div>
                    <p className="font-semibold mb-1">Papéis de utilizador</p>
                    <p><strong>Administrador:</strong> acesso total · <strong>Contabilista:</strong> financeiro e documentos · <strong>RH Manager:</strong> recursos humanos · <strong>Visualizador:</strong> só leitura</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── SEGURANÇA ── */}
          {activeTab === "seguranca" && (
            <div className="max-w-xl space-y-3">
              {[
                { title: "Autenticação de 2 Fatores (2FA)", desc: "Recomendado para administradores", action: "Configurar" },
                { title: "Sessões Ativas", desc: "3 dispositivos autenticados", action: "Terminar todas" },
                { title: "Log de Auditoria", desc: "Histórico de todas as ações do sistema", action: "Ver Log" },
                { title: "Alterar Password", desc: "Última alteração: há 45 dias", action: "Alterar" },
              ].map(item => (
                <div key={item.title} className="flex items-center justify-between p-4 rounded-xl border border-gray-100">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{item.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                  </div>
                  <button className="text-xs font-medium" style={{ color: brand }}>{item.action}</button>
                </div>
              ))}
              <div className="flex items-start gap-2 bg-gray-50 rounded-xl p-4 text-xs text-gray-500">
                <Shield className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-gray-700 mb-1">Backend Supabase</p>
                  <p>Row Level Security ativo. Cada empresa só acede aos seus próprios dados. Credenciais de integrações guardadas como variáveis de ambiente — nunca em código.</p>
                </div>
              </div>
            </div>
          )}

          {/* ── MOBILE ── */}
          {activeTab === "mobile" && (
            <div className="max-w-xl space-y-5">
              <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${brand} 0%, ${brand}cc 100%)` }}>
                <Smartphone className="w-7 h-7 mb-3 opacity-80" />
                <h3 className="font-display font-bold text-lg mb-1">App Mobile ContaFlow</h3>
                <p className="text-white/70 text-sm mb-4">iOS e Android com as mesmas funcionalidades do web. React Native + Expo.</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white/10 rounded-xl p-3 text-center">
                    <p className="text-xs font-semibold">App Store (iOS)</p>
                    <p className="text-[11px] text-white/60 mt-0.5">iOS 15+</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-3 text-center">
                    <p className="text-xs font-semibold">Google Play</p>
                    <p className="text-[11px] text-white/60 mt-0.5">Android 10+</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { platform: "Apple Developer Program", cost: "€99/ano", status: "required", desc: "Necessário para publicar no App Store" },
                  { platform: "Google Play Console", cost: "€25 taxa única", status: "required", desc: "Necessário para publicar no Google Play" },
                  { platform: "Expo EAS Build", cost: "Gratuito (30 builds/mês)", status: "optional", desc: "Builds na cloud sem precisar de Mac para iOS" },
                ].map(item => (
                  <div key={item.platform} className="p-4 rounded-xl border border-gray-100 hover:bg-gray-50">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-gray-800">{item.platform}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-xs font-medium text-gray-600">{item.cost}</p>
                        <span className={cn("text-[10px] px-2 py-0.5 rounded-md font-medium mt-1 block",
                          item.status === "required" ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-blue-600")}>
                          {item.status === "required" ? "Necessário" : "Opcional"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
