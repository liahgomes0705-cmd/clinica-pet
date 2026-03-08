export type Cargo = 'VETERINARIO' | 'RECEPCIONISTA' | 'TOSADOR';
export type StatusConsulta = 'AGENDADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'CANCELADA';
export type TipoAtendimento = 'CONSULTA' | 'RETORNO' | 'EMERGENCIA' | 'CIRURGIA';
export type TipoProcedimento = 'BANHO' | 'TOSA' | 'CIRURGIA' | 'EXAME' | 'OUTRO';
export type FormaPagamento = 'DINHEIRO' | 'CARTAO_CREDITO' | 'CARTAO_DEBITO' | 'PIX' | 'CONVENIO';
export type StatusPagamento = 'PENDENTE' | 'PAGO' | 'CANCELADO';
export type TipoNotificacao = 'CONSULTA' | 'VACINA' | 'RETORNO';

export interface Funcionario {
  id: number;
  nome: string;
  cargo: Cargo;
  email: string;
  telefone?: string;
  ativo: boolean;
  createdAt: string;
}

export interface Cliente {
  id: number;
  nome: string;
  cpf?: string;
  telefone: string;
  email?: string;
  endereco?: string;
  cidade?: string;
  createdAt: string;
  _count?: { pets: number };
  pets?: Pet[];
}

export interface Pet {
  id: number;
  nome: string;
  especie: string;
  raca?: string;
  sexo?: string;
  dataNascimento?: string;
  peso?: number;
  pelagem?: string;
  observacoes?: string;
  clienteId: number;
  createdAt: string;
  cliente?: Pick<Cliente, 'id' | 'nome' | 'telefone'>;
  _count?: { consultas: number; vacinas: number };
}

export interface Consulta {
  id: number;
  petId: number;
  veterinarioId: number;
  tipoAtendimento: TipoAtendimento;
  dataHora: string;
  status: StatusConsulta;
  observacoes?: string;
  createdAt: string;
  pet?: Pet & { cliente?: Pick<Cliente, 'nome' | 'telefone'> };
  veterinario?: Pick<Funcionario, 'id' | 'nome' | 'cargo'>;
  atendimento?: Atendimento;
}

export interface Atendimento {
  id: number;
  consultaId: number;
  sintomas?: string;
  diagnostico?: string;
  prescricao?: string;
  observacoes?: string;
  peso?: number;
  temperatura?: number;
  createdAt: string;
}

export interface Vacina {
  id: number;
  petId: number;
  nome: string;
  dataAplicacao: string;
  proximaDose?: string;
  lote?: string;
  fabricante?: string;
  veterinario?: string;
  observacoes?: string;
  pet?: Pet & { cliente?: Pick<Cliente, 'nome' | 'telefone'> };
}

export interface Procedimento {
  id: number;
  petId: number;
  funcionarioId?: number;
  tipo: TipoProcedimento;
  descricao?: string;
  data: string;
  observacoes?: string;
  pet?: Pet & { cliente?: Pick<Cliente, 'nome'> };
  funcionario?: Pick<Funcionario, 'nome' | 'cargo'>;
}

export interface Financeiro {
  id: number;
  consultaId?: number;
  procedimentoId?: number;
  descricao: string;
  valor: number;
  formaPagamento: FormaPagamento;
  status: StatusPagamento;
  data: string;
  observacoes?: string;
  consulta?: Partial<Consulta>;
  procedimento?: Partial<Procedimento>;
}

export interface Notificacao {
  id: number;
  clienteId: number;
  tipo: TipoNotificacao;
  mensagem: string;
  dataEnvio?: string;
  enviada: boolean;
  lida: boolean;
  createdAt: string;
  cliente?: Pick<Cliente, 'nome' | 'telefone'>;
}

export interface DashboardData {
  consultasHoje: Consulta[];
  stats: {
    consultasAgendadasHoje: number;
    vacinasVencendoCount: number;
    receitaHoje: number;
    totalClientes: number;
    totalPets: number;
    notificacoesNaoLidas: number;
  };
  vacinasVencendo: Vacina[];
}
