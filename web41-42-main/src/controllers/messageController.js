import * as messageService from "../services/messageService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Получение истории остается REST-запросом, а создание сообщений перенесено в Socket.io.
export const getMessages = asyncHandler(async (req, res) => {
  const messages = await messageService.getMessages(req.params.id, req.user.sub);
  res.status(200).json({ messages });
});
