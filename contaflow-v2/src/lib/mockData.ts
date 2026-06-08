import type {
  TreasuryEntry, BankBalance, Employee, AttendanceRecord,
  VacationMap, VacationDay, OvertimeRecord, CostAdjustment,
  GmailInvoice, F3mDonation, DocFolder, Document,
} from "../types";

// ─── Bank balances ────────────────────────────────────────────────────────────
export const mockBankBalances: BankBalance[] = [
  { bank: "Novo Banco", balance: 26239.07, last_updated: "2026-06-07T09:00:00Z" },
  { bank: "Millennium", balance: 50275.19, last_updated: "2026-06-07T09:00:00Z" },
  { bank: "Montepio", balance: 163309.64, last_updated: "2026-06-07T09:00:00Z" },
  { bank: "Caixa Interno", balance: 245.93, last_updated: "2026-06-07T09:00:00Z" },
];

// ─── Treasury entries (Maio 2026) — matching spreadsheet style ───────────────
export const mockTreasuryEntries: TreasuryEntry[] = [
  { id: "t001", org_id: "org1", month: 5, year: 2026, date: "05/05/2026", doc_type: "RG", doc_number: "", launch_type: "Receita", description: "Donativos", reference: "Merchandising", value: 60.00, bank: "Novo Banco", payment_medium: "Numerário", movement_type: "Não depositado", rubric: "Donativos", account_code: "75110", imported_from: "manual", created_at: "2026-05-05T10:00:00Z" },
  { id: "t002", org_id: "org1", month: 5, year: 2026, date: "12/05/2026", doc_type: "RG", doc_number: "", launch_type: "Receita", description: "Donativos", reference: "Donativo", value: 550.00, bank: "Novo Banco", payment_medium: "Transferência", movement_type: "Entrada", rubric: "Donativos", account_code: "75110", imported_from: "f3m", created_at: "2026-05-12T10:00:00Z" },
  { id: "t003", org_id: "org1", month: 5, year: 2026, date: "13/05/2026", doc_type: "RG", doc_number: "", launch_type: "Receita", description: "Donativos", reference: "Donativo Evento", value: 25.00, bank: "Novo Banco", payment_medium: "Numerário", movement_type: "Não depositado", rubric: "Donativos", account_code: "75110", imported_from: "f3m", created_at: "2026-05-13T10:00:00Z" },
  { id: "t004", org_id: "org1", month: 5, year: 2026, date: "07/05/2026", doc_type: "RQ", doc_number: "", launch_type: "Receita", description: "Donativos", reference: "Donativo Evento e Atividade", value: 10.00, bank: "Novo Banco", payment_medium: "Numerário", movement_type: "Não depositado", rubric: "Donativos", account_code: "75110", imported_from: "f3m", created_at: "2026-05-07T10:00:00Z" },
  { id: "t005", org_id: "org1", month: 5, year: 2026, date: "07/05/2026", doc_type: "RQ", doc_number: "", launch_type: "Receita", description: "Quotas", reference: "2026", value: 36.00, bank: "Novo Banco", payment_medium: "Numerário", movement_type: "Não depositado", rubric: "Quotas", account_code: "75120", imported_from: "manual", created_at: "2026-05-07T10:00:00Z" },
  { id: "t006", org_id: "org1", month: 5, year: 2026, date: "11/05/2026", doc_type: "RQ", doc_number: "", launch_type: "Receita", description: "Quotas", reference: "2026", value: 36.00, bank: "Novo Banco", payment_medium: "Numerário", movement_type: "Não depositado", rubric: "Quotas", account_code: "75120", imported_from: "manual", created_at: "2026-05-11T10:00:00Z" },
  { id: "t007", org_id: "org1", month: 5, year: 2026, date: "13/05/2026", doc_type: "RQ", doc_number: "", launch_type: "Receita", description: "Quotas", reference: "2026", value: 36.00, bank: "Novo Banco", payment_medium: "Numerário", movement_type: "Não depositado", rubric: "Quotas", account_code: "75120", imported_from: "manual", created_at: "2026-05-13T10:00:00Z" },
  { id: "t008", org_id: "org1", month: 5, year: 2026, date: "13/05/2026", doc_type: "RQ", doc_number: "", launch_type: "Receita", description: "Donativos", reference: "Donativo Evento e Atividade", value: 10.00, bank: "Montepio", payment_medium: "TPA", movement_type: "Entrada", rubric: "Donativos", account_code: "75110", imported_from: "f3m", created_at: "2026-05-13T10:00:00Z" },
  { id: "t009", org_id: "org1", month: 5, year: 2026, date: "13/05/2026", doc_type: "RQ", doc_number: "", launch_type: "Receita", description: "Donativos", reference: "Donativo Evento e Atividade", value: 10.00, bank: "Montepio", payment_medium: "TPA", movement_type: "Entrada", rubric: "Donativos", account_code: "75110", imported_from: "f3m", created_at: "2026-05-13T10:00:00Z" },
  { id: "t010", org_id: "org1", month: 5, year: 2026, date: "13/05/2026", doc_type: "RQ", doc_number: "", launch_type: "Receita", description: "Donativos", reference: "Donativo Evento e Atividade", value: 10.00, bank: "Novo Banco", payment_medium: "Numerário", movement_type: "Não depositado", rubric: "Donativos", account_code: "75110", imported_from: "f3m", created_at: "2026-05-13T10:00:00Z" },
  { id: "t011", org_id: "org1", month: 5, year: 2026, date: "14/05/2026", doc_type: "Fatura", doc_number: "F001/2026", launch_type: "Receita", description: "Mensalidades", reference: "SAD - Apoio Domiciliário", value: 175.00, bank: "Novo Banco", payment_medium: "Transferência", movement_type: "Entrada", rubric: "SAD - Apoio Domiciliário", account_code: "71100", imported_from: "seniorbiz", created_at: "2026-05-14T10:00:00Z" },
  { id: "t012", org_id: "org1", month: 5, year: 2026, date: "14/05/2026", doc_type: "Fatura", doc_number: "F002/2026", launch_type: "Receita", description: "Mensalidades", reference: "SAD - Apoio Domiciliário", value: 121.50, bank: "Novo Banco", payment_medium: "Transferência", movement_type: "Entrada", rubric: "SAD - Apoio Domiciliário", account_code: "71100", imported_from: "seniorbiz", created_at: "2026-05-14T10:00:00Z" },
  { id: "t013", org_id: "org1", month: 5, year: 2026, date: "17/05/2026", doc_type: "Fatura", doc_number: "F003/2026", launch_type: "Receita", description: "Mensalidades", reference: "SAD - Apoio Domiciliário", value: 405.00, bank: "Montepio", payment_medium: "TPA", movement_type: "Entrada", rubric: "SAD - Apoio Domiciliário", account_code: "71100", imported_from: "seniorbiz", created_at: "2026-05-17T10:00:00Z" },
  { id: "t014", org_id: "org1", month: 5, year: 2026, date: "12/05/2026", doc_type: "Fatura", doc_number: "F004/2026", launch_type: "Receita", description: "Mensalidades", reference: "SAD - Apoio Domiciliário", value: 81.00, bank: "Montepio", payment_medium: "TPA", movement_type: "Entrada", rubric: "SAD - Apoio Domiciliário", account_code: "71100", imported_from: "seniorbiz", created_at: "2026-05-12T10:00:00Z" },
  { id: "t015", org_id: "org1", month: 5, year: 2026, date: "11/05/2026", doc_type: "Fatura", doc_number: "F005/2026", launch_type: "Receita", description: "Mensalidades", reference: "SAD - Apoio Domiciliário", value: 162.00, bank: "Novo Banco", payment_medium: "Transferência", movement_type: "Entrada", rubric: "SAD - Apoio Domiciliário", account_code: "71100", imported_from: "seniorbiz", created_at: "2026-05-11T10:00:00Z" },
  // Expenses
  { id: "t020", org_id: "org1", month: 5, year: 2026, date: "28/05/2026", doc_type: "Fatura", doc_number: "FT2026/0891", launch_type: "Despesa", description: "FSE", reference: "Fornecedor Limpeza", value: 320.00, bank: "Novo Banco", payment_medium: "Transferência", movement_type: "Saída", rubric: "FSE", account_code: "62200", imported_from: "gmail", created_at: "2026-05-28T10:00:00Z" },
  { id: "t021", org_id: "org1", month: 5, year: 2026, date: "31/05/2026", doc_type: "Fatura", doc_number: "FT2026/0234", launch_type: "Despesa", description: "Pessoal", reference: "Processamento Salarial", value: 4850.00, bank: "Novo Banco", payment_medium: "Transferência", movement_type: "Saída", rubric: "Pessoal", account_code: "63100", imported_from: "manual", created_at: "2026-05-31T10:00:00Z" },
  { id: "t022", org_id: "org1", month: 5, year: 2026, date: "05/05/2026", doc_type: "Fatura", doc_number: "FT2026/0112", launch_type: "Despesa", description: "FSE", reference: "Eletricidade EDP", value: 234.50, bank: "Millennium", payment_medium: "Débito Direto", movement_type: "Saída", rubric: "FSE", account_code: "62200", imported_from: "gmail", created_at: "2026-05-05T10:00:00Z" },
];

