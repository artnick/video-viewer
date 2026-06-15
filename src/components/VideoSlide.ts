import './VideoSlide.css';
import type { VideoFile } from '../types';

export type VideoSlideVariant = 'mobile' | 'desktop';

export class VideoSlide {
  private readonly _root: HTMLElement;
  private readonly _video: HTMLVideoElement;

  constructor(
    private item: VideoFile,
    variant: VideoSlideVariant,
    muted: boolean,
  ) {
    this._root = document.createElement('article');
    this._root.className = `video-slide video-slide--${variant}`;

    this._video = document.createElement('video');
    this._video.loop = true;
    this._video.playsInline = true;
    this._video.muted = muted;

    this._root.appendChild(this._video);
  }

  mount(parent: HTMLElement): void {
    parent.appendChild(this._root);
  }

  play(): Promise<void> {
    if (!this._video.src) {
      this._video.src = this.item.src;
    }
    return this._video.play().catch(() => undefined);
  }

  pause(): void {
    this._video.pause();
  }

  preload(): void {
    if (this._video.src) return;
    this._video.preload = 'auto';
    this._video.src = this.item.src;
  }

  update(newItem: VideoFile): void {
    this._video.pause();
    this._video.removeAttribute('src');
    this._video.load();
    this.item = newItem;
  }

  destroy(): void {
    this._video.pause();
    this._video.src = '';
    this._root.remove();
  }

  setMuted(muted: boolean) {
    this._video.muted = muted;
  }

  get element(): HTMLElement {
    return this._root;
  }
}
