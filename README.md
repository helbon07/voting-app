# PollVault — Name Voting App

A web app where you create a question, share a voting link with participants, and see the **Top 5 most-voted names** in real time.

## Features
- Create polls with any question
- Participants type their answer (a name) — case-insensitive counting
- **"sachin tendulkar"**, **"Sachin Tendulkar"**, **"SACHIN TENDULKAR"** all count as the same person
- Live results with Top 5 leaderboard and percentage bars
- Auto-refresh every 10 seconds on the results page
- Shareable vote + results links

## Project Structure

```
voting-app/
├── backend/
│   ├── server.js        # Express API + static file server
│   └── package.json
├── frontend/
│   └── public/
│       ├── index.html   # Create poll (admin)
│       ├── vote.html    # Submit vote
│       └── results.html # Top 5 live results
├── .gitignore
└── README.md
```

## Running Locally

```bash
# 1. Install backend dependencies
cd backend
npm install

# 2. Start the server (serves both API + frontend)
npm start

# 3. Open http://localhost:3001
```

For development with auto-restart:
```bash
cd backend
npm run dev
```

## Deployment

### Render (Free)
1. Push to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your repo
4. Set:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. Deploy — done!

### Railway
1. Push to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Set `ROOT_DIRECTORY` to `backend` in settings
4. Railway auto-detects Node and deploys

### Heroku
```bash
# From repo root
heroku create your-app-name
heroku config:set NODE_ENV=production
git push heroku main
```
Add a `Procfile` at repo root:
```
web: cd backend && node server.js
```

### Environment Variables
| Variable | Default | Description |
|----------|---------|-------------|
| `PORT`   | `3001`  | Port to listen on |

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/polls` | Create poll `{ question }` |
| `GET`  | `/api/polls` | List all polls |
| `GET`  | `/api/polls/:id` | Get poll info |
| `POST` | `/api/polls/:id/vote` | Submit vote `{ answer }` |
| `GET`  | `/api/polls/:id/results` | Get top 5 results |
| `DELETE` | `/api/polls/:id` | Delete a poll |

> **Note**: Data is stored in memory. Restarting the server clears all polls. To persist data, replace the `polls` object with a database (MongoDB, SQLite, etc.).
