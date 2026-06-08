import { useState } from "react";
import { Download, Plus, Check, Info, X } from "lucide-react";
import { useAuthStore, useAppStore } from "../../store";
import { mockVacationMap2026, mockEmployees } from "../../lib/mockData";
import type { VacationType, VacationMap, VacationRequest } from "../../types";
import { cn, getDaysInMonth, MONTHS_PT } from "../../lib/utils";

// Colour map — matches spreadsheet exactly
export const VACATION_STYLE: Record<VacationType, { bg: string; text: string; label: string; border: string }> = {
  ferias_ano_anterior:  { bg: "#DC2626", text: "#FFF", label: "2 Anos atrás", border: "#B91C1C" },
  ferias_ano_corrente:  { bg: "#16A34A", text: "#FFF", label: "Ano corrente", border: "#15803D" },
  ferias_proximo_ano:   { bg: "#2563EB", text: "#FFF", label: "Próximo ano", border: "#1D4ED8" },
  teletrabalho:         { bg: "#EAB308", text: "#1F2937", label: "Teletrabalho", border: "#CA8A04" },
  baixa_medica:         { bg: "#F97316", text: "#FFF", label: "Baixa Médica", border: "#EA580C" },
  folga:                { bg: "#93C5FD", text: "#1E3A5F", label: "Folga", border: "#60A5FA" },
  folga_ano_anterior:   { bg: "#A78BFA", text: "#FFF", label: "Folga Ano Anterior", border: "#7C3AED" },
  falta_injustificada:  { bg: "#7F1D1D", text: "#FFF", label: "Falta Injustificada", border: "#6B1212" },
  ferias_aulas:         { bg: "#F9A8D4", text: "#831843", label: "Férias aulas", border: "#F472B6" },
  ponte:                { bg: "#0D9488", text: "#FFF", label: "Ponte", border: "#0F766E" },
  licenca_maternidade:  { bg: "#FBC8E0", text: "#9D174D", label: "Lic. Maternidade", border: "#F9A8D4" },
};

const VACATION_OPTIONS = Object.entries(VACATION_STYLE).map(([k, v]) => ({ value: k as VacationType, ...v }));

