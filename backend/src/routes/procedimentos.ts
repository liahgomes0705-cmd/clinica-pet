import { Router } from 'express';
import {
  listarProcedimentos,
  buscarProcedimento,
  criarProcedimento,
  atualizarProcedimento,
  deletarProcedimento,
} from '../controllers/procedimentosController';
import { authenticate } from '../middleware/auth';

export const procedimentosRouter = Router();

procedimentosRouter.use(authenticate);

procedimentosRouter.get('/', listarProcedimentos);
procedimentosRouter.get('/:id', buscarProcedimento);
procedimentosRouter.post('/', criarProcedimento);
procedimentosRouter.put('/:id', atualizarProcedimento);
procedimentosRouter.delete('/:id', deletarProcedimento);
