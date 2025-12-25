/* ============================================
   test-mode-integration.js - دمج النظام التجريبي
   ============================================ */

// التحقق إذا كان في وضع التجربة
const IS_TEST_MODE = localStorage.getItem('isTestMode') === 'true';

// دالة تهيئة وضع التجربة
function initTestMode() {
    if (IS_TEST_MODE) {
        console.log("🧪 وضع التجربة مفعل");
        
        // تحميل بيانات المستخدم التجريبي
        const testUser = JSON.parse(localStorage.getItem('testUser'));
        
        if (testUser) {
            console.log(`👤 مستخدم تجريبي: ${testUser.displayName} (${testUser.role})`);
            
            // محاكاة Firebase Auth
            window.mockFirebase = {
                auth: () => ({
                    currentUser: {
                        uid: testUser.uid,
                        email: testUser.email,
                        displayName: testUser.displayName
                    },
                    
                    onAuthStateChanged: (callback) => {
                        // استدعاء فوري بالمستخدم التجريبي
                        setTimeout(() => callback(window.mockFirebase.auth().currentUser), 100);
                        return () => {}; // دالة إلغاء
                    },
                    
                    signOut: () => {
                        localStorage.removeItem('testUser');
                        localStorage.removeItem('isTestMode');
                        window.location.href = 'test-system.html';
                    }
                })
            };
            
            // استبدال Firebase مؤقتاً
            if (!window.firebase) {
                window.firebase = window.mockFirebase;
            }
            
            // محاكاة Firestore
            window.mockFirestore = {
                collection: () => ({
                    doc: () => ({
                        get: () => Promise.resolve({
                            exists: true,
                            data: () => testUser
                        }),
                        set: () => Promise.resolve(),
                        update: () => Promise.resolve()
                    }),
                    get: () => Promise.resolve({ empty: false, docs: [] })
                })
            };
            
            // إضافة banner للتجربة
            addTestModeBanner(testUser);
        }
    }
}

