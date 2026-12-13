import type { PreviewServer, ViteDevServer } from 'vite';
import { serveFeed } from './worker';

// Serve the same API in development and production preview, without a Cloudflare account.
export function setupLocalApi(server: ViteDevServer | PreviewServer) {
  // Vite has no edge cache. Keep the same single fixed feed in memory for this session.
  let saved: Response | undefined;
  const cache = {
    match: async () => saved?.clone(),
    put: async (_key: Request, response: Response) => {
      saved = response;
    },
  };
  const context = {
    waitUntil: (pending: Promise<unknown>) => {
      void pending;
    },
  };
  server.middlewares.use(async (req, res, next) => {
    const path = req.url || '/';
    if (!path.startsWith('/api/')) {
      next();
      return;
    }
    try {
      const response = await serveFeed(
        new Request('http://localhost' + path, { method: req.method }),
        fetch,
        cache,
        context,
      );
      res.statusCode = response.status;
      response.headers.forEach((v, k) => res.setHeader(k, v));
      res.end(await response.text());
    } catch {
      res.writeHead(500, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end('{"error":"service_unavailable"}');
    }
  });
}
