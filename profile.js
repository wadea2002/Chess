/* ============================================
   profile.js — Ultra Premium Neon Edition
   ============================================ */

const profileDB = firebase.firestore();
let profileRole = null;

/* ============================================
   تحميل الملف الشخصي
   ============================================ */
function loadProfile() {
    const user = firebase.auth().currentUser;
    if (!user) return;

    const container = document.getElementById("screen-container");

    container.innerHTML = `
        <div id="profile-screen">
            <div class="profile-avatar" id="profile-avatar">?</div>
            <div class="profile-name" id="profile-name">...</div>
            <div class="profile-email" id="profile-email">...</div>

            <div class="profile-card">
                <div class="profile-card-title">نوع الحساب</div>
                <div class="profile-card-text" id="profile-role">...</div>
            </div>

            <div class="profile-card">
                <div class="profile-card-title">معرّف المستخدم (UID)</div>
                <div class="profile-card-text">${user.uid}</div>
            </div>

            <button class="logout-btn" onclick="logoutUser()">تسجيل الخروج</button>
        </div>
    `;

    loadProfileData(user.uid);
}

/* ============================================
   جلب بيانات المستخدم من Firestore
   ============================================ */
function loadProfileData(uid) {
    profileDB.collection("users").doc(uid).get().then(doc => {
        if (!doc.exists) return;

        const data = doc.data();

        // الاسم
        document.getElementById("profile-name").textContent = data.name || "بدون اسم";

        // البريد
        document.getElementById("profile-email").textContent = data.email || "غير متوفر";

        // الدور
        profileRole = data.role || "user";
        document.getElementById("profile-role").textContent =
            profileRole === "admin" ? "المدير الأساسي"
            : profileRole === "security" ? "الأمن الفرعي"
            : "مستخدم عادي";

        // الصورة الرمزية (الحرف الأول من الاسم)
        const avatar = (data.name || "?")[0].toUpperCase();
        document.getElementById("profile-avatar").textContent = avatar;

        // إظهار أدوات خاصة حسب الدور
        applyRoleUI(profileRole);
    });
}

/* ============================================
   تخصيص الواجهة حسب نوع الحساب
   ============================================ */
function applyRoleUI(role) {
    // مثال: إظهار زر لوحة التحكم للمدير فقط
    const adminBtn = document.getElementById("admin-btn");
    if (adminBtn) {
        adminBtn.style.display = role === "admin" ? "block" : "none";
    }

    // مثال: إظهار أدوات الأمن الفرعي
    const modTools = document.getElementById("moderation-tools");
    if (modTools) {
        modTools.style.display = (role === "security" || role === "admin") ? "block" : "none";
    }
}