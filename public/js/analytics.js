// R3: Build tool cards from data and search them without reloading the page.
const searchInput = document.querySelector("#tool-search");
const sortSelect = document.querySelector("#tool-sort");
const toolGroups = document.querySelectorAll(".tool-group");
const toolsStatus = document.querySelector("#tools-status");
const retryButton = document.querySelector("#retry-tools");
let tools = [];

function createCard(tool) {
  const card = document.createElement("li");
  card.classList.add("tool-card");
  const article = document.createElement("article");
  const header = document.createElement("header");
  header.classList.add("tool-header");

  const image = document.createElement("img");
  image.classList.add("tool-logo");
  image.src = tool.image || "favicon.svg";
  image.alt = "";
  const kind = document.createElement("span");
  kind.classList.add("tool-kind");
  kind.textContent = tool.kind;
  header.append(image, kind);

  const title = document.createElement("h4");
  title.textContent = tool.name;
  const description = document.createElement("p");
  description.textContent = tool.description;
  const link = document.createElement("a");
  link.classList.add("card-link");
  link.href = tool.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "Visit " + tool.name;
  const arrow = document.createElement("span");
  arrow.textContent = "↗";
  link.append(arrow);
  article.append(header, title, description, link);
  card.append(article);
  return card;
}

function renderCards(list) {
  for (const group of toolGroups) {
    const cardList = group.querySelector(".card-list");
    cardList.textContent = "";
    const categoryTools = list.filter((tool) => tool.category === group.id);
    for (const tool of categoryTools) {
      cardList.append(createCard(tool));
    }
    group.classList.toggle("is-hidden", categoryTools.length === 0);
  }
  if (tools.length === 0) {
    toolsStatus.textContent = "The catalogue is empty. You can suggest a tool on the Contact page.";
  } else if (list.length === 0) {
    toolsStatus.textContent = "No tools found. Try another search.";
  } else {
    toolsStatus.textContent = `${list.length} of ${tools.length} tools shown`;
  }
}

function updateCards() {
  const query = searchInput.value.trim().toLowerCase();
  const matches = tools.filter((tool) => {
    const text = `${tool.name} ${tool.categoryName} ${tool.kind} ${tool.description}`;
    return text.toLowerCase().includes(query);
  });
  renderCards(sortTools(matches));
}

searchInput.addEventListener("input", updateCards);

// Extra 1: Sort by name in both directions, keeping the original categories.
function sortTools(list) {
  const sorted = [...list];
  if (sortSelect.value === "az") {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortSelect.value === "za") {
    sorted.sort((a, b) => b.name.localeCompare(a.name));
  }
  return sorted;
}

sortSelect.addEventListener("change", updateCards);

// The catalogue comes from PostgreSQL through the Express API.
async function loadTools() {
  toolsStatus.textContent = "Loading…";
  toolsStatus.classList.remove("load-error");
  retryButton.classList.add("is-hidden");
  searchInput.disabled = true;
  sortSelect.disabled = true;
  try {
    const response = await fetch("/api/tools");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    tools = await response.json();
    for (const tool of tools) {
      const group = document.getElementById(tool.category);
      tool.categoryName = group.querySelector("h3").textContent.trim();
    }
    const count = tools.length;
    document.querySelector("#tool-total").textContent = count === 1 ? "1 useful tool" : count + " useful tools";
    const groups = toolGroups.length;
    document.querySelector(".tools-intro-summary").textContent = groups + " categories · Official websites";
    updateCards();
    searchInput.disabled = false;
    sortSelect.disabled = false;
  } catch (error) {
    toolsStatus.textContent = "Could not load the tools. Check the server and database, then try again.";
    toolsStatus.classList.add("load-error");
    retryButton.classList.remove("is-hidden");
  }
}

retryButton.addEventListener("click", loadTools);
loadTools();