// ─── Employees ────────────────────────────────────────────────────────────────
export const mockEmployees: Employee[] = [
  { id: "e1", org_id: "org1", type: "colaborador", name: "Mónica Pereira", email: "monica@leoes.pt", nif: "123456001", niss: "11234567890", iban: "PT50003500000000000000001", department: "SAD", position: "Ajudante Lar", contract_type: "sem_termo", contract_start: "2018-01-02", base_salary: 950, status: "ativo", vacation_days_year: 25, vacation_days_previous: 11, created_at: "2018-01-02T00:00:00Z" },
  { id: "e2", org_id: "org1", type: "colaborador", name: "Catarina Correia", email: "catarina@leoes.pt", nif: "123456002", niss: "22345678901", iban: "PT50003500000000000000002", department: "SAD", position: "Ajudante Domiciliária", contract_type: "sem_termo", contract_start: "2019-03-01", base_salary: 950, status: "ativo", vacation_days_year: 25, vacation_days_previous: 0, created_at: "2019-03-01T00:00:00Z" },
  { id: "e3", org_id: "org1", type: "colaborador", name: "Daniela Reis", email: "daniela@leoes.pt", nif: "123456003", niss: "33456789012", iban: "PT50003500000000000000003", department: "SAD", position: "Coordenadora SAD", contract_type: "sem_termo", contract_start: "2017-09-01", base_salary: 1150, status: "ativo", vacation_days_year: 25, vacation_days_previous: 0, created_at: "2017-09-01T00:00:00Z" },
  { id: "e4", org_id: "org1", type: "colaborador", name: "Yara Camargo", email: "yara@leoes.pt", nif: "123456004", niss: "44567890123", iban: "PT50003500000000000000004", department: "SAD", position: "Ajudante Domiciliária", contract_type: "sem_termo", contract_start: "2020-01-06", base_salary: 950, status: "ativo", vacation_days_year: 25, vacation_days_previous: 4, created_at: "2020-01-06T00:00:00Z" },
  { id: "e5", org_id: "org1", type: "colaborador", name: "Renata Ribeiro", email: "renata@leoes.pt", nif: "123456005", niss: "55678901234", iban: "PT50003500000000000000005", department: "Administrativo", position: "Administrativa", contract_type: "sem_termo", contract_start: "2016-05-01", base_salary: 1050, status: "ativo", vacation_days_year: 25, vacation_days_previous: 6, created_at: "2016-05-01T00:00:00Z" },
  { id: "e6", org_id: "org1", type: "colaborador", name: "Athenas Flame", email: "athenas@leoes.pt", nif: "123456006", niss: "66789012345", iban: "PT50003500000000000000006", department: "SAD", position: "Ajudante Domiciliária", contract_type: "sem_termo", contract_start: "2021-02-01", base_salary: 950, status: "ativo", vacation_days_year: 25, vacation_days_previous: 0, created_at: "2021-02-01T00:00:00Z" },
  // Service providers
  { id: "e7", org_id: "org1", type: "prestador_servico", name: "Dr. João Silva", email: "joao.silva@clinica.pt", nif: "234567001", position: "Médico (Consultas)", contract_type: "avenca", contract_start: "2023-01-01", base_salary: 800, status: "ativo", vacation_days_year: 0, vacation_days_previous: 0, created_at: "2023-01-01T00:00:00Z" },
  { id: "e8", org_id: "org1", type: "prestador_servico", name: "Pedro Lopes Informática", email: "pedro@ti.pt", nif: "345678001", position: "Suporte Informático", contract_type: "avenca", contract_start: "2022-06-01", base_salary: 350, status: "ativo", vacation_days_year: 0, vacation_days_previous: 0, created_at: "2022-06-01T00:00:00Z" },
];

