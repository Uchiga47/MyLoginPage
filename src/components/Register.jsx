import { useState } from "react";
import AuthShell from "./AuthShell";
import { api } from "../api";

function Register({ onOtpSent, onCancel }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setStatus({ type: "error", text: "Email and password are required." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus({ type: "error", text: "Please enter a valid email." });
      return;
    }
    if (password.length < 6) {
      setStatus({ type: "error", text: "Password must be at least 6 characters." });
      return;
    }
    if (password !== confirm) {
      setStatus({ type: "error", text: "Passwords do not match." });
      return;
    }

    setBusy(true);
    setStatus(null);
    try {
      await api("/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password })
      });
      // Registration succeeded — issue the verification code right away.
      await api("/send-otp", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      onOtpSent(email);
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="We'll send a verification code to your email"
      footer={
        <>
          Already have an account?{" "}
          <button type="button" className="link-button" onClick={onCancel}>
            Sign in instead
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        {status && <p className={`status status-${status.type}`}>{status.text}</p>}

        <div className="field">
          <label className="label" htmlFor="reg-name">Name</label>
          <input
            id="reg-name"
            className="input"
            type="text"
            placeholder="Ada Lovelace"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="reg-email">Email</label>
          <input
            id="reg-email"
            className="input"
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="reg-password">Password</label>
          <input
            id="reg-password"
            className="input"
            type="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="reg-confirm">Confirm password</label>
          <input
            id="reg-confirm"
            className="input"
            type="password"
            placeholder="Repeat your password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
          />
        </div>

        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}

export default Register;
