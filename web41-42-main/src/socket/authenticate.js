import { verifyAccessToken } from "../utils/jwt.js";

// Socket.io middleware проверяет JWT перед установкой постоянного соединения.
export function socketAuthenticate(socket, next) {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error("Токен не предоставлен"));
  }

  try {
    const payload = verifyAccessToken(token);
    socket.data.user = payload;
    next();
  } catch (_error) {
    next(new Error("Недействительный или просроченный токен"));
  }
}
