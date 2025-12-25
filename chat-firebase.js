/* ============================================
   chat-firebase.js — Ultra Premium Neon Edition
   ============================================ */

/* إعداد Firebase */
const db = firebase.firestore();

/* ============================================
   إرسال رسالة إلى Firebase
   ============================================ */
function sendMessageToFirebase(username, text) {
    const user = firebase.auth().currentUser;
    if (!user) return;

    db.collection("chats")
        .doc(getChatId(user.uid, username))
        .collection("messages")
        .add({
            from: user.uid,
            to: username,
            text: text,
            timestamp: Date.now()
        });
}

/* ============================================
   تحميل الرسائل من Firebase
   ============================================ */
function loadMessages(username) {
    const user = firebase.auth().currentUser;
    if (!user) return;

    const chatId = getChatId(user.uid, username);
    const windowDiv = document.getElementById("chat-window");

    db.collection("chats")
        .doc(chatId)
        .collection("messages")
        .orderBy("timestamp")
        .onSnapshot(snapshot => {
            windowDiv.innerHTML = "";

            snapshot.forEach(doc => {
                const msg = doc.data();
                const div = document.createElement("div");

                const isMe = msg.from === user.uid;

                div.className = "message " + (isMe ? "me" : "them") + " new";
                div.textContent = msg.text;

                windowDiv.appendChild(div);
            });

            windowDiv.scrollTop = windowDiv.scrollHeight;
        });
}

/* ============================================
   إنشاء معرف المحادثة
   ============================================ */
function getChatId(uid1, uid2) {
    return uid1 < uid2 ? uid1 + "_" + uid2 : uid2 + "_" + uid1;
}