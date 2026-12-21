import {
  Bell,
  Bookmark,
  CalendarDays,
  CheckCheck,
  LogOut,
  Menu,
  ShieldCheck,
  Ticket,
  User,
  X
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { formatDateTime, getInitials } from "../utils/helpers";

export default function Navbar() {
  const {
    user,
    role,
    savedIds,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    logout,
    loginDemo
  } = useApp();
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const notifRef = useRef(null);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const links =
    role === "admin"
      ? [
          { to: "/admin", label: "Admin console" },
          { to: "/events", label: "Explore events" },
          { to: "/dashboard", label: "Student view" }
        ]
      : user
      ? [
          { to: "/dashboard", label: "Dashboard" },
          { to: "/events", label: "Explore events" },
          { to: "/my-registrations", label: "My tickets" }
        ]
      : [{ to: "/events", label: "Explore events" }];

  const readerId = user?.id || "guest";

  return (
    <header className="topbar">
      <div className="nav-wrap">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">
            <CalendarDays size={19} />
          </span>
          <span>
            Campus<span className="brand-accent">Connect</span>
          </span>
        </Link>

        <button
          type="button"
          className="mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X /> : <Menu />}
        </button>

        <nav className={`nav-links ${open ? "nav-open" : ""}`}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              {link.label}
            </NavLink>
          ))}

          <div className="nav-utilities">
            <Link
              to="/events?filter=saved"
              className="icon-nav-btn"
              aria-label={`Saved events (${savedIds.length})`}
              title="Saved events"
              onClick={() => setOpen(false)}
            >
              <Bookmark size={17} />
              {savedIds.length > 0 && <span className="nav-badge">{savedIds.length}</span>}
            </Link>

            <div className="popover-wrap" ref={notifRef}>
              <button
                type="button"
                className="icon-nav-btn"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setMenuOpen(false);
                }}
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={notifOpen}
              >
                <Bell size={17} />
                {unreadCount > 0 && <span className="nav-badge is-alert">{unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="popover-panel notif-panel">
                  <div className="popover-head">
                    <strong>Announcements &amp; updates</strong>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="popover-action"
                        onClick={markAllNotificationsRead}
                      >
                        <CheckCheck size={13} /> Mark all read
                      </button>
                    )}
                  </div>
                  <div className="notif-list">
                    {notifications.length === 0 ? (
                      <p className="popover-empty">You're all caught up.</p>
                    ) : (
                      notifications.slice(0, 6).map((n) => {
                        const unread = !(n.readBy || []).includes(readerId);
                        return (
                          <button
                            type="button"
                            key={n.id}
                            className={`notif-item ${unread ? "unread" : ""}`}
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifOpen(false);
                              setOpen(false);
                              if (n.eventId) navigate(`/events/${n.eventId}`);
                            }}
                          >
                            <span className={`notif-dot ${n.type === "alert" ? "is-alert" : ""}`} />
                            <div>
                              <strong>{n.title}</strong>
                              <p>{n.message}</p>
                              <small>{formatDateTime(n.createdAt)}</small>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {user ? (
              <div className="popover-wrap" ref={menuRef}>
                <button
                  type="button"
                  className="avatar-trigger"
                  onClick={() => {
                    setMenuOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  aria-label="Account menu"
                  aria-expanded={menuOpen}
                >
                  <span className={`avatar-circle ${role === "admin" ? "admin" : ""}`}>
                    {getInitials(user.name)}
                  </span>
                  <span className="avatar-label">{user.name.split(" ")[0]}</span>
                </button>

                {menuOpen && (
                  <div className="popover-panel account-panel">
                    <div className="account-summary">
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                      <span className={`role-chip ${role}`}>
                        {role === "admin" ? "Administrator" : "Student"}
                      </span>
                    </div>
                    <div className="account-menu-list">
                      <Link
                        to="/profile"
                        onClick={() => {
                          setMenuOpen(false);
                          setOpen(false);
                        }}
                      >
                        <User size={15} /> Profile &amp; settings
                      </Link>
                      <Link
                        to="/my-registrations"
                        onClick={() => {
                          setMenuOpen(false);
                          setOpen(false);
                        }}
                      >
                        <Ticket size={15} /> My tickets
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          loginDemo(role === "admin" ? "student" : "admin");
                          setMenuOpen(false);
                          setOpen(false);
                          navigate(role === "admin" ? "/dashboard" : "/admin");
                        }}
                      >
                        <ShieldCheck size={15} />
                        {role === "admin" ? "Switch to Student demo" : "Switch to Admin demo"}
                      </button>
                      <button
                        type="button"
                        className="danger-item"
                        onClick={() => {
                          logout();
                          setMenuOpen(false);
                          setOpen(false);
                          navigate("/");
                        }}
                      >
                        <LogOut size={15} /> Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="btn btn-primary btn-small"
                onClick={() => setOpen(false)}
              >
                Sign in
              </Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
