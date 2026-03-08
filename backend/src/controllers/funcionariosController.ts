import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

type Cargo = 'VETERINARIO' | 'RECEPCIONISTA' | 'TOSADOR';

const funcionarioSchema = z.object({
  nome: z.string().min(1),
  cargo: z.enum(['VETERINARIO', 'RECEPCIONISTA', 'TOSADOR']),
  email: z.string().email(),
  senha: z.string().min(6).optional(),
  telefone: z.string().optional(),
  ativo: z.boolean().optional(),
});

export async function listarFuncionarios(req: Request, res: Response) {
  try {
    const { cargo, ativo } = req.query;
    const funcionarios = await prisma.funcionario.findMany({
      where: {
        ...(cargo && { cargo: cargo as Cargo }),
        ...(ativo !== undefined && { ativo: ativo === 'true' }),
      },
      select: {
        id: true,
        nome: true,
        cargo: true,
        email: true,
        telefone: true,
        ativo: true,
        createdAt: true,
      },
      orderBy: { nome: 'asc' },
    });
    return res.json(funcionarios);
  } catch {
    return res.status(500).json({ error: 'Erro ao listar funcionários' });
  }
}

export async function buscarFuncionario(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const funcionario = await prisma.funcionario.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        nome: true,
        cargo: true,
        email: true,
        telefone: true,
        ativo: true,
        createdAt: true,
      },
    });
    if (!funcionario) return res.status(404).json({ error: 'Funcionário não encontrado' });
    return res.json(funcionario);
  } catch {
    return res.status(500).json({ error: 'Erro ao buscar funcionário' });
  }
}

export async function criarFuncionario(req: Request, res: Response) {
  try {
    const data = funcionarioSchema.parse(req.body);
    if (!data.senha) {
      return res.status(400).json({ error: 'Senha é obrigatória para novo funcionário' });
    }
    const senhaHash = await bcrypt.hash(data.senha, 10);
    const funcionario = await prisma.funcionario.create({
      data: { ...data, senha: senhaHash },
      select: {
        id: true, nome: true, cargo: true, email: true, telefone: true, ativo: true, createdAt: true,
      },
    });
    return res.status(201).json(funcionario);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao criar funcionário' });
  }
}

export async function atualizarFuncionario(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = funcionarioSchema.partial().parse(req.body);

    const updateData: Record<string, unknown> = { ...data };
    if (data.senha) {
      updateData.senha = await bcrypt.hash(data.senha, 10);
    }

    const funcionario = await prisma.funcionario.update({
      where: { id: Number(id) },
      data: updateData,
      select: {
        id: true, nome: true, cargo: true, email: true, telefone: true, ativo: true, updatedAt: true,
      },
    });
    return res.json(funcionario);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    return res.status(500).json({ error: 'Erro ao atualizar funcionário' });
  }
}

export async function deletarFuncionario(req: Request, res: Response) {
  try {
    const { id } = req.params;
    await prisma.funcionario.update({
      where: { id: Number(id) },
      data: { ativo: false },
    });
    return res.json({ message: 'Funcionário desativado com sucesso' });
  } catch {
    return res.status(500).json({ error: 'Erro ao deletar funcionário' });
  }
}
