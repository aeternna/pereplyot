# Переплёт — книжный клуб

Учебный проект по курсу CSS 2001 «Fundamentals of Web Technologies»: сайт
книжного клуба на HTML, CSS и JavaScript, который в итоговом проекте получил
сервер на Node.js + Express и базу данных PostgreSQL. Каталог книг загружается
из базы, форма записи сохраняет заявки, а на служебной странице администратора
можно смотреть заявки и управлять каталогом.

Репозиторий: https://github.com/aeternna/pereplyot
**Опубликованный сайт:** https://pereplyot.vercel.app/ (админка — /admin.html)

## Команда и кто что делал

| Участник | Зона ответственности |
|---|---|
| Аман | сервер Express, подключение PostgreSQL, API книг, `schema.sql` и `seed.sql` |
| Тургун | каталог на сайте: загрузка с API, поиск, фильтр по жанру, сортировка |
| Милана | форма записи: проверка полей, отправка заявки на сервер, сообщения об успехе и ошибке, счётчик символов |
| Даулет | страница администратора: список заявок, добавление и удаление книг |

Общие функции сайта из Midterm 2 (меню, тема, карточки, форма, модальные окна,
аккордеон) сохранены и работают.

## Исправления по замечаниям Midterm 1 и Midterm 2

| Замечание преподавателя | Что изменено | Файлы |
|---|---|---|
| Замечаний по Midterm 1 и Midterm 2 не было | — | — |

Дополнительно, при собственной проверке, найден и исправлен баг: на телефоне
(375px) блок «На нашей полке» выезжал за экран. Теперь блок становится в одну
колонку, горизонтальной прокрутки нет.

## Как запустить на новом компьютере

Нужны **Node.js 18+** и **PostgreSQL 14+**. Проект проверялся на Node.js 24.20
и PostgreSQL 18.6 под Windows.

1. Склонировать репозиторий и перейти в папку:

   ```bash
   git clone https://github.com/aeternna/pereplyot.git
   cd pereplyot
   ```

2. Установить зависимости:

   ```bash
   npm install
   ```

3. Создать роль и базу в PostgreSQL (пароль придумайте свой):

   ```bash
   psql -U postgres -c "CREATE ROLE pereplyot LOGIN PASSWORD 'ваш-пароль';"
   psql -U postgres -c "CREATE DATABASE pereplyot OWNER pereplyot;"
   ```

   Если `psql` не в PATH, укажите полный путь, например
   `"C:\Program Files\PostgreSQL\18\bin\psql.exe"`.

4. Скопировать `.env.example` в `.env` и вписать тот же пароль:

   ```bash
   copy .env.example .env
   ```

   ```
   PORT=3000
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_NAME=pereplyot
   DB_USER=pereplyot
   DB_PASSWORD=ваш-пароль
   ```

   `.env` находится в `.gitignore` и не попадает в репозиторий.

5. Создать таблицы и заполнить каталог:

   ```bash
   psql -U pereplyot -d pereplyot -f database/schema.sql
   psql -U pereplyot -d pereplyot -f database/seed.sql
   ```

6. Запустить сервер:

   ```bash
   npm start
   ```

7. Открыть сайт: http://localhost:3000
   Страница администратора: http://localhost:3000/admin.html

Сервер слушает только `127.0.0.1`, поэтому сайт открывается с этого
компьютера — заявки и админка не доступны из локальной сети.

Сайт надо открывать **через сервер**, а не двойным кликом по `index.html`:
каталог и форма работают через API.

## Публикация в интернете (Vercel + Neon)

Сайт уже опубликован: https://pereplyot.vercel.app/ — проект Vercel pereplyot
(команда pereplyot, тариф Hobby), база — Neon pereplyot-db (Frankfurt,
бесплатный тариф). Каталог и заявки работают через облачную БД.
DATABASE_URL задан в переменных окружения проекта Vercel.
Ниже — как повторить это с нуля на другом аккаунте.


Сайт работает не только на localhost: сервер разворачивается на Vercel,
а PostgreSQL — на Neon (бесплатный тариф).

1. Создать базу на neon.tech (или Supabase / Vercel Postgres) и скопировать
   строку подключения вида `postgresql://user:password@host/db?sslmode=require`.
2. Применить схему и данные к облачной базе (один раз):

   ```bash
   psql "postgresql://..." -f database/schema.sql
   psql "postgresql://..." -f database/seed.sql
   ```

3. Импортировать репозиторий в Vercel: **Add New → Project → Import**.
   В настройках проекта добавить переменную окружения
   **`DATABASE_URL`** со строкой подключения из шага 1.
4. Deploy. Vercel сам отдаёт статические файлы и вызывает `api/index.js`
   (Express) для `/api/*`; локальный `server.js` при этом не используется.
