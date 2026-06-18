import dotenv from "dotenv";

// Загружаем переменные окружения из файла .env перед стартом приложения.
dotenv.config();

// Единая конфигурация помогает не обращаться к process.env во всех файлах проекта.
export const config = {
  port: Number(process.env.PORT || 3000),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
  jwtSecret: process.env.JWT_SECRET || "dev_secret_change_me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d"
};
