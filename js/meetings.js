// ===== Фича R4 (Милана): проверка формы без перезагрузки страницы =====
// Страница не перезагружается (preventDefault), ошибка показывается рядом
// с полем, а при успехе появляется сообщение и форма очищается.
const form = document.getElementById("join-form");

if (form) {
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const dateInput = document.getElementById("date");
  const guestsInput = document.getElementById("guests");
  const messageInput = document.getElementById("message");
  const successBox = document.getElementById("form-success");
  const formError = document.getElementById("form-error");
  const submitButton = form.querySelector('button[type="submit"]');
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Сегодняшняя дата в формате YYYY-MM-DD, чтобы нельзя было выбрать прошлое.
  function getTodayValue() {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, "0");
    const month = String(today.getMonth() + 1).padStart(2, "0");
    return today.getFullYear() + "-" + month + "-" + day;
  }

  dateInput.min = getTodayValue();

  // Показывает или убирает сообщение об ошибке у конкретного поля.
  function setFieldError(input, message) {
    const field = input.closest(".field");
    const errorBox = document.getElementById(input.id + "-error");

    field.classList.toggle("invalid", message !== "");
    errorBox.textContent = message;
    input.setAttribute("aria-invalid", message !== "" ? "true" : "false");
  }

  function validateName() {
    const value = nameInput.value.trim();
    if (value === "") {
      setFieldError(nameInput, "Пожалуйста, введите имя.");
      return false;
    }
    if (value.length < 2) {
      setFieldError(nameInput, "Имя должно быть хотя бы из двух букв.");
      return false;
    }
    setFieldError(nameInput, "");
    return true;
  }

  function validateEmail() {
    const value = emailInput.value.trim();
    if (value === "") {
      setFieldError(emailInput, "Пожалуйста, введите email.");
      return false;
    }
    if (!emailPattern.test(value)) {
      setFieldError(emailInput, "Введите email вида name@mail.kz.");
      return false;
    }
    setFieldError(emailInput, "");
    return true;
  }

  function validateDate() {
    const value = dateInput.value;
    if (value === "") {
      setFieldError(dateInput, "Выберите дату встречи.");
      return false;
    }
    if (value < getTodayValue()) {
      setFieldError(dateInput, "Выберите дату с сегодняшнего дня.");
      return false;
    }
    setFieldError(dateInput, "");
    return true;
  }

  function validateGuests() {
    const value = Number(guestsInput.value);
    if (!Number.isInteger(value) || value < 1 || value > 10) {
      setFieldError(guestsInput, "Укажите число гостей от 1 до 10.");
      return false;
    }
    setFieldError(guestsInput, "");
    return true;
  }

  // Проверка по одному полю при вводе, чтобы ошибка исчезала сразу.
  nameInput.addEventListener("input", validateName);
  emailInput.addEventListener("input", validateEmail);
  dateInput.addEventListener("change", validateDate);
  guestsInput.addEventListener("input", validateGuests);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isDateValid = validateDate();
    const isGuestsValid = validateGuests();

    if (!(isNameValid && isEmailValid && isDateValid && isGuestsValid)) {
      successBox.hidden = true;
      formError.hidden = true;
      const firstInvalid = form.querySelector("input[aria-invalid='true']");
      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    const booking = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      meeting_date: dateInput.value,
      guests: Number(guestsInput.value),
      message: messageInput.value.trim()
    };

    const submitLabel = submitButton.textContent;
    formError.hidden = true;
    successBox.hidden = true;
    submitButton.disabled = true;
    submitButton.textContent = "Отправляем…";

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(booking)
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        formError.textContent = result.error || "Не удалось отправить заявку.";
        formError.hidden = false;
        return;
      }

      successBox.textContent =
        "Спасибо, " + booking.name + "! Заявка на " + booking.meeting_date +
        " сохранена. Ответ придёт на " + booking.email + ".";
      successBox.hidden = false;
      successBox.focus();
      form.reset();
      updateCounter();
      dateInput.min = getTodayValue();
    } catch (error) {
      formError.textContent = "Сервер недоступен. Проверьте, что он запущен, и попробуйте снова.";
      formError.hidden = false;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = submitLabel;
    }
  });

  // ===== Фича (Милана): счётчик символов в поле сообщения =====
  // Показывает «сколько набрано / 300» и предупреждает у предела.
  const counter = document.getElementById("message-counter");
  const MESSAGE_LIMIT = 300;

  function updateCounter() {
    const length = messageInput.value.length;
    counter.textContent = length + " / " + MESSAGE_LIMIT;
    counter.classList.toggle("near-limit", length >= MESSAGE_LIMIT - 30);
  }

  messageInput.addEventListener("input", updateCounter);
  updateCounter();
}