// إضافة بانر وضع التجربة
function addTestModeBanner(user) {
    const banner = document.createElement('div');
    banner.id = 'test-mode-banner';
    banner.innerHTML = `
        <div class="test-banner-content">
            <i class="fas fa-flask"></i>
            <span>وضع التجربة: ${user.displayName} (${user.role})</span>
            <button onclick="exitTestMode()" class="test-exit-btn">
                <i class="fas fa-times"></i>
                خروج
            </button>
        </div>
    `;
    
    banner.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: linear-gradient(90deg, #9b4dff, #dc3545);
        color: white;
        padding: 10px 20px;
        z-index: 99999;
        font-weight: bold;
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 10px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
    `;
    
    document.body.prepend(banner);
    
    // تعديل padding لل body
    document.body.style.paddingTop = '50px';
}

// خروج من وضع التجربة
function exitTestMode() {
    if (confirm('هل تريد الخروج من وضع التجربة؟')) {
        localStorage.removeItem('testUser');
        localStorage.removeItem('isTestMode');
        window.location.href = 'test-system.html';
    }
}

// دالة محاكاة النظام التجريبي
function setupTestSystem() {
    if (IS_TEST_MODE) {
        // تعطيل اتصال Firebase الحقيقي
        window.firebaseConfig = null;
        
        // تحميل واجهة المستخدم التجريبية
        loadTestUI();
        
        // إضافة CSS إضافي
        addTestModeStyles();
    }
}

// تحميل واجهة تجريبية
function loadTestUI() {
    const testUser = JSON.parse(localStorage.getItem('testUser'));
    
    // تعديل واجهة المستخدم حسب الدور
    setTimeout(() => {
        // تحديث معلومات المستخدم
        const userNameEl = document.getElementById('user-name');
        const userAvatarEl = document.getElementById('user-avatar');
        
        if (userNameEl) {
            userNameEl.textContent = testUser.displayName;
        }
        
        if (userAvatarEl) {
            userAvatarEl.innerHTML = testUser.displayName[0];
            const roleColors = {
                super: '#dc3545',
                admin: '#28a745',
                moderator: '#ff6b00',
                player: '#9b4dff'
            };
            userAvatarEl.style.background = roleColors[testUser.role];
        }
        
        // إضافة خيارات خاصة بالتجربة
        addTestFeatures(testUser);
    }, 1000);
}

// إضافة ميزات تجريبية
function addTestFeatures(user) {
    // زر اختبار سريع
    const testBtn = document.createElement('button');
    testBtn.innerHTML = '<i class="fas fa-bolt"></i> اختبار سريع';
    testBtn.className = 'test-quick-btn';
    testBtn.onclick = () => runQuickTest(user.role);
    
    testBtn.style.cssText = `
        position: fixed;
        bottom: 80px;
        right: 20px;
        background: linear-gradient(135deg, #9b4dff, #7a2fff);
        color: white;
        border: none;
        border-radius: 50px;
        padding: 12px 24px;
        font-weight: bold;
        cursor: pointer;
        z-index: 1000;
        box-shadow: 0 4px 15px rgba(155, 77, 255, 0.3);
        display: flex;
        align-items: center;
        gap: 8px;
    `;
    
    document.body.appendChild(testBtn);
}

// اختبار سريع حسب الدور
function runQuickTest(role) {
    const tests = {
        super: [
            '🔧 فتح لوحة Super Admin',
            '👥 عرض جميع المستخدمين',
            '💰 تعديل أرصدة',
            '📊 عرض إحصائيات النظام'
        ],
        admin: [
            '👥 إدارة المستخدمين',
            '💰 إضافة رصيد',
            '📋 عرض التقارير',
            '⚙️ إعدادات النظام'
        ],
        moderator: [
            '👤 مراقبة المستخدمين',
            '🚫 حظر مستخدمين',
            '💬 مراقبة الدردشات',
            '📈 الإحصائيات اليومية'
        ],
        player: [
            '🎮 بدء مباراة جديدة',
            '👥 إضافة أصدقاء',
            '🏆 عرض الإنجازات',
            '📊 تحسين الإحصائيات'
        ]
    };
    
    const roleNames = {
        super: 'مدير عام',
        admin: 'مدير',
        moderator: 'مشرف',
        player: 'لاعب'
    };
    
    alert(`🧪 اختبار سريع لـ ${roleNames[role]}:\n\n${tests[role].join('\n')}`);
}

// إضافة أنماط وضع التجربة
function addTestModeStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .test-banner-content {
            display: flex;
            align-items: center;
            gap: 10px;
            max-width: 1200px;
            margin: 0 auto;
            width: 100%;
            justify-content: center;
        }
        
        .test-exit-btn {
            background: rgba(255,255,255,0.2);
            border: none;
            color: white;
            padding: 5px 15px;
            border-radius: 20px;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 5px;
            transition: all 0.3s;
        }
        
        .test-exit-btn:hover {
            background: rgba(255,255,255,0.3);
        }
        
        .test-quick-btn:hover {
            transform: translateY(-3px);
            box-shadow: 0 6px 20px rgba(155, 77, 255, 0.4);
        }
        
        /* تأثير خاص لوضع التجربة */
        body.test-mode .mode-btn {
            animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
            0% { box-shadow: 0 0 0 0 rgba(155, 77, 255, 0.4); }
            70% { box-shadow: 0 0 0 10px rgba(155, 77, 255, 0); }
            100% { box-shadow: 0 0 0 0 rgba(155, 77, 255, 0); }
        }
    `;
    document.head.appendChild(style);
    
    // إضافة class لل body
    document.body.classList.add('test-mode');
}

// التهيئة عند تحميل الصفحة
if (IS_TEST_MODE) {
    document.addEventListener('DOMContentLoaded', function() {
        initTestMode();
        setupTestSystem();
    });
}