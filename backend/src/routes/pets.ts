import { Router } from 'express';
import {
  listarPets,
  buscarPet,
  criarPet,
  atualizarPet,
  deletarPet,
  historicoMedicoPet,
} from '../controllers/petsController';
import { authenticate } from '../middleware/auth';

export const petsRouter = Router();

petsRouter.use(authenticate);

petsRouter.get('/', listarPets);
petsRouter.get('/:id', buscarPet);
petsRouter.get('/:id/historico', historicoMedicoPet);
petsRouter.post('/', criarPet);
petsRouter.put('/:id', atualizarPet);
petsRouter.delete('/:id', deletarPet);
