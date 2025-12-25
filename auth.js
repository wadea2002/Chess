/* ============================================
   auth.js — نظام المصادقة المحسّن
   بدون تسجيل مستخدم - دخول فقط للإدارة
   ============================================ */

// متغيرات التحكم
let loginAttempts = 0;
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_TIMEOUT = 30 * 60 * 1000; // 30 دقيقة

/* ============================================
   تسجيل الدخول فقط (لا يوجد إنشاء حسابات)
   ============================================ */
function loginUser() {
    // التحقق من Firebase
    if (typeof auth === 'undefined' || !auth) {
        showErrorMessage("نظام المصادقة غير جاهز. جاري التحميل...");
        setTimeout(() => {
            if (typeof initFirebase === 'function') initFirebase();
        }, 1000);
        return;
    }
    
    // عناصر واجهة المستخدم
    const emailInput = document.getElementById("login-email");
    const passwordInput = document.getElementById("login-password");
    const loginBtn = document.getElementById("login-button");
    const loginText = document.getElementById("login-text");
    
    // التحقق من وجود العناصر
    if (!emailInput || !passwordInput) {
        showErrorMessage("خطأ في واجهة المستخدم. أعد تحميل الصفحة.");
        return;
    }
    
    // الحصول على القيم
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    
    // التحقق من المدخلات
    if (!email) {
        showErrorMessage("الرجاء إدخال البريد الإلكتروني");
        emailInput.focus();
        return;
    }
    
    if (!password) {
        showErrorMessage("الرجاء إدخال كلمة المرور");
        passwordInput.focus();
        return;
    }
    
    // التحقق من صحة البريد الإلكتروني
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showErrorMessage("البريد الإلكتروني غير صالح");
        emailInput.focus();
        return;
    }
    
    // التحقق من عدد محاولات الدخول
    const lastAttempt = localStorage.getItem('lastLoginAttempt');
    if (lastAttempt) {
        const timeSinceLastAttempt = Date.now() - parseInt(lastAttempt);
        if (timeSinceLastAttempt < LOGIN_TIMEOUT && loginAttempts >= MAX_LOGIN_ATTEMPTS) {
            const remainingTime = Math.ceil((LOGIN_TIMEOUT - timeSinceLastAttempt) / 60000);
            showErrorMessage(`تم تجاوز عدد المحاولات. حاول مرة أخرى بعد ${remainingTime} دقيقة`);
            return;
        }
    }
    
    // تعطيل الزر وعرض التحميل
    if (loginBtn && loginText) {
        const originalText = loginText.innerHTML;
        const originalBackground = loginBtn.style.background;
        
        loginText.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحقق...';
        loginBtn.disabled = true;
        loginBtn.style.opacity = '0.7';
        loginBtn.style.background = 'linear-gradient(135deg, #666, #444)';
        
        // تسجيل وقت المحاولة
        localStorage.setItem('lastLoginAttempt', Date.now().toString());
        
        // محاولة تسجيل الدخول
        auth.signInWithEmailAndPassword(email, password)
            .then((userCredential) => {
                // ✅ تم تسجيل الدخول بنجاح
                console.log("✅ تسجيل الدخول ناجح:", email);
                
                // إعادة تعيين المحاولات
                loginAttempts = 0;
                localStorage.removeItem('lastLoginAttempt');
                
                // تنظيف الحقول
                emailInput.value = "";
                passwordInput.value = "";
                
                // إعادة تعيين الزر
                setTimeout(() => {
                    loginText.innerHTML = originalText;
                    loginBtn.disabled = false;
                    loginBtn.style.opacity = '1';
                    loginBtn.style.background = originalBackground;
                }, 500);
                
                // ✅ سيتم التوجيه تلقائياً عبر onAuthStateChanged في firebase.js
                
            })
            .catch(err => {
                // زيادة عدد المحاولات الفاشلة
                loginAttempts++;
                console.error("❌ فشل تسجيل الدخول:", err.code);
                
                // إعادة تعيين الزر
                loginText.innerHTML = originalText;
                loginBtn.disabled = false;
                loginBtn.style.opacity = '1';
                loginBtn.style.background = originalBackground;
                
                // عرض رسالة الخطأ المناسبة
                let errorMsg = "";
                const remainingAttempts = MAX_LOGIN_ATTEMPTS - loginAttempts;
                
                switch(err.code) {
                    case 'auth/user-not-found':
                        errorMsg = "البريد الإلكتروني غير مسجل في النظام";
                        break;
                    case 'auth/wrong-password':
                        errorMsg = "كلمة المرور غير صحيحة";
                        if (remainingAttempts > 0) {
                            errorMsg += ` (${remainingAttempts} محاولات متبقية)`;
                        }
                        break;
                    case 'auth/invalid-email':
                        errorMsg = "بريد إلكتروني غير صالح";
                        break;
                    case 'auth/too-many-requests':
                        errorMsg = "تم إيقاف الحساب مؤقتاً بسبب كثرة المحاولات الفاشلة";
                        loginAttempts = MAX_LOGIN_ATTEMPTS;
                        break;
                    case 'auth/user-disabled':
                        errorMsg = "هذا الحساب معطل من قبل الإدارة";
                        break;
                    case 'auth/network-request-failed':
                        errorMsg = "فشل في الاتصال بالخادم. تحقق من اتصال الإنترنت";
                        break;
                    default:
                        errorMsg = "فشل في تسجيل الدخول. حاول مرة أخرى";
                }
                
                showErrorMessage(errorMsg);
                
                // إذا تجاوزت المحاولات، إظهار مؤقت
                if (loginAttempts >= MAX_LOGIN_ATTEMPTS) {
                    showErrorMessage(`تم تجاوز عدد المحاولات. حاول مرة أخرى بعد 30 دقيقة`);
                    
                    // إعادة تعيين بعد 30 دقيقة
                    setTimeout(() => {
                        loginAttempts = 0;
                        localStorage.removeItem('lastLoginAttempt');
                    }, LOGIN_TIMEOUT);
                }
            });
    }
}

