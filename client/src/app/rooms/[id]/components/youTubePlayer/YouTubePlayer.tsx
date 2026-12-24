"use client";

import { useEffect, useRef, useState } from "react";
import type { YouTubePlayerProps } from "./interface";
import { getYouTubeVideoId, loadYouTubeAPI } from "./utils";
import { Loader } from "@/app/shared/components";
import styles from "./YouTubePlayer.module.css";

const YouTubePlayer = ({
  videoUrl,
  playbackState,
  isOwner,
  onPlay,
  onPause,
  onSeek,
}: YouTubePlayerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YT.Player | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState("");

  const videoId = getYouTubeVideoId(videoUrl);

  useEffect(() => {
    if (!videoId) return;

    let cancelled = false;

    const initializePlayer = async () => {
      try {
        await loadYouTubeAPI();

        if (cancelled || !containerRef.current) return;

        playerRef.current = new window.YT.Player(containerRef.current, {
          videoId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            playsinline: 1,
            rel: 0,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (!cancelled) setIsReady(true);
            },
            onError: () => {
              if (!cancelled) {
                setError("Failed to load YouTube video.");
              }
            },
          },
        });
      } catch {
        if (!cancelled) {
          setError("Failed to initialize YouTube player.");
        }
      }
    };

    initializePlayer();

    return () => {
      cancelled = true;
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [videoUrl, videoId]);

  if (!videoId) {
    return <div className={styles.error}>Invalid YouTube URL.</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.player}>
      {!isReady && <Loader />}

      <div ref={containerRef} className={styles.iframeContainer} />
    </div>
  );
};

export default YouTubePlayer;
