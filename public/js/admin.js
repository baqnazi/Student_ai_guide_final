const suggestionList = document.querySelector("#suggestions");
const suggestionStatus = document.querySelector("#suggestion-status");
const toolList = document.querySelector("#manage-list");
const toolStatus = document.querySelector("#tool-status");
const addForm = document.querySelector("#add-tool");
const addStatus = document.querySelector("#add-status");

// Use plain text for values submitted by visitors.
function makeText(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function categoryName(value) {
  for (const option of addForm.elements.category.options) {
    if (option.value === value) return option.textContent;
  }
  return "Other";
}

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

async function loadTools() {
  try {
    const response = await fetch("/api/tools");
    const tools = await response.json();
    if (!response.ok) {
      toolStatus.textContent = tools.error;
      return;
    }
    toolList.textContent = "";
    toolStatus.textContent = tools.length === 1 ? "1 tool listed" : tools.length + " tools listed";
    for (const tool of tools) {
      const row = document.createElement("li");
      const details = document.createElement("div");
      details.append(makeText("strong", tool.name), makeText("small", categoryName(tool.category)));
      const button = makeText("button", "Delete");
      button.type = "button";
      button.classList.add("button", "button-light");
      button.setAttribute("aria-label", "Delete " + tool.name);
      button.addEventListener("click", () => deleteTool(tool));
      row.append(details, button);
      toolList.append(row);
    }
  } catch {
    toolStatus.textContent = "Could not load the catalogue. Check the server and click Refresh.";
  }
}

async function deleteTool(tool) {
  if (!window.confirm("Delete " + tool.name + " from the catalogue?")) return;
  try {
    const response = await fetch("/api/tools/" + tool.id, { method: "DELETE" });
    if (!response.ok) {
      const result = await response.json();
      toolStatus.textContent = result.error;
      return;
    }
    // 204 means there is no JSON body to read.
    addStatus.textContent = "";
    await loadTools();
  } catch {
    toolStatus.textContent = "Could not delete the tool. Check the server and try again.";
  }
}

addForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = {};
  for (const field of addForm.querySelectorAll("input, select, textarea")) {
    data[field.name] = field.value.trim();
  }
  const button = addForm.querySelector("button");
  button.disabled = true;
  addStatus.textContent = "Saving…";
  addStatus.classList.remove("field-error");
  try {
    const response = await fetch("/api/tools", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) {
      addStatus.classList.add("field-error");
      addStatus.textContent = result.error;
      return;
    }
    addForm.reset();
    addStatus.textContent = result.name + " is now in AI Tools.";
    await loadTools();
  } catch {
    addStatus.classList.add("field-error");
    addStatus.textContent = "Could not save the tool. Check the server and try again.";
  } finally {
    button.disabled = false;
  }
});

function refreshLists() {
  loadSuggestions();
  loadTools();
}

document.querySelector("#refresh").addEventListener("click", refreshLists);
refreshLists();
