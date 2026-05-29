import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ConflictService, ResolveConflictInput } from '../services/conflict.service';

interface ConflictQuery {
  resolved?: boolean;
  limit?: number;
  offset?: number;
}

interface ResolveBody {
  candidateMeaningId: string;
  mergeChoice: 'keep_original' | 'use_candidate' | 'manual_merge';
  finalText: string;
}

export async function conflictRoutes(fastify: FastifyInstance) {
  const conflictService = new ConflictService();

  fastify.get('/api/conflicts', async (request: FastifyRequest<{ Querystring: ConflictQuery }>, reply: FastifyReply) => {
    try {
      const { resolved, limit, offset } = request.query;
      const conflicts = await conflictService.getAllConflicts({
        resolved,
        limit: limit || 50,
        offset: offset || 0,
      });
      return reply.send({ success: true, data: conflicts });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });

  fastify.get('/api/conflicts/:assetKey', async (request: FastifyRequest<{ Params: { assetKey: string } }>, reply: FastifyReply) => {
    try {
      const { assetKey } = request.params;
      const conflict = await conflictService.getConflictByAssetKey(assetKey);
      
      if (!conflict) {
        return reply.status(404).send({ success: false, error: '冲突记录不存在' });
      }
      
      return reply.send({ success: true, data: conflict });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });

  fastify.put('/api/conflicts/:assetKey', async (request: FastifyRequest<{ Params: { assetKey: string }; Body: ResolveBody }>, reply: FastifyReply) => {
    try {
      const { assetKey } = request.params;
      const { candidateMeaningId, mergeChoice, finalText } = request.body;
      
      if (!candidateMeaningId || !mergeChoice || !finalText) {
        return reply.status(400).send({ 
          success: false, 
          error: '缺少必要字段: candidateMeaningId, mergeChoice, finalText' 
        });
      }

      const input: ResolveConflictInput = {
        assetKey,
        candidateMeaningId,
        mergeChoice,
        finalText,
      };

      const conflict = await conflictService.resolveConflict(input);
      return reply.send({ success: true, data: conflict });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });

  fastify.get('/api/conflicts/stats/unresolved', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const count = await conflictService.getUnresolvedCount();
      return reply.send({ success: true, data: { count } });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });
}
