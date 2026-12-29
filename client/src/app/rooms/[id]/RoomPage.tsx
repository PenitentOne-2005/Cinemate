"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { RoomPageProps } from "./interface";
import { useRoomSocket } from "./hooks";
import { AuthUser } from "@/app/shared/types";
import { authService } from "@/app/services";
import { Button, Input } from "@/app/shared/components";
import { YouTubePlayer } from "./components";
import styles from "./RoomPage.module.css";

const RoomPage = ({ room }: RoomPageProps) => {
  const router = useRouter();

  const {
    isConnected,
    isJoined,
    users,
    playbackState,
    error,
    play,
    pause,
    seek,
  } = useRoomSocket({
    roomId: room.id,
  });

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    authService.getCurrentUser().then(setCurrentUser).catch(console.error);
  }, []);

  const handleLeaveRoom = () => {
    router.back();
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <span className={styles.eyebrow}>CINEMEOW ROOM</span>
            <h1 className={styles.title}>{room.name}</h1>
            <p className={styles.owner}>
              Created by {room.owner.username ?? "Unknown user"}
            </p>
          </div>

          <div className={styles.actions}>
            <div className={styles.connection}>
              <span
                className={`${styles.status} ${isJoined ? styles.connected : ""}`}
              />
              {isJoined
                ? "Connected"
                : isConnected
                  ? "Joined"
                  : "Connecting..."}
            </div>

            <Button
              className="dangerButton"
              type="button"
              onClick={handleLeaveRoom}
            >
              Leave room
            </Button>
          </div>
        </header>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <div className={styles.roomLayout}>
          <section className={styles.playerSection}>
            {room.source === "youtube" && room.sourceUrl ? (
              <YouTubePlayer
                videoUrl={room.sourceUrl}
                playbackState={playbackState}
                isOwner={currentUser?.id === room.owner.id}
                onPlay={play}
                onPause={pause}
                onSeek={seek}
              />
            ) : (
              <div className={styles.playerPlaceholder}>
                <p>Video source is not available.</p>
              </div>
            )}
          </section>

          <aside className={styles.sidebar}>
            <section className={styles.usersSection}>
              <h2>Participants ({users.length})</h2>

              {users.length === 0 ? (
                <p className={styles.empty}>No participants yet.</p>
              ) : (
                <ul className={styles.usersList}>
                  {users.map((userId: string) => (
                    <li key={userId} className={styles.user}>
                      {userId === room.owner.id ? "Owner" : "Participant"}
                      <span>{userId}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className={styles.playbackSection}>
              <h2>Playback state</h2>

              {playbackState ? (
                <p>
                  {playbackState.isPlaying ? "Playing" : "Paused"}
                  {" · "}
                  {Math.floor(playbackState.currentTime)} sec
                </p>
              ) : (
                <p className={styles.empty}>Playback has not started yet.</p>
              )}
            </section>

            <section className={styles.chatSection}>
              <h2>Chat</h2>

              <div className={styles.chatMessages}>
                <p className={styles.empty}>No messages yet.</p>
              </div>

              <div className={styles.chatInput}>
                <Input type="text" placeholder="Write a message..." />
                <Button className="primaryButton" type="button">
                  Send
                </Button>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default RoomPage;
