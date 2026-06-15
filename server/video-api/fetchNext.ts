import type { VideoFile } from '../../src/types';

export function fetchNext(
  files: string[],
  count: number,
  cursor: number,
): { items: VideoFile[]; nextCursor: number } {
  if (files.length === 0) {
    return { items: [], nextCursor: 0 };
  }

  const safeCount = Math.max(1, Math.min(count, files.length));
  const items: VideoFile[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    const file = files[(cursor + i) % files.length]!;
    items.push({
      id: file,
      title: file,
      src: `/videos/${file}`,
    });
  }

  return {
    items,
    nextCursor: cursor + safeCount,
  };
}
