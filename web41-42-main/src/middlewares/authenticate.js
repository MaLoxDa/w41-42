import { AppError } from "../utils/AppError.js";
import { verifyAccessToken } from "../utils/jwt.js";

// Middleware защищает REST-маршруты: достает Bearer-токен и записывает payload в req.user.
export function authenticate(req, _res, next) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.split(" ")[1] : null;

  if (!token) {
    return next(new AppError("Токен не предоставлен", 401));
  }

  try {
    req.user = verifyAccessToken(token);
    next();
  } catch (_error) {
    next(new AppError("Недействительный или просроченный токен", 401));
  }
}
