function openTab(tabId) {
  const tabs = document.querySelectorAll(".tab-content");
  tabs.forEach(tab => tab.style.display = "none");

  document.getElementById(tabId).style.display = "block";
}

// افتح اللوبي عند تشغيل الصفحة
window.onload = () => {
  openTab('lobby');
};