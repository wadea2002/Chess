/* ============================================
   firebase.js — Ultra Premium Edition
   نظام متكامل لإدارة المستخدمين والإحصائيات
   ============================================ */

// ⚠️ استبدل هذه القيم ببيانات مشروعك من Firebase Console
const firebaseConfig = {
    apiKey: "AIzaSyABCDEFGHIJKLMNOPQRSTUVWXYZ123456",
    authDomain: "chess-elite-ultra.firebaseapp.com",
    projectId: "chess-elite-ultra",
    storageBucket: "chess-elite-ultra.appspot.com",
    messagingSenderId: "1234567890",
    appId: "1:1234567890:web:abcdef1234567890"
};

// المتغيرات العامة
let app = null;
let db = null;
let auth = null;
let currentUserData = null;
let userDataLoaded = false;

/* ============================================
   تهيئة Firebase
   ============================================ */
function initFirebase() {
    try {
        console.log("🚀 بدء تهيئة Firebase...");
        
        if (!firebase.apps.length) {
            app = firebase.initializeApp(firebaseConfig);
        } else {
            app = firebase.app();
        }
        
        db = firebase.firestore();
        auth = firebase.auth();
        
        console.log("✅ Firebase جاهز للعمل");
        
        // إعداد مراقب حالة المصادقة
        setupAuthListener();
        
        return true;
    } catch (error) {
        console.error("❌ خطأ في تهيئة Firebase:", error);
        showErrorMessage("تعذر الاتصال بالخادم. تأكد من اتصال الإنترنت وحاول مرة أخرى.");
        return false;
    }
}

/* ============================================
   مراقبة حالة المصادقة
   ============================================ */
function setupAuthListener() {
    auth.onAuthStateChanged(async (user) => {
        console.log("🔍 حالة المصادقة تغيرت:", user ? "مستخدم موجود" : "لا يوجد مستخدم");
        
        if (user) {
            // ✅ مستخدم مسجل
            console.log("👤 مستخدم مسجل:", user.email);
            
            try {
                // جلب بيانات المستخدم
                await loadUserData(user.uid);
                
                // التحقق من الحظر
                if (currentUserData && currentUserData.isBanned) {
                    showErrorMessage("حسابك محظور. الرجاء التواصل مع الإدارة.");
                    await logoutUser();
                    return;
                }
                
                // تحديث آخر دخول
                await updateLastLogin(user.uid);
                
                // عرض الواجهة المناسبة
                showAppropriateUI();
                
                // إظهار رسالة ترحيب
                showWelcomeMessage();
                
            } catch (error) {
                console.error("❌ خطأ في معالجة بيانات المستخدم:", error);
                showErrorMessage("حدث خطأ في تحميل بيانات الحساب.");
            }
            
        } else {
            // ❌ لا يوجد مستخدم مسجل
            console.log("🔒 لا يوجد مستخدم مسجل، عرض شاشة الدخول");
            showLoginScreen();
        }
    });
}

/* ============================================
   جلب بيانات المستخدم من Firestore
   ============================================ */
async function loadUserData(uid) {
    try {
        console.log("📥 جاري تحميل بيانات المستخدم:", uid);
        
        const userDoc = await db.collection('users').doc(uid).get();
        
        if (userDoc.exists) {
            // ✅ المستخدم موجود في قاعدة البيانات
            currentUserData = userDoc.data();
            currentUserData.id = uid;
            userDataLoaded = true;
            
            console.log("📊 بيانات المستخدم المحملة:", currentUserData);
            
            // حفظ في localStorage للوصول السريع
            localStorage.setItem('userData', JSON.stringify(currentUserData));
            localStorage.setItem('lastUserUID', uid);
            
            return currentUserData;
            
        } else {
            // ⚠️ المستخدم غير موجود في قاعدة البيانات (حساب جديد)
            console.warn("⚠️ حساب جديد، إنشاء بيانات افتراضية");
            
            // حساب جديد - يقتصر على الإدارة فقط
            if (await checkIfFirstUser()) {
                // أول مستخدم في النظام يصبح Super Admin
                return await createNewUser(uid, 'super');
            } else {
                // حساب جديد من الإدارة
                showErrorMessage("هذا الحساب غير مسجل في النظام. الرجاء التواصل مع الإدارة.");
                await logoutUser();
                return null;
            }
        }
        
    } catch (error) {
        console.error("❌ خطأ في تحميل بيانات المستخدم:", error);
        userDataLoaded = false;
        return null;
    }
}

