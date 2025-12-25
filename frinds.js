/* ============================================
   friends.js — نظام الأصدقاء (واجهة فقط الآن)
   ============================================ */

/* بيانات تجريبية — سيتم استبدالها بـ Firebase لاحقًا */
let friendsList = [
    { name: "أحمد", status: "متصل" },
    { name: "سامي", status: "غير متصل" }
];

let friendRequests = [
    { name: "خالد" },
    { name: "نور" }
];

/* ============================================
   عرض قائمة الأصدقاء
   ============================================ */
function renderFriendsList() {
    const content = document.getElementById("friends-content");
    content.innerHTML = "";

    if (friendsList.length === 0) {
        content.innerHTML = `<p class="text-soft">لا يوجد أصدقاء بعد…</p>`;
        return;
    }

    friendsList.forEach(friend => {
        content.innerHTML += `
            <div class="list-item">
                <div>
                    <div class="name">${friend.name}</div>
                    <div class="status">${friend.status}</div>
                </div>
                <button class="small-btn">مراسلة</button>
            </div>
        `;
    });
}

/* ============================================
   عرض طلبات الصداقة
   ============================================ */
function renderFriendRequests() {
    const content = document.getElementById("friends-content");
    content.innerHTML = "";

    if (friendRequests.length === 0) {
        content.innerHTML = `<p class="text-soft">لا توجد طلبات صداقة…</p>`;
        return;
    }

    friendRequests.forEach(req => {
        content.innerHTML += `
            <div class="list-item">
                <div class="name">${req.name}</div>
                <div>
                    <button class="small-btn" onclick="acceptRequest('${req.name}')">قبول</button>
                    <button class="small-btn" style="background:#444" onclick="rejectRequest('${req.name}')">رفض</button>
                </div>
            </div>
        `;
    });
}

/* ============================================
   قبول طلب صداقة
   ============================================ */
function acceptRequest(name) {
    friendsList.push({ name: name, status: "غير متصل" });
    friendRequests = friendRequests.filter(r => r.name !== name);
    switchFriendsTab("requests");
}

/* ============================================
   رفض طلب صداقة
   ============================================ */
function rejectRequest(name) {
    friendRequests = friendRequests.filter(r => r.name !== name);
    switchFriendsTab("requests");
}

/* ============================================
   إضافة صديق جديد
   ============================================ */
function addFriendById() {
    const input = document.getElementById("add-friend-input");
    const id = input.value.trim();

    if (id === "") {
        alert("الرجاء إدخال معرف اللاعب");
        return;
    }

    alert("تم إرسال طلب الصداقة إلى: " + id);
    input.value = "";
}

/* ============================================
   تعديل تبويب "إضافة صديق" في ui.js
   ============================================ */
function renderAddFriendTab() {
    const content = document.getElementById("friends-content");

    content.innerHTML = `
        <p class="text-soft">أدخل معرف اللاعب لإضافته:</p>
        <input id="add-friend-input" type="text" placeholder="Player ID"
            style="width:100%;padding:10px;border-radius:var(--radius);margin-top:10px;">
        <button class="small-btn" style="margin-top:10px;" onclick="addFriendById()">إضافة</button>
    `;
}