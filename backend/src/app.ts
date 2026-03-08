import express from 'express';
import cors from 'cors';
import { authRouter } from './routes/auth';
import { funcionariosRouter } from './routes/funcionarios';
import { clientesRouter } from './routes/clientes';
import { petsRouter } from './routes/pets';
import { consultasRouter } from './routes/consultas';
import { atendimentosRouter } from './routes/atendimentos';
import { vacinasRouter } from './routes/vacinas';
import { procedimentosRouter } from './routes/procedimentos';
import { financeiroRouter } from './routes/financeiro';
import { notificacoesRouter } from './routes/notificacoes';
import { dashboardRouter } from './routes/dashboard';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());

// Routes
app.use('/api/auth', authRouter);
app.use('/api/funcionarios', funcionariosRouter);
app.use('/api/clientes', clientesRouter);
app.use('/api/pets', petsRouter);
app.use('/api/consultas', consultasRouter);
app.use('/api/atendimentos', atendimentosRouter);
app.use('/api/vacinas', vacinasRouter);
app.use('/api/procedimentos', procedimentosRouter);
app.use('/api/financeiro', financeiroRouter);
app.use('/api/notificacoes', notificacoesRouter);
app.use('/api/dashboard', dashboardRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
