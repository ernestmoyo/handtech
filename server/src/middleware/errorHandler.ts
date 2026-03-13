import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode: number, code: string = 'ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { message: err.message, code: err.code, status: err.statusCode },
    });
  }

  console.error('Unhandled error:', err);
  return res.status(500).json({
    error: { message: 'Internal server error', code: 'INTERNAL_ERROR', status: 500 },
  });
}
