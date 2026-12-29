/// <reference types="youtube" />

import { PlaybackState } from "../../hooks/HookRoomSocket/interface";

export interface YouTubePlayerProps {
  videoUrl: string;
  playbackState: PlaybackState | null;
  isOwner: boolean;
  onPlay: () => void;
  onPause: () => void;
  onSeek: (currentTime: number) => void;
}

declare global {
  interface Window {
    YT: typeof YT;
    onYouTubeIframeAPIReady: (() => void) | undefined;
  }
}

export {};
