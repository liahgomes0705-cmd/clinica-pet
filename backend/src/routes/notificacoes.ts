import { Router } from 'express';
import {
  listarNotificacoes,
  criarNotificacao,
  marcarLida,
  deletarNotificacao,
} from '../controllers/notificacoesController';
import { authenticate } from '../middleware/auth';

export const notificacoesRouter = Router();

notificacoesRouter.use(authenticate);

notificacoesRouter.get('/', listarNotificacoes);
notificacoesRouter.post('/', criarNotificacao);
notificacoesRouter.patch('/:id/lida', marcarLida);
notificacoesRouter.delete('/:id', deletarNotificacao);
