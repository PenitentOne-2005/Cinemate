"use client";

import { useEffect, useState } from "react";
import { socket } from "@/app/services/socket/socket";
import type {
  UseRoomSocketProps,
  JoinRoomResponse,
  RoomUsersUpdatedPayload,
  PlaybackState,
} from "./interface";

const useRoomSocket = ({ roomId }: UseRoomSocketProps) => {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isJoined, setIsJoined] = useState<boolean>(false);
  const [users, setUsers] = useState<string[]>([]);

  const [playbackState, setPlaybackState] = useState<PlaybackState | null>(
    null,
  );
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const handleConnect = () => {
      setIsConnected(true);
      setError("");

      socket.emit("join-room", { roomId }, (response: JoinRoomResponse) => {
        if (response?.event === "joined-room") {
          setIsJoined(true);
        }
      });
    };

    const handleDisconnect = () => {
      setIsConnected(false);
      setIsJoined(false);
    };

    const handleConnectError = (err: Error) => {
      setError(err.message || "Connection failed.");
    };

    const handleRoomUsersUpdated = (data: RoomUsersUpdatedPayload) => {
      if (data.roomId === roomId) {
        setUsers(data.users);
      }
    };

    const handlePlaybackUpdated = (state: PlaybackState) => {
      setPlaybackState(state);
    };

    const handleException = (err: { message?: string }) => {
      setError(err.message || "Room connection error.");
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("room-users-updated", handleRoomUsersUpdated);
    socket.on("playback-updated", handlePlaybackUpdated);
    socket.on("exception", handleException);

    socket.connect();

    return () => {
      if (socket.connected && isJoined) {
        socket.emit("leave-room", () => {
          socket.disconnect();
        });
      } else {
        socket.disconnect();
      }

      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("room-users-updated", handleRoomUsersUpdated);
      socket.off("playback-updated", handlePlaybackUpdated);
      socket.off("exception", handleException);
    };
  }, [roomId, isJoined]);

  useEffect(() => {
    if (!isJoined) return;

    const heartbeat = setInterval(() => {
      if (socket.connected) {
        socket.emit("presence-heartbeat");
      }
    }, 10_000);

    return () => clearInterval(heartbeat);
  }, [isJoined]);

  const play = () => {
    if (!socket.connected || !isJoined) return;

    socket.emit("playback-play");
  };

  const pause = () => {
    if (!socket.connected || !isJoined) return;

    socket.emit("playback-pause");
  };

  const seek = (currentTime: number) => {
    if (!socket.connected || !isJoined) return;

    socket.emit("playback-seek", { currentTime });
  };

  return {
    isConnected,
    isJoined,
    users,
    playbackState,
    error,
    play,
    pause,
    seek,
  };
};

export default useRoomSocket;
