import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

type TipoProcedimento = 'BANHO' | 'TOSA' | 'CIRURGIA' | 'EXAME' | 'OUTRO';

const procedimentoSchema = z.object({
  petId: z.number().int().positive(),
  funcionarioId: z.number().int().positive().optional(),
  tipo: z.enum(['BANHO', 'TOSA', 'CIRURGIA', 'EXAME', 'OUTRO']),
  descricao: z.string().optional(),
  data: z.string(),
  observacoes: z.string().optional(),
});

export async function listarProcedimentos(req: Request, res: Response) {
  try {
    const { petId, tipo, data } = req.query;
    const procedimentos = await prisma.procedimento.findMany({
      where: {
        ...(petId && { petId: Number(petId) }),
        ...(tipo && { tipo: tipo as TipoProcedimento }),
        ...(data && {
          data: {
            gte: new Date(String(data)),
            lt: new Date(new Date(String(data)).setDate(new Date(String(data)).getDate() + 1)),
          },
        }),
      },
      include: {
        pet: { include: { cliente: { select: { nome: true } } } },
        funcionario: { select: { nome: true, cargo: true } },
        financeiro: true,
      },
      orderBy: { data: 'desc' },
    });
    return res.json(procedimentos);
  } catch {
    return res.status(500).json({ error: 'Erro ao listar procedimentos' });
  }
}

export async function buscarProcedimento(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const procedimento = await prisma.procedimento.findUnique({
      where: { id: Number(id) },
      include: {
        pet: { include: { cliente: true } },
        funcionario: true,
        financeiro: true,
      },
    });
    if (!procedimento) return res.status(404).json({ error: 'Procedimento não encontrado' });
    return res.json(procedimento);
  } catch {
    return res.status(500).json({ error: 'Erro ao buscar procedimento' });
  }
}

export async function criarProcedimento(req: Request, res: Response) {
  try {
    const data = procedimentoSchema.parse(req.body);
    const procedimento = await prisma.procedimento.create({
      data: { ...data, data: new Date(data.data) },
      include: {
        pet: { select: { nome: true } },
        funcionario: { select: { nome: true } },
      },
    });
    return res.status(201).json(procedimento);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao criar procedimento' });
  }
}

export async function atualizarProcedimento(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = procedimentoSchema.partial().parse(req.body);
    const procedimento = await prisma.procedimento.update({
      where: { id: Number(id) },
      data: { ...data, data: data.data ? new Date(data.data) : undefined },
    });
    return res.json(procedimento);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao atualizar procedimento' });
  }
}

export async function deletarProcedimento(req: Request, res: Response) {
  try {
    const { id } = req.params;
    await prisma.procedimento.delete({ where: { id: Number(id) } });
    return res.json({ message: 'Procedimento removido com sucesso' });
  } catch {
    return res.status(500).json({ error: 'Erro ao remover procedimento' });
  }
}
