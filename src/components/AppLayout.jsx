import { CalendarDays } from "lucide-react";
import { Link, Outlet } from "react-router-dom";
import ConfirmDialog from "./ConfirmDialog";
import Navbar from "./Navbar";
import TicketModal from "./TicketModal";
import ToastHost from "./ToastHost";

export default function AppLayout() {
  return (
    <>
      <Navbar />
      <main className="main-shell">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="brand-mark small">
              <CalendarDays size={15} />
            </span>
            <strong>
              Campus<span className="brand-accent">Connect</span>
            </strong>
            <span className="footer-copy">© 2026 · Built for campus communities</span>
          </div>
          <nav className="footer-links" aria-label="Footer navigation">
            <Link to="/events">Events</Link>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/my-registrations">My tickets</Link>
            <Link to="/admin">Admin</Link>
            <Link to="/profile">Profile</Link>
          </nav>
        </div>
      </footer>
      <TicketModal />
      <ConfirmDialog />
      <ToastHost />
    </>
  );
}
