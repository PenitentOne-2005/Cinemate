export interface UseRoomSocketProps {
  roomId: string;
}

export interface JoinedRoomPayload {
  roomId: string;
  userId: string;
}

export interface JoinRoomResponse {
  event: "joined-room";
  data: JoinedRoomPayload;
}

export interface RoomUsersUpdatedPayload {
  roomId: string;
  users: string[];
}

export interface PlaybackState {
  isPlaying: boolean;
  currentTime: number;
  updatedAt: number;
}
