import { useState } from "react";
import { Plus, Download, ChevronDown, Check, X as XIcon, Info } from "lucide-react";
import { useAuthStore, useAppStore } from "../../store";
import { mockAttendanceMay2026, mockEmployees } from "../../lib/mockData";
import type { AttendanceCode, AttendanceRecord, AttendanceDay } from "../../types";
import { MONTHS_PT, cn, getDaysInMonth } from "../../lib/utils";

// Colour map — matches spreadsheet legend
const CODE_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  "C":   { bg: "#FFFFFF", text: "#1F2937", label: "Presente" },
  "TT":  { bg: "#FEF9C3", text: "#713F12", label: "Teletrabalho" },
  "F":   { bg: "#FEE2E2", text: "#991B1B", label: "Falta Injustificada" },
  "FJ":  { bg: "#FED7AA", text: "#92400E", label: "Falta Justificada" },
  "FE":  { bg: "#BBF7D0", text: "#14532D", label: "Férias" },
  "FA":  { bg: "#FBCFE8", text: "#831843", label: "Férias Aulas" },
  "FM":  { bg: "#FED7AA", text: "#7C2D12", label: "Baixa Médica" },
  "P":   { bg: "#E0F2FE", text: "#0C4A6E", label: "Ponte" },
  "H":   { bg: "#E5E7EB", text: "#374151", label: "Feriado" },
  "1/2": { bg: "#DDD6FE", text: "#4C1D95", label: "½ Dia" },
  "J":   { bg: "#D1FAE5", text: "#064E3B", label: "Jogo" },
  "PO":  { bg: "#FCE7F3", text: "#831843", label: "Porto" },
  "LM":  { bg: "#FCE7F3", text: "#9D174D", label: "Lic. Maternidade" },
  "":    { bg: "#F9FAFB", text: "#9CA3AF", label: "—" },
};

const WEEKEND_STYLE = { bg: "#F3F4F6", text: "#9CA3AF" };

