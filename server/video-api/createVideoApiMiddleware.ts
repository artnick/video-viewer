import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Connect } from 'vite';

import { fetchNext } from './fetchNext';
import { listVideos, resolveVideosDir } from './listVideos';

export function createVideoApiMiddleware(
  root: string,
): Connect.NextHandleFunction {
  const videosDir = resolveVideosDir(root);
  const files = listVideos(videosDir);
  let cursor = 0;

  return (
    req: IncomingMessage,
    res: ServerResponse,
    next: Connect.NextFunction,
  ) => {
    if (!req.url?.startsWith('/api/videos/next')) {
      next();
      return;
    }

    const url = new URL(req.url, 'http://localhost');
    const count = Number(url.searchParams.get('count') ?? 1);
    const offset = url.searchParams.get('cursor');

    if (offset !== null) {
      cursor = Number(offset) || 0;
    }

    const result = fetchNext(files, count, cursor);
    cursor = result.nextCursor;

    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ items: result.items, cursor: result.nextCursor }));
  };
}
