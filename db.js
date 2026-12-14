const { Pool } = require("pg");

// Локально — отдельные переменные из .env.
// В облаке (Neon, Supabase, Vercel Postgres) обычно дают одну строку DATABASE_URL.
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    })
  : new Pool({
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
