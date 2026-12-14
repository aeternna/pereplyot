// Админка: список заявок, добавление книги и удаление книг.
// Вся работа через API сервера, данные берутся из PostgreSQL.
const bookingsBody = document.getElementById("bookings-body");
const bookingsStatus = document.getElementById("bookings-status");
const bookingsTable = bookingsBody.closest(".table-wrap");
const booksBody = document.getElementById("books-body");
const booksStatus = document.getElementById("books-status");
const bookForm = document.getElementById("book-form");
const bookFormError = document.getElementById("book-form-error");
const bookFormStatus = document.getElementById("book-form-status");

function textCell(value) {
  const cell = document.createElement("td");
  cell.textContent = value;
  return cell;
}

// Заявки посетителей.
async function loadBookings() {
  bookingsStatus.textContent = "Загрузка…";
  try {
    const response = await fetch("/api/bookings");
    if (!response.ok) {
      throw new Error("Сервер ответил кодом " + response.status);
    }
    const bookings = await response.json();
    bookingsBody.textContent = "";

    if (bookings.length === 0) {
      bookingsTable.hidden = true;
      bookingsStatus.textContent = "Заявок пока нет.";
      return;
    }

    bookingsTable.hidden = false;
    bookingsStatus.textContent = "Всего заявок: " + bookings.length;
    bookings.forEach((booking) => {
      const row = document.createElement("tr");
      row.append(
        textCell(booking.created_at),
        textCell(booking.name),
        textCell(booking.email),
        textCell(booking.meeting_date),
        textCell(booking.guests),
        textCell(booking.message || "—")
      );
      bookingsBody.appendChild(row);
    });
  } catch (error) {
    bookingsStatus.textContent = "Не удалось загрузить заявки. Проверьте, что сервер запущен.";
    console.warn("Заявки не загружены:", error);
  }
}

// Каталог с кнопками удаления.
async function loadBooks() {
  booksStatus.textContent = "Загрузка…";
  try {
    const response = await fetch("/api/books");
    if (!response.ok) {
      throw new Error("Сервер ответил кодом " + response.status);
    }
    const books = await response.json();
    booksBody.textContent = "";
    booksStatus.textContent = "Всего книг: " + books.length;

    books.forEach((book) => {
      const row = document.createElement("tr");
      row.append(
        textCell(book.id),
        textCell(book.title),
        textCell(book.author),
        textCell(book.category),
        textCell(book.year)
      );

      const actions = document.createElement("td");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "button button-danger button-small";
      button.textContent = "Удалить";
      button.dataset.id = book.id;
      actions.appendChild(button);
      row.appendChild(actions);

      booksBody.appendChild(row);
    });
  } catch (error) {
    booksStatus.textContent = "Не удалось загрузить каталог. Проверьте, что сервер запущен.";
    console.warn("Каталог не загружен:", error);
  }
}

// Удаление книги (делегирование по кнопкам в таблице).
booksBody.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) {
    return;
  }
  if (!window.confirm("Удалить эту книгу из каталога?")) {
    return;
  }

  button.disabled = true;
  try {
    const response = await fetch("/api/books/" + button.dataset.id, { method: "DELETE" });
    if (!response.ok) {
      throw new Error("Сервер ответил кодом " + response.status);
    }
    await loadBooks();
  } catch (error) {
    booksStatus.textContent = "Не удалось удалить книгу.";
    console.warn("Удаление не удалось:", error);
  } finally {
    button.disabled = false;
  }
});

// Добавление книги.
bookForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  bookFormError.hidden = true;
  bookFormStatus.hidden = true;

  const title = document.getElementById("admin-title").value.trim();
  const payload = {
    title,
    author: document.getElementById("admin-author").value.trim(),
    category: document.getElementById("admin-category").value,
    year: Number(document.getElementById("admin-year").value),
    image: document.getElementById("admin-image").value.trim(),
    note: document.getElementById("admin-note").value.trim(),
    excerpt: document.getElementById("admin-excerpt").value.trim(),
    link: document.getElementById("admin-link").value.trim(),
    is_current: document.getElementById("admin-current").checked,
    is_limited: document.getElementById("admin-limited").checked
  };

  const submitButton = bookForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    const response = await fetch("/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      bookFormError.textContent = result.error || "Не удалось добавить книгу.";
      bookFormError.hidden = false;
      return;
    }

    bookForm.reset();
    bookFormStatus.textContent = "Книга «" + result.title + "» добавлена в каталог.";
    bookFormStatus.hidden = false;
    await loadBooks();
  } catch (error) {
    bookFormError.textContent = "Сервер недоступен. Проверьте, что он запущен.";
    bookFormError.hidden = false;
  } finally {
    submitButton.disabled = false;
  }
});

// Кнопка «Обновить» перечитывает и заявки, и каталог.
const refreshButton = document.getElementById("refresh-admin");
if (refreshButton) {
  refreshButton.addEventListener("click", async () => {
    refreshButton.disabled = true;
    await Promise.all([loadBookings(), loadBooks()]);
    refreshButton.disabled = false;
  });
}

loadBookings();
loadBooks();
