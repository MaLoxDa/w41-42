import { createServer } from "node:http";
import { Server } from "socket.io";
import app from "./app.js";
import { config } from "./config/env.js";
import { initializeSocket } from "./socket/index.js";

// HTTP-сервер нужен Socket.io, чтобы REST API и WebSocket работали на одном порту.
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: config.clientOrigin,
    credentials: true
  }
});

// Сохраняем io внутри Express-приложения на случай обращения из других модулей.
app.set("io", io);
initializeSocket(io);

httpServer.listen(config.port, () => {
  console.log(`Сервер запущен: http://localhost:${config.port}`);
  console.log(`Swagger доступен: http://localhost:${config.port}/api-docs`);
});
