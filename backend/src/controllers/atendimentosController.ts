import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

const atendimentoSchema = z.object({
  sintomas: z.string().optional(),
  diagnostico: z.string().optional(),
  prescricao: z.string().optional(),
  observacoes: z.string().optional(),
  peso: z.number().optional(),
  temperatura: z.number().optional(),
});

export async function buscarAtendimento(req: Request, res: Response) {
  try {
    const { consultaId } = req.params;
    const atendimento = await prisma.atendimento.findUnique({
      where: { consultaId: Number(consultaId) },
      include: {
        consulta: {
          include: {
            pet: { include: { cliente: { select: { nome: true } } } },
            veterinario: { select: { nome: true } },
          },
        },
      },
    });
    if (!atendimento) return res.status(404).json({ error: 'Atendimento não encontrado' });
    return res.json(atendimento);
  } catch {
    return res.status(500).json({ error: 'Erro ao buscar atendimento' });
  }
}

export async function criarOuAtualizarAtendimento(req: Request, res: Response) {
  try {
    const { consultaId } = req.params;
    const data = atendimentoSchema.parse(req.body);

    const atendimento = await prisma.atendimento.upsert({
      where: { consultaId: Number(consultaId) },
      update: data,
      create: { ...data, consultaId: Number(consultaId) },
    });

    // Mark consulta as in progress if it was scheduled
    await prisma.consulta.updateMany({
      where: { id: Number(consultaId), status: 'AGENDADA' },
      data: { status: 'EM_ANDAMENTO' },
    });

    return res.json(atendimento);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao salvar atendimento' });
  }
}
