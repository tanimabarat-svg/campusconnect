import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CalendarDays,
  Compass,
  MapPin,
  Megaphone,
  Sparkles,
  Users
} from "lucide-react";
import { Link } from "react-router-dom";
import EventCard from "../components/EventCard";
import { useApp } from "../context/AppContext";
import {
  EVENT_CATEGORIES,
  FALLBACK_IMAGE,
  formatDate,
  isPastEvent
} from "../utils/helpers";

export default function Home() {
  const { events, registrations, notifications, user } = useApp();

  const published = events.filter((e) => e.status !== "Draft");
  const upcoming = published
    .filter((e) => !isPastEvent(e))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const featured = upcoming.find((e) => e.featured) || upcoming[0] || published[0];
  const latestNotice = notifications[0];
  const totalConfirmed = registrations.filter((r) => r.status === "Confirmed").length;

  return (
    <div className="page">
      {latestNotice && (
        <div className="announcement-strip">
          <span className="announcement-pill">
            <Megaphone size={13} /> UPDATE
          </span>
          <p>
            <strong>{latestNotice.title}:</strong> {latestNotice.message}
          </p>
          {latestNotice.eventId && (
            <Link to={`/events/${latestNotice.eventId}`} className="text-link">
              View <ArrowUpRight size={14} />
            </Link>
          )}
        </div>
      )}

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <Sparkles size={14} /> YOUR CAMPUS, MORE CONNECTED
          </span>
          <h1>
            Make every campus moment <span>count.</span>
          </h1>
          <p>
            Discover upcoming fests, workshops, and club meetups. Reserve your spot in
            seconds, get a scannable QR ticket pass, and keep your whole semester organized.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/events">
              Explore events <ArrowRight size={17} />
            </Link>
            <Link
              className="btn btn-outline"
              to={user ? (user.role === "admin" ? "/admin" : "/dashboard") : "/login"}
            >
              {user
                ? user.role === "admin"
                  ? "Admin console"
                  : "Student dashboard"
                : "Sign in"}
            </Link>
          </div>
          <div className="hero-proof">
            <div className="avatar-stack">
              <i>A</i>
              <i>M</i>
              <i>J</i>
              <i>+</i>
            </div>
            <span>
              <strong>{published.length} live events</strong> · {totalConfirmed} confirmed
              registrations this term
            </span>
          </div>
        </div>

        <div className="hero-art">
          <img
            src={featured?.image || FALLBACK_IMAGE}
            alt={featured ? featured.title : "Students attending a campus gathering"}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
          />
          {featured && (
            <Link to={`/events/${featured.id}`} className="floating-note">
              <span className="note-icon">
                <CalendarCheck size={18} />
              </span>
              <div>
                <small className="note-eyebrow">SPOTLIGHT</small>
                <strong>{featured.title}</strong>
                <small>
                  {formatDate(featured.date)} · {featured.venue}
                </small>
              </div>
            </Link>
          )}
          <div className="hero-orbit" />
        </div>
      </section>

      <section className="category-browse">
        <span className="eyebrow">BROWSE BY INTEREST</span>
        <div className="category-chip-row">
          {EVENT_CATEGORIES.map((cat) => {
            const count = published.filter((e) => e.category === cat).length;
            return (
              <Link
                key={cat}
                to={`/events?category=${encodeURIComponent(cat)}`}
                className="category-tile"
              >
                <strong>{cat}</strong>
                <span>
                  {count} {count === 1 ? "event" : "events"}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="benefits">
        <div>
          <span className="benefit-icon">
            <Compass />
          </span>
          <div>
            <strong>Instant discovery</strong>
            <p>Filter by interest, date, availability, or saved bookmarks.</p>
          </div>
        </div>
        <div>
          <span className="benefit-icon purple">
            <Users />
          </span>
          <div>
            <strong>Smart waitlists</strong>
            <p>Seats auto-promote from the waitlist when spots open up.</p>
          </div>
        </div>
        <div>
          <span className="benefit-icon green">
            <CalendarCheck />
          </span>
          <div>
            <strong>QR passes &amp; check-in</strong>
            <p>Download calendar invites and scan tickets right at entry.</p>
          </div>
        </div>
      </section>

      {featured && (
        <section className="spotlight-card">
          <div className="spotlight-media">
            <img
              src={featured.image || FALLBACK_IMAGE}
              alt={featured.title}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
            />
          </div>
          <div className="spotlight-body">
            <span className="eyebrow">
              <Sparkles size={13} /> FEATURED EVENT
            </span>
            <h2>{featured.title}</h2>
            <p>{featured.description}</p>
            <div className="spotlight-meta">
              <span>
                <CalendarDays size={14} /> {formatDate(featured.date)} · {featured.time}
              </span>
              <span>
                <MapPin size={14} /> {featured.venue}
              </span>
            </div>
            <div className="hero-actions">
              <Link className="btn btn-primary" to={`/events/${featured.id}`}>
                Reserve your spot <ArrowRight size={16} />
              </Link>
              <Link className="btn btn-light" to="/events">
                View full calendar
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">DON'T MISS OUT</span>
            <h2>Coming up on campus</h2>
            <p>Good things are happening. Be part of them.</p>
          </div>
          <Link to="/events" className="text-link">
            View all {upcoming.length} upcoming <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="event-grid">
          {upcoming.slice(0, 3).map((event) => (
            <EventCard key={event.id} event={event} compact />
          ))}
        </div>
      </section>
    </div>
  );
}
