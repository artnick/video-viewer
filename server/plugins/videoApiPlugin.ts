import type { Plugin } from 'vite';

import { createVideoApiMiddleware } from '../video-api/createVideoApiMiddleware';

export function videoApiPlugin(): Plugin {
  return {
    name: 'video-api',
    configureServer(server) {
      server.middlewares.use(createVideoApiMiddleware(server.config.root));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createVideoApiMiddleware(server.config.root));
    },
  };
}
