import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser, Organisation, OrgType, AppNotification } from "../types";

// ─── Mock users ───────────────────────────────────────────────────────────────
export const MOCK_USERS: (AuthUser & { password: string })[] = [
  {
    id: "u1", name: "Administrador", email: "admin@demo.pt", password: "demo123",
    role: "admin", org_id: "org1", org_type: "ipss",
  },
  {
    id: "u2", name: "Contabilista", email: "conta@demo.pt", password: "demo123",
    role: "accountant", org_id: "org1", org_type: "ipss",
  },
  {
    id: "u3", name: "RH Manager", email: "rh@demo.pt", password: "demo123",
    role: "hr_manager", org_id: "org2", org_type: "empresa",
  },
];

// ─── Mock orgs ────────────────────────────────────────────────────────────────
export const MOCK_ORGS: Organisation[] = [
  {
    id: "org1", name: "Leões de Portugal", nif: "500123456", type: "ipss",
    brand_color: "#C8A84B", city: "Lisboa",
    ipss_number: "IPSS/2024/001", f3m_enabled: true, seniorbiz_enabled: true, grupo_your_enabled: true,
  },
  {
    id: "org2", name: "Empresa Demo Lda", nif: "509876543", type: "empresa",
    brand_color: "#4F46E5", city: "Porto",
    cae: "62010", accounting_software: "Primavera",
  },
];

interface AuthStore {
  user: AuthUser | null;
  org: Organisation | null;
  isAuthenticated: boolean;
  useSupabase: boolean;
  // Actions
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginWithOrg: (email: string, password: string, orgType: OrgType) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  setOrg: (org: Organisation) => void;
  toggleSupabase: (val: boolean) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      org: null,
      isAuthenticated: false,
      useSupabase: false,

      login: async (email, password) => {
        const found = MOCK_USERS.find(u => u.email === email && u.password === password);
        if (!found) return { ok: false, error: "Email ou password incorretos" };
        const { password: _pw, ...user } = found;
        const org = MOCK_ORGS.find(o => o.id === user.org_id) || MOCK_ORGS[0];
        set({ user, org, isAuthenticated: true });
        return { ok: true };
      },

      loginWithOrg: async (email, password, orgType) => {
        const found = MOCK_USERS.find(u => u.email === email && u.password === password);
        if (!found) return { ok: false, error: "Email ou password incorretos" };
        // Find or assign org of requested type
        let org = MOCK_ORGS.find(o => o.type === orgType);
        if (!org) org = MOCK_ORGS[0];
        const { password: _pw, ...user } = found;
        const updatedUser = { ...user, org_id: org.id, org_type: orgType };
        set({ user: updatedUser, org, isAuthenticated: true });
        return { ok: true };
      },

      logout: () => set({ user: null, org: null, isAuthenticated: false }),
      setOrg: (org) => set({ org }),
      toggleSupabase: (val) => set({ useSupabase: val }),
    }),
    { name: "contaflow-auth", partialize: (s) => ({ user: s.user, org: s.org, isAuthenticated: s.isAuthenticated }) }
  )
);

// ─── App UI Store ─────────────────────────────────────────────────────────────
interface AppStore {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  selectedMonth: number;
  selectedYear: number;
  setMonth: (m: number) => void;
  setYear: (y: number) => void;
  notifications: AppNotification[];
  addNotification: (n: Omit<AppNotification, "id" | "created_at" | "read">) => void;
  markAllRead: () => void;
  unreadCount: () => number;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      toggleSidebar: () => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      selectedMonth: new Date().getMonth() + 1,
      selectedYear: new Date().getFullYear(),
      setMonth: (m) => set({ selectedMonth: m }),
      setYear: (y) => set({ selectedYear: y }),
      notifications: [
        { id: "n1", type: "warning", title: "F3M — 3 recibos por importar", message: "Maio 2026 tem recibos de donativos pendentes", read: false, created_at: new Date().toISOString() },
        { id: "n2", type: "info", title: "Grupo YOUR — entrega Junho", message: "Prazo de entrega: 15/06/2026", read: false, created_at: new Date().toISOString() },
        { id: "n3", type: "success", title: "Mapa de assiduidade aprovado", message: "Maio 2026 validado", read: true, created_at: new Date().toISOString() },
      ],
      addNotification: (n) => set(s => ({
        notifications: [{ ...n, id: String(Date.now()), created_at: new Date().toISOString(), read: false }, ...s.notifications]
      })),
      markAllRead: () => set(s => ({ notifications: s.notifications.map(n => ({ ...n, read: true })) })),
      unreadCount: () => get().notifications.filter(n => !n.read).length,
    }),
    { name: "contaflow-app", partialize: (s) => ({ sidebarCollapsed: s.sidebarCollapsed, selectedMonth: s.selectedMonth, selectedYear: s.selectedYear }) }
  )
);
