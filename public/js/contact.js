// R4: Validate all suggestion fields, show errors, and reset after success.
const form = document.querySelector("#suggestion-form");
const fields = form.querySelectorAll("input, select, textarea");
const successMessage = document.querySelector("#form-success");

function messageFor(field) {
  const value = field.value.trim();

  if (value === "") {
    return "Please fill in this field.";
  }
  if (field.minLength > 0 && value.length < field.minLength) {
    return `Please enter at least ${field.minLength} characters.`;
  }
  if (field.id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Enter an email like name@mail.kz.";
  }
  if (field.validity.patternMismatch) {
    return "Enter a phone number like +7 701 123 45 67.";
  }
  // Topic-specific rule: the tool must have an HTTP or HTTPS website.
  if (field.id === "tool-link") {
    if (field.validity.typeMismatch || !(value.toLowerCase().startsWith("https://") || value.toLowerCase().startsWith("http://"))) {
      return "Enter the full website address, starting with https:// or http://.";
    }
  }
  if (field.id === "message" && field.value.length > 300) {
    return "Please use no more than 300 characters.";
  }
  if (!field.validity.valid) {
    return field.validationMessage;
  }
  return "";
}

function showError(field, message) {
  const errorText = document.querySelector(`#${field.id}-error`);
  errorText.textContent = message;
  field.classList.toggle("invalid", message !== "");
  field.setAttribute("aria-invalid", String(message !== ""));
}

for (const field of fields) {
  field.addEventListener("blur", () => {
    showError(field, messageFor(field));
  });
  field.addEventListener("input", () => {
    successMessage.classList.add("is-hidden");
    if (field.classList.contains("invalid")) {
      showError(field, messageFor(field));
    }
  });
}

async function validateForm(event) {
  event.preventDefault();
  successMessage.classList.add("is-hidden");
  let firstInvalid = null;

  for (const field of fields) {
    const message = messageFor(field);
    showError(field, message);
    if (message !== "" && firstInvalid === null) {
      firstInvalid = field;
    }
  }

  if (firstInvalid !== null) {
    firstInvalid.focus();
    return;
  }

  const data = {};
  for (const field of fields) {
    data[field.name] = field.value.trim();
  }

  const submitButton = form.querySelector("button");
  submitButton.disabled = true;
  submitButton.textContent = "Saving…";
  successMessage.classList.remove("save-error");
  try {
    const response = await fetch("/api/suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) {
      successMessage.classList.add("save-error");
      successMessage.textContent = result.error;
    } else {
      form.reset();
      successMessage.textContent = `Thank you, ${data.fullName}! Suggestion #${result.id} is ready for review.`;
    }
  } catch {
    successMessage.classList.add("save-error");
    successMessage.textContent = "Could not reach the server. Check the connection and try again.";
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Send suggestion";
    successMessage.classList.remove("is-hidden");
  }
}

form.addEventListener("submit", validateForm);

// Extra 2: Show a live character count and warn near the 300-character limit.
const messageInput = document.querySelector("#message");
const messageCounter = document.querySelector("#message-counter");
const maxCharacters = messageInput.maxLength;

function updateCounter() {
  const count = messageInput.value.length;
  const nearLimit = count >= 270;
  messageCounter.textContent = `${count} / ${maxCharacters}`;
  if (nearLimit) {
    messageCounter.textContent += count >= maxCharacters ? " — limit reached" : " — nearly at the limit";
  }
  messageCounter.classList.toggle("near-limit", nearLimit);
}

messageInput.addEventListener("input", updateCounter);
form.addEventListener("reset", () => {
  messageCounter.textContent = `0 / ${maxCharacters}`;
  messageCounter.classList.remove("near-limit");
  for (const field of fields) {
    showError(field, "");
  }
});
updateCounter();
