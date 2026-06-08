-- ═══════════════════════════════════════════════════════════════════════════
-- ContaFlow v2 — Supabase Database Schema
-- Suporte IPSS e Empresa com Row Level Security
-- Executar em: Supabase → SQL Editor → Run
-- ═══════════════════════════════════════════════════════════════════════════

create extension if not exists "uuid-ossp";

-- ─── ORGANISATIONS ────────────────────────────────────────────────────────────
create table if not exists organisations (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  nif text,
  type text not null default 'empresa' check (type in ('ipss', 'empresa')),
  address text, city text, postal_code text, country text default 'PT',
  phone text, email text, logo text,
  brand_color text default '#4F46E5',
  plan text default 'starter' check (plan in ('starter', 'pro', 'enterprise')),
  -- IPSS fields
  ipss_number text,
  f3m_enabled boolean default false,
  seniorbiz_enabled boolean default false,
  grupo_your_enabled boolean default false,
  -- Empresa fields
  cae text,
  accounting_software text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── USER PROFILES ────────────────────────────────────────────────────────────
create table if not exists user_profiles (
  id uuid primary key references auth.users on delete cascade,
  org_id uuid references organisations(id),
  name text not null,
  email text not null,
  role text default 'viewer' check (role in ('admin','accountant','hr_manager','employee','viewer')),
  department text, avatar text,
  created_at timestamptz default now()
);

-- ─── TREASURY ENTRIES ─────────────────────────────────────────────────────────
-- Main financial map — matches spreadsheet columns
create table if not exists treasury_entries (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade,
  month integer not null check (month between 1 and 12),
  year integer not null,
  entry_date date not null,
  member_number text,        -- Nº Sócio / Entidade
  doc_type text,             -- RG, RQ, Fatura, Recibo...
  doc_number text,
  launch_type text check (launch_type in ('Receita','Despesa','Transferência')),
  description text,          -- Tipo lançamento (Donativos, Quotas, SAD...)
  reference text,
  value numeric(12,2) not null,
  bank text check (bank in ('Novo Banco','Montepio','Millennium','Caixa Interno')),
  payment_medium text,       -- Numerário, Transferência, TPA...
  movement_type text,        -- Entrada, Saída, Não depositado...
  rubric text,               -- Rubrica contabilística
  account_code text,         -- Código conta SNC/POC
  attachments text[],        -- Caminhos de ficheiros
  imported_from text,        -- f3m, seniorbiz, gmail, manual
  created_by uuid references user_profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── DOCUMENT FOLDERS ─────────────────────────────────────────────────────────
create table if not exists document_folders (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade,
  name text not null,
  parent_id uuid references document_folders(id),
  color text default '#4F46E5',
  icon text,
  path uuid[] default '{}',
  created_at timestamptz default now()
);

-- ─── DOCUMENTS ────────────────────────────────────────────────────────────────
create table if not exists documents (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade,
  folder_id uuid references document_folders(id),
  name text not null,
  original_name text,
  file_path text,
  file_size bigint,
  mime_type text,
  category text,
  status text default 'draft' check (status in ('draft','pending_review','approved','rejected','published')),
  version integer default 1,
  tags text[] default '{}',
  description text,
  month integer,
  year integer,
  uploaded_by uuid references user_profiles(id),
  approved_by uuid references user_profiles(id),
  review_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── WORKFLOW STEPS ───────────────────────────────────────────────────────────
create table if not exists workflow_steps (
  id uuid primary key default uuid_generate_v4(),
  document_id uuid references documents(id) on delete cascade,
  step_type text,
  assigned_to uuid references user_profiles(id),
  completed_by uuid references user_profiles(id),
  status text default 'pending',
  notes text,
  completed_at timestamptz,
  created_at timestamptz default now()
);

-- ─── EMPLOYEES ────────────────────────────────────────────────────────────────
create table if not exists employees (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade,
  user_id uuid references user_profiles(id),
  type text default 'colaborador' check (type in ('colaborador','prestador_servico')),
  name text not null, email text, phone text,
  nif text not null, niss text, iban text,
  department text, position text,
  contract_type text check (contract_type in ('sem_termo','com_termo','part_time','avenca','voluntario')),
  contract_start date not null,
  contract_end date,
  base_salary numeric(10,2) default 0,
  status text default 'ativo' check (status in ('ativo','inativo','ferias','baixa','cessado')),
  vacation_days_year integer default 25,
  vacation_days_previous integer default 0,
  notes text, avatar text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── ATTENDANCE RECORDS ───────────────────────────────────────────────────────
create table if not exists attendance_records (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade,
  employee_id uuid references employees(id) on delete cascade,
  month integer not null,
  year integer not null,
  days jsonb not null default '[]',  -- array of {day, code, hours, notes}
  working_days numeric default 0,
  days_to_discount numeric default 0,
  remunerated_days numeric default 0,
  subsidized_days numeric default 0,
  normal_hours numeric default 0,
  extra_hours numeric default 0,
  worked_days numeric default 0,
  notes text, validated boolean default false,
  validated_by uuid references user_profiles(id),
  created_at timestamptz default now(),
  unique(org_id, employee_id, month, year)
);

-- ─── VACATION ENTRIES ─────────────────────────────────────────────────────────
create table if not exists vacation_entries (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade,
  employee_id uuid references employees(id) on delete cascade,
  year integer not null,
  entry_date date not null,
  vacation_type text not null,
  half_day boolean default false,
  notes text,
  request_id uuid,
  created_at timestamptz default now()
);

-- ─── VACATION REQUESTS ────────────────────────────────────────────────────────
create table if not exists vacation_requests (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade,
  employee_id uuid references employees(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  days integer not null,
  vacation_type text not null,
  status text default 'pending' check (status in ('pending','approved','rejected','cancelled')),
  notes text,
  approved_by uuid references user_profiles(id),
  approved_at timestamptz,
  created_at timestamptz default now()
);

-- ─── OVERTIME RECORDS ─────────────────────────────────────────────────────────
create table if not exists overtime_records (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade,
  employee_id uuid references employees(id) on delete cascade,
  month integer not null, year integer not null,
  hours numeric(5,2) not null,
  description text,
  approved boolean default false,
  approved_by uuid references user_profiles(id),
  created_at timestamptz default now()
);

-- ─── COST ADJUSTMENTS ─────────────────────────────────────────────────────────
create table if not exists cost_adjustments (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade,
  employee_id uuid references employees(id) on delete cascade,
  adj_date date not null,
  type text check (type in ('deslocacao','refeicao','alojamento','combustivel','outro')),
  amount numeric(10,2) not null,
  description text,
  receipt_document_id uuid references documents(id),
  status text default 'pending' check (status in ('pending','approved','rejected','paid')),
  approved_by uuid references user_profiles(id),
  created_at timestamptz default now()
);

-- ─── INTEGRATION CONFIGS ──────────────────────────────────────────────────────
create table if not exists integration_configs (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade,
  provider text not null,
  is_enabled boolean default false,
  credentials jsonb default '{}',  -- store encrypted or use env vars
  settings jsonb default '{}',
  last_sync timestamptz,
  created_at timestamptz default now(),
  unique(org_id, provider)
);

-- ─── ROW LEVEL SECURITY ───────────────────────────────────────────────────────
alter table organisations enable row level security;
alter table user_profiles enable row level security;
alter table treasury_entries enable row level security;
alter table document_folders enable row level security;
alter table documents enable row level security;
alter table workflow_steps enable row level security;
alter table employees enable row level security;
alter table attendance_records enable row level security;
alter table vacation_entries enable row level security;
alter table vacation_requests enable row level security;
alter table overtime_records enable row level security;
alter table cost_adjustments enable row level security;
alter table integration_configs enable row level security;

-- Helper function: get current user's org_id
create or replace function get_my_org_id()
returns uuid language sql stable as $$
  select org_id from user_profiles where id = auth.uid()
$$;

-- Apply isolation policy to all tables with org_id
do $$ declare t text; begin
  foreach t in array array[
    'treasury_entries','document_folders','documents','employees',
    'attendance_records','vacation_entries','vacation_requests',
    'overtime_records','cost_adjustments','integration_configs'
  ] loop
    execute format(
      'create policy "org_isolation" on %I using (org_id = get_my_org_id())',
      t
    );
  end loop;
end $$;

-- User profiles: users see own profile
create policy "own_profile" on user_profiles using (id = auth.uid() or org_id = get_my_org_id());

-- ─── STORAGE BUCKETS ──────────────────────────────────────────────────────────
-- Create in: Supabase Dashboard → Storage → New Bucket
-- "documents" → private (for invoices, contracts, etc.)
-- "avatars"   → public (for employee photos)
-- "exports"   → private (for generated reports)

-- ─── INDEXES ──────────────────────────────────────────────────────────────────
create index if not exists idx_treasury_org_month on treasury_entries(org_id, year, month);
create index if not exists idx_treasury_launch_type on treasury_entries(launch_type);
create index if not exists idx_docs_org on documents(org_id);
create index if not exists idx_docs_status on documents(status);
create index if not exists idx_employees_org on employees(org_id);
create index if not exists idx_attendance_emp on attendance_records(employee_id, year, month);
create index if not exists idx_vacation_emp on vacation_entries(employee_id, year);
create index if not exists idx_vacation_req on vacation_requests(org_id, status);

-- ─── DEMO DATA ────────────────────────────────────────────────────────────────
-- Optional: seed with demo organisation for testing
-- Uncomment to run:
/*
insert into organisations (id, name, nif, type, brand_color, ipss_number, f3m_enabled, seniorbiz_enabled, grupo_your_enabled)
values ('00000000-0000-0000-0000-000000000001', 'Leões de Portugal', '500123456', 'ipss', '#C8A84B', 'IPSS/2024/001', true, true, true);
*/
