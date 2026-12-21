# Project Report: Campus Event Management System

**Project name:** CampusConnect  
**Technology:** React.js, JavaScript ES6, React Router, CSS, Local Storage, Vite  
**Project type:** Front-end capstone project

## 1. Introduction

CampusConnect is a web-based campus event management application. It provides a central place where college students can explore upcoming events, view event information, register for events, and monitor their registrations. Administrators can manage the event catalogue through an admin dashboard.

## 2. Objectives

- Make campus event information easy to discover.
- Allow students to register for events through a simple interface.
- Let students review and cancel their own registrations.
- Give administrators tools to create, update, and delete events.
- Demonstrate React components, hooks, routing, lazy loading, responsive design, and browser storage.

## 3. Modules implemented

1. **Home Page:** introductory hero section, featured events and navigation.
2. **Student Dashboard:** summary cards for registrations, upcoming events and saved activity.
3. **All Events:** searchable and filterable event listing.
4. **Event Details:** description, venue, date, time, category, capacity and registration action.
5. **Student Registration:** registration form with required-field validation.
6. **My Registrations:** list of the signed-in demo student's registrations with cancellation option.
7. **Admin Dashboard:** event and registration summary with management controls.
8. **Add/Edit/Delete Events:** event form for creating and updating records, plus delete confirmation.

## 4. Technical implementation

### React components and Hooks

The UI is split into reusable components such as `Navbar`, `EventCard`, `StatCard`, and `EventForm`. React Hooks (`useState`, `useEffect`, `useMemo`, and `useContext`) manage component state, derived lists, persistence, and shared application data.

### React Router

`react-router-dom` provides client-side navigation for `/`, `/dashboard`, `/events`, `/events/:eventId`, `/register/:eventId`, `/my-registrations`, and `/admin`.

### Lazy Loading using React.lazy() and Suspense

Page components are loaded dynamically in `src/App.jsx` with `React.lazy()`. The routes are wrapped in `Suspense` and a loading fallback. This allows the browser to download a page's JavaScript chunk when that route is visited instead of loading every page component in the initial bundle. This can reduce the initial JavaScript payload and improve perceived loading performance.

Example:

```jsx
const Home = lazy(() => import("./pages/Home"));
const Events = lazy(() => import("./pages/Events"));

<Suspense fallback={<PageLoader />}>
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/events" element={<Events />} />
  </Routes>
</Suspense>
```

### Local Storage

The application stores events and registration data in browser Local Storage. Data remains available after a page refresh in the same browser. This is suitable for a self-contained academic demo, but it does not synchronize data between users or devices.

### Search and filtering

The All Events page supports text search across event title, venue and description, plus category and event status filters.

### Responsive UI

CSS media queries and flexible grid layouts adapt the navigation, cards, forms and dashboard to mobile, tablet and desktop widths.

## 5. Data model

**Event:** `id`, `title`, `category`, `date`, `time`, `venue`, `description`, `capacity`, `image`, `organizer`.

**Registration:** `id`, `eventId`, `studentName`, `email`, `department`, `year`, `registeredAt`, `status`.

## 6. Testing checklist

- [ ] Home page loads and navigation links work.
- [ ] Events can be searched by title/venue.
- [ ] Category and status filters work together.
- [ ] Event details show the correct event.
- [ ] Student can submit a valid registration.
- [ ] Duplicate registrations are prevented.
- [ ] My Registrations shows the student's registrations.
- [ ] Student can cancel a registration.
- [ ] Admin can add, edit and delete events.
- [ ] Data remains after browser refresh.
- [ ] Routes load correctly on direct navigation.
- [ ] Layout works on mobile and desktop.
- [ ] `npm run build` completes successfully.

## 7. Screenshots

The ZIP contains illustrative interface preview images in `public/screenshots/` for report layout/reference. After running the project, replace or supplement these with screenshots captured from your own running or deployed application to provide authentic submission evidence.

- `home-preview.svg` — Home page preview
- `events-preview.svg` — Events listing preview
- `admin-preview.svg` — Admin dashboard preview

## 8. Limitations and future scope

- Local Storage is browser-specific and is not a shared database.
- Demo role switching is not secure authentication.
- Production use should add server-side authentication, role-based authorization, database storage, server validation, email confirmations, and audit logs.
- Optional future additions include QR-code check-in, attendance tracking, event feedback, calendar export, and analytics.

## 9. Deployment and submission

1. Upload the source folder to GitHub.
2. Import the repository into Vercel.
3. Deploy using `npm run build` and the `dist` output directory.
4. Verify direct route refreshes on the deployed URL.
5. Add the final GitHub and Vercel URLs to the submission form.

**GitHub repository URL:** __________________________________

**Live Vercel URL:** _________________________________________
