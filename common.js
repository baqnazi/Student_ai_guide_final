// R1: Open and close the mobile navigation menu on every page.
const burger = document.querySelector("#burger");
const menu = document.querySelector("#main-menu");
const menuLinks = menu.querySelectorAll("a");

function closeMenu() {
  menu.classList.remove("open");
  burger.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
  burger.setAttribute("aria-label", "Open menu");
}

burger.addEventListener("click", () => {
  const isOpen = menu.classList.toggle("open");
  burger.classList.toggle("open", isOpen);
  burger.setAttribute("aria-expanded", String(isOpen));
  burger.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

for (const link of menuLinks) {
  link.addEventListener("click", closeMenu);
}

// R2: Switch the body theme and remember the choice in localStorage.
const themeButton = document.querySelector("#theme-toggle");

function updateThemeButton(isDark) {
  themeButton.textContent = isDark ? "Light mode" : "Dark mode";
  themeButton.setAttribute("aria-pressed", String(isDark));
}

const savedTheme = localStorage.getItem("student-ai-theme");
const startsDark = savedTheme === "dark";
document.body.classList.toggle("dark", startsDark);
updateThemeButton(startsDark);

themeButton.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("student-ai-theme", isDark ? "dark" : "light");
  updateThemeButton(isDark);
});
