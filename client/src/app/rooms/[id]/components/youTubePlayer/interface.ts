/// <reference types="youtube" />

export interface YouTubePlayerProps {
  videoUrl: string;
}

declare global {
  interface Window {
    YT: typeof YT;
    onYouTubeIframeAPIReady: (() => void) | undefined;
  }
}

export {};