export default function AssidulidadePage() {
  const { org } = useAuthStore();
  const { selectedMonth, selectedYear, setMonth } = useAppStore();
  const [records, setRecords] = useState<AttendanceRecord[]>(mockAttendanceMay2026);
  const [editing, setEditing] = useState<{ empId: string; day: number } | null>(null);
  const [showLegend, setShowLegend] = useState(false);

  const year = selectedYear;
  const month = selectedMonth;
  const daysInMonth = getDaysInMonth(year, month);

  // Get day of week (0=Sun, 6=Sat)
  const getDayOfWeek = (day: number) => new Date(year, month - 1, day).getDay();
  const isWeekend = (day: number) => { const d = getDayOfWeek(day); return d === 0 || d === 6; };

  const dayNames = ["D","S","T","Q","Q","S","S"];

  const employeeNames: Record<string, string> = Object.fromEntries(mockEmployees.map(e => [e.id, e.name]));

  const getRecord = (empId: string) => records.find(r => r.employee_id === empId && r.month === month && r.year === year);

  const getCode = (empId: string, day: number): AttendanceCode => {
    const rec = getRecord(empId);
    if (!rec) return "";
    return rec.days[day - 1]?.code || "";
  };

  const setCode = (empId: string, day: number, code: AttendanceCode) => {
    setRecords(prev => prev.map(r => {
      if (r.employee_id !== empId || r.month !== month || r.year !== year) return r;
      const newDays = [...r.days];
      newDays[day - 1] = { ...newDays[day - 1], code };
      return { ...r, days: newDays };
    }));
    setEditing(null);
  };

  const CODE_OPTIONS: AttendanceCode[] = ["C","TT","F","FJ","FE","FA","FM","P","H","1/2","J","LM",""];

  const colWidth = `${Math.max(24, Math.floor(800 / daysInMonth))}px`;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          {MONTHS_PT.map((m, i) => (
            <button key={m} onClick={() => setMonth(i + 1)}
              className={cn("px-3 py-2 text-xs font-medium transition-all border-r border-gray-100 last:border-0",
                selectedMonth === i + 1 ? "text-white" : "text-gray-500 hover:bg-gray-50")}
              style={selectedMonth === i + 1 ? { background: org?.brand_color || "#4F46E5" } : undefined}>
              {m}
            </button>
          ))}
        </div>
        <button onClick={() => setShowLegend(!showLegend)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-200 text-gray-600 text-xs hover:bg-gray-50">
          <Info className="w-3.5 h-3.5" /> Legenda
        </button>
        <div className="ml-auto flex gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-200 text-gray-600 text-xs hover:bg-gray-50">
            <Download className="w-3.5 h-3.5" /> Exportar
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-white text-xs"
            style={{ background: org?.brand_color || "#4F46E5" }}>
            <Check className="w-3.5 h-3.5" /> Validar Mês
          </button>
        </div>
      </div>

      {/* Legend */}
      {showLegend && (
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <p className="text-xs font-semibold text-gray-600 mb-3">LEGENDA</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(CODE_STYLE).filter(([k]) => k !== "").map(([code, style]) => (
              <div key={code} className="flex items-center gap-1.5">
                <span className="w-7 h-5 rounded text-center text-[10px] font-bold flex items-center justify-center border"
                  style={{ background: style.bg, color: style.text }}>
                  {code || "—"}
                </span>
                <span className="text-xs text-gray-500">{style.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Attendance grid */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Title bar */}
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-800 uppercase tracking-wide">
              {org?.name || "LEÕES DE PORTUGAL"} — MAPA DE ASSIDUIDADE
            </p>
            <p className="text-xs text-gray-400">{MONTHS_PT[month - 1].toUpperCase()} {year}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="border-collapse text-[10px]" style={{ minWidth: "900px" }}>
            <thead>
              {/* Day numbers row */}
              <tr>
                <th className="sticky left-0 bg-gray-50 border border-gray-200 px-3 py-1.5 text-left text-[10px] font-semibold text-gray-600 min-w-[130px] z-10">
                  Funcionário
                </th>
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => (
                  <th key={day} style={{ width: colWidth, minWidth: colWidth, maxWidth: colWidth,
                    background: isWeekend(day) ? WEEKEND_STYLE.bg : "#F9FAFB" }}
                    className="border border-gray-200 text-center py-1 font-bold text-gray-600">
                    {day}
                  </th>
                ))}
                <th className="border border-gray-200 px-2 py-1 text-[10px] font-semibold text-gray-600 whitespace-nowrap bg-gray-50">Dias Trab.</th>
                <th className="border border-gray-200 px-2 py-1 text-[10px] font-semibold text-gray-600 whitespace-nowrap bg-gray-50">Desc.</th>
                <th className="border border-gray-200 px-2 py-1 text-[10px] font-semibold text-gray-600 whitespace-nowrap bg-gray-50">Remun.</th>
                <th className="border border-gray-200 px-2 py-1 text-[10px] font-semibold text-gray-600 whitespace-nowrap bg-gray-50">Subs.</th>
                <th className="border border-gray-200 px-2 py-1 text-[10px] font-semibold text-gray-600 whitespace-nowrap bg-gray-50 bg-yellow-50">H.Normal</th>
                <th className="border border-gray-200 px-2 py-1 text-[10px] font-semibold text-gray-600 whitespace-nowrap bg-gray-50">H.Suplem.</th>
                <th className="border border-gray-200 px-2 py-1 text-[10px] font-semibold text-gray-600 whitespace-nowrap bg-gray-50">Dias Trab</th>
              </tr>
              {/* Day of week row */}
              <tr>
                <th className="sticky left-0 bg-gray-50 border border-gray-200 z-10" />
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => (
                  <th key={day} style={{ background: isWeekend(day) ? "#E5E7EB" : "#F9FAFB" }}
                    className="border border-gray-200 text-center text-[9px] text-gray-400 py-0.5">
                    {dayNames[getDayOfWeek(day)]}
                  </th>
                ))}
                <th colSpan={7} className="border border-gray-200" />
              </tr>
            </thead>
            <tbody>
              {mockEmployees.filter(e => e.org_id === "org1" && e.type === "colaborador").map(emp => {
                const rec = getRecord(emp.id);
                return (
                  <tr key={emp.id} className="hover:bg-amber-50/30">
                    <td className="sticky left-0 bg-white border border-gray-200 px-3 py-1 font-medium text-gray-800 z-10 whitespace-nowrap">
                      {emp.name}
                    </td>
                    {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                      const code = getCode(emp.id, day);
                      const style = CODE_STYLE[code] || CODE_STYLE[""];
                      const isEdit = editing?.empId === emp.id && editing?.day === day;
                      return (
                        <td key={day}
                          style={{
                            background: isWeekend(day) ? WEEKEND_STYLE.bg : style.bg,
                            color: isWeekend(day) ? WEEKEND_STYLE.text : style.text,
                            width: colWidth, minWidth: colWidth, maxWidth: colWidth,
                          }}
                          className="border border-gray-200 text-center relative cursor-pointer hover:opacity-80"
                          onClick={() => !isWeekend(day) && setEditing({ empId: emp.id, day })}
                        >
                          {isEdit ? (
                            <div className="absolute z-20 top-full left-1/2 -translate-x-1/2 bg-white border border-gray-200 rounded-lg shadow-xl p-1.5 flex flex-wrap gap-1 w-40 mt-0.5"
                              onClick={e => e.stopPropagation()}>
                              {CODE_OPTIONS.map(c => (
                                <button key={c || "clear"} onClick={() => setCode(emp.id, day, c)}
                                  className="w-8 h-6 rounded text-[10px] font-bold flex items-center justify-center hover:opacity-80 transition-opacity"
                                  style={{ background: CODE_STYLE[c]?.bg || "#F9FAFB", color: CODE_STYLE[c]?.text || "#9CA3AF" }}>
                                  {c || "×"}
                                </button>
                              ))}
                            </div>
                          ) : null}
                          <span className="text-[10px] font-bold">{code}</span>
                        </td>
                      );
                    })}
                    <td className="border border-gray-200 text-center font-semibold text-gray-700">{rec?.working_days || 0}</td>
                    <td className="border border-gray-200 text-center text-gray-500">{rec?.days_to_discount || 0}</td>
                    <td className="border border-gray-200 text-center text-gray-500">{rec?.remunerated_days || 0}</td>
                    <td className="border border-gray-200 text-center text-gray-500">{rec?.subsidized_days || ""}</td>
                    <td className="border border-gray-200 text-center font-semibold text-gray-700 bg-yellow-50">{rec?.normal_hours || 0}</td>
                    <td className="border border-gray-200 text-center text-gray-500">{rec?.extra_hours || ""}</td>
                    <td className="border border-gray-200 text-center font-semibold text-gray-700">{rec?.worked_days || 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-gray-400 text-center">Clica em qualquer célula (dia útil) para alterar o código de presença</p>
    </div>
  );
}
