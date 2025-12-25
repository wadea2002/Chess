/* ============================================
   start-game.js - النسخة المحدثة
   ============================================ */

function beginGame() {
    const mode = localStorage.getItem("game_mode");
    
    if (!mode || mode === "غير محدد") {
        alert("⚠️ يجب اختيار نوع اللعب أولاً!");
        
        // توجيه لشاشة اختيار الوضع
        if (typeof loadScreen === 'function') {
            loadScreen("play");
        }
        return;
    }
    
    // تشغيل صوت البداية
    if (typeof playSound === 'function') {
        playSound("move");
    }
    
    // عرض شاشة التحميل
    const screenContainer = document.getElementById("screen-container");
    if (screenContainer) {
        screenContainer.innerHTML = `
            <div style="text-align:center; padding:50px;">
                <div class="match-loader"></div>
                <h3 style="margin-top:20px;">جاري تحضير اللعبة...</h3>
                <p style="color:#b8b8b8; margin-top:10px;">وضع اللعب: ${mode}</p>
            </div>
        `;
    }
    
    // بدء اللعبة بعد تأخير
    setTimeout(() => {
        if (typeof loadScreen === 'function') {
            loadScreen("game-board");
        }
        
        // إذا كان وضع "مطابقة عشوائية"، ابدأ البحث عن خصم
        if (mode === "match" && typeof startMatchmaking === "function") {
            setTimeout(() => startMatchmaking(), 1000);
        }
        
        // إذا كان وضع "أونلاين مع صديق"، تحضير نظام المزامنة
        if (mode === "online") {
            console.log("وضع الأونلاين جاهز - يحتاج لتحديد خصم");
            // يمكنك هنا عرض قائمة الأصدقاء للاختيار
        }
        
        // إذا كان وضع "الذكاء الاصطناعي"، تحميل AI
        if (mode === "ai") {
            console.log("وضع الذكاء الاصطناعي جاهز");
            // يمكنك هنا تحميل محرك AI
        }
        
    }, 2000); // تأخير 2 ثانية لمحاكاة التحميل
}