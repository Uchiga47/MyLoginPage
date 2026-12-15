import { useState } from "react";
import AuthShell from "./AuthShell";
import { api } from "../api";

function VerifyOtp({ email, onVerified }) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState({ type: "info", text: `We sent a 5-digit code to ${email}.` });
  const [busy, setBusy] = useState(null); // "verify" | "resend"

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!/^\d{5}$/.test(code)) {
      setStatus({ type: "error", text: "Enter the 5-digit code from your email." });
      return;
    }
    setBusy("verify");
    try {
      const data = await api("/verify-otp", {
        method: "POST",
        body: JSON.stringify({ email, code })
      });
      setStatus({ type: "success", text: data.message });
      onVerified(email);
    } catch (error) {
      setStatus({ type: "error", text: error.message });
      setBusy(null);
    }
  };

  const handleResend = async () => {
    setBusy("resend");
    try {
      await api("/send-otp", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      setStatus({ type: "info", text: "A new code is on its way." });
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    } finally {
      setBusy(null);
    }
  };

  return (
    <AuthShell title="Verify your email" subtitle="Enter the code we sent you">
      <form onSubmit={handleVerify}>
        {status && <p className={`status status-${status.type}`}>{status.text}</p>}

        <div className="field">
          <label className="label" htmlFor="otp-code">Verification code</label>
          <input
            id="otp-code"
            className="input otp-input"
            type="text"
            inputMode="numeric"
            maxLength={5}
            placeholder="•••••"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            autoFocus
          />
        </div>

        <button className="btn btn-primary" type="submit" disabled={busy === "verify"}>
          {busy === "verify" ? "Verifying..." : "Verify code"}
        </button>
      </form>

      <div className="auth-footer">
        Didn't get it?{" "}
        <button
          type="button"
          className="link-button"
          onClick={handleResend}
          disabled={busy === "resend"}
        >
          Send a new code
        </button>
      </div>
    </AuthShell>
  );
}

export default VerifyOtp;
