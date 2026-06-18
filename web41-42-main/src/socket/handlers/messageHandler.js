import * as messageService from "../../services/messageService.js";
import { prisma } from "../../config/prismaClient.js";
import { getUserBySupabaseId } from "../../utils/socketUtils.js";

// Обработчик отправки сообщения: проверяет текст, участника комнаты и рассылает событие всем клиентам.
export function handleSendMessage(socket, chatNamespace) {
  return async ({ roomId, content }) => {
    try {
      if (!content || !content.trim()) {
        return socket.emit("error", { message: "Сообщение не может быть пустым" });
      }

      const user = await getUserBySupabaseId(socket.data.user.sub);
      const member = await prisma.roomMember.findUnique({
        where: { roomId_userId: { roomId, userId: user.id } }
      });

      if (!member) {
        return socket.emit("error", { message: "Вы не являетесь участником этой комнаты" });
      }

      const message = await messageService.createMessage(roomId, user.id, content.trim());

      chatNamespace.to(roomId).emit("message:receive", {
        id: message.id,
        content: message.content,
        senderId: message.senderId,
        senderName: message.sender?.name || message.sender?.email,
        senderEmail: message.sender?.email,
        roomId: message.roomId,
        createdAt: message.createdAt
      });
    } catch (error) {
      socket.emit("error", { message: error.message });
    }
  };
}

// При разрыве соединения уведомляем комнаты пользователя об offline-статусе.
export function handleDisconnect(socket, chatNamespace) {
  return async () => {
    try {
      if (!socket.data.user) return;

      const user = await getUserBySupabaseId(socket.data.user.sub);
      const rooms = await prisma.roomMember.findMany({ where: { userId: user.id } });

      for (const member of rooms) {
        chatNamespace.to(member.roomId).emit("user:offline", {
          userId: user.id,
          username: user.name || user.email
        });
      }
    } catch (_error) {
      // Ошибка при disconnect не критична, поэтому не прерываем работу сервера.
    }
  };
}
