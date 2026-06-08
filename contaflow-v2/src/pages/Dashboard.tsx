import { useNavigate } from "react-router-dom";
import { TrendingUp, TrendingDown, Wallet, FileText, Users, ArrowRight, AlertTriangle, Clock, Building2 } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { useAuthStore } from "../store";
import { mockTreasuryEntries, mockBankBalances, mockEmployees, mockVacationMap2026 } from "../lib/mockData";
import { formatCurrency, MONTHS_PT, cn } from "../lib/utils";

const CASHFLOW_DATA = [
  { month: "Jan", income: 6800, expense: 5200 },
  { month: "Fev", income: 7100, expense: 5800 },
  { month: "Mar", income: 6500, expense: 6100 },
  { month: "Abr", income: 8200, expense: 5600 },
  { month: "Mai", income: 7907, expense: 10862 },
  { month: "Jun", income: 8100, expense: 5900 },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { org } = useAuthStore();
  const brand = org?.brand_color || "#4F46E5";

  const income = mockTreasuryEntries.filter(e => e.launch_type === "Receita").reduce((s, e) => s + e.value, 0);
  const expense = mockTreasuryEntries.filter(e => e.launch_type === "Despesa").reduce((s, e) => s + e.value, 0);
  const totalBalance = mockBankBalances.reduce((s, b) => s + b.balance, 0);
  const activeEmployees = mockEmployees.filter(e => e.org_id === "org1" && e.type === "colaborador" && e.status === "ativo").length;
  const pendingVacations = 2;

  const isIpss = org?.type === "ipss";

  return (
    <div className="space-y-5">
      {/* Welcome banner */}
      <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${brand} 0%, ${brand}cc 100%)` }}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-white/70 text-sm mb-1">Bem-vindo de volta 👋</p>
            <h2 className="text-xl font-bold font-display">{org?.name}</h2>
            <p className="text-white/60 text-xs mt-1">
              {isIpss ? "🏛️ IPSS · F3M · SeniorBiz · Grupo YOUR" : "🏢 Empresa · " + (org?.accounting_software || "Contabilidade")}
            </p>
          </div>
          <div className="text-right">
            <p className="text-white/60 text-xs">Saldo Total</p>
            <p className="text-2xl font-bold font-display mt-0.5">{formatCurrency(totalBalance)}</p>
            <div className="flex gap-2 mt-2 justify-end">
              {mockBankBalances.map(b => (
                <div key={b.bank} className="bg-white/10 rounded-lg px-2 py-1 text-center">
                  <p className="text-[9px] text-white/60">{b.bank.replace(" ", "\n")}</p>
                  <p className="text-xs font-semibold">{formatCurrency(b.balance).replace("€", "€")}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="flex gap-3 flex-wrap">
        {isIpss && (
          <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 text-xs text-blue-700">
            <Clock className="w-3.5 h-3.5 flex-shrink-0" />
            <span><strong>Grupo YOUR:</strong> Entrega documentos Junho até 15/06/2026</span>
            <button onClick={() => navigate("/documentos/pastas")} className="underline font-medium">Ver pasta</button>
          </div>
        )}
        {isIpss && (
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 text-xs text-amber-700">
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
            <span><strong>F3M:</strong> 3 recibos de donativos por importar</span>
            <button onClick={() => navigate("/financeira/tesouraria")} className="underline font-medium">Importar</button>
          </div>
        )}
        {pendingVacations > 0 && (
          <div className="flex items-center gap-2 bg-purple-50 border border-purple-100 rounded-lg px-3 py-2 text-xs text-purple-700">
            <Clock className="w-3.5 h-3.5 flex-shrink-0" />
            <span><strong>{pendingVacations}</strong> pedidos de férias por aprovar</span>
            <button onClick={() => navigate("/rh/ferias")} className="underline font-medium">Ver</button>
          </div>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: isIpss ? "Entradas Mês" : "Receitas Mês", value: formatCurrency(income), sub: "Maio 2026", icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: isIpss ? "Saídas Mês" : "Gastos Mês", value: formatCurrency(expense), sub: "Maio 2026", icon: TrendingDown, color: "text-red-500", bg: "bg-red-50" },
          { label: "Saldo Total", value: formatCurrency(totalBalance), sub: "4 contas", icon: Wallet, color: "text-brand-600", bg: "bg-brand-50" },
          { label: isIpss ? "Colaboradores" : "Funcionários", value: String(activeEmployees), sub: "Ativos", icon: Users, color: "text-violet-600", bg: "bg-violet-50" },
        ].map(kpi => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <span className="text-xs font-medium text-gray-500">{kpi.label}</span>
                <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center", kpi.bg)}>
                  <Icon className={cn("w-3.5 h-3.5", kpi.color)} />
                </div>
              </div>
              <p className="text-2xl font-semibold font-display text-gray-900 leading-none">{kpi.value}</p>
              <p className="text-xs text-gray-400 mt-1">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 font-display">Cash Flow — 2026</h3>
              <p className="text-xs text-gray-400">Entradas vs. Saídas mensais</p>
            </div>
            <button onClick={() => navigate("/financeira/cashflow")} className="flex items-center gap-1 text-xs font-medium" style={{ color: brand }}>
              Ver detalhe <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={CASHFLOW_DATA} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ge" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={v => `€${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} width={42} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
              <Area type="monotone" dataKey="income" name="Entradas" stroke="#10B981" strokeWidth={2} fill="url(#gi)" />
              <Area type="monotone" dataKey="expense" name="Saídas" stroke="#EF4444" strokeWidth={2} fill="url(#ge)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 font-display mb-4">
            {isIpss ? "Rubricas IPSS" : "Por Categoria"}
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart layout="vertical" data={isIpss ? [
              { name: "SAD", value: 2624 },
              { name: "Donativos", value: 685 },
              { name: "Quotas", value: 288 },
              { name: "Pessoal", value: 4850 },
              { name: "FSE", value: 554 },
            ] : [
              { name: "Vendas", value: 8100 },
              { name: "FSE", value: 3200 },
              { name: "Pessoal", value: 4850 },
              { name: "Outros", value: 800 },
            ]} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" tickFormatter={v => `€${(v/1000).toFixed(1)}k`} tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: "#6b7280" }} axisLine={false} tickLine={false} width={52} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="value" fill={brand} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: isIpss ? "Importar F3M" : "Nova Fatura", path: "/financeira/tesouraria", emoji: "📥" },
          { label: "Mapa Assiduidade", path: "/rh/assiduidade", emoji: "📅" },
          { label: "Mapa de Férias", path: "/rh/ferias", emoji: "🏖️" },
          { label: isIpss ? "Pasta Grupo YOUR" : "Documentos", path: "/documentos/pastas", emoji: "📁" },
        ].map(action => (
          <button key={action.label} onClick={() => navigate(action.path)}
            className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all text-left group">
            <span className="text-xl">{action.emoji}</span>
            <span className="text-xs font-medium text-gray-700">{action.label}</span>
            <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-gray-500 ml-auto transition-colors" />
          </button>
        ))}
      </div>

      {/* Saldos */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h3 className="text-sm font-semibold text-gray-900 font-display mb-4">Saldos Bancários</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {mockBankBalances.map(b => (
            <div key={b.bank} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-4 h-4 text-gray-400" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-600">{b.bank}</p>
                <p className="text-sm font-bold text-gray-900">{formatCurrency(b.balance)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
