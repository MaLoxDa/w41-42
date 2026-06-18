import { prisma } from "../config/prismaClient.js";
import { AppError } from "../utils/AppError.js";
import { getUserBySupabaseId } from "../utils/socketUtils.js";

// Возвращает идентификаторы комнат, в которых состоит текущий пользователь.
export async function getMyRooms(supabaseId) {
  const user = await getUserBySupabaseId(supabaseId);
  const members = await prisma.roomMember.findMany({ where: { userId: user.id } });
  return members.map((member) => member.roomId);
}

// Получает комнату по id или выбрасывает ошибку 404.
export async function getRoomById(id) {
  const room = await prisma.room.findUnique({ where: { id } });

  if (!room) {
    throw new AppError("Комната не найдена", 404);
  }

  return room;
}

// Возвращает все созданные комнаты.
export async function getRooms() {
  return prisma.room.findMany({ orderBy: { createdAt: "asc" } });
}

// Создает комнату и автоматически добавляет создателя в участники.
export async function createRoom(name, supabaseId) {
  const user = await getUserBySupabaseId(supabaseId);
  const normalizedName = name.trim();
  const existing = await prisma.room.findUnique({ where: { name: normalizedName } });

  if (existing) {
    throw new AppError("Комната с таким названием уже существует", 400);
  }

  const room = await prisma.room.create({ data: { name: normalizedName } });
  await prisma.roomMember.create({ data: { roomId: room.id, userId: user.id } });

  return room;
}

// Удаляет комнату вместе с сообщениями и участниками благодаря onDelete: Cascade.
export async function deleteRoom(id) {
  const room = await prisma.room.findUnique({ where: { id } });

  if (!room) {
    throw new AppError("Комната не найдена", 404);
  }

  await prisma.room.delete({ where: { id } });
}

// Добавляет пользователя в комнату. Если он уже состоит в ней, возвращает существующую запись.
export async function joinRoom(roomId, supabaseId) {
  const user = await getUserBySupabaseId(supabaseId);
  const room = await prisma.room.findUnique({ where: { id: roomId } });

  if (!room) {
    throw new AppError("Комната не найдена", 404);
  }

  const existing = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId, userId: user.id } }
  });

  if (existing) {
    return existing;
  }

  return prisma.roomMember.create({ data: { roomId, userId: user.id } });
}

// Удаляет пользователя из комнаты при событии room:leave.
export async function leaveRoom(roomId, supabaseId) {
  const user = await getUserBySupabaseId(supabaseId);
  const member = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId, userId: user.id } }
  });

  if (!member) {
    throw new AppError("Вы не в этой комнате", 400);
  }

  await prisma.roomMember.delete({ where: { id: member.id } });
}
