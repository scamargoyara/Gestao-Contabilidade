import { useState } from "react";
import { Plus, Search, Edit2, X, User, Building, FileText } from "lucide-react";
import { useAuthStore } from "../../store";
import { mockEmployees } from "../../lib/mockData";
import type { Employee, EmployeeType } from "../../types";
import { cn, formatCurrency, formatDate } from "../../lib/utils";

const CONTRACT_LABELS: Record<string, string> = {
  sem_termo: "Sem Termo", com_termo: "Com Termo", part_time: "Part-Time",
  avenca: "Avença", voluntario: "Voluntário",
};
const STATUS_STYLE: Record<string, string> = {
  ativo: "bg-emerald-50 text-emerald-700",
  inativo: "bg-gray-100 text-gray-500",
  ferias: "bg-blue-50 text-blue-700",
  baixa: "bg-amber-50 text-amber-700",
  cessado: "bg-red-50 text-red-600",
};
const STATUS_LABELS: Record<string, string> = {
  ativo: "Ativo", inativo: "Inativo", ferias: "De Férias", baixa: "Baixa Médica", cessado: "Cessado",
};

function getInitials(name: string) {
  return name.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase();
}

const AVATAR_COLORS = ["bg-violet-100 text-violet-700","bg-blue-100 text-blue-700","bg-emerald-100 text-emerald-700","bg-amber-100 text-amber-700","bg-rose-100 text-rose-700","bg-cyan-100 text-cyan-700"];

