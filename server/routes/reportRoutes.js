const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getDailyReport,
    getMonthlyReport,
    getPreviousMonthReport
} = require("../controllers/reportController");

// Daily Report
router.get("/daily", protect, getDailyReport);

// Month-to-Date Report
router.get("/monthly", protect, getMonthlyReport);

// Previous Full Month Report
router.get("/previous-month", protect, getPreviousMonthReport);

module.exports = router;