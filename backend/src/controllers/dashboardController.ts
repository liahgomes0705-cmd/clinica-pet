import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

export async function getDashboard(_req: Request, res: Response) {
  try {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const amanha = new Date(hoje);
    amanha.setDate(amanha.getDate() + 1);

    const em30Dias = new Date();
    em30Dias.setDate(em30Dias.getDate() + 30);

    const [
      consultasHoje,
      consultasAgendadas,
      vacinasVencendo,
      financeiroHoje,
      totalClientes,
      totalPets,
      notificacoesNaoLidas,
    ] = await Promise.all([
      prisma.consulta.findMany({
        where: { dataHora: { gte: hoje, lt: amanha } },
        include: {
          pet: { include: { cliente: { select: { nome: true, telefone: true } } } },
          veterinario: { select: { nome: true } },
        },
        orderBy: { dataHora: 'asc' },
      }),
      prisma.consulta.count({
        where: { dataHora: { gte: hoje, lt: amanha }, status: 'AGENDADA' },
      }),
      prisma.vacina.findMany({
        where: { proximaDose: { gte: new Date(), lte: em30Dias } },
        include: {
          pet: { include: { cliente: { select: { nome: true, telefone: true } } } },
        },
        orderBy: { proximaDose: 'asc' },
        take: 10,
      }),
      prisma.financeiro.aggregate({
        _sum: { valor: true },
        _count: true,
        where: { data: { gte: hoje, lt: amanha }, status: 'PAGO' },
      }),
      prisma.cliente.count(),
      prisma.pet.count(),
      prisma.notificacao.count({ where: { lida: false } }),
    ]);

    return res.json({
      consultasHoje,
      stats: {
        consultasAgendadasHoje: consultasAgendadas,
        vacinasVencendoCount: vacinasVencendo.length,
        receitaHoje: financeiroHoje._sum.valor ?? 0,
        totalClientes,
        totalPets,
        notificacoesNaoLidas,
      },
      vacinasVencendo,
    });
  } catch {
    return res.status(500).json({ error: 'Erro ao buscar dados do dashboard' });
  }
}
