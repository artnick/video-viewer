import './MobileFeed.css';
import type { IFeedRenderer, VideoFile } from '../types';
import { VideoSlide } from '../components/VideoSlide';

const LOAD_MORE_THRESHOLD = 3;
export const PRELOAD_SIZE = 5;
const MAX_SIZE = 5;
const SHIFT_THRESHOLD = 2;

export class MobileFeed implements IFeedRenderer {
  private readonly container: HTMLElement;
  private readonly spacer: HTMLElement;
  private slides: VideoSlide[] = [];
  private observer: IntersectionObserver;
  private activeIndex = -1;
  private allItems: VideoFile[] = [];
  private windowStart = 0;
  private muted = true;

  constructor(
    root: HTMLElement,
    private onLoadMore: (count: number) => Promise<VideoFile[]>,
  ) {
    this.container = document.createElement('div');
    this.container.className = 'mobile-feed';
    root.appendChild(this.container);

    this.spacer = document.createElement('div');
    this.container.appendChild(this.spacer);

    this.observer = new IntersectionObserver(
      (entries) => this.onIntersection(entries),
      { threshold: 0.7 },
    );

    this.container.addEventListener('click', this.toggleMuted);
  }

  private get slideHeight(): number {
    return this.container.clientHeight;
  }

  private toggleMuted = (event: MouseEvent) => {
    const element = event.target as HTMLVideoElement;

    if (element.tagName === 'VIDEO') {
      this.muted = !this.muted;
      this.slides.forEach((slide) => slide.setMuted(this.muted));
    }
  };

  init(items: VideoFile[]): void {
    this.append(items);
  }

  append = (items: VideoFile[]) => {
    this.allItems.push(...items);

    for (const item of items) {
      if (this.slides.length >= MAX_SIZE) break;
      const slide = new VideoSlide(item, 'mobile', this.muted);
      slide.mount(this.container);
      this.observer.observe(slide.element);
      this.slides.push(slide);
    }
  };

  destroy(): void {
    this.observer.disconnect();
    for (const slide of this.slides) {
      slide.destroy();
    }
    this.slides = [];
    this.container.removeEventListener('click', this.toggleMuted);
    this.container.remove();
  }

  private shiftDown(): void {
    this.windowStart++;
    this.spacer.style.height = `${this.windowStart * this.slideHeight}px`;
    const slide = this.slides.shift()!;
    slide.update(this.allItems[this.windowStart + this.slides.length]!);
    this.container.appendChild(slide.element);
    this.slides.push(slide);
    this.activeIndex--;
  }

  private shiftUp(): void {
    this.windowStart--;
    this.spacer.style.height = `${this.windowStart * this.slideHeight}px`;
    const slide = this.slides.pop()!;
    slide.update(this.allItems[this.windowStart]!);
    this.container.insertBefore(slide.element, this.spacer.nextSibling);
    this.slides.unshift(slide);
    this.activeIndex++;
  }

  private onIntersection(entries: IntersectionObserverEntry[]): void {
    for (const entry of entries) {
      const index = this.slides.findIndex((s) => s.element === entry.target);
      if (index === -1) continue;

      if (entry.isIntersecting) {
        this.activate(index);

        const virtualIndex = this.windowStart + index;
        const restSlidesCount = this.allItems.length - virtualIndex;

        if (restSlidesCount < LOAD_MORE_THRESHOLD) {
          this.onLoadMore(PRELOAD_SIZE)
            .then(this.append)
            .catch(() => undefined);
        }

        if (
          index >= this.slides.length - SHIFT_THRESHOLD &&
          this.windowStart + this.slides.length < this.allItems.length
        ) {
          this.shiftDown();
        } else if (index < SHIFT_THRESHOLD && this.windowStart > 0) {
          this.shiftUp();
        }
      } else {
        this.slides[index]!.pause();
      }
    }
  }

  private activate(index: number): void {
    this.activeIndex = index;

    const slide = this.slides[index]!;

    slide.play().then(() => {
      const previousSlide = this.slides[this.activeIndex - 1];
      if (previousSlide) {
        previousSlide.preload();
      }
      this.slides[this.activeIndex + 1]?.preload();
    });
  }
}
