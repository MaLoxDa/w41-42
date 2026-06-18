import { prisma } from "../config/prismaClient.js";
import { AppError } from "../utils/AppError.js";
import { getUserBySupabaseId } from "../utils/socketUtils.js";

// Возвращает историю сообщений выбранной комнаты вместе с данными отправителя.
export async function getMessages(roomId, supabaseId) {
  const user = await getUserBySupabaseId(supabaseId);
  const room = await prisma.room.findUnique({ where: { id: roomId } });

  if (!room) {
    throw new AppError("Комната не найдена", 404);
  }

  const member = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId, userId: user.id } }
  });

  if (!member) {
    throw new AppError("Сначала присоединитесь к комнате", 403);
  }

  return prisma.message.findMany({
    where: { roomId },
    orderBy: { createdAt: "asc" },
    include: { sender: { select: { id: true, name: true, email: true } } }
  });
}

// Создает сообщение при Socket.io-событии message:send.
export async function createMessage(roomId, senderId, content) {
  const room = await prisma.room.findUnique({ where: { id: roomId } });

  if (!room) {
    throw new AppError("Комната не найдена", 404);
  }

  return prisma.message.create({
    data: { roomId, senderId, content },
    include: { sender: { select: { id: true, name: true, email: true } } }
  });
}
