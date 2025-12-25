/* ============================================
   friends.js — Ultra Premium Neon Edition
   ============================================ */

let currentFriendsTab = "list";

/* ============================================
   التبديل بين تبويبات الأصدقاء
   ============================================ */
function switchFriendsTab(tab) {
    currentFriendsTab = tab;

    const tabs = document.querySelectorAll(".inner-tab");
    tabs.forEach(t => t.classList.remove("active"));

    const activeTab = document.querySelector(`.inner-tab[onclick="switchFriendsTab('${tab}')"]`);
    if (activeTab) activeTab.classList.add("active");

    renderFriendsTab();
}

/* ============================================
   عرض محتوى التبويب
   ============================================ */
function renderFriendsTab() {
    const container = document.getElementById("friends-content");

    if (currentFriendsTab === "list") {
        renderFriendsList(container);
    } 
    else if (currentFriendsTab === "requests") {
        renderFriendRequests(container);
    } 
    else if (currentFriendsTab === "add") {
        renderAddFriend(container);
    }
}

/* ============================================
   قائمة الأصدقاء
   ============================================ */
function renderFriendsList(container) {
    container.innerHTML = `<h3 class="screen-title">قائمة الأصدقاء</h3>`;

    const list = document.createElement("div");
    container.appendChild(list);

    // بيانات تجريبية
    const dummyFriends = [
        { name: "أحمد", status: "متصل", avatar: "A" },
        { name: "سارة", status: "غير متصل", avatar: "S" }
    ];

    dummyFriends.forEach(friend => {
        const card = document.createElement("div");
        card.className = "friend-card";

        card.innerHTML = `
            <div class="friend-avatar">${friend.avatar}</div>
            <div>
                <div class="friend-name">${friend.name}</div>
                <div class="friend-status">${friend.status}</div>
            </div>
        `;

        list.appendChild(card);
    });
}

/* ============================================
   طلبات الصداقة
   ============================================ */
function renderFriendRequests(container) {
    container.innerHTML = `<h3 class="screen-title">طلبات الصداقة</h3>`;

    const list = document.createElement("div");
    container.appendChild(list);

    // بيانات تجريبية
    const dummyRequests = [
        { name: "رامي", avatar: "R" },
        { name: "ليلى", avatar: "L" }
    ];

    dummyRequests.forEach(req => {
        const card = document.createElement("div");
        card.className = "request-card";

        card.innerHTML = `
            <div class="friend-avatar">${req.avatar}</div>
            <div class="friend-name">${req.name}</div>

            <div style="display:flex; gap:10px;">
                <button class="request-btn request-accept" onclick="acceptFriend('${req.name}')">قبول</button>
                <button class="request-btn request-reject" onclick="rejectFriend('${req.name}')">رفض</button>
            </div>
        `;

        list.appendChild(card);
    });
}

/* ============================================
   إضافة صديق
   ============================================ */
function renderAddFriend(container) {
    container.innerHTML = `
        <h3 class="screen-title">إضافة صديق</h3>

        <input id="add-friend-input" 
               type="text" 
               placeholder="اكتب اسم المستخدم..." 
               style="
                    width:100%;
                    padding:14px;
                    border-radius:16px;
                    border:none;
                    background:#0d0d0d;
                    color:white;
                    font-size:16px;
                    margin-bottom:14px;
               " />

        <button class="add-friend-btn" onclick="sendFriendRequest()">إرسال طلب</button>
    `;
}

/* ============================================
   قبول طلب صداقة
   ============================================ */
function acceptFriend(name) {
    console.log("تم قبول:", name);
    // سيتم ربطها بـ Firebase في الملف التالي
}

/* ============================================
   رفض طلب صداقة
   ============================================ */
function rejectFriend(name) {
    console.log("تم رفض:", name);
}

/* ============================================
   إرسال طلب صداقة
   ============================================ */
function sendFriendRequest() {
    const input = document.getElementById("add-friend-input");
    const username = input.value.trim();

    if (!username) return;

    console.log("إرسال طلب إلى:", username);

    input.value = "";

    // سيتم ربطها بـ Firebase في الملف التالي
}