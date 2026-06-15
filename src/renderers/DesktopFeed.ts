import './DesktopFeed.css';
import type { IFeedRenderer, VideoFile } from '../types';
import { VideoSlide } from '../components/VideoSlide';

const LOAD_MORE_THRESHOLD = 3;
export const PRELOAD_SIZE = 5;
const MAX_SIZE = 5;
const SHIFT_THRESHOLD = 2;
const GAP = 8;

export class DesktopFeed implements IFeedRenderer {
  private readonly container: HTMLElement;
  private readonly spacerTop: HTMLElement;
  private readonly spacerBottom: HTMLElement;
  private slides: VideoSlide[] = [];
  private observer: IntersectionObserver;
  private activeIndex = -1;
  private allItems: VideoFile[] = [];
  private windowStart = 0;
  private readonly ratios = new WeakMap<Element, number>();

  constructor(
    root: HTMLElement,
    private onLoadMore: (count: number) => Promise<VideoFile[]>,
  ) {
    this.container = document.createElement('div');
    this.container.className = 'desktop-feed';
    root.appendChild(this.container);

    this.spacerTop = document.createElement('div');
    this.spacerTop.className = 'desktop-feed__spacer';
    this.spacerBottom = document.createElement('div');
    this.spacerBottom.className = 'desktop-feed__spacer';
    this.container.appendChild(this.spacerTop);
    this.container.appendChild(this.spacerBottom);

    this.observer = new IntersectionObserver(
      (entries) => this.onIntersection(entries),
      {
        root: this.container,
        rootMargin: '-40% 0px -40% 0px',
        threshold: 0,
      },
    );
  }

  private get itemStride(): number {
    const slide = this.slides[0];
    if (!slide) return 0;
    return slide.element.offsetHeight + GAP;
  }

  init(items: VideoFile[]): void {
    this.append(items);
    this.slides[0]?.preload();
    this.slides[1]?.preload();
  }

  append = (items: VideoFile[]) => {
    this.allItems.push(...items);

    for (const item of items) {
      if (this.slides.length >= MAX_SIZE) break;
      const slide = new VideoSlide(item, 'desktop', true);
      slide.mount(this.container);
      this.container.insertBefore(slide.element, this.spacerBottom);
      this.observer.observe(slide.element);
      this.slides.push(slide);
    }

    this.syncSpacers();
  };

  destroy(): void {
    this.observer.disconnect();
    for (const slide of this.slides) {
      slide.destroy();
    }
    this.slides = [];
    this.container.remove();
  }

  private syncSpacers(): void {
    const stride = this.itemStride;
    this.spacerTop.style.height = `${this.windowStart * stride}px`;
    const remaining =
      this.allItems.length - this.windowStart - this.slides.length;
    this.spacerBottom.style.height = `${Math.max(0, remaining) * stride}px`;
  }

  private shiftDown(): void {
    this.windowStart++;
    const slide = this.slides.shift()!;
    slide.update(this.allItems[this.windowStart + this.slides.length]!);
    slide.preload();
    this.container.insertBefore(slide.element, this.spacerBottom);
    this.slides.push(slide);
    this.activeIndex--;
    this.syncSpacers();
  }

  private shiftUp(): void {
    this.windowStart--;
    const slide = this.slides.pop()!;
    slide.update(this.allItems[this.windowStart]!);
    slide.preload();
    this.container.insertBefore(slide.element, this.spacerTop.nextSibling);
    this.slides.unshift(slide);
    this.activeIndex++;
    this.syncSpacers();
  }

  private onIntersection(entries: IntersectionObserverEntry[]): void {
    for (const entry of entries) {
      this.ratios.set(
        entry.target,
        entry.isIntersecting ? entry.intersectionRatio : 0,
      );
    }

    let candidate = -1;
    let maxRatio = 0;
    for (let index = 0; index < this.slides.length; index++) {
      const ratio = this.ratios.get(this.slides[index]!.element) ?? 0;
      if (ratio > maxRatio) {
        maxRatio = ratio;
        candidate = index;
      }
    }

    if (candidate === -1) {
      if (this.activeIndex !== -1) {
        this.slides[this.activeIndex]?.pause();
        this.activeIndex = -1;
      }
      return;
    }

    if (candidate !== this.activeIndex) {
      this.activate(candidate);
    }

    const virtualIndex = this.windowStart + candidate;
    const restSlidesCount = this.allItems.length - virtualIndex;

    if (restSlidesCount < LOAD_MORE_THRESHOLD) {
      this.onLoadMore(PRELOAD_SIZE)
        .then(this.append)
        .catch(() => undefined);
    }

    if (
      candidate >= this.slides.length - SHIFT_THRESHOLD &&
      this.windowStart + this.slides.length < this.allItems.length
    ) {
      this.shiftDown();
    } else if (candidate < SHIFT_THRESHOLD && this.windowStart > 0) {
      this.shiftUp();
    }
  }

  private activate(index: number): void {
    if (this.activeIndex === index) return;
    this.slides[this.activeIndex]?.pause();
    this.activeIndex = index;
    this.slides[index - 1]?.preload();
    this.slides[index + 1]?.preload();
    this.slides[index]?.play();
  }
}