export default function MapaFeriasPage() {
  const { org } = useAuthStore();
  const { selectedYear } = useAppStore();
  const [maps, setMaps] = useState<VacationMap[]>(mockVacationMap2026);
  const [showLegend, setShowLegend] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [editCell, setEditCell] = useState<{ empId: string; date: string } | null>(null);
  const [pendingRequests] = useState<VacationRequest[]>([
    { id: "vr1", org_id: "org1", employee_id: "e1", employee_name: "Mónica Pereira", start_date: "2026-09-01", end_date: "2026-09-05", days: 5, type: "ferias_ano_corrente", status: "pending", created_at: new Date().toISOString() },
    { id: "vr2", org_id: "org1", employee_id: "e4", employee_name: "Yara Camargo", start_date: "2026-07-14", end_date: "2026-07-25", days: 10, type: "ferias_ano_corrente", status: "pending", created_at: new Date().toISOString() },
  ]);

  const year = selectedYear;

  // Get vacation type for a specific employee/date
  const getVacationType = (empId: string, dateStr: string): VacationType | null => {
    const map = maps.find(m => m.employee_id === empId && m.year === year);
    if (!map) return null;
    const entry = map.entries.find(e => e.date === dateStr);
    return entry?.type || null;
  };

  const setVacationType = (empId: string, dateStr: string, type: VacationType | null) => {
    setMaps(prev => prev.map(m => {
      if (m.employee_id !== empId || m.year !== year) return m;
      const entries = m.entries.filter(e => e.date !== dateStr);
      if (type) entries.push({ date: dateStr, type });
      return { ...m, entries };
    }));
    setEditCell(null);
  };

  const approveRequest = (req: VacationRequest) => {
    // Auto-populate vacation map
    const start = new Date(req.start_date);
    const end = new Date(req.end_date);
    const dates: string[] = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dow = d.getDay();
      if (dow !== 0 && dow !== 6) dates.push(d.toISOString().split("T")[0]);
    }
    setMaps(prev => {
      const existing = prev.find(m => m.employee_id === req.employee_id && m.year === year);
      if (existing) {
        return prev.map(m => {
          if (m.employee_id !== req.employee_id || m.year !== year) return m;
          const existingDates = new Set(m.entries.map(e => e.date));
          const newEntries = [...m.entries, ...dates.filter(d => !existingDates.has(d)).map(d => ({ date: d, type: req.type }))];
          return { ...m, entries: newEntries, days_marked: newEntries.length };
        });
      } else {
        return [...prev, {
          id: `vm_new_${req.employee_id}`, org_id: "org1", year,
          employee_id: req.employee_id, employee_name: req.employee_name,
          entries: dates.map(d => ({ date: d, type: req.type })),
          days_entitled_2025: 0, days_entitled_2026: 25, days_taken: 0,
          days_marked: dates.length, days_folgas: 0, days_folgas_taken: 0,
        }];
      }
    });
  };

  const getSummary = (empId: string) => {
    const map = maps.find(m => m.employee_id === empId && m.year === year);
    const emp = mockEmployees.find(e => e.id === empId);
    return {
      entitled_prev: emp?.vacation_days_previous || 0,
      entitled_curr: emp?.vacation_days_year || 25,
      taken: map?.days_taken || 0,
      marked: map?.entries.filter(e => ["ferias_ano_corrente","ferias_ano_anterior","ferias_proximo_ano"].includes(e.type)).length || 0,
      folgas: map?.days_folgas || 0,
      folgas_taken: map?.days_folgas_taken || 0,
    };
  };

  const employees = mockEmployees.filter(e => e.org_id === "org1" && e.type === "colaborador");
  const cellW = 22;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={() => setShowLegend(!showLegend)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-200 text-gray-600 text-xs hover:bg-gray-50">
          <Info className="w-3.5 h-3.5" /> Legenda
        </button>
        {pendingRequests.length > 0 && (
          <button onClick={() => setShowRequestModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-xs hover:bg-amber-100">
            <span className="w-4 h-4 rounded-full bg-amber-500 text-white text-[10px] flex items-center justify-center font-bold">{pendingRequests.length}</span>
            Pedidos por aprovar
          </button>
        )}
        <div className="ml-auto flex gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-200 text-gray-600 text-xs hover:bg-gray-50">
            <Download className="w-3.5 h-3.5" /> Exportar Excel
          </button>
        </div>
      </div>

      {/* Legend */}
      {showLegend && (
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <p className="text-xs font-semibold text-gray-600 mb-3">LEGENDA — MAPA DE FÉRIAS</p>
          <div className="flex flex-wrap gap-2">
            {VACATION_OPTIONS.map(opt => (
              <div key={opt.value} className="flex items-center gap-1.5">
                <span className="w-8 h-5 rounded text-[9px] font-bold flex items-center justify-center border"
                  style={{ background: opt.bg, color: opt.text, borderColor: opt.border }}>
                  {opt.value === "ferias_ano_corrente" ? "✓" : opt.value === "ferias_proximo_ano" ? "»" : ""}
                </span>
                <span className="text-xs text-gray-500">{opt.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Annual calendar grid */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <p className="text-xs font-bold text-gray-800 uppercase tracking-wide">
            MAPA DE FÉRIAS {year}
          </p>
          <p className="text-xs text-gray-400">{org?.name}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="border-collapse text-[9px]" style={{ minWidth: "1200px" }}>
            <thead>
              <tr>
                <th className="sticky left-0 bg-gray-50 border border-gray-200 px-3 py-2 text-left text-[10px] font-semibold text-gray-600 min-w-[130px] z-10">Funcionário</th>
                {MONTHS_PT.map((monthName, mi) => {
                  const days = getDaysInMonth(year, mi + 1);
                  return (
                    <th key={monthName} colSpan={days} className="border border-gray-200 text-center py-1.5 font-bold text-gray-700 bg-gray-100 uppercase text-[10px]">
                      {monthName}
                    </th>
                  );
                })}
                {/* Summary columns */}
                <th className="border border-gray-200 px-1 py-1.5 text-[9px] font-semibold text-gray-600 bg-gray-50 whitespace-nowrap">Ant.</th>
                <th className="border border-gray-200 px-1 py-1.5 text-[9px] font-semibold text-gray-600 bg-gray-50 whitespace-nowrap">Dias</th>
                <th className="border border-gray-200 px-1 py-1.5 text-[9px] font-semibold text-gray-600 bg-gray-50 whitespace-nowrap">Goz.</th>
                <th className="border border-gray-200 px-1 py-1.5 text-[9px] font-semibold text-gray-600 bg-gray-50 whitespace-nowrap">Marc.</th>
                <th className="border border-gray-200 px-1 py-1.5 text-[9px] font-semibold text-gray-600 bg-yellow-50 whitespace-nowrap">Folgas</th>
                <th className="border border-gray-200 px-1 py-1.5 text-[9px] font-semibold text-gray-600 bg-yellow-50 whitespace-nowrap">Goz.</th>
                <th className="border border-gray-200 px-1 py-1.5 text-[9px] font-semibold text-gray-700 bg-emerald-50 whitespace-nowrap">TOTAL</th>
              </tr>
              {/* Day-of-week row for each month */}
              <tr>
                <th className="sticky left-0 bg-gray-50 border border-gray-200 z-10" />
                {MONTHS_PT.map((_, mi) => {
                  const days = getDaysInMonth(year, mi + 1);
                  const dayNames = ["D","S","T","Q","Q","S","S"];
                  return Array.from({ length: days }, (_, di) => {
                    const d = di + 1;
                    const dow = new Date(year, mi, d).getDay();
                    const isWE = dow === 0 || dow === 6;
                    return (
                      <th key={`${mi}-${d}`} style={{ width: cellW, minWidth: cellW, maxWidth: cellW, background: isWE ? "#E5E7EB" : "#F9FAFB" }}
                        className="border border-gray-100 text-center py-0.5 text-[8px] text-gray-400">
                        {dayNames[dow]}
                      </th>
                    );
                  });
                })}
                <th colSpan={7} className="border border-gray-200" />
              </tr>
              {/* Day numbers */}
              <tr>
                <th className="sticky left-0 bg-gray-50 border border-gray-200 z-10" />
                {MONTHS_PT.map((_, mi) => {
                  const days = getDaysInMonth(year, mi + 1);
                  return Array.from({ length: days }, (_, di) => {
                    const d = di + 1;
                    const dow = new Date(year, mi, d).getDay();
                    const isWE = dow === 0 || dow === 6;
                    return (
                      <th key={`${mi}-${d}-num`} style={{ background: isWE ? "#E5E7EB" : "#F9FAFB" }}
                        className="border border-gray-100 text-center text-[8px] font-semibold text-gray-500 py-0.5">
                        {d}
                      </th>
                    );
                  });
                })}
                <th colSpan={7} className="border border-gray-200" />
              </tr>
            </thead>
            <tbody>
              {employees.map(emp => {
                const summary = getSummary(emp.id);
                return (
                  <tr key={emp.id} className="hover:bg-amber-50/20">
                    <td className="sticky left-0 bg-white border border-gray-200 px-3 py-1 font-medium text-gray-800 z-10 whitespace-nowrap text-[10px]">
                      {emp.name}
                    </td>
                    {MONTHS_PT.map((_, mi) => {
                      const days = getDaysInMonth(year, mi + 1);
                      return Array.from({ length: days }, (_, di) => {
                        const d = di + 1;
                        const dow = new Date(year, mi, d).getDay();
                        const isWE = dow === 0 || dow === 6;
                        const pad = String(d).padStart(2, "0");
                        const padM = String(mi + 1).padStart(2, "0");
                        const dateStr = `${year}-${padM}-${pad}`;
                        const vType = getVacationType(emp.id, dateStr);
                        const style = vType ? VACATION_STYLE[vType] : null;
                        const isEditing = editCell?.empId === emp.id && editCell?.date === dateStr;
                        return (
                          <td key={`${mi}-${d}`}
                            style={{
                              width: cellW, minWidth: cellW, maxWidth: cellW,
                              background: isWE ? "#E5E7EB" : (style?.bg || "white"),
                              cursor: isWE ? "default" : "pointer",
                            }}
                            className="border border-gray-100 text-center relative hover:opacity-80"
                            onClick={() => !isWE && setEditCell({ empId: emp.id, date: dateStr })}
                          >
                            {isEditing && (
                              <div className="absolute z-30 top-full left-1/2 -translate-x-1/2 bg-white border border-gray-200 rounded-xl shadow-2xl p-2 w-44 mt-0.5"
                                onClick={e => e.stopPropagation()}>
                                <p className="text-[9px] font-semibold text-gray-500 mb-1.5 px-1">{pad}/{padM}/{year}</p>
                                <div className="space-y-0.5 max-h-52 overflow-y-auto">
                                  {VACATION_OPTIONS.map(opt => (
                                    <button key={opt.value} onClick={() => setVacationType(emp.id, dateStr, opt.value)}
                                      className="w-full flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-gray-50 text-[10px] text-left"
                                      style={{ color: opt.bg }}>
                                      <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: opt.bg }} />
                                      <span className="text-gray-700">{opt.label}</span>
                                    </button>
                                  ))}
                                  {vType && (
                                    <button onClick={() => setVacationType(emp.id, dateStr, null)}
                                      className="w-full flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-red-50 text-[10px] text-red-600">
                                      <X className="w-3 h-3" /> Limpar
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}
                            {style && !isWE && (
                              <span className="text-[8px] font-bold" style={{ color: style.text }}>•</span>
                            )}
                          </td>
                        );
                      });
                    })}
                    {/* Summary */}
                    <td className="border border-gray-200 text-center text-gray-600 font-medium px-1">{summary.entitled_prev || ""}</td>
                    <td className="border border-gray-200 text-center text-gray-600 font-medium px-1">{summary.entitled_curr}</td>
                    <td className="border border-gray-200 text-center text-gray-500 px-1">{summary.taken || ""}</td>
                    <td className="border border-gray-200 text-center font-semibold text-gray-700 px-1">{summary.marked}</td>
                    <td className="border border-gray-200 text-center text-gray-500 bg-yellow-50 px-1">{summary.folgas || ""}</td>
                    <td className="border border-gray-200 text-center text-gray-500 bg-yellow-50 px-1">{summary.folgas_taken || ""}</td>
                    <td className="border border-gray-200 text-center font-bold text-gray-800 bg-emerald-50 px-1">
                      {(summary.marked + summary.folgas).toFixed(1)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bottom legend */}
        <div className="px-4 py-3 border-t border-gray-100 flex flex-wrap gap-2">
          {VACATION_OPTIONS.map(opt => (
            <div key={opt.value} className="flex items-center gap-1">
              <span className="w-12 h-3.5 rounded-sm" style={{ background: opt.bg, border: `1px solid ${opt.border}` }} />
              <span className="text-[10px] text-gray-500">{opt.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Pending requests modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowRequestModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-scale-in">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900">Pedidos de Férias Pendentes</h2>
              <button onClick={() => setShowRequestModal(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              {pendingRequests.map(req => {
                const style = VACATION_STYLE[req.type];
                return (
                  <div key={req.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-200">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: style.bg }}>
                      <span className="text-lg">🏖️</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-800">{req.employee_name}</p>
                      <p className="text-xs text-gray-500">{req.start_date} → {req.end_date} ({req.days} dias úteis)</p>
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-medium" style={{ background: style.bg, color: style.text }}>
                        {style.label}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => { approveRequest(req); setShowRequestModal(false); }}
                        className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white text-xs rounded-lg hover:bg-emerald-700">
                        <Check className="w-3 h-3" /> Aprovar
                      </button>
                      <button className="flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-200 text-gray-600 text-xs rounded-lg hover:bg-gray-50">
                        <X className="w-3 h-3" /> Recusar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
