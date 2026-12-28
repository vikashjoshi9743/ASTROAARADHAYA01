import { createServer as createHttpServer } from 'node:http';
import { createServer as createViteServer } from 'vite';
import { handleLocalFestivalApi } from './server/localFestivalApi.js';
import { handleLocalServicesApi } from './server/localServicesApi.js';
import { handleLocalBannersApi } from './server/localBannersApi.js';
import { handleLocalSiteContentApi } from './server/localSiteContentApi.js';
import { assertDevelopmentOnly } from './server/localFestivalStore.js';

// Strictly block accidental production use of the local JSON dev server.
assertDevelopmentOnly();

const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';

async function startDevServer() {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  const server = createHttpServer(async (req, res) => {
    try {
      const handledFestival = await handleLocalFestivalApi(req, res);
      if (handledFestival) return;

      const handledServices = await handleLocalServicesApi(req, res);
      if (handledServices) return;

      const handledBanners = await handleLocalBannersApi(req, res);
      if (handledBanners) return;

      const handledContent = await handleLocalSiteContentApi(req, res);
      if (handledContent) return;

      vite.middlewares(req, res, (err?: unknown) => {
        if (err) {
          console.error('[vite-middleware]', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.end('Internal server error');
          }
          return;
        }
        if (!res.headersSent) {
          res.statusCode = 404;
          res.end('Not found');
        }
      });
    } catch (err) {
      console.error('[dev-server]', err instanceof Error ? err.message : 'Unknown error');
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: 'Internal server error.' }));
      }
    }
  });

  server.listen(PORT, HOST, () => {
    console.log(
      `[ASTRO AARADHYA] Local dev server running on http://localhost:${PORT} (JSON festival store enabled)`
    );
  });
}

void startDevServer();
