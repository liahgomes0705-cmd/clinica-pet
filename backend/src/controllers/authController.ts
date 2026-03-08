import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

const loginSchema = z.object({
  email: z.string().email(),
  senha: z.string().min(1),
});

const changePasswordSchema = z.object({
  senhaAtual: z.string().min(1),
  novaSenha: z.string().min(6),
});

export async function login(req: Request, res: Response) {
  try {
    const { email, senha } = loginSchema.parse(req.body);

    const funcionario = await prisma.funcionario.findUnique({
      where: { email },
    });

    if (!funcionario || !funcionario.ativo) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const senhaValida = await bcrypt.compare(senha, funcionario.senha);
    if (!senhaValida) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const secret = process.env.JWT_SECRET || 'secret';
    const token = jwt.sign(
      { id: funcionario.id, email: funcionario.email, cargo: funcionario.cargo },
      secret,
      { expiresIn: '8h' }
    );

    const { senha: _, ...funcionarioSemSenha } = funcionario;

    return res.json({ token, usuario: funcionarioSemSenha });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    }
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

export async function me(req: Request, res: Response) {
  try {
    const funcionario = await prisma.funcionario.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        nome: true,
        cargo: true,
        email: true,
        telefone: true,
        ativo: true,
      },
    });

    if (!funcionario) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    return res.json(funcionario);
  } catch {
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

export async function changePassword(req: Request, res: Response) {
  try {
    const { senhaAtual, novaSenha } = changePasswordSchema.parse(req.body);

    const funcionario = await prisma.funcionario.findUnique({
      where: { id: req.user!.id },
    });

    if (!funcionario) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    const senhaValida = await bcrypt.compare(senhaAtual, funcionario.senha);
    if (!senhaValida) {
      return res.status(401).json({ error: 'Senha atual incorreta' });
    }

    const novaSenhaHash = await bcrypt.hash(novaSenha, 10);
    await prisma.funcionario.update({
      where: { id: req.user!.id },
      data: { senha: novaSenhaHash },
    });

    return res.json({ message: 'Senha alterada com sucesso' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    }
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
}
