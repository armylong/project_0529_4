import { FastifyInstance } from 'fastify';
import { assetRoutes } from './asset.routes';
import { meaningRoutes } from './meaning.routes';
import { confirmationRoutes } from './confirmation.routes';
import { conflictRoutes } from './conflict.routes';
import { publishRoutes } from './publish.routes';

export async function registerRoutes(fastify: FastifyInstance) {
  await fastify.register(assetRoutes);
  await fastify.register(meaningRoutes);
  await fastify.register(confirmationRoutes);
  await fastify.register(conflictRoutes);
  await fastify.register(publishRoutes);
}
