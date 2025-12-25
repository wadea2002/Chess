/* ============================================
   ui-polish.js — Ultra Premium Final Touch
   ============================================ */

/* تأثير نقر على أي زر */
document.addEventListener("click", e => {
    if (e.target.tagName === "BUTTON" || e.target.classList.contains("btn")) {
        playSound("click");
        buttonRipple(e);
    }
});

/* تأثير موجة عند الضغط */
function buttonRipple(e) {
    const btn = e.target;
    const circle = document.createElement("span");

    const diameter = Math.max(btn.clientWidth, btn.clientHeight);
    const radius = diameter / 2;

    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${e.clientX - btn.offsetLeft - radius}px`;
    circle.style.top = `${e.clientY - btn.offsetTop - radius}px`;
    circle.classList.add("ripple");

    const ripple = btn.getElementsByClassName("ripple")[0];

    if (ripple) ripple.remove();
    btn.appendChild(circle);
}

/* تأثير ظهور العناصر عند التمرير */
const revealElements = document.querySelectorAll(".reveal");

function revealOnScroll() {
    const trigger = window.innerHeight * 0.85;

    revealElements.forEach(el => {
        const top = el.getBoundingClientRect().top;
        if (top < trigger) {
            el.classList.add("show");
        }
    });
}

window.addEventListener("scroll", revealOnScroll);
revealOnScroll();

/* تأثير اهتزاز خفيف عند الخطأ */
function shakeElement(id) {
    const el = document.getElementById(id);
    if (!el) return;

    el.classList.add("shake");
    setTimeout(() => el.classList.remove("shake"), 500);
}

/* تأثير تحميل بسيط */
function showLoader() {
    const loader = document.createElement("div");
    loader.id = "global-loader";
    loader.innerHTML = `<div class="loader-circle"></div>`;
    document.body.appendChild(loader);
}

function hideLoader() {
    const loader = document.getElementById("global-loader");
    if (loader) loader.remove();
}