import type { FastifyInstance } from 'fastify';
import { createApplication, createDefaultAdapters } from '../../src/server/composition.ts';
import { pool } from '../../src/server/db.ts';
import { isEnabledRoute } from './chat-routes.js';

export async function createChatRuntime(callbackOrigin?: string): Promise<FastifyInstance> {
  process.env.BROWSER_CONTAINER = 'none';
  process.env.WORKSPACE_CONTAINER = 'none';
  const { app } = await createApplication(
    createDefaultAdapters(process.env, undefined, callbackOrigin),
    {
      workers: false,
      threadWorkersOnly: true,
      memoryLearning: false,
      procedureCuration: false,
      scheduleWorkers: false,
      channelProviders: ['whatsapp'],
      heartbeat: false,
      ...(callbackOrigin ? { callbackOrigin } : {}),
    },
  );

  app.addHook('onRequest', async (request, reply) => {
    const path = request.url.split('?')[0];
    if (path.startsWith('/api/') && !isEnabledRoute(request.method, path))
      return reply.code(404).send({ error: 'Route not found.' });
  });
  app.get('/health', async () => ({ status: 'ok' as const }));
  app.addHook('onClose', async () => {
    await pool.end();
  });

  return app;
}