/* ============================================
   التحقق إذا كان أول مستخدم في النظام
   ============================================ */
async function checkIfFirstUser() {
    try {
        const usersSnapshot = await db.collection('users').get();
        return usersSnapshot.empty; // إذا كان فارغاً، فهو أول مستخدم
    } catch (error) {
        console.error("❌ خطأ في التحقق من المستخدمين:", error);
        return false;
    }
}

/* ============================================
   إنشاء مستخدم جديد (للسوبر أدمن فقط)
   ============================================ */
async function createNewUser(uid, role = 'player') {
    try {
        const user = auth.currentUser;
        if (!user) return null;
        
        const userData = {
            email: user.email,
            displayName: user.displayName || user.email.split('@')[0],
            role: role,
            balance: role === 'super' ? 10000 : 100, // رصيد ابتدائي
            gamesPlayed: 0,
            gamesWon: 0,
            gamesLost: 0,
            totalWinnings: 0,
            totalLosses: 0,
            isBanned: false,
            createdBy: 'system',
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        await db.collection('users').doc(uid).set(userData);
        
        currentUserData = userData;
        currentUserData.id = uid;
        userDataLoaded = true;
        
        localStorage.setItem('userData', JSON.stringify(currentUserData));
        
        console.log("✅ تم إنشاء مستخدم جديد:", userData);
        
        return userData;
        
    } catch (error) {
        console.error("❌ خطأ في إنشاء مستخدم جديد:", error);
        return null;
    }
}

/* ============================================
   تحديث آخر دخول
   ============================================ */
async function updateLastLogin(uid) {
    try {
        await db.collection('users').doc(uid).update({
            lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
            loginCount: firebase.firestore.FieldValue.increment(1)
        });
    } catch (error) {
        console.error("❌ خطأ في تحديث آخر دخول:", error);
    }
}

/* ============================================
   نظام الصلاحيات
   ============================================ */

const PERMISSIONS = {
    player: [
        'play_game',
        'view_own_profile',
        'view_own_stats',
        'view_own_balance',
        'view_friends',
        'send_messages'
    ],
    moderator: [
        'play_game',
        'view_own_profile',
        'view_own_stats',
        'view_own_balance',
        'view_friends',
        'send_messages',
        'view_all_players',
        'add_balance_players',
        'deduct_balance_players',
        'ban_players',
        'unban_players',
        'view_player_stats'
    ],
    admin: [
        'play_game',
        'view_own_profile',
        'view_own_stats',
        'view_own_balance',
        'view_friends',
        'send_messages',
        'view_all_players',
        'add_balance_players',
        'deduct_balance_players',
        'ban_players',
        'unban_players',
        'view_player_stats',
        'create_moderators',
        'ban_moderators',
        'refill_moderator_balance',
        'view_site_stats',
        'view_financial_stats',
        'view_transaction_logs'
    ],
    super: [
        'play_game',
        'view_own_profile',
        'view_own_stats',
        'view_own_balance',
        'view_friends',
        'send_messages',
        'view_all_players',
        'add_balance_players',
        'deduct_balance_players',
        'ban_players',
        'unban_players',
        'view_player_stats',
        'create_moderators',
        'ban_moderators',
        'refill_moderator_balance',
        'view_site_stats',
        'view_financial_stats',
        'view_transaction_logs',
        'create_admins',
        'ban_admins',
        'delete_accounts',
        'view_system_logs',
        'manage_site_settings',
        'full_control'
    ]
};

// التحقق من الصلاحية
function hasPermission(permission) {
    if (!currentUserData || !userDataLoaded) {
        console.warn("⚠️ بيانات المستخدم غير محملة");
        return false;
    }
    
    const userRole = currentUserData.role || 'player';
    const rolePermissions = PERMISSIONS[userRole] || [];
    
    const hasPerm = rolePermissions.includes(permission);
    console.log(`🔐 التحقق من الصلاحية: ${permission} -> ${hasPerm ? '✅' : '❌'}`);
    
    return hasPerm;
}

// جلب دور المستخدم
function getUserRole() {
    return currentUserData?.role || 'player';
}

// جلب بيانات المستخدم الحالي
function getCurrentUserData() {
    return currentUserData;
}

// التحقق إذا كان المستخدم من الإدارة
function isAdminUser() {
    const role = getUserRole();
    return role === 'moderator' || role === 'admin' || role === 'super';
}

/* ============================================
   إدارة الرصيد والمعاملات المالية
   ============================================ */

// إضافة رصيد للمستخدم
async function addUserBalance(userId, amount, description = "إضافة رصيد") {
    if (!hasPermission('add_balance_players')) {
        throw new Error("غير مصرح لك بإضافة رصيد");
    }
    
    if (amount <= 0) {
        throw new Error("المبلغ يجب أن يكون أكبر من الصفر");
    }
    
    try {
        // تحديث رصيد المستخدم
        await db.collection('users').doc(userId).update({
            balance: firebase.firestore.FieldValue.increment(amount),
            totalDeposits: firebase.firestore.FieldValue.increment(amount)
        });
        
        // تسجيل المعاملة
        await recordTransaction(userId, amount, 'deposit', description);
        
        console.log(`✅ تم إضافة ${amount} رصيد للمستخدم ${userId}`);
        return true;
        
    } catch (error) {
        console.error("❌ خطأ في إضافة الرصيد:", error);
        throw error;
    }
}

// خصم رصيد من المستخدم
async function deductUserBalance(userId, amount, description = "خصم رصيد") {
    if (!hasPermission('deduct_balance_players')) {
        throw new Error("غير مصرح لك بخصم رصيد");
    }
    
    if (amount <= 0) {
        throw new Error("المبلغ يجب أن يكون أكبر من الصفر");
    }
    
    try {
        // التحقق من الرصيد الكافي
        const userDoc = await db.collection('users').doc(userId).get();
        const currentBalance = userDoc.data().balance || 0;
        
        if (currentBalance < amount) {
            throw new Error("الرصيد غير كافي");
        }
        
        // تحديث رصيد المستخدم
        await db.collection('users').doc(userId).update({
            balance: firebase.firestore.FieldValue.increment(-amount),
            totalWithdrawals: firebase.firestore.FieldValue.increment(amount)
        });
        
        // تسجيل المعاملة
        await recordTransaction(userId, -amount, 'withdrawal', description);
        
        console.log(`✅ تم خصم ${amount} رصيد من المستخدم ${userId}`);
        return true;
        
    } catch (error) {
        console.error("❌ خطأ في خصم الرصيد:", error);
        throw error;
    }
}

// تسجيل معاملة مالية
async function recordTransaction(userId, amount, type, description) {
    try {
        const transactionData = {
            userId: userId,
            amount: amount,
            type: type,
            description: description,
            performedBy: currentUserData.id,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        await db.collection('transactions').add(transactionData);
        
        // تحديث إحصائيات الموقع
        await updateSiteStats(amount, type);
        
    } catch (error) {
        console.error("❌ خطأ في تسجيل المعاملة:", error);
    }
}

// تحديث إحصائيات الموقع
async function updateSiteStats(amount, type) {
    try {
        const statsRef = db.collection('site_stats').doc('financial');
        
        if (type === 'deposit') {
            await statsRef.update({
                totalDeposits: firebase.firestore.FieldValue.increment(amount),
                lastDeposit: firebase.firestore.FieldValue.serverTimestamp(),
                totalTransactions: firebase.firestore.FieldValue.increment(1)
            });
        } else if (type === 'withdrawal') {
            await statsRef.update({
                totalWithdrawals: firebase.firestore.FieldValue.increment(Math.abs(amount)),
                lastWithdrawal: firebase.firestore.FieldValue.serverTimestamp(),
                totalTransactions: firebase.firestore.FieldValue.increment(1)
            });
        }
        
        // حساب الربح الصافي (الإيداعات - السحوبات)
        const statsDoc = await statsRef.get();
        const stats = statsDoc.data() || {};
        const netProfit = (stats.totalDeposits || 0) - (stats.totalWithdrawals || 0);
        
        await statsRef.update({
            netProfit: netProfit,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
    } catch (error) {
        console.error("❌ خطأ في تحديث إحصائيات الموقع:", error);
    }
}

/* ============================================
   إدارة المستخدمين
   ============================================ */

// جلب جميع المستخدمين
async function getAllUsers(limit = 50) {
    if (!hasPermission('view_all_players')) {
        throw new Error("غير مصرح لك بمشاهدة المستخدمين");
    }
    
    try {
        const usersSnapshot = await db.collection('users')
            .orderBy('createdAt', 'desc')
            .limit(limit)
            .get();
        
        const users = [];
        usersSnapshot.forEach(doc => {
            users.push({ id: doc.id, ...doc.data() });
        });
        
        return users;
        
    } catch (error) {
        console.error("❌ خطأ في جلب المستخدمين:", error);
        throw error;
    }
}

// حظر مستخدم
async function banUser(userId, reason = "انتهاك القواعد") {
    if (!hasPermission('ban_players')) {
        throw new Error("غير مصرح لك بحظر المستخدمين");
    }
    
    try {
        await db.collection('users').doc(userId).update({
            isBanned: true,
            banReason: reason,
            bannedBy: currentUserData.id,
            bannedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // تسجيل في السجلات
        await db.collection('moderation_logs').add({
            action: 'ban',
            targetUserId: userId,
            performedBy: currentUserData.id,
            reason: reason,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        console.log(`✅ تم حظر المستخدم ${userId}`);
        return true;
        
    } catch (error) {
        console.error("❌ خطأ في حظر المستخدم:", error);
        throw error;
    }
}

// فك حظر مستخدم
async function unbanUser(userId) {
    if (!hasPermission('unban_players')) {
        throw new Error("غير مصرح لك بفك حظر المستخدمين");
    }
    
    try {
        await db.collection('users').doc(userId).update({
            isBanned: false,
            unbannedBy: currentUserData.id,
            unbannedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // تسجيل في السجلات
        await db.collection('moderation_logs').add({
            action: 'unban',
            targetUserId: userId,
            performedBy: currentUserData.id,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        console.log(`✅ تم فك حظر المستخدم ${userId}`);
        return true;
        
    } catch (error) {
        console.error("❌ خطأ في فك حظر المستخدم:", error);
        throw error;
    }
}

// إنشاء حساب جديد (للإدارة فقط)
async function createUserAccount(email, password, role = 'player', initialBalance = 100) {
    if (!hasPermission('create_moderators') && role !== 'player') {
        throw new Error("غير مصرح لك بإنشاء حسابات بإدارة");
    }
    
    try {
        // إنشاء المستخدم في Authentication
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // بيانات المستخدم
        const userData = {
            email: email,
            displayName: email.split('@')[0],
            role: role,
            balance: initialBalance,
            gamesPlayed: 0,
            gamesWon: 0,
            gamesLost: 0,
            totalWinnings: 0,
            totalLosses: 0,
            isBanned: false,
            createdBy: currentUserData.id,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastLogin: null
        };
        
        // حفظ في Firestore
        await db.collection('users').doc(user.uid).set(userData);
        
        // تسجيل المعاملة المالية الأولية
        if (initialBalance > 0) {
            await recordTransaction(user.uid, initialBalance, 'deposit', 'رصيد ابتدائي');
        }
        
        console.log(`✅ تم إنشاء حساب ${role} جديد: ${email}`);
        return { success: true, userId: user.uid };
        
    } catch (error) {
        console.error("❌ خطأ في إنشاء حساب:", error);
        
        // حذف المستخدم إذا فشلت العملية
        if (auth.currentUser) {
            await auth.currentUser.delete();
        }
        
        throw error;
    }
}

/* ============================================
   الإحصائيات والتقارير
   ============================================ */

// جلب إحصائيات الموقع
async function getSiteStats() {
    if (!hasPermission('view_site_stats')) {
        throw new Error("غير مصرح لك بمشاهدة إحصائيات الموقع");
    }
    
    try {
        const statsRef = db.collection('site_stats').doc('financial');
        const statsDoc = await statsRef.get();
        
        const stats = statsDoc.data() || {
            totalDeposits: 0,
            totalWithdrawals: 0,
            netProfit: 0,
            totalTransactions: 0,
            totalUsers: 0,
            activeUsers: 0,
            totalGames: 0,
            siteBalance: 0
        };
        
        // جلب عدد المستخدمين
        const usersSnapshot = await db.collection('users').get();
        stats.totalUsers = usersSnapshot.size;
        
        // جلب عدد المستخدمين النشطين (دخلوا خلال 7 أيام)
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        
        const activeUsersSnapshot = await db.collection('users')
            .where('lastLogin', '>', weekAgo)
            .get();
        
        stats.activeUsers = activeUsersSnapshot.size;
        
        // جلب عدد المباريات
        const gamesSnapshot = await db.collection('games').get();
        stats.totalGames = gamesSnapshot.size;
        
        return stats;
        
    } catch (error) {
        console.error("❌ خطأ في جلب إحصائيات الموقع:", error);
        throw error;
    }
}

// جلب سجلات المعاملات
async function getTransactionLogs(limit = 100) {
    if (!hasPermission('view_transaction_logs')) {
        throw new Error("غير مصرح لك بمشاهدة سجلات المعاملات");
    }
    
    try {
        const transactionsSnapshot = await db.collection('transactions')
            .orderBy('timestamp', 'desc')
            .limit(limit)
            .get();
        
        const transactions = [];
        transactionsSnapshot.forEach(doc => {
            transactions.push({ id: doc.id, ...doc.data() });
        });
        
        return transactions;
        
    } catch (error) {
        console.error("❌ خطأ في جلب سجلات المعاملات:", error);
        throw error;
    }
}

// جلب سجلات الإدارة
async function getModerationLogs(limit = 100) {
    if (!hasPermission('view_system_logs')) {
        throw new Error("غير مصرح لك بمشاهدة سجلات الإدارة");
    }
    
    try {
        const logsSnapshot = await db.collection('moderation_logs')
            .orderBy('timestamp', 'desc')
            .limit(limit)
            .get();
        
        const logs = [];
        logsSnapshot.forEach(doc => {
            logs.push({ id: doc.id, ...doc.data() });
        });
        
        return logs;
        
    } catch (error) {
        console.error("❌ خطأ في جلب سجلات الإدارة:", error);
        throw error;
    }
}

/* ============================================
   دوال الواجهة
   ============================================ */

// عرض شاشة الدخول
function showLoginScreen() {
    const loginScreen = document.getElementById('login-screen');
    const mainUI = document.getElementById('main-ui');
    const splashScreen = document.getElementById('splash-screen');
    
    if (splashScreen) splashScreen.style.display = 'none';
    if (loginScreen) loginScreen.style.display = 'block';
    if (mainUI) mainUI.style.display = 'none';
    
    currentUserData = null;
    userDataLoaded = false;
    localStorage.removeItem('userData');
    
    console.log("🔓 عرض شاشة الدخول");
}

// عرض الواجهة المناسبة
function showAppropriateUI() {
    const loginScreen = document.getElementById('login-screen');
    const mainUI = document.getElementById('main-ui');
    
    if (!loginScreen || !mainUI) {
        console.error("❌ عناصر الواجهة غير موجودة");
        return;
    }
    
    // إخفاء شاشة الدخول
    loginScreen.style.display = 'none';
    
    // إظهار الواجهة الرئيسية
    mainUI.style.display = 'block';
    
    // تحديث معلومات المستخدم في الهيدر
    updateUserHeaderInfo();
    
    // تحميل القائمة المناسبة حسب الصلاحية
    loadRoleBasedNavigation();
    
    // تحميل الشاشة الأولى المناسبة
    loadInitialScreen();
    
    console.log("🎮 عرض الواجهة الرئيسية");
}

// تحديث معلومات المستخدم في الهيدر
function updateUserHeaderInfo() {
    if (!currentUserData) return;
    
    const userNameElement = document.getElementById('user-name');
    const userAvatarElement = document.getElementById('user-avatar');
    const userRoleElement = document.getElementById('user-role');
    
    if (userNameElement) {
        userNameElement.textContent = currentUserData.displayName || currentUserData.email.split('@')[0];
    }
    
    if (userAvatarElement) {
        const initials = (currentUserData.displayName || currentUserData.email[0]).toUpperCase();
        userAvatarElement.innerHTML = `<span class="avatar-text">${initials}</span>`;
        
        // تلوين حسب الدور
        const roleColors = {
            player: '#9b4dff',
            moderator: '#ff6b00',
            admin: '#28a745',
            super: '#dc3545'
        };
        
        userAvatarElement.style.background = roleColors[currentUserData.role] || '#9b4dff';
    }
    
    if (userRoleElement) {
        const roleNames = {
            player: 'لاعب',
            moderator: 'مشرف',
            admin: 'مدير',
            super: 'مدير عام'
        };
        
        userRoleElement.textContent = roleNames[currentUserData.role] || 'لاعب';
        userRoleElement.style.color = getRoleColor(currentUserData.role);
    }
}

// تحميل القائمة حسب الصلاحية
function loadRoleBasedNavigation() {
    const bottomNav = document.querySelector('.bottom-nav');
    if (!bottomNav) return;
    
    const role = getUserRole();
    let navHTML = '';
    
    // القائمة الأساسية للجميع
    navHTML += `
        <button class="nav-btn" data-screen="home" title="الرئيسية">
            <i class="fas fa-home"></i>
            <span class="nav-label">اللوبي</span>
        </button>
        
        <button class="nav-btn" data-screen="friends" title="الأصدقاء">
            <i class="fas fa-users"></i>
            <span class="nav-label">الأصدقاء</span>
        </button>
        
        <button class="nav-btn play-btn" id="play-btn" title="بدء مباراة">
            <i class="fas fa-play"></i>
            <span class="nav-label">لعب</span>
        </button>
    `;
    
    // إضافة خيارات الإدارة للمشرفين والمديرين
    if (isAdminUser()) {
        navHTML += `
            <button class="nav-btn admin-btn" data-screen="admin-dashboard" title="لوحة التحكم">
                <i class="fas fa-shield-alt"></i>
                <span class="nav-label">الإدارة</span>
            </button>
        `;
    }
    
    // القائمة النهائية
    navHTML += `
        <button class="nav-btn" data-screen="profile" title="الملف الشخصي">
            <i class="fas fa-user-circle"></i>
            <span class="nav-label">الملف</span>
        </button>
    `;
    
    bottomNav.innerHTML = navHTML;
    
    // إعادة ربط الأحداث
    setTimeout(() => setupNavigationEvents(), 100);
}

// تحميل الشاشة الأولى
function loadInitialScreen() {
    const role = getUserRole();
    
    if (role === 'player') {
        // اللاعب العادي يرى اللوبي
        if (typeof loadScreen === 'function') {
            loadScreen('home');
        }
    } else {
        // الإدارة ترى لوحة التحكم
        if (typeof loadScreen === 'function') {
            loadScreen('admin-dashboard');
        }
    }
}

// إعداد أحداث القائمة
function setupNavigationEvents() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const playButton = document.getElementById('play-btn');
    
    navButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const screen = this.getAttribute('data-screen');
            
            // التحقق من الصلاحية للشاشات الإدارية
            if (screen === 'admin-dashboard' && !isAdminUser()) {
                showErrorMessage("غير مصرح لك بالوصول إلى لوحة التحكم");
                return;
            }
            
            if (screen && typeof loadScreen === 'function') {
                loadScreen(screen);
            }
        });
    });
    
    if (playButton) {
        playButton.addEventListener('click', function() {
            if (typeof loadScreen === 'function') {
                loadScreen('play');
            }
        });
    }
}

// لون الدور
function getRoleColor(role) {
    const colors = {
        player: '#9b4dff',
        moderator: '#ff6b00',
        admin: '#28a745',
        super: '#dc3545'
    };
    
    return colors[role] || '#9b4dff';
}

// رسالة ترحيب
function showWelcomeMessage() {
    if (!currentUserData) return;
    
    const roleNames = {
        player: 'لاعب',
        moderator: 'مشرف',
        admin: 'مدير',
        super: 'مدير عام'
    };
    
    const roleName = roleNames[currentUserData.role] || 'لاعب';
    const balance = currentUserData.balance || 0;
    
    showSuccessMessage(`مرحباً ${currentUserData.displayName}!<br>دورك: ${roleName} | رصيدك: ${balance} نقطة`);
}

/* ============================================
   دوال الرسائل
   ============================================ */

function showSuccessMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'success-message';
    messageDiv.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <div>${message}</div>
    `;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 15px 20px;
        border-radius: 12px;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        display: flex;
        align-items: center;
        gap: 12px;
        max-width: 400px;
        box-shadow: 0 5px 20px rgba(40, 167, 69, 0.3);
        backdrop-filter: blur(10px);
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.style.opacity = '0';
        messageDiv.style.transform = 'translateX(100%)';
        setTimeout(() => messageDiv.remove(), 300);
    }, 3000);
}

function showErrorMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'error-message';
    messageDiv.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <div>${message}</div>
    `;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #dc3545;
        color: white;
        padding: 15px 20px;
        border-radius: 12px;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        display: flex;
        align-items: center;
        gap: 12px;
        max-width: 400px;
        box-shadow: 0 5px 20px rgba(220, 53, 69, 0.3);
        backdrop-filter: blur(10px);
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.style.opacity = '0';
        messageDiv.style.transform = 'translateX(100%)';
        setTimeout(() => messageDiv.remove(), 300);
    }, 3000);
}

function showInfoMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'info-message';
    messageDiv.innerHTML = `
        <i class="fas fa-info-circle"></i>
        <div>${message}</div>
    `;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #17a2b8;
        color: white;
        padding: 15px 20px;
        border-radius: 12px;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        display: flex;
        align-items: center;
        gap: 12px;
        max-width: 400px;
        box-shadow: 0 5px 20px rgba(23, 162, 184, 0.3);
        backdrop-filter: blur(10px);
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.style.opacity = '0';
        messageDiv.style.transform = 'translateX(100%)';
        setTimeout(() => messageDiv.remove(), 300);
    }, 3000);
}

/* ============================================
   تسجيل الخروج
   ============================================ */
async function logoutUser() {
    try {
        await auth.signOut();
        
        currentUserData = null;
        userDataLoaded = false;
        localStorage.removeItem('userData');
        
        console.log("✅ تم تسجيل الخروج");
        
        // عرض شاشة الدخول
        showLoginScreen();
        
    } catch (error) {
        console.error("❌ خطأ في تسجيل الخروج:", error);
        showErrorMessage("فشل في تسجيل الخروج");
    }
}

/* ============================================
   التهيئة عند تحميل الصفحة
   ============================================ */
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        console.log("📄 الصفحة محملة، بدء تهيئة Firebase...");
        
        // إضافة أنيميشن CSS
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            .avatar-text {
                font-weight: bold;
                font-size: 18px;
            }
            
            .admin-btn {
                background: linear-gradient(135deg, #ff6b00, #ff8f00) !important;
            }
            
            .success-message, .error-message, .info-message {
                transition: all 0.3s ease;
            }
        `;
        document.head.appendChild(style);
        
        // بدء تهيئة Firebase بعد تأخير بسيط
        setTimeout(() => {
            if (typeof firebase !== 'undefined') {
                initFirebase();
            } else {
                console.error("❌ Firebase SDK غير محمل");
                showErrorMessage("خطأ في تحميل النظام. أعد تحميل الصفحة.");
            }
        }, 500);
    });
}
/* ============================================
   نظام Super Admin الآمن
   الحساب الأساسي: wadeh.master@gmail.com
   ============================================ */

// مصفوفة الـ Super Admins المعتمدين
const SUPER_ADMINS = [
    {
        uid: "xEY7dsYBtjhJK8BmoG3jThw91WF3",
        email: "wadeh.master@gmail.com",
        displayName: "المدير العام",
        isPermanent: true // حساب دائم لا يمكن حذفه
    }
    // يمكن إضافة المزيد من المديرين هنا لاحقاً
];

/* ============================================
   التحقق من صلاحيات Super Admin
   ============================================ */
function isSuperAdmin(uid) {
    return SUPER_ADMINS.some(admin => admin.uid === uid);
}

/* ============================================
   تأكيد وتعزيز حساب Super Admin
   ============================================ */
async function verifyAndPromoteSuperAdmin(uid) {
    try {
        const isSuper = isSuperAdmin(uid);
        
        if (isSuper) {
            console.log("👑 تحقق: هذا المستخدم هو Super Admin");
            
            // تحديث بياناته في Firestore
            const adminData = SUPER_ADMINS.find(a => a.uid === uid);
            
            await db.collection('users').doc(uid).set({
                email: adminData.email,
                displayName: adminData.displayName,
                role: 'super',
                balance: 10000,
                gamesPlayed: 0,
                gamesWon: 0,
                gamesLost: 0,
                totalWinnings: 0,
                totalLosses: 0,
                isBanned: false,
                isPermanent: true,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
                permissions: ['full_control']
            }, { merge: true }); // merge يضمن عدم حذف بيانات موجودة
            
            console.log("✅ تم ترقية الحساب إلى Super Admin");
            return true;
        }
        
        return false;
    } catch (error) {
        console.error("❌ خطأ في ترقية Super Admin:", error);
        return false;
    }
}

/* ============================================
   حماية حساب Super Admin من الحذف
   ============================================ */
function protectSuperAdmin(uid) {
    const admin = SUPER_ADMINS.find(a => a.uid === uid);
    if (admin && admin.isPermanent) {
        console.log("🛡️ هذا حساب Super Admin دائم - محمي من الحذف");
        return true;
    }
    return false;
}

/* ============================================
   تحديث دالة loadUserData لدعم Super Admin
   ============================================ */
async function loadUserData(uid) {
    try {
        console.log("📥 جاري تحميل بيانات المستخدم:", uid);
        
        const userDoc = await db.collection('users').doc(uid).get();
        
        if (userDoc.exists) {
            // ✅ المستخدم موجود
            currentUserData = userDoc.data();
            currentUserData.id = uid;
            
            // التحقق إذا كان Super Admin
            if (isSuperAdmin(uid)) {
                console.log("👑 Super Admin مسجل الدخول");
                await verifyAndPromoteSuperAdmin(uid);
            }
            
            console.log("📊 بيانات المستخدم المحملة:", currentUserData);
            return currentUserData;
            
        } else {
            // ⚠️ المستخدم غير موجود في Firestore
            
            // التحقق إذا كان من Super Admins
            if (isSuperAdmin(uid)) {
                console.log("👑 Super Admin جديد، جاري إنشاء بياناته...");
                return await verifyAndPromoteSuperAdmin(uid);
            }
            
            // للمستخدمين العاديين: طلب إنشاء حساب من الإدارة
            console.warn("⚠️ حساب جديد - يحتاج موافقة الإدارة");
            showInfoMessage("حساب جديد. يرجى انتظار تفعيله من قبل الإدارة.");
            return null;
        }
        
    } catch (error) {
        console.error("❌ خطأ في تحميل بيانات المستخدم:", error);
        return null;
    }
}

/* ============================================
   تحديث دالة checkPermission لدعم Super Admin
   ============================================ */
function hasPermission(permission) {
    if (!currentUserData || !currentUserData.id) {
        console.warn("⚠️ بيانات المستخدم غير محملة");
        return false;
    }
    
    // Super Admin لديه كل الصلاحيات
    if (isSuperAdmin(currentUserData.id)) {
        console.log(`🔐 Super Admin - صلاحية ${permission}: ✅`);
        return true;
    }
    
    // باقي المستخدمين: النظام العادي
    const userRole = currentUserData.role || 'player';
    const rolePermissions = PERMISSIONS[userRole] || [];
    
    const hasPerm = rolePermissions.includes(permission);
    console.log(`🔐 ${userRole} - صلاحية ${permission}: ${hasPerm ? '✅' : '❌'}`);
    
    return hasPerm;
}

/* ============================================
   دالة لإنشاء مديرين جدد (لـ Super Admin فقط)
   ============================================ */
async function createNewAdmin(email, password, role = 'admin', userData = {}) {
    // التحقق من صلاحيات Super Admin
    if (!currentUserData || !isSuperAdmin(currentUserData.id)) {
        throw new Error("❌ فقط Super Admin يمكنه إنشاء مديرين جدد");
    }
    
    if (role === 'super') {
        throw new Error("❌ لا يمكن إنشاء Super Admin جديد من الواجهة");
    }
    
    try {
        // إنشاء المستخدم في Authentication
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // بيانات المستخدم الأساسية
        const defaultUserData = {
            email: email,
            displayName: userData.displayName || email.split('@')[0],
            role: role,
            balance: role === 'admin' ? 5000 : role === 'moderator' ? 2000 : 100,
            gamesPlayed: 0,
            gamesWon: 0,
            gamesLost: 0,
            totalWinnings: 0,
            totalLosses: 0,
            isBanned: false,
            createdBy: currentUserData.id, // الذي أنشأ الحساب
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastLogin: null,
            ...userData
        };
        
        // حفظ في Firestore
        await db.collection('users').doc(user.uid).set(defaultUserData);
        
        // تسجيل في سجلات النظام
        await db.collection('system_logs').add({
            action: 'create_admin',
            targetEmail: email,
            targetRole: role,
            performedBy: currentUserData.id,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        console.log(`✅ تم إنشاء ${role} جديد: ${email}`);
        
        return {
            success: true,
            userId: user.uid,
            email: email,
            role: role
        };
        
    } catch (error) {
        console.error("❌ خطأ في إنشاء المدير:", error);
        
        // تنظيف إذا فشلت العملية
        if (auth.currentUser && auth.currentUser.uid === user?.uid) {
            await auth.currentUser.delete();
        }
        
        throw error;
    }
}