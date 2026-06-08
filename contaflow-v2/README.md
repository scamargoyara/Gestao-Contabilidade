# ContaFlow v2 — Gestão para IPSS e Empresas

> Sistema de gestão financeira, documental e de recursos humanos
> Especificamente adaptado para IPSS (Leões de Portugal) com modo Empresa genérico

---

## Contas de Teste (Login)

| Email | Password | Tipo | Acesso |
|---|---|---|---|
| admin@demo.pt | demo123 | IPSS | Administrador total |
| conta@demo.pt | demo123 | IPSS | Contabilista |
| rh@demo.pt | demo123 | Empresa | RH Manager |

---

## Estrutura de Ficheiros

```
contaflow-v2/
├── src/
│   ├── pages/
│   │   ├── Login.tsx              # Login + seleção IPSS/Empresa
│   │   ├── Dashboard.tsx          # Dashboard org-aware
│   │   ├── Settings.tsx           # Configurações + aparência + mobile
│   │   ├── Integrations.tsx       # F3M, SeniorBiz, Grupo YOUR, Gmail, bancos
│   │   ├── financial/
│   │   │   ├── Tesouraria.tsx     # Mapa tesouraria mensal (estilo spreadsheet)
│   │   │   └── CashFlow.tsx       # Cash flow com gráficos
│   │   ├── documents/
│   │   │   ├── Pastas.tsx         # Pastas hierárquicas infinitas
│   │   │   └── AllDocs.tsx        # Todos os documentos + workflow kanban
│   │   └── hr/
│   │       ├── Colaboradores.tsx  # Colaboradores + Prestadores de serviço
│   │       ├── Assiduidade.tsx    # Mapa assiduidade mensal (spreadsheet style)
│   │       ├── MapaFerias.tsx     # Mapa férias anual com cores
│   │       └── HorasCustos.tsx    # Banco de horas + ajudas de custo
│   ├── store/index.ts             # Auth + App state (Zustand)
│   ├── lib/
│   │   ├── mockData.ts            # Dados demo (Leões de Portugal)
│   │   └── utils.ts               # Utilitários PT
│   └── types/index.ts             # Tipos TypeScript completos
├── supabase_schema.sql            # Schema BD completo com RLS
└── README.md
```

---

## Setup no Lovable

### Passo 1 — Importar projeto
1. Lovable → New Project → carregar estes ficheiros
2. O sistema funciona **imediatamente em modo demo** sem qualquer configuração

### Passo 2 — Supabase (para persistência real)
1. [supabase.com](https://supabase.com) → New Project (gratuito)
2. SQL Editor → copiar e executar `supabase_schema.sql`
3. Storage → criar buckets: `documents` (privado), `avatars` (público)
4. Settings → API → copiar URL e Anon Key

### Passo 3 — Variáveis de Ambiente (Lovable → Settings → Env Vars)
```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

### Passo 4 — Integrações (activar quando pronto)
Todas implementadas em modo demo. Activar em **Integrações** depois de ter credenciais:

| Integração | Variável | Notas |
|---|---|---|
| F3M | `VITE_F3M_API_TOKEN` | Pedir ao suporte F3M |
| SeniorBiz | `VITE_SENIORBIZ_API_KEY` | Pedir ao suporte SeniorBiz |
| Grupo YOUR | `VITE_GRUPO_YOUR_TOKEN` | Pedir ao Grupo YOUR |
| Gmail API | `VITE_GOOGLE_CLIENT_ID` | Google Cloud Console (gratuito) |
| Nordigen (bancos) | `VITE_NORDIGEN_SECRET_ID` | ob.nordigen.com (gratuito) |
| AT e-Fatura | `VITE_AT_USERNAME` | Portal das Finanças |

---

## Funcionalidades por Módulo

### Mapa de Tesouraria
- Replica exacta do layout da folha de cálculo existente
- Colunas: Data, Nº Sócio/Entidade, Tipo Doc, Nº Documento, Tipo Lançamento, Descrição, Referência, Valor, Banco, Meio Movimento, Tipo Movimento, Rubrica, Conta, Anexos
- Cores: Entrada (verde), Não depositado (vermelho), Saída (rosa)
- 4 bancos: Novo Banco, Montepio, Millennium, Caixa Interno
- Importação F3M (recibos donativos) com botão dedicado
- Importação SeniorBiz (faturas SAD)
- Importação Gmail (faturas fornecedores por email — demo)
- Rubricas IPSS vs Empresa (muda automaticamente com o modo)
- Filtros por banco e tipo de lançamento
- Exportar para Excel

### Mapa de Assiduidade (RH)
- Grelha interativa mês × colaborador
- Clicar em qualquer célula para alterar código
- Códigos: C (presente), TT (teletrabalho), F (falta), FJ (justificada), FE (férias), FA (férias aulas), FM (baixa médica), P (ponte), H (feriado), 1/2 (meio dia), J (jogo), LM (lic. maternidade)
- Cálculo automático: dias trabalhados, horas normais, suplementares
- Exportar mapa do mês

### Mapa de Férias Anual (RH)
- Vista anual 12 meses × colaboradores
- Cores: Ano corrente (verde), Próximo ano (azul), Ano anterior (vermelho), Teletrabalho (amarelo), Baixa médica (laranja), Folga (azul claro), Falta injustificada (vermelho escuro), Férias aulas (rosa), Ponte (teal), Lic. maternidade (rosa claro)
- Clicar em qualquer dia para atribuir tipo
- Pedidos de férias → aprovação automática preenche o mapa
- Resumo por colaborador: dias entitulados, gozados, marcados, folgas

### Pastas de Documentos
- Hierarquia infinita (pastas dentro de pastas)
- Criar pasta com cor personalizada
- Drag & drop de ficheiros
- Vista breadcrumb para navegar

### Gestão de Colaboradores
- Separação clara: Colaboradores vs Prestadores de Serviço
- Campos específicos: NIF, NISS, IBAN, contrato, salário, férias disponíveis
- Ficha completa em modal
- Dias de férias disponíveis = dias ano + dias transitados

---

## Modo IPSS vs Empresa

O sistema deteta o tipo de organização no login e adapta:

| Funcionalidade | IPSS | Empresa |
|---|---|---|
| Rubricas tesouraria | Donativos, Quotas, SAD, Mensalidades... | Vendas, Prestação Serviços, FSE... |
| Integrações extra | F3M, SeniorBiz, Grupo YOUR | Primavera, PHC, SAGE, Moloni |
| Campos organização | Nº Registo IPSS | CAE, software contabilidade |
| Dashboard | Alertas F3M, Grupo YOUR | Alertas standard |

---

## Para Venda

O sistema está preparado para multi-tenant:
- Cada organização tem os seus dados isolados (RLS)
- Personalizável: cor de marca, logótipo, nome
- Modo IPSS ou Empresa seleccionado no onboarding
- Pode ser vendido como SaaS ou instalação dedicada
- App mobile inclusa (React Native / Expo)

*ContaFlow v2 © 2026*
