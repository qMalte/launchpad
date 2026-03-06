import { Request, Response, NextFunction } from 'express';
import { HttpException } from '../exceptions';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Handle known HttpExceptions
  if (err instanceof HttpException) {
    res.status(err.statusCode).json({
      success: false,
      error: err.error,
      message: err.message !== err.error ? err.message : undefined,
    });
    return;
  }

  // Handle unknown errors
  console.error('Unhandled Error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
}
