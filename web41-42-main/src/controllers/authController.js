import * as authService from "../services/authService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";

// Контроллер регистрации передает данные в сервис и возвращает пользователя с сессией.
export const register = asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;
  const data = await authService.register(email, password, name);
  res.status(201).json(data);
});

// Контроллер входа возвращает session.access_token для REST и Socket.io.
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const data = await authService.login(email, password);
  res.status(200).json(data);
});

// Контроллер выхода проверяет наличие Bearer-токена и возвращает подтверждение.
export const logout = asyncHandler(async (req, res) => {
  const token = req.headers.authorization?.split(" ")?.[1];

  if (!token) {
    throw new AppError("Токен не предоставлен", 401);
  }

  const data = await authService.logout(token);
  res.status(200).json(data);
});

// Контроллер текущего пользователя нужен клиенту при открытии chat.html.
export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.sub);
  res.status(200).json({ user });
});
