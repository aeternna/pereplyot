// ===== Фича R1 (Тургун): бургер-меню =====
// Кнопка .burger открывает и закрывает меню .menu на телефоне.
// Ссылка внутри открытого меню закрывает его, чтобы не мешать переходу.
const burger = document.querySelector(".burger");
const menu = document.querySelector("#main-menu");

function setMenuOpen(isOpen) {
  if (!burger || !menu) {
    return;
  }
  menu.classList.toggle("open", isOpen);
  burger.setAttribute("aria-expanded", String(isOpen));
  burger.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
}

if (burger && menu) {
  burger.addEventListener("click", () => {
    const isOpen = !menu.classList.contains("open");
    setMenuOpen(isOpen);
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuOpen(false);
    }
  });
}

// ===== Фича R2 (Тургун): тёмная и светлая тема с запоминанием =====
// Класс .dark на <body> переключает цвета. Выбор хранится в localStorage
// и применяется на каждой странице при загрузке.
const THEME_KEY = "pereplyot-theme";
const themeButton = document.querySelector(".theme-toggle");

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  if (themeButton) {
    themeButton.querySelector(".theme-text").textContent = isDark ? "Светлая тема" : "Тёмная тема";
    themeButton.querySelector(".theme-icon").textContent = isDark ? "☀" : "☾";
    themeButton.setAttribute("aria-pressed", String(isDark));
  }
}

const savedTheme = localStorage.getItem(THEME_KEY);
applyTheme(savedTheme === "dark" ? "dark" : "light");

if (themeButton) {
  themeButton.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
    localStorage.setItem(THEME_KEY, nextTheme);
    applyTheme(nextTheme);
  });
}
