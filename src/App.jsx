import { useState } from 'react';
import './App.css'
import Users from "./Users";

function App() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [refresh, setRefresh] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Frontend validation
    if (!email || !password) {
      setMessage("All fields are required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage("Please enter a valid email.");
      return;
    }

    try {
      // Step 1: Register the user
      const registerResponse = await fetch("http://localhost:5001/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const registerData = await registerResponse.json();

      // If registration fails (e.g. user already exists), stop and show the message
      if (!registerResponse.ok) {
        setMessage(registerData.message);
        return;
      }

      // Step 2: Send OTP after successful registration
      const otpResponse = await fetch("http://localhost:5001/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const otpData = await otpResponse.json();
      setMessage(otpData.message);
      setRefresh(r => r + 1); // trigger Users to re-fetch

    } catch (error) {
      console.error("Error:", error);
      setMessage("Something went wrong. Please try again.");
    }
  };

  return (
    <div>
      <h1>CLIENT LOGIN</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        /><br />
        <input
          type="text"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        /><br />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        /><br />
        <button type="submit">Register & Send OTP</button>
      </form>
      <p>{message}</p>
      <Users refresh={refresh} />
    </div>
  );
}

export default App;
