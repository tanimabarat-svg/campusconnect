import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { COVER_PRESETS, EVENT_CATEGORIES, FALLBACK_IMAGE } from "../utils/helpers";

const empty = {
  title: "",
  category: "Technology",
  status: "Published",
  featured: false,
  date: "",
  time: "10:00 AM",
  registrationDeadline: "",
  venue: "",
  capacity: 100,
  organizer: "",
  contactEmail: "",
  tagsInput: "",
  image: "",
  description: "",
  agenda: [{ time: "10:00 AM", title: "" }]
};

function toFormState(initial) {
  if (!initial) return empty;
  return {
    ...empty,
    ...initial,
    tagsInput: Array.isArray(initial.tags) ? initial.tags.join(", ") : "",
    agenda:
      Array.isArray(initial.agenda) && initial.agenda.length
        ? initial.agenda.map((row) => ({ ...row }))
        : [{ time: "", title: "" }]
  };
}

export default function EventForm({ initial, confirmedCount = 0, onSave, onCancel }) {
  const [form, setForm] = useState(() => toFormState(initial));
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(toFormState(initial));
    setError("");
  }, [initial]);

  const change = (e) => {
    const { name, type, value, checked } = e.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const updateAgenda = (index, field, value) => {
    setForm((current) => ({
      ...current,
      agenda: current.agenda.map((row, idx) =>
        idx === index ? { ...row, [field]: value } : row
      )
    }));
  };

  const addAgendaRow = () =>
    setForm((current) => ({
      ...current,
      agenda: [...current.agenda, { time: "", title: "" }]
    }));

  const removeAgendaRow = (index) =>
    setForm((current) => ({
      ...current,
      agenda: current.agenda.filter((_, idx) => idx !== index)
    }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.date || !form.venue.trim() || !form.description.trim()) {
      setError("Please complete the title, date, venue, and description.");
      return;
    }
    const capacity = Number(form.capacity);
    if (!Number.isFinite(capacity) || capacity < 1) {
      setError("Capacity must be at least 1.");
      return;
    }
    if (initial && capacity < confirmedCount) {
      setError(`Capacity cannot be lower than the ${confirmedCount} confirmed registrations.`);
      return;
    }
    const tags = form.tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const agenda = form.agenda.filter((row) => row.title.trim());

    const payload = {
      title: form.title.trim(),
      category: form.category,
      status: form.status,
      featured: Boolean(form.featured),
      date: form.date,
      time: form.time.trim(),
      registrationDeadline: form.registrationDeadline,
      venue: form.venue.trim(),
      capacity,
      organizer: form.organizer.trim() || "Campus Committee",
      contactEmail: form.contactEmail.trim(),
      tags,
      agenda,
      image: form.image.trim() || FALLBACK_IMAGE,
      description: form.description.trim()
    };

    const result = onSave(payload);
    if (result && result.ok === false) {
      setError(result.message);
    }
  };

  const previewUrl = form.image.trim() || FALLBACK_IMAGE;

  return (
    <form className="event-form" onSubmit={submit}>
      {error && <div className="alert error">{error}</div>}
      <div className="form-grid">
        <label className="field full">
          Event title *
          <input
            name="title"
            value={form.title}
            onChange={change}
            placeholder="e.g. Annual Tech Fest 2027"
          />
        </label>

        <label className="field">
          Category
          <select name="category" value={form.category} onChange={change}>
            {EVENT_CATEGORIES.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          Publishing status
          <select name="status" value={form.status} onChange={change}>
            <option value="Published">Published (Visible to students)</option>
            <option value="Draft">Draft (Admin only)</option>
          </select>
        </label>

        <label className="field">
          Event date *
          <input type="date" name="date" value={form.date} onChange={change} />
        </label>

        <label className="field">
          Start time
          <input
            name="time"
            value={form.time}
            onChange={change}
            placeholder="10:00 AM"
          />
        </label>

        <label className="field">
          Venue *
          <input
            name="venue"
            value={form.venue}
            onChange={change}
            placeholder="Main Auditorium"
          />
        </label>

        <label className="field">
          Capacity * {initial && confirmedCount > 0 && <small className="field-hint">(min {confirmedCount})</small>}
          <input
            type="number"
            min={Math.max(1, confirmedCount)}
            name="capacity"
            value={form.capacity}
            onChange={change}
          />
        </label>

        <label className="field">
          Organizer / Club
          <input
            name="organizer"
            value={form.organizer}
            onChange={change}
            placeholder="Student Council"
          />
        </label>

        <label className="field">
          Contact email
          <input
            type="email"
            name="contactEmail"
            value={form.contactEmail}
            onChange={change}
            placeholder="events@college.edu"
          />
        </label>

        <label className="field">
          Registration deadline
          <input
            type="date"
            name="registrationDeadline"
            value={form.registrationDeadline}
            onChange={change}
          />
        </label>

        <label className="field">
          Tags (comma separated)
          <input
            name="tagsInput"
            value={form.tagsInput}
            onChange={change}
            placeholder="AI, Workshop, Free Lunch"
          />
        </label>

        <div className="field full">
          <span>Cover image URL &amp; quick presets</span>
          <div className="cover-picker-row">
            <input
              name="image"
              value={form.image}
              onChange={change}
              placeholder="https://images.unsplash.com/..."
            />
            <img
              src={previewUrl}
              alt="Cover preview"
              className="cover-preview-thumb"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
            />
          </div>
          <div className="preset-chips">
            {COVER_PRESETS.map((preset) => (
              <button
                type="button"
                key={preset.label}
                className={`chip-btn ${form.image === preset.url ? "active" : ""}`}
                onClick={() => setForm((c) => ({ ...c, image: preset.url }))}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <label className="field full">
          Description *
          <textarea
            rows="4"
            name="description"
            value={form.description}
            onChange={change}
            placeholder="Describe highlights, eligibility, and what attendees should bring..."
          />
        </label>

        <div className="field full">
          <div className="agenda-head">
            <span>Schedule / Agenda items</span>
            <button type="button" className="btn btn-light btn-small" onClick={addAgendaRow}>
              <Plus size={13} /> Add slot
            </button>
          </div>
          <div className="agenda-editor">
            {form.agenda.map((row, idx) => (
              <div className="agenda-editor-row" key={idx}>
                <input
                  value={row.time}
                  onChange={(e) => updateAgenda(idx, "time", e.target.value)}
                  placeholder="10:00 AM"
                />
                <input
                  value={row.title}
                  onChange={(e) => updateAgenda(idx, "title", e.target.value)}
                  placeholder="Session title or speaker..."
                />
                <button
                  type="button"
                  className="icon-button delete"
                  onClick={() => removeAgendaRow(idx)}
                  aria-label="Remove schedule item"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <label className="checkbox-field full">
          <input
            type="checkbox"
            name="featured"
            checked={form.featured}
            onChange={change}
          />
          <span>Feature this event as the homepage spotlight</span>
        </label>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-light" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn btn-primary" type="submit">
          {initial ? "Save changes" : "Create event"}
        </button>
      </div>
    </form>
  );
}
