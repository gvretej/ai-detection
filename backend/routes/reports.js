const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { verifyToken } = require('./auth');

// 1. Get all reports for logged-in user
router.get('/', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, title, ai_score, human_score, confidence_score, total_words, created_at FROM reports WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json({ reports: rows || [] });
  } catch (error) {
    console.error("Get reports error:", error);
    res.status(500).json({ error: "Internal Server Error retrieving reports." });
  }
});

// 2. Get specific report details
router.get('/:id', async (req, res) => {
  try {
    const reportId = req.params.id;
    const [rows] = await db.query("SELECT * FROM reports WHERE id = ?", [reportId]);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ error: "Report not found." });
    }

    const report = rows[0];
    // Parse sentence details if it's stored as string
    let sentences = [];
    try {
      sentences = typeof report.sentence_details === 'string' 
        ? JSON.parse(report.sentence_details) 
        : report.sentence_details;
    } catch (e) {
      sentences = [];
    }

    res.json({
      ...report,
      sentences
    });
  } catch (error) {
    console.error("Get single report error:", error);
    res.status(500).json({ error: "Internal Server Error retrieving report details." });
  }
});

// 3. Delete report
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const reportId = req.params.id;
    const userId = req.user.id;

    // Verify ownership
    const [rows] = await db.query("SELECT * FROM reports WHERE id = ? AND user_id = ?", [reportId, userId]);
    if (!rows || rows.length === 0) {
      return res.status(403).json({ error: "Access denied. You cannot delete this report." });
    }

    await db.query("DELETE FROM reports WHERE id = ?", [reportId]);
    res.json({ message: "Report deleted successfully." });
  } catch (error) {
    console.error("Delete report error:", error);
    res.status(500).json({ error: "Internal Server Error deleting report." });
  }
});

// 4. Compare reports
router.post('/compare', verifyToken, async (req, res) => {
  try {
    const { firstId, secondId } = req.body;

    if (!firstId || !secondId) {
      return res.status(400).json({ error: "Please select two reports to compare." });
    }

    const [firstRows] = await db.query("SELECT id, title, ai_score, human_score, confidence_score, total_words, created_at FROM reports WHERE id = ? AND user_id = ?", [firstId, req.user.id]);
    const [secondRows] = await db.query("SELECT id, title, ai_score, human_score, confidence_score, total_words, created_at FROM reports WHERE id = ? AND user_id = ?", [secondId, req.user.id]);

    if (!firstRows || firstRows.length === 0 || !secondRows || secondRows.length === 0) {
      return res.status(404).json({ error: "One or both reports were not found or do not belong to you." });
    }

    const reportA = firstRows[0];
    const reportB = secondRows[0];

    res.json({
      comparison: {
        reportA,
        reportB,
        aiDifference: Math.abs(reportA.ai_score - reportB.ai_score),
        wordDifference: Math.abs(reportA.total_words - reportB.total_words),
        moreAiGenerated: reportA.ai_score > reportB.ai_score ? 'first' : reportA.ai_score < reportB.ai_score ? 'second' : 'equal'
      }
    });
  } catch (error) {
    console.error("Compare reports error:", error);
    res.status(500).json({ error: "Internal Server Error comparing reports." });
  }
});

// 5. Download report as PDF
const { generatePDFReport } = require('../utils/pdf');
router.get('/:id/pdf', async (req, res) => {
  try {
    const reportId = req.params.id;
    const [rows] = await db.query("SELECT * FROM reports WHERE id = ?", [reportId]);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ error: "Report not found." });
    }

    const report = rows[0];

    // Set headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=TruthLens_Report_${reportId.substring(0,8)}.pdf`);

    generatePDFReport(report, res);
  } catch (error) {
    console.error("PDF generation route error:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "Internal Server Error generating PDF." });
    }
  }
});

module.exports = router;
