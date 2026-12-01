// ===== Фича (Даулет): модальное окно с информацией об участнике =====
// Клик по карточке участника открывает окно. Закрывается крестиком,
// кликом по затемнённому фону и клавишей Esc.
const memberInfo = {
  aman: {
    title: "Аман — главная страница",
    text: "Отвечает за общее меню сайта и оформление. Бургер-меню открывается на телефоне, а тёмная тема запоминается между страницами."
  },
  turgun: {
    title: "Тургун — страница книг",
    text: "Собирает каталог из массива объектов: карточки создаются в JavaScript. Добавляет поиск, фильтр по жанру и сортировку по названию и году."
  },
  daulet: {
    title: "Даулет — страница о клубе",
    text: "Сделал окно с подробностями об участниках и блок вопросов, где открывается только один ответ за раз."
  },
  milana: {
    title: "Милана — страница встреч",
    text: "Проверяет форму записи без перезагрузки страницы: пустые поля, формат email, дата и число гостей. Ещё ведёт счётчик символов в сообщении."
  }
};

const modal = document.getElementById("member-modal");
const modalTitle = document.getElementById("modal-title");
const modalText = document.getElementById("modal-text");
const modalClose = modal ? modal.querySelector(".modal-close") : null;
let lastFocusedElement = null;

function openMemberModal(memberKey) {
  const member = memberInfo[memberKey];
  if (!modal || !member) {
    return;
  }

  lastFocusedElement = document.activeElement;
  modalTitle.textContent = member.title;
  modalText.textContent = member.text;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  if (modalClose) {
    modalClose.focus();
  }
}

function closeMemberModal() {
  if (!modal || modal.hidden) {
    return;
  }

  modal.hidden = true;
  document.body.classList.remove("modal-open");
  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

if (modal) {
  document.querySelectorAll(".person").forEach((card) => {
    card.addEventListener("click", () => {
      openMemberModal(card.dataset.member);
    });

    // Карточка работает и с клавиатуры: Enter или пробел.
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openMemberModal(card.dataset.member);
      }
    });
  });

  modalClose.addEventListener("click", closeMemberModal);
  modal.querySelector(".modal-backdrop").addEventListener("click", closeMemberModal);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMemberModal();
    }
  });
}

// ===== Фича (Даулет): аккордеон с вопросами о клубе =====
// Открывает один ответ и закрывает остальные.
const accordionButtons = document.querySelectorAll(".accordion-btn");

function closeAllAnswers() {
  accordionButtons.forEach((button) => {
    button.setAttribute("aria-expanded", "false");
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    if (panel) {
      panel.hidden = true;
    }
  });
}

accordionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const wasOpen = button.getAttribute("aria-expanded") === "true";
    closeAllAnswers();

    if (!wasOpen) {
      button.setAttribute("aria-expanded", "true");
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      if (panel) {
        panel.hidden = false;
      }
    }
  });
});