5. Сайт доступен по адресу `https://<project>.vercel.app`, админка —
   `https://<project>.vercel.app/admin.html`.

Файлы для деплоя: `vercel.json` и `api/index.js`. Локальный запуск не изменился.

## API

| Метод | Маршрут | Что делает | Ответ |
|---|---|---|---|
| GET | `/api/books` | все карточки каталога | 200 + массив |
| POST | `/api/books` | добавить книгу (админка) | 201 + книга / 400 |
| DELETE | `/api/books/:id` | удалить книгу (админка) | 204 / 404 |
| POST | `/api/bookings` | сохранить заявку с формы | 201 + заявка / 400 |
| GET | `/api/bookings` | все заявки (админка) | 200 + массив |

Неверные данные проверяются на сервере и получают `400` с JSON-сообщением,
например `{ "error": "Укажите имя (минимум 2 символа)." }`. Внутренняя ошибка —
`500` с коротким сообщением, подробности пишутся в терминал через `console.error`.
Все запросы с данными используют параметры `$1, $2, …`, без склейки SQL.

## Две таблицы

`books` — карточки каталога:

| Поле | Тип | Ограничения |
|---|---|---|
| `id` | `SERIAL` | первичный ключ |
| `title` | `VARCHAR(200)` | `NOT NULL` |
| `author` | `VARCHAR(150)` | `NOT NULL` |
| `category` | `VARCHAR(30)` | `NOT NULL` |
| `year` | `INTEGER` | `NOT NULL`, `CHECK (year BETWEEN 1000 AND 2100)` |
| `image` | `VARCHAR(255)` | путь к обложке |
| `note` | `TEXT` | короткое описание |
| `excerpt` | `TEXT` | отрывок для окна книги |
| `link` | `VARCHAR(500)` | ссылка на страницу о книге |
| `is_current` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` — «Читаем сейчас» |
| `is_limited` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` — «Редкое издание» |

`bookings` — заявки с формы:

| Поле | Тип | Ограничения |
|---|---|---|
| `id` | `SERIAL` | первичный ключ |
| `name` | `VARCHAR(100)` | `NOT NULL` |
| `email` | `VARCHAR(150)` | `NOT NULL` |
| `meeting_date` | `DATE` | `NOT NULL` |
| `guests` | `INTEGER` | `NOT NULL`, `CHECK (guests BETWEEN 1 AND 10)` |
| `message` | `TEXT` | необязательное сообщение |
| `created_at` | `TIMESTAMP` | `NOT NULL DEFAULT NOW()` |

`database/schema.sql` создаёт обе таблицы, `database/seed.sql` добавляет
12 реальных книг.

## Возможности сайта (Midterm 2)

| # | Фича | Владелец | Где |
|---|---|---|---|
| 1 | Бургер-меню | Тургун | все страницы, `js/common.js` |
| 2 | Тёмная и светлая тема с `localStorage` | Тургун | все страницы, `js/common.js` |
| 3 | Карточки книг из данных, поиск и фильтр | Аман | `books.html`, `js/books.js` |
| 4 | Сортировка по названию и году | Аман | `books.html`, `js/books.js` |
| 5 | Проверка формы записи | Милана | `meetings.html`, `js/meetings.js` |
| 6 | Счётчик символов | Милана | `meetings.html`, `js/meetings.js` |
| 7 | Модальное окно участника | Даулет | `club.html`, `js/club.js` |
| 8 | Аккордеон вопросов | Даулет | `club.html`, `js/club.js` |

Дополнительно у книг появились обложки, окно с отрывком и ссылкой на Википедию,
а также бейджи «Читаем сейчас» и «Редкое издание».

## Структура проекта

```
server.js              Express: статика и API
db.js                  пул подключений к PostgreSQL
routes/
  books.js             GET/POST/DELETE /api/books
  bookings.js          GET/POST /api/bookings
database/
  schema.sql           две таблицы
  seed.sql             12 книг
index.html             главная
books.html             каталог
club.html              о клубе
meetings.html          встречи и форма
admin.html             служебная страница (не в меню)
style.css              общие стили
js/
  common.js            меню и тема
  books.js             каталог, поиск, фильтр, сортировка, окно книги
  club.js              модальное окно и аккордеон
  meetings.js          проверка формы и отправка заявки
  admin.js             админка
data/items.json        статический каталог для GitHub Pages
images/covers/         обложки книг
.env.example           имена настроек без пароля
```

## GitHub Pages

Опубликованная копия сайта: https://aeternna.github.io/pereplyot/
На статическом хостинге нет сервера, поэтому каталог там берётся из
`data/items.json`, а форма показывает сообщение о недоступности сервера.
Полная версия с базой данных запускается локально по инструкции выше.
