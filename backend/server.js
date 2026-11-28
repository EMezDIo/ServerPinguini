import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = Fastify({ logger: true });

// 1. API Routes
app.get('/api/health', async () => {
  return { status: 'ok', message: 'Backend is running' };
});

// 2. Serve compiled Angular static files
const angularDistPath = (__dirname, '../frontend/dist/frontend/browser');
app.register(fastifyStatic, {
  root: angularDistPath,
  prefix: '/',
});

// 3. SPA fallback for Angular routes (returns JSON 404 for unknown /api paths)
app.setNotFoundHandler((request, reply) => {
  if (request.url.startsWith('/api/')) {
    return reply.code(404).send({ error: 'API route not found' });
  }
  return reply.sendFile('index.html');
});

// Listen on 0.0.0.0 so it is accessible inside Docker or on Ubuntu
app.listen({ port: 8000, host: '0.0.0.0' }, (err) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
});