const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Issue = require("../models/Issue");
const User = require("../models/User");

// ✅ Only Admin can see activity logs
router.get("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "Admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const issues = await Issue.find()
      .populate("audit.by", "name email role")
      .sort({ updatedAt: -1 });

    let logs = [];

    issues.forEach(issue => {
      issue.audit.forEach(log => {
        logs.push({
          issueId: issue._id,
          issueTitle: issue.title,
          action: log.action,
          by: log.by,
          meta: log.meta || {},
          timestamp: log.at || issue.updatedAt
        });
      });
    });

    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json(logs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch logs" });
  }
});

module.exports = router;
