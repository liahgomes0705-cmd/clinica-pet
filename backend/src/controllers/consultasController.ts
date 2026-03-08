import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

type StatusConsulta = 'AGENDADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'CANCELADA';
type TipoAtendimento = 'CONSULTA' | 'RETORNO' | 'EMERGENCIA' | 'CIRURGIA';

const consultaSchema = z.object({
  petId: z.number().int().positive(),
  veterinarioId: z.number().int().positive(),
  tipoAtendimento: z.enum(['CONSULTA', 'RETORNO', 'EMERGENCIA', 'CIRURGIA']).default('CONSULTA'),
  dataHora: z.string(),
  status: z.enum(['AGENDADA', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA']).optional(),
  observacoes: z.string().optional(),
});

export async function listarConsultas(req: Request, res: Response) {
  try {
    const { data, veterinarioId, petId, status, dataInicio, dataFim } = req.query;

    let dateFilter = {};
    if (data) {
      const day = new Date(String(data));
      const nextDay = new Date(day);
      nextDay.setDate(nextDay.getDate() + 1);
      dateFilter = { dataHora: { gte: day, lt: nextDay } };
    } else if (dataInicio || dataFim) {
      dateFilter = {
        dataHora: {
          ...(dataInicio && { gte: new Date(String(dataInicio)) }),
          ...(dataFim && { lte: new Date(String(dataFim)) }),
        },
      };
    }

    const consultas = await prisma.consulta.findMany({
      where: {
        ...dateFilter,
        ...(veterinarioId && { veterinarioId: Number(veterinarioId) }),
        ...(petId && { petId: Number(petId) }),
        ...(status && { status: status as StatusConsulta }),
      },
      include: {
        pet: {
          include: { cliente: { select: { nome: true, telefone: true } } },
        },
        veterinario: { select: { id: true, nome: true, cargo: true } },
        atendimento: true,
      },
      orderBy: { dataHora: 'asc' },
    });
    return res.json(consultas);
  } catch {
    return res.status(500).json({ error: 'Erro ao listar consultas' });
  }
}

export async function buscarConsulta(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const consulta = await prisma.consulta.findUnique({
      where: { id: Number(id) },
      include: {
        pet: { include: { cliente: true } },
        veterinario: true,
        atendimento: true,
        financeiro: true,
      },
    });
    if (!consulta) return res.status(404).json({ error: 'Consulta não encontrada' });
    return res.json(consulta);
  } catch {
    return res.status(500).json({ error: 'Erro ao buscar consulta' });
  }
}

export async function criarConsulta(req: Request, res: Response) {
  try {
    const data = consultaSchema.parse(req.body);
    const consulta = await prisma.consulta.create({
      data: { ...data, dataHora: new Date(data.dataHora) },
      include: {
        pet: { include: { cliente: { select: { nome: true } } } },
        veterinario: { select: { nome: true } },
      },
    });
    return res.status(201).json(consulta);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao criar consulta' });
  }
}

export async function atualizarConsulta(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = consultaSchema.partial().parse(req.body);
    const consulta = await prisma.consulta.update({
      where: { id: Number(id) },
      data: { ...data, dataHora: data.dataHora ? new Date(data.dataHora) : undefined },
      include: {
        pet: { include: { cliente: { select: { nome: true } } } },
        veterinario: { select: { nome: true } },
      },
    });
    return res.json(consulta);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao atualizar consulta' });
  }
}

export async function atualizarStatusConsulta(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { status } = z.object({ status: z.enum(['AGENDADA', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA']) }).parse(req.body);
    const consulta = await prisma.consulta.update({
      where: { id: Number(id) },
      data: { status },
    });
    return res.json(consulta);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao atualizar status' });
  }
}

export async function deletarConsulta(req: Request, res: Response) {
  try {
    const { id } = req.params;
    await prisma.consulta.delete({ where: { id: Number(id) } });
    return res.json({ message: 'Consulta removida com sucesso' });
  } catch {
    return res.status(500).json({ error: 'Erro ao remover consulta' });
  }
}
