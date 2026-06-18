import { PrismaClient } from "@prisma/client";

// Один экземпляр PrismaClient используется во всем приложении, чтобы не создавать лишние подключения.
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma || new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"]
});

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