/* ============================================
   إعادة تعيين كلمة المرور
   ============================================ */
function resetPassword() {
    if (!auth) {
        showErrorMessage("نظام المصادقة غير جاهز");
        return;
    }
    
    const email = prompt("أدخل بريدك الإلكتروني لإعادة تعيين كلمة المرور:");
    if (!email) return;
    
    // التحقق من صحة البريد
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showErrorMessage("البريد الإلكتروني غير صالح");
        return;
    }
    
    // إرسال رابط إعادة التعيين
    auth.sendPasswordResetEmail(email)
        .then(() => {
            showSuccessMessage("تم إرسال رابط إعادة التعيين إلى بريدك الإلكتروني");
        })
        .catch(err => {
            let errorMsg = "فشل في إرسال رابط إعادة التعيين: ";
            
            switch(err.code) {
                case 'auth/user-not-found':
                    errorMsg += "البريد الإلكتروني غير مسجل";
                    break;
                case 'auth/invalid-email':
                    errorMsg += "بريد إلكتروني غير صالح";
                    break;
                default:
                    errorMsg += err.message;
            }
            
            showErrorMessage(errorMsg);
        });
}

/* ============================================
   تغيير كلمة المرور (للمستخدم المسجل)
   ============================================ */
function changePassword() {
    if (!auth || !auth.currentUser) {
        showErrorMessage("يجب تسجيل الدخول أولاً");
        return;
    }
    
    const currentPassword = prompt("أدخل كلمة المرور الحالية:");
    if (!currentPassword) return;
    
    const newPassword = prompt("أدخل كلمة المرور الجديدة (6 أحرف على الأقل):");
    if (!newPassword || newPassword.length < 6) {
        showErrorMessage("كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل");
        return;
    }
    
    const confirmPassword = prompt("تأكيد كلمة المرور الجديدة:");
    if (newPassword !== confirmPassword) {
        showErrorMessage("كلمة المرور غير متطابقة");
        return;
    }
    
    // إعادة المصادقة أولاً
    const user = auth.currentUser;
    const credential = firebase.auth.EmailAuthProvider.credential(user.email, currentPassword);
    
    user.reauthenticateWithCredential(credential)
        .then(() => {
            // تغيير كلمة المرور
            return user.updatePassword(newPassword);
        })
        .then(() => {
            showSuccessMessage("تم تغيير كلمة المرور بنجاح");
        })
        .catch(err => {
            let errorMsg = "فشل في تغيير كلمة المرور: ";
            
            switch(err.code) {
                case 'auth/wrong-password':
                    errorMsg += "كلمة المرور الحالية غير صحيحة";
                    break;
                case 'auth/weak-password':
                    errorMsg += "كلمة المرور الجديدة ضعيفة جداً";
                    break;
                default:
                    errorMsg += err.message;
            }
            
            showErrorMessage(errorMsg);
        });
}

