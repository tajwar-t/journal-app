const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'journal_secret_key_2024_secure';

app.use(cors());
app.use(express.json());

// In-memory storage (no database needed)
const users = [];
const journals = {};

// ── Auth Middleware ──────────────────────────────────────────
function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// ── Auth Routes ──────────────────────────────────────────────
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: 'All fields required' });
  if (users.find(u => u.email === email))
    return res.status(409).json({ error: 'Email already registered' });
  const hashed = await bcrypt.hash(password, 10);
  const user = { id: uuidv4(), name, email, password: hashed, createdAt: new Date() };
  users.push(user);
  journals[user.id] = [];
  const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// ── Journal Routes ───────────────────────────────────────────
app.get('/api/journals', authenticate, (req, res) => {
  const entries = journals[req.user.id] || [];
  res.json(entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

app.post('/api/journals', authenticate, (req, res) => {
  const { title, content, mood } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Title and content required' });
  const entry = { id: uuidv4(), title, content, mood: mood || 'neutral', createdAt: new Date(), updatedAt: new Date() };
  journals[req.user.id].push(entry);
  res.status(201).json(entry);
});

app.put('/api/journals/:id', authenticate, (req, res) => {
  const list = journals[req.user.id] || [];
  const idx = list.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Entry not found' });
  list[idx] = { ...list[idx], ...req.body, updatedAt: new Date() };
  res.json(list[idx]);
});

app.delete('/api/journals/:id', authenticate, (req, res) => {
  const list = journals[req.user.id] || [];
  const idx = list.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Entry not found' });
  list.splice(idx, 1);
  res.json({ success: true });
});

app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
