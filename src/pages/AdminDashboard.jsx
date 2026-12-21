import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Megaphone,
  Plus,
  QrCode,
  Search,
  Trash2,
  Users,
  X,
  XCircle
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import EventForm from "../components/EventForm";
import StatCard from "../components/StatCard";
import { useApp } from "../context/AppContext";
import { downloadCSV, formatDate, formatDateTime } from "../utils/helpers";

export default function AdminDashboard() {
  const {
    events,
    registrations,
    notifications,
    addEvent,
    updateEvent,
    togglePublishEvent,
    duplicateEvent,
    deleteEvent,
    promoteFromWaitlist,
    toggleCheckIn,
    checkInByTicketCode,
    cancelRegistration,
    publishAnnouncement,
    deleteNotification,
    resetDemo,
    confirm,
    notify
  } = useApp();

  const [tab, setTab] = useState("overview");
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  // Events tab filters
  const [eventQuery, setEventQuery] = useState("");
  const [eventStatusFilter, setEventStatusFilter] = useState("All");

  // Attendees tab filters
  const [selectedEventId, setSelectedEventId] = useState("all");
  const [attendeeStatus, setAttendeeStatus] = useState("All");
  const [attendeeQuery, setAttendeeQuery] = useState("");
  const [ticketInput, setTicketInput] = useState("");
  const [scanResult, setScanResult] = useState(null);

  // Announcement form
  const [noticeForm, setNoticeForm] = useState({
    title: "",
    message: "",
    eventId: "",
    type: "announcement"
  });

  const confirmedCount = registrations.filter((r) => r.status === "Confirmed").length;
  const waitlistCount = registrations.filter((r) => r.status === "Waitlisted").length;
  const checkedInCount = registrations.filter((r) => r.checkedIn).length;
  const publishedEvents = events.filter((e) => e.status !== "Draft");
  const totalCapacity = publishedEvents.reduce((sum, e) => sum + Number(e.capacity || 0), 0);
  const fillRate = totalCapacity ? Math.round((confirmedCount / totalCapacity) * 100) : 0;

  const registrationCounts = useMemo(
    () =>
      registrations.reduce((acc, r) => {
        if (r.status === "Confirmed") acc[r.eventId] = (acc[r.eventId] || 0) + 1;
        return acc;
      }, {}),
    [registrations]
  );

  const waitlistCounts = useMemo(
    () =>
      registrations.reduce((acc, r) => {
        if (r.status === "Waitlisted") acc[r.eventId] = (acc[r.eventId] || 0) + 1;
        return acc;
      }, {}),
    [registrations]
  );

  const categoryStats = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      if (!map[e.category]) map[e.category] = { category: e.category, events: 0, seats: 0 };
      map[e.category].events += 1;
      map[e.category].seats += registrationCounts[e.id] || 0;
    });
    return Object.values(map).sort((a, b) => b.seats - a.seats || b.events - a.events);
  }, [events, registrationCounts]);

  const maxCatSeats = Math.max(1, ...categoryStats.map((c) => c.seats));

  const filteredEvents = useMemo(() => {
    const q = eventQuery.trim().toLowerCase();
    return events.filter((e) => {
      const matchesStatus =
        eventStatusFilter === "All" || (e.status || "Published") === eventStatusFilter;
      const matchesQuery =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [events, eventQuery, eventStatusFilter]);

  const filteredAttendees = useMemo(() => {
    const q = attendeeQuery.trim().toLowerCase();
    return registrations
      .filter((r) => {
        const matchesEvent = selectedEventId === "all" || r.eventId === selectedEventId;
        const matchesStatus =
          attendeeStatus === "All" ||
          (attendeeStatus === "Checked In" && r.checkedIn) ||
          r.status === attendeeStatus;
        const matchesQuery =
          !q ||
          r.studentName.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          (r.ticketCode || "").toLowerCase().includes(q) ||
          (r.department || "").toLowerCase().includes(q);
        return matchesEvent && matchesStatus && matchesQuery;
      })
      .sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));
  }, [registrations, selectedEventId, attendeeStatus, attendeeQuery]);

  const save = (data) => {
    if (editing) {
      const res = updateEvent(editing.id, data);
      if (!res.ok) return res;
    } else {
      addEvent(data);
    }
    setEditing(null);
    setShowForm(false);
    return { ok: true };
  };

  const openEdit = (event) => {
    setEditing(event);
    setShowForm(true);
    setTab("events");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteEvent = async (event) => {
    const ok = await confirm({
      title: `Delete "${event.title}"?`,
      message: "All registrations, reviews, and announcements linked to this event will also be removed.",
      confirmLabel: "Delete event"
    });
    if (ok) deleteEvent(event.id);
  };

  const handleResetDemo = async () => {
    const ok = await confirm({
      title: "Reset all demo data?",
      message: "This restores the default sample events, registrations, accounts, and announcements.",
      confirmLabel: "Reset data"
    });
    if (ok) resetDemo();
  };

  const handleExportCSV = () => {
    const rows = filteredAttendees.map((r) => {
      const ev = events.find((e) => e.id === r.eventId);
      return {
        TicketCode: r.ticketCode,
        Event: ev?.title || r.eventId,
        Date: ev?.date || "",
        Name: r.studentName,
        Email: r.email,
        StudentID: r.studentId || "",
        Department: r.department || "",
        Year: r.year || "",
        Phone: r.phone || "",
        Status: r.status,
        CheckedIn: r.checkedIn ? "Yes" : "No",
        RegisteredAt: r.registeredAt,
        Notes: r.notes || ""
      };
    });
    if (!rows.length) {
      notify("No attendees match the current filters to export.", "info");
      return;
    }
    downloadCSV("campusconnect-attendees.csv", rows);
    notify(`Exported ${rows.length} registrations to CSV.`);
  };

  const handleScanCheckIn = (e) => {
    e.preventDefault();
    const res = checkInByTicketCode(ticketInput);
    setScanResult(res);
    if (res.ok && !res.already) setTicketInput("");
  };

  const handlePublishNotice = (e) => {
    e.preventDefault();
    const res = publishAnnouncement(noticeForm);
    if (res.ok) {
      setNoticeForm({ title: "", message: "", eventId: "", type: "announcement" });
    }
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">CAMPUS OPERATIONS</span>
          <h1>Admin console</h1>
          <p>Create events, check in attendees via QR ticket codes, and publish updates.</p>
        </div>
        <div className="heading-actions">
          <button type="button" className="btn btn-light" onClick={handleResetDemo}>
            Reset demo
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
              setTab("events");
            }}
          >
            <Plus size={17} /> Add new event
          </button>
        </div>
      </div>

      <div className="stats-grid four">
        <StatCard
          icon={CalendarDays}
          label="Total events"
          value={events.length}
          hint={`${publishedEvents.length} published · ${events.length - publishedEvents.length} draft`}
        />
        <StatCard
          icon={Users}
          label="Confirmed seats"
          value={confirmedCount}
          tone="green"
          hint={`${fillRate}% of total capacity`}
        />
        <StatCard
          icon={CheckCircle2}
          label="Checked in"
          value={checkedInCount}
          tone="purple"
          hint={
            confirmedCount
              ? `${Math.round((checkedInCount / confirmedCount) * 100)}% attendance rate`
              : "No check-ins yet"
          }
        />
        <StatCard
          icon={Clock}
          label="Waitlisted"
          value={waitlistCount}
          tone="amber"
          hint="Auto-promoted on cancellation"
        />
      </div>

      <div className="admin-tabs" role="tablist">
        {[
          { id: "overview", label: "Overview & Analytics", icon: BarChart3 },
          { id: "events", label: `Manage Events (${events.length})`, icon: CalendarDays },
          { id: "attendees", label: `Attendees & Check-In (${registrations.length})`, icon: Users },
          { id: "announcements", label: `Announcements (${notifications.length})`, icon: Megaphone }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              type="button"
              key={item.id}
              role="tab"
              aria-selected={tab === item.id}
              className={tab === item.id ? "active" : ""}
              onClick={() => setTab(item.id)}
            >
              <Icon size={15} /> {item.label}
            </button>
          );
        })}
      </div>

      {tab === "overview" && (
        <div className="admin-overview-grid">
          <section className="panel-card">
            <div className="panel-head">
              <h2>Event occupancy</h2>
              <span className="muted-count">{fillRate}% overall</span>
            </div>
            <div className="occupancy-list">
              {events.map((event) => {
                const reg = registrationCounts[event.id] || 0;
                const wait = waitlistCounts[event.id] || 0;
                const pct = Math.min(100, Math.round((reg / Math.max(1, event.capacity)) * 100));
                return (
                  <div className="occupancy-row" key={event.id}>
                    <div className="occupancy-label">
                      <strong>{event.title}</strong>
                      <span>
                        {reg}/{event.capacity} ({pct}%)
                        {wait > 0 ? ` · ${wait} waitlisted` : ""}
                      </span>
                    </div>
                    <div className="meter-track">
                      <span
                        className={pct >= 100 ? "full" : pct >= 75 ? "low" : ""}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel-card">
            <div className="panel-head">
              <h2>Sign-ups by category</h2>
              <span className="muted-count">{categoryStats.length} categories</span>
            </div>
            <div className="occupancy-list">
              {categoryStats.map((cat) => (
                <div className="occupancy-row" key={cat.category}>
                  <div className="occupancy-label">
                    <strong>{cat.category}</strong>
                    <span>
                      {cat.seats} confirmed · {cat.events}{" "}
                      {cat.events === 1 ? "event" : "events"}
                    </span>
                  </div>
                  <div className="meter-track">
                    <span
                      className="cat-bar"
                      style={{ width: `${Math.round((cat.seats / maxCatSeats) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "events" && (
        <>
          {showForm && (
            <section className="form-card admin-form-card">
              <div className="form-card-heading">
                <div>
                  <span className="eyebrow">
                    {editing ? "UPDATE LISTING" : "NEW LISTING"}
                  </span>
                  <h2>{editing ? `Edit: ${editing.title}` : "Create a new event"}</h2>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => {
                    setShowForm(false);
                    setEditing(null);
                  }}
                  aria-label="Close form"
                >
                  <X />
                </button>
              </div>
              <EventForm
                initial={editing}
                confirmedCount={editing ? registrationCounts[editing.id] || 0 : 0}
                onSave={save}
                onCancel={() => {
                  setShowForm(false);
                  setEditing(null);
                }}
              />
            </section>
          )}

          <div className="filter-subbar">
            <label className="search-box compact-search wide">
              <Search size={15} />
              <input
                value={eventQuery}
                onChange={(e) => setEventQuery(e.target.value)}
                placeholder="Search events by title, category, or venue..."
              />
            </label>
            <div className="pill-tabs">
              {["All", "Published", "Draft"].map((s) => (
                <button
                  type="button"
                  key={s}
                  className={`pill-tab ${eventStatusFilter === s ? "active" : ""}`}
                  onClick={() => setEventStatusFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Occupancy</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((event) => {
                  const reg = registrationCounts[event.id] || 0;
                  const wait = waitlistCounts[event.id] || 0;
                  return (
                    <tr key={event.id}>
                      <td>
                        <div className="table-event">
                          <span
                            className="table-thumb"
                            style={{ backgroundImage: `url("${event.image}")` }}
                          />
                          <span>
                            <Link to={`/events/${event.id}`}>
                              <strong>{event.title}</strong>
                            </Link>
                            <small>
                              {event.category} · {event.venue}
                            </small>
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`status-pill ${
                            event.status === "Draft" ? "draft" : "confirmed"
                          }`}
                        >
                          {event.status || "Published"}
                        </span>
                      </td>
                      <td>{formatDate(event.date)}</td>
                      <td>
                        <strong>
                          {reg} / {event.capacity}
                        </strong>
                        {wait > 0 && <small className="waitlist-mini">+{wait} waitlist</small>}
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="icon-button"
                            onClick={() => togglePublishEvent(event.id)}
                            title={event.status === "Draft" ? "Publish event" : "Move to draft"}
                            aria-label="Toggle publish status"
                          >
                            {event.status === "Draft" ? (
                              <Eye size={15} />
                            ) : (
                              <EyeOff size={15} />
                            )}
                          </button>
                          <button
                            type="button"
                            className="icon-button"
                            onClick={() => duplicateEvent(event.id)}
                            title="Duplicate as draft"
                            aria-label={`Duplicate ${event.title}`}
                          >
                            <Copy size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-button edit"
                            onClick={() => openEdit(event)}
                            title="Edit event"
                            aria-label={`Edit ${event.title}`}
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-button delete"
                            onClick={() => handleDeleteEvent(event)}
                            title="Delete event"
                            aria-label={`Delete ${event.title}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!filteredEvents.length && (
              <p className="empty-table">No events match your filters.</p>
            )}
          </div>
        </>
      )}

      {tab === "attendees" && (
        <>
          <form className="checkin-bar" onSubmit={handleScanCheckIn}>
            <div className="checkin-icon">
              <QrCode size={18} />
            </div>
            <input
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
              placeholder="Quick check-in: enter ticket code (e.g. CC-TN1042)"
            />
            <button type="submit" className="btn btn-primary btn-small">
              Verify &amp; Check In
            </button>
            <button
              type="button"
              className="btn btn-outline btn-small"
              onClick={handleExportCSV}
            >
              <Download size={14} /> Export CSV
            </button>
          </form>

          {scanResult && (
            <div className={`alert ${scanResult.ok ? "success" : "error"}`}>
              {scanResult.message ||
                `Successfully checked in ${scanResult.registration?.studentName} (${scanResult.registration?.ticketCode})!`}
            </div>
          )}

          <div className="filter-subbar">
            <label className="search-box compact-search">
              <Search size={15} />
              <input
                value={attendeeQuery}
                onChange={(e) => setAttendeeQuery(e.target.value)}
                placeholder="Search attendee name, email, ticket..."
              />
            </label>
            <select
              className="styled-select"
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              aria-label="Filter attendees by event"
            >
              <option value="all">All events</option>
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </select>
            <div className="pill-tabs">
              {["All", "Confirmed", "Waitlisted", "Checked In", "Cancelled"].map((s) => (
                <button
                  type="button"
                  key={s}
                  className={`pill-tab ${attendeeStatus === s ? "active" : ""}`}
                  onClick={() => setAttendeeStatus(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Attendee</th>
                  <th>Event</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttendees.map((r) => {
                  const ev = events.find((e) => e.id === r.eventId);
                  return (
                    <tr key={r.id}>
                      <td>
                        <strong className="mono">{r.ticketCode}</strong>
                        <small className="cell-sub">{formatDateTime(r.registeredAt)}</small>
                      </td>
                      <td>
                        <strong>{r.studentName}</strong>
                        <small className="cell-sub">{r.email}</small>
                      </td>
                      <td>{ev?.title || r.eventId}</td>
                      <td>
                        {r.department || "—"}
                        <small className="cell-sub">{r.year}</small>
                      </td>
                      <td>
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
                          {r.checkedIn ? "Checked In" : r.status}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          {r.status === "Confirmed" && (
                            <button
                              type="button"
                              className={`btn btn-small ${
                                r.checkedIn ? "btn-light" : "btn-primary"
                              }`}
                              onClick={() => toggleCheckIn(r.id)}
                            >
                              {r.checkedIn ? "Undo" : "Check in"}
                            </button>
                          )}
                          {r.status === "Waitlisted" && (
                            <button
                              type="button"
                              className="btn btn-primary btn-small"
                              onClick={() => promoteFromWaitlist(r.id)}
                            >
                              Approve
                            </button>
                          )}
                          {r.status !== "Cancelled" && (
                            <button
                              type="button"
                              className="icon-button delete"
                              title="Cancel registration"
                              onClick={() => cancelRegistration(r.id)}
                            >
                              <XCircle size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!filteredAttendees.length && (
              <p className="empty-table">No attendee records match your filters.</p>
            )}
          </div>
        </>
      )}

      {tab === "announcements" && (
        <div className="admin-overview-grid">
          <section className="panel-card">
            <h2>Publish campus announcement</h2>
            <p className="muted">
              Broadcasts immediately to the homepage banner and notification bell.
            </p>
            <form className="event-form" onSubmit={handlePublishNotice}>
              <label className="field">
                Title *
                <input
                  required
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  placeholder="e.g. Room change for AI Workshop"
                />
              </label>
              <label className="field">
                Related event (optional)
                <select
                  value={noticeForm.eventId}
                  onChange={(e) => setNoticeForm({ ...noticeForm, eventId: e.target.value })}
                >
                  <option value="">General campus update</option>
                  {events.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Priority style
                <select
                  value={noticeForm.type}
                  onChange={(e) => setNoticeForm({ ...noticeForm, type: e.target.value })}
                >
                  <option value="announcement">Announcement</option>
                  <option value="alert">Important Alert</option>
                </select>
              </label>
              <label className="field">
                Message *
                <textarea
                  required
                  rows="3"
                  value={noticeForm.message}
                  onChange={(e) => setNoticeForm({ ...noticeForm, message: e.target.value })}
                  placeholder="Write a clear update for students..."
                />
              </label>
              <button type="submit" className="btn btn-primary btn-wide">
                <Megaphone size={15} /> Publish announcement
              </button>
            </form>
          </section>

          <section className="panel-card">
            <h2>Published updates</h2>
            <div className="announcement-manage-list">
              {notifications.length === 0 ? (
                <p className="empty-inline">No announcements published yet.</p>
              ) : (
                notifications.map((n) => (
                  <article className="announcement-manage-item" key={n.id}>
                    <div>
                      <span className={`notif-type-tag ${n.type === "alert" ? "is-alert" : ""}`}>{n.type}</span>
                      <strong>{n.title}</strong>
                      <p>{n.message}</p>
                      <small>{formatDateTime(n.createdAt)}</small>
                    </div>
                    <button
                      type="button"
                      className="icon-button delete"
                      onClick={() => deleteNotification(n.id)}
                      aria-label="Delete announcement"
                    >
                      <Trash2 size={14} />
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
