import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { MeaningService, CreateMeaningInput } from '../services/meaning.service';

interface MeaningBody {
  assetKey: string;
  meaningText: string;
  businessFormula?: string;
  exampleSentence?: string;
  editedBy: string;
}

export async function meaningRoutes(fastify: FastifyInstance) {
  const meaningService = new MeaningService();

  fastify.post('/api/meanings', async (request: FastifyRequest<{ Body: MeaningBody }>, reply: FastifyReply) => {
    try {
      const { assetKey, meaningText, businessFormula, exampleSentence, editedBy } = request.body;
      
      if (!assetKey || !meaningText || !editedBy) {
        return reply.status(400).send({ 
          success: false, 
          error: '缺少必要字段: assetKey, meaningText, editedBy' 
        });
      }

      const input: CreateMeaningInput = {
        assetKey,
        meaningText,
        businessFormula,
        exampleSentence,
        editedBy,
      };

      const meaning = await meaningService.createMeaning(input);
      return reply.send({ success: true, data: meaning });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });

  fastify.get('/api/meanings/:assetKey/versions', async (request: FastifyRequest<{ Params: { assetKey: string } }>, reply: FastifyReply) => {
    try {
      const { assetKey } = request.params;
      const versions = await meaningService.getVersionsByAssetKey(assetKey);
      return reply.send({ success: true, data: versions });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });

  fastify.get('/api/meanings/:assetKey/latest', async (request: FastifyRequest<{ Params: { assetKey: string } }>, reply: FastifyReply) => {
    try {
      const { assetKey } = request.params;
      const meaning = await meaningService.getLatestVersion(assetKey);
      
      if (!meaning) {
        return reply.status(404).send({ success: false, error: '释义不存在' });
      }
      
      return reply.send({ success: true, data: meaning });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return reply.status(500).send({ success: false, error: errorMessage });
    }
  });
}
