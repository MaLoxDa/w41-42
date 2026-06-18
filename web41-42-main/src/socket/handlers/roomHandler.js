import * as roomService from "../../services/roomService.js";
import { prisma } from "../../config/prismaClient.js";
import { getUserBySupabaseId } from "../../utils/socketUtils.js";

// Обработчик входа в комнату: добавляет пользователя в БД, подключает socket.join и отправляет участников.
export function handleJoinRoom(socket, chatNamespace) {
  return async ({ roomId }) => {
    try {
      const user = await getUserBySupabaseId(socket.data.user.sub);
      await roomService.joinRoom(roomId, socket.data.user.sub);

      socket.join(roomId);

      const members = await prisma.roomMember.findMany({
        where: { roomId },
        include: { user: { select: { id: true, name: true, email: true } } }
      });

      socket.emit("room:users", members.map((member) => member.user));
      socket.to(roomId).emit("user:online", {
        userId: user.id,
        username: user.name || user.email
      });
      socket.emit("room:joined", { roomId });
    } catch (error) {
      socket.emit("error", { message: error.message });
    }
  };
}

// Обработчик выхода из комнаты переносит логику leaveRoom из REST в WebSocket.
export function handleLeaveRoom(socket, chatNamespace) {
  return async ({ roomId }) => {
    try {
      const user = await getUserBySupabaseId(socket.data.user.sub);
      await roomService.leaveRoom(roomId, socket.data.user.sub);

      socket.leave(roomId);
      socket.to(roomId).emit("user:offline", {
        userId: user.id,
        username: user.name || user.email
      });
      socket.emit("room:left", { roomId });
    } catch (error) {
      socket.emit("error", { message: error.message });
    }
  };
}
