# LeadFlow — AI-Powered Leads Generation App

A full-stack leads CRM with AI scoring, outreach generation, and pipeline analysis.

**Stack:** React (frontend) · Node.js / Express (backend) · Anthropic Claude API (AI)

---

## Quick start

### 1. Clone & install

```bash
git clone https://github.com/priyankasoni19/leadflow.git
cd leadflow
npm run install-all
```

### 2. Configure environment

```bash
cp server/.env.example server/.env
# Edit server/.env and add your ANTHROPIC_API_KEY
```

### 3. Run (both client + server)

```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## Project structure

```
leadflow/
├── client/               # React frontend
│   ├── public/
│   └── src/
│       ├── App.js        # Main component (all UI)
│       └── App.css
├── server/               # Express backend
│   ├── index.js          # Entry point
│   ├── models/
│   │   └── leads.js      # In-memory store (swap for DB)
│   └── routes/
│       ├── leads.js      # CRUD /api/leads
│       └── ai.js         # AI /api/ai/*
├── package.json          # Root (runs both)
└── .gitignore
```

---

## API endpoints

### Leads
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/leads` | List all leads (filter: `?status=qualified&search=john`) |
| GET | `/api/leads/:id` | Get single lead |
| POST | `/api/leads` | Create lead |
| PUT | `/api/leads/:id` | Update lead |
| DELETE | `/api/leads/:id` | Delete lead |

### AI
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/ai/score/:id` | Score & analyze a lead |
| POST | `/api/ai/pipeline` | Analyze full pipeline |
| POST | `/api/ai/outreach/:id` | Generate outreach email |
| POST | `/api/ai/ask` | Free-form Q&A (`{ question }`) |

---

## Production upgrade checklist

- [ ] Replace in-memory store with MongoDB or PostgreSQL
- [ ] Add JWT authentication
- [ ] Add rate limiting (`express-rate-limit`)
- [ ] Deploy backend to Railway / Render / AWS
- [ ] Deploy frontend to Vercel / Netlify
- [ ] Set `REACT_APP_API_URL` for production API base URL
