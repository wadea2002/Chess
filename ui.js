/* ============================================
   ui.js — Ultra Premium Dark Neon Edition - النسخة المكتملة
   ============================================ */

const screenContainer = document.getElementById("screen-container");

/* إخفاء شاشة التحميل بعد 1.5 ثانية */
setTimeout(() => {
    const splash = document.getElementById("splash-screen");
    if (splash) splash.style.display = "none";
}, 1500);

/* أزرار التبويبات */
let navButtons = [];
let playButton = null;

/* تحميل شاشة */
function loadScreen(screen) {
    console.log("🔄 تحميل الشاشة:", screen);
   case "super-admin": loadSuperAdminPanel(); break; 
    
    // إعادة البحث عن الأزرار (في حالة التحديث الديناميكي)
    navButtons = document.querySelectorAll(".nav-btn");
    playButton = document.getElementById("play-btn");
    
    // تحديد الأزرار النشطة
    navButtons.forEach(btn => btn.classList.remove("active"));

    if (screen !== "play") {
        const btn = document.querySelector(`[data-screen="${screen}"]`);
        if (btn) btn.classList.add("active");
    }

    // تأثير التلاشي
    if (screenContainer) {
        screenContainer.style.opacity = 0;
        setTimeout(() => {
            switch (screen) {
                case "home": loadLobbyScreen(); break;
                case "friends": loadFriendsScreen(); break;
                case "play": loadGameModeScreen(); break;
                case "chat": loadChatScreen(); break;
                case "profile": loadProfileScreen(); break;
                case "settings": loadSettingsScreen(); break;
                case "start-game": loadStartGameScreen(); break;
                case "game-board": loadGameBoardScreen(); break;
                case "admin-dashboard": loadAdminDashboard(); break;
                default:
                    if (screenContainer) {
                        screenContainer.innerHTML = `
                            <div class="error-screen">
                                <i class="fas fa-exclamation-triangle"></i>
                                <h3>شاشة غير معروفة</h3>
                                <p>الشاشة "${screen}" غير موجودة في النظام</p>
                                <button class="btn" onclick="loadScreen('home')">
                                    العودة للرئيسية
                                </button>
                            </div>
                        `;
                    }
            }

            if (screenContainer) {
                screenContainer.style.opacity = 1;
            }
        }, 150);
    }
}

/* ============================================
   الشاشات الأساسية - المحدثة
   ============================================ */

