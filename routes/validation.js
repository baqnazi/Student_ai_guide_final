const categories = ["chat-tools", "study-tools", "writing-tools", "coding-tools"];

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validLength(text, min, max) {
  return text.length >= min && text.length <= max && !text.includes("\0");
}

function validWebsite(text) {
  if (!/^https?:\/\/[^\s]+$/i.test(text) || text.length > 2048) return false;
  try {
    const url = new URL(text);
    return url.hostname !== "" && !url.username && !url.password;
  } catch {
    return false;
  }
}

module.exports = { categories, clean, validLength, validWebsite };
