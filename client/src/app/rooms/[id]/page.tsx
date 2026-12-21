import { serverApiRequest } from "@/app/services/server";
import type { RoomRouteProps } from "./interface";
import type { RoomWithOwner } from "@/app/services/rooms/rooms.service.types";
import RoomPage from "./RoomPage";

export const instant = false;

const RoomRoute = async ({ params }: RoomRouteProps) => {
  const { id } = await params;

  const room = await serverApiRequest<RoomWithOwner>(`/rooms/${id}`);

  return <RoomPage room={room} />;
};

export default RoomRoute;
