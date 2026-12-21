// Server setup and static pages — Baikadam Baidarkhan
require("dotenv").config({ quiet: true });
const express = require("express");
const path = require("node:path");
const pool = require("./db");
const app = express();
const htmlDirectory = path.join(__dirname, "public", "html");

app.use(express.json());
app.use(express.static(htmlDirectory));
app.use(express.static("public"));
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

// Shared validation for both API sections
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

// Tools API — Bakytbek Nazerke (three routes)
// GET: load the catalogue and admin tools list
app.get("/api/tools", async (req, res) => {
  const result = await pool.query("SELECT * FROM tools ORDER BY id");
  res.json(result.rows);
});

// POST: validate and add a new tool
app.post("/api/tools", async (req, res) => {
  const data = req.body || {};
  const name = clean(data.name);
  const category = clean(data.category);
  const kind = clean(data.kind);
  const description = clean(data.description);
  const url = clean(data.url);

  if (!validLength(name, 2, 100)) return res.status(400).json({ error: "Enter a tool name of 2–100 characters." });
  if (!categories.includes(category)) return res.status(400).json({ error: "Choose a catalogue category." });
  if (!validLength(kind, 1, 30)) return res.status(400).json({ error: "Enter a short label of 1–30 characters." });
  if (!validLength(description, 10, 300)) return res.status(400).json({ error: "Use 10–300 characters for the description." });
  if (!validWebsite(url)) return res.status(400).json({ error: "Enter a full HTTP or HTTPS address." });

  const result = await pool.query(
    `INSERT INTO tools (name, category, kind, description, url)
     VALUES ($1, $2, $3, $4, $5) ON CONFLICT (url) DO NOTHING RETURNING *`,
    [name, category, kind, description, url]
  );
  if (result.rowCount === 0) return res.status(400).json({ error: "This website is already in the catalogue." });
  res.status(201).json(result.rows[0]);
});

// DELETE: remove a tool by ID
app.delete("/api/tools/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(404).json({ error: "Tool not found." });
  }
  const result = await pool.query("DELETE FROM tools WHERE id = $1", [id]);
  if (result.rowCount === 0) return res.status(404).json({ error: "Tool not found." });
  res.status(204).end();
});

// Suggestions API — Anuarbekov Iliyas (two routes)
// POST: validate the seven fields and save a suggestion
app.post("/api/suggestions", async (req, res) => {
  const data = req.body || {};
  const fullName = clean(data.fullName);
  const phone = clean(data.phone);
  const email = clean(data.email);
  const toolName = clean(data.toolName);
  const toolLink = clean(data.toolLink);
  const category = clean(data.category);
  const message = clean(data.message);

  if (!validLength(fullName, 2, 100)) return res.status(400).json({ error: "Enter a name of 2–100 characters." });
  if (!/^(\+7|8) ?\d{3} ?\d{3} ?\d{2} ?\d{2}$/.test(phone)) {
    return res.status(400).json({ error: "Enter a phone number starting with +7 or 8." });
  }
  if (!validLength(email, 5, 254) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Enter a valid email address." });
  }
  if (!validLength(toolName, 2, 100)) return res.status(400).json({ error: "Enter a tool name of 2–100 characters." });
  if (!validWebsite(toolLink)) return res.status(400).json({ error: "Enter a full HTTP or HTTPS address." });
  if (!categories.includes(category) && category !== "other") {
    return res.status(400).json({ error: "Choose a suggestion category." });
  }
  if (!validLength(message, 10, 300)) return res.status(400).json({ error: "Use 10–300 characters for the explanation." });

  const result = await pool.query(
    `INSERT INTO suggestions (full_name, phone, email, tool_name, tool_url, category, message)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [fullName, phone, email, toolName, toolLink, category, message]
  );
  res.status(201).json(result.rows[0]);
});

// GET: list submitted suggestions for the admin page
app.get("/api/suggestions", async (req, res) => {
  const result = await pool.query("SELECT * FROM suggestions ORDER BY id DESC");
  res.json(result.rows);
});

// Shared error handling — Express 5 forwards errors from async routes here.
app.use((error, req, res, next) => {
  if (error.status === 400 || error.status === 413) {
    return res.status(400).json({ error: "Send valid JSON within the size limit." });
  }
  console.error(error.message);
  res.status(500).json({ error: "Database unavailable. Please try again." });
});

// Server startup — Baikadam Baidarkhan
// The class demo has no sign-in. Keep it on this computer.
const port = Number(process.env.PORT || 3000);
app.listen(port, "127.0.0.1", (error) => {
  if (error) {
    console.error(`Could not start Student AI Guide: ${error.message}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Student AI Guide is running at http://localhost:${port}`);
});
