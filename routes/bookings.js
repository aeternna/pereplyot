const express = require("express");
const pool = require("../db");

const router = express.Router();

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function todayValue() {
  const today = new Date();
  const day = String(today.getDate()).padStart(2, "0");
  const month = String(today.getMonth() + 1).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

// Проверяет не только формат, но и что такая дата существует (нет 31 февраля).
function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

// Проверка заявки на сервере: браузерную проверку можно обойти.
function validateBooking(body) {
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const meetingDate = String(body.meeting_date ?? "").trim();
  const guests = Number(body.guests);
  const message = String(body.message ?? "").trim();

  if (name.length < 2) {
    return { error: "Укажите имя (минимум 2 символа)." };
  }
  if (name.length > 100) {
    return { error: "Имя не длиннее 100 символов." };
  }
  if (!emailPattern.test(email)) {
    return { error: "Введите корректный email." };
  }
  if (email.length > 150) {
    return { error: "Email не длиннее 150 символов." };
  }
  if (!isRealDate(meetingDate)) {
    return { error: "Укажите существующую дату встречи в формате ГГГГ-ММ-ДД." };
  }
  if (meetingDate < todayValue()) {
    return { error: "Дата встречи не может быть в прошлом." };
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 10) {
    return { error: "Число гостей — от 1 до 10." };
  }
  if (message.length > 300) {
    return { error: "Сообщение не длиннее 300 символов." };
  }

  return { booking: { name, email, meetingDate, guests, message: message || null } };
}

// POST /api/bookings — сохранить заявку с формы.
router.post("/", async (req, res) => {
  const result = validateBooking(req.body ?? {});
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }

  const booking = result.booking;
  try {
    const { rows } = await pool.query(
      `INSERT INTO bookings (name, email, meeting_date, guests, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, to_char(meeting_date, 'YYYY-MM-DD') AS meeting_date,
                 guests, message, to_char(created_at, 'DD.MM.YYYY HH24:MI') AS created_at`,
      [booking.name, booking.email, booking.meetingDate, booking.guests, booking.message]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error("POST /api/bookings:", error);
    res.status(500).json({ error: "Не удалось сохранить заявку." });
  }
});

// GET /api/bookings — список заявок (админка).
router.get("/", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, name, email, to_char(meeting_date, 'YYYY-MM-DD') AS meeting_date, guests, message, to_char(created_at, 'DD.MM.YYYY HH24:MI') AS created_at FROM bookings ORDER BY created_at DESC, id DESC"
    );
    res.json(rows);
  } catch (error) {
    console.error("GET /api/bookings:", error);
    res.status(500).json({ error: "Не удалось загрузить заявки." });
  }
});

module.exports = router;
