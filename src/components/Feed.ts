import { MobileFeed, PRELOAD_SIZE } from '../renderers/MobileFeed';
import { DesktopFeed } from '../renderers/DesktopFeed';
import { VideoApi } from '../services/VideoApi';
import { isMobile } from '../utils/viewport';

const DESKTOP_INIT = 10;

export class Feed {
  private readonly api = new VideoApi();
  private loading = false;

  constructor(private readonly root: HTMLElement) {}

  async init(): Promise<void> {
    const mobile = isMobile();
    const items = await this.api.loadNext(mobile ? PRELOAD_SIZE : DESKTOP_INIT);
    const FeedRenderer = mobile ? MobileFeed : DesktopFeed;
    const feed = new FeedRenderer(this.root, this.loadNext);
    feed.init(items);
  }

  private loadNext = async (count: number) => {
    if (this.loading) {
      return [];
    }
    this.loading = true;
    try {
      return await this.api.loadNext(count);
    } finally {
      this.loading = false;
    }
  };
}
