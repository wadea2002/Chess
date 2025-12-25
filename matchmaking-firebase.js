/* ============================================
   matchmaking-firebase.js — Ultra Premium Neon Edition
   ============================================ */

const matchDB = firebase.firestore();

/* ============================================
   إرسال طلب مطابقة
   ============================================ */
function sendMatchmakingRequest() {
    const user = firebase.auth().currentUser;
    if (!user) return;

    matchDB.collection("matchmaking")
        .doc(user.uid)
        .set({
            uid: user.uid,
            timestamp: Date.now(),
            searching: true
        });
}

/* ============================================
   إزالة طلب المطابقة
   ============================================ */
function removeMatchmakingRequest() {
    const user = firebase.auth().currentUser;
    if (!user) return;

    matchDB.collection("matchmaking")
        .doc(user.uid)
        .delete();
}

/* ============================================
   التحقق من وجود خصم
   ============================================ */
function checkForOpponent() {
    const user = firebase.auth().currentUser;
    if (!user) return;

    matchDB.collection("matchmaking")
        .where("searching", "==", true)
        .get()
        .then(snapshot => {
            const players = snapshot.docs.map(doc => doc.data());

            if (players.length < 2) return;

            // اختيار أول خصم غير المستخدم الحالي
            const opponent = players.find(p => p.uid !== user.uid);
            if (!opponent) return;

            // إنشاء غرفة لعب
            createMatchRoom(user.uid, opponent.uid);

            // إزالة طلبات المطابقة
            removeMatchmakingRequest();
            matchDB.collection("matchmaking").doc(opponent.uid).delete();

            // إبلاغ الواجهة
            onOpponentFound(opponent.uid);
        });
}

/* ============================================
   إنشاء غرفة لعب
   ============================================ */
function createMatchRoom(uid1, uid2) {
    const roomId = uid1 < uid2 ? uid1 + "_" + uid2 : uid2 + "_" + uid1;

    matchDB.collection("rooms")
        .doc(roomId)
        .set({
            players: [uid1, uid2],
            board: null,
            turn: "white",
            lastMove: null,
            timestamp: Date.now()
        });
}

/* ============================================
   الحصول على معرف الغرفة
   ============================================ */
function getRoomId(uid1, uid2) {
    return uid1 < uid2 ? uid1 + "_" + uid2 : uid2 + "_" + uid1;
}