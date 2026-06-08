// ─── Organisation Mode ───────────────────────────────────────────────────────
export type OrgType = "ipss" | "empresa";

export interface Organisation {
  id: string;
  name: string;
  nif: string;
  type: OrgType;
  address?: string;
  city?: string;
  email?: string;
  phone?: string;
  logo?: string;
  brand_color: string;
  // IPSS-specific
  ipss_number?: string;
  f3m_enabled?: boolean;
  seniorbiz_enabled?: boolean;
  grupo_your_enabled?: boolean;
  // Empresa-specific
  cae?: string;
  accounting_software?: string;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "accountant" | "hr_manager" | "employee" | "viewer";
  org_id: string;
  org_type: OrgType;
  avatar?: string;
}

// ─── Financial ────────────────────────────────────────────────────────────────
export type BankName = "Novo Banco" | "Montepio" | "Millennium" | "Caixa Interno";
export type MovementType = "Entrada" | "Saída" | "Não depositado" | "Transferência Interna";
export type DocumentType = "RG" | "RQ" | "Fatura" | "Recibo" | "NC" | "ND" | "Outro";
export type LaunchType = "Receita" | "Despesa" | "Transferência";
export type PaymentMedium = "Numerário" | "Transferência" | "TPA" | "Cheque" | "MB Way" | "Débito Direto";

// IPSS Rubrics
export type IpssRubric =
  | "Donativos" | "Quotas" | "Mensalidades" | "SAD - Apoio Domiciliário"
  | "ATL" | "Creche" | "Pré-Escolar" | "Centro de Dia" | "Lar"
  | "Subsídios / Candidaturas" | "Eventos" | "Outros Rendimentos"
  | "Pessoal" | "FSE" | "Encargos Financeiros" | "Amortizações" | "Outros Gastos";

// Empresa Rubrics
export type EmpresaRubric =
  | "Vendas" | "Prestação de Serviços" | "Outros Rendimentos"
  | "CMVMC" | "FSE" | "Gastos com Pessoal" | "Amortizações"
  | "Encargos Financeiros" | "Impostos" | "Outros Gastos";

export interface TreasuryEntry {
  id: string;
  org_id: string;
  month: number; // 1–12
  year: number;
  date: string; // DD/MM/YYYY
  member_number?: string; // Nº Sócio / Entidade
  doc_type: DocumentType;
  doc_number?: string;
  launch_type: LaunchType;
  description: string; // Tipo de Lançamento (Donativos, Quotas, etc.)
  reference?: string;
  value: number;
  bank: BankName;
  payment_medium: PaymentMedium;
  movement_type: MovementType;
  rubric?: IpssRubric | EmpresaRubric;
  account_code?: string; // e.g. "75110" SNC account
  attachments?: string[]; // file paths
  imported_from?: "f3m" | "seniorbiz" | "manual" | "gmail";
  created_at: string;
}

export interface BankBalance {
  bank: BankName;
  balance: number;
  last_updated: string;
}

export interface MonthlyFinancialSummary {
  month: number;
  year: number;
  total_income: number;
  total_expense: number;
  difference: number;
  balance: number;
  bank_balances: BankBalance[];
}

// ─── Documents ────────────────────────────────────────────────────────────────
export type DocStatus = "draft" | "pending_review" | "approved" | "rejected" | "published";
export type DocCategory = "financial" | "contracts" | "hr" | "legal" | "insurance" | "administrative" | "donativo" | "other";

export interface DocFolder {
  id: string;
  org_id: string;
  name: string;
  parent_id: string | null; // null = root
  color: string;
  icon?: string;
  path: string[]; // breadcrumb ids
  created_at: string;
}

export interface Document {
  id: string;
  org_id: string;
  folder_id: string | null;
  name: string;
  original_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  category: DocCategory;
  status: DocStatus;
  version: number;
  tags: string[];
  description?: string;
  uploaded_by: string;
  approved_by?: string;
  review_notes?: string;
  month?: number; // for monthly filing
  year?: number;
  created_at: string;
  updated_at: string;
}

// ─── HR ───────────────────────────────────────────────────────────────────────
export type EmployeeType = "colaborador" | "prestador_servico";
export type ContractType = "sem_termo" | "com_termo" | "part_time" | "avenca" | "voluntario";
export type EmployeeStatus = "ativo" | "inativo" | "ferias" | "baixa" | "cessado";

