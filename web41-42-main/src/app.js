import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { config } from "./config/env.js";
import authRouter from "./routes/auth.js";
import roomsRouter from "./routes/rooms.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { swaggerUi, spec } from "../docs/swagger.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// Helmet настроен так, чтобы разрешить Tailwind CDN и клиентский Socket.io-скрипт.
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", config.clientOrigin],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com"],
      connectSrc: ["'self'", config.clientOrigin, "ws://localhost:3000", "http://localhost:3000"],
      imgSrc: ["'self'", "data:"],
      fontSrc: ["'self'", "data:"]
    }
  }
}));

app.use(cors({ origin: config.clientOrigin, credentials: true }));
app.use(express.json());
app.use(morgan("dev"));

// Сервер одновременно отдает API и статический фронтенд из public.
app.use(express.static(join(__dirname, "..", "public")));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(spec));
app.use("/api/auth", authRouter);
app.use("/api/rooms", roomsRouter);

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use(errorHandler);

export default app;
