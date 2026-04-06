# PATHWAYS
### Creative Output Processor — Christopher Dowding

A platform for curating, assembling, and distributing creative work.
Built with Next.js 15, Supabase, and the Anthropic API.

---

## Stack

| Layer | Service |
|---|---|
| Framework | Next.js 15 (App Router) |
| Database | Supabase (PostgreSQL + Auth + Storage) |
| AI | Anthropic Claude API |
| Styling | TailwindCSS + CSS Custom Properties |
| Deployment | Vercel |
| Scheduling | Vercel Cron Jobs |
| Bulk Jobs | Inngest |

---

## Local Setup

### 1. Clone and install

```bash
git clone https://github.com/fivetonsofslax/Pathways.git
cd Pathways
npm install
```

### 2. Environment variables

Copy `.env.local` and fill in your values:

```bash
# Already prefilled with your Supabase URL and anon key
# Add your service role key and Anthropic key:
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ANTHROPIC_API_KEY=your-anthropic-api-key
```

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Supabase Setup

Database is already provisioned at:
`https://sucionkcggwtmmgaozky.supabase.co`

Schema applied — 10 tables, 4 views, RLS enabled.

### Enable Google Auth

```
Supabase Dashboard
→ Authentication → Providers → Google
→ Add your Google OAuth credentials
→ Add callback URL: https://sucionkcggwtmmgaozky.supabase.co/auth/v1/callback
```

### Enable Storage

```
Supabase Dashboard
→ Storage → New bucket
→ Name: pathways-assets
→ Public: false
```

---

## Deployment

Push to GitHub → Vercel auto-deploys.

### Environment variables in Vercel

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
ANTHROPIC_API_KEY
NEXT_PUBLIC_APP_URL        (your production URL)
CRON_SECRET                (random string for cron auth)
```

---

## Project Structure

```
src/
├── app/
│   ├── admin/
│   │   ├── assembler/     ← content capture + inbox
│   │   ├── curator/       ← project editing + pathway management
│   │   ├── influencer/    ← social drafting + scheduling
│   │   └── settings/      ← theme tokens + social accounts
│   ├── explore/           ← public archive
│   ├── login/             ← auth
│   ├── preview/           ← unlisted share previews
│   └── api/
│       ├── ai/            ← AI suggestion endpoints
│       ├── auth/          ← OAuth flow
│       ├── cron/          ← scheduled post publisher
│       ├── ingest/        ← URL capture + scraping
│       └── webhooks/      ← social platform webhooks
├── components/
│   ├── ui/                ← shared components (AISuggestionPanel etc)
│   ├── assembler/
│   ├── curator/
│   ├── influencer/
│   └── public/
├── lib/
│   ├── supabase/          ← client + server Supabase clients
│   ├── ai/                ← suggestion engine
│   ├── ingest/            ← scrapers (Behance, ArtStation, OG)
│   ├── social/            ← platform API clients (Phase 2)
│   └── theme/             ← CSS token loader
└── types/
    └── database.ts        ← full TypeScript types for all tables
```

---

## Phases

**Ring 1 (current):** Inbox · Projects · Assets · Pathways · Public view
**Ring 2:** Social accounts · Pull posts · Push posts · Webhooks · Dashboard  
**Ring 3:** AI tagging · Health scores · Cross-project surfacing
**Ring 4:** Browser extension · Campaign mode · AI covers

---

## Design System

Figma file: [PATHWAYS — Design System](https://www.figma.com/design/x5bZ9pSn9x1fhdsPfsjZ61)

Typography:
- Display: DIN (self-host via `/public/fonts/`)
- Body: Iosevka Aile
- Editorial: Iosevka Etoile  
- Mono: Iosevka

Theme tokens are stored in Supabase `theme_tokens` table
and injected as CSS custom properties at runtime.
Pathway-level overrides scope to `[data-pathway="slug"]`.
