const pool = require("../config/db");

// Add Glucose Reading
const addReading = async (req, res) => {
    try {
        const { reading_date, time_slot, value } = req.body;

        const allowedSlots = [
            "Morning (fasting)",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        // Required fields validation
        if (!reading_date || !time_slot || value === undefined || value === null || value === "") {
            return res.status(400).json({
                message: "Date, time slot and glucose value are required"
            });
        }

        // Validate date format and future date
        if (!/^\d{4}-\d{2}-\d{2}$/.test(reading_date)) {
            return res.status(400).json({
                message: "Invalid date format. Use YYYY-MM-DD"
            });
        }

        const date = new Date(`${reading_date}T00:00:00Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== reading_date
        ) {
            return res.status(400).json({
                message: "Invalid reading date"
            });
        }

        const today = new Date().toISOString().slice(0, 10);

        if (reading_date > today) {
            return res.status(400).json({
                message: "Future dates are not allowed"
            });
        }

        // Validate time slot
        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Invalid time slot"
            });
        }

        // Validate glucose value
        if (
            !Number.isInteger(value) ||
            value < 40 ||
            value > 600
        ) {
            return res.status(400).json({
                message: "Glucose value must be a whole number between 40 and 600"
            });
        }

        // Insert reading for logged-in user
        const result = await pool.query(
            `INSERT INTO readings
            (user_id, reading_date, time_slot, value)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [req.user.id, reading_date, time_slot, value]
        );

        return res.status(201).json({
            message: "Glucose reading added successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "A reading for this time slot already exists on this date"
            });
        }

        console.error("Add Reading Error:", error.message);

        return res.status(500).json({
            message: "Server error while adding reading"
        });
    }
};

// Get All Readings
const getReadings = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, reading_date, time_slot, value, created_at
             FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, id DESC`,
            [req.user.id]
        );

        return res.status(200).json({
            message: "Readings fetched successfully",
            count: result.rows.length,
            readings: result.rows
        });

    } catch (error) {
        console.error("Get Readings Error:", error.message);

        return res.status(500).json({
            message: "Server error while fetching readings"
        });
    }
};

const updateReading = async (req, res) => {
    try {
        const { id } = req.params;
        const { reading_date, time_slot, value } = req.body;

        const allowedSlots = [
            "Morning (fasting)",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        // Validate ID
        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        // Required fields
        if (!reading_date || !time_slot || value === undefined || value === null || value === "") {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Validate date
        if (!/^\d{4}-\d{2}-\d{2}$/.test(reading_date)) {
            return res.status(400).json({
                message: "Invalid date format. Use YYYY-MM-DD"
            });
        }

        const date = new Date(`${reading_date}T00:00:00Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== reading_date
        ) {
            return res.status(400).json({
                message: "Invalid reading date"
            });
        }

        const today = new Date().toISOString().slice(0, 10);

        if (reading_date > today) {
            return res.status(400).json({
                message: "Future dates are not allowed"
            });
        }

        // Validate time slot
        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Invalid time slot"
            });
        }

        // Validate glucose value
        if (
            !Number.isInteger(value) ||
            value < 40 ||
            value > 600
        ) {
            return res.status(400).json({
                message: "Glucose value must be between 40 and 600"
            });
        }

        // Update only logged-in user's reading
        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 time_slot = $2,
                 value = $3
             WHERE id = $4 AND user_id = $5
             RETURNING *`,
            [reading_date, time_slot, value, id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        return res.status(200).json({
            message: "Reading updated successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "This time slot already has a reading for this date"
            });
        }

        console.error("Update Reading Error:", error.message);

        return res.status(500).json({
            message: "Server error while updating reading"
        });
    }
};

const deleteReading = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate reading ID
        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        // Delete only logged-in user's reading
        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        return res.status(200).json({
            message: "Reading deleted successfully"
        });

    } catch (error) {
        console.error("Delete Reading Error:", error.message);

        return res.status(500).json({
            message: "Server error while deleting reading"
        });
    }
};

module.exports = { addReading, getReadings, updateReading, deleteReading };