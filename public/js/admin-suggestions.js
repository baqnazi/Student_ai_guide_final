import { makeText, categoryName } from "./admin-tools.js";

const suggestionList = document.querySelector("#suggestions");
const suggestionStatus = document.querySelector("#suggestion-status");

async function loadSuggestions() {
  suggestionStatus.textContent = "Loading…";
  try {
    const response = await fetch("/api/suggestions");
    const suggestions = await response.json();
    if (!response.ok) {
      suggestionStatus.textContent = suggestions.error;
      return;
    }
    suggestionList.textContent = "";
    suggestionStatus.textContent = suggestions.length === 0
      ? "No suggestions yet. Submit the Contact form, then click Refresh."
      : "Latest suggestions first";
    for (const item of suggestions) {
      const row = document.createElement("li");
      const title = makeText("h3", `#${item.id} · ${item.tool_name}`);
      const category = makeText("span", categoryName(item.category));
      category.classList.add("tool-kind");
      row.append(title, category, makeText("p", item.message), makeText("p", item.tool_url));
      const person = makeText("small", `${item.full_name} · ${item.email} · ${item.phone}`);
      const date = makeText("small", new Date(item.created_at).toLocaleString("en-GB"));
      row.append(person, date);
      suggestionList.append(row);
    }
  } catch {
    suggestionStatus.textContent = "Could not load suggestions. Check the server and click Refresh.";
  }
}

document.querySelector("#refresh").addEventListener("click", loadSuggestions);
loadSuggestions();
