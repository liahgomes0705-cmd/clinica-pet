import { Router } from 'express';
import {
  listarConsultas,
  buscarConsulta,
  criarConsulta,
  atualizarConsulta,
  atualizarStatusConsulta,
  deletarConsulta,
} from '../controllers/consultasController';
import { authenticate } from '../middleware/auth';

export const consultasRouter = Router();

consultasRouter.use(authenticate);

consultasRouter.get('/', listarConsultas);
consultasRouter.get('/:id', buscarConsulta);
consultasRouter.post('/', criarConsulta);
consultasRouter.put('/:id', atualizarConsulta);
consultasRouter.patch('/:id/status', atualizarStatusConsulta);
consultasRouter.delete('/:id', deletarConsulta);