// ─── Attendance — Maio 2026 ───────────────────────────────────────────────────
// C=present, TT=teletrabalho, F=falta, FJ=falta justificada, FE=ferias, FM=baixa medica, P=ponte, H=feriado
export const mockAttendanceMay2026: AttendanceRecord[] = [
  {
    id: "att_e1_2026_05", org_id: "org1", employee_id: "e1", month: 5, year: 2026,
    days: [
      {day:1,code:""},{day:2,code:"C"},{day:3,code:"C"},{day:4,code:""},{day:5,code:"C"},
      {day:6,code:"C"},{day:7,code:"C"},{day:8,code:"C"},{day:9,code:"C"},{day:10,code:"C"},
      {day:11,code:""},{day:12,code:""},{day:13,code:"C"},{day:14,code:"C"},{day:15,code:"C"},
      {day:16,code:"C"},{day:17,code:"C"},{day:18,code:""},{day:19,code:""},{day:20,code:"C"},
      {day:21,code:"C"},{day:22,code:"C"},{day:23,code:"C"},{day:24,code:""},{day:25,code:""},{day:26,code:"H"},
      {day:27,code:"C"},{day:28,code:"C"},{day:29,code:"C"},{day:30,code:"C"},{day:31,code:"C"},
    ],
    working_days: 20, days_to_discount: 0, remunerated_days: 20, subsidized_days: 0,
    normal_hours: 140, extra_hours: 0, worked_days: 20, created_at: "2026-06-01T00:00:00Z",
  },
  {
    id: "att_e2_2026_05", org_id: "org1", employee_id: "e2", month: 5, year: 2026,
    days: [
      {day:1,code:""},{day:2,code:"C"},{day:3,code:"C"},{day:4,code:""},{day:5,code:"FJ"},
      {day:6,code:"C"},{day:7,code:"C"},{day:8,code:"C"},{day:9,code:"C"},{day:10,code:"C"},
      {day:11,code:""},{day:12,code:""},{day:13,code:"C"},{day:14,code:"C"},{day:15,code:"C"},
      {day:16,code:"C"},{day:17,code:"C"},{day:18,code:""},{day:19,code:""},{day:20,code:"C"},
      {day:21,code:"C"},{day:22,code:"C"},{day:23,code:"C"},{day:24,code:""},{day:25,code:""},{day:26,code:"H"},
      {day:27,code:"C"},{day:28,code:"C"},{day:29,code:"C"},{day:30,code:"C"},{day:31,code:"C"},
    ],
    working_days: 19, days_to_discount: 1, remunerated_days: 19, subsidized_days: 0,
    normal_hours: 133, extra_hours: 0, worked_days: 19, created_at: "2026-06-01T00:00:00Z",
  },
  {
    id: "att_e3_2026_05", org_id: "org1", employee_id: "e3", month: 5, year: 2026,
    days: [
      {day:1,code:""},{day:2,code:"C"},{day:3,code:"C"},{day:4,code:""},{day:5,code:"C"},
      {day:6,code:"C"},{day:7,code:"TT"},{day:8,code:"TT"},{day:9,code:"C"},{day:10,code:"C"},
      {day:11,code:""},{day:12,code:""},{day:13,code:"C"},{day:14,code:"C"},{day:15,code:"C"},
      {day:16,code:"TT"},{day:17,code:"C"},{day:18,code:""},{day:19,code:""},{day:20,code:"C"},
      {day:21,code:"C"},{day:22,code:"C"},{day:23,code:"C"},{day:24,code:""},{day:25,code:""},{day:26,code:"H"},
      {day:27,code:"C"},{day:28,code:"C"},{day:29,code:"C"},{day:30,code:"C"},{day:31,code:"C"},
    ],
    working_days: 19, days_to_discount: 0, remunerated_days: 20, subsidized_days: 0,
    normal_hours: 140, extra_hours: 0, worked_days: 19, notes: "Sábado 10/05", created_at: "2026-06-01T00:00:00Z",
  },
  {
    id: "att_e4_2026_05", org_id: "org1", employee_id: "e4", month: 5, year: 2026,
    days: [
      {day:1,code:""},{day:2,code:"C"},{day:3,code:"C"},{day:4,code:""},{day:5,code:"C"},
      {day:6,code:"C"},{day:7,code:"C"},{day:8,code:"C"},{day:9,code:"C"},{day:10,code:"C"},
      {day:11,code:""},{day:12,code:""},{day:13,code:"C"},{day:14,code:"C"},{day:15,code:"C"},
      {day:16,code:"C"},{day:17,code:"C"},{day:18,code:""},{day:19,code:""},{day:20,code:"C"},
      {day:21,code:"C"},{day:22,code:"C"},{day:23,code:"C"},{day:24,code:""},{day:25,code:""},{day:26,code:"H"},
      {day:27,code:"C"},{day:28,code:"C"},{day:29,code:"C"},{day:30,code:"C"},{day:31,code:"C"},
    ],
    working_days: 20, days_to_discount: 0, remunerated_days: 20, subsidized_days: 0,
    normal_hours: 140, extra_hours: 0, worked_days: 20, created_at: "2026-06-01T00:00:00Z",
  },
  {
    id: "att_e5_2026_05", org_id: "org1", employee_id: "e5", month: 5, year: 2026,
    days: [
      {day:1,code:""},{day:2,code:"C"},{day:3,code:"C"},{day:4,code:""},{day:5,code:"C"},
      {day:6,code:"C"},{day:7,code:"C"},{day:8,code:"C"},{day:9,code:"C"},{day:10,code:"C"},
      {day:11,code:""},{day:12,code:""},{day:13,code:"C"},{day:14,code:"C"},{day:15,code:"C"},
      {day:16,code:"C"},{day:17,code:"C"},{day:18,code:""},{day:19,code:""},{day:20,code:"C"},
      {day:21,code:"C"},{day:22,code:"C"},{day:23,code:"C"},{day:24,code:""},{day:25,code:""},{day:26,code:"H"},
      {day:27,code:"C"},{day:28,code:"C"},{day:29,code:"C"},{day:30,code:"C"},{day:31,code:"C"},
    ],
    working_days: 20, days_to_discount: 0, remunerated_days: 20, subsidized_days: 0,
    normal_hours: 140, extra_hours: 0, worked_days: 20, created_at: "2026-06-01T00:00:00Z",
  },
  {
    id: "att_e6_2026_05", org_id: "org1", employee_id: "e6", month: 5, year: 2026,
    days: [
      {day:1,code:""},{day:2,code:"C"},{day:3,code:"C"},{day:4,code:""},{day:5,code:"C"},
      {day:6,code:"C"},{day:7,code:"C"},{day:8,code:"C"},{day:9,code:"1/2"},{day:10,code:"C"},
      {day:11,code:""},{day:12,code:""},{day:13,code:"C"},{day:14,code:"C"},{day:15,code:"C"},
      {day:16,code:"C"},{day:17,code:"C"},{day:18,code:""},{day:19,code:""},{day:20,code:"C"},
      {day:21,code:"C"},{day:22,code:"C"},{day:23,code:"C"},{day:24,code:""},{day:25,code:""},{day:26,code:"H"},
      {day:27,code:"C"},{day:28,code:"C"},{day:29,code:"C"},{day:30,code:"C"},{day:31,code:"C"},
    ],
    working_days: 20, days_to_discount: 0, remunerated_days: 19, subsidized_days: 1,
    normal_hours: 136, extra_hours: 0, worked_days: 20, created_at: "2026-06-01T00:00:00Z",
  },
];

