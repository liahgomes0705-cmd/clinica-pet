import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

const petSchema = z.object({
  nome: z.string().min(1),
  especie: z.string().min(1),
  raca: z.string().optional(),
  sexo: z.string().optional(),
  dataNascimento: z.string().optional(),
  peso: z.number().optional(),
  pelagem: z.string().optional(),
  observacoes: z.string().optional(),
  clienteId: z.number().int().positive(),
});

export async function listarPets(req: Request, res: Response) {
  try {
    const { clienteId, busca } = req.query;
    const pets = await prisma.pet.findMany({
      where: {
        ...(clienteId && { clienteId: Number(clienteId) }),
        ...(busca && { nome: { contains: String(busca) } }),
      },
      include: {
        cliente: { select: { id: true, nome: true, telefone: true } },
        _count: { select: { consultas: true, vacinas: true } },
      },
      orderBy: { nome: 'asc' },
    });
    return res.json(pets);
  } catch {
    return res.status(500).json({ error: 'Erro ao listar pets' });
  }
}

export async function buscarPet(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const pet = await prisma.pet.findUnique({
      where: { id: Number(id) },
      include: {
        cliente: true,
        consultas: {
          orderBy: { dataHora: 'desc' },
          take: 5,
          include: { veterinario: { select: { nome: true } } },
        },
        vacinas: { orderBy: { dataAplicacao: 'desc' }, take: 5 },
        procedimentos: { orderBy: { data: 'desc' }, take: 5 },
      },
    });
    if (!pet) return res.status(404).json({ error: 'Pet não encontrado' });
    return res.json(pet);
  } catch {
    return res.status(500).json({ error: 'Erro ao buscar pet' });
  }
}

export async function historicoMedicoPet(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const pet = await prisma.pet.findUnique({
      where: { id: Number(id) },
      include: {
        cliente: { select: { nome: true, telefone: true } },
        consultas: {
          orderBy: { dataHora: 'desc' },
          include: {
            veterinario: { select: { nome: true, cargo: true } },
            atendimento: true,
            financeiro: true,
          },
        },
        vacinas: { orderBy: { dataAplicacao: 'desc' } },
        procedimentos: {
          orderBy: { data: 'desc' },
          include: { funcionario: { select: { nome: true, cargo: true } } },
        },
      },
    });
    if (!pet) return res.status(404).json({ error: 'Pet não encontrado' });
    return res.json(pet);
  } catch {
    return res.status(500).json({ error: 'Erro ao buscar histórico do pet' });
  }
}

export async function criarPet(req: Request, res: Response) {
  try {
    const data = petSchema.parse(req.body);
    const petData = {
      ...data,
      dataNascimento: data.dataNascimento ? new Date(data.dataNascimento) : undefined,
    };
    const pet = await prisma.pet.create({
      data: petData,
      include: { cliente: { select: { nome: true } } },
    });
    return res.status(201).json(pet);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao criar pet' });
  }
}

export async function atualizarPet(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = petSchema.partial().parse(req.body);
    const petData = {
      ...data,
      dataNascimento: data.dataNascimento ? new Date(data.dataNascimento) : undefined,
    };
    const pet = await prisma.pet.update({
      where: { id: Number(id) },
      data: petData,
      include: { cliente: { select: { nome: true } } },
    });
    return res.json(pet);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao atualizar pet' });
  }
}

export async function deletarPet(req: Request, res: Response) {
  try {
    const { id } = req.params;
    await prisma.pet.delete({ where: { id: Number(id) } });
    return res.json({ message: 'Pet removido com sucesso' });
  } catch {
    return res.status(500).json({ error: 'Erro ao remover pet' });
  }
}
