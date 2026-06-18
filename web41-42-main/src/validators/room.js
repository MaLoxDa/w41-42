import { z } from "zod";
import { AppError } from "../utils/AppError.js";

// Создание комнаты требует непустое название.
export const createRoomSchema = z.object({
  name: z.string().trim().min(1, "Название комнаты не должно быть пустым")
});

// Общая функция проверки данных запроса.
export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const message = result.error?.errors?.[0]?.message || "Invalid request data";
      return next(new AppError(message, 400));
    }

    req.body = result.data;
    next();
  };
}
