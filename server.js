require("dotenv").config();

const express = require("express");

const booksRouter = require("./routes/books");
const bookingsRouter = require("./routes/bookings");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Служебные файлы нельзя отдавать наружу: .env защищён и так (dotfiles),
// но node_modules, SQL и серверный код закрываем явно.
const blockedPaths = [
  /^\/node_modules(\/|$)/,
  /^\/database(\/|$)/,
  /^\/routes(\/|$)/,
  /^\/server\.js$/,
  /^\/db\.js$/,
  /^\/package(-lock)?\.json$/,
  /^\/\.env/
];

app.use((req, res, next) => {
  if (blockedPaths.some((rule) => rule.test(req.path))) {
    return res.status(404).json({ error: "Not found" });
  }
  next();
});

app.use(express.static(__dirname, { dotfiles: "ignore", extensions: ["html"] }));

app.use("/api/books", booksRouter);
app.use("/api/bookings", bookingsRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((error, req, res, next) => {
  console.error("Ошибка запроса:", error);
  // express.json() бросает SyntaxError на битый JSON — это ошибка клиента, а не сервера.
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ error: "Некорректный JSON в запросе." });
  }
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
});

// Локальный запуск (node server.js / npm start). На Vercel сервер запускает
// платформа, поэтому listen там не вызывается.
if (require.main === module) {
  app.listen(PORT, "127.0.0.1", () => {
    console.log(`Сайт: http://localhost:${PORT}`);
    console.log(`API книг: http://localhost:${PORT}/api/books`);
    console.log(`API заявок: http://localhost:${PORT}/api/bookings`);
  });
}

module.exports = app;
