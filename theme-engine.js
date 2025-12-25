/* ============================================
   theme-engine.js — Ultra Premium Neon Edition
   ============================================ */

let currentTheme = "dark-neon";

/* تحميل الثيم */
function applyTheme(themeName) {
    currentTheme = themeName;

    // إزالة أي ثيم سابق
    document.querySelectorAll("link[data-theme]").forEach(link => link.remove());

    // إضافة الثيم الجديد
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `themes/theme-${themeName}.css`;
    link.setAttribute("data-theme", themeName);

    document.head.appendChild(link);

    // حفظ الثيم في localStorage
    localStorage.setItem("theme", themeName);
}

/* تحميل الثيم عند فتح الموقع */
function loadSavedTheme() {
    const saved = localStorage.getItem("theme");
    if (saved) {
        applyTheme(saved);
    } else {
        applyTheme("dark-neon");
    }
}

/* تغيير الثيم */
function switchTheme(themeName) {
    playSound("click");
    applyTheme(themeName);
}