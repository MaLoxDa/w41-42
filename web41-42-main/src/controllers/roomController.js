import * as roomService from "../services/roomService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Возвращает список всех комнат для левого меню клиента.
export const getRooms = asyncHandler(async (_req, res) => {
  const rooms = await roomService.getRooms();
  res.status(200).json({ rooms });
});

// Возвращает конкретную комнату по id.
export const getRoomById = asyncHandler(async (req, res) => {
  const room = await roomService.getRoomById(req.params.id);
  res.status(200).json({ room });
});

// Возвращает идентификаторы комнат текущего пользователя.
export const getMyRooms = asyncHandler(async (req, res) => {
  const rooms = await roomService.getMyRooms(req.user.sub);
  res.status(200).json({ rooms });
});

// Создает новую комнату и добавляет автора в участники.
export const createRoom = asyncHandler(async (req, res) => {
  const room = await roomService.createRoom(req.body.name, req.user.sub);
  res.status(201).json({ room });
});

// Удаляет комнату. В данной практической работе роль администратора не выделяется.
export const deleteRoom = asyncHandler(async (req, res) => {
  await roomService.deleteRoom(req.params.id);
  res.status(204).send();
});
