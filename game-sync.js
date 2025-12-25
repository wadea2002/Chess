/* ============================================
   game-sync.js — Ultra Premium Neon Edition
   ============================================ */

const syncDB = firebase.firestore();
let currentRoomId = null;
let opponentUid = null;
let myUid = null;

/* ============================================
   بدء المزامنة
   ============================================ */
function initGameSync(opponent) {
    const user = firebase.auth().currentUser;
    if (!user) return;

    myUid = user.uid;
    opponentUid = opponent;

    currentRoomId = getRoomId(myUid, opponentUid);

    listenToRoomUpdates();
}

/* ============================================
   إرسال حركة إلى Firebase
   ============================================ */
function syncMove(from, to, piece) {
    if (!currentRoomId) return;

    syncDB.collection("rooms")
        .doc(currentRoomId)
        .update({
            lastMove: { from, to, piece },
            board: board,
            turn: currentTurn === "white" ? "black" : "white",
            timestamp: Date.now()
        });
}

/* ============================================
   الاستماع لتحديثات الغرفة
   ============================================ */
function listenToRoomUpdates() {
    syncDB.collection("rooms")
        .doc(currentRoomId)
        .onSnapshot(doc => {
            const data = doc.data();
            if (!data) return;

            // تحديث اللوحة
            if (data.board) {
                board = data.board;
                renderBoard();
            }

            // تحديث الدور
            currentTurn = data.turn;

            // تطبيق الحركة الأخيرة
            if (data.lastMove) {
                applySyncedMove(data.lastMove);
            }
        });
}

/* ============================================
   تطبيق الحركة القادمة من Firebase
   ============================================ */
function applySyncedMove(move) {
    const { from, to, piece } = move;

    // حركة متزامنة
    moveEffect(to.r, to.c);

    // تحديث اللوحة
    board[from.r][from.c] = "";
    board[to.r][to.c] = piece;

    renderBoard();
}

/* ============================================
   إرسال حالة الفوز
   ============================================ */
function syncWin(winner) {
    if (!currentRoomId) return;

    syncDB.collection("rooms")
        .doc(currentRoomId)
        .update({
            winner: winner,
            timestamp: Date.now()
        });
}

/* ============================================
   الاستماع لحالة الفوز
   ============================================ */
function listenForWin() {
    syncDB.collection("rooms")
        .doc(currentRoomId)
        .onSnapshot(doc => {
            const data = doc.data();
            if (!data) return;

            if (data.winner) {
                showWinnerScreen(data.winner);
            }
        });
}

/* ============================================
   شاشة الفوز
   ============================================ */
function showWinnerScreen(winner) {
    const container = document.getElementById("screen-container");

    container.innerHTML = `
        <div id="matchmaking-screen">
            <div class="match-title">انتهت المباراة</div>

            <div class="opponent-card">
                <div class="opponent-name">
                    الفائز: ${winner === myUid ? "أنت" : "خصمك"}
                </div>
            </div>

            <button class="cancel-match-btn" onclick="loadScreen('play')">عودة</button>
        </div>
    `;
}