const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

const app = express();
app.use(cors());
app.use(express.json());

const SECRET_KEY = process.env.SECRET_KEY || "SUPER_SECRET_KEY_12345";
const usersFile = path.join(__dirname, "models", "users.json");

if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, JSON.stringify([], null, 2));
}
function getUsers() {
    try {
        return JSON.parse(fs.readFileSync(usersFile, "utf8"));
    } catch (err) {
        console.error("Error reading users.json:", err);
        return [];
    }
}
function saveUsers(users) {
    try {
        fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
    } catch (err) {
        console.error("Error saving users.json:", err);
    }
}

// ===============================
// REGISTER USER
// ===============================
app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password)
            return res.status(400).json({ message: "All fields are required." });

        let users = getUsers();

        if (users.find(u => u.email === email))
            return res.status(400).json({ message: "Email already registered." });

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = {
            id: Date.now(),
            name,
            email,
            password: hashedPassword
        };

        users.push(newUser);
        saveUsers(users);

        res.status(201).json({ message: "Registered successfully." });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

// ===============================
// LOGIN USER
// ===============================
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        let users = getUsers();
        let user = users.find(u => u.email === email);
        
        if (!user)
            return res.status(401).json({ message: "Invalid credentials." });

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch)
            return res.status(401).json({ message: "Invalid credentials." });

        const token = jwt.sign(
            { id: user.id, email: user.email, name: user.name },
            SECRET_KEY,
            { expiresIn: "2h" }
        );

        res.json({ message: "Login successful", token, name: user.name });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

// ===============================
// PROTECTED DASHBOARD API
// ===============================
app.get("/api/dashboard", (req, res) => {
    const authHeader = req.headers.authorization;

    if (!authHeader)
        return res.status(403).json({ message: "No token provided" });

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        res.json({
            message: "Dashboard Access Granted",
            user: decoded
        });
    } catch (err) {
        res.status(401).json({ message: "Invalid or expired token" });
    }
});

// ===============================
// SERVER START
// ===============================
app.listen(5000, () => {
    console.log("Backend running on http://localhost:5000");
});
