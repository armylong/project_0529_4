import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { AssetService } from '../services/asset.service';

interface AssetQuery {
  sourceSystem?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export async function assetRoutes(fastify: FastifyInstance) {
  const assetService = new AssetService();

  fastify.get('/api/assets', async (request: FastifyRequest<{ Querystring: AssetQuery }>, reply: FastifyReply) => {
    try {
      const { sourceSystem, search, limit, offset } = request.query;
      const assets = await assetService.getAllAssets({
        sourceSystem,
        search,
        limit: limit || 50,
        offset: offset || 0,
      });
      return reply.send({ success: true, data: assets });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });

  fastify.get('/api/assets/:assetKey', async (request: FastifyRequest<{ Params: { assetKey: string } }>, reply: FastifyReply) => {
    try {
      const { assetKey } = request.params;
      const asset = await assetService.getAssetByKey(assetKey);
      
      if (!asset) {
        return reply.status(404).send({ success: false, error: '字段资产不存在' });
      }
      
      return reply.send({ success: true, data: asset });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });

  fastify.get('/api/assets/completeness', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const stats = await assetService.getCompletenessStats();
      return reply.send({ success: true, data: stats });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });
}
