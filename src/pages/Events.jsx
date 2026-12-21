import {
  Bookmark,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import EventCard from "../components/EventCard";
import { useApp } from "../context/AppContext";
import { isPastEvent } from "../utils/helpers";

export default function Events() {
  const { events, registrations, savedIds, role } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "All categories");
  const [timing, setTiming] = useState(searchParams.get("timing") || "All events");
  const [availability, setAvailability] = useState(
    searchParams.get("filter") === "saved" ? "Saved" : "All"
  );
  const [sortBy, setSortBy] = useState("soonest");
  const [layout, setLayout] = useState("grid");

  useEffect(() => {
    const paramCat = searchParams.get("category");
    const paramFilter = searchParams.get("filter");
    if (paramCat) setCategory(paramCat);
    if (paramFilter === "saved") setAvailability("Saved");
  }, [searchParams]);

  const visibleEvents = useMemo(
    () => (role === "admin" ? events : events.filter((e) => e.status !== "Draft")),
    [events, role]
  );

  const categories = useMemo(
    () => [...new Set(visibleEvents.map((e) => e.category))].sort(),
    [visibleEvents]
  );

  const registrationCounts = useMemo(
    () =>
      registrations.reduce((acc, r) => {
        if (r.status === "Confirmed") acc[r.eventId] = (acc[r.eventId] || 0) + 1;
        return acc;
      }, {}),
    [registrations]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = visibleEvents.filter((event) => {
      const text = `${event.title} ${event.venue} ${event.description} ${event.organizer} ${(event.tags || []).join(" ")}`.toLowerCase();
      const matchesText = !q || text.includes(q);
      const matchesCategory = category === "All categories" || event.category === category;
      const past = isPastEvent(event);
      const matchesTiming =
        timing === "All events" || (timing === "Upcoming" ? !past : past);
      const confirmed = registrationCounts[event.id] || 0;
      const seatsLeft = Math.max(0, Number(event.capacity) - confirmed);
      const matchesAvailability =
        availability === "All" ||
        (availability === "Saved" && savedIds.includes(event.id)) ||
        (availability === "Open seats" && !past && seatsLeft > 0) ||
        (availability === "Waitlist" && !past && seatsLeft === 0);

      return matchesText && matchesCategory && matchesTiming && matchesAvailability;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "popular") {
        return (registrationCounts[b.id] || 0) - (registrationCounts[a.id] || 0);
      }
      if (sortBy === "seats") {
        const leftA = Math.max(0, Number(a.capacity) - (registrationCounts[a.id] || 0));
        const leftB = Math.max(0, Number(b.capacity) - (registrationCounts[b.id] || 0));
        return leftB - leftA;
      }
      if (sortBy === "alpha") {
        return a.title.localeCompare(b.title);
      }
      return new Date(a.date) - new Date(b.date);
    });
  }, [
    visibleEvents,
    query,
    category,
    timing,
    availability,
    sortBy,
    registrationCounts,
    savedIds
  ]);

  const clearFilters = () => {
    setQuery("");
    setCategory("All categories");
    setTiming("All events");
    setAvailability("All");
    setSortBy("soonest");
    setSearchParams({});
  };

  const hasFilters =
    query ||
    category !== "All categories" ||
    timing !== "All events" ||
    availability !== "All";

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">THE CAMPUS CALENDAR</span>
          <h1>Explore events</h1>
          <p>Discover workshops, fests, meetups, and competitions happening around campus.</p>
        </div>
        <span className="result-count">
          Showing <strong>{filtered.length}</strong> of {visibleEvents.length} events
        </span>
      </div>

      <div className="filter-bar">
        <label className="search-box">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, venues, organizers, or tags..."
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
              <X size={15} />
            </button>
          )}
        </label>

        <label className="filter-select">
          <SlidersHorizontal size={15} />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>

        <select
          className="plain-select"
          value={timing}
          onChange={(e) => setTiming(e.target.value)}
          aria-label="Filter by timing"
        >
          <option>All events</option>
          <option>Upcoming</option>
          <option>Past</option>
        </select>

        <select
          className="plain-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort events"
        >
          <option value="soonest">Sort: Soonest</option>
          <option value="popular">Sort: Most popular</option>
          <option value="seats">Sort: Seats left</option>
          <option value="alpha">Sort: Title A–Z</option>
        </select>
      </div>

      <div className="filter-subbar">
        <div className="pill-tabs">
          {["All", "Open seats", "Waitlist", "Saved"].map((tab) => (
            <button
              type="button"
              key={tab}
              className={`pill-tab ${availability === tab ? "active" : ""}`}
              onClick={() => setAvailability(tab)}
            >
              {tab === "Saved" && <Bookmark size={13} />}
              {tab === "Saved" ? `Saved (${savedIds.length})` : tab}
            </button>
          ))}
        </div>

        <div className="view-toggle-group">
          {hasFilters && (
            <button type="button" className="text-link clear-inline" onClick={clearFilters}>
              Clear filters
            </button>
          )}
          <div className="view-toggle" role="group" aria-label="View layout">
            <button
              type="button"
              className={layout === "grid" ? "active" : ""}
              onClick={() => setLayout("grid")}
              aria-label="Grid view"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              className={layout === "list" ? "active" : ""}
              onClick={() => setLayout("list")}
              aria-label="List view"
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {filtered.length ? (
        <div className={layout === "list" ? "event-list-stack" : "event-grid"}>
          {filtered.map((event) => (
            <EventCard key={event.id} event={event} layout={layout} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span>⌕</span>
          <h3>No matching events</h3>
          <p>Try widening your search query or clearing active filters.</p>
          <button type="button" className="btn btn-light" onClick={clearFilters}>
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
