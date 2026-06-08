import { useState } from "react";
import { Download, TrendingUp, TrendingDown } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";
import { useAuthStore, useAppStore } from "../../store";
import { mockTreasuryEntries, mockBankBalances } from "../../lib/mockData";
import { formatCurrency, MONTHS_PT, cn } from "../../lib/utils";

const ANNUAL_DATA = [
  { month: "Jan", income: 6800, expense: 5200, balance: 1600 },
  { month: "Fev", income: 7100, expense: 5800, balance: 2900 },
  { month: "Mar", income: 6500, expense: 6100, balance: 3300 },
  { month: "Abr", income: 8200, expense: 5600, balance: 5900 },
  { month: "Mai", income: 7907, expense: 10862, balance: 2945 },
  { month: "Jun", income: 0, expense: 0, balance: 0 },
];

export default function CashFlowPage() {
  const { org } = useAuthStore();
  const { selectedMonth } = useAppStore();
  const brand = org?.brand_color || "#4F46E5";
  const isIpss = org?.type === "ipss";

  const income = mockTreasuryEntries.filter(e => e.launch_type === "Receita").reduce((s, e) => s + e.value, 0);
  const expense = mockTreasuryEntries.filter(e => e.launch_type === "Despesa").reduce((s, e) => s + e.value, 0);
  const totalBalance = mockBankBalances.reduce((s, b) => s + b.balance, 0);

  // Rubric breakdown
  const rubricBreakdown = isIpss ? [
    { name: "SAD / Mensalidades", income: 2624, expense: 0 },
    { name: "Donativos", income: 685, expense: 0 },
    { name: "Quotas", income: 288, expense: 0 },
    { name: "Pessoal", income: 0, expense: 4850 },
    { name: "FSE", income: 0, expense: 554 },
    { name: "Outros", income: 310, expense: 5458 },
  ] : [
    { name: "Prestação Serviços", income: 8100, expense: 0 },
    { name: "FSE", income: 0, expense: 3200 },
    { name: "Pessoal", income: 0, expense: 4850 },
    { name: "Impostos", income: 0, expense: 1200 },
  ];

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Entradas Mês", value: formatCurrency(income), icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50", sub: "Mai 2026" },
          { label: "Saídas Mês", value: formatCurrency(expense), icon: TrendingDown, color: "text-red-500", bg: "bg-red-50", sub: "Mai 2026" },
          { label: "Diferença", value: formatCurrency(income - expense), icon: income >= expense ? TrendingUp : TrendingDown, color: income >= expense ? "text-emerald-600" : "text-red-500", bg: income >= expense ? "bg-emerald-50" : "bg-red-50", sub: income >= expense ? "Positivo" : "Negativo" },
          { label: "Saldo Acumulado", value: formatCurrency(totalBalance), icon: TrendingUp, color: "text-brand-600", bg: "bg-brand-50", sub: "Todas as contas" },
        ].map(k => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white rounded-xl border border-gray-100 p-4">
              <div className="flex items-start justify-between mb-2">
                <span className="text-xs text-gray-500">{k.label}</span>
                <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center", k.bg)}>
                  <Icon className={cn("w-3.5 h-3.5", k.color)} />
                </div>
              </div>
              <p className="text-xl font-bold font-display text-gray-900">{k.value}</p>
              <p className="text-xs text-gray-400 mt-1">{k.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Annual chart */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 font-display">Evolução Anual — 2026</h3>
            <p className="text-xs text-gray-400">Entradas, Saídas e Diferença mensal</p>
          </div>
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 text-xs hover:bg-gray-50">
            <Download className="w-3.5 h-3.5" /> Exportar
          </button>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={ANNUAL_DATA} margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="gi2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="ge2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={v => `€${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} width={44} />
            <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            <Area type="monotone" dataKey="income" name="Entradas" stroke="#10B981" strokeWidth={2} fill="url(#gi2)" />
            <Area type="monotone" dataKey="expense" name="Saídas" stroke="#EF4444" strokeWidth={2} fill="url(#ge2)" />
            <Area type="monotone" dataKey="balance" name="Diferença" stroke={brand} strokeWidth={2} fill="none" strokeDasharray="4 2" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 font-display mb-4">
            {isIpss ? "Por Rubrica IPSS" : "Por Categoria"}
          </h3>
          <div className="space-y-3">
            {rubricBreakdown.map(r => {
              const total = r.income + r.expense;
              const pct = Math.round((total / (income + expense)) * 100);
              return (
                <div key={r.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-600">{r.name}</span>
                    <span className={cn("font-medium", r.income > 0 ? "text-emerald-600" : "text-red-500")}>
                      {r.income > 0 ? "+" : "-"}{formatCurrency(r.income || r.expense)}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full", r.income > 0 ? "bg-emerald-400" : "bg-red-400")} style={{ width: `${Math.min(pct, 100)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 font-display mb-4">Por Banco — Maio 2026</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={mockBankBalances.map(b => ({ name: b.bank.replace("Caixa Interno", "Caixa"), value: b.balance }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#6b7280" }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={v => `€${(v/1000).toFixed(0)}k`} tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} width={42} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="value" name="Saldo" fill={brand} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