// ─── Vacation Map 2026 ────────────────────────────────────────────────────────
export const mockVacationMap2026: VacationMap[] = [
  {
    id: "vm1", org_id: "org1", year: 2026, employee_id: "e1", employee_name: "Mónica Pereira",
    entries: [
      { date: "2026-08-04", type: "ferias_ano_corrente" },
      { date: "2026-08-05", type: "ferias_ano_corrente" },
      { date: "2026-08-06", type: "ferias_ano_corrente" },
      { date: "2026-08-07", type: "ferias_ano_corrente" },
      { date: "2026-08-10", type: "ferias_ano_corrente" },
      { date: "2026-08-11", type: "ferias_ano_corrente" },
      { date: "2026-08-12", type: "ferias_ano_corrente" },
      { date: "2026-08-13", type: "ferias_ano_corrente" },
      { date: "2026-08-14", type: "ferias_ano_corrente" },
      { date: "2026-12-28", type: "ferias_ano_corrente" },
      { date: "2026-12-29", type: "ferias_ano_corrente" },
    ],
    days_entitled_2025: 11, days_entitled_2026: 25, days_taken: 11, days_marked: 21, days_folgas: 4, days_folgas_taken: 4,
  },
  {
    id: "vm2", org_id: "org1", year: 2026, employee_id: "e2", employee_name: "Catarina Correia",
    entries: [
      { date: "2026-07-06", type: "ferias_ano_corrente" },
      { date: "2026-07-07", type: "ferias_ano_corrente" },
      { date: "2026-07-08", type: "ferias_ano_corrente" },
      { date: "2026-07-09", type: "ferias_ano_corrente" },
      { date: "2026-07-10", type: "ferias_ano_corrente" },
    ],
    days_entitled_2025: 0, days_entitled_2026: 25, days_taken: 0, days_marked: 23, days_folgas: 4, days_folgas_taken: 0,
  },
  {
    id: "vm3", org_id: "org1", year: 2026, employee_id: "e3", employee_name: "Daniela Reis",
    entries: [
      { date: "2026-08-17", type: "ferias_ano_corrente" },
      { date: "2026-08-18", type: "ferias_ano_corrente" },
      { date: "2026-08-19", type: "ferias_ano_corrente" },
      { date: "2026-08-20", type: "ferias_ano_corrente" },
      { date: "2026-08-21", type: "ferias_ano_corrente" },
      { date: "2026-12-23", type: "ferias_proximo_ano" },
      { date: "2026-12-24", type: "ferias_proximo_ano" },
      { date: "2026-12-27", type: "ferias_proximo_ano" },
      { date: "2026-12-28", type: "ferias_proximo_ano" },
      { date: "2026-12-29", type: "ferias_proximo_ano" },
    ],
    days_entitled_2025: 0, days_entitled_2026: 25, days_taken: 0, days_marked: 25, days_folgas: 4, days_folgas_taken: 0,
  },
];

