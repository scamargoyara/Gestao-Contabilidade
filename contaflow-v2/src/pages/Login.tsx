import { useState } from "react";
import { useAuthStore } from "../store";
import type { OrgType } from "../types";

const DEMO_ACCOUNTS = [
  { email: "admin@demo.pt", password: "demo123", label: "Administrador IPSS", type: "ipss" as OrgType },
  { email: "conta@demo.pt", password: "demo123", label: "Contabilista IPSS", type: "ipss" as OrgType },
  { email: "rh@demo.pt", password: "demo123", label: "RH (Empresa)", type: "empresa" as OrgType },
];

export default function LoginPage() {
  const { loginWithOrg } = useAuthStore();
  const [step, setStep] = useState<"org" | "login">("org");
  const [orgType, setOrgType] = useState<OrgType | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleOrgSelect = (type: OrgType) => {
    setOrgType(type);
    setStep("login");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgType) return;
    setLoading(true);
    setError("");
    const result = await loginWithOrg(email, password, orgType);
    if (!result.ok) setError(result.error || "Erro ao autenticar");
    setLoading(false);
  };

  const quickLogin = async (acc: typeof DEMO_ACCOUNTS[0]) => {
    setLoading(true);
    await loginWithOrg(acc.email, acc.password, acc.type);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0A0E1A] flex items-center justify-center p-4">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)",
        backgroundSize: "40px 40px"
      }} />

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <span className="text-white font-display font-bold text-xl tracking-tight">ContaFlow</span>
          </div>
          <p className="text-white/40 text-sm">Sistema de Gestão Empresarial</p>
        </div>

        {step === "org" ? (
          /* ── Step 1: Choose org type ── */
          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-6">
            <h2 className="text-white font-display font-semibold text-lg text-center mb-1">Bem-vindo</h2>
            <p className="text-white/50 text-sm text-center mb-6">Seleciona o tipo de organização</p>

            <div className="space-y-3">
              <button
                onClick={() => handleOrgSelect("ipss")}
                className="w-full flex items-center gap-4 p-4 rounded-xl border border-white/10 hover:border-white/25 hover:bg-white/[0.06] transition-all text-left group"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">🏛️</span>
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">IPSS / OSFL</p>
                  <p className="text-white/40 text-xs mt-0.5">Instituição Particular de Solidariedade Social, Associação, Fundação</p>
                </div>
                <svg className="w-4 h-4 text-white/30 group-hover:text-white/60 ml-auto flex-shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <button
                onClick={() => handleOrgSelect("empresa")}
                className="w-full flex items-center gap-4 p-4 rounded-xl border border-white/10 hover:border-white/25 hover:bg-white/[0.06] transition-all text-left group"
              >
                <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">🏢</span>
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">Empresa</p>
                  <p className="text-white/40 text-xs mt-0.5">Empresa comercial, prestação de serviços, comércio</p>
                </div>
                <svg className="w-4 h-4 text-white/30 group-hover:text-white/60 ml-auto flex-shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Quick demo logins */}
            <div className="mt-5 pt-4 border-t border-white/10">
              <p className="text-white/30 text-xs text-center mb-3">Contas de demonstração</p>
              <div className="space-y-1.5">
                {DEMO_ACCOUNTS.map(acc => (
                  <button
                    key={acc.email}
                    onClick={() => quickLogin(acc)}
                    disabled={loading}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs">{acc.type === "ipss" ? "🏛️" : "🏢"}</span>
                      <span className="text-white/60 text-xs">{acc.label}</span>
                    </div>
                    <span className="text-white/30 text-xs font-mono">{acc.email}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* ── Step 2: Login form ── */
          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-6">
            <button onClick={() => setStep("org")} className="flex items-center gap-1 text-white/40 hover:text-white/70 text-xs mb-5 transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              {orgType === "ipss" ? "IPSS / OSFL" : "Empresa"}
            </button>

            <h2 className="text-white font-display font-semibold text-lg mb-1">Entrar</h2>
            <p className="text-white/40 text-sm mb-6">
              {orgType === "ipss" ? "🏛️ Modo IPSS ativo" : "🏢 Modo Empresa ativo"}
            </p>

            {error && (
              <div className="mb-4 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">{error}</div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-white/60 text-xs font-medium mb-1.5">Email</label>
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="email@empresa.pt" required
                  className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-brand-500/60 focus:bg-white/[0.08] transition-all"
                />
              </div>
              <div>
                <label className="block text-white/60 text-xs font-medium mb-1.5">Password</label>
                <input
                  type="password" value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" required
                  className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-brand-500/60 focus:bg-white/[0.08] transition-all"
                />
              </div>
              <button
                type="submit" disabled={loading}
                className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-all disabled:opacity-50 mt-2"
              >
                {loading ? "A entrar..." : "Entrar"}
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-white/10 text-center">
              <p className="text-white/25 text-xs">Demo: admin@demo.pt / demo123</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
