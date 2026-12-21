import {
  ArrowLeft,
  Bookmark,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  Share2,
  Star,
  Ticket,
  Trash2,
  Users
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import {
  FALLBACK_IMAGE,
  averageRating,
  daysUntil,
  downloadICS,
  formatDate,
  formatDateTime,
  formatLongDate,
  isPastEvent
} from "../utils/helpers";

export default function EventDetails() {
  const { eventId } = useParams();
  const {
    events,
    registrations,
    user,
    role,
    savedIds,
    toggleSave,
    reviews,
    addReview,
    deleteReview,
    openTicket,
    cancelRegistration,
    confirm,
    notify
  } = useApp();

  const [imgSrc, setImgSrc] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");

  const event = events.find((item) => item.id === eventId);
  if (!event) {
    return (
      <div className="page">
        <div className="empty-state">
          <h2>Event not found</h2>
          <p>This event may have been removed or moved.</p>
          <Link className="btn btn-primary" to="/events">
            Back to events
          </Link>
        </div>
      </div>
    );
  }

  const eventRegs = registrations.filter((r) => r.eventId === event.id);
  const confirmedCount = eventRegs.filter((r) => r.status === "Confirmed").length;
  const waitlistCount = eventRegs.filter((r) => r.status === "Waitlisted").length;
  const seats = Math.max(0, Number(event.capacity) - confirmedCount);
  const fillPct = Math.min(100, (confirmedCount / Math.max(1, Number(event.capacity))) * 100);
  const past = isPastEvent(event);
  const days = daysUntil(event.date);
  const isSaved = savedIds.includes(event.id);

  const myReg = user
    ? eventRegs.find(
        (r) =>
          r.email.toLowerCase() === user.email.toLowerCase() &&
          r.status !== "Cancelled"
      )
    : null;

  const eventReviews = reviews
    .filter((r) => r.eventId === event.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const avg = averageRating(eventReviews);

  const shareLink = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: event.title, text: event.description, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      notify("Event link copied to clipboard!");
    } catch {
      notify("Share cancelled.", "info");
    }
  };

  const handleCancel = async () => {
    const ok = await confirm({
      title: "Cancel registration?",
      message:
        "If someone is on the waitlist, your seat will automatically be offered to them.",
      confirmLabel: "Cancel my spot"
    });
    if (ok && myReg) cancelRegistration(myReg.id);
  };

  const submitReview = (e) => {
    e.preventDefault();
    setReviewError("");
    const res = addReview(event.id, { rating, comment });
    if (!res.ok) setReviewError(res.message);
    else setComment("");
  };

  return (
    <div className="page">
      <div className="detail-topbar">
        <Link to="/events" className="back-link">
          <ArrowLeft size={16} /> Back to all events
        </Link>
        <div className="detail-top-actions">
          <button
            type="button"
            className={`btn btn-light btn-small ${isSaved ? "saved-btn" : ""}`}
            onClick={() => toggleSave(event.id)}
          >
            <Bookmark size={14} fill={isSaved ? "currentColor" : "none"} />
            {isSaved ? "Saved" : "Save"}
          </button>
          <button type="button" className="btn btn-light btn-small" onClick={shareLink}>
            <Share2 size={14} /> Share
          </button>
          <button
            type="button"
            className="btn btn-light btn-small"
            onClick={() => {
              downloadICS(event);
              notify("Calendar invite (.ics) downloaded.");
            }}
          >
            <CalendarPlus size={14} /> Add to calendar
          </button>
        </div>
      </div>

      <div className="detail-layout">
        <div className="detail-main">
          <div className="detail-cover-wrap">
            <img
              src={imgSrc || event.image || FALLBACK_IMAGE}
              alt={event.title}
              onError={() => setImgSrc(FALLBACK_IMAGE)}
            />
            <span className="category-pill">{event.category}</span>
            {event.status === "Draft" && <span className="card-status draft">Draft</span>}
            {past && <span className="card-status past">Event Ended</span>}
          </div>

          <div className="detail-eyebrow-row">
            <span className="eyebrow">EVENT DETAILS</span>
            {!past && days !== null && days >= 0 && (
              <span className="countdown-chip">
                {days === 0 ? "Happening today" : days === 1 ? "Tomorrow" : `In ${days} days`}
              </span>
            )}
            {avg && (
              <span className="rating-chip">
                <Star size={13} fill="currentColor" /> {avg} ({eventReviews.length})
              </span>
            )}
          </div>

          <h1>{event.title}</h1>
          <p className="detail-description">{event.description}</p>

          {event.tags && event.tags.length > 0 && (
            <div className="tag-row">
              {event.tags.map((tag) => (
                <span className="tag-pill" key={tag}>
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="detail-info-grid">
            <div>
              <CalendarDays />
              <span>
                <small>Date</small>
                <strong>{formatLongDate(event.date)}</strong>
              </span>
            </div>
            <div>
              <Clock3 />
              <span>
                <small>Time</small>
                <strong>{event.time || "Time to be announced"}</strong>
              </span>
            </div>
            <div>
              <MapPin />
              <span>
                <small>Venue</small>
                <strong>{event.venue}</strong>
              </span>
            </div>
            <div>
              <Users />
              <span>
                <small>Organizer</small>
                <strong>{event.organizer || "Campus team"}</strong>
              </span>
            </div>
            {event.registrationDeadline && (
              <div>
                <CalendarPlus />
                <span>
                  <small>Registration deadline</small>
                  <strong>{formatDate(event.registrationDeadline)}</strong>
                </span>
              </div>
            )}
            {event.contactEmail && (
              <div>
                <Mail />
                <span>
                  <small>Contact</small>
                  <a href={`mailto:${event.contactEmail}`} className="text-link">
                    {event.contactEmail}
                  </a>
                </span>
              </div>
            )}
          </div>

          {event.agenda && event.agenda.length > 0 && (
            <section className="detail-section">
              <h2>Event schedule</h2>
              <div className="agenda-timeline">
                {event.agenda.map((item, idx) => (
                  <div className="agenda-item" key={idx}>
                    <span className="agenda-time">{item.time || `Part ${idx + 1}`}</span>
                    <span className="agenda-dot" />
                    <strong>{item.title}</strong>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="detail-section reviews-section">
            <div className="reviews-head">
              <h2>
                Community feedback{" "}
                {eventReviews.length > 0 && (
                  <span className="muted-count">({eventReviews.length})</span>
                )}
              </h2>
              {avg && (
                <span className="rating-chip">
                  <Star size={14} fill="currentColor" /> {avg} average
                </span>
              )}
            </div>

            {user ? (
              <form className="review-form" onSubmit={submitReview}>
                <div className="star-picker" role="group" aria-label="Select rating">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      type="button"
                      key={value}
                      className={value <= rating ? "active" : ""}
                      onClick={() => setRating(value)}
                      aria-label={`${value} star${value > 1 ? "s" : ""}`}
                    >
                      <Star size={18} fill={value <= rating ? "currentColor" : "none"} />
                    </button>
                  ))}
                  <span className="star-label">{rating} / 5</span>
                </div>
                {reviewError && <div className="alert error">{reviewError}</div>}
                <textarea
                  rows="2"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share a quick thought, question, or takeaway from this event..."
                />
                <div className="review-submit-row">
                  <button type="submit" className="btn btn-primary btn-small">
                    Post feedback
                  </button>
                </div>
              </form>
            ) : (
              <p className="muted">
                <Link to="/login" className="text-link">
                  Sign in
                </Link>{" "}
                to leave a rating or review.
              </p>
            )}

            <div className="review-list">
              {eventReviews.length === 0 ? (
                <p className="empty-inline">
                  No reviews yet. Be the first to share your thoughts!
                </p>
              ) : (
                eventReviews.map((rev) => (
                  <article className="review-card" key={rev.id}>
                    <div className="review-card-head">
                      <div>
                        <strong>{rev.authorName}</strong>
                        <small>{formatDateTime(rev.createdAt)}</small>
                      </div>
                      <div className="review-card-right">
                        <span className="review-stars">
                          {"★".repeat(rev.rating)}
                          {"☆".repeat(5 - rev.rating)}
                        </span>
                        {(role === "admin" ||
                          user?.email.toLowerCase() === rev.authorEmail.toLowerCase()) && (
                          <button
                            type="button"
                            className="icon-button delete"
                            onClick={() => deleteReview(rev.id)}
                            aria-label="Delete review"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                    <p>{rev.comment}</p>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>

        <aside className="register-panel">
          <span className="eyebrow">
            {myReg
              ? myReg.status === "Confirmed"
                ? "YOU'RE GOING"
                : "WAITLISTED"
              : past
              ? "EVENT ARCHIVED"
              : seats > 0
              ? "SAVE YOUR SPOT"
              : "WAITLIST OPEN"}
          </span>
          <h2>
            {myReg
              ? myReg.status === "Confirmed"
                ? "See you there!"
                : "You're on the waitlist"
              : past
              ? "Event has ended"
              : seats > 0
              ? "Be part of it."
              : "Seats are full"}
          </h2>

          <div className="seat-meter">
            <div>
              <strong>{seats}</strong>
              <span>{seats === 1 ? "seat left" : "seats left"}</span>
            </div>
            <small>
              {confirmedCount} / {event.capacity} registered
            </small>
          </div>
          <div className="meter-track">
            <span
              className={seats === 0 ? "full" : fillPct >= 80 ? "low" : ""}
              style={{ width: `${fillPct}%` }}
            />
          </div>
          {waitlistCount > 0 && (
            <p className="waitlist-note">
              {waitlistCount} {waitlistCount === 1 ? "student" : "students"} on waitlist
            </p>
          )}

          {myReg ? (
            <div className="registered-box">
              <div className="reg-confirm-line">
                <CheckCircle2 size={16} />
                <span>
                  Ticket <strong className="mono">{myReg.ticketCode}</strong>
                </span>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-wide"
                onClick={() => openTicket(myReg.id)}
              >
                <Ticket size={16} /> View QR ticket pass
              </button>
              <button
                type="button"
                className="btn btn-light btn-wide"
                onClick={handleCancel}
              >
                Cancel registration
              </button>
            </div>
          ) : event.status === "Draft" ? (
            <button type="button" className="btn btn-disabled btn-wide" disabled>
              Draft (not published yet)
            </button>
          ) : past ? (
            <button type="button" className="btn btn-disabled btn-wide" disabled>
              Registration closed
            </button>
          ) : seats > 0 ? (
            <Link className="btn btn-primary btn-wide" to={`/register/${event.id}`}>
              Register for event <span>→</span>
            </Link>
          ) : (
            <Link className="btn btn-warning btn-wide" to={`/register/${event.id}`}>
              Join waitlist <span>→</span>
            </Link>
          )}

          <p className="fine-print">
            {seats > 0
              ? "Free admission for students. Instant QR pass issued upon confirmation."
              : "You'll be automatically promoted to Confirmed if a seat opens up."}
          </p>
        </aside>
      </div>
    </div>
  );
}
