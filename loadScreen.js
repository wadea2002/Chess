function loadScreen(name) {
  const container = document.getElementById("app");

  fetch(`screens/${name}.html`)
    .then(res => res.text())
    .then(html => {
      container.innerHTML = html;

      if (name === "start-game" && typeof loadStartGame === "function") {
        loadStartGame();
      }
    })
    .catch(err => {
      container.innerHTML = `<div class="error">خطأ بتحميل الصفحة: ${name}</div>`;
    });
}