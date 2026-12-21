import { Lock, ShieldCheck, UserCheck } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loginDemo } = useApp();
  const location = useLocation();

  if (!user) {
    return (
      <div className="page narrow-page">
        <div className="empty-state gate-card">
          <span className="gate-icon">
            <Lock size={28} />
          </span>
          <h2>Sign in required</h2>
          <p>
            Sign in with your CampusConnect account to access this page, track tickets, and
            manage your campus schedule.
          </p>
          <div className="gate-actions">
            <Link
              className="btn btn-primary"
              to={`/login?next=${encodeURIComponent(location.pathname)}`}
            >
              Sign in / Create account
            </Link>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => loginDemo(requireAdmin ? "admin" : "student")}
            >
              <UserCheck size={16} /> Try {requireAdmin ? "Admin" : "Student"} demo
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (requireAdmin && user.role !== "admin") {
    return (
      <div className="page narrow-page">
        <div className="empty-state gate-card">
          <span className="gate-icon warn">
            <ShieldCheck size={28} />
          </span>
          <h2>Admin access required</h2>
          <p>
            You're currently signed in as <strong>{user.name}</strong> (Student). Switch to an
            administrator account to manage events, attendees, and announcements.
          </p>
          <div className="gate-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => loginDemo("admin")}
            >
              <ShieldCheck size={16} /> Switch to Admin demo
            </button>
            <Link className="btn btn-light" to="/dashboard">
              Back to student dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
