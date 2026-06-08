import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, Download, Eye, Check, X, Search, Filter, AlertCircle, Paperclip } from "lucide-react";
import { useAuthStore, useAppStore } from "../../store";
import { cn, formatFileSize, formatDate, MONTHS_PT } from "../../lib/utils";

const MOCK_ALL_DOCS = [
  { id: "d1", name: "Mapa_Tesouraria_Mai2026.xlsx", size: 145000, mime: "spreadsheet", date: "2026-06-01", status: "approved", category: "financial", month: 5, year: 2026 },
  { id: "d2", name: "Relatorio_Mensal_Mai2026.pdf", size: 890000, mime: "pdf", date: "2026-06-02", status: "pending_review", category: "financial", month: 5, year: 2026 },
  { id: "d3", name: "Assiduidade_Mai2026.xlsx", size: 98000, mime: "spreadsheet", date: "2026-06-01", status: "approved", category: "hr", month: 5, year: 2026 },
  { id: "d4", name: "Contrato_Monica_Pereira.pdf", size: 450000, mime: "pdf", date: "2018-01-02", status: "approved", category: "hr", month: null, year: null },
  { id: "d5", name: "Fatura_EDP_Mai2026.pdf", size: 234000, mime: "pdf", date: "2026-05-05", status: "approved", category: "financial", month: 5, year: 2026 },
  { id: "d6", name: "Recibos_Donativos_F3M_Mai2026.pdf", size: 180000, mime: "pdf", date: "2026-06-01", status: "approved", category: "donativo", month: 5, year: 2026 },
  { id: "d7", name: "Policia_Seguro_Multiriscos_2026.pdf", size: 512000, mime: "pdf", date: "2026-01-15", status: "approved", category: "legal", month: null, year: null },
  { id: "d8", name: "Ata_Reuniao_Direcao_Jun2026.docx", size: 78000, mime: "docx", date: "2026-06-05", status: "pending_review", category: "administrative", month: 6, year: 2026 },
  { id: "d9", name: "Declaracao_IRC_2025.pdf", size: 340000, mime: "pdf", date: "2026-05-31", status: "approved", category: "financial", month: null, year: 2025 },
  { id: "d10", name: "Mapa_Ferias_2026.xlsx", size: 112000, mime: "spreadsheet", date: "2026-01-10", status: "approved", category: "hr", month: null, year: 2026 },
];

const CATEGORY_MAP: Record<string, { label: string; color: string }> = {
  financial: { label: "Financeiro", color: "bg-emerald-50 text-emerald-700" },
  hr: { label: "RH", color: "bg-violet-50 text-violet-700" },
  contracts: { label: "Contratos", color: "bg-blue-50 text-blue-700" },
  legal: { label: "Legal", color: "bg-amber-50 text-amber-700" },
  donativo: { label: "Donativos", color: "bg-red-50 text-red-600" },
  administrative: { label: "Administrativo", color: "bg-gray-100 text-gray-600" },
};

const STATUS_STYLE: Record<string, string> = {
  draft: "bg-gray-100 text-gray-500",
  pending_review: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-600",
};
const STATUS_LABELS: Record<string, string> = {
  draft: "Rascunho", pending_review: "Em Revisão", approved: "Aprovado", rejected: "Rejeitado",
};

function MimeIcon({ mime }: { mime: string }) {
  const map: Record<string, { bg: string; label: string }> = {
    pdf: { bg: "bg-red-100 text-red-500", label: "PDF" },
    spreadsheet: { bg: "bg-emerald-100 text-emerald-600", label: "XLS" },
    docx: { bg: "bg-blue-100 text-blue-600", label: "DOC" },
    zip: { bg: "bg-amber-100 text-amber-600", label: "ZIP" },
  };
  const s = map[mime] || { bg: "bg-gray-100 text-gray-500", label: "..." };
  return <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-[9px] font-bold flex-shrink-0", s.bg)}>{s.label}</div>;
}

