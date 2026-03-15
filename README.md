# Memoir — Full-Stack Journal App

A clean, full-stack journaling application built with **Node.js + Express** (backend) and **React** (frontend).

## Features
- ✅ Register & Login with JWT authentication
- 📝 Create, edit, delete journal entries
- 😊 Mood tagging per entry (6 moods)
- 🔍 Search across all entries
- 🔐 Token-based persistent sessions
- 💾 In-memory storage (no database setup needed)

---

## Project Structure

```
journal-app/
├── backend/
│   ├── server.js         # Express API
│   └── package.json
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── App.js
    │   ├── App.css
    │   ├── api.js
    │   └── components/
    │       ├── AuthPage.js
    │       ├── Dashboard.js
    │       └── EntryModal.js
    └── package.json
```

---

## Quick Start

### 1. Start the Backend

```bash
cd backend
npm install
node server.js
# ✅ Server running on http://localhost:5000
```

### 2. Start the Frontend

```bash
cd frontend
npm install
npm start
# Opens http://localhost:3000
```

---

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/register | ❌ | Create account |
| POST | /api/login | ❌ | Sign in |
| GET | /api/journals | ✅ | Get all entries |
| POST | /api/journals | ✅ | Create entry |
| PUT | /api/journals/:id | ✅ | Update entry |
| DELETE | /api/journals/:id | ✅ | Delete entry |

---

## Notes
- Data is stored **in memory** — it resets when the server restarts.
- To persist data, replace the `users` array and `journals` object with a database (SQLite, MongoDB, PostgreSQL, etc.).
- JWT tokens expire after **7 days**.
