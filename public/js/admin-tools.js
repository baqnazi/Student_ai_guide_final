const toolList = document.querySelector("#manage-list");
const toolStatus = document.querySelector("#tool-status");
const addForm = document.querySelector("#add-tool");
const addStatus = document.querySelector("#add-status");

// Use plain text for values submitted by visitors.
export function makeText(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

export function categoryName(value) {
  for (const option of addForm.elements.category.options) {
    if (option.value === value) return option.textContent;
  }
  return "Other";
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

document.querySelector("#refresh").addEventListener("click", loadTools);
loadTools();
