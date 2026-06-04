# Lead Automation System

An end-to-end lead management system built for Company X's Automation & AI Workflow Associate assignment.

---

## Architecture

```
Google Sheet
     │
     ▼
n8n Workflow (Docker)
  ├── POST /lead ──────────────────────────────┐
  └── Telegram notification ◄── classification ┤
                                               │
                                    FastAPI Backend (Python)
                                      ├── Gemini API (LLM)
                                      └── SQLite (leads.db)
                                               │
                                    Next.js Dashboard
                                      ├── GET /leads (table)
                                      ├── Filter by Hot/Warm/Cold
                                      └── Mark as Contacted
```

---

## How to run

### 1. Backend (Python + FastAPI)

```bash
cd backend
cp .env.example .env              # add your GEMINI_API_KEY
python3.12 -m venv venv           # pydantic needs Python 3.12, not 3.14
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

API runs at `http://localhost:8000`. Docs at `http://localhost:8000/docs`.

To load the 10 sample leads:
```bash
curl -X POST "http://localhost:8000/leads/bulk?csv_path=../sample_leads.csv"
```

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Dashboard at `http://localhost:3000`.

### 3. Automation (n8n via Docker)

Import `n8n/workflow.json` into your n8n instance:
1. Open n8n → Workflows → Import from file
2. Select `n8n/workflow.json`
3. Connect your Google Sheets and Telegram Bot credentials
4. Set your Google Sheet document ID and Telegram chat ID
5. Activate the workflow

See `n8n/README.md` for detailed setup steps.

---

## API endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/lead` | Create a lead (auto-classifies via LLM) |
| GET | `/leads` | Get all leads (optional `?classification=Hot`) |
| POST | `/classify` | Classify a message without storing it |
| PATCH | `/leads/{id}/contacted` | Mark a lead as contacted |
| POST | `/leads/bulk` | Bulk import from CSV |

---

## Libraries used and why

| Library | Why |
|---------|-----|
| FastAPI | Fast to write, automatic API docs, great Pydantic integration |
| SQLite | Zero setup, file-based, more than enough for this use case |
| google-generativeai | Official Gemini Python SDK — simple API |
| Next.js 16 (App Router) | Requirement of the assignment, familiar file-based routing |
| Tailwind CSS v4 | Fast utility styling, ships with the Next.js template |
| n8n | Free, open source, runs in Docker, excellent for trigger-based flows |

---

## Tradeoffs and what I'd improve with more time

**Tradeoffs made:**
- Used SQLite instead of Postgres — fine for local, not for production
- Frontend polls the API every 30s instead of using WebSockets — simpler but not real-time
- The bulk import endpoint calls the LLM once per lead sequentially — could be parallelized
- No auth whatsoever — acceptable for a local demo

**With more time I'd:**
- Add WebSocket push so the dashboard updates instantly when a new lead arrives
- Add a form in the dashboard to submit leads manually (instead of only via API/CSV)
- Stream the LLM response to avoid timeout on slow connections
- Add retry logic on the LLM call with exponential backoff
- Let users edit the suggested reply before marking as contacted
