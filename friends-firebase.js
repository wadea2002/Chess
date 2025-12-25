/* ============================================
   friends-firebase.js — Ultra Premium Neon Edition
   ============================================ */

const friendsDB = firebase.firestore();

/* ============================================
   إرسال طلب صداقة
   ============================================ */
function sendFriendRequest() {
    const input = document.getElementById("add-friend-input");
    const username = input.value.trim();
    if (!username) return;

    const user = firebase.auth().currentUser;
    if (!user) return;

    friendsDB.collection("friend_requests")
        .add({
            from: user.uid,
            to: username,
            timestamp: Date.now()
        });

    input.value = "";
}

/* ============================================
   تحميل طلبات الصداقة
   ============================================ */
function loadFriendRequests() {
    const user = firebase.auth().currentUser;
    if (!user) return;

    friendsDB.collection("friend_requests")
        .where("to", "==", user.uid)
        .orderBy("timestamp")
        .onSnapshot(snapshot => {
            const container = document.getElementById("friends-content");
            container.innerHTML = `<h3 class="screen-title">طلبات الصداقة</h3>`;

            snapshot.forEach(doc => {
                const req = doc.data();

                const card = document.createElement("div");
                card.className = "request-card";

                card.innerHTML = `
                    <div class="friend-avatar">${req.from[0].toUpperCase()}</div>
                    <div class="friend-name">${req.from}</div>

                    <div style="display:flex; gap:10px;">
                        <button class="request-btn request-accept" onclick="acceptFriend('${doc.id}', '${req.from}')">قبول</button>
                        <button class="request-btn request-reject" onclick="rejectFriend('${doc.id}')">رفض</button>
                    </div>
                `;

                container.appendChild(card);
            });
        });
}

/* ============================================
   قبول طلب صداقة
   ============================================ */
function acceptFriend(requestId, friendUid) {
    const user = firebase.auth().currentUser;
    if (!user) return;

    // إضافة كل طرف لقائمة أصدقاء الآخر
    friendsDB.collection("friends").add({
        users: [user.uid, friendUid]
    });

    // حذف الطلب
    friendsDB.collection("friend_requests").doc(requestId).delete();
}

/* ============================================
   رفض طلب صداقة
   ============================================ */
function rejectFriend(requestId) {
    friendsDB.collection("friend_requests").doc(requestId).delete();
}

/* ============================================
   تحميل قائمة الأصدقاء
   ============================================ */
function loadFriendsList() {
    const user = firebase.auth().currentUser;
    if (!user) return;

    friendsDB.collection("friends")
        .where("users", "array-contains", user.uid)
        .onSnapshot(snapshot => {
            const container = document.getElementById("friends-content");
            container.innerHTML = `<h3 class="screen-title">قائمة الأصدقاء</h3>`;

            snapshot.forEach(doc => {
                const data = doc.data();
                const friendUid = data.users.find(u => u !== user.uid);

                const card = document.createElement("div");
                card.className = "friend-card";

                card.innerHTML = `
                    <div class="friend-avatar">${friendUid[0].toUpperCase()}</div>
                    <div>
                        <div class="friend-name">${friendUid}</div>
                        <div class="friend-status">متصل الآن</div>
                    </div>
                `;

                container.appendChild(card);
            });
        });
}