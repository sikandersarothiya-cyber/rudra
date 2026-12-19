# FitStreak — Student Fitness & Activity Tracker

FitStreak is a clean, browser-based fitness and activity tracker built for **IAIB 2026**. It helps students make daily movement visible, build healthy routines beyond desks and screens, and work towards a weekly active-minutes goal — with no login, no sign-up, and no backend server required.

## Who It Helps

Middle school, high school, and college students who spend long hours in class, tuition, and on screens can log daily movement in seconds and immediately see how consistent their last 7 days have been.

## Required Features (F1–F6)

- **F1 — Add an entry with validation**: Log date, activity type (preset student activities or custom entry), positive whole-number minutes (1–720), post-activity energy rating (1–5), and an optional note. Rejects blank fields, zero/negative numbers, impossible calendar dates (e.g. Feb 30), and future dates with clear inline errors.
- **F2 — Saved history (localStorage)**: Displays all saved records newest first (date descending, then creation time descending). Data persists automatically in the browser across refreshes and reopens.
- **F3 — Edit and delete**: Update or remove any entry via accessible in-page modals (no browser alert/confirm popups). Dashboard totals, charts, progress bars, badges, milestones, and smart alerts recalculate immediately.
- **F4 — Filter and search**: Search by activity name, note, or date; filter by activity category; and slice by date range (`All`, `Last 7 days`, `Last 30 days`, or `Custom` from/to dates).
- **F5 — Goal and dashboard**: Editable weekly active-minutes goal (default `300 min/week`, range `30–2500 min`), weekly active minutes total, progress bar, active days in the last 7 days, current streak, average energy rating, **Minutes by Activity Type** bar chart, and **Daily Movement (Last 7 Days)** bar chart.
- **F6 — Smart alerts**: Dynamic alerts computed live from exact local calendar dates and weekly totals, including:
  - Date-based inactivity reminder (`"No activity logged for 3 days. Time to move!"`) or encouraging active-streak updates.
  - Weekly goal gap calculator (`"You're 120 minutes short of this week's goal."`) with a suggested daily pace, or completion congratulations.
  - Energy insight highlighting the activity that delivers the highest average post-activity energy.

## Bonus Features Included

- **Activity Streak Badges**: Six dynamic badges (*First Step*, *3-Day Spark*, *Full Week Streak*, *Goal Crusher*, *All-Rounder*, *Energy Booster*) with live progress indicators.
- **Built-in Workout Timer**: Open-ended stopwatch and quick countdown presets (`10`, `20`, `30` min) using timestamp delta math for accurate timing, plus a direct **Log This Session** handoff into the activity form.
- **Personal Activity Milestones**: Cumulative lifetime progress bars for minutes logged (`100`, `300`, `600`) and sessions completed (`10`, `25`).
- **CSV Export & Sample Data Controls**: Export your log as CSV, clear all records, or reload the fictional sample week at any time.

## Fictional Sample Data

On first visit, FitStreak seeds a clearly fictional sample student week generated dynamically relative to today's date:
- **180 / 300 active minutes** in the last 7 days across **4 active days**.
- Most recent activity logged **3 days ago**, so both required smart alerts appear right away and resolve live when you log a session today.
- No real personal data or credentials are stored anywhere.

## Tools, Libraries & Tech Stack

- **AI Tools & App Builder**: Google AI Studio (Build) with Gemini (used for code generation, UI layout, debugging assistance, and documentation)
- **Frontend Framework**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4
- **Charts**: Recharts
- **Icons**: Lucide React
- **Fonts**: Plus Jakarta Sans, DM Sans, and JetBrains Mono (Google Fonts)
- **Storage**: Browser `localStorage` (no database, authentication, or API keys)

## Running Locally

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

## Privacy & Security

- Zero login, accounts, passwords, or backend servers.
- Zero API keys or secrets required.
- All records stay strictly in your browser's `localStorage`.

This website was created using google Ai Studio by Rudra Rai
Website Link :- https://fitstreakrudra.ai.studio

App Screenshots:-

![Project Screenshot](Screenshots/Screens1.png)

![Project Screenshot](Screenshots/Screens2.png)

![Project Screenshot](Screenshots/Screens3.png)

![Project Screenshot](Screenshots/Screens4.png)

![Project Screenshot](Screenshots/Screens5.png)

![Project Screenshot](Screenshots/Screens6.png)

![Project Screenshot](Screenshots/Screens7.png)

![Project Screenshot](Screenshots/Screens8.png)

