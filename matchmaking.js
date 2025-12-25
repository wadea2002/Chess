/* ============================================
   matchmaking.js — Ultra Premium Neon Edition
   ============================================ */

let matchmakingActive = false;
let matchmakingInterval = null;

/* ============================================
   بدء البحث عن خصم
   ============================================ */
function startMatchmaking() {
    matchmakingActive = true;

    const container = document.getElementById("screen-container");

    container.innerHTML = `
        <div id="matchmaking-screen">
            <div class="match-title">جاري البحث عن خصم…</div>
            <div class="match-loader"></div>
            <button class="cancel-match-btn" onclick="cancelMatchmaking()">إلغاء</button>
        </div>
    `;

    // إرسال طلب مطابقة إلى Firebase
    sendMatchmakingRequest();

    // تحديث حالة البحث كل ثانية
    matchmakingInterval = setInterval(() => {
        checkForOpponent();
    }, 1000);
}

/* ============================================
   إلغاء البحث
   ============================================ */
function cancelMatchmaking() {
    matchmakingActive = false;

    clearInterval(matchmakingInterval);
    removeMatchmakingRequest();

    loadScreen("play");
}

/* ============================================
   عند العثور على خصم
   ============================================ */
function onOpponentFound(opponentName) {
    clearInterval(matchmakingInterval);

    const container = document.getElementById("screen-container");

    container.innerHTML = `
        <div id="matchmaking-screen">
            <div class="match-title">تم العثور على خصم!</div>

            <div class="opponent-card">
                <div class="opponent-name">${opponentName}</div>
                <div class="opponent-status">جاهز للعب</div>
            </div>

            <div style="margin-top:20px; color:var(--text-soft);">
                جاري بدء المباراة…
            </div>
        </div>
    `;

    setTimeout(() => {
        startGameWithOpponent(opponentName);
    }, 1500);
}

/* ============================================
   بدء المباراة
   ============================================ */
function startGameWithOpponent(opponentName) {
    // تحميل شاشة اللعبة
    loadScreen("play");

    // تحميل اللوحة
    loadDefaultPosition();

    // تفعيل المزامنة
    initGameSync(opponentName);
}