import type { RoomWithOwner } from "@/app/services/rooms/rooms.service.types";

export interface RoomRouteProps {
  params: Promise<{
    id: string;
  }>;
}

export interface RoomPageProps {
  room: RoomWithOwner;
}
