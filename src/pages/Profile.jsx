import { KeyRound, LogOut, Save, ShieldCheck, User } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { getInitials } from "../utils/helpers";

export default function Profile() {
  const { user, updateProfile, changePassword, logout } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    studentId: user?.studentId || "",
    department: user?.department || "",
    year: user?.year || "1st Year",
    phone: user?.phone || "",
    bio: user?.bio || "",
    emailAlerts: Boolean(user?.emailAlerts)
  });
  const [profileError, setProfileError] = useState("");

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwError, setPwError] = useState("");

  const onSaveProfile = (e) => {
    e.preventDefault();
    setProfileError("");
    const res = updateProfile(form);
    if (!res.ok) setProfileError(res.message);
  };

  const onChangePw = async (e) => {
    e.preventDefault();
    setPwError("");
    if (pw.next !== pw.confirm) {
      setPwError("New passwords do not match.");
      return;
    }
    const res = await changePassword(pw.current, pw.next);
    if (!res.ok) setPwError(res.message);
    else setPw({ current: "", next: "", confirm: "" });
  };

  return (
    <div className="page narrow-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ACCOUNT SETTINGS</span>
          <h1>Profile &amp; preferences</h1>
          <p>Keep your campus identity up to date for instant event registration.</p>
        </div>
        <button
          type="button"
          className="btn btn-light"
          onClick={() => {
            logout();
            navigate("/");
          }}
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>

      <div className="profile-banner">
        <span className={`avatar-circle large ${user?.role === "admin" ? "admin" : ""}`}>
          {getInitials(user?.name)}
        </span>
        <div>
          <h2>{user?.name}</h2>
          <p>{user?.email}</p>
          <span className={`role-chip ${user?.role}`}>
            {user?.role === "admin" ? (
              <>
                <ShieldCheck size={12} /> Administrator
              </>
            ) : (
              <>
                <User size={12} /> Student
              </>
            )}
          </span>
        </div>
      </div>

      <section className="form-card profile-section">
        <h2>Personal details</h2>
        {profileError && <div className="alert error">{profileError}</div>}
        <form className="event-form" onSubmit={onSaveProfile}>
          <div className="form-grid">
            <label className="field">
              Full name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label className="field">
              College email
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label className="field">
              Student / Staff ID
              <input
                value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              />
            </label>
            <label className="field">
              Phone number
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>
            <label className="field">
              Department
              <input
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              />
            </label>
            <label className="field">
              Academic year
              <select
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
              >
                {[
                  "1st Year",
                  "2nd Year",
                  "3rd Year",
                  "4th Year",
                  "Postgraduate",
                  "Staff"
                ].map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
            <label className="field full">
              Short bio
              <textarea
                rows="3"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Tell clubs and event hosts a bit about your interests..."
              />
            </label>
            <label className="checkbox-field full">
              <input
                type="checkbox"
                checked={form.emailAlerts}
                onChange={(e) => setForm({ ...form, emailAlerts: e.target.checked })}
              />
              <span>Receive reminders and waitlist promotion alerts</span>
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              <Save size={15} /> Save profile
            </button>
          </div>
        </form>
      </section>

      <section className="form-card profile-section">
        <h2>
          <KeyRound size={18} /> Change password
        </h2>
        {pwError && <div className="alert error">{pwError}</div>}
        <form className="event-form" onSubmit={onChangePw}>
          <div className="form-grid">
            <label className="field full">
              Current password
              <input
                required
                type="password"
                value={pw.current}
                onChange={(e) => setPw({ ...pw, current: e.target.value })}
              />
            </label>
            <label className="field">
              New password
              <input
                required
                type="password"
                value={pw.next}
                onChange={(e) => setPw({ ...pw, next: e.target.value })}
                placeholder="At least 6 characters"
              />
            </label>
            <label className="field">
              Confirm new password
              <input
                required
                type="password"
                value={pw.confirm}
                onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
              />
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-outline">
              Update password
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
