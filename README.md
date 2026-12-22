# GoPrio AI — Frontend Platform

> **Your Inbox. Intelligently Prioritized.**

GoPrio AI is a modern, responsive React + TypeScript SaaS dashboard built to integrate with an existing **Gmail → n8n Cloud → Google Gemini → Supabase** backend pipeline.

## Tech Stack

- **React.js + TypeScript + Vite**
- **Tailwind CSS** (custom navy, purple, blue & cyan enterprise design system)
- **Lucide React** icons
- **Recharts** for interactive analytics visualizations
- **React Router** for client-side navigation
- **Supabase JS Client** (read-only / RLS-safe public anon access)
- **n8n Cloud Webhook API** via centralized service layer

## Pages Included

1. **Dashboard** — 6 KPI metric cards, Priority Distribution donut chart, 7-day Email Activity line chart, and Recent Emails table.
2. **All Emails** — Searchable, filterable, sortable, and paginated email table.
3. **Email Details** — Split view with original email body, workflow metadata, related thread messages, and full Gemini AI analysis (confidence, summary, intent, entities, deadlines, action items, reasoning).
4. **Priority Inbox** — Four severity triage lanes (CRITICAL, HIGH, MEDIUM, LOW) with quick Mark Read / Resolve controls.
5. **AI Insights** — Analytics overview covering classification confidence, urgent share, department distribution, trends, intents, and categories.
6. **Departments** — Dynamic team queues (HR, Finance, Technical Support, Sales, Management, General Administration).
7. **Automation History** — Step-by-step execution timeline for the n8n workflow.
8. **Settings** — Connection health monitor (Supabase, n8n, Gmail, Gemini), profile, notifications, and app preferences.

## Running Locally

```bash
cd goprio-ai
npm install
npm run dev
```

The app runs immediately in **DEMO MODE** with realistic sample emails when no `.env.local` credentials are present.

## Connecting to Your Existing Backend

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in your environment variables:
   ```env
   VITE_N8N_WEBHOOK_URL=https://your-instance.app.n8n.cloud/webhook/your-hook
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key

   # Optional overrides if your existing table names differ:
   # VITE_SUPABASE_EMAILS_TABLE=emails
   # VITE_SUPABASE_AUTOMATION_TABLE=automation_logs
   ```
3. **Security note:** Never place Supabase `service_role` keys or Gemini API keys in frontend `.env` files. All AI processing stays inside n8n Cloud.
4. **Schema adapter:** If your Supabase table uses custom column names, update `adaptSupabaseEmailRow()` inside `src/services/api.ts`.

## Production Build

```bash
npm run build
npm run preview
```
