import { useState } from "react";
import { Plus, Download, Check, X, Clock } from "lucide-react";
import { useAuthStore, useAppStore } from "../../store";
import { mockEmployees, mockOvertime, mockCostAdjustments } from "../../lib/mockData";
import type { OvertimeRecord, CostAdjustment } from "../../types";
import { cn, formatCurrency, formatDate, MONTHS_PT } from "../../lib/utils";

// ═══ BANCO DE HORAS ══════════════════════════════════════════════════════════
export function BancoHorasPage() {
  const { org } = useAuthStore();
  const { selectedMonth, selectedYear } = useAppStore();
  const brand = org?.brand_color || "#4F46E5";
  const [records] = useState<OvertimeRecord[]>(mockOvertime);
  const [showModal, setShowModal] = useState(false);

  const totalHours = records.reduce((s, r) => s + r.hours, 0);
  const totalByEmployee = mockEmployees
    .filter(e => e.org_id === "org1" && e.type === "colaborador")
    .map(emp => ({
      emp,
      monthly: records.filter(r => r.employee_id === emp.id),
      total: records.filter(r => r.employee_id === emp.id).reduce((s, r) => s + r.hours, 0),
    }))
    .filter(r => r.total > 0 || r.monthly.length > 0);

  const MONTHS_SHOWN = MONTHS_PT.slice(0, 6); // Jan–Jun 2026

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Horas Extra", value: `${totalHours}h`, sub: "Ano 2026" },
          { label: "Colaboradores c/ Horas", value: String(totalByEmployee.length), sub: "Com registo" },
          { label: "Limite Legal", value: "175h/ano", sub: "Por colaborador" },
          { label: "Este Mês", value: `${records.filter(r => r.month === selectedMonth).reduce((s, r) => s + r.hours, 0)}h`, sub: MONTHS_PT[selectedMonth - 1] + " " + selectedYear },
        ].map(k => (
          <div key={k.label} className="bg-white rounded-xl border border-gray-100 p-4">
            <p className="text-xs text-gray-500 mb-2">{k.label}</p>
            <p className="text-2xl font-bold font-display text-gray-900">{k.value}</p>
            <p className="text-xs text-gray-400 mt-1">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Monthly grid */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 font-display">Mapa de Horas Extras — 2026</h3>
            <p className="text-xs text-gray-400">Janeiro a Dezembro</p>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 text-xs hover:bg-gray-50">
              <Download className="w-3.5 h-3.5" /> Exportar
            </button>
            <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-xs font-medium" style={{ background: brand }}>
              <Plus className="w-3.5 h-3.5" /> Registar
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 sticky left-0 bg-gray-50 min-w-[140px]">Funcionário</th>
                {MONTHS_PT.map(m => <th key={m} className="px-3 py-2.5 text-xs font-semibold text-gray-500 text-center min-w-[50px]">{m}</th>)}
                <th className="px-3 py-2.5 text-xs font-semibold text-gray-700 text-center bg-amber-50">TOTAL</th>
                <th className="px-3 py-2.5 text-xs font-semibold text-gray-500 text-center">Limite</th>
              </tr>
            </thead>
            <tbody>
              {mockEmployees.filter(e => e.org_id === "org1" && e.type === "colaborador").map(emp => {
                const totalEmp = records.filter(r => r.employee_id === emp.id).reduce((s, r) => s + r.hours, 0);
                return (
                  <tr key={emp.id} className="border-b border-gray-50 hover:bg-gray-50/80">
                    <td className="px-4 py-2.5 font-medium text-gray-700 sticky left-0 bg-white whitespace-nowrap">{emp.name}</td>
                    {MONTHS_PT.map((_, mi) => {
                      const hrs = records.filter(r => r.employee_id === emp.id && r.month === mi + 1 && r.year === selectedYear).reduce((s, r) => s + r.hours, 0);
                      return (
                        <td key={mi} className={cn("px-3 py-2.5 text-center", hrs > 0 ? "font-semibold text-amber-700 bg-amber-50/50" : "text-gray-300")}>
                          {hrs > 0 ? `${hrs}` : ""}
                        </td>
                      );
                    })}
                    <td className={cn("px-3 py-2.5 text-center font-bold bg-amber-50", totalEmp > 175 ? "text-red-600" : totalEmp > 0 ? "text-amber-700" : "text-gray-300")}>
                      {totalEmp > 0 ? `${totalEmp}h` : ""}
                    </td>
                    <td className="px-3 py-2.5 text-center text-gray-400">175h</td>
                  </tr>
                );
              })}
              <tr className="bg-gray-100 border-t-2 border-gray-200">
                <td className="px-4 py-2.5 font-bold text-gray-700 sticky left-0 bg-gray-100">TOTAL</td>
                {MONTHS_PT.map((_, mi) => {
                  const total = records.filter(r => r.month === mi + 1 && r.year === selectedYear).reduce((s, r) => s + r.hours, 0);
                  return <td key={mi} className="px-3 py-2.5 text-center font-bold text-gray-600">{total > 0 ? `${total}h` : ""}</td>;
                })}
                <td className="px-3 py-2.5 text-center font-bold text-gray-800 bg-amber-100">{totalHours}h</td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-scale-in">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900">Registar Horas Extra</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Colaborador</label>
                <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  {mockEmployees.filter(e => e.org_id === "org1" && e.type === "colaborador").map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Mês</label>
                  <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    {MONTHS_PT.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Horas</label>
                  <input type="number" step="0.5" placeholder="0" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Descrição (opcional)</label>
                <input type="text" placeholder="Ex: Evento mensal" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm hover:bg-gray-50">Cancelar</button>
                <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ background: brand }}>Guardar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══ AJUDAS DE CUSTO ══════════════════════════════════════════════════════════
const COST_TYPE_LABELS: Record<string, string> = {
  deslocacao: "Deslocação", refeicao: "Refeição", alojamento: "Alojamento",
  combustivel: "Combustível", outro: "Outro",
};
const STATUS_STYLE: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700", approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-600", paid: "bg-blue-50 text-blue-700",
};
const STATUS_LABELS: Record<string, string> = { pending: "Pendente", approved: "Aprovado", rejected: "Rejeitado", paid: "Pago" };

export function AjudasCustoPage() {
  const { org } = useAuthStore();
  const brand = org?.brand_color || "#4F46E5";
  const [adjustments, setAdjustments] = useState<CostAdjustment[]>(mockCostAdjustments);
  const [showModal, setShowModal] = useState(false);

  const pending = adjustments.filter(a => a.status === "pending");
  const total = adjustments.reduce((s, a) => s + a.amount, 0);

  const approve = (id: string) => setAdjustments(prev => prev.map(a => a.id === id ? { ...a, status: "approved" } : a));
  const reject = (id: string) => setAdjustments(prev => prev.map(a => a.id === id ? { ...a, status: "rejected" } : a));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Por Aprovar", value: formatCurrency(pending.reduce((s, a) => s + a.amount, 0)), sub: `${pending.length} pedidos` },
          { label: "Aprovado Mês", value: formatCurrency(adjustments.filter(a => a.status === "approved").reduce((s, a) => s + a.amount, 0)), sub: "Maio 2026" },
          { label: "Pago Ano", value: formatCurrency(adjustments.filter(a => a.status === "paid").reduce((s, a) => s + a.amount, 0)), sub: "2026" },
          { label: "Total Registado", value: formatCurrency(total), sub: "Todos os estados" },
        ].map(k => (
          <div key={k.label} className="bg-white rounded-xl border border-gray-100 p-4">
            <p className="text-xs text-gray-500 mb-2">{k.label}</p>
            <p className="text-xl font-bold font-display text-gray-900">{k.value}</p>
            <p className="text-xs text-gray-400 mt-1">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900 font-display">Ajudas de Custo</h3>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-xs font-medium" style={{ background: brand }}>
            <Plus className="w-3.5 h-3.5" /> Nova Despesa
          </button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              {["Colaborador", "Tipo", "Data", "Valor", "Descrição", "Estado", "Ação"].map(h => (
                <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {adjustments.map(adj => (
              <tr key={adj.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-xs text-gray-800">{adj.employee_name}</td>
                <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">{COST_TYPE_LABELS[adj.type]}</span></td>
                <td className="px-4 py-3 text-xs text-gray-500">{formatDate(adj.date)}</td>
                <td className="px-4 py-3 text-xs font-semibold text-gray-900">{formatCurrency(adj.amount)}</td>
                <td className="px-4 py-3 text-xs text-gray-500 max-w-[180px]"><span className="truncate block">{adj.description}</span></td>
                <td className="px-4 py-3"><span className={cn("text-xs px-2 py-0.5 rounded-md font-medium", STATUS_STYLE[adj.status])}>{STATUS_LABELS[adj.status]}</span></td>
                <td className="px-4 py-3">
                  {adj.status === "pending" && (
                    <div className="flex gap-1.5">
                      <button onClick={() => approve(adj.id)} className="p-1 rounded bg-emerald-50 text-emerald-600 hover:bg-emerald-100"><Check className="w-3.5 h-3.5" /></button>
                      <button onClick={() => reject(adj.id)} className="p-1 rounded bg-red-50 text-red-500 hover:bg-red-100"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md animate-scale-in">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900">Nova Despesa / Ajuda de Custo</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Colaborador</label>
                <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  {mockEmployees.filter(e => e.org_id === "org1" && e.type === "colaborador").map(e => <option key={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Tipo</label>
                  <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    {Object.entries(COST_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Data</label>
                  <input type="date" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Valor (€)</label>
                <input type="number" step="0.01" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Descrição</label>
                <input type="text" placeholder="Ex: Deslocação Lisboa-Porto" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="border-2 border-dashed border-gray-200 rounded-lg p-3 text-center text-xs text-gray-400 cursor-pointer hover:border-gray-300">
                📎 Anexar recibo (PDF, imagem)
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm hover:bg-gray-50">Cancelar</button>
                <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ background: brand }}>Submeter</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
