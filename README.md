# 💪 CoachTrack

A clean, dark-mode fitness coaching app to track multiple clients' performance, physique, and habits.

---

## Features

- **Dashboard** — all clients at a glance with weight trends, adherence, and recent workouts
- **Client profiles** — detailed view per client across 6 tabs
- **Weight & body fat tracking** — charts over time
- **Workout logging** — exercise, sets, reps, weight, personal best tracking
- **Nutrition tracking** — calories, protein, carbs, fats with daily charts
- **Lifestyle tracking** — sleep, steps, water intake
- **Weekly check-ins** — adherence score, notes, progress photo upload
- **Measurements** — waist, chest, arms, hips, thighs history
- **Smart insights** — auto-generated per client based on real data logic
- **CSV export** — download any client's data as a spreadsheet
- **Demo mode** — works fully offline with 4 pre-loaded sample clients

---

## Quick Start (Demo Mode — no setup needed)

```bash
# 1. Install dependencies
npm install

# 2. Start the app
npm run dev

# 3. Open in browser
# http://localhost:5173
```

That's it. The app runs with demo data — no database required.

---

## Full Setup with Supabase (persistent data)

### Step 1 — Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and sign up (free)
2. Click **New project** and give it a name (e.g. "coachtrack")
3. Choose a region close to you
4. Wait ~2 minutes for it to spin up

### Step 2 — Run the database schema

1. In your Supabase dashboard, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Copy the entire contents of `supabase_schema.sql` (in this folder)
4. Paste it into the editor and click **Run**
5. You should see "Success" — this creates all the tables

### Step 3 — Get your API credentials

1. In Supabase, go to **Settings → API**
2. Copy your **Project URL** (looks like `https://abcdefgh.supabase.co`)
3. Copy your **anon / public key** (long string starting with `eyJ...`)

### Step 4 — Add credentials to the app

```bash
# In the coachtrack folder, copy the example env file
cp .env.example .env.local

# Open .env.local in any text editor and fill in your values:
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### Step 5 — Enable photo uploads (optional)

To support progress photo uploads in check-ins:

1. In Supabase, go to **Storage**
2. Click **New bucket**
3. Name it: `checkin-photos`
4. Set it to **Public** (so photo URLs are accessible)
5. Click **Save**

### Step 6 — Start the app

```bash
npm install
npm run dev
```

The demo banner at the top will disappear once Supabase is connected.

---

## File Structure

```
coachtrack/
├── index.html                  # Entry HTML
├── vite.config.js              # Vite config
├── package.json                # Dependencies
├── .env.example                # Env template
├── supabase_schema.sql         # DB schema — run this in Supabase
└── src/
    ├── main.jsx                # App entry point
    ├── App.jsx                 # Router + layout
    ├── index.css               # All global styles
    ├── lib/
    │   ├── supabase.js         # Supabase client
    │   ├── data.js             # All data access functions
    │   └── demoData.js         # Demo clients (used when no Supabase)
    ├── components/
    │   ├── Sidebar.jsx         # Navigation + client list
    │   ├── Modal.jsx           # Reusable modal wrapper
    │   ├── InsightList.jsx     # Smart insights renderer
    │   ├── AddClientModal.jsx  # Add new client form
    │   └── utils.js            # Shared utility functions
    └── pages/
        ├── Dashboard.jsx       # Main overview page
        └── ClientProfile.jsx   # Full client profile + all tabs + log modals
```

---

## How to use

### Adding a client
Click **+ Add Client** in the sidebar. Set their name, goal (bulk/cut/maintain), and pick a colour.

### Logging data
Inside any client profile, use the buttons at the top right or the **+ Log** buttons within each tab:
- **+ Log workout** — add an exercise session
- **+ Check-in** — weekly check-in with adherence, weight, notes, optional photo
- Each tab has its own log button for nutrition, lifestyle, weight, measurements

### Exporting
Click **↓ Export CSV** on any client profile to download their full data as a spreadsheet.

### Smart insights
Generated automatically from the client's data — no manual input needed. Insights flag:
- Weight trending wrong direction for their goal
- Calorie inconsistency (>400 kcal daily swing)
- Personal bests logged
- Sleep averaging below 7 hours
- Low daily step counts

---

## Deployment (optional)

To host online so clients can access it:

```bash
npm run build
```

Then deploy the `dist/` folder to any static host:
- [Vercel](https://vercel.com) — drag and drop the dist folder, or connect GitHub
- [Netlify](https://netlify.com) — same
- [Cloudflare Pages](https://pages.cloudflare.com) — same

Remember to add your environment variables (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`) in your hosting provider's settings.

---

## Tech stack

- **React 18** + **Vite** — fast modern frontend
- **React Router** — page navigation
- **Chart.js** + **react-chartjs-2** — all charts and graphs
- **Supabase** — Postgres database + file storage (optional)
- No UI library — fully custom CSS with CSS variables
