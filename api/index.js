// Точка входа для Vercel: платформа сама вызывает Express-приложение на /api/*.
// Локально этот файл не используется — там запускается server.js.
const app = require("../server");

module.exports = app;
