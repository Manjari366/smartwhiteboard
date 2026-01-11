// Simple day/night (light/dark) theme toggle using a class on <body> and localStorage

document.addEventListener("DOMContentLoaded", () => {
  const toggleBtn = document.getElementById("themeToggle");
  if (!toggleBtn) return;

  const body = document.body;
  const STORAGE_KEY = "smart_whiteboard_theme";

  function applyTheme(theme) {
    if (theme === "light") {
      body.classList.add("theme-light");
      toggleBtn.textContent = "🌞";
    } else {
      body.classList.remove("theme-light");
      toggleBtn.textContent = "🌙";
    }
  }

  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") {
    applyTheme(saved);
  } else {
    applyTheme("dark");
  }

  toggleBtn.addEventListener("click", () => {
    const isLight = body.classList.contains("theme-light");
    const next = isLight ? "dark" : "light";
    applyTheme(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  });
});


