// main.js связывает REST API, Socket.io и пользовательский интерфейс.
const state = {
  user: null,
  rooms: [],
  myRoomIds: new Set(),
  currentRoom: null,
  pendingRoom: null,
  members: [],
  onlineIds: new Set()
};

const authForm = document.getElementById("auth-form");
if (authForm) {
  document.getElementById("tab-login").addEventListener("click", () => ui.switchTab("login"));
  document.getElementById("tab-register").addEventListener("click", () => ui.switchTab("register"));
  ui.switchTab("login");

  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    ui.clearError("auth-error");

    const email = document.getElementById("input-email").value.trim();
    const password = document.getElementById("input-password").value.trim();

    try {
      if (ui.currentTab === "register") {
        const name = document.getElementById("input-name").value.trim();
        await api.register(email, password, name);
      }

      const data = await api.login(email, password);
      localStorage.setItem("token", data.session.access_token);
      localStorage.setItem("user_email", email);
      window.location.href = "/chat.html";
    } catch (error) {
      ui.showError("auth-error", error.message);
    }
  });
}

const roomsList = document.getElementById("rooms-list");
if (roomsList) {
  if (!api.getToken()) {
    window.location.href = "/login.html";
  } else {
    initChat();
  }
}

async function initChat() {
  try {
    state.user = await api.getMe();
    ui.setUser(state.user);

    socketClient.connect(api.getToken());

    socketClient.onMessage((msg) => {
      if (msg.roomId === state.currentRoom?.id) {
        ui.appendMessage(msg, state.user.id);
      }
    });

    socketClient.onRoomUsers((members) => {
      state.members = members;
      state.onlineIds = new Set(members.map((member) => member.id));
      ui.renderMembers(state.members, state.onlineIds);
    });

    socketClient.onUserOnline(({ userId }) => {
      if (state.currentRoom) {
        state.onlineIds.add(userId);
        ui.renderMembers(state.members, state.onlineIds);
      }
    });

    socketClient.onUserOffline(({ userId }) => {
      if (state.currentRoom) {
        state.onlineIds.delete(userId);
        ui.renderMembers(state.members, state.onlineIds);
      }
    });

    socketClient.onError(({ message }) => {
      console.error("Socket error:", message);
    });

    socketClient.onRoomJoined(({ roomId }) => {
      state.myRoomIds.add(roomId);
      ui.renderRooms(state.rooms, state.currentRoom?.id, selectRoom);
    });

    socketClient.onRoomLeft(({ roomId }) => {
      state.myRoomIds.delete(roomId);
      ui.renderRooms(state.rooms, state.currentRoom?.id, selectRoom);
    });

    await loadRooms();
    bindChatEvents();
  } catch (error) {
    localStorage.clear();
    window.location.href = "/login.html";
  }
}

function bindChatEvents() {
  document.getElementById("btn-logout").addEventListener("click", async () => {
    try {
      await api.logout();
    } finally {
      localStorage.clear();
      socketClient.disconnect();
      window.location.href = "/login.html";
    }
  });

  document.getElementById("btn-create-room").addEventListener("click", () => ui.showModal());
  document.getElementById("btn-cancel-room").addEventListener("click", () => ui.hideModal());
  document.getElementById("btn-confirm-room").addEventListener("click", async () => {
    const name = document.getElementById("input-room-name").value.trim();

    try {
      const room = await api.createRoom(name);
      state.rooms.push(room);
      state.myRoomIds.add(room.id);
      ui.renderRooms(state.rooms, state.currentRoom?.id, selectRoom);
      ui.hideModal();
      joinRoom(room);
    } catch (error) {
      const errEl = document.getElementById("room-error");
      errEl.textContent = error.message;
      errEl.classList.remove("hidden");
    }
  });

  document.getElementById("btn-leave-room").addEventListener("click", () => {
    if (!state.currentRoom) return;

    const roomId = state.currentRoom.id;
    socketClient.leaveRoom(roomId);
    state.currentRoom = null;
    state.members = [];
    state.onlineIds = new Set();
    localStorage.removeItem("currentRoomId");
    if (state.myRoomIds.has(roomId)) state.myRoomIds.delete(roomId);
    ui.setRoomHeader(null);
    ui.setInputEnabled(false);
    ui.clearMessages();
    ui.showEmptyState();
    ui.renderMembers([], new Set());
    ui.renderRooms(state.rooms, null, selectRoom);
  });

  document.getElementById("btn-join-room").addEventListener("click", () => joinRoom(state.pendingRoom));

  document.getElementById("message-form").addEventListener("submit", (e) => {
    e.preventDefault();
    sendMessage();
  });
}

async function loadRooms() {
  const [rooms, myRoomIds] = await Promise.all([api.getRooms(), api.getMyRooms()]);
  state.rooms = rooms;
  state.myRoomIds = new Set(myRoomIds);

  const savedRoomId = localStorage.getItem("currentRoomId");
  const savedRoom = state.rooms.find((room) => room.id === savedRoomId);

  if (savedRoom && state.myRoomIds.has(savedRoom.id)) {
    joinRoom(savedRoom);
  }

  ui.renderRooms(state.rooms, state.currentRoom?.id, selectRoom);
}

function selectRoom(room) {
  if (state.currentRoom?.id === room.id) return;

  if (state.currentRoom) {
    state.currentRoom = null;
    state.members = [];
    state.onlineIds = new Set();
    ui.setInputEnabled(false);
    ui.clearMessages();
  }

  if (state.myRoomIds.has(room.id)) {
    joinRoom(room);
  } else {
    state.pendingRoom = room;
    ui.showJoinState(room);
    ui.setRoomHeader(room);
    ui.setInputEnabled(false);
    ui.renderRooms(state.rooms, room.id, selectRoom);
  }
}

async function joinRoom(room) {
  if (!room) return;

  state.currentRoom = room;
  state.pendingRoom = null;
  state.members = [];
  state.onlineIds = new Set();

  localStorage.setItem("currentRoomId", room.id);
  if (!state.myRoomIds.has(room.id)) state.myRoomIds.add(room.id);

  ui.setRoomHeader(room);
  ui.setInputEnabled(true);
  ui.clearMessages();
  document.getElementById("empty-state").classList.add("hidden");
  document.getElementById("join-state").classList.add("hidden");
  ui.renderRooms(state.rooms, room.id, selectRoom);

  socketClient.joinRoom(room.id);

  const messages = await api.getMessages(room.id);
  ui.renderMessages(messages.map((msg) => ({
    id: msg.id,
    content: msg.content,
    senderId: msg.senderId,
    senderName: msg.sender?.name,
    senderEmail: msg.sender?.email,
    roomId: msg.roomId,
    createdAt: msg.createdAt
  })), state.user.id);
}

function sendMessage() {
  const input = document.getElementById("message-input");
  const content = input.value.trim();

  if (!content || !state.currentRoom) return;
  socketClient.sendMessage(state.currentRoom.id, content);
  input.value = "";
}
