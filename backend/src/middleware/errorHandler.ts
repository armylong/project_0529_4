import { FastifyRequest, FastifyReply } from 'fastify';
import { AppError } from '../utils/errors';

export async function errorHandler(
  error: Error,
  request: FastifyRequest,
  reply: FastifyReply
) {
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      success: false,
      error: error.message,
      code: error.code,
    });
  }

  console.error('Unhandled error:', error);

  return reply.status(500).send({
    success: false,
    error: '服务器内部错误',
    code: 'INTERNAL_ERROR',
  });
}