// ─── Overtime ─────────────────────────────────────────────────────────────────
export const mockOvertime: OvertimeRecord[] = [
  { id: "ot1", org_id: "org1", employee_id: "e1", employee_name: "Mónica Pereira", month: 1, year: 2026, hours: 3, description: "Evento mensal", approved: true, created_at: "2026-01-31T00:00:00Z" },
  { id: "ot2", org_id: "org1", employee_id: "e2", employee_name: "Catarina Correia", month: 1, year: 2026, hours: 3, approved: true, created_at: "2026-01-31T00:00:00Z" },
  { id: "ot3", org_id: "org1", employee_id: "e6", employee_name: "Athenas Flame", month: 1, year: 2026, hours: 19.5, description: "Projeto especial", approved: true, created_at: "2026-01-31T00:00:00Z" },
  { id: "ot4", org_id: "org1", employee_id: "e6", employee_name: "Athenas Flame", month: 2, year: 2026, hours: 18.5, approved: true, created_at: "2026-02-28T00:00:00Z" },
];

// ─── Cost adjustments ─────────────────────────────────────────────────────────
export const mockCostAdjustments: CostAdjustment[] = [
  { id: "ca1", org_id: "org1", employee_id: "e5", employee_name: "Renata Ribeiro", date: "2026-05-15", type: "deslocacao", amount: 12.40, description: "Deslocação reunião Lisboa", status: "approved", created_at: "2026-05-15T00:00:00Z" },
  { id: "ca2", org_id: "org1", employee_id: "e3", employee_name: "Daniela Reis", date: "2026-05-20", type: "refeicao", amount: 8.50, description: "Almoço trabalho campo", status: "pending", created_at: "2026-05-20T00:00:00Z" },
];

