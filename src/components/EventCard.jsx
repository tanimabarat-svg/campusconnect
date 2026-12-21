import {
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  Clock3,
  MapPin,
  Star,
  Users
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import {
  FALLBACK_IMAGE,
  averageRating,
  formatDate,
  isPastEvent
} from "../utils/helpers";

export default function EventCard({ event, compact = false, layout = "grid" }) {
  const { registrations, savedIds, toggleSave, reviews, user } = useApp();
  const [imgSrc, setImgSrc] = useState(event.image || FALLBACK_IMAGE);

  const confirmedCount = registrations.filter(
    (r) => r.eventId === event.id && r.status === "Confirmed"
  ).length;
  const seatsLeft = Math.max(0, Number(event.capacity) - confirmedCount);
  const fillPct = Math.min(
    100,
    Math.round((confirmedCount / Math.max(1, Number(event.capacity))) * 100)
  );
  const past = isPastEvent(event);
  const isSaved = savedIds.includes(event.id);
  const myReg = user
    ? registrations.find(
        (r) =>
          r.eventId === event.id &&
          r.email.toLowerCase() === user.email.toLowerCase() &&
          r.status !== "Cancelled"
      )
    : null;
  const avg = averageRating(reviews.filter((r) => r.eventId === event.id));

  let statusBadge = null;
  if (event.status === "Draft") {
    statusBadge = <span className="card-status draft">Draft</span>;
  } else if (myReg) {
    statusBadge = (
      <span className={`card-status ${myReg.status === "Confirmed" ? "registered" : "waitlist"}`}>
        {myReg.status === "Confirmed" ? "Registered" : "Waitlisted"}
      </span>
    );
  } else if (past) {
    statusBadge = <span className="card-status past">Ended</span>;
  } else if (seatsLeft === 0) {
    statusBadge = <span className="card-status full">Waitlist open</span>;
  } else if (seatsLeft <= Math.max(3, Math.ceil(event.capacity * 0.15))) {
    statusBadge = <span className="card-status low">{seatsLeft} left</span>;
  }

  return (
    <article
      className={`event-card ${compact ? "compact-card" : ""} ${
        layout === "list" ? "list-card" : ""
      }`}
    >
      <div className="event-image-wrap">
        <img
          src={imgSrc}
          alt={event.title}
          loading="lazy"
          onError={() => setImgSrc(FALLBACK_IMAGE)}
        />
        <span className="category-pill">{event.category}</span>
        {statusBadge}
        <button
          type="button"
          className={`bookmark-btn ${isSaved ? "saved" : ""}`}
          onClick={(e) => {
            e.preventDefault();
            toggleSave(event.id);
          }}
          aria-label={isSaved ? `Remove ${event.title} from saved` : `Save ${event.title}`}
          title={isSaved ? "Saved" : "Save event"}
        >
          <Bookmark size={15} fill={isSaved ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="event-content">
        <div className="event-meta-top">
          <span className="event-date">
            <CalendarDays size={13} /> {formatDate(event.date)}
          </span>
          {event.time && (
            <span className="event-time">
              <Clock3 size={13} /> {event.time}
            </span>
          )}
          {avg && (
            <span className="event-rating">
              <Star size={12} fill="currentColor" /> {avg}
            </span>
          )}
        </div>

        <h3>
          <Link to={`/events/${event.id}`}>{event.title}</Link>
        </h3>
        <p className="event-venue">
          <MapPin size={13} /> {event.venue}
        </p>
        {!compact && <p className="event-description">{event.description}</p>}

        {!compact && (
          <div className="card-capacity">
            <div className="mini-track">
              <span
                className={seatsLeft === 0 ? "full" : fillPct >= 80 ? "low" : ""}
                style={{ width: `${fillPct}%` }}
              />
            </div>
            <small>
              <Users size={12} /> {confirmedCount}/{event.capacity} seats filled
            </small>
          </div>
        )}

        <div className="event-card-foot">
          <Link className="text-link" to={`/events/${event.id}`}>
            {myReg ? "View pass & details" : past ? "View recap" : "View event"}{" "}
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
