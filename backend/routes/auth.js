const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'truthlens_super_secret_key_123';

// Middleware to verify JWT token
function verifyToken(req, res, next) {
  const token = req.headers['authorization']?.split(' ')[1];
  
  if (!token) {
    return res.status(403).json({ error: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

// 1. Sign Up Route
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Please fill in all fields." });
    }

    // Check if user already exists
    const [existing] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (existing && existing.length > 0) {
      return res.status(400).json({ error: "Email is already registered." });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Default settings: user role, free plan (1000 words limit)
    const result = await db.query(
      "INSERT INTO users (name, email, password, role, subscription, word_limit) VALUES (?, ?, ?, ?, ?, ?)",
      [name, email, hashedPassword, 'user', 'free', 1000]
    );

    const userId = result[0].insertId;

    // Create Token
    const token = jwt.sign(
      { id: userId, name, email, role: 'user', subscription: 'free' },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: "Registration successful!",
      token,
      user: { id: userId, name, email, role: 'user', subscription: 'free', words_scanned: 0, word_limit: 1000 }
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ error: "Internal Server Error during registration." });
  }
});

// 2. Login Route
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const userAgent = (req.headers['user-agent'] || '').substring(0, 300);

    if (!email || !password) {
      return res.status(400).json({ error: "Please enter your email and password." });
    }

    // Check if user exists
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (!rows || rows.length === 0) {
      // Log failed attempt
      await db.query(
        "INSERT INTO login_history (user_id, email, status, ip_address, user_agent) VALUES (?, ?, ?, ?, ?)",
        [null, email, 'failed', ip, userAgent]
      ).catch(() => {});
      return res.status(400).json({ error: "Invalid email or password." });
    }

    const user = rows[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      // Log failed attempt
      await db.query(
        "INSERT INTO login_history (user_id, email, status, ip_address, user_agent) VALUES (?, ?, ?, ?, ?)",
        [user.id, email, 'failed', ip, userAgent]
      ).catch(() => {});
      return res.status(400).json({ error: "Invalid email or password." });
    }

    // Log successful login
    await db.query(
      "INSERT INTO login_history (user_id, email, status, ip_address, user_agent) VALUES (?, ?, ?, ?, ?)",
      [user.id, email, 'success', ip, userAgent]
    ).catch(() => {});

    // Create Token
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role, subscription: user.subscription },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        subscription: user.subscription,
        words_scanned: user.words_scanned,
        word_limit: user.word_limit
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal Server Error during login." });
  }
});

// 3. Reset / Forgot Password Route (Simulated Update)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({ error: "Please provide your email and new password." });
    }

    // Check if user exists
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (!rows || rows.length === 0) {
      return res.status(400).json({ error: "No account found with this email." });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    await db.query("UPDATE users SET password = ? WHERE email = ?", [hashedPassword, email]);

    res.json({ message: "Password updated successfully! You can now log in." });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ error: "Internal Server Error resetting password." });
  }
});

// 4. Get Current User Route
router.get('/me', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, name, email, role, subscription, words_scanned, word_limit FROM users WHERE id = ?", [req.user.id]);
    if (!rows || rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }
    res.json({ user: rows[0] });
  } catch (error) {
    console.error("Get user profile error:", error);
    res.status(500).json({ error: "Internal Server Error retrieving profile." });
  }
});

module.exports = {
  router,
  verifyToken
};
