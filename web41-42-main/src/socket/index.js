import { socketAuthenticate } from "./authenticate.js";
import { handleJoinRoom, handleLeaveRoom } from "./handlers/roomHandler.js";
import { handleSendMessage, handleDisconnect } from "./handlers/messageHandler.js";

// Инициализация пространства имен /chat и регистрация обработчиков событий Socket.io.
export function initializeSocket(io) {
  const chatNamespace = io.of("/chat");

  chatNamespace.use(socketAuthenticate);

  chatNamespace.on("connection", (socket) => {
    socket.on("room:join", handleJoinRoom(socket, chatNamespace));
    socket.on("room:leave", handleLeaveRoom(socket, chatNamespace));
    socket.on("message:send", handleSendMessage(socket, chatNamespace));
    socket.on("disconnect", handleDisconnect(socket, chatNamespace));

    // Ошибки от клиента не должны останавливать namespace.
    socket.on("error", () => {});
  });
}
