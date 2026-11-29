import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";

import { API_URL, TOKEN_KEY, fetchCurrentUser, readError } from "../lib/api";
import { SafeImage } from "../components/ui";
import heroBackground from "../assets/hero/hero-background.jpg";
import "./AuthPage.css";

const COPY = {
  login: {
    title: "Welcome back",
    subtitle: "Log in to continue planning your Cambodia trip.",
    button: "Log in",
    busy: "Logging in…",
    switchText: "New to TovNa?",
    switchLink: "Create account",
    switchTo: "/signup",
  },
  signup: {
    title: "Create your account",
    subtitle: "Start planning your Cambodia trip in minutes.",
    button: "Create account",
    busy: "Creating account…",
    switchText: "Already have an account?",
    switchLink: "Log in",
    switchTo: "/login",
  },
};

async function postAuth(path, payload) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) throw new Error(readError(data));

  return data;
}

function EyeIcon({ open }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {!open && <path d="M4 4l16 16" />}
    </svg>
  );
}

export default function AuthPage({
  mode = "login",
  user,
  authReady = true,
  onSuccess,
}) {
  const isSignup = mode === "signup";
  const copy = COPY[mode];
  const location = useLocation();

  // Where the person came from (for example a tour they wanted to book).
  const from = location.state?.from;
  const returnTo =
    from?.pathname && !["/login", "/signup"].includes(from.pathname)
      ? `${from.pathname}${from.search || ""}${from.hash || ""}`
      : null;

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const previous = document.title;
    document.title = `${isSignup ? "Create account" : "Log in"} · TovNa`;
    setError("");
    return () => {
      document.title = previous;
    };
  }, [isSignup]);

  const update = (event) =>
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

  // Already logged in (or just logged in): leave this page.
  if (authReady && user) {
    return (
      <Navigate
        to={returnTo ?? (user.role === "admin" ? "/admin" : "/")}
        replace
      />
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const name = form.name.trim();
    const email = form.email.trim();
    const { password } = form;

    if (isSignup && !name) return setError("Please enter your full name.");
    if (!email.includes("@")) {
      return setError("Please enter a valid email address.");
    }
    if (!password) return setError("Please enter your password.");
    if (isSignup && password.length < 8) {
      return setError("Password must contain at least 8 characters.");
    }

    setError("");
    setSubmitting(true);

    let registered = false;

    try {
      if (isSignup) {
        // Same payload as before: first word = first name, the rest = last name.
        const [firstName, ...rest] = name.split(/\s+/);

        await postAuth("/auth/register", {
          first_name: firstName,
          last_name: rest.join(" ") || "-",
          email,
          password,
        });
        registered = true;
      }

      // Log in straight away (also right after signing up).
      const data = await postAuth("/auth/login", { email, password });
      localStorage.setItem(TOKEN_KEY, data.access_token);

      const currentUser = await fetchCurrentUser(data.access_token);

      // App.jsx saves the user, and this page then redirects.
      onSuccess?.(currentUser);
    } catch (err) {
      console.error("Authentication error:", err);
      localStorage.removeItem(TOKEN_KEY);

      if (err instanceof TypeError) {
        setError(
          "Cannot connect to the TovNa server. Make sure your FastAPI backend is running.",
        );
      } else if (registered) {
        setError(
          "Your account was created, but we couldn't log you in automatically. Please log in.",
        );
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  // The session is still being checked (token saved from an earlier visit).
  if (!authReady) {
    return (
      <main className="au-page au-page--loading">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      </main>
    );
  }

  return (
    <main className="au-page">
      {/* ---------- Brand panel ---------- */}
      <aside className="au-brand">
        <SafeImage src={heroBackground} alt="" eager className="au-brand-img" />
        <div className="au-brand-shade" />

        <div className="au-brand-content">
          <Link to="/" className="au-logo">
            <span className="au-logo-mark" aria-hidden="true">
              T
            </span>
            <span>
              <span className="au-logo-a">Tov</span>
              <span className="au-logo-b">Na</span>
            </span>
          </Link>

          <h2>Explore Cambodia your way</h2>
          <p>
            Discover destinations, book tours and plan the perfect trip with
            TovNa.
          </p>

          <ul className="au-points">
            <li>Book tours, hotels and transport in one place</li>
            <li>Track your bookings and payments</li>
            <li>Plan with the TovNa AI assistant</li>
          </ul>
        </div>
      </aside>

      {/* ---------- Form ---------- */}
      <section className="au-panel">
        <div className="au-card">
          <Link to="/" className="au-back">
            ← Back to home
          </Link>

          <h1>{copy.title}</h1>
          <p className="au-sub">
            {returnTo ? "Please log in to continue." : copy.subtitle}
          </p>

          {error && (
            <div className="au-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="au-form">
            {isSignup && (
              <div className="au-field">
                <label htmlFor="au-name">Full name</label>
                <input
                  id="au-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={update}
                  autoComplete="name"
                  placeholder="Sok Dara"
                  required
                />
              </div>
            )}

            <div className="au-field">
              <label htmlFor="au-email">Email</label>
              <input
                id="au-email"
                name="email"
                type="email"
                value={form.email}
                onChange={update}
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="au-field">
              <label htmlFor="au-password">Password</label>
              <div className="au-password">
                <input
                  id="au-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={update}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  placeholder={
                    isSignup ? "At least 8 characters" : "Your password"
                  }
                  required
                />
                <button
                  type="button"
                  className="au-eye"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>

              {isSignup && (
                <small
                  className={`au-hint ${form.password.length >= 8 ? "is-ok" : ""}`}
                >
                  {form.password.length >= 8 ? "✓ " : ""}Use at least 8
                  characters.
                </small>
              )}
            </div>

            <button type="submit" className="au-submit" disabled={submitting}>
              {submitting ? copy.busy : copy.button}
            </button>
          </form>

          <p className="au-switch">
            {copy.switchText}{" "}
            <Link to={copy.switchTo} state={location.state}>
              {copy.switchLink}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
