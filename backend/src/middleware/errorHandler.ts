import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error(err.stack);

  if (err.name === 'ZodError') {
    return res.status(400).json({ error: 'Dados inválidos', details: err.message });
  }

  return res.status(500).json({ error: 'Erro interno do servidor' });
}
