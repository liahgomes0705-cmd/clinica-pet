import { Router } from 'express';
import {
  listarFuncionarios,
  buscarFuncionario,
  criarFuncionario,
  atualizarFuncionario,
  deletarFuncionario,
} from '../controllers/funcionariosController';
import { authenticate } from '../middleware/auth';

export const funcionariosRouter = Router();

funcionariosRouter.use(authenticate);

funcionariosRouter.get('/', listarFuncionarios);
funcionariosRouter.get('/:id', buscarFuncionario);
funcionariosRouter.post('/', criarFuncionario);
funcionariosRouter.put('/:id', atualizarFuncionario);
funcionariosRouter.delete('/:id', deletarFuncionario);
