# CampusConnect — Campus Event Management System

A full-featured, responsive React web application for discovering campus events, reserving seats with scannable QR ticket passes, managing waitlists, collecting feedback, and running campus event operations from an Admin Console.

## Key Features

### Student Experience
- **Dynamic Homepage** with live announcement banner, featured event spotlight, category quick-browse tiles, and live seat/registration counts.
- **Advanced Event Discovery (`/events`)** with URL-synced search, category filter, timing (`Upcoming` / `Past`), availability (`Open seats` / `Waitlist` / `Saved`), sort (`Soonest`, `Most popular`, `Seats left`, `Title A–Z`), and Grid/List toggle.
- **Rich Event Details (`/events/:eventId`)** with countdown badge, structured schedule/agenda timeline, tags, organizer contact, bookmarking, Web Share / copy link, `.ics` calendar export, real-time seat meter, and **community star ratings & reviews**.
- **Smart Registration & Automatic Waitlist (`/register/:eventId`)**:
  - Prevents duplicate active registrations while allowing **re-registration after cancellation**.
  - Blocks registration for past or draft events.
  - Automatically places students on the **Waitlist** when full and **auto-promotes** the oldest waitlisted student when a confirmed seat is cancelled.
- **Digital QR Ticket Passes (`TicketModal`)** generated with `qrcode`, featuring unique ticket codes (`CC-XXXXXX`), check-in badge, `.ics` calendar download, and print-friendly layout (`@media print`).
- **My Tickets & Saved (`/my-registrations`)** with status filter tabs, ticket search, QR pass viewer, calendar export, cancellation with confirmation modal, re-register button, and bookmarked events tab.
- **Student Dashboard (`/dashboard`)** showing personal KPIs, next upcoming event spotlight with instant QR pass access, saved events, and recommended picks.
- **Accounts & Profile (`/login`, `/signup`, `/profile`)** with SHA-256 client-side password hashing (Web Crypto API), profile editing synced to registrations, password change, notification preferences, and instant 1-click Demo Student / Demo Admin access.

### Admin Operations Console (`/admin`)
- **Overview & Analytics**: Live KPIs (`Total events`, `Confirmed seats`, `Checked in`, `Waitlisted`), occupancy progress bars, and sign-ups-by-category chart.
- **Manage Events**: Full Create / Edit / Duplicate / Publish-Unpublish / Delete workflow with cover image presets + live preview, agenda builder, featured spotlight toggle, and capacity validation.
- **Attendees & QR Check-In**: Filter by event/status, search by name/email/ticket ID, **quick Ticket Code Check-In bar**, manual waitlist approval, registration cancellation, and **one-click CSV export**.
- **Announcements**: Publish and delete campus-wide or event-specific announcements broadcast directly to the homepage banner and navbar notification bell.

### Polish & UX
- Route-level code splitting via `React.lazy()` and `Suspense`.
- Custom accessible confirmation dialogs and toast notification system.
- Notification bell with unread badge and mark-all-read persistence.
- Graceful fallback images and responsive layout across desktop, tablet, and mobile.

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `alex.morgan@college.edu` | `Password123!` |
| **Admin** | `admin@college.edu` | `Admin123!` |

> **Persistence Note:** This deployment stores all data (events, registrations, accounts, reviews, bookmarks, and announcements) in browser `localStorage` so it runs cleanly on Vercel with zero backend configuration required. For multi-device institutional deployments, connect a backend API and database (e.g., Supabase, PostgreSQL, or Firebase) with server-side authentication and validation.

## Tech Stack

- React 18 + Vite 6
- React Router DOM 6
- `qrcode` (real scannable QR ticket passes)
- Lucide React icons
- Custom responsive CSS (with print media styles for passes)
- Browser `localStorage` + Web Crypto SHA-256

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Deployment on Vercel

1. Push the repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com) (Vite auto-detected).
3. Build command: `npm run build` · Output directory: `dist`.
4. `vercel.json` handles SPA route rewrites on refresh.
