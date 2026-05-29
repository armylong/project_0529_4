import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PublishService, CreatePublishInput } from '../services/publish.service';

interface PublishQuery {
  publishedBy?: string;
  limit?: number;
  offset?: number;
}

interface PublishBody {
  includedAssetKeys: string[];
  releaseNote: string;
  publishedBy: string;
}

export async function publishRoutes(fastify: FastifyInstance) {
  const publishService = new PublishService();

  fastify.get('/api/publishes', async (request: FastifyRequest<{ Querystring: PublishQuery }>, reply: FastifyReply) => {
    try {
      const { publishedBy, limit, offset } = request.query;
      const publishes = await publishService.getAllPublishes({
        publishedBy,
        limit: limit || 50,
        offset: offset || 0,
      });
      return reply.send({ success: true, data: publishes });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });

  fastify.get('/api/publishes/:publishNo', async (request: FastifyRequest<{ Params: { publishNo: string } }>, reply: FastifyReply) => {
    try {
      const { publishNo } = request.params;
      const publish = await publishService.getPublishByNo(publishNo);
      
      if (!publish) {
        return reply.status(404).send({ success: false, error: '发布记录不存在' });
      }
      
      return reply.send({ success: true, data: publish });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });

  fastify.post('/api/publishes', async (request: FastifyRequest<{ Body: PublishBody }>, reply: FastifyReply) => {
    try {
      const { includedAssetKeys, releaseNote, publishedBy } = request.body;
      
      if (!includedAssetKeys || !releaseNote || !publishedBy) {
        return reply.status(400).send({ 
          success: false, 
          error: '缺少必要字段: includedAssetKeys, releaseNote, publishedBy' 
        });
      }

      const input: CreatePublishInput = {
        includedAssetKeys,
        releaseNote,
        publishedBy,
      };

      const publish = await publishService.createPublish(input);
      return reply.send({ success: true, data: publish });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(400).send({ success: false, error: errorMessage });
    }
  });

  fastify.get('/api/publishes/publishable/assets', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const assets = await publishService.getPublishableAssets();
      return reply.send({ success: true, data: assets });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });
}
