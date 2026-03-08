import { Router } from 'express';
import {
  buscarAtendimento,
  criarOuAtualizarAtendimento,
} from '../controllers/atendimentosController';
import { authenticate } from '../middleware/auth';

export const atendimentosRouter = Router();

atendimentosRouter.use(authenticate);

atendimentosRouter.get('/:consultaId', buscarAtendimento);
atendimentosRouter.post('/:consultaId', criarOuAtualizarAtendimento);
