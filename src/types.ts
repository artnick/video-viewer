export interface VideoFile {
  id: string;
  title: string;
  src: string;
}

export interface IFeedRenderer {
  init(items: VideoFile[]): void;
  append(items: VideoFile[]): void;
  destroy(): void;
}
