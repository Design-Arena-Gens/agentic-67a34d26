# AstroOps Planner

Orbit-style mission control for your crew’s daily execution. Drop the plan every morning, auto-assign work to teammates, slot urgent meetings without breaking delivery, and queue reminders that fire over WhatsApp, Gmail, SMS, or alarms. At wrap-up, blast a ready-made performance report.

## 🔭 Core Capabilities

- **Crew roster** – capture names, roles, email, and WhatsApp numbers so the agent can route tasks and nudges instantly.
- **Task planner** – assign objectives with start times, durations, priorities, and multi-channel reminders.
- **Auto-rescheduling** – schedule an urgent meeting and any overlapping workload shifts forward with a buffer.
- **Reminder cockpit** – generate channel-specific reminder copy and track what has already been sent.
- **Execution board** – Kanban lanes for pending, in-progress, and done work with quick status toggles.
- **Daily rollup** – one-click summary covering highlights, blockers, and tomorrow’s outlook per teammate.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
npm install
npm run dev
```

The planner is available at `http://localhost:3000`.

### Production Build

```bash
npm run build
npm start
```

## 🧱 Tech Stack

- [Next.js 14 (App Router)](https://nextjs.org/)
- [React 18](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Zustand](https://zustand-demo.pmnd.rs/) for persistent client state
- [date-fns](https://date-fns.org/) for temporal orchestration

## 📂 Project Layout

```
app/                # App Router entrypoints
components/         # Reusable UI, forms, panels, and boards
hooks/              # Zustand store wiring
lib/                # Scheduling + reporting utilities
public/             # Static assets (placeholder)
```

## ✅ Scripts

- `npm run dev` – local development server
- `npm run build` – production build output used by Vercel
- `npm run start` – run the compiled build locally
- `npm run lint` – static analysis via ESLint

## 🗺️ Roadmap Ideas

1. Plug real WhatsApp / SMS delivery via Twilio or Meta APIs.
2. Sync calendars (Google / Outlook) to block time bi-directionally.
3. Stream AI reasoning traces for every auto-reschedule.
4. Multi-tenant auth so each squad gets its own workspace.

## 📄 License

MIT — build on top and take it to orbit.
