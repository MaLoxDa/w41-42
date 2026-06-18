// Модуль ui управляет DOM-элементами и визуальным состоянием страниц.
const ui = {
  currentTab: "login",

  switchTab(tab) {
    this.currentTab = tab;
    const loginTab = document.getElementById("tab-login");
    const registerTab = document.getElementById("tab-register");
    const nameField = document.getElementById("field-name");
    const submit = document.getElementById("auth-submit");

    if (!loginTab || !registerTab) return;

    loginTab.className = tab === "login"
      ? "flex-1 py-2 rounded text-sm font-medium transition-colors tab-active"
      : "flex-1 py-2 rounded text-sm font-medium transition-colors tab-inactive";
    registerTab.className = tab === "register"
      ? "flex-1 py-2 rounded text-sm font-medium transition-colors tab-active"
      : "flex-1 py-2 rounded text-sm font-medium transition-colors tab-inactive";

    loginTab.style.background = tab === "login" ? "#5865f2" : "transparent";
    loginTab.style.color = tab === "login" ? "white" : "#b5bac1";
    registerTab.style.background = tab === "register" ? "#5865f2" : "transparent";
    registerTab.style.color = tab === "register" ? "white" : "#b5bac1";

    nameField?.classList.toggle("hidden", tab !== "register");
    if (submit) submit.textContent = tab === "login" ? "Войти" : "Зарегистрироваться";
    this.clearError("auth-error");
  },

  showError(id, message) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = message;
    el.classList.remove("hidden");
  },

  clearError(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = "";
    el.classList.add("hidden");
  },

  renderRooms(rooms, currentRoomId, onSelect) {
    const list = document.getElementById("rooms-list");
    if (!list) return;
    list.innerHTML = "";

    rooms.forEach((room) => {
      const li = document.createElement("li");
      li.className = `px-3 py-2 rounded cursor-pointer text-sm transition-colors ${room.id === currentRoomId ? "bg-[#404249] text-white" : "text-[#b5bac1] hover:bg-[#35373c] hover:text-white"}`;
      li.textContent = `# ${room.name}`;
      li.addEventListener("click", () => onSelect(room));
      list.appendChild(li);
    });
  },

  renderMessages(messages, currentUserId) {
    const area = document.getElementById("messages-area");
    if (!area) return;
    Array.from(area.children).forEach((el) => {
      if (!["empty-state", "join-state"].includes(el.id)) el.remove();
    });
    messages.forEach((msg) => area.appendChild(this.createMessageEl(msg, currentUserId)));
    area.scrollTop = area.scrollHeight;
  },

  clearMessages() {
    const area = document.getElementById("messages-area");
    if (!area) return;
    Array.from(area.children).forEach((el) => {
      if (!["empty-state", "join-state"].includes(el.id)) el.remove();
    });
  },

  appendMessage(msg, currentUserId) {
    const area = document.getElementById("messages-area");
    if (!area) return;
    area.appendChild(this.createMessageEl(msg, currentUserId));
    area.scrollTop = area.scrollHeight;
  },

  createMessageEl(msg, currentUserId) {
    const isOwn = msg.senderId === currentUserId;
    const div = document.createElement("div");
    div.className = `flex ${isOwn ? "justify-end" : "justify-start"}`;
    div.innerHTML = `
      <div class="max-w-[70%] ${isOwn ? "bg-[#5865f2]" : "bg-[#383a40]"} rounded-lg px-3 py-2">
        <p class="text-[11px] text-[#d4d7dc] mb-1">${escapeHtml(msg.senderName || msg.sender?.name || msg.senderEmail || msg.sender?.email || "Пользователь")}</p>
        <p class="text-sm text-white whitespace-pre-wrap">${escapeHtml(msg.content)}</p>
      </div>
    `;
    return div;
  },

  renderMembers(members, onlineIds) {
    const list = document.getElementById("members-list");
    if (!list) return;
    list.innerHTML = "";

    members.forEach((user) => {
      const li = document.createElement("li");
      li.className = "flex items-center gap-2 px-2 py-1 rounded text-sm text-[#b5bac1]";
      const letter = (user.name || user.email || "?").charAt(0).toUpperCase();
      const isOnline = onlineIds.has(user.id);
      li.innerHTML = `
        <div class="relative w-7 h-7 rounded-full bg-[#5865f2] flex items-center justify-center text-white text-xs font-bold">
          ${escapeHtml(letter)}
          <span class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#2b2d31] ${isOnline ? "bg-green-500" : "bg-gray-500"}"></span>
        </div>
        <span class="truncate">${escapeHtml(user.name || user.email)}</span>
      `;
      list.appendChild(li);
    });
  },

  setRoomHeader(room) {
    document.getElementById("room-title").textContent = room ? `# ${room.name}` : "Выберите комнату";
    document.getElementById("room-subtitle").textContent = room ? "Комната активна" : "Сообщения появятся после входа в комнату";
    document.getElementById("btn-leave-room").classList.toggle("hidden", !room);
  },

  setInputEnabled(enabled) {
    const input = document.getElementById("message-input");
    const btn = document.getElementById("btn-send");
    if (!input || !btn) return;
    input.disabled = !enabled;
    btn.disabled = !enabled;
    input.placeholder = enabled ? "Написать сообщение..." : "Сообщения недоступны — выберите комнату";
  },

  showEmptyState() {
    document.getElementById("empty-state")?.classList.remove("hidden");
    document.getElementById("join-state")?.classList.add("hidden");
  },

  showJoinState(room) {
    document.getElementById("room-title").textContent = `# ${room.name}`;
    document.getElementById("empty-state")?.classList.add("hidden");
    document.getElementById("join-state")?.classList.remove("hidden");
  },

  showModal() {
    document.getElementById("modal-create-room")?.classList.remove("hidden");
    document.getElementById("input-room-name")?.focus();
  },

  hideModal() {
    document.getElementById("modal-create-room")?.classList.add("hidden");
    document.getElementById("input-room-name").value = "";
    this.clearError("room-error");
  },

  setUser(user) {
    const name = user.name || user.email;
    document.getElementById("user-name").textContent = name;
    document.getElementById("user-avatar").textContent = name.charAt(0).toUpperCase();
  }
};

// Простое экранирование защищает интерфейс от вставки HTML через сообщения.
function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#039;",
    '"': "&quot;"
  }[char]));
}