/* ============================================
   تحديث البريد الإلكتروني
   ============================================ */
function updateEmail() {
    if (!auth || !auth.currentUser) {
        showErrorMessage("يجب تسجيل الدخول أولاً");
        return;
    }
    
    const newEmail = prompt("أدخل البريد الإلكتروني الجديد:");
    if (!newEmail) return;
    
    // التحقق من صحة البريد
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
        showErrorMessage("البريد الإلكتروني غير صالح");
        return;
    }
    
    const currentPassword = prompt("للتأكيد، أدخل كلمة المرور الحالية:");
    if (!currentPassword) return;
    
    // إعادة المصادقة أولاً
    const user = auth.currentUser;
    const credential = firebase.auth.EmailAuthProvider.credential(user.email, currentPassword);
    
    user.reauthenticateWithCredential(credential)
        .then(() => {
            // تحديث البريد الإلكتروني
            return user.updateEmail(newEmail);
        })
        .then(() => {
            // تحديث في قاعدة البيانات
            if (typeof db !== 'undefined' && db) {
                return db.collection('users').doc(user.uid).update({
                    email: newEmail,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
        })
        .then(() => {
            showSuccessMessage("تم تحديث البريد الإلكتروني بنجاح");
        })
        .catch(err => {
            let errorMsg = "فشل في تحديث البريد الإلكتروني: ";
            
            switch(err.code) {
                case 'auth/wrong-password':
                    errorMsg += "كلمة المرور غير صحيحة";
                    break;
                case 'auth/email-already-in-use':
                    errorMsg += "البريد الإلكتروني مستخدم مسبقاً";
                    break;
                case 'auth/invalid-email':
                    errorMsg += "بريد إلكتروني غير صالح";
                    break;
                default:
                    errorMsg += err.message;
            }
            
            showErrorMessage(errorMsg);
        });
}

/* ============================================
   إدارة الحسابات (للسوبر أدمن فقط)
   ============================================ */

// إنشاء حساب جديد
async function createUserAccount(email, password, role = 'player', userData = {}) {
    // التحقق من الصلاحيات
    if (!hasPermission('create_moderators') && role !== 'player') {
        throw new Error("غير مصرح لك بإنشاء حسابات بإدارة");
    }
    
    if (role === 'admin' && !hasPermission('create_admins')) {
        throw new Error("غير مصرح لك بإنشاء حسابات مديرين");
    }
    
    if (role === 'super' && !hasPermission('full_control')) {
        throw new Error("غير مصرح لك بإنشاء حسابات مدير عام");
    }
    
    // التحقق من البريد الإلكتروني
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        throw new Error("البريد الإلكتروني غير صالح");
    }
    
    // التحقق من كلمة المرور
    if (!password || password.length < 6) {
        throw new Error("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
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
            balance: userData.balance || (role === 'super' ? 10000 : role === 'admin' ? 5000 : role === 'moderator' ? 2000 : 100),
            gamesPlayed: 0,
            gamesWon: 0,
            gamesLost: 0,
            totalWinnings: 0,
            totalLosses: 0,
            isBanned: false,
            createdBy: getCurrentUserData()?.id || 'system',
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastLogin: null,
            ...userData
        };
        
        // حفظ في Firestore
        await db.collection('users').doc(user.uid).set(defaultUserData);
        
        // تسجيل المعاملة إذا كان هناك رصيد ابتدائي
        if (defaultUserData.balance > 0) {
            await recordTransaction(user.uid, defaultUserData.balance, 'deposit', 'رصيد ابتدائي');
        }
        
        // تسجيل في سجلات النظام
        await db.collection('system_logs').add({
            action: 'create_account',
            targetEmail: email,
            targetRole: role,
            performedBy: getCurrentUserData()?.id,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        return {
            success: true,
            userId: user.uid,
            email: email,
            role: role,
            balance: defaultUserData.balance
        };
        
    } catch (error) {
        console.error("❌ خطأ في إنشاء الحساب:", error);
        
        // حذف المستخدم إذا فشلت العملية
        if (auth.currentUser && auth.currentUser.uid === user?.uid) {
            await auth.currentUser.delete();
        }
        
        let errorMsg = "فشل في إنشاء الحساب: ";
        
        switch(error.code) {
            case 'auth/email-already-in-use':
                errorMsg += "البريد الإلكتروني مستخدم مسبقاً";
                break;
            case 'auth/invalid-email':
                errorMsg += "بريد إلكتروني غير صالح";
                break;
            case 'auth/weak-password':
                errorMsg += "كلمة المرور ضعيفة جداً";
                break;
            case 'auth/operation-not-allowed':
                errorMsg += "عملية إنشاء الحسابات غير مفعلة";
                break;
            default:
                errorMsg += error.message;
        }
        
        throw new Error(errorMsg);
    }
}

// حظر حساب مستخدم
async function banUser(userId, reason = "انتهاك القواعد") {
    // التحقق من الصلاحيات
    const userData = getCurrentUserData();
    if (!userData) {
        throw new Error("يجب تسجيل الدخول أولاً");
    }
    
    const targetUserDoc = await db.collection('users').doc(userId).get();
    const targetUser = targetUserDoc.data();
    
    // التحقق من عدم حظر مستخدم أعلى رتبة
    const roleHierarchy = { player: 1, moderator: 2, admin: 3, super: 4 };
    const currentRoleLevel = roleHierarchy[userData.role] || 0;
    const targetRoleLevel = roleHierarchy[targetUser?.role] || 0;
    
    if (targetRoleLevel >= currentRoleLevel) {
        throw new Error("غير مصرح لك بحظر مستخدم من نفس مستواك أو أعلى");
    }
    
    if (!hasPermission('ban_players') && targetUser?.role === 'player') {
        throw new Error("غير مصرح لك بحظر اللاعبين");
    }
    
    if (!hasPermission('ban_moderators') && targetUser?.role === 'moderator') {
        throw new Error("غير مصرح لك بحظر المشرفين");
    }
    
    if (!hasPermission('ban_admins') && targetUser?.role === 'admin') {
        throw new Error("غير مصرح لك بحظر المديرين");
    }
    
    try {
        await db.collection('users').doc(userId).update({
            isBanned: true,
            banReason: reason,
            bannedBy: userData.id,
            bannedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // تسجيل في سجلات النظام
        await db.collection('moderation_logs').add({
            action: 'ban',
            targetUserId: userId,
            targetEmail: targetUser?.email,
            targetRole: targetUser?.role,
            reason: reason,
            performedBy: userData.id,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        return true;
        
    } catch (error) {
        console.error("❌ خطأ في حظر المستخدم:", error);
        throw new Error("فشل في حظر المستخدم: " + error.message);
    }
}

// فك حظر حساب مستخدم
async function unbanUser(userId) {
    // التحقق من الصلاحيات
    const userData = getCurrentUserData();
    if (!userData) {
        throw new Error("يجب تسجيل الدخول أولاً");
    }
    
    const targetUserDoc = await db.collection('users').doc(userId).get();
    const targetUser = targetUserDoc.data();
    
    // التحقق من عدم فك حظر مستخدم أعلى رتبة
    const roleHierarchy = { player: 1, moderator: 2, admin: 3, super: 4 };
    const currentRoleLevel = roleHierarchy[userData.role] || 0;
    const targetRoleLevel = roleHierarchy[targetUser?.role] || 0;
    
    if (targetRoleLevel >= currentRoleLevel && userData.role !== 'super') {
        throw new Error("غير مصرح لك بفك حظر مستخدم من نفس مستواك أو أعلى");
    }
    
    try {
        await db.collection('users').doc(userId).update({
            isBanned: false,
            unbannedBy: userData.id,
            unbannedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // تسجيل في سجلات النظام
        await db.collection('moderation_logs').add({
            action: 'unban',
            targetUserId: userId,
            targetEmail: targetUser?.email,
            targetRole: targetUser?.role,
            performedBy: userData.id,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        return true;
        
    } catch (error) {
        console.error("❌ خطأ في فك حظر المستخدم:", error);
        throw new Error("فشل في فك حظر المستخدم: " + error.message);
    }
}

// حذف حساب مستخدم
async function deleteUserAccount(userId) {
    // التحقق من الصلاحيات
    if (!hasPermission('delete_accounts')) {
        throw new Error("غير مصرح لك بحذف الحسابات");
    }
    
    try {
        // حذف من Firestore
        await db.collection('users').doc(userId).delete();
        
        // حذف من Authentication (يتطلب صلاحيات خاصة في Firebase)
        // هذه الخطوة تحتاج إعدادات خاصة في Firebase Console
        
        // تسجيل في سجلات النظام
        await db.collection('system_logs').add({
            action: 'delete_account',
            targetUserId: userId,
            performedBy: getCurrentUserData()?.id,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        return true;
        
    } catch (error) {
        console.error("❌ خطأ في حذف الحساب:", error);
        throw new Error("فشل في حذف الحساب: " + error.message);
    }
}

/* ============================================
   دوال مساعدة للواجهة
   ============================================ */

// إخفاء زر إنشاء حساب في الواجهة
function hideRegisterButton() {
    const registerBtn = document.getElementById('register-button');
    const registerForm = document.getElementById('register-form');
    const registerLink = document.querySelector('.login-link');
    
    if (registerBtn) registerBtn.style.display = 'none';
    if (registerForm) registerForm.style.display = 'none';
    if (registerLink) registerLink.style.display = 'none';
}

// إضافة أنيميشن CSS
function addAuthAnimations() {
    const style = document.createElement('style');
    style.textContent = `
        #login-button:disabled {
            cursor: not-allowed;
            opacity: 0.7;
        }
        
        .fa-spinner {
            animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        .login-input:focus {
            animation: pulseBorder 0.5s ease;
        }
        
        @keyframes pulseBorder {
            0% { box-shadow: 0 0 0 0 rgba(155, 77, 255, 0.7); }
            70% { box-shadow: 0 0 0 10px rgba(155, 77, 255, 0); }
            100% { box-shadow: 0 0 0 0 rgba(155, 77, 255, 0); }
        }
    `;
    document.head.appendChild(style);
}

// تهيئة أحداث لوحة الدخول
function setupLoginEvents() {
    // إدخال البريد تلقائياً ينتقل لكلمة المرور
    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    
    if (emailInput && passwordInput) {
        emailInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                passwordInput.focus();
            }
        });
        
        passwordInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                loginUser();
            }
        });
    }
    
    // زر إظهار/إخفاء كلمة المرور
    const togglePassword = document.querySelector('.input-icon[onclick="togglePassword()"]');
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const passwordInput = document.getElementById('login-password');
            const icon = this.querySelector('i');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.className = 'fas fa-eye-slash';
            } else {
                passwordInput.type = 'password';
                icon.className = 'fas fa-eye';
            }
        });
    }
}

/* ============================================
   التهيئة عند تحميل الصفحة
   ============================================ */
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        console.log("🔐 تهيئة نظام المصادقة...");
        
        // إخفاء زر إنشاء الحساب
        hideRegisterButton();
        
        // إضافة الأنيميشن
        addAuthAnimations();
        
        // إعداد أحداث لوحة الدخول
        setTimeout(() => setupLoginEvents(), 500);
        
        // محاولة الدخول التلقائي من الذاكرة
        const savedEmail = localStorage.getItem('savedEmail');
        if (savedEmail && document.getElementById('login-email')) {
            document.getElementById('login-email').value = savedEmail;
            document.getElementById('login-password').focus();
        }
    });
}
/* ============================================
   حماية حسابات الإدارة من التعديل
   ============================================ */

// منع حذف أو تعديل Super Admin
auth.onAuthStateChanged(async (user) => {
    if (user) {
        // التحقق إذا كان Super Admin
        if (isSuperAdmin(user.uid)) {
            console.log("🛡️ Super Admin محمي من الحذف");
            
            // يمكنك إضافة حماية إضافية هنا
            // مثل منع تغيير البريد الإلكتروني
        }
    }
});

// دالة الحماية
function protectAdminAccounts(userId, action) {
    if (isSuperAdmin(userId)) {
        console.warn(`⚠️ محاولة ${action} على حساب Super Admin محمي`);
        return false; // منع العملية
    }
    return true; // السماح
}