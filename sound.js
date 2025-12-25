/* ============================================
   sound.js — Ultra Premium Neon Edition
   ============================================ */

const soundEnabled = true;
const soundPath = "sounds/";

/* قائمة الأصوات */
const sounds = {
    click: "click.mp3",
    move: "move.mp3",
    capture: "capture.mp3",
    check: "check.mp3",
    win: "win.mp3",
    lose: "lose.mp3",
    notify: "notify.mp3",
    message: "message.mp3",
    match_found: "match_found.mp3"
};

/* تشغيل صوت */
function playSound(name) {
    if (!soundEnabled) return;
    if (!sounds[name]) return;

    const audio = new Audio(soundPath + sounds[name]);
    audio.volume = 0.7;
    audio.play();
}

/* أمثلة استخدام:
   playSound("click");
   playSound("move");
   playSound("win");
*/