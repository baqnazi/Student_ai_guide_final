require("dotenv").config({ quiet: true });
const express = require("express");
const { readFile } = require("node:fs/promises");
const path = require("node:path");
const toolsRouter = require("./routes/tools");
const suggestionsRouter = require("./routes/suggestions");
const app = express();
const htmlDirectory = path.join(__dirname, "public", "html");

app.use(express.json());
// Combine the two static admin sections before sending the complete page.
app.get(["/admin.html", "/html/admin.html"], async (req, res) => {
  const [page, suggestions, tools] = await Promise.all([
    readFile(path.join(htmlDirectory, "admin.html"), "utf8"),
    readFile(path.join(htmlDirectory, "partials", "admin-suggestions.html"), "utf8"),
    readFile(path.join(htmlDirectory, "partials", "admin-tools.html"), "utf8")
  ]);
  const html = page
    .replace("        <!-- admin-suggestions -->\n", () => suggestions)
    .replace("        <!-- admin-tools -->\n", () => tools);
  res.type("html").send(html);
});

app.use(express.static(htmlDirectory));
app.use(express.static("public"));
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

app.use("/api/tools", toolsRouter);
app.use("/api/suggestions", suggestionsRouter);

// Express 5 sends errors from async routes to this handler.
app.use((error, req, res, next) => {
  if (error.status === 400 || error.status === 413) {
    return res.status(400).json({ error: "Send valid JSON within the size limit." });
  }
  console.error(error.message);
  res.status(500).json({ error: "Database unavailable. Please try again." });
});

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
