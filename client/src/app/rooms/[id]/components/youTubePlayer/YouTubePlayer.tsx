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

  useEffect(() => {
    const player = playerRef.current;

    if (!isReady || !player || !playbackState) return;

    const elapsedTime = playbackState.isPlaying
      ? (Date.now() - playbackState.updatedAt) / 1000
      : 0;

    const targetTime = Math.max(0, playbackState.currentTime + elapsedTime);

    const currentTime = player.getCurrentTime();

    if (Math.abs(currentTime - targetTime) > 1.5) {
      player.seekTo(targetTime, true);
    }

    if (playbackState.isPlaying) {
      if (player.getPlayerState() !== window.YT.PlayerState.PLAYING) {
        player.playVideo();
      }
    } else {
      if (player.getPlayerState() !== window.YT.PlayerState.PAUSED) {
        player.pauseVideo();
      }
    }
  }, [playbackState, isReady]);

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

      {isOwner && isReady && (
        <div className={styles.controls}>
          <button type="button" onClick={onPlay}>
            Play
          </button>

          <button type="button" onClick={onPause}>
            Pause
          </button>
        </div>
      )}
    </div>
  );
};

export default YouTubePlayer;
