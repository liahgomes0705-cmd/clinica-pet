import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

type TipoNotificacao = 'CONSULTA' | 'VACINA' | 'RETORNO';

const notificacaoSchema = z.object({
  clienteId: z.number().int().positive(),
  tipo: z.enum(['CONSULTA', 'VACINA', 'RETORNO']),
  mensagem: z.string().min(1),
  dataEnvio: z.string().optional(),
});

export async function listarNotificacoes(req: Request, res: Response) {
  try {
    const { clienteId, lida, tipo } = req.query;
    const notificacoes = await prisma.notificacao.findMany({
      where: {
        ...(clienteId && { clienteId: Number(clienteId) }),
        ...(lida !== undefined && { lida: lida === 'true' }),
        ...(tipo && { tipo: tipo as TipoNotificacao }),
      },
      include: {
        cliente: { select: { nome: true, telefone: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(notificacoes);
  } catch {
    return res.status(500).json({ error: 'Erro ao listar notificações' });
  }
}

export async function criarNotificacao(req: Request, res: Response) {
  try {
    const data = notificacaoSchema.parse(req.body);
    const notificacao = await prisma.notificacao.create({
      data: { ...data, dataEnvio: data.dataEnvio ? new Date(data.dataEnvio) : undefined },
      include: { cliente: { select: { nome: true } } },
    });
    return res.status(201).json(notificacao);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao criar notificação' });
  }
}

export async function marcarLida(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const notificacao = await prisma.notificacao.update({
      where: { id: Number(id) },
      data: { lida: true },
    });
    return res.json(notificacao);
  } catch {
    return res.status(500).json({ error: 'Erro ao marcar notificação como lida' });
  }
}

export async function deletarNotificacao(req: Request, res: Response) {
  try {
    const { id } = req.params;
    await prisma.notificacao.delete({ where: { id: Number(id) } });
    return res.json({ message: 'Notificação removida' });
  } catch {
    return res.status(500).json({ error: 'Erro ao remover notificação' });
  }
}
