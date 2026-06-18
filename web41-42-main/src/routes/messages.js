import { Router } from "express";
import * as messageController from "../controllers/messageController.js";
import { authenticate } from "../middlewares/authenticate.js";

// В этом роутере оставлено только чтение истории сообщений.
const router = Router({ mergeParams: true });

router.get("/", authenticate, messageController.getMessages);

export default router;
