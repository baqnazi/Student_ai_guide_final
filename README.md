# Student AI Guide

Fundamentals of Web Technologies — Midterm 1 & Midterm 2

## About the project

Student AI Guide is a website that helps students find AI tools for studying, writing, making presentations and coding. The idea is to show how AI can support learning without replacing students' own work.

For Midterm 1, we built a three-page website using HTML and CSS. For Midterm 2, we kept the same design and added JavaScript to make the website interactive.

## Website pages

### Home (`index.html`)

Introduces the project, explains how to use AI responsibly and presents results from the 2024 student survey by the Digital Education Council. The navigation menu now opens and closes on mobile, and users can switch between light and dark mode. The selected theme is saved in `localStorage` and applied on all pages.

### AI Tools (`analytics.html`)

Contains 12 AI tools in four categories: AI chat tools, study and search, writing and presentations, and coding. Each card has a short description and a link to the official website.

In Midterm 1, the cards were written directly in HTML. Now the data is loaded from `data/items.json` using `fetch()` and `async/await`, and the cards are created with JavaScript. Users can search for tools and sort them by name (A–Z or Z–A) within each category. The page also shows a message when no tools match the search or when loading fails.

### Contact (`contact.html`)

Allows students to suggest new AI tools. We replaced the original single text box with a form containing seven fields: full name, phone number, email, AI tool name, website, category and a short description.

JavaScript checks the required fields, phone number, email and website format. Errors appear below the corresponding fields. The description has a live character counter and a limit of 300 characters. If the form is valid, a confirmation message appears and the fields are cleared without reloading the page. The form is a demo and does not send or store personal data.

## Midterm 2 features

| Team member | Features | Page | JavaScript file |
| --- | --- | --- | --- |
| Baikadam Baidarkhan | R1: Burger menu; R2: Dark/light theme | All pages | `js/common.js` |
| Bakytbek Nazerke | R3: Dynamic cards and search; Extra: Sort by name | AI Tools | `js/analytics.js` |
| Anuarbekov Iliyas | R4: Form validation; Extra: Character counter | Contact | `js/contact.js` |

The AI Tools page also uses asynchronous JSON loading (`fetch`, `async/await`) as the bonus feature.

## Technologies

HTML, CSS, JavaScript and JSON. No JavaScript frameworks or libraries are used.


