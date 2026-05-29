import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ConfirmationService, ConfirmTaskInput } from '../services/confirmation.service';

interface ConfirmationQuery {
  status?: string;
  ownerTeam?: string;
  limit?: number;
  offset?: number;
}

interface ConfirmBody {
  status: 'confirmed' | 'rejected' | 'returned';
  confirmComment?: string;
}

export async function confirmationRoutes(fastify: FastifyInstance) {
  const confirmationService = new ConfirmationService();

  fastify.get('/api/confirmations', async (request: FastifyRequest<{ Querystring: ConfirmationQuery }>, reply: FastifyReply) => {
    try {
      const { status, ownerTeam, limit, offset } = request.query;
      const tasks = await confirmationService.getAllTasks({
        status,
        ownerTeam,
        limit: limit || 50,
        offset: offset || 0,
      });
      return reply.send({ success: true, data: tasks });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });

  fastify.get('/api/confirmations/:assetKey', async (request: FastifyRequest<{ Params: { assetKey: string } }>, reply: FastifyReply) => {
    try {
      const { assetKey } = request.params;
      const task = await confirmationService.getTaskByAssetKey(assetKey);
      
      if (!task) {
        return reply.status(404).send({ success: false, error: '确认任务不存在' });
      }
      
      return reply.send({ success: true, data: task });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });

  fastify.put('/api/confirmations/:assetKey', async (request: FastifyRequest<{ Params: { assetKey: string }; Body: ConfirmBody }>, reply: FastifyReply) => {
    try {
      const { assetKey } = request.params;
      const { status, confirmComment } = request.body;
      
      if (!status) {
        return reply.status(400).send({ success: false, error: '缺少必要字段: status' });
      }

      const input: ConfirmTaskInput = {
        assetKey,
        status,
        confirmComment,
      };

      const task = await confirmationService.confirmTask(input);
      return reply.send({ success: true, data: task });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });

  fastify.get('/api/confirmations/stats/pending', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const count = await confirmationService.getPendingCount();
      return reply.send({ success: true, data: { count } });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });
}
