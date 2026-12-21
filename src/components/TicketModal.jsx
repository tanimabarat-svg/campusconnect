import { CalendarPlus, CheckCircle2, Clock3, MapPin, Printer, Ticket, X } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { downloadICS, formatLongDate } from "../utils/helpers";

export default function TicketModal() {
  const { activeTicket, events, closeTicket, notify } = useApp();
  const [qrUrl, setQrUrl] = useState("");

  const event = activeTicket ? events.find((e) => e.id === activeTicket.eventId) : null;

  useEffect(() => {
    if (!activeTicket) {
      setQrUrl("");
      return;
    }
    const payload = JSON.stringify({
      code: activeTicket.ticketCode,
      event: activeTicket.eventId,
      name: activeTicket.studentName,
      email: activeTicket.email
    });
    QRCode.toDataURL(payload, {
      width: 220,
      margin: 1,
      color: { dark: "#20243a", light: "#ffffff" }
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(""));
  }, [activeTicket]);

  useEffect(() => {
    if (!activeTicket) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeTicket();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeTicket, closeTicket]);

  if (!activeTicket || !event) return null;

  return (
    <div
      className="modal-backdrop ticket-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-title"
      onClick={closeTicket}
    >
      <div className="modal-card ticket-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close no-print"
          onClick={closeTicket}
          aria-label="Close ticket"
        >
          <X size={18} />
        </button>

        <div className="ticket-header">
          <span className="ticket-brand">
            <Ticket size={16} /> CampusConnect Digital Pass
          </span>
          <span
            className={`status-pill ${
              activeTicket.checkedIn
                ? "checkedin"
                : activeTicket.status === "Confirmed"
                ? "confirmed"
                : "waitlisted"
            }`}
          >
            {activeTicket.checkedIn ? "Checked In" : activeTicket.status}
          </span>
        </div>

        <h3 id="ticket-title">{event.title}</h3>
        <p className="ticket-subtitle">{event.organizer || "Campus Committee"}</p>

        <div className="ticket-meta-grid">
          <div>
            <small>Attendee</small>
            <strong>{activeTicket.studentName}</strong>
            <span>{activeTicket.department || activeTicket.email}</span>
          </div>
          <div>
            <small>Ticket Code</small>
            <strong className="mono">{activeTicket.ticketCode}</strong>
            <span>{activeTicket.studentId || activeTicket.year}</span>
          </div>
          <div>
            <small>Date &amp; Time</small>
            <strong>{formatLongDate(event.date)}</strong>
            <span>
              <Clock3 size={12} /> {event.time || "TBA"}
            </span>
          </div>
          <div>
            <small>Venue</small>
            <strong>{event.venue}</strong>
            <span>
              <MapPin size={12} /> Main Campus
            </span>
          </div>
        </div>

        <div className="ticket-divider">
          <span />
          <span />
        </div>

        <div className="ticket-qr-block">
          {qrUrl ? (
            <img src={qrUrl} alt={`QR code for ticket ${activeTicket.ticketCode}`} />
          ) : (
            <div className="qr-placeholder">Generating QR...</div>
          )}
          <p>
            {activeTicket.checkedIn ? (
              <span className="checked-note">
                <CheckCircle2 size={14} /> Verified at event check-in desk
              </span>
            ) : (
              "Present this QR pass at the venue entrance for quick check-in."
            )}
          </p>
        </div>

        <div className="ticket-actions no-print">
          <button
            type="button"
            className="btn btn-light"
            onClick={() => {
              downloadICS(event);
              notify("Calendar invite (.ics) downloaded.");
            }}
          >
            <CalendarPlus size={15} /> Add to calendar
          </button>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={15} /> Print pass
          </button>
        </div>
      </div>
    </div>
  );
}
