import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

// Токен хранит supabaseId в поле sub, как это предполагается в методичке для WebSocket-аутентификации.
export function signAccessToken(user) {
  return jwt.sign(
    { sub: user.supabaseId, email: user.email, name: user.name },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

// Проверка токена вынесена в отдельную функцию для HTTP middleware и Socket.io middleware.
export function verifyAccessToken(token) {
  return jwt.verify(token, config.jwtSecret);
}
