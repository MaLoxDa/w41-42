import { z } from "zod";
import { AppError } from "../utils/AppError.js";

// Схема регистрации проверяет email, пароль и необязательное имя пользователя.
export const registerSchema = z.object({
  email: z.string().email("Введите корректный email"),
  password: z.string().min(8, "Пароль должен содержать минимум 8 символов"),
  name: z.string().min(1, "Имя не должно быть пустым").optional()
});

// Схема входа проверяет учетные данные пользователя.
export const loginSchema = z.object({
  email: z.string().email("Введите корректный email"),
  password: z.string().min(8, "Пароль должен содержать минимум 8 символов")
});

// Универсальная функция валидации тела запроса через Zod.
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
