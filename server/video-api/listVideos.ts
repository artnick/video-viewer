import fs from 'node:fs';
import path from 'node:path';

const VIDEO_EXT = /\.(mp4|webm|mov)$/i;

export function listVideos(videosDir: string): string[] {
  return fs
    .readdirSync(videosDir)
    .filter((file) => VIDEO_EXT.test(file))
    .sort();
}

export function resolveVideosDir(root: string): string {
  return path.resolve(root, 'public/videos');
}
