import {
  Bookmark,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  MapPin,
  RotateCcw,
  Search,
  Ticket,
  XCircle
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import EventCard from "../components/EventCard";
import { useApp } from "../context/AppContext";
import { downloadICS, formatDate, isPastEvent } from "../utils/helpers";

export default function MyRegistrations() {
  const {
    registrations,
    events,
    user,
    savedIds,
    cancelRegistration,
    openTicket,
    confirm,
    notify
  } = useApp();

  const [tab, setTab] = useState("All");
  const [query, setQuery] = useState("");
  const [section, setSection] = useState("tickets");

  const mine = useMemo(() => {
    if (!user) return [];
    return registrations
      .filter((r) => r.email.toLowerCase() === user.email.toLowerCase())
      .sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));
  }, [registrations, user]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mine.filter((r) => {
      const event = events.find((e) => e.id === r.eventId);
      if (!event) return false;
      const matchesTab =
        tab === "All" ||
        (tab === "Checked In" && r.checkedIn) ||
        r.status === tab;
      const matchesQuery =
        !q ||
        event.title.toLowerCase().includes(q) ||
        (r.ticketCode || "").toLowerCase().includes(q) ||
        event.venue.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [mine, events, tab, query]);

  const savedEvents = useMemo(
    () => events.filter((e) => savedIds.includes(e.id) && e.status !== "Draft"),
    [events, savedIds]
  );

  const handleCancel = async (reg, eventTitle) => {
    const ok = await confirm({
      title: `Cancel "${eventTitle}"?`,
      message:
        reg.status === "Confirmed"
          ? "Your seat will be released and automatically offered to the next person on the waitlist."
          : "You will be removed from the waitlist for this event.",
      confirmLabel: "Cancel registration"
    });
    if (ok) cancelRegistration(reg.id);
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR EVENT JOURNEY</span>
          <h1>My tickets &amp; saved</h1>
          <p>Access QR passes, download calendar invites, and manage your plans.</p>
        </div>
        <Link to="/events" className="btn btn-primary">
          Find an event <span>→</span>
        </Link>
      </div>

      <div className="section-switch-tabs">
        <button
          type="button"
          className={section === "tickets" ? "active" : ""}
          onClick={() => setSection("tickets")}
        >
          <Ticket size={15} /> Registrations ({mine.length})
        </button>
        <button
          type="button"
          className={section === "saved" ? "active" : ""}
          onClick={() => setSection("saved")}
        >
          <Bookmark size={15} /> Saved events ({savedEvents.length})
        </button>
      </div>

      {section === "saved" ? (
        savedEvents.length ? (
          <div className="event-grid">
            {savedEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span>
              <Bookmark size={28} />
            </span>
            <h3>No saved events yet</h3>
            <p>Bookmark events you're interested in to keep them handy here.</p>
            <Link to="/events" className="btn btn-primary">
              Browse events
            </Link>
          </div>
        )
      ) : (
        <>
          <div className="filter-subbar">
            <div className="pill-tabs">
              {["All", "Confirmed", "Waitlisted", "Checked In", "Cancelled"].map((label) => (
                <button
                  type="button"
                  key={label}
                  className={`pill-tab ${tab === label ? "active" : ""}`}
                  onClick={() => setTab(label)}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="search-box compact-search">
              <Search size={15} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title or ticket code..."
              />
            </label>
          </div>

          {!filtered.length ? (
            <div className="empty-state">
              <span>✦</span>
              <h3>{mine.length ? "No matching tickets" : "Your next memory starts here."}</h3>
              <p>
                {mine.length
                  ? "Try switching status tabs or clearing your search."
                  : "You haven't registered for any events yet."}
              </p>
              <Link to="/events" className="btn btn-primary">
                Explore events
              </Link>
            </div>
          ) : (
            <div className="registration-list">
              {filtered.map((r) => {
                const event = events.find((e) => e.id === r.eventId);
                if (!event) return null;
                const past = isPastEvent(event);
                return (
                  <article className="registration-item" key={r.id}>
                    <div
                      className="registration-thumb"
                      style={{ backgroundImage: `url("${event.image}")` }}
                    />
                    <div className="registration-info">
                      <div className="reg-badges">
                        <span
                          className={`status-pill ${
                            r.checkedIn
                              ? "checkedin"
                              : r.status === "Confirmed"
                              ? "confirmed"
                              : r.status === "Waitlisted"
                              ? "waitlisted"
                              : "cancelled"
                          }`}
                        >
                          {r.checkedIn ? (
                            <>
                              <CheckCircle2 size={11} /> Checked In
                            </>
                          ) : (
                            r.status
                          )}
                        </span>
                        <span className="ticket-code-pill mono">{r.ticketCode}</span>
                        {past && <span className="muted-tag">Past event</span>}
                      </div>
                      <h3>
                        <Link to={`/events/${event.id}`}>{event.title}</Link>
                      </h3>
                      <p>
                        <CalendarDays size={13} /> {formatDate(event.date)} · {event.time}
                      </p>
                      <p>
                        <MapPin size={13} /> {event.venue}
                      </p>
                    </div>
                    <div className="registration-actions">
                      {r.status !== "Cancelled" && (
                        <button
                          type="button"
                          className="btn btn-primary btn-small"
                          onClick={() => openTicket(r.id)}
                        >
                          <Ticket size={14} /> QR Pass
                        </button>
                      )}
                      {r.status !== "Cancelled" && !past && (
                        <button
                          type="button"
                          className="btn btn-light btn-small"
                          onClick={() => {
                            downloadICS(event);
                            notify("Calendar invite (.ics) downloaded.");
                          }}
                        >
                          <CalendarPlus size={14} /> .ics
                        </button>
                      )}
                      {r.status !== "Cancelled" && !past && (
                        <button
                          type="button"
                          className="cancel-link"
                          onClick={() => handleCancel(r, event.title)}
                        >
                          <XCircle size={14} /> Cancel
                        </button>
                      )}
                      {r.status === "Cancelled" && !past && (
                        <Link
                          className="btn btn-outline btn-small"
                          to={`/register/${event.id}`}
                        >
                          <RotateCcw size={13} /> Re-register
                        </Link>
                      )}
                      {past && (
                        <Link className="text-link" to={`/events/${event.id}`}>
                          Leave review →
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
