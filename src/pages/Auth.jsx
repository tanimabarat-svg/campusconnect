import { Eye, EyeOff, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { DEMO_CREDENTIALS } from "../data/seed";

export default function Auth({ defaultMode = "login" }) {
  const { login, loginDemo, signup } = useApp();
  const [mode, setMode] = useState(defaultMode);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const nextUrl = searchParams.get("next");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
    year: "1st Year",
    studentId: ""
  });

  const redirect = (user) => {
    if (nextUrl && nextUrl.startsWith("/")) {
      navigate(nextUrl);
      return;
    }
    navigate(user?.role === "admin" ? "/admin" : "/dashboard");
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const res =
      mode === "login"
        ? await login(form.email, form.password)
        : await signup(form);
    if (!res.ok) setError(res.message);
    else redirect(res.user);
  };

  const handleDemo = (demoRole) => {
    const res = loginDemo(demoRole);
    if (res.ok) redirect(res.user);
  };

  return (
    <div className="page narrow-page">
      <div className="form-card auth-card">
        <span className="eyebrow">
          <Sparkles size={13} /> CAMPUSCONNECT ACCOUNT
        </span>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="muted">
          {mode === "login"
            ? "Sign in to access your QR event passes, saved bookmarks, and dashboard."
            : "Join CampusConnect to reserve seats, track events, and share feedback."}
        </p>

        <div className="auth-switch">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === "signup" ? "active" : ""}
            onClick={() => {
              setMode("signup");
              setError("");
            }}
          >
            Create account
          </button>
        </div>

        {error && <div className="alert error">{error}</div>}

        <form className="event-form" onSubmit={submit}>
          <div className="form-grid">
            {mode === "signup" && (
              <>
                <label className="field full">
                  Full name *
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Alex Morgan"
                  />
                </label>
                <label className="field">
                  Department
                  <input
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    placeholder="Computer Science"
                  />
                </label>
                <label className="field">
                  Academic year
                  <select
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                  >
                    {["1st Year", "2nd Year", "3rd Year", "4th Year", "Postgraduate"].map(
                      (y) => (
                        <option key={y}>{y}</option>
                      )
                    )}
                  </select>
                </label>
              </>
            )}

            <label className="field full">
              College email *
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@college.edu"
              />
            </label>

            <label className="field full">
              Password *
              <div className="password-input-wrap">
                <input
                  required
                  type={showPw ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={mode === "signup" ? "Minimum 6 characters" : "Enter password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
          </div>

          <button type="submit" className="btn btn-primary btn-wide">
            {mode === "login" ? "Sign in →" : "Create account →"}
          </button>
        </form>

        <div className="demo-divider">
          <span>OR TRY INSTANT DEMO ACCESS</span>
        </div>

        <div className="demo-btn-grid">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => handleDemo("student")}
          >
            <UserCheck size={16} /> Student demo
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => handleDemo("admin")}
          >
            <ShieldCheck size={16} /> Admin demo
          </button>
        </div>

        <div className="demo-creds-note">
          <small>
            <strong>Demo Student:</strong> {DEMO_CREDENTIALS.student.email} /{" "}
            <code>{DEMO_CREDENTIALS.student.password}</code>
          </small>
          <small>
            <strong>Demo Admin:</strong> {DEMO_CREDENTIALS.admin.email} /{" "}
            <code>{DEMO_CREDENTIALS.admin.password}</code>
          </small>
          <small className="storage-disclaimer">
            Data is persisted in your browser's local storage so this Vercel deployment runs
            instantly with zero backend setup.
          </small>
        </div>
      </div>
    </div>
  );
}
