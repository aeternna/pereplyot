// ===== Фича R3 + бонус (Аман): карточки книг из данных и поиск по жанру =====
// Блок «Каталог клуба» не написан в HTML: карточки создаются в JavaScript
// из файла data/items.json, который загружается через fetch и async/await.
const grid = document.getElementById("books-grid");
const statusLine = document.getElementById("catalog-status");
const searchInput = document.getElementById("book-search");
const filters = document.getElementById("genre-filters");
const sortSelect = document.getElementById("book-sort");
const resetFilters = document.getElementById("reset-filters");

const catalogState = {
  books: [],
  category: "all",
  query: "",
  sort: "title-asc"
};

// На GitHub Pages сервера нет, поэтому для опубликованного демо-сайта
// оставляем запасной статический файл. Локально данные всегда из API.
async function requestBooks() {
  try {
    const response = await fetch("/api/books");
    if (!response.ok) {
      throw new Error("Сервер ответил кодом " + response.status);
    }
    return await response.json();
  } catch (error) {
    if (!window.location.hostname.endsWith("github.io")) {
      throw error;
    }
    const fallback = await fetch("data/items.json");
    if (!fallback.ok) {
      throw error;
    }
    const rows = await fallback.json();
    return rows.map((row) => ({
      ...row,
      is_current: row.is_current ?? row.current,
      is_limited: row.is_limited ?? row.limited
    }));
  }
}

// Загружает массив книг с сервера (GitHub Pages работает как сервер).
async function loadBooks() {
  if (!grid || !statusLine) {
    return;
  }

  try {
    catalogState.books = await requestBooks();
    statusLine.textContent = "";
    renderBooks();
  } catch (error) {
    statusLine.textContent = "Не удалось загрузить каталог. Проверьте, что сервер запущен: node server.js.";
    console.warn("Каталог не загружен:", error);
  }
}

