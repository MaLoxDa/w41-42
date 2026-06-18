import { prisma } from "../config/prismaClient.js";
import { AppError } from "./AppError.js";

// Получаем пользователя по идентификатору из JWT. В методичке это поле называется supabaseId.
export async function getUserBySupabaseId(supabaseId) {
  const user = await prisma.user.findUnique({ where: { supabaseId } });

  if (!user) {
    throw new AppError("Пользователь не найден", 404);
  }

  return user;
}
