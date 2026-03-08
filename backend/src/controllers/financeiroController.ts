import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

type FormaPagamento = 'DINHEIRO' | 'CARTAO_CREDITO' | 'CARTAO_DEBITO' | 'PIX' | 'CONVENIO';
type StatusPagamento = 'PENDENTE' | 'PAGO' | 'CANCELADO';

const financeiroSchema = z.object({
  consultaId: z.number().int().positive().optional(),
  procedimentoId: z.number().int().positive().optional(),
  descricao: z.string().min(1),
  valor: z.number().positive(),
  formaPagamento: z.enum(['DINHEIRO', 'CARTAO_CREDITO', 'CARTAO_DEBITO', 'PIX', 'CONVENIO']).default('DINHEIRO'),
  status: z.enum(['PENDENTE', 'PAGO', 'CANCELADO']).default('PENDENTE'),
  data: z.string().optional(),
  observacoes: z.string().optional(),
});

export async function listarFinanceiro(req: Request, res: Response) {
  try {
    const { status, dataInicio, dataFim, formaPagamento } = req.query;
    const registros = await prisma.financeiro.findMany({
      where: {
        ...(status && { status: status as StatusPagamento }),
        ...(formaPagamento && { formaPagamento: formaPagamento as FormaPagamento }),
        ...((dataInicio || dataFim) && {
          data: {
            ...(dataInicio && { gte: new Date(String(dataInicio)) }),
            ...(dataFim && { lte: new Date(String(dataFim)) }),
          },
        }),
      },
      include: {
        consulta: {
          include: {
            pet: { select: { nome: true } },
            veterinario: { select: { nome: true } },
          },
        },
        procedimento: {
          include: { pet: { select: { nome: true } } },
        },
      },
      orderBy: { data: 'desc' },
    });
    return res.json(registros);
  } catch {
    return res.status(500).json({ error: 'Erro ao listar financeiro' });
  }
}

export async function resumoFinanceiro(req: Request, res: Response) {
  try {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const amanha = new Date(hoje);
    amanha.setDate(amanha.getDate() + 1);

    const [totalDia, totalMes, pendentes] = await Promise.all([
      prisma.financeiro.aggregate({
        _sum: { valor: true },
        _count: true,
        where: { data: { gte: hoje, lt: amanha }, status: 'PAGO' },
      }),
      prisma.financeiro.aggregate({
        _sum: { valor: true },
        _count: true,
        where: {
          data: {
            gte: new Date(hoje.getFullYear(), hoje.getMonth(), 1),
            lt: new Date(hoje.getFullYear(), hoje.getMonth() + 1, 1),
          },
          status: 'PAGO',
        },
      }),
      prisma.financeiro.aggregate({
        _sum: { valor: true },
        _count: true,
        where: { status: 'PENDENTE' },
      }),
    ]);

    return res.json({
      dia: { total: totalDia._sum.valor ?? 0, count: totalDia._count },
      mes: { total: totalMes._sum.valor ?? 0, count: totalMes._count },
      pendentes: { total: pendentes._sum.valor ?? 0, count: pendentes._count },
    });
  } catch {
    return res.status(500).json({ error: 'Erro ao buscar resumo financeiro' });
  }
}

export async function buscarFinanceiro(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const registro = await prisma.financeiro.findUnique({
      where: { id: Number(id) },
      include: { consulta: true, procedimento: true },
    });
    if (!registro) return res.status(404).json({ error: 'Registro não encontrado' });
    return res.json(registro);
  } catch {
    return res.status(500).json({ error: 'Erro ao buscar registro' });
  }
}

export async function criarFinanceiro(req: Request, res: Response) {
  try {
    const data = financeiroSchema.parse(req.body);
    const registro = await prisma.financeiro.create({
      data: { ...data, data: data.data ? new Date(data.data) : new Date() },
    });
    return res.status(201).json(registro);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao criar registro' });
  }
}

export async function atualizarFinanceiro(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = financeiroSchema.partial().parse(req.body);
    const registro = await prisma.financeiro.update({
      where: { id: Number(id) },
      data: { ...data, data: data.data ? new Date(data.data) : undefined },
    });
    return res.json(registro);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao atualizar registro' });
  }
}

export async function deletarFinanceiro(req: Request, res: Response) {
  try {
    const { id } = req.params;
    await prisma.financeiro.delete({ where: { id: Number(id) } });
    return res.json({ message: 'Registro removido com sucesso' });
  } catch {
    return res.status(500).json({ error: 'Erro ao remover registro' });
  }
}
