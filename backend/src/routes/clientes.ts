import { Router } from 'express';
import {
  listarClientes,
  buscarCliente,
  criarCliente,
  atualizarCliente,
  deletarCliente,
} from '../controllers/clientesController';
import { authenticate } from '../middleware/auth';

export const clientesRouter = Router();

clientesRouter.use(authenticate);

clientesRouter.get('/', listarClientes);
clientesRouter.get('/:id', buscarCliente);
clientesRouter.post('/', criarCliente);
clientesRouter.put('/:id', atualizarCliente);
clientesRouter.delete('/:id', deletarCliente);
