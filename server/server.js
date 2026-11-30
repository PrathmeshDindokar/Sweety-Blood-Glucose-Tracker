require("dotenv").config();
const pool = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const readingRoutes = require("./routes/readingRoutes");
const reportRoutes = require("./routes/reportRoutes");
const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportRoutes);

// Test API
app.get("/", (req, res) => {
    res.send("Sweety API is running!");
});

// Test Database Connection
pool.query("SELECT NOW()")
    .then((result) => {
        console.log("PostgreSQL Connected Successfully!");
        console.log("Database Time:", result.rows[0].now);

        app.listen(process.env.PORT, () => {
            console.log(
                `Server running on port ${process.env.PORT}`
            );
        });
    })
    .catch((error) => {
        console.error("Database Connection Failed:", error.message);
    });