/* شاشة اللوبي (الرئيسية) */
function loadLobbyScreen() {
    if (!screenContainer) return;
    
    const userData = getCurrentUserData();
    const isAdmin = userData && (userData.role === 'moderator' || userData.role === 'admin' || userData.role === 'super');
    
    screenContainer.innerHTML = `
        <div id="lobby-screen" class="reveal">
            <h2 class="mode-title">
                <i class="fas fa-home"></i>
                اللوبي الرئيسي
            </h2>
            
            <div class="welcome-card">
                <div class="welcome-avatar">
                    ${userData?.displayName?.[0]?.toUpperCase() || '?'}
                </div>
                <div class="welcome-info">
                    <div class="welcome-text">مرحباً، <strong>${userData?.displayName || 'لاعب'}</strong>!</div>
                    <div class="welcome-role">
                        <span class="role-badge ${userData?.role || 'player'}">
                            ${userData?.role === 'super' ? 'مدير عام' : 
                              userData?.role === 'admin' ? 'مدير' : 
                              userData?.role === 'moderator' ? 'مشرف' : 'لاعب'}
                        </span>
                        <span class="balance-badge">
                            <i class="fas fa-coins"></i> ${userData?.balance || 0} نقطة
                        </span>
                    </div>
                </div>
            </div>
            
            <div class="mode-list">
                <button class="mode-btn" onclick="loadScreen('play')">
                    <i class="fas fa-play-circle"></i>
                    بدء مباراة جديدة
                </button>
                
                <button class="mode-btn" onclick="loadScreen('friends')">
                    <i class="fas fa-users"></i>
                    الأصدقاء والمجتمع
                </button>
                
                <button class="mode-btn" onclick="loadScreen('profile')">
                    <i class="fas fa-user-circle"></i>
                    الملف الشخصي والإحصائيات
                </button>
                
                <button class="mode-btn" onclick="loadScreen('settings')">
                    <i class="fas fa-cog"></i>
                    الإعدادات والمظهر
                </button>
                
                ${isAdmin ? `
                <button class="mode-btn admin-mode" onclick="loadScreen('admin-dashboard')">
                    <i class="fas fa-shield-alt"></i>
                    لوحة تحكم الإدارة
                </button>
                ` : ''}
                
                <button class="mode-btn logout-mode" onclick="logoutUser()">
                    <i class="fas fa-sign-out-alt"></i>
                    تسجيل الخروج
                </button>
            </div>
            
            <div class="quick-stats">
                <div class="stat-box">
                    <i class="fas fa-gamepad"></i>
                    <div class="stat-content">
                        <div class="stat-value">${userData?.gamesPlayed || 0}</div>
                        <div class="stat-label">المباريات</div>
                    </div>
                </div>
                <div class="stat-box">
                    <i class="fas fa-trophy"></i>
                    <div class="stat-content">
                        <div class="stat-value">${userData?.gamesWon || 0}</div>
                        <div class="stat-label">الفوز</div>
                    </div>
                </div>
                <div class="stat-box">
                    <i class="fas fa-chart-line"></i>
                    <div class="stat-content">
                        <div class="stat-value">${userData?.gamesPlayed ? 
                            Math.round(((userData.gamesWon || 0) / userData.gamesPlayed) * 100) : 0}%</div>
                        <div class="stat-label">نسبة الفوز</div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/* شاشة اختيار وضع اللعب */
function loadGameModeScreen() {
    if (!screenContainer) return;
    
    screenContainer.innerHTML = `
        <div id="game-mode-screen" class="reveal">
            <div class="screen-header">
                <button class="back-btn" onclick="loadScreen('home')">
                    <i class="fas fa-arrow-right"></i>
                </button>
                <h2 class="mode-title">اختر نوع اللعب</h2>
            </div>
            
            <div class="mode-grid">
                <div class="mode-card" onclick="selectMode('online')">
                    <div class="mode-icon" style="background: linear-gradient(135deg, #9b4dff, #7a2fff);">
                        <i class="fas fa-globe"></i>
                    </div>
                    <div class="mode-content">
                        <h3>أونلاين مع صديق</h3>
                        <p>دعوة صديق للعب عبر الإنترنت</p>
                    </div>
                    <div class="mode-arrow">
                        <i class="fas fa-chevron-left"></i>
                    </div>
                </div>
                
                <div class="mode-card" onclick="selectMode('ai')">
                    <div class="mode-icon" style="background: linear-gradient(135deg, #28a745, #20c997);">
                        <i class="fas fa-robot"></i>
                    </div>
                    <div class="mode-content">
                        <h3>لاعب ضد الكمبيوتر</h3>
                        <p>تدريب ضد ذكاء اصطناعي متعدد المستويات</p>
                    </div>
                    <div class="mode-arrow">
                        <i class="fas fa-chevron-left"></i>
                    </div>
                </div>
                
                <div class="mode-card" onclick="selectMode('local')">
                    <div class="mode-icon" style="background: linear-gradient(135deg, #ff6b00, #ff8f00);">
                        <i class="fas fa-user-friends"></i>
                    </div>
                    <div class="mode-content">
                        <h3>لاعب ضد لاعب</h3>
                        <p>نفس الجهاز - شاشة مقسمة</p>
                    </div>
                    <div class="mode-arrow">
                        <i class="fas fa-chevron-left"></i>
                    </div>
                </div>
                
                <div class="mode-card" onclick="selectMode('training')">
                    <div class="mode-icon" style="background: linear-gradient(135deg, #17a2b8, #00b4d8);">
                        <i class="fas fa-graduation-cap"></i>
                    </div>
                    <div class="mode-content">
                        <h3>تدريب وتحليل</h3>
                        <p>تحسين المهارات مع تحليل تلقائي</p>
                    </div>
                    <div class="mode-arrow">
                        <i class="fas fa-chevron-left"></i>
                    </div>
                </div>
                
                <div class="mode-card" onclick="selectMode('match')">
                    <div class="mode-icon" style="background: linear-gradient(135deg, #dc3545, #ff6b6b);">
                        <i class="fas fa-bolt"></i>
                    </div>
                    <div class="mode-content">
                        <h3>مطابقة عشوائية</h3>
                        <p>مواجهة لاعبين من نفس مستواك</p>
                    </div>
                    <div class="mode-arrow">
                        <i class="fas fa-chevron-left"></i>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/* شاشة بدء المباراة */
function loadStartGameScreen() {
    if (!screenContainer) return;
    
    // تحميل بيانات وضع اللعب المختار
    const mode = localStorage.getItem("game_mode") || "غير محدد";
    const modeNames = {
        local: "لاعب ضد لاعب (نفس الجهاز)",
        ai: "لاعب ضد الكمبيوتر",
        online: "أونلاين مع صديق",
        match: "مطابقة عشوائية",
        training: "تدريب وتحليل"
    };

    const modeText = modeNames[mode] || mode;
    const showWarning = mode === "غير محدد";

    screenContainer.innerHTML = `
        <div id="start-game-screen" class="reveal">
            <div class="screen-header">
                <button class="back-btn" onclick="loadScreen('play')">
                    <i class="fas fa-arrow-right"></i>
                </button>
                <h2 class="start-title">
                    <i class="fas fa-rocket"></i>
                    بدء المباراة
                </h2>
            </div>
            
            <div class="start-game-card">
                <div class="selected-mode-display">
                    <div class="mode-icon-large">
                        ${mode === 'online' ? '<i class="fas fa-globe"></i>' : 
                          mode === 'ai' ? '<i class="fas fa-robot"></i>' : 
                          mode === 'local' ? '<i class="fas fa-user-friends"></i>' : 
                          mode === 'training' ? '<i class="fas fa-graduation-cap"></i>' : 
                          mode === 'match' ? '<i class="fas fa-bolt"></i>' : '<i class="fas fa-question"></i>'}
                    </div>
                    <div class="mode-details">
                        <div class="mode-label">نوع اللعب المختار:</div>
                        <div id="selected-mode" class="mode-value">${modeText}</div>
                    </div>
                </div>
                
                ${showWarning ? `
                <div id="mode-warning" class="warning-message">
                    <i class="fas fa-exclamation-circle"></i>
                    <div>
                        <strong>تحذير:</strong> يجب اختيار نوع اللعب أولاً
                        <small>ارجع للخلف واختر نوع اللعب المناسب</small>
                    </div>
                </div>
                ` : ''}
                
                <div class="action-buttons">
                    <button class="btn btn-primary" onclick="beginGame()" ${showWarning ? 'disabled' : ''}>
                        <i class="fas fa-play"></i>
                        ابدأ المباراة الآن
                    </button>
                    
                    <button class="btn btn-secondary" onclick="loadScreen('play')">
                        <i class="fas fa-edit"></i>
                        تغيير نوع اللعب
                    </button>
                    
                    <button class="btn btn-light" onclick="loadScreen('home')">
                        <i class="fas fa-home"></i>
                        العودة لللوبي
                    </button>
                </div>
            </div>
            
            ${!showWarning ? `
            <div class="game-settings">
                <h3><i class="fas fa-sliders-h"></i> إعدادات المباراة</h3>
                
                <div class="setting-group">
                    <label class="setting-label">
                        <input type="checkbox" checked>
                        <span>تشغيل المؤقت</span>
                    </label>
                    <select class="setting-select">
                        <option value="10">10 دقائق لكل لاعب</option>
                        <option value="5">5 دقائق لكل لاعب</option>
                        <option value="3">3 دقائق لكل لاعب</option>
                        <option value="1">دقيقة واحدة (Blitz)</option>
                    </select>
                </div>
                
                <div class="setting-group">
                    <label class="setting-label">
                        <input type="checkbox" checked>
                        <span>التنبيهات الصوتية</span>
                    </label>
                </div>
                
                <div class="setting-group">
                    <label class="setting-label">
                        <input type="checkbox">
                        <span>التسجيل التلقائي</span>
                    </label>
                </div>
            </div>
            ` : ''}
        </div>
    `;
}

/* شاشة لوحة اللعب */
function loadGameBoardScreen() {
    if (!screenContainer) return;
    
    const mode = localStorage.getItem("game_mode") || "غير محدد";
    const userData = getCurrentUserData();
    
    screenContainer.innerHTML = `
        <div id="game-board-screen" class="reveal">
            <!-- شريط التحكم العلوي -->
            <div class="game-header">
                <div class="game-info">
                    <button class="back-btn" onclick="loadScreen('home')" title="إنهاء اللعبة">
                        <i class="fas fa-times"></i>
                    </button>
                    <div class="game-title">
                        <h2><i class="fas fa-chess-board"></i> لوحة الشطرنج</h2>
                        <div class="game-mode-badge">${mode}</div>
                    </div>
                </div>
                
                <div class="game-controls">
                    <button class="control-btn" title="الوقت">
                        <i class="fas fa-clock"></i>
                        <span>10:00</span>
                    </button>
                    <button class="control-btn" title="الإعدادات">
                        <i class="fas fa-cog"></i>
                    </button>
                    <button class="control-btn" title="التسجيل">
                        <i class="fas fa-history"></i>
                    </button>
                </div>
            </div>
            
            <!-- لوحة اللعب -->
            <div class="chess-game-container">
                <div class="player-info top-player">
                    <div class="player-avatar">AI</div>
                    <div class="player-details">
                        <div class="player-name">الكمبيوتر (المستوى 2)</div>
                        <div class="player-rating">1450</div>
                    </div>
                    <div class="player-time">10:00</div>
                </div>
                
                <div id="chess-board" class="chess-board">
                    <!-- سيتم ملؤها بواسطة game-engine.js -->
                </div>
                
                <div class="player-info bottom-player">
                    <div class="player-avatar">${userData?.displayName?.[0]?.toUpperCase() || 'Y'}</div>
                    <div class="player-details">
                        <div class="player-name">أنت (${userData?.displayName || 'لاعب'})</div>
                        <div class="player-rating">${userData?.balance || 0}</div>
                    </div>
                    <div class="player-time">10:00</div>
                </div>
            </div>
            
            <!-- أدوات اللعب -->
            <div class="game-tools">
                <button class="tool-btn" onclick="suggestMove()" title="اقتراح حركة">
                    <i class="fas fa-lightbulb"></i>
                </button>
                <button class="tool-btn" onclick="undoMove()" title="تراجع">
                    <i class="fas fa-undo"></i>
                </button>
                <button class="tool-btn" onclick="offerDraw()" title="عرض تعادل">
                    <i class="fas fa-handshake"></i>
                </button>
                <button class="tool-btn" onclick="resignGame()" title="استسلام">
                    <i class="fas fa-flag"></i>
                </button>
                <button class="tool-btn" onclick="toggleSound()" title="الصوت">
                    <i class="fas fa-volume-up"></i>
                </button>
            </div>
            
            <!-- شريط الحالة -->
            <div class="game-status">
                <div class="status-indicator">
                    <i class="fas fa-circle" style="color: #28a745;"></i>
                    <span>حان دورك</span>
                </div>
                <div class="status-message" id="status-message">ابدأ اللعب!</div>
            </div>
        </div>
    `;
    
    // تحميل لوحة الشطرنج بعد تأخير بسيط
    setTimeout(() => {
        if (typeof loadDefaultPosition === 'function') {
            loadDefaultPosition();
        }
        
        // إضافة أنيميشن بداية اللعبة
        screenContainer.classList.add('game-started');
        
        // تشغيل صوت البداية
        if (typeof playSound === 'function') {
            playSound("game_start");
        }
    }, 300);
}

/* شاشة الإعدادات */
function loadSettingsScreen() {
    if (!screenContainer) return;
    
    screenContainer.innerHTML = `
        <div id="settings-screen" class="reveal">
            <div class="screen-header">
                <button class="back-btn" onclick="loadScreen('home')">
                    <i class="fas fa-arrow-right"></i>
                </button>
                <h2 class="mode-title">
                    <i class="fas fa-sliders-h"></i>
                    الإعدادات والمظهر
                </h2>
            </div>
            
            <div class="settings-sections">
                <!-- المظهر -->
                <div class="settings-section">
                    <h3><i class="fas fa-palette"></i> المظهر</h3>
                    <div class="theme-selector">
                        <button class="theme-option ${currentTheme === 'dark-neon' ? 'active' : ''}" 
                                onclick="switchTheme('dark-neon')">
                            <div class="theme-preview dark-neon-theme">
                                <div class="theme-demo"></div>
                                <div class="theme-demo"></div>
                            </div>
                            <div class="theme-name">نيون داكن</div>
                        </button>
                        
                        <button class="theme-option ${currentTheme === 'red-dragon' ? 'active' : ''}" 
                                onclick="switchTheme('red-dragon')">
                            <div class="theme-preview red-dragon-theme">
                                <div class="theme-demo"></div>
                                <div class="theme-demo"></div>
                            </div>
                            <div class="theme-name">تنين أحمر</div>
                        </button>
                        
                        <button class="theme-option ${currentTheme === 'blue-ice' ? 'active' : ''}" 
                                onclick="switchTheme('blue-ice')">
                            <div class="theme-preview blue-ice-theme">
                                <div class="theme-demo"></div>
                                <div class="theme-demo"></div>
                            </div>
                            <div class="theme-name">أزرق جليدي</div>
                        </button>
                    </div>
                </div>
                
                <!-- الصوت -->
                <div class="settings-section">
                    <h3><i class="fas fa-volume-up"></i> الصوت</h3>
                    <div class="sound-controls">
                        <div class="sound-setting">
                            <label>
                                <input type="checkbox" id="sound-toggle" checked>
                                <span>تشغيل الأصوات</span>
                            </label>
                        </div>
                        
                        <div class="sound-slider">
                            <label>مستوى الصوت</label>
                            <input type="range" id="volume-slider" min="0" max="100" value="70">
                            <div class="volume-value">70%</div>
                        </div>
                    </div>
                </div>
                
                <!-- اللعبة -->
                <div class="settings-section">
                    <h3><i class="fas fa-gamepad"></i> إعدادات اللعبة</h3>
                    <div class="game-settings">
                        <div class="game-setting">
                            <label>
                                <input type="checkbox" checked>
                                <span>عرض التلميحات</span>
                            </label>
                        </div>
                        <div class="game-setting">
                            <label>
                                <input type="checkbox" checked>
                                <span>الحركات القانونية</span>
                            </label>
                        </div>
                        <div class="game-setting">
                            <label>
                                <input type="checkbox">
                                <span>وضع التحدي</span>
                            </label>
                        </div>
                        <div class="game-setting">
                            <label>
                                <input type="checkbox" checked>
                                <span>حفظ المباريات</span>
                            </label>
                        </div>
                    </div>
                </div>
                
                <!-- الحساب -->
                <div class="settings-section">
                    <h3><i class="fas fa-user-cog"></i> إعدادات الحساب</h3>
                    <div class="account-settings">
                        <button class="account-btn" onclick="changePassword()">
                            <i class="fas fa-key"></i>
                            تغيير كلمة المرور
                        </button>
                        <button class="account-btn" onclick="updateEmail()">
                            <i class="fas fa-envelope"></i>
                            تحديث البريد الإلكتروني
                        </button>
                        <button class="account-btn" onclick="exportData()">
                            <i class="fas fa-download"></i>
                            تصدير البيانات
                        </button>
                    </div>
                </div>
                
                <!-- حول -->
                <div class="settings-section">
                    <h3><i class="fas fa-info-circle"></i> حول التطبيق</h3>
                    <div class="about-info">
                        <div class="app-version">
                            <strong>الإصدار:</strong> Ultra Premium v2.0
                        </div>
                        <div class="app-developer">
                            <strong>المطور:</strong> فريق شطرنج النخبة
                        </div>
                        <div class="app-support">
                            <button class="support-btn" onclick="contactSupport()">
                                <i class="fas fa-headset"></i>
                                الدعم الفني
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // إعداد أحداث الصوت
    const soundToggle = document.getElementById('sound-toggle');
    const volumeSlider = document.getElementById('volume-slider');
    const volumeValue = document.querySelector('.volume-value');
    
    if (soundToggle) {
        soundToggle.addEventListener('change', function() {
            if (typeof toggleSound === 'function') {
                toggleSound();
            }
        });
    }
    
    if (volumeSlider && volumeValue) {
        volumeSlider.addEventListener('input', function() {
            volumeValue.textContent = this.value + '%';
            if (typeof setVolume === 'function') {
                setVolume(this.value / 100);
            }
        });
    }
}

/* شاشة الأصدقاء */
function loadFriendsScreen() {
    if (!screenContainer) return;
    
    screenContainer.innerHTML = `
        <div id="friends-screen" class="reveal">
            <div class="screen-header">
                <button class="back-btn" onclick="loadScreen('home')">
                    <i class="fas fa-arrow-right"></i>
                </button>
                <h2 class="mode-title">
                    <i class="fas fa-users"></i>
                    الأصدقاء والمجتمع
                </h2>
            </div>
            
            <div class="friends-tabs">
                <div class="friends-tab active" onclick="switchFriendsTab('list')">
                    <i class="fas fa-list"></i>
                    <span>قائمة الأصدقاء</span>
                </div>
                <div class="friends-tab" onclick="switchFriendsTab('requests')">
                    <i class="fas fa-user-plus"></i>
                    <span>طلبات الصداقة</span>
                    <span class="badge">2</span>
                </div>
                <div class="friends-tab" onclick="switchFriendsTab('add')">
                    <i class="fas fa-search"></i>
                    <span>إضافة صديق</span>
                </div>
                <div class="friends-tab" onclick="switchFriendsTab('online')">
                    <i class="fas fa-circle"></i>
                    <span>المتصلون الآن</span>
                </div>
            </div>
            
            <div class="friends-content">
                <div id="friends-list" class="friends-list active">
                    <div class="friend-item">
                        <div class="friend-avatar" style="background: linear-gradient(135deg, #9b4dff, #7a2fff);">
                            A
                        </div>
                        <div class="friend-info">
                            <div class="friend-name">أحمد</div>
                            <div class="friend-status online">
                                <i class="fas fa-circle"></i>
                                متصل الآن
                            </div>
                        </div>
                        <div class="friend-actions">
                            <button class="action-btn" title="مراسلة">
                                <i class="fas fa-comment"></i>
                            </button>
                            <button class="action-btn" title="تحدي">
                                <i class="fas fa-chess"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div class="friend-item">
                        <div class="friend-avatar" style="background: linear-gradient(135deg, #28a745, #20c997);">
                            S
                        </div>
                        <div class="friend-info">
                            <div class="friend-name">سارة</div>
                            <div class="friend-status away">
                                <i class="fas fa-clock"></i>
                                مشغول
                            </div>
                        </div>
                        <div class="friend-actions">
                            <button class="action-btn" title="مراسلة">
                                <i class="fas fa-comment"></i>
                            </button>
                            <button class="action-btn" title="تحدي">
                                <i class="fas fa-chess"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div class="friend-item">
                        <div class="friend-avatar" style="background: linear-gradient(135deg, #ff6b00, #ff8f00);">
                            M
                        </div>
                        <div class="friend-info">
                            <div class="friend-name">محمد</div>
                            <div class="friend-status offline">
                                <i class="fas fa-circle"></i>
                                غير متصل
                            </div>
                        </div>
                        <div class="friend-actions">
                            <button class="action-btn" title="مراسلة">
                                <i class="fas fa-comment"></i>
                            </button>
                            <button class="action-btn" title="تحدي">
                                <i class="fas fa-chess"></i>
                            </button>
                        </div>
                    </div>
                </div>
                
                <div id="friends-requests" class="friends-list">
                    <div class="request-item">
                        <div class="request-avatar" style="background: linear-gradient(135deg, #17a2b8, #00b4d8);">
                            K
                        </div>
                        <div class="request-info">
                            <div class="request-name">خالد</div>
                            <div class="request-time">قبل ساعة</div>
                        </div>
                        <div class="request-actions">
                            <button class="btn btn-success btn-sm" onclick="acceptRequest('خالد')">
                                <i class="fas fa-check"></i>
                            </button>
                            <button class="btn btn-danger btn-sm" onclick="rejectRequest('خالد')">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                </div>
                
                <div id="friends-add" class="friends-list">
                    <div class="add-friend-form">
                        <h3><i class="fas fa-user-plus"></i> إضافة صديق جديد</h3>
                        <div class="form-group">
                            <input type="text" id="friend-search" placeholder="ابحث باسم المستخدم أو البريد الإلكتروني">
                            <button class="search-btn">
                                <i class="fas fa-search"></i>
                            </button>
                        </div>
                        <div class="form-group">
                            <button class="btn btn-primary" onclick="searchFriend()">
                                <i class="fas fa-search"></i>
                                بحث
                            </button>
                        </div>
                    </div>
                </div>
                
                <div id="friends-online" class="friends-list">
                    <div class="online-stats">
                        <div class="stat">
                            <i class="fas fa-users"></i>
                            <span>5 لاعبين متصلين</span>
                        </div>
                        <div class="stat">
                            <i class="fas fa-chess"></i>
                            <span>3 مباريات نشطة</span>
                        </div>
                    </div>
                    
                    <div class="online-players">
                        <!-- سيتم ملؤها ديناميكياً -->
                    </div>
                </div>
            </div>
        </div>
    `;
}

/* شاشة الدردشة */
function loadChatScreen() {
    if (!screenContainer) return;
    
    screenContainer.innerHTML = `
        <div id="chat-screen" class="reveal">
            <div class="screen-header">
                <button class="back-btn" onclick="loadScreen('home')">
                    <i class="fas fa-arrow-right"></i>
                </button>
                <h2 class="mode-title">
                    <i class="fas fa-comments"></i>
                    الدردشات والمراسلات
                </h2>
            </div>
            
            <div class="chat-container">
                <!-- قائمة المحادثات -->
                <div class="chat-list">
                    <div class="chat-search">
                        <input type="text" placeholder="بحث في المحادثات...">
                        <i class="fas fa-search"></i>
                    </div>
                    
                    <div class="chat-items">
                        <div class="chat-item active" onclick="openChat('ahmed')">
                            <div class="chat-avatar" style="background: linear-gradient(135deg, #9b4dff, #7a2fff);">
                                A
                            </div>
                            <div class="chat-info">
                                <div class="chat-name">أحمد</div>
                                <div class="chat-preview">مرحباً! جاهز للمباراة؟</div>
                                <div class="chat-time">10:30 ص</div>
                            </div>
                            <div class="chat-badge">3</div>
                        </div>
                        
                        <div class="chat-item" onclick="openChat('sara')">
                            <div class="chat-avatar" style="background: linear-gradient(135deg, #28a745, #20c997);">
                                S
                            </div>
                            <div class="chat-info">
                                <div class="chat-name">سارة</div>
                                <div class="chat-preview">شكراً على المباراة الرائعة</div>
                                <div class="chat-time">أمس</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- نافذة المحادثة -->
                <div class="chat-window">
                    <div class="chat-header">
                        <div class="chat-user">
                            <div class="chat-avatar" style="background: linear-gradient(135deg, #9b4dff, #7a2fff);">
                                A
                            </div>
                            <div class="chat-user-info">
                                <div class="chat-user-name">أحمد</div>
                                <div class="chat-user-status online">متصل الآن</div>
                            </div>
                        </div>
                        <div class="chat-actions">
                            <button class="chat-action-btn" title="مكالمة">
                                <i class="fas fa-phone"></i>
                            </button>
                            <button class="chat-action-btn" title="معلومات">
                                <i class="fas fa-info-circle"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div class="chat-messages" id="chat-messages">
                        <div class="message received">
                            <div class="message-content">
                                مرحباً! جاهز للمباراة؟
                            </div>
                            <div class="message-time">10:30 ص</div>
                        </div>
                        
                        <div class="message sent">
                            <div class="message-content">
                                نعم، أنا جاهز. دعنا نبدأ!
                            </div>
                            <div class="message-time">10:31 ص</div>
                        </div>
                        
                        <div class="message received">
                            <div class="message-content">
                                ممتاز! سأرسل دعوة الآن
                            </div>
                            <div class="message-time">10:32 ص</div>
                        </div>
                    </div>
                    
                    <div class="chat-input">
                        <button class="input-btn" title="إرفاق">
                            <i class="fas fa-paperclip"></i>
                        </button>
                        <input type="text" placeholder="اكتب رسالتك هنا..." id="chat-message-input">
                        <button class="input-btn btn-primary" onclick="sendMessage()" title="إرسال">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/* شاشة الملف الشخصي */
function loadProfileScreen() {
    if (!screenContainer) return;
    
    const userData = getCurrentUserData();
    
    screenContainer.innerHTML = `
        <div id="profile-screen" class="reveal">
            <div class="screen-header">
                <button class="back-btn" onclick="loadScreen('home')">
                    <i class="fas fa-arrow-right"></i>
                </button>
                <h2 class="mode-title">
                    <i class="fas fa-user-circle"></i>
                    الملف الشخصي
                </h2>
            </div>
            
            <div class="profile-container">
                <!-- معلومات الحساب -->
                <div class="profile-card">
                    <div class="profile-header">
                        <div class="profile-avatar-large" style="background: linear-gradient(135deg, #9b4dff, #7a2fff);">
                            ${userData?.displayName?.[0]?.toUpperCase() || '?'}
                        </div>
                        <div class="profile-info">
                            <h2 class="profile-name">${userData?.displayName || 'لاعب'}</h2>
                            <div class="profile-email">${userData?.email || 'غير متوفر'}</div>
                            <div class="profile-role">
                                <span class="role-badge ${userData?.role || 'player'}">
                                    ${userData?.role === 'super' ? 'مدير عام' : 
                                      userData?.role === 'admin' ? 'مدير' : 
                                      userData?.role === 'moderator' ? 'مشرف' : 'لاعب'}
                                </span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="profile-stats">
                        <div class="stat-item">
                            <div class="stat-value">${userData?.balance || 0}</div>
                            <div class="stat-label">الرصيد</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${userData?.gamesPlayed || 0}</div>
                            <div class="stat-label">المباريات</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${userData?.gamesWon || 0}</div>
                            <div class="stat-label">الفوز</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">
                                ${userData?.gamesPlayed ? 
                                    Math.round(((userData.gamesWon || 0) / userData.gamesPlayed) * 100) : 0}%
                            </div>
                            <div class="stat-label">نسبة الفوز</div>
                        </div>
                    </div>
                </div>
                
                <!-- الإحصائيات -->
                <div class="stats-section">
                    <h3><i class="fas fa-chart-bar"></i> الإحصائيات</h3>
                    
                    <div class="stats-grid">
                        <div class="stat-card">
                            <i class="fas fa-trophy"></i>
                            <div class="stat-content">
                                <div class="stat-number">${userData?.gamesWon || 0}</div>
                                <div class="stat-title">المباريات الفائزة</div>
                            </div>
                        </div>
                        
                        <div class="stat-card">
                            <i class="fas fa-times"></i>
                            <div class="stat-content">
                                <div class="stat-number">${userData?.gamesLost || 0}</div>
                                <div class="stat-title">المباريات الخاسرة</div>
                            </div>
                        </div>
                        
                        <div class="stat-card">
                            <i class="fas fa-handshake"></i>
                            <div class="stat-content">
                                <div class="stat-number">${(userData?.gamesPlayed || 0) - (userData?.gamesWon || 0) - (userData?.gamesLost || 0)}</div>
                                <div class="stat-title">التعادلات</div>
                            </div>
                        </div>
                        
                        <div class="stat-card">
                            <i class="fas fa-coins"></i>
                            <div class="stat-content">
                                <div class="stat-number">${userData?.totalWinnings || 0}</div>
                                <div class="stat-title">النقاط المكتسبة</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- سجل النشاط -->
                <div class="activity-section">
                    <h3><i class="fas fa-history"></i> آخر النشاط</h3>
                    <div class="activity-list">
                        <div class="activity-item">
                            <i class="fas fa-chess activity-icon"></i>
                            <div class="activity-content">
                                <div class="activity-title">مباراة ضد الكمبيوتر</div>
                                <div class="activity-details">فوز - +50 نقطة</div>
                                <div class="activity-time">قبل ساعتين</div>
                            </div>
                        </div>
                        
                        <div class="activity-item">
                            <i class="fas fa-user-plus activity-icon"></i>
                            <div class="activity-content">
                                <div class="activity-title">إضافة صديق جديد</div>
                                <div class="activity-details">أحمد</div>
                                <div class="activity-time">أمس</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- الإعدادات -->
                <div class="profile-actions">
                    <h3><i class="fas fa-cog"></i> الإعدادات</h3>
                    <div class="action-buttons">
                        <button class="action-btn" onclick="editProfile()">
                            <i class="fas fa-edit"></i>
                            تعديل الملف الشخصي
                        </button>
                        <button class="action-btn" onclick="changePassword()">
                            <i class="fas fa-key"></i>
                            تغيير كلمة المرور
                        </button>
                        <button class="action-btn" onclick="viewAchievements()">
                            <i class="fas fa-award"></i>
                            الإنجازات
                        </button>
                        <button class="action-btn" onclick="logoutUser()" style="background: #dc3545;">
                            <i class="fas fa-sign-out-alt"></i>
                            تسجيل الخروج
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/* ============================================
   لوحة تحكم الإدارة
   ============================================ */
function loadAdminDashboard() {
    // التحقق من الصلاحيات
    if (!isAdminUser()) {
        showErrorMessage("غير مصرح لك بالوصول إلى لوحة التحكم");
        loadScreen('home');
        return;
    }
    
    // تحميل لوحة التحكم من ملف منفصل إذا كان موجوداً
    if (typeof loadAdminDashboardFull === 'function') {
        loadAdminDashboardFull();
        return;
    }
    
    // نسخة مبسطة إذا لم يكن الملف موجوداً
    const userRole = getUserRole();
    const roleName = userRole === 'super' ? 'مدير عام' : 
                    userRole === 'admin' ? 'مدير' : 'مشرف';
    
    screenContainer.innerHTML = `
        <div id="admin-dashboard" class="reveal">
            <div class="screen-header">
                <button class="back-btn" onclick="loadScreen('home')">
                    <i class="fas fa-arrow-right"></i>
                </button>
                <h2 class="mode-title">
                    <i class="fas fa-shield-alt"></i>
                    لوحة تحكم الإدارة - ${roleName}
                </h2>
            </div>
            
            <div class="admin-welcome">
                <div class="admin-message">
                    <h3><i class="fas fa-crown"></i> مرحباً بك في لوحة التحكم</h3>
                    <p>هنا يمكنك إدارة النظام والمستخدمين والمعاملات المالية</p>
                </div>
                
                <div class="admin-stats">
                    <div class="admin-stat">
                        <i class="fas fa-users"></i>
                        <div class="stat-info">
                            <div class="stat-value" id="total-users">0</div>
                            <div class="stat-label">المستخدمين</div>
                        </div>
                    </div>
                    <div class="admin-stat">
                        <i class="fas fa-coins"></i>
                        <div class="stat-info">
                            <div class="stat-value" id="site-balance">0</div>
                            <div class="stat-label">رصيد الموقع</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="admin-sections">
                <div class="admin-section">
                    <h3><i class="fas fa-user-cog"></i> إدارة المستخدمين</h3>
                    <div class="section-actions">
                        <button class="admin-btn" onclick="showUserManagement()">
                            <i class="fas fa-list"></i>
                            عرض جميع المستخدمين
                        </button>
                        <button class="admin-btn" onclick="showCreateUserForm()">
                            <i class="fas fa-user-plus"></i>
                            إنشاء حساب جديد
                        </button>
                    </div>
                </div>
                
                <div class="admin-section">
                    <h3><i class="fas fa-money-bill-wave"></i> الإدارة المالية</h3>
                    <div class="section-actions">
                        <button class="admin-btn" onclick="showFinancialManagement()">
                            <i class="fas fa-chart-line"></i>
                            الإحصائيات المالية
                        </button>
                        <button class="admin-btn" onclick="showTransactions()">
                            <i class="fas fa-history"></i>
                            سجلات المعاملات
                        </button>
                    </div>
                </div>
                
                ${userRole === 'super' ? `
                <div class="admin-section">
                    <h3><i class="fas fa-cogs"></i> إدارة النظام</h3>
                    <div class="section-actions">
                        <button class="admin-btn" onclick="showSystemSettings()">
                            <i class="fas fa-sliders-h"></i>
                            إعدادات النظام
                        </button>
                        <button class="admin-btn" onclick="showSystemLogs()">
                            <i class="fas fa-clipboard-list"></i>
                            سجلات النظام
                        </button>
                    </div>
                </div>
                ` : ''}
                
                <div class="admin-section">
                    <h3><i class="fas fa-chart-pie"></i> التقارير</h3>
                    <div class="section-actions">
                        <button class="admin-btn" onclick="generateReport('daily')">
                            <i class="fas fa-calendar-day"></i>
                            تقرير يومي
                        </button>
                        <button class="admin-btn" onclick="generateReport('monthly')">
                            <i class="fas fa-calendar-alt"></i>
                            تقرير شهري
                        </button>
                    </div>
                </div>
            </div>
            
            <div class="admin-quick-actions">
                <h3><i class="fas fa-bolt"></i> إجراءات سريعة</h3>
                <div class="quick-actions-grid">
                    <button class="quick-action" onclick="addBalanceToUser()">
                        <i class="fas fa-plus-circle"></i>
                        <span>إضافة رصيد</span>
                    </button>
                    <button class="quick-action" onclick="banUserQuick()">
                        <i class="fas fa-ban"></i>
                        <span>حظر مستخدم</span>
                    </button>
                    <button class="quick-action" onclick="viewActiveGames()">
                        <i class="fas fa-gamepad"></i>
                        <span>المباريات النشطة</span>
                    </button>
                    <button class="quick-action" onclick="viewOnlineUsers()">
                        <i class="fas fa-wifi"></i>
                        <span>المتصلون الآن</span>
                    </button>
                </div>
            </div>
        </div>
    `;
}

/* ============================================
   دوال مساعدة للواجهة
   ============================================ */

// التبديل بين تبويبات الأصدقاء
function switchFriendsTab(tab) {
    const tabs = document.querySelectorAll('.friends-tab');
    const contents = document.querySelectorAll('.friends-list');
    
    tabs.forEach(t => t.classList.remove('active'));
    contents.forEach(c => c.classList.remove('active'));
    
    document.querySelector(`.friends-tab[onclick*="${tab}"]`).classList.add('active');
    document.getElementById(`friends-${tab}`).classList.add('active');
}

// فتح محادثة
function openChat(userId) {
    const chatItems = document.querySelectorAll('.chat-item');
    chatItems.forEach(item => item.classList.remove('active'));
    event.currentTarget.classList.add('active');
    
    // هنا يمكنك تحميل المحادثة من Firebase
    console.log("فتح محادثة مع:", userId);
}

// إرسال رسالة
function sendMessage() {
    const input = document.getElementById('chat-message-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    const messagesContainer = document.getElementById('chat-messages');
    const now = new Date();
    const timeString = now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    
    messagesContainer.innerHTML += `
        <div class="message sent">
            <div class="message-content">${message}</div>
            <div class="message-time">${timeString}</div>
        </div>
    `;
    
    input.value = '';
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // محاكاة الرد التلقائي
    setTimeout(() => {
        const replies = [
            "ممتاز!",
            "فكرة رائعة",
            "سأفكر في هذا",
            "شكراً لك",
            "أتفق معك"
        ];
        const randomReply = replies[Math.floor(Math.random() * replies.length)];
        
        messagesContainer.innerHTML += `
            <div class="message received">
                <div class="message-content">${randomReply}</div>
                <div class="message-time">${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</div>
            </div>
        `;
        
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 1000);
}

// تحرير الملف الشخصي
function editProfile() {
    const newName = prompt("أدخل اسمك الجديد:", getCurrentUserData()?.displayName || '');
    if (newName && newName.trim()) {
        // هنا يمكنك تحديث الاسم في Firebase
        showSuccessMessage("تم تحديث الاسم بنجاح");
    }
}

// عرض الإنجازات
function viewAchievements() {
    alert("شاشة الإنجازات قيد التطوير");
}

// دوال اللعبة
function suggestMove() {
    showInfoMessage("جارٍ اقتراح أفضل حركة...");
}

function undoMove() {
    if (confirm("هل تريد التراجع عن آخر حركة؟")) {
        showInfoMessage("تم التراجع عن الحركة");
    }
}

function offerDraw() {
    if (confirm("هل تريد عرض التعادل على الخصم؟")) {
        showInfoMessage("تم إرسال عرض التعادل");
    }
}

function resignGame() {
    if (confirm("هل أنت متأكد من الاستسلام؟")) {
        showInfoMessage("لقد استسلمت. نهاية المباراة");
        setTimeout(() => loadScreen('home'), 2000);
    }
}

// دوال الإدارة المبسطة
function showUserManagement() {
    alert("إدارة المستخدمين - قيد التطوير");
}

function showCreateUserForm() {
    alert("إنشاء حساب جديد - قيد التطوير");
}

function showFinancialManagement() {
    alert("الإدارة المالية - قيد التطوير");
}

function showTransactions() {
    alert("سجلات المعاملات - قيد التطوير");
}

function showSystemSettings() {
    alert("إعدادات النظام - قيد التطوير");
}

function showSystemLogs() {
    alert("سجلات النظام - قيد التطوير");
}

function generateReport(type) {
    showInfoMessage(`جارٍ إنشاء تقرير ${type === 'daily' ? 'يومي' : 'شهري'}...`);
}

function addBalanceToUser() {
    const amount = prompt("أدخل المبلغ:");
    if (amount && !isNaN(amount)) {
        showSuccessMessage(`تم إضافة ${amount} نقطة`);
    }
}

function banUserQuick() {
    const userId = prompt("أدخل معرف المستخدم:");
    if (userId) {
        showSuccessMessage(`تم حظر المستخدم ${userId}`);
    }
}

function viewActiveGames() {
    showInfoMessage("جارٍ تحميل المباريات النشطة...");
}

function viewOnlineUsers() {
    showInfoMessage("جارٍ تحميل قائمة المتصلين...");
}

/* ============================================
   إعداد الأحداث
   ============================================ */

// إعادة ربط الأحداث عند تحديث DOM
function setupUIEvents() {
    // أزرار التبويبات
    navButtons = document.querySelectorAll(".nav-btn");
    playButton = document.getElementById("play-btn");
    
    navButtons.forEach(btn => {
        btn.addEventListener("click", function() {
            const screen = this.getAttribute("data-screen");
            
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
        playButton.addEventListener("click", function() {
            if (typeof loadScreen === 'function') {
                loadScreen("play");
            }
        });
    }
    
    // تحديث واجهة المستخدم عند تغيير البيانات
    if (typeof firebase !== 'undefined' && firebase.auth) {
        firebase.auth().onAuthStateChanged(user => {
            if (user && screenContainer) {
                // تحديث الهيدر إذا كان موجوداً
                const userNameElement = document.getElementById('user-name');
                const userAvatarElement = document.getElementById('user-avatar');
                
                if (userNameElement) {
                    const userData = getCurrentUserData();
                    userNameElement.textContent = userData?.displayName || user.email.split('@')[0];
                }
                
                if (userAvatarElement) {
                    const userData = getCurrentUserData();
                    const initials = (userData?.displayName || user.email[0]).toUpperCase();
                    userAvatarElement.innerHTML = `<span class="avatar-text">${initials}</span>`;
                }
            }
        });
    }
}

/* ============================================
   CSS ديناميكي
   ============================================ */

// إضافة CSS للواجهة
const uiStyles = `
    /* أنيميشن الشاشات */
    .reveal {
        animation: fadeIn 0.4s ease;
    }
    
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    /* بطاقة الترحيب */
    .welcome-card {
        background: linear-gradient(135deg, rgba(155, 77, 255, 0.1), rgba(122, 47, 255, 0.05));
        border-radius: 20px;
        padding: 20px;
        margin: 20px 0;
        display: flex;
        align-items: center;
        gap: 20px;
        border: 1px solid rgba(155, 77, 255, 0.2);
    }
    
    .welcome-avatar {
        width: 70px;
        height: 70px;
        border-radius: 50%;
        background: linear-gradient(135deg, #9b4dff, #7a2fff);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 30px;
        font-weight: bold;
        color: white;
    }
    
    .welcome-text {
        font-size: 20px;
        margin-bottom: 5px;
    }
    
    .welcome-role {
        display: flex;
        gap: 10px;
        align-items: center;
    }
    
    .role-badge {
        padding: 5px 15px;
        border-radius: 20px;
        font-size: 14px;
        font-weight: 600;
    }
    
    .role-badge.player {
        background: rgba(155, 77, 255, 0.2);
        color: #9b4dff;
    }
    
    .role-badge.moderator {
        background: rgba(255, 107, 0, 0.2);
        color: #ff6b00;
    }
    
    .role-badge.admin {
        background: rgba(40, 167, 69, 0.2);
        color: #28a745;
    }
    
    .role-badge.super {
        background: rgba(220, 53, 69, 0.2);
        color: #dc3545;
    }
    
    .balance-badge {
        background: rgba(23, 162, 184, 0.2);
        color: #17a2b8;
        padding: 5px 15px;
        border-radius: 20px;
        font-size: 14px;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    
    /* الإحصائيات السريعة */
    .quick-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 15px;
        margin: 20px 0;
    }
    
    .stat-box {
        background: rgba(26, 26, 26, 0.8);
        border-radius: 15px;
        padding: 15px;
        text-align: center;
        border: 1px solid rgba(255, 255, 255, 0.05);
        transition: all 0.3s ease;
    }
    
    .stat-box:hover {
        transform: translateY(-5px);
        border-color: rgba(155, 77, 255, 0.3);
    }
    
    .stat-box i {
        font-size: 24px;
        color: #9b4dff;
        margin-bottom: 10px;
    }
    
    .stat-value {
        font-size: 24px;
        font-weight: 800;
        margin: 5px 0;
    }
    
    .stat-label {
        color: #b8b8b8;
        font-size: 14px;
    }
    
    /* الأزرار المميزة */
    .admin-mode {
        background: linear-gradient(135deg, #ff6b00, #ff8f00) !important;
        border-color: #ff6b00 !important;
    }
    
    .logout-mode {
        background: linear-gradient(135deg, #dc3545, #ff6b6b) !important;
        border-color: #dc3545 !important;
    }
    
    /* شريط العنوان */
    .screen-header {
        display: flex;
        align-items: center;
        gap: 15px;
        margin-bottom: 25px;
    }
    
    .back-btn {
        width: 45px;
        height: 45px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        transition: all 0.3s ease;
    }
    
    .back-btn:hover {
        background: rgba(155, 77, 255, 0.2);
        transform: scale(1.1);
    }
    
    /* الأزرار الخاصة */
    .btn-primary {
        background: linear-gradient(135deg, #9b4dff, #7a2fff) !important;
        border: none !important;
    }
    
    .btn-secondary {
        background: rgba(255, 255, 255, 0.1) !important;
        border: 1px solid rgba(255, 255, 255, 0.2) !important;
    }
    
    .btn-light {
        background: transparent !important;
        border: 1px solid rgba(255, 255, 255, 0.1) !important;
    }
    
    /* رسائل التنبيه */
    .warning-message {
        background: rgba(255, 193, 7, 0.1);
        border: 1px solid rgba(255, 193, 7, 0.3);
        border-radius: 12px;
        padding: 15px;
        margin: 20px 0;
        display: flex;
        align-items: center;
        gap: 15px;
        color: #ffc107;
    }
    
    .warning-message i {
        font-size: 24px;
    }
    
    /* متجاوب */
    @media (max-width: 768px) {
        .quick-stats {
            grid-template-columns: repeat(2, 1fr);
        }
        
        .welcome-card {
            flex-direction: column;
            text-align: center;
        }
        
        .welcome-role {
            justify-content: center;
            flex-wrap: wrap;
        }
    }
    
    @media (max-width: 480px) {
        .quick-stats {
            grid-template-columns: 1fr;
        }
        
        .mode-title {
            font-size: 22px;
        }
    }
`;

// إضافة الـ CSS عند التحميل
document.addEventListener('DOMContentLoaded', function() {
    const style = document.createElement('style');
    style.textContent = uiStyles;
    document.head.appendChild(style);
    
    // إعداد الأحداث
    setupUIEvents();
});

/* ============================================
   تهيئة النظام
   ============================================ */

// التحقق من تسجيل الدخول عند التحميل
setTimeout(() => {
    if (typeof firebase !== 'undefined' && firebase.auth) {
        firebase.auth().onAuthStateChanged(user => {
            if (!user) {
                // لا يوجد مستخدم مسجل، عرض شاشة الدخول
                const loginScreen = document.getElementById('login-screen');
                const mainUI = document.getElementById('main-ui');
                
                if (loginScreen) loginScreen.style.display = 'block';
                if (mainUI) mainUI.style.display = 'none';
            }
        });
    }
}, 1000);

// تهيئة عند تحميل الصفحة
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        console.log("🎮 UI جاهز للتشغيل");
        
        // إخفاء شاشة التحميل بعد 2 ثانية كحد أقصى
        setTimeout(() => {
            const splash = document.getElementById('splash-screen');
            if (splash) {
                splash.style.opacity = '0';
                setTimeout(() => {
                    splash.style.display = 'none';
                }, 500);
            }
        }, 2000);
        
        // إعداد الأحداث بعد فترة قصيرة
        setTimeout(() => setupUIEvents(), 500);
    });
}
/* ============================================
   لوحة تحكم Super Admin المتقدمة
   ============================================ */
function loadSuperAdminPanel() {
    // التحقق من صلاحيات Super Admin
    const userData = getCurrentUserData();
    if (!userData || !isSuperAdmin(userData.id)) {
        showErrorMessage("❌ غير مصرح لك بالوصول إلى هذه الصفحة");
        loadScreen('home');
        return;
    }
    
    screenContainer.innerHTML = `
        <div id="super-admin-panel" class="reveal">
            <div class="screen-header">
                <button class="back-btn" onclick="loadScreen('admin-dashboard')">
                    <i class="fas fa-arrow-right"></i>
                </button>
                <h2 class="mode-title">
                    <i class="fas fa-crown"></i>
                    لوحة تحكم المدير العام
                </h2>
            </div>
            
            <div class="admin-welcome-card">
                <div class="admin-avatar" style="background: linear-gradient(135deg, #dc3545, #ff6b6b);">
                    <i class="fas fa-crown"></i>
                </div>
                <div class="admin-info">
                    <h3>مرحباً، المدير العام! 👑</h3>
                    <p>أنت تملك صلاحيات التحكم الكامل في النظام</p>
                </div>
            </div>
            
            <div class="super-admin-grid">
                <!-- إنشاء مديرين جدد -->
                <div class="admin-card" onclick="showCreateAdminModal()">
                    <div class="admin-card-icon" style="background: rgba(40, 167, 69, 0.1);">
                        <i class="fas fa-user-plus" style="color: #28a745;"></i>
                    </div>
                    <h4>إنشاء مدير جديد</h4>
                    <p>إضافة مشرفين أو مديرين للنظام</p>
                </div>
                
                <!-- إدارة المديرين -->
                <div class="admin-card" onclick="showAdminsManagement()">
                    <div class="admin-card-icon" style="background: rgba(23, 162, 184, 0.1);">
                        <i class="fas fa-user-cog" style="color: #17a2b8;"></i>
                    </div>
                    <h4>إدارة المديرين</h4>
                    <p>عرض وتعديل صلاحيات المديرين</p>
                </div>
                
                <!-- السجلات الكاملة -->
                <div class="admin-card" onclick="showFullLogs()">
                    <div class="admin-card-icon" style="background: rgba(108, 117, 125, 0.1);">
                        <i class="fas fa-history" style="color: #6c757d;"></i>
                    </div>
                    <h4>السجلات الكاملة</h4>
                    <p>جميع عمليات النظام منذ البداية</p>
                </div>
                
                <!-- النسخ الاحتياطي -->
                <div class="admin-card" onclick="showBackupPanel()">
                    <div class="admin-card-icon" style="background: rgba(255, 193, 7, 0.1);">
                        <i class="fas fa-database" style="color: #ffc107;"></i>
                    </div>
                    <h4>النسخ الاحتياطي</h4>
                    <p>نسخ واستعادة بيانات النظام</p>
                </div>
                
                <!-- الإحصائيات المتقدمة -->
                <div class="admin-card" onclick="showAdvancedStats()">
                    <div class="admin-card-icon" style="background: rgba(155, 77, 255, 0.1);">
                        <i class="fas fa-chart-line" style="color: #9b4dff;"></i>
                    </div>
                    <h4>إحصائيات متقدمة</h4>
                    <p>تحليلات مفصلة عن أداء النظام</p>
                </div>
                
                <!-- إعدادات النظام -->
                <div class="admin-card" onclick="showSystemSettings()">
                    <div class="admin-card-icon" style="background: rgba(220, 53, 69, 0.1);">
                        <i class="fas fa-cogs" style="color: #dc3545;"></i>
                    </div>
                    <h4>إعدادات النظام</h4>
                    <p>تغيير إعدادات النظام الأساسية</p>
                </div>
            </div>
            
            <!-- معلومات النظام -->
            <div class="system-info-card">
                <h4><i class="fas fa-info-circle"></i> معلومات النظام</h4>
                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-label">Super Admin:</span>
                        <span class="info-value">${userData.email}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">الصلاحيات:</span>
                        <span class="info-value">تحكم كامل</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">حالة النظام:</span>
                        <span class="info-value active">✅ نشط</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}