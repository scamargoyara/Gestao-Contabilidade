import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Folder, FolderOpen, ChevronRight, Home, Plus, Upload, FileText, Download, Eye, Check, X, Search } from "lucide-react";
import { useAuthStore } from "../../store";
import { mockFolders } from "../../lib/mockData";
import type { DocFolder } from "../../types";
import { cn, formatFileSize, formatDate } from "../../lib/utils";

const MOCK_DOCS = [
  { id: "d1", name: "Mapa_Tesouraria_Mai2026.xlsx", size: 145000, mime: "spreadsheet", date: "2026-06-01", status: "approved", folder_id: "f1a_mai" },
  { id: "d2", name: "Relatorio_Mensal_Mai2026.pdf", size: 890000, mime: "pdf", date: "2026-06-02", status: "pending_review", folder_id: "f1a_mai" },
  { id: "d3", name: "Assiduidade_Mai2026.xlsx", size: 98000, mime: "spreadsheet", date: "2026-06-01", status: "approved", folder_id: "f2b" },
  { id: "d4", name: "Contrato_Monica_Pereira.pdf", size: 450000, mime: "pdf", date: "2018-01-02", status: "approved", folder_id: "f2a" },
  { id: "d5", name: "Fatura_EDP_Mai2026.pdf", size: 234000, mime: "pdf", date: "2026-05-05", status: "approved", folder_id: "f1a_mai" },
  { id: "d6", name: "Recibos_Donativos_F3M_Mai2026.pdf", size: 180000, mime: "pdf", date: "2026-06-01", status: "approved", folder_id: "f5" },
  { id: "d7", name: "Documentos_Junho2026_YOUR.zip", size: 3200000, mime: "zip", date: "2026-06-07", status: "draft", folder_id: "f6a" },
];

const STATUS_STYLE: Record<string, string> = {
  draft: "bg-gray-100 text-gray-500",
  pending_review: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-600",
};
const STATUS_LABELS: Record<string, string> = {
  draft: "Rascunho", pending_review: "Em Revisão", approved: "Aprovado", rejected: "Rejeitado",
};

function getMimeIcon(mime: string) {
  if (mime === "pdf") return { bg: "bg-red-50", color: "text-red-500", label: "PDF" };
  if (mime === "spreadsheet") return { bg: "bg-emerald-50", color: "text-emerald-600", label: "XLS" };
  if (mime === "zip") return { bg: "bg-amber-50", color: "text-amber-600", label: "ZIP" };
  return { bg: "bg-gray-100", color: "text-gray-500", label: "DOC" };
}

