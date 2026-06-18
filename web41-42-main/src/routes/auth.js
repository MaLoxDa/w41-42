import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { authenticate } from "../middlewares/authenticate.js";
import { loginSchema, registerSchema, validateBody } from "../validators/auth.js";

// Маршруты авторизации соответствуют коллекции Postman и клиентскому модулю api.js.
const router = Router();

router.post("/register", validateBody(registerSchema), authController.register);
router.post("/login", validateBody(loginSchema), authController.login);
router.post("/logout", authenticate, authController.logout);
router.get("/me", authenticate, authController.getMe);

export default router;
