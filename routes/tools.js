const express = require("express");
const pool = require("../db");
const { categories, clean, validLength, validWebsite } = require("./validation");
const router = express.Router();

// Catalogue and admin list
router.get("/", async (req, res) => {
  const result = await pool.query("SELECT * FROM tools ORDER BY id");
  res.json(result.rows);
});

router.post("/", async (req, res) => {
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

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(404).json({ error: "Tool not found." });
  }
  const result = await pool.query("DELETE FROM tools WHERE id = $1", [id]);
  if (result.rowCount === 0) return res.status(404).json({ error: "Tool not found." });
  res.status(204).end();
});

module.exports = router;
