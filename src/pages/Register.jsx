import {
  ArrowLeft,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  MapPin,
  Ticket
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { downloadICS, formatDate, isPastEvent } from "../utils/helpers";

export default function Register() {
  const { eventId } = useParams();
  const { events, registrations, user, register, openTicket, notify } = useApp();
  const event = events.find((e) => e.id === eventId);

  const [form, setForm] = useState({
    studentName: user?.name || "",
    email: user?.email || "",
    studentId: user?.studentId || "",
    phone: user?.phone || "",
    department: user?.department || "",
    year: user?.year || "1st Year",
    notes: ""
  });
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null);

  if (!event) {
    return (
      <div className="page">
        <div className="empty-state">
          <h2>Event not found</h2>
          <Link className="btn btn-primary" to="/events">
            Browse events
          </Link>
        </div>
      </div>
    );
  }

  const confirmedCount = registrations.filter(
    (r) => r.eventId === event.id && r.status === "Confirmed"
  ).length;
  const seatsLeft = Math.max(0, Number(event.capacity) - confirmedCount);
  const past = isPastEvent(event);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    setError("");
    const result = register(event.id, form);
    if (!result.ok) setError(result.message);
    else setCreated(result);
  };

  if (created) {
    const reg = created.registration;
    return (
      <div className="page">
        <div className="success-card">
          <span className={`success-icon ${created.waitlisted ? "warn" : ""}`}>
            {created.waitlisted ? <Clock size={32} /> : <CheckCircle2 size={34} />}
          </span>
          <span className="eyebrow">
            {created.waitlisted ? "WAITLIST CONFIRMED" : "YOU'RE ON THE LIST"}
          </span>
          <h1>{created.waitlisted ? "Added to waitlist" : "You're registered!"}</h1>
          <p>
            {created.waitlisted ? (
              <>
                All seats for <strong>{event.title}</strong> are currently filled. You're
                on the waitlist and will be auto-promoted if a spot opens.
              </>
            ) : (
              <>
                Your seat for <strong>{event.title}</strong> is confirmed. Ticket code:{" "}
                <strong className="mono">{reg.ticketCode}</strong>.
              </>
            )}
          </p>
          <div className="success-actions">
            {!created.waitlisted && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openTicket(reg.id)}
              >
                <Ticket size={16} /> Open QR pass
              </button>
            )}
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                downloadICS(event);
                notify("Calendar invite (.ics) downloaded.");
              }}
            >
              <CalendarPlus size={16} /> Add to calendar
            </button>
            <Link className="btn btn-light" to="/my-registrations">
              View my tickets
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <Link to={`/events/${event.id}`} className="back-link">
        <ArrowLeft size={16} /> Back to event
      </Link>

      <div className="register-layout">
        <div className="form-card">
          <span className="eyebrow">
            {seatsLeft > 0 ? "ONE QUICK STEP" : "JOIN WAITLIST"}
          </span>
          <h1>
            {seatsLeft > 0 ? `Register for ${event.title}` : `Waitlist for ${event.title}`}
          </h1>
          <p className="muted">
            {past
              ? "Registration is closed because this event has already ended."
              : seatsLeft > 0
              ? "Fill in your attendee details to reserve your seat and generate a QR ticket."
              : "This event is at full capacity. Join the waitlist to get notified automatically if a spot opens."}
          </p>

          {error && <div className="alert error">{error}</div>}

          <form onSubmit={submit} className="event-form">
            <div className="form-grid">
              <label className="field full">
                Full name *
                <input
                  required
                  name="studentName"
                  value={form.studentName}
                  onChange={update}
                  placeholder="Your full name"
                />
              </label>

              <label className="field full">
                College email *
                <input
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={update}
                  placeholder="you@college.edu"
                />
              </label>

              <label className="field">
                Student / Staff ID
                <input
                  name="studentId"
                  value={form.studentId}
                  onChange={update}
                  placeholder="e.g. CC2025-1042"
                />
              </label>

              <label className="field">
                Phone number
                <input
                  name="phone"
                  value={form.phone}
                  onChange={update}
                  placeholder="+1 (555) 123-4567"
                />
              </label>

              <label className="field">
                Department *
                <input
                  required
                  name="department"
                  value={form.department}
                  onChange={update}
                  placeholder="e.g. Computer Science"
                />
              </label>

              <label className="field">
                Academic year
                <select name="year" value={form.year} onChange={update}>
                  {[
                    "1st Year",
                    "2nd Year",
                    "3rd Year",
                    "4th Year",
                    "Postgraduate",
                    "Staff"
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>

              <label className="field full">
                Dietary / accessibility notes (optional)
                <textarea
                  rows="2"
                  name="notes"
                  value={form.notes}
                  onChange={update}
                  placeholder="Anything organizers should know?"
                />
              </label>
            </div>

            <button
              className={`btn btn-wide ${seatsLeft > 0 ? "btn-primary" : "btn-warning"}`}
              type="submit"
              disabled={past || event.status === "Draft"}
            >
              {past
                ? "Registration closed"
                : seatsLeft > 0
                ? "Confirm registration & generate pass →"
                : "Join waitlist →"}
            </button>
            <p className="fine-print">
              By registering, you agree to follow campus event guidelines.
            </p>
          </form>
        </div>

        <aside className="register-summary">
          <img src={event.image} alt={event.title} className="summary-cover" />
          <span className="category-pill inline">{event.category}</span>
          <h3>{event.title}</h3>
          <div className="summary-meta">
            <p>
              <CalendarDays size={14} /> {formatDate(event.date)} · {event.time}
            </p>
            <p>
              <MapPin size={14} /> {event.venue}
            </p>
          </div>
          <div className="summary-seats">
            <strong>{seatsLeft > 0 ? `${seatsLeft} seats left` : "Event full"}</strong>
            <span>
              {confirmedCount}/{event.capacity} registered
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
