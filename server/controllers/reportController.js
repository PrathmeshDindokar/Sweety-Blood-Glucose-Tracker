const pool = require("../config/db");

// Daily Report
const getDailyReport = async (req, res) => {
    try {
        const reportDate = req.query.date || new Date().toISOString().slice(0, 10);

        if (!/^\d{4}-\d{2}-\d{2}$/.test(reportDate)) {
            return res.status(400).json({
                message: "Invalid date format. Use YYYY-MM-DD"
            });
        }

        const readings = await pool.query(
            `SELECT id, reading_date, time_slot, value
             FROM readings
             WHERE user_id = $1 AND reading_date = $2
             ORDER BY id ASC`,
            [req.user.id, reportDate]
        );

        const summary = await pool.query(
            `SELECT
                COALESCE(MAX(value), 0) AS highest,
                COALESCE(MIN(value), 0) AS lowest,
                COALESCE(ROUND(AVG(value)::numeric, 1), 0) AS average,
                COUNT(*)::int AS count
             FROM readings
             WHERE user_id = $1 AND reading_date = $2`,
            [req.user.id, reportDate]
        );

        return res.status(200).json({
            message: "Daily report fetched successfully",
            date: reportDate,
            summary: summary.rows[0],
            readings: readings.rows
        });

    } catch (error) {
        console.error("Daily Report Error:", error.message);
        return res.status(500).json({
            message: "Server error while fetching daily report"
        });
    }
};

// Month-to-Date Report
const getMonthlyReport = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                COALESCE(MAX(value), 0) AS highest,
                COALESCE(MIN(value), 0) AS lowest,
                COALESCE(ROUND(AVG(value)::numeric, 1), 0) AS average,
                COUNT(*)::int AS count
             FROM readings
             WHERE user_id = $1
             AND reading_date >= DATE_TRUNC('month', CURRENT_DATE)::date
             AND reading_date <= CURRENT_DATE`,
            [req.user.id]
        );

        return res.status(200).json({
            message: "Month-to-date report fetched successfully",
            period: "Current month to date",
            summary: result.rows[0]
        });

    } catch (error) {
        console.error("Monthly Report Error:", error.message);
        return res.status(500).json({
            message: "Server error while fetching monthly report"
        });
    }
};

// Previous Full Month Report
const getPreviousMonthReport = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                COALESCE(MAX(value), 0) AS highest,
                COALESCE(MIN(value), 0) AS lowest,
                COALESCE(ROUND(AVG(value)::numeric, 1), 0) AS average,
                COUNT(*)::int AS count
             FROM readings
             WHERE user_id = $1
             AND reading_date >=
                 (DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month')::date
             AND reading_date <
                 DATE_TRUNC('month', CURRENT_DATE)::date`,
            [req.user.id]
        );

        return res.status(200).json({
            message: "Previous month report fetched successfully",
            period: "Previous full month",
            summary: result.rows[0]
        });

    } catch (error) {
        console.error("Previous Month Report Error:", error.message);
        return res.status(500).json({
            message: "Server error while fetching previous month report"
        });
    }
};

module.exports = {
    getDailyReport,
    getMonthlyReport,
    getPreviousMonthReport
};