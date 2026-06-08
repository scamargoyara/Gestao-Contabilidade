import { BrowserRouter, Routes, Route, Navigate, NavLink, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { useAuthStore, useAppStore } from "./store";
import LoginPage from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import TesourariaPage from "./pages/financial/Tesouraria";
import CashFlowPage from "./pages/financial/CashFlow";
import ColaboradoresPage from "./pages/hr/Colaboradores";
import AssidulidadePage from "./pages/hr/Assiduidade";
import MapaFeriasPage from "./pages/hr/MapaFerias";
import { BancoHorasPage, AjudasCustoPage } from "./pages/hr/HorasCustos";
import DocumentosPastasPage from "./pages/documents/Pastas";
import IntegracoesPage from "./pages/Integrations";
import ConfiguracoesPage from "./pages/Settings";
import { TodosDocumentosPage, WorkflowPage } from "./pages/documents/AllDocs";
import { cn, hexToHsl } from "./lib/utils";
import {
  LayoutDashboard, Wallet, FolderOpen, Users, Settings, Plug,
  ChevronLeft, Bell, Building2, LogOut, ChevronDown,
  FileText, CreditCard, BarChart2, CalendarDays, Clock, Receipt,
  UserCheck, UserSquare2,
} from "lucide-react";

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 300000, retry: 1 } } });

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-3">
          <BarChart2 className="w-6 h-6 text-gray-300" />
        </div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-xs text-gray-300 mt-1">Página em construção</p>
      </div>
    </div>
  );
}

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/" },
  { id: "financial", label: "Financeira", icon: Wallet, path: "/financeira",
    children: [
      { label: "Mapa Tesouraria", path: "/financeira/tesouraria" },
      { label: "Cash Flow", path: "/financeira/cashflow" },
      { label: "Pagamentos", path: "/financeira/pagamentos" },
      { label: "SAFT / e-Fatura", path: "/financeira/saft" },
      { label: "Reconciliação", path: "/financeira/reconciliacao" },
      { label: "SEPA", path: "/financeira/sepa" },
    ],
  },
  { id: "documents", label: "Documentos", icon: FolderOpen, path: "/documentos",
    children: [
      { label: "Todos os Docs", path: "/documentos/todos" },
      { label: "Pastas", path: "/documentos/pastas" },
      { label: "Pendentes", path: "/documentos/pendentes" },
      { label: "Workflow", path: "/documentos/workflow" },
    ],
  },
  { id: "hr", label: "Recursos Humanos", icon: Users, path: "/rh",
    children: [
      { label: "Colaboradores", path: "/rh/colaboradores" },
      { label: "Prestadores", path: "/rh/prestadores" },
      { label: "Assiduidade", path: "/rh/assiduidade" },
      { label: "Mapa de Férias", path: "/rh/ferias" },
      { label: "Banco de Horas", path: "/rh/horas" },
      { label: "Ajudas de Custo", path: "/rh/custos" },
    ],
  },
  { id: "integrations", label: "Integrações", icon: Plug, path: "/integracoes" },
  { id: "settings", label: "Configurações", icon: Settings, path: "/configuracoes" },
];

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/financeira/tesouraria": "Mapa de Tesouraria",
  "/financeira/cashflow": "Cash Flow",
  "/financeira/pagamentos": "Pagamentos",
  "/financeira/saft": "SAFT / e-Fatura",
  "/financeira/reconciliacao": "Reconciliação Bancária",
  "/financeira/sepa": "Pagamentos SEPA",
  "/documentos/todos": "Todos os Documentos",
  "/documentos/pastas": "Pastas",
  "/documentos/pendentes": "Documentos Pendentes",
  "/documentos/workflow": "Workflow",
  "/rh/colaboradores": "Colaboradores",
  "/rh/prestadores": "Prestadores de Serviço",
  "/rh/assiduidade": "Mapa de Assiduidade",
  "/rh/ferias": "Mapa de Férias",
  "/rh/horas": "Banco de Horas",
  "/rh/custos": "Ajudas de Custo",
  "/integracoes": "Integrações",
  "/configuracoes": "Configurações",
};

