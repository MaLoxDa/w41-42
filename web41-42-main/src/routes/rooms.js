import { Router } from "express";
import * as roomController from "../controllers/roomController.js";
import { authenticate } from "../middlewares/authenticate.js";
import { createRoomSchema, validateBody } from "../validators/room.js";
import messagesRouter from "./messages.js";

// REST-маршруты комнат. Вход и выход из комнат реализованы через Socket.io.
const router = Router();

router.get("/", roomController.getRooms);
router.get("/my", authenticate, roomController.getMyRooms);
router.post("/", authenticate, validateBody(createRoomSchema), roomController.createRoom);
router.get("/:id", roomController.getRoomById);
router.delete("/:id", authenticate, roomController.deleteRoom);
router.use("/:id/messages", messagesRouter);

export default router;
