import { Router } from 'express';
import {
  listarFinanceiro,
  buscarFinanceiro,
  criarFinanceiro,
  atualizarFinanceiro,
  deletarFinanceiro,
  resumoFinanceiro,
} from '../controllers/financeiroController';
import { authenticate } from '../middleware/auth';

export const financeiroRouter = Router();

financeiroRouter.use(authenticate);

financeiroRouter.get('/resumo', resumoFinanceiro);
financeiroRouter.get('/', listarFinanceiro);
financeiroRouter.get('/:id', buscarFinanceiro);
financeiroRouter.post('/', criarFinanceiro);
financeiroRouter.put('/:id', atualizarFinanceiro);
financeiroRouter.delete('/:id', deletarFinanceiro);
