import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

const clienteSchema = z.object({
  nome: z.string().min(1),
  cpf: z.string().optional(),
  telefone: z.string().min(1),
  email: z.string().email().optional().or(z.literal('')),
  endereco: z.string().optional(),
  cidade: z.string().optional(),
});

export async function listarClientes(req: Request, res: Response) {
  try {
    const { busca } = req.query;
    const clientes = await prisma.cliente.findMany({
      where: busca
        ? {
            OR: [
              { nome: { contains: String(busca) } },
              { cpf: { contains: String(busca) } },
              { telefone: { contains: String(busca) } },
            ],
          }
        : undefined,
      include: { _count: { select: { pets: true } } },
      orderBy: { nome: 'asc' },
    });
    return res.json(clientes);
  } catch {
    return res.status(500).json({ error: 'Erro ao listar clientes' });
  }
}

export async function buscarCliente(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const cliente = await prisma.cliente.findUnique({
      where: { id: Number(id) },
      include: {
        pets: {
          include: {
            _count: { select: { consultas: true, vacinas: true } },
          },
        },
        notificacoes: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    });
    if (!cliente) return res.status(404).json({ error: 'Cliente não encontrado' });
    return res.json(cliente);
  } catch {
    return res.status(500).json({ error: 'Erro ao buscar cliente' });
  }
}

export async function criarCliente(req: Request, res: Response) {
  try {
    const data = clienteSchema.parse(req.body);
    const cliente = await prisma.cliente.create({ data });
    return res.status(201).json(cliente);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao criar cliente' });
  }
}

export async function atualizarCliente(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = clienteSchema.partial().parse(req.body);
    const cliente = await prisma.cliente.update({ where: { id: Number(id) }, data });
    return res.json(cliente);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao atualizar cliente' });
  }
}

export async function deletarCliente(req: Request, res: Response) {
  try {
    const { id } = req.params;
    await prisma.cliente.delete({ where: { id: Number(id) } });
    return res.json({ message: 'Cliente removido com sucesso' });
  } catch {
    return res.status(500).json({ error: 'Erro ao remover cliente' });
  }
}