export default function ColaboradoresPage() {
  const { org } = useAuthStore();
  const [employees, setEmployees] = useState(mockEmployees.filter(e => e.org_id === "org1"));
  const [activeTab, setActiveTab] = useState<EmployeeType>("colaborador");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Employee | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Partial<Employee>>({ type: "colaborador", status: "ativo", contract_type: "sem_termo", vacation_days_year: 25, vacation_days_previous: 0, base_salary: 0 });

  const filtered = employees
    .filter(e => e.type === activeTab)
    .filter(e => !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.position.toLowerCase().includes(search.toLowerCase()));

  const colabs = employees.filter(e => e.type === "colaborador");
  const providers = employees.filter(e => e.type === "prestador_servico");

  const handleSave = () => {
    if (!form.name || !form.nif) return;
    const newEmp: Employee = {
      id: `e_${Date.now()}`, org_id: org?.id || "org1",
      type: form.type || "colaborador",
      name: form.name, email: form.email || "", phone: form.phone,
      nif: form.nif, niss: form.niss, iban: form.iban,
      department: form.department, position: form.position || "",
      contract_type: form.contract_type || "sem_termo",
      contract_start: form.contract_start || new Date().toISOString().split("T")[0],
      contract_end: form.contract_end,
      base_salary: form.base_salary || 0, status: form.status || "ativo",
      vacation_days_year: form.vacation_days_year ?? 25,
      vacation_days_previous: form.vacation_days_previous ?? 0,
      notes: form.notes, created_at: new Date().toISOString(),
    };
    setEmployees(prev => [...prev, newEmp]);
    setShowModal(false);
    setForm({ type: "colaborador", status: "ativo", contract_type: "sem_termo", vacation_days_year: 25, vacation_days_previous: 0, base_salary: 0 });
  };

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex items-center gap-2">
        <div className="flex bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          <button onClick={() => setActiveTab("colaborador")}
            className={cn("flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
              activeTab === "colaborador" ? "text-white shadow-sm" : "text-gray-500 hover:text-gray-700")}
            style={activeTab === "colaborador" ? { background: org?.brand_color || "#4F46E5" } : undefined}>
            <User className="w-4 h-4" /> Colaboradores
            <span className={cn("text-xs px-1.5 py-0.5 rounded-full", activeTab === "colaborador" ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500")}>{colabs.length}</span>
          </button>
          <button onClick={() => setActiveTab("prestador_servico")}
            className={cn("flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
              activeTab === "prestador_servico" ? "text-white shadow-sm" : "text-gray-500 hover:text-gray-700")}
            style={activeTab === "prestador_servico" ? { background: org?.brand_color || "#4F46E5" } : undefined}>
            <Building className="w-4 h-4" /> Prestadores
            <span className={cn("text-xs px-1.5 py-0.5 rounded-full", activeTab === "prestador_servico" ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500")}>{providers.length}</span>
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar..."
            className="pl-8 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 w-44" />
        </div>

        <div className="ml-auto flex gap-2">
          <button onClick={() => { setForm({ type: activeTab, status: "ativo", contract_type: activeTab === "prestador_servico" ? "avenca" : "sem_termo", vacation_days_year: activeTab === "prestador_servico" ? 0 : 25, vacation_days_previous: 0, base_salary: 0 }); setShowModal(true); }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-white text-sm font-medium"
            style={{ background: org?.brand_color || "#4F46E5" }}>
            <Plus className="w-4 h-4" /> {activeTab === "colaborador" ? "Novo Colaborador" : "Novo Prestador"}
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {activeTab === "colaborador" ? (
          <>
            <div className="bg-white rounded-xl border border-gray-100 p-4"><p className="text-xs text-gray-500 mb-1">Total Colaboradores</p><p className="text-2xl font-bold font-display text-gray-900">{colabs.length}</p></div>
            <div className="bg-white rounded-xl border border-gray-100 p-4"><p className="text-xs text-gray-500 mb-1">Ativos</p><p className="text-2xl font-bold font-display text-emerald-600">{colabs.filter(e => e.status === "ativo").length}</p></div>
            <div className="bg-white rounded-xl border border-gray-100 p-4"><p className="text-xs text-gray-500 mb-1">Massa Salarial</p><p className="text-xl font-bold font-display text-gray-900">{formatCurrency(colabs.reduce((s, e) => s + e.base_salary, 0))}</p></div>
            <div className="bg-white rounded-xl border border-gray-100 p-4"><p className="text-xs text-gray-500 mb-1">Contratos a Expirar</p><p className="text-2xl font-bold font-display text-amber-600">{colabs.filter(e => e.contract_end).length}</p></div>
          </>
        ) : (
          <>
            <div className="bg-white rounded-xl border border-gray-100 p-4"><p className="text-xs text-gray-500 mb-1">Prestadores</p><p className="text-2xl font-bold font-display text-gray-900">{providers.length}</p></div>
            <div className="bg-white rounded-xl border border-gray-100 p-4"><p className="text-xs text-gray-500 mb-1">Ativos</p><p className="text-2xl font-bold font-display text-emerald-600">{providers.filter(e => e.status === "ativo").length}</p></div>
            <div className="bg-white rounded-xl border border-gray-100 p-4"><p className="text-xs text-gray-500 mb-1">Custo Mensal</p><p className="text-xl font-bold font-display text-gray-900">{formatCurrency(providers.reduce((s, e) => s + e.base_salary, 0))}</p></div>
            <div className="bg-white rounded-xl border border-gray-100 p-4"><p className="text-xs text-gray-500 mb-1">Tipo Avença</p><p className="text-2xl font-bold font-display text-blue-600">{providers.filter(e => e.contract_type === "avenca").length}</p></div>
          </>
        )}
      </div>

      {/* Employee list */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              {["Colaborador", "NIF", "Cargo / Função", "Contrato", "Salário/Avença", activeTab === "colaborador" ? "Férias Disp." : "Tipo", "Estado", ""].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((emp, i) => {
              const colorIdx = emp.name.charCodeAt(0) % AVATAR_COLORS.length;
              const vacLeft = emp.vacation_days_year + emp.vacation_days_previous;
              return (
                <tr key={emp.id} className="border-b border-gray-50 hover:bg-gray-50/80 transition-colors cursor-pointer" onClick={() => setSelected(emp)}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0", AVATAR_COLORS[colorIdx])}>
                        {getInitials(emp.name)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 text-xs">{emp.name}</p>
                        <p className="text-xs text-gray-400">{emp.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{emp.nif}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">{emp.position}</td>
                  <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">{CONTRACT_LABELS[emp.contract_type]}</span></td>
                  <td className="px-4 py-3 font-semibold text-xs text-gray-800">{formatCurrency(emp.base_salary)}</td>
                  <td className="px-4 py-3 text-xs">
                    {activeTab === "colaborador"
                      ? <span className={cn("font-semibold", vacLeft < 5 ? "text-amber-600" : "text-gray-700")}>{vacLeft} dias</span>
                      : <span className="text-gray-500">{CONTRACT_LABELS[emp.contract_type]}</span>
                    }
                  </td>
                  <td className="px-4 py-3"><span className={cn("text-xs px-2 py-0.5 rounded-md font-medium", STATUS_STYLE[emp.status])}>{STATUS_LABELS[emp.status]}</span></td>
                  <td className="px-4 py-3">
                    <button className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1" onClick={e => { e.stopPropagation(); setSelected(emp); }}>
                      <Edit2 className="w-3 h-3" /> Ver
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Employee detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white">
              <h2 className="text-sm font-semibold text-gray-900">Ficha — {selected.name}</h2>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 p-1 rounded"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className={cn("w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0", AVATAR_COLORS[selected.name.charCodeAt(0) % AVATAR_COLORS.length])}>
                  {getInitials(selected.name)}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{selected.name}</p>
                  <p className="text-sm text-gray-500">{selected.position}</p>
                  <span className={cn("text-xs px-2 py-0.5 rounded-md font-medium", STATUS_STYLE[selected.status])}>{STATUS_LABELS[selected.status]}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  ["NIF", selected.nif],
                  ["NISS", selected.niss || "—"],
                  ["Email", selected.email],
                  ["Telefone", selected.phone || "—"],
                  ["Tipo", selected.type === "colaborador" ? "Colaborador" : "Prestador Serviço"],
                  ["Contrato", CONTRACT_LABELS[selected.contract_type]],
                  ["Início Contrato", formatDate(selected.contract_start)],
                  ["Fim Contrato", selected.contract_end ? formatDate(selected.contract_end) : "Sem termo"],
                  ["Salário Base", formatCurrency(selected.base_salary)],
                  ["IBAN", selected.iban || "—"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-gray-400 mb-0.5">{label}</p>
                    <p className="font-medium text-gray-800 font-mono text-[11px]">{value}</p>
                  </div>
                ))}
              </div>
              {selected.type === "colaborador" && (
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100">
                  {[
                    ["Férias Ano", selected.vacation_days_year],
                    ["Transitados", selected.vacation_days_previous],
                    ["Total Disponível", selected.vacation_days_year + selected.vacation_days_previous],
                  ].map(([l, v]) => (
                    <div key={l} className="bg-gray-50 rounded-lg p-2.5 text-center">
                      <p className="text-lg font-bold text-gray-900">{v}</p>
                      <p className="text-[10px] text-gray-500 mt-0.5">{l}</p>
                    </div>
                  ))}
                </div>
              )}
              {selected.notes && <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3">{selected.notes}</p>}
              <div className="flex gap-2 pt-2">
                <button className="flex-1 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm hover:bg-gray-50">Editar</button>
                <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm hover:bg-gray-50">
                  <FileText className="w-3.5 h-3.5" /> Documentos
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add employee modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white">
              <h2 className="text-sm font-semibold text-gray-900">
                {form.type === "colaborador" ? "Novo Colaborador" : "Novo Prestador de Serviço"}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-4">
              {[
                { label: "Nome Completo *", key: "name", type: "text", col: 2 },
                { label: "Email *", key: "email", type: "email" },
                { label: "Telefone", key: "phone", type: "tel" },
                { label: "NIF *", key: "nif", type: "text" },
                { label: "NISS", key: "niss", type: "text" },
                { label: "IBAN", key: "iban", type: "text", col: 2 },
                { label: "Cargo / Função *", key: "position", type: "text" },
                { label: "Departamento", key: "department", type: "text" },
              ].map(f => (
                <div key={f.key} className={f.col === 2 ? "col-span-2" : ""}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                  <input type={f.type} value={(form as any)[f.key] || ""}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Tipo de Contrato</label>
                <select value={form.contract_type} onChange={e => setForm(prev => ({ ...prev, contract_type: e.target.value as any }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  {Object.entries(CONTRACT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Salário / Avença (€)</label>
                <input type="number" value={form.base_salary || ""} onChange={e => setForm(prev => ({ ...prev, base_salary: Number(e.target.value) }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Data Início Contrato</label>
                <input type="date" value={form.contract_start || ""} onChange={e => setForm(prev => ({ ...prev, contract_start: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Data Fim (se aplicável)</label>
                <input type="date" value={form.contract_end || ""} onChange={e => setForm(prev => ({ ...prev, contract_end: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              {form.type === "colaborador" && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Dias Férias / Ano</label>
                    <input type="number" value={form.vacation_days_year || 25} onChange={e => setForm(prev => ({ ...prev, vacation_days_year: Number(e.target.value) }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Dias Transitados (ano anterior)</label>
                    <input type="number" value={form.vacation_days_previous || 0} onChange={e => setForm(prev => ({ ...prev, vacation_days_previous: Number(e.target.value) }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                  </div>
                </>
              )}
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Notas</label>
                <textarea rows={2} value={form.notes || ""} onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none resize-none" />
              </div>
              <div className="col-span-2 flex justify-end gap-2 pt-2">
                <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm hover:bg-gray-50">Cancelar</button>
                <button onClick={handleSave} className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ background: org?.brand_color || "#4F46E5" }}>Guardar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
