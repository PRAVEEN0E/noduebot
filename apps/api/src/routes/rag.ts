import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import axios from 'axios';
import { authenticateStudent } from '../middleware/auth';
import { limitAI } from '../middleware/limitAI';

const AI_SERVICE_URL = process.env.PYTHON_AI_URL || 'http://localhost:8000';

interface DocumentQABody {
  documentText: string;
  query: string;
  topK?: number;
}

export default async function ragRoutes(fastify: FastifyInstance) {
  fastify.post(
    '/api/rag/query',
    { preHandler: [authenticateStudent, limitAI], schema: { body: {
      type: 'object', additionalProperties: false, required: ['documentText', 'query'],
      properties: { documentText: { type: 'string', minLength: 1, maxLength: 200000 }, query: { type: 'string', minLength: 1, maxLength: 2000 }, topK: { type: 'integer', minimum: 1, maximum: 10 } },
    } } },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { documentText, query, topK } = (request.body as DocumentQABody) || {};

      if (!documentText || !documentText.trim()) {
        return reply.status(400).send({ error: 'documentText is required' });
      }
      if (!query || !query.trim()) {
        return reply.status(400).send({ error: 'query is required' });
      }

      try {
        const resp = await axios.post(`${AI_SERVICE_URL}/rag/query`, {
          document_text: documentText,
          query,
          top_k: topK || 3,
        }, { timeout: 60000 });

        return reply.send(resp.data);
      } catch (err: any) {
        fastify.log.warn(`[RAG Route] AI Service call failed: ${err.message}`);
        return reply.code(503).send({ error: 'Document assistant is unavailable. Please retry.' });
      }
    }
  );
  fastify.post('/api/rag/extract', {
    preHandler: [authenticateStudent, limitAI], bodyLimit: 6 * 1024 * 1024,
    schema: { body: { type: 'object', additionalProperties: false, required: ['filename', 'content'], properties: {
      filename: { type: 'string', maxLength: 200 }, content: { type: 'string', maxLength: 5600000 },
    } } },
  }, async (req, reply) => {
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/rag/extract`, req.body, { timeout: 30000 });
      return response.data;
    } catch (err: any) {
      return reply.code(err.response?.status === 400 ? 400 : 503).send({ error: 'Could not extract document text. Use a text-based PDF, PPTX, or text file.' });
    }
  });
}
