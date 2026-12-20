# Student AI Guide

Student AI Guide helps students choose a tool for a specific task, such as checking a draft or finding sources. The first version used HTML and CSS. Midterm 2 added a mobile menu, saved theme, search, sorting and form validation. In this local version, Express reads the catalogue from PostgreSQL and saves suggestions for an administrator to review. The 12 original tools, their logos and the home page photo are included.

## Team

| Team member | Midterm 2 work | Final defense responsibilities |
| --- | --- | --- |
| Baikadam Baidarkhan | Mobile menu and saved theme | Express setup, PostgreSQL connection, schema and seed |
| Bakytbek Nazerke | Cards, search and sorting | Tool routes, catalogue and add/delete controls |
| Anuarbekov Iliyas | Form checks and counter | Suggestion routes, saving the form and reviewing submissions |

The Midterm 2 contributions above are confirmed. The final project is uploaded as one integrated version by the repository maintainer. The final responsibilities identify the code areas each team member prepares to explain during the defense.

## Fixes

| Feedback | What changed | Files |
| --- | --- | --- |
| No mistakes in the Midterm feedback | — | — |

The catalogue now counts tools from the database. Adobe Firefly is in the design section. The demo images load locally.

## Run on a new computer

1. Install Node.js 20 or later with npm, PostgreSQL and pgAdmin. Start PostgreSQL. In VS Code, open the folder containing this README and `package.json`.
2. In pgAdmin, connect to your PostgreSQL server. Right-click **Databases → Create → Database** and name it `student_ai_guide`. Use a fresh database for the first run.
3. Open **Query Tool** for that database. Open `database/schema.sql` and run the whole file with F5. Open `database/seed.sql` in the same database and run it with F5. On a fresh setup, `SELECT COUNT(*) FROM tools` should return 12. Do this once, since running the seed again can restore deleted catalogue entries.
4. Copy `.env.example` to `.env` next to `package.json`. In Windows PowerShell run `Copy-Item .env.example .env`. On macOS or Linux run `cp .env.example .env`. Edit the copy with your local database settings. Keep the file name exactly `.env`. If your password contains a # or spaces, enclose it in double quotes.
5. In the project terminal run `npm ci` once to install the packages. Run `npm start` whenever you want to start the site. Keep the terminal open. Stop the server with Ctrl+C.
6. Open [Student AI Guide](http://localhost:3000/) and [Admin](http://localhost:3000/admin.html) in separate tabs. The public menu only links to Home, AI Tools and Contact. The Express server serves both the website and its API.

If port 3000 is already in use, stop the other local server or use `PORT=3001 npm start` on macOS/Linux (`$env:PORT=3001; npm start` in PowerShell) and open the matching port.

This classroom demo runs on the local computer and has no admin login. Use fictional contact details. Keep `.env` and `node_modules/` out of Git. Express serves the HTML pages in `public/html/` and the JavaScript, CSS and images in `public/`. The original page URLs remain available. The `public/html/admin.html` page contains the suggestions and catalogue management sections, marked with HTML comments. The earlier static website is preserved in the `pages-static` branch for GitHub Pages.

## API

`server.js` starts Express and handles shared errors. `routes/tools.js` defines the three catalogue routes, `routes/suggestions.js` defines the two suggestion routes, and `routes/validation.js` holds their shared validation functions.

| Method | Route | Action | HTTP response |
| --- | --- | --- | --- |
| GET | `/api/tools` | List tools in ID order | 200, array |
| POST | `/api/tools` | Add the name, category, kind, description and URL | 201, new tool or 400 |
| DELETE | `/api/tools/:id` | Remove one tool by ID | 204, empty body or 404 |
| POST | `/api/suggestions` | Validate and store all seven fields | 201, new ID or 400 |
| GET | `/api/suggestions` | List suggestions, newest first | 200, array |

Both POST routes accept JSON. The server checks the fields again. It sends a short error message in JSON if a database operation fails (500) and logs the details in the terminal. The optional logo path is set by the seed. New tools use the site's S icon. On the admin page, `public/js/admin-tools.js` manages the catalogue and `public/js/admin-suggestions.js` lists visitor suggestions. Both modules respond to the Refresh button.

## Database

| Table | Fields |
| --- | --- |
| `tools` | `id` SERIAL PK, `name` VARCHAR(100), `category` VARCHAR(30), `kind` VARCHAR(30), `description` TEXT, `url` TEXT UNIQUE, `image` TEXT (optional), `created_at` TIMESTAMP |
| `suggestions` | `id` SERIAL PK, `full_name` VARCHAR(100), `phone` VARCHAR(25), `email` VARCHAR(254), `tool_name` VARCHAR(100), `tool_url` TEXT, `category` VARCHAR(30), `message` TEXT, `created_at` TIMESTAMP |

A suggestion can describe a tool that is missing from the catalogue. The admin reviews it before adding a separate public record. A visitor's name, phone number and email stay out of the public catalogue.

## Test the project

Open AI Tools and search for a tool. On Contact, try an invalid email, correct the error and submit the form. Click **Refresh** in Admin. Add the proposed tool, then reload AI Tools. Stop the server and run `npm start` again. Check that the submission and new card are still there. Delete the new card in Admin and verify the count returns to 12.
