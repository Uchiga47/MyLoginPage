import { useState } from "react";
import AuthShell from "./AuthShell";
import { api } from "../api";

function Login({ onLogin, onGoToRegister, onLinkSent }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState(null); // { type: "error" | "info", text }
  const [busy, setBusy] = useState(null); // "login" | "link"

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validEmail || !password) {
      setStatus({ type: "error", text: "Enter a valid email and password." });
      return;
    }
    setBusy("login");
    setStatus(null);
    try {
      const data = await api("/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      onLogin(data.user);
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    } finally {
      setBusy(null);
    }
  };

  const handleMagicLink = async () => {
    if (!validEmail) {
      setStatus({ type: "error", text: "Enter your email first, then request a link." });
      return;
    }
    setBusy("link");
    setStatus(null);
    try {
      const data = await api("/send-link", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      onLinkSent(email, data.loginLink);
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    } finally {
      setBusy(null);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your account"
      footer={
        <>
          New here?{" "}
          <button type="button" className="link-button" onClick={onGoToRegister}>
            Create an account
          </button>
        </>
      }
    >
      <form onSubmit={handleLogin}>
        {status && <p className={`status status-${status.type}`}>{status.text}</p>}

        <div className="field">
          <label className="label" htmlFor="login-email">Email</label>
          <input
            id="login-email"
            className="input"
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="login-password">Password</label>
          <input
            id="login-password"
            className="input"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>

        <button className="btn btn-primary" type="submit" disabled={busy === "login"}>
          {busy === "login" ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="auth-divider">or</div>

      <button
        className="btn btn-secondary"
        type="button"
        onClick={handleMagicLink}
        disabled={busy === "link"}
      >
        {busy === "link" ? "Sending link..." : "✉ Email me a one-time login link"}
      </button>
    </AuthShell>
  );
}

export default Login;
