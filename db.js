const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || "pereplyot",
  user: process.env.DB_USER || "pereplyot",
  password: process.env.DB_PASSWORD
});

pool.on("error", (error) => {
  console.error("Ошибка пула PostgreSQL:", error.message);
});

module.exports = pool;
