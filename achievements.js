/* ============================================
   achievements.js — Ultra Premium Neon Edition
   ============================================ */

const achDB = firebase.firestore();
let achievements = {};
let userAchievements = {};

/* ============================================
   تحميل قائمة الإنجازات من Firestore
   ============================================ */
function loadAchievements() {
    achDB.collection("achievements").get().then(snapshot => {
        snapshot.forEach(doc => {
            achievements[doc.id] = doc.data();
        });
        loadUserAchievements();
    });
}

/* ============================================
   تحميل إنجازات المستخدم
   ============================================ */
function loadUserAchievements() {
    const user = firebase.auth().currentUser;
    if (!user) return;

    achDB.collection("users")
        .doc(user.uid)
        .collection("achievements")
        .get()
        .then(snapshot => {
            snapshot.forEach(doc => {
                userAchievements[doc.id] = doc.data();
            });

            renderAchievements();
        });
}

/* ============================================
   منح إنجاز للمستخدم
   ============================================ */
function grantAchievement(id) {
    const user = firebase.auth().currentUser;
    if (!user) return;

    if (userAchievements[id]) return; // تم الحصول عليه مسبقًا

    const ach = achievements[id];
    if (!ach) return;

    achDB.collection("users")
        .doc(user.uid)
        .collection("achievements")
        .doc(id)
        .set({
            unlocked: true,
            timestamp: Date.now()
        });

    userAchievements[id] = { unlocked: true };

    showAchievementPopup(ach.title);
}

/* ============================================
   عرض الإنجازات على الشاشة
   ============================================ */
function renderAchievements() {
    const container = document.getElementById("achievements-list");
    if (!container) return;

    container.innerHTML = "";

    for (let id in achievements) {
        const ach = achievements[id];
        const unlocked = userAchievements[id];

        container.innerHTML += `
            <div class="achievement-card ${unlocked ? "unlocked" : ""}">
                <div class="achievement-icon">${ach.icon}</div>
                <div class="achievement-info">
                    <div class="achievement-title">${ach.title}</div>
                    <div class="achievement-desc">${ach.desc}</div>
                </div>
                <div class="achievement-status">
                    ${unlocked ? "✓" : "✗"}
                </div>
            </div>
        `;
    }
}

/* ============================================
   نافذة منبثقة عند الحصول على إنجاز
   ============================================ */
function showAchievementPopup(title) {
    const popup = document.createElement("div");
    popup.className = "achievement-popup";
    popup.innerHTML = `
        <div class="popup-content">
            <div class="popup-title">إنجاز جديد!</div>
            <div class="popup-text">${title}</div>
        </div>
    `;

    document.body.appendChild(popup);

    setTimeout(() => popup.classList.add("show"), 50);
    setTimeout(() => popup.remove(), 3500);

    playSound("notify");
}