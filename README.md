# Sistema de Atendimento Interno — Clínica Pet

Sistema web interno para gestão completa de uma clínica veterinária.

---

## Como Rodar o Projeto

### 1. Pré-requisitos
- Node.js v20 ou superior (você tem v22 ✓)
- npm v9 ou superior (você tem v10 ✓)

### 2. Instalar dependências (primeira vez)
```bash
npm install
```

### 3. Rodar as migrations do banco de dados (primeira vez)
```bash
npm run db:migrate -w backend
```

### 4. Popular o banco com dados de teste (primeira vez)
```bash
npm run db:seed -w backend
```

### 5. Iniciar o projeto completo (backend + frontend)
```bash
npm run dev
```

Isso abre dois servidores:
- **Backend** (API): http://localhost:3001
- **Frontend** (Interface): http://localhost:5173

---

## Login de Acesso

| Usuário | Email | Senha |
|---|---|---|
| Veterinário (Admin) | admin@clinica.com | admin123 |
| Recepcionista | recepcao@clinica.com | recepcao123 |

---

## Módulos do Sistema

| Módulo | Caminho | Descrição |
|---|---|---|
| **Dashboard** | `/` | Resumo do dia: consultas, vacinas vencendo, receita |
| **Clientes** | `/clientes` | Cadastro de tutores dos pets |
| **Pets** | `/pets` | Cadastro de animais vinculados aos tutores |
| **Agenda** | `/agenda` | Agendamento e gestão de consultas |
| **Atendimento** | `/atendimentos/:id` | Ficha clínica (sintomas, diagnóstico, prescrição) |
| **Vacinas** | `/vacinas` | Controle do histórico vacinal |
| **Procedimentos** | `/procedimentos` | Banho, tosa, cirurgias, exames |
| **Financeiro** | `/financeiro` | Lançamentos e controle de pagamentos |
| **Notificações** | `/notificacoes` | Lembretes de vacinas, retornos e consultas |
| **Funcionários** | `/funcionarios` | Gestão de veterinários e recepcionistas |

---

## Estrutura do Projeto

```
projetoteste3/
├── backend/                  # API Node.js + Express + Prisma
│   ├── src/
│   │   ├── routes/           # Rotas por módulo
│   │   ├── controllers/      # Lógica de negócio
│   │   ├── middleware/       # Autenticação JWT, erros
│   │   └── app.ts            # Servidor Express
│   ├── prisma/
│   │   ├── schema.prisma     # Modelo do banco de dados
│   │   ├── seed.ts           # Dados iniciais
│   │   └── dev.db            # Banco SQLite (gerado)
│   └── package.json
├── frontend/                 # Interface React + Vite + TypeScript
│   ├── src/
│   │   ├── pages/            # Uma página por módulo
│   │   ├── components/       # Componentes reutilizáveis (UI)
│   │   ├── hooks/            # useAuth, useToast
│   │   ├── services/         # Chamadas à API
│   │   ├── types/            # Tipos TypeScript
│   │   └── App.tsx           # Roteamento principal
│   └── package.json
└── package.json              # Monorepo com npm workspaces
```

---

## Comandos Úteis

```bash
# Iniciar o projeto
npm run dev

# Abrir o Prisma Studio (interface visual do banco de dados)
npm run db:studio -w backend

# Recriar o banco do zero
npm run db:reset -w backend

# Popular novamente com dados de teste
npm run db:seed -w backend
```

---

## Fluxo de Uso Completo

1. **Cadastrar cliente** → `/clientes` → botão "Novo Cliente"
2. **Cadastrar pet** → `/pets` → selecionar o tutor → botão "Novo Pet"
3. **Agendar consulta** → `/agenda` → botão "Nova Consulta"
4. **Abrir ficha de atendimento** → clicar "Iniciar" na consulta → preencher sintomas, diagnóstico, prescrição
5. **Registrar vacina** → `/vacinas` → vincular ao pet
6. **Registrar procedimento** → `/procedimentos` → selecionar tipo (banho, tosa, etc.)
7. **Lançar pagamento** → `/financeiro` → vincular à consulta
8. **Ver histórico médico** → `/pets/:id` → abas Consultas / Vacinas / Procedimentos
