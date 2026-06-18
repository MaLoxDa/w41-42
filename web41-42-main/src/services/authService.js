import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { prisma } from "../config/prismaClient.js";
import { AppError } from "../utils/AppError.js";
import { signAccessToken } from "../utils/jwt.js";

// Регистрация создает пользователя в локальной базе и возвращает объект session с access_token.
export async function register(email, password, name) {
  const normalizedEmail = email.toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (exists) {
    throw new AppError("Пользователь с таким email уже существует", 400);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      passwordHash,
      name: name || normalizedEmail.split("@")[0],
      supabaseId: randomUUID()
    }
  });

  const accessToken = signAccessToken(user);
  return {
    user: sanitizeUser(user),
    session: buildSession(accessToken)
  };
}

// Авторизация проверяет пароль и возвращает JWT-токен.
export async function login(email, password) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

  if (!user) {
    throw new AppError("Неверный email или пароль", 401);
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError("Неверный email или пароль", 401);
  }

  const accessToken = signAccessToken(user);
  return { session: buildSession(accessToken) };
}

// Локальный logout не инвалидирует JWT, но оставлен для соответствия REST API из методички.
export async function logout(_accessToken) {
  return { message: "Выход выполнен" };
}

// getMe используется клиентом при загрузке страницы чата, чтобы отобразить текущего пользователя.
export async function getMe(supabaseId) {
  const user = await prisma.user.findUnique({ where: { supabaseId } });

  if (!user) {
    throw new AppError("Пользователь не найден", 404);
  }

  return sanitizeUser(user);
}

// Удаляем пароль из ответа клиенту.
function sanitizeUser(user) {
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

// Формат session совпадает с коллекцией Postman и клиентским api.js.
function buildSession(accessToken) {
  return {
    access_token: accessToken,
    refresh_token: "",
    expires_in: 60 * 60 * 24 * 7,
    token_type: "bearer"
  };
}
