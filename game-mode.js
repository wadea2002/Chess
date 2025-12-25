/* ============================================
   game-mode.js - النسخة المحدثة
   ============================================ */

function selectMode(mode) {
    // التحقق من الصوت
    if (typeof playSound === 'function') {
        playSound("click");
    }
    
    // حفظ وضع اللعب
    localStorage.setItem("game_mode", mode);
    
    // عرض تأكيد بصري
    const buttons = document.querySelectorAll('.mode-btn');
    buttons.forEach(btn => {
        if (btn.onclick && btn.onclick.toString().includes(`'${mode}'`)) {
            btn.style.background = '#28a745';
            btn.style.transform = 'scale(1.05)';
            setTimeout(() => {
                btn.style.background = '';
                btn.style.transform = '';
            }, 300);
        }
    });
    
    // عرض رسالة تأكيد
    const modeNames = {
        local: "لاعب ضد لاعب (نفس الجهاز)",
        ai: "لاعب ضد الكمبيوتر",
        online: "أونلاين مع صديق",
        match: "مطابقة عشوائية",
        training: "تدريب وتحليل"
    };
    
    const modeName = modeNames[mode] || mode;
    
    // توجيه لشاشة بدء المباراة بعد تأخير بسيط
    setTimeout(() => {
        if (typeof loadScreen === 'function') {
            loadScreen("start-game");
        }
    }, 500);
}