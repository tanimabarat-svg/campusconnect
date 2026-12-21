import {
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Compass,
  MapPin,
  Ticket
} from "lucide-react";
import { Link } from "react-router-dom";
import EventCard from "../components/EventCard";
import StatCard from "../components/StatCard";
import { useApp } from "../context/AppContext";
import { daysUntil, formatDate, isPastEvent } from "../utils/helpers";

export default function StudentDashboard() {
  const { events, registrations, user, savedIds, openTicket } = useApp();

  const mine = registrations.filter(
    (r) => r.email.toLowerCase() === (user?.email || "").toLowerCase()
  );
  const active = mine.filter((r) => r.status === "Confirmed");
  const attended = mine.filter((r) => r.checkedIn);
  const upcomingEvents = events
    .filter((e) => e.status !== "Draft" && !isPastEvent(e))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const nextReg = active
    .map((r) => ({ reg: r, event: events.find((e) => e.id === r.eventId) }))
    .filter((pair) => pair.event && !isPastEvent(pair.event))
    .sort((a, b) => new Date(a.event.date) - new Date(b.event.date))[0];

  const savedEvents = events.filter(
    (e) => savedIds.includes(e.id) && e.status !== "Draft"
  );

  const recommended = upcomingEvents
    .filter((e) => !active.some((r) => r.eventId === e.id))
    .slice(0, 3);

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">STUDENT SPACE</span>
          <h1>
            Hey, {(user?.name || "Student").split(" ")[0]} <span className="wave">✦</span>
          </h1>
          <p>
            {user?.department || "Campus member"} · {user?.year || "Welcome back"}
          </p>
        </div>
        <Link className="btn btn-primary" to="/events">
          <Compass size={16} /> Discover events
        </Link>
      </div>

      <div className="stats-grid four">
        <StatCard
          icon={CalendarDays}
          label="Confirmed spots"
          value={active.length}
          hint={`${mine.length} total records`}
        />
        <StatCard
          icon={CheckCircle2}
          label="Attended"
          value={attended.length}
          tone="green"
          hint="Checked in at venue"
        />
        <StatCard
          icon={Bookmark}
          label="Saved events"
          value={savedEvents.length}
          tone="purple"
          hint="Bookmarked for later"
        />
        <StatCard
          icon={Clock3}
          label="Open upcoming"
          value={upcomingEvents.length}
          tone="amber"
          hint="Accepting sign-ups"
        />
      </div>

      {nextReg && (
        <div className="next-event-banner">
          <div className="next-event-info">
            <span className="eyebrow">YOUR NEXT EVENT</span>
            <h2>{nextReg.event.title}</h2>
            <p>
              <CalendarDays size={14} /> {formatDate(nextReg.event.date)} ·{" "}
              {nextReg.event.time} &nbsp;|&nbsp; <MapPin size={14} />{" "}
              {nextReg.event.venue}
            </p>
            <small className="countdown-inline">
              {daysUntil(nextReg.event.date) === 0
                ? "Happening today!"
                : `In ${daysUntil(nextReg.event.date)} days`}{" "}
              · Ticket <strong className="mono">{nextReg.reg.ticketCode}</strong>
            </small>
          </div>
          <div className="next-event-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openTicket(nextReg.reg.id)}
            >
              <Ticket size={16} /> Open QR pass
            </button>
            <Link className="btn btn-outline" to={`/events/${nextReg.event.id}`}>
              Event details
            </Link>
          </div>
        </div>
      )}

      {savedEvents.length > 0 && (
        <section className="section-block">
          <div className="section-heading">
            <div>
              <h2>Saved for later</h2>
              <p>Events you bookmarked so you don't miss them.</p>
            </div>
            <Link className="text-link" to="/events?filter=saved">
              Manage saved <span>→</span>
            </Link>
          </div>
          <div className="event-grid">
            {savedEvents.slice(0, 3).map((event) => (
              <EventCard key={event.id} event={event} compact />
            ))}
          </div>
        </section>
      )}

      <section className="section-block">
        <div className="section-heading">
          <div>
            <h2>Picked for you</h2>
            <p>Upcoming campus events you haven't registered for yet.</p>
          </div>
          <Link className="text-link" to="/events">
            See all <span>→</span>
          </Link>
        </div>
        {recommended.length ? (
          <div className="event-grid">
            {recommended.map((event) => (
              <EventCard key={event.id} event={event} compact />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>You're registered for every upcoming event!</h3>
            <p>Check your tickets or explore past event recaps.</p>
            <Link to="/my-registrations" className="btn btn-primary">
              View my tickets
            </Link>
          </div>
        )}
      </section>

      <div className="dashboard-callout">
        <div>
          <span className="eyebrow">YOUR PLANS, ALL IN ONE PLACE</span>
          <h2>Manage your profile &amp; passes</h2>
          <p>Update your department details, notification preferences, or print QR tickets.</p>
        </div>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/my-registrations">
            My tickets →
          </Link>
          <Link className="btn btn-outline" to="/profile">
            Edit profile
          </Link>
        </div>
      </div>
    </div>
  );
}