// ─── Gmail mock invoices ──────────────────────────────────────────────────────
export const mockGmailInvoices: GmailInvoice[] = [
  { id: "gm1", from: "faturas@edp.pt", subject: "Fatura EDP Maio 2026 - Ref. 00234567", date: "2026-05-05", supplier: "EDP Comercial", invoice_number: "FT2026/0112", amount: 234.50, due_date: "2026-05-20", status: "imported" },
  { id: "gm2", from: "noreply@vodafone.pt", subject: "Fatura Vodafone Business - Mai/2026", date: "2026-05-03", supplier: "Vodafone Portugal", invoice_number: "VF-2026-05-0089234", amount: 89.90, due_date: "2026-05-18", status: "pending_import" },
  { id: "gm3", from: "contabilidade@limpeza360.pt", subject: "Fatura serviços limpeza - Maio 2026", date: "2026-05-28", supplier: "Limpeza 360 Lda", invoice_number: "FT2026/0891", amount: 320.00, due_date: "2026-06-10", status: "imported" },
  { id: "gm4", from: "faturas@nos.pt", subject: "NOS Empresas — Fatura Maio 2026", date: "2026-05-07", supplier: "NOS Comunicações", invoice_number: "NOS-B-202605-00123", amount: 145.20, due_date: "2026-05-22", status: "pending_import" },
];

