/* ============================================
   chat.js — Ultra Premium Neon Edition
   ============================================ */

let currentChatUser = null;

/* ============================================
   عرض قائمة المحادثات
   ============================================ */
function renderChatList() {
    const container = document.getElementById("chat-content");

    container.innerHTML = `
        <h3 class="screen-title">المحادثات</h3>
        <div id="chat-list"></div>
    `;

    const list = document.getElementById("chat-list");

    // سيتم استبدال هذا لاحقًا ببيانات Firebase
    const dummyChats = [
        { name: "أحمد", avatar: "A" },
        { name: "سارة", avatar: "S" },
        { name: "رامي", avatar: "R" }
    ];

    dummyChats.forEach(chat => {
        const item = document.createElement("div");
        item.className = "chat-list-item";
        item.onclick = () => openChat(chat.name);

        item.innerHTML = `
            <div class="chat-avatar">${chat.avatar}</div>
            <div class="chat-name">${chat.name}</div>
        `;

        list.appendChild(item);
    });
}

/* ============================================
   فتح محادثة
   ============================================ */
function openChat(username) {
    currentChatUser = username;

    const container = document.getElementById("chat-content");

    container.innerHTML = `
        <h3 class="screen-title">${username}</h3>

        <div id="chat-window"></div>

        <div id="chat-input-box">
            <input id="chat-input" type="text" placeholder="اكتب رسالة..." />
            <button id="chat-send-btn" onclick="sendMessage()">➤</button>
        </div>
    `;

    loadMessages(username);
}

/* ============================================
   تحميل الرسائل (محاكاة)
   ============================================ */
function loadMessages(username) {
    const windowDiv = document.getElementById("chat-window");

    // رسائل تجريبية
    const msgs = [
        { from: "me", text: "مرحبا يا " + username },
        { from: "them", text: "أهلاً وديع!" }
    ];

    msgs.forEach(msg => {
        const div = document.createElement("div");
        div.className = "message " + msg.from + " new";
        div.textContent = msg.text;
        windowDiv.appendChild(div);
    });

    windowDiv.scrollTop = windowDiv.scrollHeight;
}

/* ============================================
   إرسال رسالة
   ============================================ */
function sendMessage() {
    const input = document.getElementById("chat-input");
    const text = input.value.trim();
    if (!text) return;

    const windowDiv = document.getElementById("chat-window");

    const div = document.createElement("div");
    div.className = "message me new";
    div.textContent = text;

    windowDiv.appendChild(div);
    windowDiv.scrollTop = windowDiv.scrollHeight;

    input.value = "";

    // إرسال إلى Firebase (في الملف التالي)
    sendMessageToFirebase(currentChatUser, text);
}