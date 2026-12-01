// ===== Фича R1 (Аман): бургер-меню =====
// Кнопка .burger открывает и закрывает меню .menu на телефоне.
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
}
