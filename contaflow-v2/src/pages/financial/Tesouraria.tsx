import { useState, useRef } from "react";
import { Plus, Upload, Download, Mail, RefreshCw, Filter, ChevronDown, Paperclip, X, Check, AlertCircle, Building2 } from "lucide-react";
import { useAuthStore, useAppStore } from "../../store";
import { mockTreasuryEntries, mockBankBalances, mockGmailInvoices, mockF3mDonations } from "../../lib/mockData";
import type { TreasuryEntry, BankName, MovementType } from "../../types";
import { formatCurrency, formatDate, MONTHS_PT, cn } from "../../lib/utils";

const MOVEMENT_STYLE: Record<MovementType, string> = {
  "Entrada": "bg-green-100 text-green-800 border-green-200",
  "Saída": "bg-red-50 text-red-700 border-red-200",
  "Não depositado": "bg-red-600 text-white border-red-600",
  "Transferência Interna": "bg-blue-50 text-blue-700 border-blue-200",
};

const BANKS: BankName[] = ["Novo Banco", "Montepio", "Millennium", "Caixa Interno"];

export default function TesourariaPage() {
  const { org } = useAuthStore();
  const { selectedMonth, selectedYear, setMonth } = useAppStore();
  const [entries, setEntries] = useState<TreasuryEntry[]>(mockTreasuryEntries);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showGmailModal, setShowGmailModal] = useState(false);
  const [showF3mModal, setShowF3mModal] = useState(false);
  const [filterBank, setFilterBank] = useState<BankName | "">("");
  const [filterType, setFilterType] = useState<"" | "Receita" | "Despesa">("");
  const [gmailImports, setGmailImports] = useState(mockGmailInvoices);
  const [f3mImports, setF3mImports] = useState(mockF3mDonations);

  const monthEntries = entries.filter(e => e.month === selectedMonth && e.year === selectedYear);
  const filtered = monthEntries
    .filter(e => !filterBank || e.bank === filterBank)
    .filter(e => !filterType || e.launch_type === filterType);

  const totalIncome = monthEntries.filter(e => e.launch_type === "Receita").reduce((s, e) => s + e.value, 0);
  const totalExpense = monthEntries.filter(e => e.launch_type === "Despesa").reduce((s, e) => s + e.value, 0);
  const difference = totalIncome - totalExpense;
  const totalBalance = mockBankBalances.reduce((s, b) => s + b.balance, 0);

  const importGmail = (id: string) => {
    const inv = gmailImports.find(g => g.id === id);
    if (!inv) return;
    const newEntry: TreasuryEntry = {
      id: `t_gm_${id}`, org_id: org?.id || "org1",
      month: selectedMonth, year: selectedYear,
      date: inv.date.split("-").reverse().join("/"),
      doc_type: "Fatura", doc_number: inv.invoice_number || "",
      launch_type: "Despesa", description: "FSE",
      reference: inv.supplier, value: inv.amount || 0,
      bank: "Novo Banco", payment_medium: "Transferência",
      movement_type: "Saída",
      rubric: org?.type === "ipss" ? "FSE" : "FSE",
      imported_from: "gmail",
      created_at: new Date().toISOString(),
    };
    setEntries(prev => [...prev, newEntry]);
    setGmailImports(prev => prev.map(g => g.id === id ? { ...g, status: "imported" } : g));
  };

  const importF3m = (receiptNo: string) => {
    const rec = f3mImports.find(f => f.receipt_number === receiptNo);
    if (!rec) return;
    const newEntry: TreasuryEntry = {
      id: `t_f3m_${receiptNo}`, org_id: org?.id || "org1",
      month: selectedMonth, year: selectedYear,
      date: rec.date.split("-").reverse().join("/"),
      doc_type: "RG", doc_number: rec.receipt_number,
      launch_type: "Receita", description: "Donativos",
      reference: `${rec.donor_name} (${rec.donor_nif})`, value: rec.amount,
      bank: "Novo Banco", payment_medium: rec.type === "prestacao_servico" ? "Transferência" : "Numerário",
      movement_type: rec.type === "prestacao_servico" ? "Entrada" : "Não depositado",
      rubric: "Donativos", account_code: "75110",
      imported_from: "f3m",
      created_at: new Date().toISOString(),
    };
    setEntries(prev => [...prev, newEntry]);
    setF3mImports(prev => prev.map(f => f.receipt_number === receiptNo ? { ...f, imported: true } : f));
  };

  return (
    <div className="space-y-4">
      {/* Month selector */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          {MONTHS_PT.map((m, i) => (
            <button
              key={m}
              onClick={() => setMonth(i + 1)}
              className={cn("px-3 py-2 text-xs font-medium transition-all border-r border-gray-100 last:border-0",
                selectedMonth === i + 1
                  ? "text-white"
                  : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
              )}
              style={selectedMonth === i + 1 ? { background: org?.brand_color || "#4F46E5" } : undefined}
            >
              {m}
            </button>
          ))}
        </div>
        <select
          value={selectedYear}
          onChange={e => useAppStore.getState().setYear(Number(e.target.value))}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-gray-700 focus:outline-none"
        >
          {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Summary header — mirrors spreadsheet */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-emerald-600 text-white rounded-xl p-4">
          <p className="text-xs font-medium opacity-80 mb-1">Total Entrada</p>
          <p className="text-xl font-bold font-display">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="bg-red-500 text-white rounded-xl p-4">
          <p className="text-xs font-medium opacity-80 mb-1">Total Saída</p>
          <p className="text-xl font-bold font-display">{formatCurrency(totalExpense)}</p>
        </div>
        <div className={cn("text-white rounded-xl p-4", difference >= 0 ? "bg-amber-500" : "bg-red-700")}>
          <p className="text-xs font-medium opacity-80 mb-1">Diferença</p>
          <p className="text-xl font-bold font-display">{formatCurrency(difference)}</p>
        </div>
        <div className="bg-yellow-400 text-gray-900 rounded-xl p-4">
          <p className="text-xs font-medium opacity-70 mb-1">Saldo</p>
          <p className="text-xl font-bold font-display">{formatCurrency(totalBalance)}</p>
        </div>
      </div>

      {/* Bank balances */}
      <div className="bg-white border border-gray-100 rounded-xl p-4">
        <p className="text-xs font-semibold text-gray-500 mb-3">SALDOS BANCÁRIOS</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {mockBankBalances.map(b => (
            <div key={b.bank} className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-4 h-4 text-gray-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500">{b.bank}</p>
                <p className="text-sm font-semibold text-gray-900">{formatCurrency(b.balance)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-white text-xs font-medium"
          style={{ background: org?.brand_color || "#4F46E5" }}>
          <Plus className="w-3.5 h-3.5" /> Novo Registo
        </button>
        <button onClick={() => setShowGmailModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 text-xs font-medium hover:bg-gray-50">
          <Mail className="w-3.5 h-3.5 text-red-500" /> Importar Gmail
          {gmailImports.filter(g => g.status === "pending_import").length > 0 && (
            <span className="ml-1 w-4 h-4 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
              {gmailImports.filter(g => g.status === "pending_import").length}
            </span>
          )}
        </button>
        {org?.type === "ipss" && org?.f3m_enabled && (
          <button onClick={() => setShowF3mModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 text-xs font-medium hover:bg-gray-50">
            <Download className="w-3.5 h-3.5 text-blue-500" /> F3M Donativos
            {f3mImports.filter(f => !f.imported).length > 0 && (
              <span className="ml-1 w-4 h-4 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center">
                {f3mImports.filter(f => !f.imported).length}
              </span>
            )}
          </button>
        )}
        <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 text-xs font-medium hover:bg-gray-50">
          <Upload className="w-3.5 h-3.5" /> SeniorBiz
        </button>
        <div className="ml-auto flex items-center gap-2">
          <select value={filterBank} onChange={e => setFilterBank(e.target.value as any)}
            className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs bg-white text-gray-600 focus:outline-none">
            <option value="">Todos os bancos</option>
            {BANKS.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <select value={filterType} onChange={e => setFilterType(e.target.value as any)}
            className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs bg-white text-gray-600 focus:outline-none">
            <option value="">Receita + Despesa</option>
            <option value="Receita">Só Receitas</option>
            <option value="Despesa">Só Despesas</option>
          </select>
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-600 text-xs hover:bg-gray-50">
            <Download className="w-3.5 h-3.5" /> Exportar
          </button>
        </div>
      </div>

      {/* Main table — mirrors spreadsheet */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {["DATA","Nº SÓCIO / ENTIDADE","TIPO DOC","Nº DOCUMENTO","TIPO DE LANÇAMENTO","DESCRIÇÃO","REFERÊNCIA","VALOR (€)","BANCO","MEIO DE MOVIMENTO","TIPO DE MOVIMENTO","RUBRICA","CONTA","ANEXOS"].map(h => (
                  <th key={h} className="text-left px-3 py-2.5 font-semibold text-gray-500 whitespace-nowrap text-[10px] uppercase tracking-wide border-r border-gray-100 last:border-0">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={14} className="text-center py-10 text-gray-400 text-sm">Nenhum registo encontrado</td></tr>
              ) : (
                filtered.map((entry, i) => (
                  <tr key={entry.id} className={cn("border-b border-gray-50 hover:bg-gray-50/80 transition-colors", i % 2 === 0 ? "" : "bg-gray-50/30")}>
                    <td className="px-3 py-2 whitespace-nowrap text-gray-600">{entry.date}</td>
                    <td className="px-3 py-2 text-gray-500">{entry.member_number || ""}</td>
                    <td className="px-3 py-2 font-medium text-gray-700">{entry.doc_type}</td>
                    <td className="px-3 py-2 text-gray-500 font-mono">{entry.doc_number || ""}</td>
                    <td className="px-3 py-2">
                      <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-medium",
                        entry.launch_type === "Receita" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700")}>
                        {entry.launch_type}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-gray-700 max-w-[120px]"><span className="truncate block">{entry.description}</span></td>
                    <td className="px-3 py-2 text-gray-500 max-w-[140px]"><span className="truncate block">{entry.reference}</span></td>
                    <td className="px-3 py-2 font-semibold text-right whitespace-nowrap">
                      <span className={entry.launch_type === "Receita" ? "text-emerald-700" : "text-red-600"}>
                        {formatCurrency(entry.value)}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{entry.bank}</td>
                    <td className="px-3 py-2 text-gray-500 whitespace-nowrap">{entry.payment_medium}</td>
                    <td className="px-3 py-2">
                      <span className={cn("px-2 py-0.5 rounded text-[10px] font-medium border", MOVEMENT_STYLE[entry.movement_type])}>
                        {entry.movement_type}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-gray-500 text-[10px]">{entry.rubric}</td>
                    <td className="px-3 py-2 font-mono text-[10px] text-gray-400">{entry.account_code}</td>
                    <td className="px-3 py-2">
                      <button className="text-gray-300 hover:text-brand-600 transition-colors">
                        <Paperclip className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {filtered.length > 0 && (
              <tfoot>
                <tr className="bg-gray-100 border-t-2 border-gray-200">
                  <td colSpan={7} className="px-3 py-2.5 font-bold text-gray-700 text-xs">TOTAIS</td>
                  <td className="px-3 py-2.5 font-bold text-right text-xs">
                    <div className="text-emerald-700">{formatCurrency(totalIncome)}</div>
                    <div className="text-red-600">{formatCurrency(totalExpense)}</div>
                  </td>
                  <td colSpan={6} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Gmail Import Modal */}
      {showGmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowGmailModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-xl animate-scale-in">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-red-500" />
                <h2 className="text-sm font-semibold text-gray-900">Importar Faturas do Gmail</h2>
              </div>
              <button onClick={() => setShowGmailModal(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-lg p-3 mb-4 text-xs text-amber-700">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span><strong>Modo demonstração:</strong> A integração real com Gmail requer ativação da Gmail API (Google Cloud Console). Aqui mostramos faturas simuladas detetadas.</span>
              </div>
              <div className="space-y-2">
                {gmailImports.map(inv => (
                  <div key={inv.id} className={cn("flex items-center gap-3 p-3 rounded-lg border",
                    inv.status === "imported" ? "border-emerald-200 bg-emerald-50" : "border-gray-200 hover:border-gray-300")}>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800 truncate">{inv.supplier}</p>
                      <p className="text-xs text-gray-400">{inv.invoice_number} · {inv.date} · {formatCurrency(inv.amount || 0)}</p>
                      <p className="text-[10px] text-gray-400 truncate">{inv.from}</p>
                    </div>
                    {inv.status === "imported"
                      ? <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium flex-shrink-0"><Check className="w-3.5 h-3.5" /> Importado</span>
                      : <button onClick={() => importGmail(inv.id)} className="px-3 py-1.5 bg-brand-600 text-white text-xs rounded-lg hover:bg-brand-700 flex-shrink-0">Importar</button>
                    }
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* F3M Import Modal */}
      {showF3mModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowF3mModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-xl animate-scale-in">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Download className="w-4 h-4 text-blue-500" />
                <h2 className="text-sm font-semibold text-gray-900">Importar Recibos F3M</h2>
              </div>
              <button onClick={() => setShowF3mModal(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3 mb-4 text-xs text-blue-700">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span><strong>Recibos de Donativos F3M</strong> — Importação automática. Ativar integração em Configurações → Integrações → F3M.</span>
              </div>
              <div className="space-y-2">
                {f3mImports.map(rec => (
                  <div key={rec.receipt_number} className={cn("flex items-center gap-3 p-3 rounded-lg border",
                    rec.imported ? "border-emerald-200 bg-emerald-50" : "border-gray-200 hover:border-gray-300")}>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800">{rec.donor_name}</p>
                      <p className="text-xs text-gray-400">{rec.receipt_number} · {rec.date} · NIF {rec.donor_nif}</p>
                      <p className="text-xs font-semibold text-emerald-700">{formatCurrency(rec.amount)}</p>
                    </div>
                    {rec.imported
                      ? <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium flex-shrink-0"><Check className="w-3.5 h-3.5" /> Importado</span>
                      : <button onClick={() => importF3m(rec.receipt_number)} className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 flex-shrink-0">Importar</button>
                    }
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Entry Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white">
              <h2 className="text-sm font-semibold text-gray-900">Novo Registo</h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-4">
              {[
                { label: "Data", type: "date", col: 1 },
                { label: "Nº Sócio / Entidade", type: "text", col: 1 },
                { label: "Tipo de Documento", type: "select", options: ["RG","RQ","Fatura","Recibo","NC","ND","Outro"], col: 1 },
                { label: "Nº Documento", type: "text", col: 1 },
                { label: "Tipo de Lançamento", type: "select", options: ["Receita","Despesa","Transferência"], col: 1 },
                { label: "Descrição", type: "select", options: org?.type === "ipss"
                  ? ["Donativos","Quotas","Mensalidades","SAD - Apoio Domiciliário","Eventos","Pessoal","FSE","Outros"]
                  : ["Vendas","Prestação de Serviços","FSE","Gastos com Pessoal","Outros"], col: 1 },
                { label: "Referência", type: "text", col: 2 },
                { label: "Valor (€)", type: "number", col: 1 },
                { label: "Banco", type: "select", options: BANKS, col: 1 },
                { label: "Meio de Movimento", type: "select", options: ["Numerário","Transferência","TPA","Cheque","MB Way","Débito Direto"], col: 1 },
                { label: "Tipo de Movimento", type: "select", options: ["Entrada","Saída","Não depositado","Transferência Interna"], col: 1 },
              ].map(f => (
                <div key={f.label} className={f.col === 2 ? "col-span-2" : ""}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                  {f.type === "select" ? (
                    <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500">
                      {f.options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input type={f.type} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500" />
                  )}
                </div>
              ))}
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Anexos (faturas, recibos)</label>
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center text-xs text-gray-400 cursor-pointer hover:border-gray-300">
                  <Paperclip className="w-4 h-4 mx-auto mb-1" />
                  Arrastar ficheiros ou clicar para selecionar (PDF, imagem)
                </div>
              </div>
              <div className="col-span-2 flex justify-end gap-2 pt-2">
                <button onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm hover:bg-gray-50">Cancelar</button>
                <button onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ background: org?.brand_color || "#4F46E5" }}>Guardar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
