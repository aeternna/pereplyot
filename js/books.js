// ===== Фича R3 + бонус (Тургун): карточки книг из данных и поиск по жанру =====
// Блок «Каталог клуба» не написан в HTML: карточки создаются в JavaScript
// из файла data/items.json, который загружается через fetch и async/await.
const grid = document.getElementById("books-grid");
const statusLine = document.getElementById("catalog-status");
const searchInput = document.getElementById("book-search");
const filters = document.getElementById("genre-filters");

const catalogState = {
  books: [],
  category: "all",
  query: ""
};

// Загружает массив книг с сервера (GitHub Pages работает как сервер).
async function loadBooks() {
  if (!grid || !statusLine) {
    return;
  }

  try {
    const response = await fetch("data/items.json");
    if (!response.ok) {
      throw new Error("Сервер ответил кодом " + response.status);
    }
    catalogState.books = await response.json();
    statusLine.textContent = "";
    renderBooks();
  } catch (error) {
    statusLine.textContent = "Не удалось загрузить каталог. Откройте сайт через локальный сервер или GitHub Pages.";
    console.warn("Каталог не загружен:", error);
  }
}

// Возвращает книги, подходящие под поиск и жанр.
function getVisibleBooks() {
  const query = catalogState.query.trim().toLowerCase();

  return catalogState.books.filter((book) => {
    const matchesCategory = catalogState.category === "all" || book.category === catalogState.category;
    const matchesQuery =
      book.title.toLowerCase().includes(query) || book.author.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });
}

function createBookCard(book) {
  const card = document.createElement("article");
  card.className = "book-card";

  const cover = document.createElement("div");
  cover.className = "book-card-cover";
  if (book.coverClass) {
    cover.classList.add(book.coverClass);
  }
  cover.textContent = book.cover;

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

  body.append(title, author, meta, note);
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

  if (books.length === 0) {
    statusLine.textContent = "Ничего не найдено. Попробуйте другое название или жанр.";
    return;
  }

  statusLine.textContent = "Найдено книг: " + books.length;
  books.forEach((book) => {
    grid.appendChild(createBookCard(book));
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

  loadBooks();
}