export default function DocumentosPastasPage() {
  const { org } = useAuthStore();
  const [folders, setFolders] = useState<DocFolder[]>(mockFolders);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderColor, setNewFolderColor] = useState("#4F46E5");
  const [search, setSearch] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const onDrop = useCallback((files: File[]) => { setDragOver(false); }, []);
  const { getRootProps, getInputProps } = useDropzone({ onDrop, noClick: true });

  // Build breadcrumb
  const getBreadcrumb = (folderId: string | null): DocFolder[] => {
    if (!folderId) return [];
    const folder = folders.find(f => f.id === folderId);
    if (!folder) return [];
    const parents = folder.path.map(id => folders.find(f => f.id === id)).filter(Boolean) as DocFolder[];
    return [...parents, folder];
  };

  const breadcrumb = getBreadcrumb(currentFolderId);

  // Children of current folder
  const childFolders = folders.filter(f => f.parent_id === currentFolderId);
  const currentDocs = MOCK_DOCS.filter(d => d.folder_id === currentFolderId);
  const filteredDocs = currentDocs.filter(d => !search || d.name.toLowerCase().includes(search.toLowerCase()));

  const createFolder = () => {
    if (!newFolderName.trim()) return;
    const parentFolder = currentFolderId ? folders.find(f => f.id === currentFolderId) : null;
    const newFolder: DocFolder = {
      id: `f_${Date.now()}`, org_id: org?.id || "org1",
      name: newFolderName.trim(), parent_id: currentFolderId,
      color: newFolderColor,
      path: parentFolder ? [...parentFolder.path, parentFolder.id] : [],
      created_at: new Date().toISOString(),
    };
    setFolders(prev => [...prev, newFolder]);
    setNewFolderName("");
    setShowNewFolder(false);
  };

  const PALETTE = ["#4F46E5","#10B981","#8B5CF6","#F59E0B","#EF4444","#06B6D4","#EC4899","#374151"];

  return (
    <div className="space-y-4" {...getRootProps()} onDragEnter={() => setDragOver(true)} onDragLeave={() => setDragOver(false)}>
      <input {...getInputProps()} />

      {/* Drag overlay */}
      {dragOver && (
        <div className="fixed inset-0 z-40 bg-brand-600/10 border-4 border-dashed border-brand-500 flex items-center justify-center">
          <div className="text-brand-600 text-center">
            <Upload className="w-12 h-12 mx-auto mb-2 opacity-60" />
            <p className="font-semibold text-lg">Largar ficheiros aqui</p>
            <p className="text-sm opacity-60">para enviar para esta pasta</p>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1 flex-1 min-w-0">
          <button onClick={() => setCurrentFolderId(null)}
            className={cn("flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs transition-colors", !currentFolderId ? "text-gray-800 font-semibold" : "text-gray-400 hover:text-gray-700 hover:bg-gray-100")}>
            <Home className="w-3.5 h-3.5" /> Raiz
          </button>
          {breadcrumb.map(f => (
            <span key={f.id} className="flex items-center gap-1">
              <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
              <button onClick={() => setCurrentFolderId(f.id)}
                className={cn("px-2 py-1.5 rounded-lg text-xs transition-colors", currentFolderId === f.id ? "text-gray-800 font-semibold" : "text-gray-400 hover:text-gray-700 hover:bg-gray-100")}>
                {f.name}
              </button>
            </span>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar docs..."
            className="pl-8 pr-3 py-2 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none w-40" />
        </div>

        <button onClick={() => setShowNewFolder(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 text-xs hover:bg-gray-50">
          <Plus className="w-3.5 h-3.5" /> Nova Pasta
        </button>
        <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-white text-xs font-medium"
          style={{ background: org?.brand_color || "#4F46E5" }}>
          <Upload className="w-3.5 h-3.5" /> Enviar Documento
        </button>
      </div>

      {/* New folder inline form */}
      {showNewFolder && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
          <div className="flex gap-1.5">
            {PALETTE.map(c => (
              <button key={c} onClick={() => setNewFolderColor(c)}
                className={cn("w-5 h-5 rounded-full transition-transform hover:scale-110", newFolderColor === c ? "ring-2 ring-offset-1 ring-gray-400" : "")}
                style={{ background: c }} />
            ))}
          </div>
          <input
            autoFocus value={newFolderName} onChange={e => setNewFolderName(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") createFolder(); if (e.key === "Escape") setShowNewFolder(false); }}
            placeholder="Nome da pasta..."
            className="flex-1 border-b border-gray-200 focus:border-brand-500 outline-none text-sm py-1 bg-transparent"
          />
          <button onClick={createFolder} className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100"><Check className="w-3.5 h-3.5" /></button>
          <button onClick={() => setShowNewFolder(false)} className="p-1.5 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200"><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {/* Folders grid */}
      {childFolders.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-500 mb-3">PASTAS</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {childFolders.map(folder => {
              const docCount = MOCK_DOCS.filter(d => d.folder_id === folder.id).length;
              const subCount = folders.filter(f => f.parent_id === folder.id).length;
              return (
                <button key={folder.id} onClick={() => setCurrentFolderId(folder.id)}
                  className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all group text-left">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: folder.color + "20" }}>
                    <Folder className="w-5 h-5" style={{ color: folder.color }} />
                  </div>
                  <p className="text-xs font-semibold text-gray-800 text-center leading-tight">{folder.name}</p>
                  <p className="text-[10px] text-gray-400">
                    {docCount > 0 ? `${docCount} doc${docCount !== 1 ? "s" : ""}` : ""}
                    {docCount > 0 && subCount > 0 ? " · " : ""}
                    {subCount > 0 ? `${subCount} pasta${subCount !== 1 ? "s" : ""}` : ""}
                    {docCount === 0 && subCount === 0 ? "Vazia" : ""}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Documents */}
      {currentFolderId && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-gray-500">DOCUMENTOS ({filteredDocs.length})</p>
          </div>
          {filteredDocs.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-gray-200 p-10 text-center">
              <Upload className="w-8 h-8 text-gray-200 mx-auto mb-2" />
              <p className="text-sm text-gray-400">Sem documentos nesta pasta</p>
              <p className="text-xs text-gray-300 mt-1">Arraste ficheiros ou clique em "Enviar Documento"</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {["Documento", "Tamanho", "Enviado em", "Estado", ""].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredDocs.map(doc => {
                    const icon = getMimeIcon(doc.mime);
                    return (
                      <tr key={doc.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-[9px] font-bold flex-shrink-0", icon.bg, icon.color)}>
                              {icon.label}
                            </div>
                            <span className="text-xs font-medium text-gray-800">{doc.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-400">{formatFileSize(doc.size)}</td>
                        <td className="px-4 py-3 text-xs text-gray-400">{formatDate(doc.date)}</td>
                        <td className="px-4 py-3"><span className={cn("text-xs px-2 py-0.5 rounded-md font-medium", STATUS_STYLE[doc.status])}>{STATUS_LABELS[doc.status]}</span></td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button className="text-gray-300 hover:text-brand-600 transition-colors"><Eye className="w-4 h-4" /></button>
                            <button className="text-gray-300 hover:text-brand-600 transition-colors"><Download className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Root view — show all top-level */}
      {!currentFolderId && childFolders.length === 0 && (
        <div className="bg-white rounded-xl border border-dashed border-gray-200 p-12 text-center">
          <FolderOpen className="w-10 h-10 text-gray-200 mx-auto mb-2" />
          <p className="text-sm text-gray-400">Nenhuma pasta criada ainda</p>
          <p className="text-xs text-gray-300 mt-1">Clique em "Nova Pasta" para começar a organizar</p>
        </div>
      )}
    </div>
  );
}
