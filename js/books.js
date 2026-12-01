// ===== Фича R3 + бонус (Тургун): карточки книг из данных =====
// Блок «Каталог клуба» не написан в HTML: карточки создаются в JavaScript
// из файла data/items.json, который загружается через fetch и async/await.
const grid = document.getElementById("books-grid");
const statusLine = document.getElementById("catalog-status");

let books = [];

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
    books = await response.json();
    statusLine.textContent = "";
    renderBooks();
  } catch (error) {
    statusLine.textContent = "Не удалось загрузить каталог. Откройте сайт через локальный сервер или GitHub Pages.";
    console.warn("Каталог не загружен:", error);
  }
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

// Перерисовывает сетку карточек.
function renderBooks() {
  if (!grid || !statusLine) {
    return;
  }

  grid.textContent = "";
  statusLine.textContent = "Найдено книг: " + books.length;
  books.forEach((book) => {
    grid.appendChild(createBookCard(book));
  });
}

if (grid && statusLine) {
  loadBooks();
}
