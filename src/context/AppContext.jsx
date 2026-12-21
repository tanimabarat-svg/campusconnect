import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  seedEvents,
  seedNotifications,
  seedRegistrations,
  seedReviews,
  seedUsers
} from "../data/seed";
import {
  FALLBACK_IMAGE,
  generateTicketCode,
  hashPassword,
  isPastEvent,
  isValidEmail
} from "../utils/helpers";

const AppContext = createContext(null);

const STORAGE_KEYS = {
  events: "cc_v2_events",
  registrations: "cc_v2_registrations",
  users: "cc_v2_users",
  currentUserId: "cc_v2_current_user_id",
  saved: "cc_v2_saved",
  reviews: "cc_v2_reviews",
  notifications: "cc_v2_notifications"
};

const read = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
};

export function AppProvider({ children }) {
  const [events, setEvents] = useState(() => read(STORAGE_KEYS.events, seedEvents));
  const [registrations, setRegistrations] = useState(() =>
    read(STORAGE_KEYS.registrations, seedRegistrations)
  );
  const [users, setUsers] = useState(() => read(STORAGE_KEYS.users, seedUsers));
  const [currentUserId, setCurrentUserId] = useState(() =>
    read(STORAGE_KEYS.currentUserId, "usr-student-1")
  );
  const [savedByUser, setSavedByUser] = useState(() =>
    read(STORAGE_KEYS.saved, { "usr-student-1": ["evt-102", "evt-104"] })
  );
  const [reviews, setReviews] = useState(() => read(STORAGE_KEYS.reviews, seedReviews));
  const [notifications, setNotifications] = useState(() =>
    read(STORAGE_KEYS.notifications, seedNotifications)
  );

  // Transient UI state (toasts, confirm modal, ticket modal)
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const [activeTicketId, setActiveTicketId] = useState(null);
  const confirmResolverRef = useRef(null);

  useEffect(() => write(STORAGE_KEYS.events, events), [events]);
  useEffect(() => write(STORAGE_KEYS.registrations, registrations), [registrations]);
  useEffect(() => write(STORAGE_KEYS.users, users), [users]);
  useEffect(() => write(STORAGE_KEYS.currentUserId, currentUserId), [currentUserId]);
  useEffect(() => write(STORAGE_KEYS.saved, savedByUser), [savedByUser]);
  useEffect(() => write(STORAGE_KEYS.reviews, reviews), [reviews]);
  useEffect(() => write(STORAGE_KEYS.notifications, notifications), [notifications]);

  const user = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  const role = user?.role || "guest";

  const savedIds = useMemo(() => {
    const bucket = currentUserId || "guest";
    return savedByUser[bucket] || [];
  }, [savedByUser, currentUserId]);

  const notify = useCallback((message, type = "success", duration = 3800) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((current) => [...current, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const confirm = useCallback(
    ({ title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", tone = "danger" }) =>
      new Promise((resolve) => {
        confirmResolverRef.current = resolve;
        setConfirmState({ title, message, confirmLabel, cancelLabel, tone });
      }),
    []
  );

  const resolveConfirm = useCallback((accepted) => {
    if (confirmResolverRef.current) {
      confirmResolverRef.current(accepted);
      confirmResolverRef.current = null;
    }
    setConfirmState(null);
  }, []);

  const pushNotification = useCallback((entry) => {
    setNotifications((current) => [
      {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        createdAt: new Date().toISOString(),
        readBy: [],
        type: "announcement",
        ...entry
      },
      ...current
    ]);
  }, []);

  // Auth actions
  const login = useCallback(
    async (email, password) => {
      const normalized = String(email || "").trim().toLowerCase();
      const target = users.find((u) => u.email.toLowerCase() === normalized);
      if (!target) {
        return { ok: false, message: "No account found with that email address." };
      }
      const hashed = await hashPassword(password);
      if (target.passwordHash !== hashed) {
        return { ok: false, message: "Incorrect password. Please try again." };
      }
      setCurrentUserId(target.id);
      notify(`Welcome back, ${target.name.split(" ")[0]}!`);
      return { ok: true, user: target };
    },
    [users, notify]
  );

  const loginDemo = useCallback(
    (demoRole) => {
      const target = users.find((u) =>
        demoRole === "admin" ? u.role === "admin" : u.id === "usr-student-1"
      );
      if (!target) return { ok: false, message: "Demo account not found." };
      setCurrentUserId(target.id);
      notify(
        demoRole === "admin"
          ? "Signed in to Admin Console."
          : `Signed in as ${target.name}.`
      );
      return { ok: true, user: target };
    },
    [users, notify]
  );

  const signup = useCallback(
    async ({ name, email, password, department, year, studentId, phone }) => {
      const trimmedName = String(name || "").trim();
      const normalizedEmail = String(email || "").trim().toLowerCase();
      if (trimmedName.length < 2) {
        return { ok: false, message: "Please enter your full name." };
      }
      if (!isValidEmail(normalizedEmail)) {
        return { ok: false, message: "Please enter a valid email address." };
      }
      if (String(password || "").length < 6) {
        return { ok: false, message: "Password must be at least 6 characters." };
      }
      if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, message: "An account with this email already exists." };
      }
      const passwordHash = await hashPassword(password);
      const newUser = {
        id: `usr-${Date.now()}`,
        name: trimmedName,
        email: normalizedEmail,
        passwordHash,
        role: "student",
        studentId: String(studentId || "").trim() || `CC${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        department: String(department || "").trim() || "General Studies",
        year: year || "1st Year",
        phone: String(phone || "").trim(),
        bio: "",
        emailAlerts: true,
        createdAt: new Date().toISOString()
      };
      setUsers((current) => [newUser, ...current]);
      setCurrentUserId(newUser.id);
      notify("Account created! Welcome to CampusConnect.");
      return { ok: true, user: newUser };
    },
    [users, notify]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    setActiveTicketId(null);
    notify("You have been signed out.", "info");
  }, [notify]);

  const updateProfile = useCallback(
    (updates) => {
      if (!currentUserId) return { ok: false, message: "Please sign in first." };
      const normalizedEmail = String(updates.email || "").trim().toLowerCase();
      if (normalizedEmail && !isValidEmail(normalizedEmail)) {
        return { ok: false, message: "Please provide a valid email address." };
      }
      const conflict = users.some(
        (u) => u.id !== currentUserId && u.email.toLowerCase() === normalizedEmail
      );
      if (conflict) {
        return { ok: false, message: "That email is already used by another account." };
      }
      const oldEmail = user?.email?.toLowerCase();
      setUsers((current) =>
        current.map((u) =>
          u.id === currentUserId
            ? {
                ...u,
                name: String(updates.name || u.name).trim(),
                email: normalizedEmail || u.email,
                studentId: String(updates.studentId ?? u.studentId).trim(),
                department: String(updates.department ?? u.department).trim(),
                year: updates.year || u.year,
                phone: String(updates.phone ?? u.phone).trim(),
                bio: String(updates.bio ?? u.bio).trim(),
                emailAlerts:
                  typeof updates.emailAlerts === "boolean"
                    ? updates.emailAlerts
                    : u.emailAlerts
              }
            : u
        )
      );
      // Keep user's registration email in sync if they updated it
      if (oldEmail && normalizedEmail && oldEmail !== normalizedEmail) {
        setRegistrations((current) =>
          current.map((r) =>
            r.email.toLowerCase() === oldEmail
              ? { ...r, email: normalizedEmail, studentName: String(updates.name || r.studentName).trim() }
              : r
          )
        );
      }
      notify("Profile updated successfully.");
      return { ok: true };
    },
    [currentUserId, users, user, notify]
  );

  const changePassword = useCallback(
    async (currentPassword, newPassword) => {
      if (!user) return { ok: false, message: "Please sign in first." };
      if (String(newPassword || "").length < 6) {
        return { ok: false, message: "New password must be at least 6 characters." };
      }
      const currentHash = await hashPassword(currentPassword);
      if (currentHash !== user.passwordHash) {
        return { ok: false, message: "Current password is incorrect." };
      }
      const nextHash = await hashPassword(newPassword);
      setUsers((current) =>
        current.map((u) => (u.id === user.id ? { ...u, passwordHash: nextHash } : u))
      );
      notify("Password updated.");
      return { ok: true };
    },
    [user, notify]
  );

  // Events CRUD
  const addEvent = useCallback(
    (event) => {
      const id = `evt-${Date.now()}`;
      const newEvent = {
        ...event,
        id,
        capacity: Number(event.capacity),
        status: event.status || "Published",
        featured: Boolean(event.featured),
        tags: Array.isArray(event.tags) ? event.tags : [],
        agenda: Array.isArray(event.agenda) ? event.agenda : [],
        image: event.image?.trim() || FALLBACK_IMAGE
      };
      setEvents((current) => [newEvent, ...current]);
      if (newEvent.status === "Published") {
        pushNotification({
          title: `New event: ${newEvent.title}`,
          message: `${newEvent.category} on ${newEvent.date} at ${newEvent.venue}. Registrations are now open!`,
          eventId: id,
          type: "announcement"
        });
      }
      notify(`Created "${newEvent.title}".`);
      return newEvent;
    },
    [notify, pushNotification]
  );

  const updateEvent = useCallback(
    (id, updates) => {
      const confirmedCount = registrations.filter(
        (r) => r.eventId === id && r.status === "Confirmed"
      ).length;
      if (updates.capacity != null && Number(updates.capacity) < confirmedCount) {
        return {
          ok: false,
          message: `Capacity cannot be lower than the ${confirmedCount} confirmed registrations.`
        };
      }
      setEvents((current) =>
        current.map((event) =>
          event.id === id
            ? {
                ...event,
                ...updates,
                capacity: Number(updates.capacity ?? event.capacity),
                image: (updates.image ?? event.image)?.trim() || FALLBACK_IMAGE
              }
            : event
        )
      );
      notify("Event updated.");
      return { ok: true };
    },
    [registrations, notify]
  );

  const togglePublishEvent = useCallback(
    (id) => {
      const target = events.find((e) => e.id === id);
      if (!target) return;
      const nextStatus = target.status === "Draft" ? "Published" : "Draft";
      setEvents((current) =>
        current.map((e) => (e.id === id ? { ...e, status: nextStatus } : e))
      );
      if (nextStatus === "Published") {
        pushNotification({
          title: `Event published: ${target.title}`,
          message: `Now open for registrations on ${target.date} at ${target.venue}.`,
          eventId: target.id,
          type: "announcement"
        });
      }
      notify(`"${target.title}" is now ${nextStatus}.`, "info");
    },
    [events, notify, pushNotification]
  );

  const duplicateEvent = useCallback(
    (id) => {
      const target = events.find((e) => e.id === id);
      if (!target) return;
      const copy = {
        ...target,
        id: `evt-${Date.now()}`,
        title: `${target.title} (Copy)`,
        status: "Draft",
        featured: false
      };
      setEvents((current) => [copy, ...current]);
      notify(`Duplicated "${target.title}" as a draft.`, "info");
    },
    [events, notify]
  );

  const deleteEvent = useCallback(
    (id) => {
      const target = events.find((e) => e.id === id);
      setEvents((current) => current.filter((event) => event.id !== id));
      setRegistrations((current) =>
        current.filter((registration) => registration.eventId !== id)
      );
      setReviews((current) => current.filter((r) => r.eventId !== id));
      setNotifications((current) => current.filter((n) => n.eventId !== id));
      notify(target ? `Deleted "${target.title}".` : "Event deleted.", "info");
    },
    [events, notify]
  );

  // Registrations & Waitlist
  const register = useCallback(
    (eventId, details) => {
      const event = events.find((item) => item.id === eventId);
      if (!event || event.status === "Draft") {
        return { ok: false, message: "This event is not currently accepting registrations." };
      }
      if (isPastEvent(event)) {
        return { ok: false, message: "Registration is closed because this event has ended." };
      }
      const normalizedEmail = String(details.email || "").trim().toLowerCase();
      if (!String(details.studentName || "").trim()) {
        return { ok: false, message: "Please enter your full name." };
      }
      if (!isValidEmail(normalizedEmail)) {
        return { ok: false, message: "Please enter a valid college email." };
      }
      const activeDuplicate = registrations.some(
        (item) =>
          item.eventId === eventId &&
          item.email.toLowerCase() === normalizedEmail &&
          item.status !== "Cancelled"
      );
      if (activeDuplicate) {
        return {
          ok: false,
          message: "You already have an active registration or waitlist spot for this event."
        };
      }
      const confirmedCount = registrations.filter(
        (item) => item.eventId === eventId && item.status === "Confirmed"
      ).length;
      const status = confirmedCount < Number(event.capacity) ? "Confirmed" : "Waitlisted";
      const regId = `reg-${Date.now()}`;
      const newReg = {
        id: regId,
        eventId,
        ticketCode: generateTicketCode(),
        studentName: String(details.studentName).trim(),
        email: normalizedEmail,
        studentId: String(details.studentId || "").trim(),
        department: String(details.department || "").trim(),
        year: details.year || "1st Year",
        phone: String(details.phone || "").trim(),
        notes: String(details.notes || "").trim(),
        status,
        checkedIn: false,
        checkedInAt: null,
        registeredAt: new Date().toISOString()
      };
      setRegistrations((current) => [newReg, ...current]);
      notify(
        status === "Confirmed"
          ? `Spot confirmed for ${event.title}! Ticket ${newReg.ticketCode}`
          : `Added to waitlist for ${event.title}.`,
        status === "Confirmed" ? "success" : "info"
      );
      return { ok: true, registration: newReg, waitlisted: status === "Waitlisted" };
    },
    [events, registrations, notify]
  );

  const cancelRegistration = useCallback(
    (id) => {
      const target = registrations.find((r) => r.id === id);
      if (!target) return;
      const event = events.find((e) => e.id === target.eventId);

      // Find oldest waitlisted person to auto-promote if freeing a confirmed seat
      const waitlistedCandidate =
        target.status === "Confirmed"
          ? [...registrations]
              .filter(
                (r) =>
                  r.eventId === target.eventId &&
                  r.status === "Waitlisted" &&
                  r.id !== target.id
              )
              .sort((a, b) => new Date(a.registeredAt) - new Date(b.registeredAt))[0]
          : null;

      setRegistrations((current) =>
        current.map((item) => {
          if (item.id === id) return { ...item, status: "Cancelled", checkedIn: false };
          if (waitlistedCandidate && item.id === waitlistedCandidate.id) {
            return { ...item, status: "Confirmed" };
          }
          return item;
        })
      );

      if (waitlistedCandidate && event) {
        pushNotification({
          title: `Waitlist seat promoted — ${event.title}`,
          message: `${waitlistedCandidate.studentName} was automatically promoted to Confirmed (${waitlistedCandidate.ticketCode}).`,
          eventId: event.id,
          type: "alert"
        });
        notify(
          `Registration cancelled. ${waitlistedCandidate.studentName} was promoted from the waitlist.`,
          "info"
        );
      } else {
        notify("Registration cancelled.", "info");
      }
    },
    [registrations, events, notify, pushNotification]
  );

  const promoteFromWaitlist = useCallback(
    (id) => {
      const target = registrations.find((r) => r.id === id);
      if (!target || target.status !== "Waitlisted") return;
      const event = events.find((e) => e.id === target.eventId);
      setRegistrations((current) =>
        current.map((r) => (r.id === id ? { ...r, status: "Confirmed" } : r))
      );
      if (event) {
        pushNotification({
          title: `Confirmed from waitlist — ${event.title}`,
          message: `${target.studentName} (${target.ticketCode}) has been confirmed by an admin.`,
          eventId: event.id,
          type: "announcement"
        });
      }
      notify(`${target.studentName} promoted to Confirmed.`);
    },
    [registrations, events, notify, pushNotification]
  );

  const toggleCheckIn = useCallback(
    (id) => {
      const target = registrations.find((r) => r.id === id);
      if (!target) return { ok: false, message: "Ticket not found." };
      if (target.status !== "Confirmed") {
        return { ok: false, message: "Only confirmed registrations can be checked in." };
      }
      const next = !target.checkedIn;
      setRegistrations((current) =>
        current.map((r) =>
          r.id === id
            ? { ...r, checkedIn: next, checkedInAt: next ? new Date().toISOString() : null }
            : r
        )
      );
      notify(
        next
          ? `Checked in ${target.studentName} (${target.ticketCode}).`
          : `Undid check-in for ${target.studentName}.`,
        next ? "success" : "info"
      );
      return { ok: true, checkedIn: next };
    },
    [registrations, notify]
  );

  const checkInByTicketCode = useCallback(
    (rawCode) => {
      const code = String(rawCode || "").trim().toUpperCase();
      if (!code) return { ok: false, message: "Enter a ticket code like CC-TN1042." };
      const target = registrations.find((r) => r.ticketCode?.toUpperCase() === code);
      if (!target) return { ok: false, message: `No registration found for ${code}.` };
      if (target.status !== "Confirmed") {
        return {
          ok: false,
          message: `Ticket ${code} is currently ${target.status} and cannot be checked in.`
        };
      }
      if (target.checkedIn) {
        return {
          ok: true,
          already: true,
          message: `${target.studentName} (${code}) is already checked in.`
        };
      }
      setRegistrations((current) =>
        current.map((r) =>
          r.id === target.id
            ? { ...r, checkedIn: true, checkedInAt: new Date().toISOString() }
            : r
        )
      );
      notify(`Checked in ${target.studentName} (${code})!`);
      return { ok: true, registration: target };
    },
    [registrations, notify]
  );

  // Saved / Bookmarks
  const toggleSave = useCallback(
    (eventId) => {
      const bucket = currentUserId || "guest";
      const existing = savedByUser[bucket] || [];
      const isSaved = existing.includes(eventId);
      setSavedByUser((current) => ({
        ...current,
        [bucket]: isSaved
          ? existing.filter((id) => id !== eventId)
          : [eventId, ...existing]
      }));
      notify(isSaved ? "Removed from saved events." : "Saved to your bookmarks.", "info", 2200);
    },
    [currentUserId, savedByUser, notify]
  );

  // Reviews
  const addReview = useCallback(
    (eventId, { rating, comment }) => {
      if (!user) return { ok: false, message: "Please sign in to post a review." };
      const trimmed = String(comment || "").trim();
      if (trimmed.length < 5) {
        return { ok: false, message: "Please share a short comment (at least 5 characters)." };
      }
      const existing = reviews.find(
        (r) =>
          r.eventId === eventId &&
          r.authorEmail.toLowerCase() === user.email.toLowerCase()
      );
      if (existing) {
        setReviews((current) =>
          current.map((r) =>
            r.id === existing.id
              ? { ...r, rating: Number(rating), comment: trimmed, createdAt: new Date().toISOString() }
              : r
          )
        );
        notify("Updated your review.");
      } else {
        setReviews((current) => [
          {
            id: `rev-${Date.now()}`,
            eventId,
            authorName: user.name,
            authorEmail: user.email,
            rating: Number(rating),
            comment: trimmed,
            createdAt: new Date().toISOString()
          },
          ...current
        ]);
        notify("Thanks for sharing your feedback!");
      }
      return { ok: true };
    },
    [user, reviews, notify]
  );

  const deleteReview = useCallback(
    (reviewId) => {
      setReviews((current) => current.filter((r) => r.id !== reviewId));
      notify("Review removed.", "info");
    },
    [notify]
  );

  // Notifications
  const markNotificationRead = useCallback(
    (id) => {
      const reader = currentUserId || "guest";
      setNotifications((current) =>
        current.map((n) =>
          n.id === id && !(n.readBy || []).includes(reader)
            ? { ...n, readBy: [...(n.readBy || []), reader] }
            : n
        )
      );
    },
    [currentUserId]
  );

  const markAllNotificationsRead = useCallback(() => {
    const reader = currentUserId || "guest";
    setNotifications((current) =>
      current.map((n) =>
        (n.readBy || []).includes(reader)
          ? n
          : { ...n, readBy: [...(n.readBy || []), reader] }
      )
    );
  }, [currentUserId]);

  const publishAnnouncement = useCallback(
    ({ title, message, eventId, type = "announcement" }) => {
      if (!String(title || "").trim() || !String(message || "").trim()) {
        return { ok: false, message: "Title and message are required." };
      }
      pushNotification({
        title: title.trim(),
        message: message.trim(),
        eventId: eventId || null,
        type
      });
      notify("Announcement published to campus feed.");
      return { ok: true };
    },
    [pushNotification, notify]
  );

  const deleteNotification = useCallback(
    (id) => {
      setNotifications((current) => current.filter((n) => n.id !== id));
      notify("Announcement removed.", "info");
    },
    [notify]
  );

  const resetDemo = useCallback(() => {
    setEvents(seedEvents);
    setRegistrations(seedRegistrations);
    setUsers(seedUsers);
    setReviews(seedReviews);
    setNotifications(seedNotifications);
    setSavedByUser({ "usr-student-1": ["evt-102", "evt-104"] });
    notify("Demo data restored to defaults.", "info");
  }, [notify]);

  const unreadCount = useMemo(() => {
    const reader = currentUserId || "guest";
    return notifications.filter((n) => !(n.readBy || []).includes(reader)).length;
  }, [notifications, currentUserId]);

  const activeTicket = useMemo(
    () => registrations.find((r) => r.id === activeTicketId) || null,
    [registrations, activeTicketId]
  );

  const value = useMemo(
    () => ({
      events,
      registrations,
      users,
      user,
      student: user || { name: "Guest", email: "" },
      role,
      savedIds,
      reviews,
      notifications,
      unreadCount,
      toasts,
      confirmState,
      activeTicket,
      login,
      loginDemo,
      signup,
      logout,
      updateProfile,
      changePassword,
      addEvent,
      updateEvent,
      togglePublishEvent,
      duplicateEvent,
      deleteEvent,
      register,
      cancelRegistration,
      promoteFromWaitlist,
      toggleCheckIn,
      checkInByTicketCode,
      toggleSave,
      addReview,
      deleteReview,
      markNotificationRead,
      markAllNotificationsRead,
      publishAnnouncement,
      deleteNotification,
      resetDemo,
      notify,
      dismissToast,
      confirm,
      resolveConfirm,
      openTicket: (id) => setActiveTicketId(id),
      closeTicket: () => setActiveTicketId(null)
    }),
    [
      events,
      registrations,
      users,
      user,
      role,
      savedIds,
      reviews,
      notifications,
      unreadCount,
      toasts,
      confirmState,
      activeTicket,
      login,
      loginDemo,
      signup,
      logout,
      updateProfile,
      changePassword,
      addEvent,
      updateEvent,
      togglePublishEvent,
      duplicateEvent,
      deleteEvent,
      register,
      cancelRegistration,
      promoteFromWaitlist,
      toggleCheckIn,
      checkInByTicketCode,
      toggleSave,
      addReview,
      deleteReview,
      markNotificationRead,
      markAllNotificationsRead,
      publishAnnouncement,
      deleteNotification,
      resetDemo,
      notify,
      dismissToast,
      confirm,
      resolveConfirm
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
