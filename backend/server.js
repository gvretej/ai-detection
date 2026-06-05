require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDb, db } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS so our React frontend (running on Vite) can talk to the backend
app.use(cors({
  origin: '*', // For development, allow all origins
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets if necessary
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Initialize XAMPP MySQL / Mock database
initDb();

// Import Routes
const { router: authRouter } = require('./routes/auth');
const detectorRouter = require('./routes/detector');
const reportsRouter = require('./routes/reports');
const adminRouter = require('./routes/admin');

// Mount API Endpoints
app.use('/api/auth', authRouter);
app.use('/api/detector', detectorRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/admin', adminRouter);

// Database Health / Connectivity Route
app.get('/api/status', (req, res) => {
  res.json({
    status: "online",
    service: "TruthLens API Server",
    database: db.isFallback() ? "JSON File DB Fallback (MySQL Offline)" : "XAMPP MySQL Connected",
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled Server Error:", err.stack);
  res.status(500).json({ error: err.message || "An unexpected server error occurred." });
});

// Start Server
app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`TruthLens Backend running on port ${PORT}`);
  console.log(`API URL: http://localhost:${PORT}`);
  console.log(`=========================================`);
});
