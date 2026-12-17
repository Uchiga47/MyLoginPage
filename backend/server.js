require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const generateToken = require("./token");
const generateOTP = require("./otp");
const {
    saveOTP, findOTP, deleteOTP,
    createUser, findUser, getAllUsers, updateUser, deleteUser,
    saveToken, findToken, useToken, deleteToken
} = require('./database');

const app = express();

// Middleware — must be before routes
app.use(cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
    res.send("Client Authentication API is running!");
});

app.get("/test", (req, res) => {
    res.send("Express is working!");
});

// Register
app.post("/register", async (req, res) => {
    const { name, email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    try {
        const existing = await findUser(email);
        if (existing) {
            return res.status(409).json({ message: "User already exists" });
        }

        // Store only the hash; the plaintext password is never persisted.
        const passwordHash = await bcrypt.hash(password, 10);
        await createUser(name || null, email, passwordHash);
        return res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Registration failed" });
    }
});

// Login with email + password
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    try {
        const user = await findUser(email);
        // Compare against the stored hash; never against stored plaintext.
        const valid = user ? await bcrypt.compare(password, user.password) : false;
        if (!valid) {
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
app.post("/find-user", async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    try {
        const user = await findUser(email);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({ message: "User found successfully", user: { id: user.id, name: user.name, email: user.email } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not retrieve user" });
    }
});

// Get all users
app.get("/users", async (req, res) => {
    try {
        const users = await getAllUsers();
        res.status(200).json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not retrieve users" });
    }
});

// Edit user
app.put("/users/:id", async (req, res) => {
    const { id } = req.params;
    const { name, email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    try {
        const changes = await updateUser(name || null, email, id);
        if (changes === 0) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({ message: "User updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not update user" });
    }
});

// Delete user
app.delete("/users/:id", async (req, res) => {
    const { id } = req.params;

    try {
        const changes = await deleteUser(id);
        if (changes === 0) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({ message: "User deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not delete user" });
    }
});

// Send OTP
app.post("/send-otp", async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    try {
        const { code, codeexpires } = generateOTP();
        await saveOTP(email, code, codeexpires);

        console.log(`OTP for ${email}: ${code}`);
        res.json({ message: "OTP generated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not generate OTP" });
    }
});

// Verify OTP
app.post("/verify-otp", async (req, res) => {
    const { email, code } = req.body || {};

    if (!email || !code) {
        return res.status(400).json({ message: "Email and code are required" });
    }

    try {
        const storedOTP = await findOTP(email);
        if (!storedOTP) {
            return res.status(400).json({ message: "No OTP found for this email" });
        }

        if (code !== storedOTP.code) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        if (Date.now() > Number(storedOTP.expires_at)) {
            await deleteOTP(email);
            return res.status(400).json({ message: "OTP expired" });
        }

        await deleteOTP(email);
        res.json({ message: "OTP verified successfully!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not verify OTP" });
    }
});

// Send magic link
app.post("/send-link", async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    try {
        const token = generateToken();
        const expiration = Date.now() + (10 * 60 * 1000);

        await saveToken(token, email, expiration);

        const loginLink = `http://localhost:5173/verify?token=${token}`;
        console.log("Authentication link:", loginLink);

        res.json({ message: "Authentication link generated", loginLink });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not generate link" });
    }
});

// Verify magic link
app.post("/verify-link", async (req, res) => {
    const { token } = req.body;

    if (!token) {
        return res.status(400).json({ message: "Authentication token is required" });
    }

    try {
        const storedToken = await findToken(token);
        if (!storedToken) {
            return res.status(400).json({ message: "Invalid authentication link" });
        }

        if (Date.now() > Number(storedToken.expires_at)) {
            await deleteToken(token);
            return res.status(400).json({ message: "Link has expired" });
        }

        if (storedToken.used) {
            return res.status(400).json({ message: "This link has already been used" });
        }

        await useToken(token);

        res.status(200).json({ message: "Authentication successful", email: storedToken.email });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not verify link" });
    }
});

// Start server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
