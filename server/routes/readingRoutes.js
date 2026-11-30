const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { addReading, getReadings, updateReading, deleteReading   } = require("../controllers/readingController.js");

// Add Reading API (Protected)
router.post("/", protect, addReading);

// Get Readings API (Protected)
router.get("/", protect, getReadings);

// Update Reading API (Protected)
router.put("/:id", protect, updateReading);

// Delete Reading API (Protected)
router.delete("/:id", protect, deleteReading);

module.exports = router;