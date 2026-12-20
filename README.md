# WhatsApp AI Assistant — Standalone (your own business, outside Muse)

React + Vite frontend, FastAPI backend. Demo chat is clearly labelled
SIMULATION until WhatsApp Business API is connected (see WHATSAPP_API_GUIDE.md).
Seed client: RK Foods (Rama Krishna, Banjara Hills) — Idly ₹30, Poori ₹40, Bonda ₹40, Wada ₹40.

## Run locally
Backend:
  cd backend && python -m venv .venv && .venv/bin/pip install -r requirements.txt
  .venv/bin/uvicorn app.main:app --reload --port 8000
Frontend:
  cd frontend && npm install && npm run dev   # http://localhost:5173

## Deploy free (your own accounts)
1. GitHub: create repo, push this folder.
2. Render (backend): New Web Service from repo, uses render.yaml. Copy backend URL.
3. Vercel (frontend): Import repo, Root Directory = frontend,
   env VITE_API_URL = your Render backend URL. Deploy — you get your own link.
4. Supabase (database, production): create project, run backend/schema.sql in SQL editor.
   Backend currently uses in-memory demo store (resets on restart);
   wiring Supabase queries is the next production step before many clients.
5. Custom domain (optional): add in Vercel, ~₹800/year.

## Costs (estimates, verify)
Starting: ₹0/month (free tiers). WhatsApp API provider: ~₹1,000–2,500/month per client number,
pass to client. Pricing: setup ₹9,999 (first 3 clients ₹4,999) + ₹2,999/month.
17 clients x ₹2,999 = ₹50,983/month.

## Env vars (never commit real keys)
Backend: CORS_ORIGINS, SUPABASE_URL, SUPABASE_SERVICE_KEY,
WHATSAPP_PROVIDER, WHATSAPP_API_KEY, WHATSAPP_WEBHOOK_SECRET
Frontend: VITE_API_URL
