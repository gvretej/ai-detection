const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { verifyToken } = require('./auth');

// Middleware to verify Admin status
function verifyAdmin(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: "Access denied. Admin privileges required." });
  }
}

// 1. Get Global System Stats & Analytics
router.get('/stats', verifyToken, verifyAdmin, async (req, res) => {
  try {
    // Counts
    const [userCountRows] = await db.query("SELECT COUNT(*) as count FROM users");
    const [reportCountRows] = await db.query("SELECT COUNT(*) as count FROM reports");
    
    const userCount = userCountRows[0]?.count || 0;
    const scanCount = reportCountRows[0]?.count || 0;

    // Load metrics from system_stats
    const [statRows] = await db.query("SELECT * FROM system_stats");
    const totalScansMetric = statRows.find(s => s.metric_name === 'total_scans')?.metric_value || scanCount;
    const totalWordsMetric = statRows.find(s => s.metric_name === 'total_words_analyzed')?.metric_value || 0;

    // Subscription breakdown
    const [subRows] = await db.query("SELECT subscription, COUNT(*) as count FROM users GROUP BY subscription");
    const subscriptions = { free: 0, pro: 0, enterprise: 0 };
    if (subRows) {
      subRows.forEach(row => {
        if (subscriptions.hasOwnProperty(row.subscription)) {
          subscriptions[row.subscription] = row.count;
        }
      });
    }

    // Activity timeline mockup data for graphs
    const activityTimeline = [
      { date: "May 29", scans: 140, words: 45000 },
      { date: "May 30", scans: 180, words: 58000 },
      { date: "May 31", scans: 165, words: 51000 },
      { date: "Jun 01", scans: 210, words: 68000 },
      { date: "Jun 02", scans: 245, words: 79000 },
      { date: "Jun 03", scans: 290, words: 91000 },
      { date: "Jun 04", scans: totalScansMetric, words: totalWordsMetric }
    ];

    res.json({
      totalUsers: userCount,
      totalScans: totalScansMetric,
      totalWordsAnalyzed: totalWordsMetric,
      subscriptions,
      activityTimeline
    });
  } catch (error) {
    console.error("Get admin stats error:", error);
    res.status(500).json({ error: "Internal Server Error loading admin statistics." });
  }
});

// 2. List all users
router.get('/users', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, email, role, subscription, words_scanned, word_limit, created_at FROM users ORDER BY created_at DESC"
    );
    res.json({ users: rows || [] });
  } catch (error) {
    console.error("Admin get users error:", error);
    res.status(500).json({ error: "Internal Server Error retrieving users list." });
  }
});

// 3. Update User Subscription Tier / Word Limit
router.put('/users/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    const { subscription, wordLimit } = req.body;

    if (!subscription || wordLimit === undefined) {
      return res.status(400).json({ error: "Please provide subscription tier and word limit." });
    }

    // Validate subscription
    if (!['free', 'pro', 'enterprise'].includes(subscription)) {
      return res.status(400).json({ error: "Invalid subscription tier." });
    }

    await db.query(
      "UPDATE users SET subscription = ?, word_limit = ? WHERE id = ?",
      [subscription, wordLimit, userId]
    );

    res.json({ message: "User status and word quota updated successfully." });
  } catch (error) {
    console.error("Admin update user error:", error);
    res.status(500).json({ error: "Internal Server Error updating user." });
  }
});

// 4. Login History (Admin only)
router.get('/login-history', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT lh.id, lh.email, lh.status, lh.ip_address, lh.user_agent, lh.created_at,
              u.name as user_name, u.role as user_role
       FROM login_history lh
       LEFT JOIN users u ON lh.user_id = u.id
       ORDER BY lh.created_at DESC
       LIMIT 100`
    );
    res.json({ history: rows || [] });
  } catch (error) {
    console.error("Login history error:", error);
    res.status(500).json({ error: "Internal Server Error fetching login history." });
  }
});

module.exports = router;