// ═══ ALL DOCUMENTS ════════════════════════════════════════════════════════════
export function TodosDocumentosPage() {
  const { org } = useAuthStore();
  const { selectedMonth, selectedYear } = useAppStore();
  const brand = org?.brand_color || "#4F46E5";
  const [docs, setDocs] = useState(MOCK_ALL_DOCS);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const onDrop = useCallback((files: File[]) => setUploadedFiles(p => [...p, ...files]), []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const filtered = docs.filter(d => {
    if (search && !d.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus && d.status !== filterStatus) return false;
    if (filterCat && d.category !== filterCat) return false;
    return true;
  });

  const pending = docs.filter(d => d.status === "pending_review");

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Documentos", value: docs.length },
          { label: "Em Revisão", value: pending.length, warn: pending.length > 0 },
          { label: "Aprovados", value: docs.filter(d => d.status === "approved").length },
          { label: "Este Mês", value: docs.filter(d => d.month === selectedMonth && d.year === selectedYear).length },
        ].map(k => (
          <div key={k.label} className="bg-white rounded-xl border border-gray-100 p-4">
            <p className="text-xs text-gray-500 mb-1">{k.label}</p>
            <p className={cn("text-2xl font-bold font-display", k.warn && k.value > 0 ? "text-amber-600" : "text-gray-900")}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar..."
            className="pl-8 pr-3 py-2 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none w-44" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-200 rounded-lg px-2 py-2 text-xs bg-white text-gray-600 focus:outline-none">
          <option value="">Todos os estados</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
          className="border border-gray-200 rounded-lg px-2 py-2 text-xs bg-white text-gray-600 focus:outline-none">
          <option value="">Todas as categorias</option>
          {Object.entries(CATEGORY_MAP).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <div className="ml-auto flex gap-2">
          <button onClick={() => setShowUpload(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-white text-xs font-medium" style={{ background: brand }}>
            <Upload className="w-3.5 h-3.5" /> Enviar Documento
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {["Documento", "Categoria", "Mês/Ano", "Tamanho", "Data envio", "Estado", "Ações"].map(h => (
                <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(doc => (
              <tr key={doc.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <MimeIcon mime={doc.mime} />
                    <span className="text-xs font-medium text-gray-800 max-w-[220px] truncate">{doc.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={cn("text-[10px] px-2 py-0.5 rounded-md font-medium", CATEGORY_MAP[doc.category]?.color || "bg-gray-100 text-gray-500")}>
                    {CATEGORY_MAP[doc.category]?.label || doc.category}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-gray-400">
                  {doc.month ? `${MONTHS_PT[doc.month - 1]} ${doc.year}` : doc.year ? String(doc.year) : "—"}
                </td>
                <td className="px-4 py-3 text-xs text-gray-400">{formatFileSize(doc.size)}</td>
                <td className="px-4 py-3 text-xs text-gray-400">{formatDate(doc.date)}</td>
                <td className="px-4 py-3"><span className={cn("text-xs px-2 py-0.5 rounded-md font-medium", STATUS_STYLE[doc.status])}>{STATUS_LABELS[doc.status]}</span></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <button className="text-gray-300 hover:text-brand-600 transition-colors"><Eye className="w-4 h-4" /></button>
                    <button className="text-gray-300 hover:text-brand-600 transition-colors"><Download className="w-4 h-4" /></button>
                    {doc.status === "pending_review" && (
                      <>
                        <button onClick={() => setDocs(p => p.map(d => d.id === doc.id ? { ...d, status: "approved" } : d))}
                          className="text-gray-300 hover:text-emerald-600 transition-colors"><Check className="w-4 h-4" /></button>
                        <button onClick={() => setDocs(p => p.map(d => d.id === doc.id ? { ...d, status: "rejected" } : d))}
                          className="text-gray-300 hover:text-red-500 transition-colors"><X className="w-4 h-4" /></button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Upload modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowUpload(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-scale-in">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900">Enviar Documento</h2>
              <button onClick={() => setShowUpload(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div {...getRootProps()} className={cn("border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors",
                isDragActive ? "border-brand-500 bg-brand-50" : "border-gray-200 hover:border-gray-300")}>
                <input {...getInputProps()} />
                <Upload className="w-7 h-7 text-gray-200 mx-auto mb-2" />
                <p className="text-sm text-gray-500">{isDragActive ? "Largar aqui..." : "Arrastar ou clicar para selecionar"}</p>
                <p className="text-xs text-gray-300 mt-1">PDF, DOCX, XLSX, imagens — máx. 50MB</p>
              </div>
              {uploadedFiles.length > 0 && (
                <div className="space-y-1.5">
                  {uploadedFiles.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                      <FileText className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-xs text-gray-700 flex-1 truncate">{f.name}</span>
                      <span className="text-xs text-gray-400">{formatFileSize(f.size)}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Categoria</label>
                  <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    {Object.entries(CATEGORY_MAP).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Mês (se aplicável)</label>
                  <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    <option value="">Sem mês</option>
                    {MONTHS_PT.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Workflow de Aprovação</label>
                <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="none">Sem workflow (aprovação direta)</option>
                  <option value="simple">Aprovação simples (1 aprovador)</option>
                  <option value="double">Aprovação dupla (2 aprovadores)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => { setShowUpload(false); setUploadedFiles([]); }}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm hover:bg-gray-50">Cancelar</button>
                <button onClick={() => { setShowUpload(false); setUploadedFiles([]); }}
                  className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ background: brand }}>
                  Enviar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══ WORKFLOW ════════════════════════════════════════════════════════════════
export function WorkflowPage() {
  const { org } = useAuthStore();
  const brand = org?.brand_color || "#4F46E5";
  const [docs, setDocs] = useState(MOCK_ALL_DOCS);

  const approve = (id: string) => setDocs(p => p.map(d => d.id === id ? { ...d, status: "approved" } : d));
  const reject = (id: string) => setDocs(p => p.map(d => d.id === id ? { ...d, status: "rejected" } : d));

  const columns = [
    { title: "Rascunho", status: "draft", bg: "bg-gray-50", border: "border-gray-200" },
    { title: "Em Revisão", status: "pending_review", bg: "bg-amber-50", border: "border-amber-200" },
    { title: "Aprovado", status: "approved", bg: "bg-emerald-50", border: "border-emerald-200" },
    { title: "Rejeitado", status: "rejected", bg: "bg-red-50", border: "border-red-200" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-4">
        {columns.map(col => {
          const colDocs = docs.filter(d => d.status === col.status);
          return (
            <div key={col.status} className={cn("rounded-xl border p-3", col.bg, col.border)}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-gray-700">{col.title}</p>
                <span className="w-5 h-5 rounded-full bg-white border border-gray-200 text-[10px] flex items-center justify-center font-semibold text-gray-500">{colDocs.length}</span>
              </div>
              <div className="space-y-2">
                {colDocs.length === 0 ? (
                  <p className="text-[10px] text-gray-300 text-center py-4">Sem documentos</p>
                ) : (
                  colDocs.map(doc => (
                    <div key={doc.id} className="bg-white rounded-lg border border-gray-100 p-2.5 hover:shadow-sm transition-shadow">
                      <div className="flex items-start gap-2 mb-2">
                        <MimeIcon mime={doc.mime} />
                        <p className="text-[10px] font-medium text-gray-700 leading-tight">{doc.name}</p>
                      </div>
                      <p className="text-[9px] text-gray-400 mb-1.5">{CATEGORY_MAP[doc.category]?.label} · {formatDate(doc.date)}</p>
                      {col.status === "pending_review" && (
                        <div className="flex gap-1.5">
                          <button onClick={() => approve(doc.id)}
                            className="flex-1 py-1 bg-emerald-600 text-white text-[10px] rounded font-medium hover:bg-emerald-700">✓ Aprovar</button>
                          <button onClick={() => reject(doc.id)}
                            className="flex-1 py-1 bg-white border border-gray-200 text-gray-600 text-[10px] rounded hover:bg-gray-50">✕</button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
