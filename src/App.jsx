import { useState } from "react";
import "./App.css";
import Login from "./components/Login";
import Register from "./components/Register";
import VerifyOtp from "./components/VerifyOtp";
import CheckInbox from "./components/CheckInbox";
import Users from "./Users";

// Screen flow, no router needed:
// login → register → verify OTP → check inbox (magic link) → dashboard.
// The dashboard is only reachable with a session set.
function App() {
  const [view, setView] = useState("login");
  const [session, setSession] = useState(null); // { email, name? }
  const [otpEmail, setOtpEmail] = useState("");
  const [link, setLink] = useState({ email: "", url: "" });

  if (session) {
    return (
      <main className="dash">
        <header className="dash-header">
          <p className="auth-brand">Client Portal</p>
          <div className="dash-session">
            <span className="who">
              Signed in as <strong>{session.name || session.email}</strong>
            </span>
            <button
              className="btn btn-secondary btn-small"
              type="button"
              onClick={() => {
                setSession(null);
                setView("login");
              }}
            >
              Sign out
            </button>
          </div>
        </header>
        <div className="dash-body">
          <Users />
        </div>
      </main>
    );
  }

  if (view === "register") {
    return (
      <Register
        onOtpSent={(email) => {
          setOtpEmail(email);
          setView("otp");
        }}
        onCancel={() => setView("login")}
      />
    );
  }

  if (view === "otp") {
    return <VerifyOtp email={otpEmail} onVerified={(email) => setSession({ email })} />;
  }

  if (view === "inbox") {
    return (
      <CheckInbox
        email={link.email}
        loginLink={link.url}
        onVerified={(email) => setSession({ email })}
      />
    );
  }

  return (
    <Login
      onLogin={(user) => setSession({ email: user.email, name: user.name })}
      onGoToRegister={() => setView("register")}
      onLinkSent={(email, url) => {
        setLink({ email, url });
        setView("inbox");
      }}
    />
  );
}

export default App;
