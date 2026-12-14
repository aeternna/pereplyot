-- Схема базы данных книжного клуба «Переплёт».
-- Запуск: psql -U pereplyot -d pereplyot -f database/schema.sql
-- Файл пересоздаёт таблицы с нуля, поэтому все данные удаляются.

DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS books;

-- Карточки каталога (R3).
CREATE TABLE books (
  id         SERIAL PRIMARY KEY,
  title      VARCHAR(200) NOT NULL,
  author     VARCHAR(150) NOT NULL,
  category   VARCHAR(30)  NOT NULL,
  year       INTEGER      NOT NULL CHECK (year BETWEEN 1000 AND 2100),
  image      VARCHAR(255),
  note       TEXT,
  excerpt    TEXT,
  link       VARCHAR(500),
  is_current BOOLEAN      NOT NULL DEFAULT FALSE,
  is_limited BOOLEAN      NOT NULL DEFAULT FALSE
);

-- Заявки, которые посетитель отправляет с формы (R4).
CREATE TABLE bookings (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  email        VARCHAR(150) NOT NULL,
  meeting_date DATE         NOT NULL,
  guests       INTEGER      NOT NULL CHECK (guests BETWEEN 1 AND 10),
  message      TEXT,
  created_at   TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX bookings_created_at_idx ON bookings (created_at DESC);
