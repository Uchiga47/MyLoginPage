import React, { useState } from "react";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const handleLogin = (e) => {
        e.preventDefault();

        if (!email || !password) {
            setMessage("Please fill in all fields.");
            return;
        }
        if (!email.includes("@")) {
            setMessage("Invalid Email Address.");
            return;
        }

        // Temporary test credentials
        const validEmail = "client@gmail.com";
        const validPassword = "123456";

        if (email === validEmail && password === validPassword) {
            setMessage("Login Successful");
        } else {
            setMessage("Invalid Email or Password.");
        }
    };

    return (
        <form onSubmit={handleLogin}>
            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit">Login</button>
            <p>{message}</p>
        </form>
    );
}

export default Login;