// Возвращает книги, подходящие под поиск и жанр, уже отсортированные.
function getVisibleBooks() {
  const query = catalogState.query.trim().toLowerCase();

  const visible = catalogState.books.filter((book) => {
    const matchesCategory = catalogState.category === "all" || book.category === catalogState.category;
    const matchesQuery =
      book.title.toLowerCase().includes(query) || book.author.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  return visible.sort(compareBooks);
}

// ===== Фича (Аман): сортировка карточек по названию и по году =====
function compareBooks(first, second) {
  if (catalogState.sort === "year-desc") {
    return second.year - first.year;
  }
  if (catalogState.sort === "year-asc") {
    return first.year - second.year;
  }
  if (catalogState.sort === "title-desc") {
    return second.title.localeCompare(first.title, "ru");
  }
  return first.title.localeCompare(second.title, "ru");
}

// Маленький бейдж на обложке: «Читаем сейчас», «Редкое издание».
function createBadge(text, extraClass) {
  const badge = document.createElement("span");
  badge.className = extraClass ? "book-badge " + extraClass : "book-badge";
  badge.textContent = text;
  return badge;
}

function createBookCard(book) {
  const card = document.createElement("article");
  card.className = "book-card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-haspopup", "dialog");
  card.dataset.id = book.id;

  const cover = document.createElement("div");
  cover.className = "book-card-cover";

  const image = document.createElement("img");
  image.src = book.image;
  image.alt = "Обложка книги «" + book.title + "» — " + book.author;
  image.loading = "lazy";
  image.width = 400;
  image.height = 600;
  cover.appendChild(image);

  if (book.is_current || book.is_limited) {
    const badges = document.createElement("div");
    badges.className = "book-badges";
    if (book.is_current) {
      badges.appendChild(createBadge("Читаем сейчас", ""));
    }
    if (book.is_limited) {
      badges.appendChild(createBadge("Редкое издание", "book-badge-limited"));
    }
    cover.appendChild(badges);
  }

  const body = document.createElement("div");
  body.className = "book-card-body";

  const title = document.createElement("h3");
  title.textContent = book.title;

  const author = document.createElement("p");
  author.className = "book-card-author";
  author.textContent = book.author;

  const meta = document.createElement("p");
  meta.className = "book-card-meta";
  meta.textContent = book.category + " · " + book.year;

  const note = document.createElement("p");
  note.className = "book-card-note";
  note.textContent = book.note;

  const more = document.createElement("span");
  more.className = "book-card-more";
  more.textContent = "Подробнее";

  body.append(title, author, meta, note, more);
  card.append(cover, body);
  return card;
}

// Перерисовывает сетку и сообщение под ней.
function renderBooks() {
  if (!grid || !statusLine) {
    return;
  }

  grid.textContent = "";
  const books = getVisibleBooks();

  if (resetFilters) {
    resetFilters.hidden = books.length > 0;
  }

  if (books.length === 0) {
    statusLine.textContent = "Ничего не найдено. Попробуйте другое название или жанр.";
    return;
  }

  statusLine.textContent = "Найдено книг: " + books.length;
  books.forEach((book) => {
    grid.appendChild(createBookCard(book));
  });
}

// ===== Окно книги: обложка, описание, отрывок и ссылка на Википедию =====
const bookModal = document.getElementById("book-modal");
const modalCover = document.getElementById("book-modal-cover");
const modalMeta = document.getElementById("book-modal-meta");
const modalTitle = document.getElementById("book-modal-title");
const modalAuthor = document.getElementById("book-modal-author");
const modalNote = document.getElementById("book-modal-note");
const modalExcerpt = document.getElementById("book-modal-excerpt");
const modalExcerptButton = document.getElementById("book-modal-excerpt-btn");
const modalLink = document.getElementById("book-modal-link");
const modalClose = bookModal ? bookModal.querySelector(".modal-close") : null;
let lastFocusedElement = null;

function openBookModal(bookId) {
  const book = catalogState.books.find((item) => item.id === bookId);
  if (!bookModal || !book) {
    return;
  }

  lastFocusedElement = document.activeElement;
  modalCover.src = book.image;
  modalCover.alt = "Обложка книги «" + book.title + "» — " + book.author;
  modalMeta.textContent = book.category + " · " + book.year;
  modalTitle.textContent = book.title;
  modalAuthor.textContent = book.author;
  modalNote.textContent = book.note;
  modalExcerpt.textContent = book.excerpt || "";
  modalExcerpt.hidden = true;
  modalExcerptButton.hidden = !book.excerpt;
  modalExcerptButton.textContent = "Читать отрывок";
  modalLink.href = book.link || "#";
  modalLink.hidden = !book.link;
  bookModal.hidden = false;
  document.body.classList.add("modal-open");
  if (modalClose) {
    modalClose.focus();
  }
}

function closeBookModal() {
  if (!bookModal || bookModal.hidden) {
    return;
  }

  bookModal.hidden = true;
  document.body.classList.remove("modal-open");
  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

if (bookModal) {
  modalClose.addEventListener("click", closeBookModal);
  bookModal.querySelector(".modal-backdrop").addEventListener("click", closeBookModal);

  modalExcerptButton.addEventListener("click", () => {
    const isOpen = !modalExcerpt.hidden;
    modalExcerpt.hidden = isOpen;
    modalExcerptButton.textContent = isOpen ? "Читать отрывок" : "Свернуть отрывок";
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeBookModal();
    }
  });
}

if (grid && statusLine) {
  searchInput.addEventListener("input", () => {
    catalogState.query = searchInput.value;
    renderBooks();
  });

  filters.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");
    if (!button) {
      return;
    }

    catalogState.category = button.dataset.category;
    filters.querySelectorAll(".filter-btn").forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });
    renderBooks();
  });

  sortSelect.addEventListener("change", () => {
    catalogState.sort = sortSelect.value;
    renderBooks();
  });

  // Клик или Enter/пробел по карточке открывает окно книги.
  grid.addEventListener("click", (event) => {
    const card = event.target.closest(".book-card");
    if (card) {
      openBookModal(Number(card.dataset.id));
    }
  });

  grid.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }
    const card = event.target.closest(".book-card");
    if (!card) {
      return;
    }
    event.preventDefault();
    openBookModal(Number(card.dataset.id));
  });

  if (resetFilters) {
    resetFilters.addEventListener("click", () => {
      catalogState.query = "";
      catalogState.category = "all";
      searchInput.value = "";
      filters.querySelectorAll(".filter-btn").forEach((item) => {
        const isActive = item.dataset.category === "all";
        item.classList.toggle("active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });
      renderBooks();
      searchInput.focus();
    });
  }

  loadBooks();
}