// ─── F3M donations ────────────────────────────────────────────────────────────
export const mockF3mDonations: F3mDonation[] = [
  { receipt_number: "RD2026/001", date: "2026-05-02", donor_name: "João Silva", donor_nif: "123456789", amount: 50.00, type: "numerario", imported: true },
  { receipt_number: "RD2026/002", date: "2026-05-08", donor_name: "Maria Costa", donor_nif: "234567890", amount: 100.00, type: "numerario", imported: true },
  { receipt_number: "RD2026/003", date: "2026-05-12", donor_name: "Empresa ABC Lda", donor_nif: "509876543", amount: 500.00, type: "numerario", imported: false },
  { receipt_number: "RD2026/004", date: "2026-05-15", donor_name: "Ana Ferreira", donor_nif: "345678901", amount: 25.00, type: "numerario", imported: false },
  { receipt_number: "RD2026/005", date: "2026-05-22", donor_name: "Pedro Lopes", donor_nif: "456789012", amount: 75.00, type: "prestacao_servico", imported: false },
];

// ─── Document Folders ─────────────────────────────────────────────────────────
export const mockFolders: DocFolder[] = [
  { id: "f1", org_id: "org1", name: "Financeiro", parent_id: null, color: "#10B981", path: [], created_at: "2024-01-01T00:00:00Z" },
  { id: "f2", org_id: "org1", name: "Recursos Humanos", parent_id: null, color: "#8B5CF6", path: [], created_at: "2024-01-01T00:00:00Z" },
  { id: "f3", org_id: "org1", name: "Contratos", parent_id: null, color: "#3B82F6", path: [], created_at: "2024-01-01T00:00:00Z" },
  { id: "f4", org_id: "org1", name: "Legal & Seguros", parent_id: null, color: "#F59E0B", path: [], created_at: "2024-01-01T00:00:00Z" },
  { id: "f5", org_id: "org1", name: "Donativos", parent_id: null, color: "#EF4444", path: [], created_at: "2024-01-01T00:00:00Z" },
  { id: "f6", org_id: "org1", name: "Grupo YOUR", parent_id: null, color: "#06B6D4", path: [], created_at: "2024-01-01T00:00:00Z" },
  // Subfolders
  { id: "f1a", org_id: "org1", name: "2026", parent_id: "f1", color: "#10B981", path: ["f1"], created_at: "2024-01-01T00:00:00Z" },
  { id: "f1b", org_id: "org1", name: "2025", parent_id: "f1", color: "#10B981", path: ["f1"], created_at: "2024-01-01T00:00:00Z" },
  { id: "f1a_jan", org_id: "org1", name: "Janeiro", parent_id: "f1a", color: "#10B981", path: ["f1","f1a"], created_at: "2024-01-01T00:00:00Z" },
  { id: "f1a_fev", org_id: "org1", name: "Fevereiro", parent_id: "f1a", color: "#10B981", path: ["f1","f1a"], created_at: "2024-01-01T00:00:00Z" },
  { id: "f1a_mai", org_id: "org1", name: "Maio", parent_id: "f1a", color: "#10B981", path: ["f1","f1a"], created_at: "2024-01-01T00:00:00Z" },
  { id: "f6a", org_id: "org1", name: "Documentos Mensais 2026", parent_id: "f6", color: "#06B6D4", path: ["f6"], created_at: "2024-01-01T00:00:00Z" },
  { id: "f2a", org_id: "org1", name: "Contratos de Trabalho", parent_id: "f2", color: "#8B5CF6", path: ["f2"], created_at: "2024-01-01T00:00:00Z" },
  { id: "f2b", org_id: "org1", name: "Mapas de Assiduidade", parent_id: "f2", color: "#8B5CF6", path: ["f2"], created_at: "2024-01-01T00:00:00Z" },
];
