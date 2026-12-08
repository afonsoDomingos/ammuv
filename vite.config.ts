import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

function localVercelApiPlugin() {
  return {
    name: 'local-vercel-api',
    configureServer(server: {
      config: { mode: string };
      ssrLoadModule: (id: string) => Promise<Record<string, unknown>>;
      middlewares: {
        use: (fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void;
      };
    }) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      for (const [key, val] of Object.entries(env)) {
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }

      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) {
          return next();
        }

        const urlObj = new URL(req.url, 'http://localhost');
        const routeName = urlObj.pathname.replace(/^\/api\//, '').replace(/\/$/, '');
        const safeName = routeName.replace(/[^a-zA-Z0-9_-]/g, '');
        if (!safeName) {
          res.statusCode = 404;
          res.end(JSON.stringify({ error: 'API route not found' }));
          return;
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const rawBody = Buffer.concat(chunks).toString('utf8');
          let parsedBody: unknown = {};
          if (rawBody) {
            try {
              parsedBody = JSON.parse(rawBody);
            } catch {
              parsedBody = rawBody;
            }
          }

          const query: Record<string, string> = {};
          urlObj.searchParams.forEach((v, k) => {
            query[k] = v;
          });

          const mockReq = Object.assign(req, {
            query,
            body: parsedBody,
            rawBody
          });

          const mockRes = Object.assign(res, {
            status(code: number) {
              res.statusCode = code;
              return mockRes;
            },
            json(payload: unknown) {
              if (!res.headersSent) {
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
              }
              res.end(JSON.stringify(payload));
              return mockRes;
            },
            send(payload: unknown) {
              res.end(typeof payload === 'string' ? payload : JSON.stringify(payload));
              return mockRes;
            }
          });

          const modulePath = path.resolve(process.cwd(), 'api', `${safeName}.ts`);
          const mod = await server.ssrLoadModule(modulePath);
          const handler = mod.default as ((rq: unknown, rs: unknown) => Promise<unknown>) | undefined;
          if (!handler) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Handler not found' }));
            return;
          }
          await handler(mockReq, mockRes);
        } catch (err) {
          console.error('Local API dev error:', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }));
          }
        }
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), localVercelApiPlugin()]
});
