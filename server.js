const express = require('express');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend/public')));

// ─── In-Memory Store ──────────────────────────────────────────────────────────
let polls = {};
// polls[id] = { id, question, createdAt, responses: [] }
// responses[i] = { id, answer (normalized), rawAnswer, submittedAt }

// ─── Helper ───────────────────────────────────────────────────────────────────
function normalize(name) {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

function getTop5(responses) {
  const counts = {};
  for (const r of responses) {
    const key = normalize(r.answer);
    if (!counts[key]) counts[key] = { count: 0, display: r.rawAnswer };
    counts[key].count++;
    // Keep the most recent raw version as display
    counts[key].display = r.rawAnswer;
  }
  return Object.entries(counts)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 5)
    .map(([key, val]) => ({ name: val.display, normalizedName: key, votes: val.count }));
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// Create a new poll
app.post('/api/polls', (req, res) => {
  const { question } = req.body;
  if (!question || !question.trim()) {
    return res.status(400).json({ error: 'Question is required' });
  }
  const id = uuidv4().slice(0, 8).toUpperCase();
  polls[id] = { id, question: question.trim(), createdAt: new Date().toISOString(), responses: [] };
  res.status(201).json({ id, question: polls[id].question, createdAt: polls[id].createdAt });
});

// Get all polls (for admin view)
app.get('/api/polls', (req, res) => {
  const list = Object.values(polls).map(p => ({
    id: p.id,
    question: p.question,
    createdAt: p.createdAt,
    totalResponses: p.responses.length,
  }));
  res.json(list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

// Get a single poll (for voters — no responses shown)
app.get('/api/polls/:id', (req, res) => {
  const poll = polls[req.params.id.toUpperCase()];
  if (!poll) return res.status(404).json({ error: 'Poll not found' });
  res.json({ id: poll.id, question: poll.question, createdAt: poll.createdAt, totalResponses: poll.responses.length });
});

// Submit a vote
app.post('/api/polls/:id/vote', (req, res) => {
  const poll = polls[req.params.id.toUpperCase()];
  if (!poll) return res.status(404).json({ error: 'Poll not found' });
  const { answer } = req.body;
  if (!answer || !answer.trim()) {
    return res.status(400).json({ error: 'Answer is required' });
  }
  const raw = answer.trim();
  poll.responses.push({ id: uuidv4(), answer: raw, rawAnswer: raw, submittedAt: new Date().toISOString() });
  res.json({ success: true, totalResponses: poll.responses.length });
});

// Get results (top 5)
app.get('/api/polls/:id/results', (req, res) => {
  const poll = polls[req.params.id.toUpperCase()];
  if (!poll) return res.status(404).json({ error: 'Poll not found' });
  const top5 = getTop5(poll.responses);
  res.json({
    id: poll.id,
    question: poll.question,
    totalResponses: poll.responses.length,
    top5,
  });
});

// Delete a poll
app.delete('/api/polls/:id', (req, res) => {
  const id = req.params.id.toUpperCase();
  if (!polls[id]) return res.status(404).json({ error: 'Poll not found' });
  delete polls[id];
  res.json({ success: true });
});

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', polls: Object.keys(polls).length }));

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/public/index.html'));
});

app.listen(PORT, () => console.log(`🚀 PollVault running at http://localhost:${PORT}`));
