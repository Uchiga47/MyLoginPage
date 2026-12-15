const express = require("express");
const cors = require("cors");
const generateToken = require("./token");
const generateOTP = require("./otp");
const { saveOTP, findOTP, deleteOTP, createUser, findUser, getAllUsers, updateUser, deleteUser } = require('./database');

const app = express();

// Middleware — must be before routes
app.use(cors());
app.use(express.json());

// Temp token storage
const tokenStorage = {};

// Health check
app.get("/", (req, res) => {
    res.send("Client Authentication API is running!");
});

app.get("/test", (req, res) => {
    res.send("Express is working!");
});

// Register
app.post("/register", (req, res) => {
    const { name, email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    const existing = findUser.get(email);
    if (existing) {
        return res.status(409).json({ message: "User already exists" });
    }

    try {
        createUser.run(name || null, email, password);
        return res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Registration failed" });
    }
});

// Login with email + password
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    try {
        const user = findUser.get(email);
        if (!user || user.password !== password) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        return res.json({
            message: "Login successful",
            user: { id: user.id, name: user.name, email: user.email }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Login failed" });
    }
});

// Find user by email
app.post("/find-user", (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    try {
        const user = findUser.get(email);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({ message: "User found successfully", user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not retrieve user" });
    }
});

// Get all users
app.get("/users", (req, res) => {
    try {
        const users = getAllUsers();
        res.status(200).json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not retrieve users" });
    }
});

// Edit user
app.put("/users/:id", (req, res) => {
    const { id } = req.params;
    const { name, email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    try {
        const result = updateUser.run(name || null, email, id);
        if (result.changes === 0) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({ message: "User updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not update user" });
    }
});

// Delete user
app.delete("/users/:id", (req, res) => {
    const { id } = req.params;

    try {
        const result = deleteUser.run(id);
        if (result.changes === 0) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({ message: "User deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not delete user" });
    }
});

// Send OTP
app.post("/send-otp", (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    const { code, codeexpires } = generateOTP();
    saveOTP.run(email, code, codeexpires);

    console.log(`OTP for ${email}: ${code}`);
    res.json({ message: "OTP generated successfully" });
});

// Verify OTP
app.post("/verify-otp", (req, res) => {
    const { email, code } = req.body || {};

    if (!email || !code) {
        return res.status(400).json({ message: "Email and code are required" });
    }

    const storedOTP = findOTP.get(email);
    if (!storedOTP) {
        return res.status(400).json({ message: "No OTP found for this email" });
    }

    if (code !== storedOTP.code) {
        return res.status(400).json({ message: "Invalid OTP" });
    }

    if (Date.now() > storedOTP.expires_at) {
        deleteOTP.run(email);
        return res.status(400).json({ message: "OTP expired" });
    }

    deleteOTP.run(email);
    res.json({ message: "OTP verified successfully!" });
});

// Send magic link
app.post("/send-link", (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    const token = generateToken();
    const expiration = Date.now() + (10 * 60 * 1000);

    tokenStorage[token] = { email, expiration, used: false };

    const loginLink = `http://localhost:5173/verify?token=${token}`;
    console.log("Authentication link:", loginLink);

    res.json({ message: "Authentication link generated", loginLink });
});

// Verify magic link
app.post("/verify-link", (req, res) => {
    const { token } = req.body;

    if (!token) {
        return res.status(400).json({ message: "Authentication token is required" });
    }

    const storedToken = tokenStorage[token];
    if (!storedToken) {
        return res.status(400).json({ message: "Invalid authentication link" });
    }

    if (Date.now() > storedToken.expiration) {
        delete tokenStorage[token];
        return res.status(400).json({ message: "Link has expired" });
    }

    if (storedToken.used) {
        return res.status(400).json({ message: "This link has already been used" });
    }

    storedToken.used = true;

    res.status(200).json({ message: "Authentication successful", email: storedToken.email });
});

// Start server
const PORT = 5001;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
