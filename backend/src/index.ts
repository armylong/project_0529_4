import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { config } from './types/config';
import { registerRoutes } from './routes';
import { closePool } from './utils/database';

const fastify = Fastify({
  logger: {
    level: 'info',
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
      },
    },
  },
});

async function start() {
  try {
    await fastify.register(cors, {
      origin: config.cors.origin,
      credentials: config.cors.credentials,
    });

    await fastify.register(swagger, {
      swagger: {
        info: {
          title: 'Data Dictionary Collaboration Workbench API',
          description: '数据字典补全协同工作台 API 文档',
          version: '1.0.0',
        },
        host: `localhost:${config.port}`,
        schemes: ['http'],
        consumes: ['application/json'],
        produces: ['application/json'],
      },
    });

    await fastify.register(swaggerUi, {
      routePrefix: '/documentation',
      uiConfig: {
        docExpansion: 'list',
        deepLinking: true,
      },
    });

    await registerRoutes(fastify);

    fastify.get('/health', async () => {
      return { status: 'ok', timestamp: new Date().toISOString() };
    });

    await fastify.listen({ port: config.port, host: '0.0.0.0' });

    console.log(`Server is running on http://localhost:${config.port}`);
    console.log(`API Documentation: http://localhost:${config.port}/documentation`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  console.log('Shutting down server...');
  await closePool();
  await fastify.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down server...');
  await closePool();
  await fastify.close();
  process.exit(0);
});

start();
