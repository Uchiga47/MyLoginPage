import { useState } from "react";
import AuthShell from "./AuthShell";
import { api } from "../api";

function CheckInbox({ email, loginLink, onVerified }) {
  const [status, setStatus] = useState({
    type: "info",
    text: `We sent a sign-in link to ${email}. It expires in 10 minutes.`
  });
  const [busy, setBusy] = useState(false);

  // In production the user clicks the emailed link, which lands on
  // /verify?token=... and the frontend completes this same call.
  // In local development the backend returns the link directly,
  // so we verify the token here.
  const token = loginLink ? new URL(loginLink).searchParams.get("token") : null;

  const handleComplete = async () => {
    if (!token) {
      setStatus({ type: "error", text: "No sign-in token was provided." });
      return;
    }
    setBusy(true);
    try {
      const data = await api("/verify-link", {
        method: "POST",
        body: JSON.stringify({ token })
      });
      setStatus({ type: "success", text: data.message });
      onVerified(data.email || email);
    } catch (error) {
      setStatus({ type: "error", text: error.message });
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Check your inbox" subtitle="One click and you're in">
      {status && <p className={`status status-${status.type}`}>{status.text}</p>}

      <button className="btn btn-primary" type="button" onClick={handleComplete} disabled={busy}>
        {busy ? "Authenticating..." : "Complete sign-in"}
      </button>

      {loginLink && (
        <p className="inbox-link">
          Dev link:{" "}
          <a href={loginLink} onClick={(e) => { e.preventDefault(); handleComplete(); }}>
            {loginLink}
          </a>
        </p>
      )}
    </AuthShell>
  );
}

export default CheckInbox;
