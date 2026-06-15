import type { VideoFile } from '../types';

interface VideosNextResponse {
  items: VideoFile[];
  cursor: number;
}

export class VideoApi {
  private cursor = 0;

  async loadNext(count = 20): Promise<VideoFile[]> {
    const res = await fetch(
      `/api/videos/next?count=${count}&cursor=${this.cursor}`,
    );
    if (!res.ok) {
      throw new Error(`Failed to load videos: ${res.status}`);
    }
    const data = (await res.json()) as VideosNextResponse;
    this.cursor = data.cursor;
    return data.items;
  }
}
