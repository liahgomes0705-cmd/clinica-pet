import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

const vacinaSchema = z.object({
  petId: z.number().int().positive(),
  nome: z.string().min(1),
  dataAplicacao: z.string(),
  proximaDose: z.string().optional(),
  lote: z.string().optional(),
  fabricante: z.string().optional(),
  veterinario: z.string().optional(),
  observacoes: z.string().optional(),
});

export async function listarVacinas(req: Request, res: Response) {
  try {
    const { petId } = req.query;
    const vacinas = await prisma.vacina.findMany({
      where: petId ? { petId: Number(petId) } : undefined,
      include: {
        pet: { include: { cliente: { select: { nome: true } } } },
      },
      orderBy: { dataAplicacao: 'desc' },
    });
    return res.json(vacinas);
  } catch {
    return res.status(500).json({ error: 'Erro ao listar vacinas' });
  }
}

export async function vacinasVencendo(req: Request, res: Response) {
  try {
    const diasAntecedencia = 30;
    const limite = new Date();
    limite.setDate(limite.getDate() + diasAntecedencia);

    const vacinas = await prisma.vacina.findMany({
      where: {
        proximaDose: {
          lte: limite,
          gte: new Date(),
        },
      },
      include: {
        pet: { include: { cliente: { select: { nome: true, telefone: true } } } },
      },
      orderBy: { proximaDose: 'asc' },
    });
    return res.json(vacinas);
  } catch {
    return res.status(500).json({ error: 'Erro ao buscar vacinas vencendo' });
  }
}

export async function buscarVacina(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const vacina = await prisma.vacina.findUnique({
      where: { id: Number(id) },
      include: { pet: { include: { cliente: true } } },
    });
    if (!vacina) return res.status(404).json({ error: 'Vacina não encontrada' });
    return res.json(vacina);
  } catch {
    return res.status(500).json({ error: 'Erro ao buscar vacina' });
  }
}

export async function criarVacina(req: Request, res: Response) {
  try {
    const data = vacinaSchema.parse(req.body);
    const vacina = await prisma.vacina.create({
      data: {
        ...data,
        dataAplicacao: new Date(data.dataAplicacao),
        proximaDose: data.proximaDose ? new Date(data.proximaDose) : undefined,
      },
      include: { pet: { select: { nome: true } } },
    });
    return res.status(201).json(vacina);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao criar vacina' });
  }
}

export async function atualizarVacina(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = vacinaSchema.partial().parse(req.body);
    const vacina = await prisma.vacina.update({
      where: { id: Number(id) },
      data: {
        ...data,
        dataAplicacao: data.dataAplicacao ? new Date(data.dataAplicacao) : undefined,
        proximaDose: data.proximaDose ? new Date(data.proximaDose) : undefined,
      },
    });
    return res.json(vacina);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao atualizar vacina' });
  }
}

export async function deletarVacina(req: Request, res: Response) {
  try {
    const { id } = req.params;
    await prisma.vacina.delete({ where: { id: Number(id) } });
    return res.json({ message: 'Vacina removida com sucesso' });
  } catch {
    return res.status(500).json({ error: 'Erro ao remover vacina' });
  }
}
