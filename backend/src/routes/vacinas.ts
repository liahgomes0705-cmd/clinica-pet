import { Router } from 'express';
import {
  listarVacinas,
  buscarVacina,
  criarVacina,
  atualizarVacina,
  deletarVacina,
  vacinasVencendo,
} from '../controllers/vacinasController';
import { authenticate } from '../middleware/auth';

export const vacinasRouter = Router();

vacinasRouter.use(authenticate);

vacinasRouter.get('/alertas/vencendo', vacinasVencendo);
vacinasRouter.get('/', listarVacinas);
vacinasRouter.get('/:id', buscarVacina);
vacinasRouter.post('/', criarVacina);
vacinasRouter.put('/:id', atualizarVacina);
vacinasRouter.delete('/:id', deletarVacina);
