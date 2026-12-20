const express = require("express");
const pool = require("../db");
const { categories, clean, validLength, validWebsite } = require("./validation");
const router = express.Router();

// The server checks the seven fields even if the browser already checked them.
router.post("/", async (req, res) => {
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

router.get("/", async (req, res) => {
  const result = await pool.query("SELECT * FROM suggestions ORDER BY id DESC");
  res.json(result.rows);
});

module.exports = router;