export interface Employee {
  id: string;
  org_id: string;
  type: EmployeeType;
  name: string;
  email: string;
  phone?: string;
  nif: string;
  niss?: string;
  iban?: string;
  department?: string;
  position: string;
  contract_type: ContractType;
  contract_start: string;
  contract_end?: string;
  base_salary: number;
  status: EmployeeStatus;
  vacation_days_year: number; // entitled per year (e.g. 25)
  vacation_days_previous: number; // carried over
  avatar?: string;
  notes?: string;
  created_at: string;
}

// Attendance types — matches the spreadsheet legend
export type AttendanceCode =
  | "C"   // Presente
  | "TT"  // Teletrabalho
  | "F"   // Falta injustificada
  | "FJ"  // Falta justificada
  | "FE"  // Férias
  | "FA"  // Férias aulas
  | "FM"  // Falta médica / Baixa médica
  | "P"   // Ponte
  | "H"   // Feriado
  | "1/2" // Meio dia
  | "J"   // Jogo
  | "PO"  // Porto
  | "LM"  // Licença maternidade
  | ""    // Não aplicável / Folga semanal

export interface AttendanceDay {
  day: number; // 1–31
  code: AttendanceCode;
  hours?: number;
  notes?: string;
}

export interface AttendanceRecord {
  id: string;
  org_id: string;
  employee_id: string;
  month: number;
  year: number;
  days: AttendanceDay[]; // array of 31 slots
  working_days: number;
  days_to_discount: number; // Dias a descontar
  remunerated_days: number; // Dias Remunerados
  subsidized_days: number; // Subs.
  normal_hours: number;
  extra_hours: number;
  worked_days: number; // Dias Trabalho
  notes?: string;
  created_at: string;
}

// Vacation types — matches map colours
export type VacationType =
  | "ferias_ano_anterior"  // red/dark
  | "ferias_ano_corrente"  // green
  | "ferias_proximo_ano"   // blue
  | "teletrabalho"         // yellow
  | "baixa_medica"         // orange
  | "folga"                // light blue
  | "folga_ano_anterior"   // purple
  | "falta_injustificada"  // dark red
  | "ferias_aulas"         // pink
  | "ponte"                // teal
  | "licenca_maternidade"  // light pink

export interface VacationDay {
  date: string; // ISO date
  type: VacationType;
  half_day?: boolean;
  notes?: string;
}

export interface VacationRequest {
  id: string;
  org_id: string;
  employee_id: string;
  employee_name: string;
  start_date: string;
  end_date: string;
  days: number;
  type: VacationType;
  status: "pending" | "approved" | "rejected" | "cancelled";
  notes?: string;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
}

export interface VacationMap {
  id: string;
  org_id: string;
  year: number;
  employee_id: string;
  employee_name: string;
  // For each employee: days marked per month
  entries: VacationDay[];
  // Summary per employee
  days_entitled_2025: number;
  days_entitled_2026: number;
  days_taken: number;
  days_marked: number;
  days_folgas: number;
  days_folgas_taken: number;
}

export interface OvertimeRecord {
  id: string;
  org_id: string;
  employee_id: string;
  employee_name: string;
  month: number;
  year: number;
  hours: number;
  description?: string;
  approved: boolean;
  created_at: string;
}

export interface CostAdjustment {
  id: string;
  org_id: string;
  employee_id: string;
  employee_name: string;
  date: string;
  type: "deslocacao" | "refeicao" | "alojamento" | "combustivel" | "outro";
  amount: number;
  description: string;
  receipt_path?: string;
  status: "pending" | "approved" | "rejected" | "paid";
  created_at: string;
}

// ─── Integrations ─────────────────────────────────────────────────────────────
export interface GmailInvoice {
  id: string;
  from: string;
  subject: string;
  date: string;
  supplier: string;
  invoice_number?: string;
  amount?: number;
  due_date?: string;
  pdf_attachment?: string;
  status: "pending_import" | "imported" | "ignored";
}

export interface F3mDonation {
  receipt_number: string;
  date: string;
  donor_name: string;
  donor_nif: string;
  amount: number;
  type: "numerario" | "especie" | "prestacao_servico";
  imported: boolean;
}

// ─── Notifications ────────────────────────────────────────────────────────────
export interface AppNotification {
  id: string;
  type: "info" | "warning" | "success" | "error";
  title: string;
  message: string;
  read: boolean;
  action_url?: string;
  created_at: string;
}
