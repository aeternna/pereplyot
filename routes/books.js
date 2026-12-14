const express = require("express");
const pool = require("../db");

const router = express.Router();

// Проверка карточки: те же правила, что и в браузере, но на сервере.
function validateBook(body) {
  const book = {
    title: String(body.title ?? "").trim(),
    author: String(body.author ?? "").trim(),
    category: String(body.category ?? "").trim(),
    year: Number(body.year),
    image: String(body.image ?? "").trim() || null,
    note: String(body.note ?? "").trim() || null,
    excerpt: String(body.excerpt ?? "").trim() || null,
    link: String(body.link ?? "").trim() || null,
    isCurrent: body.is_current === true,
    isLimited: body.is_limited === true
  };

  if (book.title === "") {
    return { error: "Укажите название книги." };
  }
  if (book.title.length > 200) {
    return { error: "Название не длиннее 200 символов." };
  }
  if (book.author === "") {
    return { error: "Укажите автора." };
  }
  if (book.author.length > 150) {
    return { error: "Имя автора не длиннее 150 символов." };
  }
  if (book.category === "") {
    return { error: "Укажите жанр." };
  }
  if (book.category.length > 30) {
    return { error: "Жанр не длиннее 30 символов." };
  }
  if (book.image && book.image.length > 255) {
    return { error: "Путь к обложке не длиннее 255 символов." };
  }
  if (book.link && book.link.length > 500) {
    return { error: "Ссылка не длиннее 500 символов." };
  }
  if (book.link && !/^https?:\/\//i.test(book.link)) {
    return { error: "Ссылка должна начинаться с http:// или https://." };
  }
  if (!Number.isInteger(book.year) || book.year < 1000 || book.year > 2100) {
    return { error: "Год должен быть целым числом от 1000 до 2100." };
  }

  return { book };
}

// GET /api/books — все карточки каталога.
router.get("/", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM books ORDER BY id");
    res.json(rows);
  } catch (error) {
    console.error("GET /api/books:", error);
    res.status(500).json({ error: "Не удалось загрузить книги." });
  }
});

// POST /api/books — добавить карточку (админка).
router.post("/", async (req, res) => {
  const result = validateBook(req.body ?? {});
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }

  const book = result.book;
  try {
    const { rows } = await pool.query(
      `INSERT INTO books (title, author, category, year, image, note, excerpt, link, is_current, is_limited)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [book.title, book.author, book.category, book.year, book.image, book.note, book.excerpt, book.link, book.isCurrent, book.isLimited]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error("POST /api/books:", error);
    res.status(500).json({ error: "Не удалось добавить книгу." });
  }
});

// DELETE /api/books/:id — удалить карточку (админка).
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Некорректный идентификатор книги." });
  }

  try {
    const { rowCount } = await pool.query("DELETE FROM books WHERE id = $1", [id]);
    if (rowCount === 0) {
      return res.status(404).json({ error: "Книга не найдена." });
    }
    res.status(204).end();
  } catch (error) {
    console.error("DELETE /api/books/:id:", error);
    res.status(500).json({ error: "Не удалось удалить книгу." });
  }
});

module.exports = router;