function Sidebar() {
  const { user, org, logout } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar, notifications } = useAppStore();
  const location = useLocation();
  const [expanded, setExpanded] = useState(["financial", "documents", "hr"]);
  const unread = notifications.filter(n => !n.read).length;
  const brand = org?.brand_color || "#4F46E5";
  const toggle = (id: string) => setExpanded(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  return (
    <aside className={cn("flex flex-col h-screen flex-shrink-0 transition-all duration-300", sidebarCollapsed ? "w-14" : "w-52")}
      style={{ background: "linear-gradient(180deg,#0D1117 0%,#0F172A 100%)" }}>
      <div className="flex items-center gap-2.5 px-3.5 py-4 border-b border-white/5 min-h-[56px]">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: brand }}>
          <Building2 className="w-3.5 h-3.5 text-white" />
        </div>
        {!sidebarCollapsed && (
          <div className="overflow-hidden">
            <p className="text-white font-semibold text-xs leading-tight truncate">{org?.name || "ContaFlow"}</p>
            <p className="text-white/35 text-[10px]">{org?.type === "ipss" ? "🏛️ IPSS" : "🏢 Empresa"}</p>
          </div>
        )}
      </div>
      <nav className="flex-1 px-1.5 py-2 overflow-y-auto scrollbar-thin space-y-0.5">
        {NAV.map(item => {
          const Icon = item.icon;
          const isGroupActive = item.children ? item.children.some(c => location.pathname === c.path) : location.pathname === item.path;
          const hasChildren = !!item.children?.length;
          const isExpanded = expanded.includes(item.id);
          return (
            <div key={item.id}>
              {hasChildren ? (
                <button onClick={() => toggle(item.id)}
                  className={cn("w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all",
                    isGroupActive ? "text-white" : "text-white/40 hover:text-white/70 hover:bg-white/5")}
                  style={isGroupActive ? { background: brand + "28" } : undefined}>
                  <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                  {!sidebarCollapsed && <><span className="flex-1 text-left">{item.label}</span><ChevronDown className={cn("w-3 h-3 transition-transform", isExpanded && "rotate-180")} /></>}
                </button>
              ) : (
                <NavLink to={item.path} end
                  className={({ isActive }) => cn("flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all",
                    isActive ? "text-white" : "text-white/40 hover:text-white/70 hover:bg-white/5")}
                  style={({ isActive }) => isActive ? { background: brand } : undefined}>
                  <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                  {!sidebarCollapsed && item.label}
                </NavLink>
              )}
              {hasChildren && !sidebarCollapsed && isExpanded && (
                <div className="ml-6 mt-0.5 space-y-0.5 pl-2 border-l border-white/5">
                  {item.children!.map(child => (
                    <NavLink key={child.path} to={child.path}
                      className={({ isActive }) => cn("block px-2 py-1 rounded-md text-[11px] transition-all",
                        isActive ? "text-white font-medium" : "text-white/35 hover:text-white/65")}>
                      {child.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="border-t border-white/5 p-2 space-y-0.5">
        <div className="flex items-center gap-2 px-2.5 py-1.5">
          <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0" style={{ background: brand }}>
            {user?.name.slice(0, 2).toUpperCase()}
          </div>
          {!sidebarCollapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-white/60 text-[11px] font-medium truncate">{user?.name}</p>
                <p className="text-white/25 text-[10px] truncate">{user?.role}</p>
              </div>
              <button onClick={logout} className="text-white/20 hover:text-white/50 transition-colors" title="Sair">
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
        {unread > 0 && !sidebarCollapsed && (
          <div className="flex items-center gap-2 px-2.5 py-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span className="text-white/40 text-[10px]">{unread} notificações</span>
          </div>
        )}
        <button onClick={toggleSidebar} className="w-full flex items-center justify-center py-1 text-white/15 hover:text-white/40 transition-colors">
          <ChevronLeft className={cn("w-3.5 h-3.5 transition-transform", sidebarCollapsed && "rotate-180")} />
        </button>
      </div>
    </aside>
  );
}

function Topbar() {
  const { org } = useAuthStore();
  const { notifications, markAllRead } = useAppStore();
  const location = useLocation();
  const [showNotif, setShowNotif] = useState(false);
  const unread = notifications.filter(n => !n.read).length;
  const brand = org?.brand_color || "#4F46E5";
  const title = PAGE_TITLES[location.pathname] || "ContaFlow";

  // Apply brand color to CSS vars
  const hsl = hexToHsl(brand);
  document.documentElement.style.setProperty("--brand-hsl", hsl);

  return (
    <header className="h-[52px] bg-white border-b border-gray-100 flex items-center gap-3 px-5 flex-shrink-0 z-10">
      <div className="flex-1">
        <h1 className="text-sm font-semibold text-gray-900">{title}</h1>
        {org?.type === "ipss" && location.pathname.startsWith("/financeira") && (
          <p className="text-[10px] text-amber-600 font-medium">🏛️ Rubricas IPSS ativas</p>
        )}
      </div>
      <div className="relative">
        <button onClick={() => { setShowNotif(!showNotif); markAllRead(); }}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-50 relative">
          <Bell className="w-4 h-4" />
          {unread > 0 && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full" style={{ background: brand }} />}
        </button>
        {showNotif && (
          <div className="absolute right-0 top-10 w-72 bg-white rounded-xl border border-gray-100 shadow-xl z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex justify-between">
              <span className="text-xs font-semibold text-gray-900">Notificações</span>
              <button onClick={() => setShowNotif(false)} className="text-xs text-gray-400 hover:text-gray-600">Fechar</button>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {notifications.map(n => (
                <div key={n.id} className={cn("px-4 py-3 border-b border-gray-50 hover:bg-gray-50", !n.read && "bg-blue-50/30")}>
                  <div className="flex items-start gap-2">
                    <div className={cn("w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0",
                      n.type === "warning" ? "bg-amber-400" : n.type === "error" ? "bg-red-400" : n.type === "success" ? "bg-emerald-400" : "bg-blue-400")} />
                    <div>
                      <p className="text-xs font-medium text-gray-800">{n.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="p-5 max-w-[1600px] mx-auto animate-fade-in">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const { isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter><LoginPage /></BrowserRouter>
    </QueryClientProvider>
  );
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            {/* Financial */}
            <Route path="/financeira" element={<Navigate to="/financeira/tesouraria" replace />} />
            <Route path="/financeira/tesouraria" element={<TesourariaPage />} />
            <Route path="/financeira/cashflow" element={<CashFlowPage />} />
            <Route path="/financeira/pagamentos" element={<PlaceholderPage title="Pagamentos" />} />
            <Route path="/financeira/saft" element={<PlaceholderPage title="SAFT / e-Fatura" />} />
            <Route path="/financeira/reconciliacao" element={<PlaceholderPage title="Reconciliação Bancária" />} />
            <Route path="/financeira/sepa" element={<PlaceholderPage title="SEPA" />} />
            {/* Documents */}
            <Route path="/documentos" element={<Navigate to="/documentos/pastas" replace />} />
            <Route path="/documentos/pastas" element={<DocumentosPastasPage />} />
            <Route path="/documentos/todos" element={<TodosDocumentosPage />} />
            <Route path="/documentos/pendentes" element={<TodosDocumentosPage />} />
            <Route path="/documentos/workflow" element={<WorkflowPage />} />
            {/* HR */}
            <Route path="/rh" element={<Navigate to="/rh/colaboradores" replace />} />
            <Route path="/rh/colaboradores" element={<ColaboradoresPage />} />
            <Route path="/rh/prestadores" element={<ColaboradoresPage />} />
            <Route path="/rh/assiduidade" element={<AssidulidadePage />} />
            <Route path="/rh/ferias" element={<MapaFeriasPage />} />
            <Route path="/rh/horas" element={<BancoHorasPage />} />
            <Route path="/rh/custos" element={<AjudasCustoPage />} />
            {/* Other */}
            <Route path="/integracoes" element={<IntegracoesPage />} />
            <Route path="/configuracoes" element={<ConfiguracoesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
