require("dotenv").config();

const pool = require("./config/db");
const bcrypt = require("bcrypt");

async function seedDatabase() {
    try {
        const demoPassword = await bcrypt.hash("Demo@123", 10);

        const userResult = await pool.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email)
             DO UPDATE SET name = EXCLUDED.name
             RETURNING id`,
            ["Sweety Demo User", "demo@sweety.com", demoPassword]
        );

        const userId = userResult.rows[0].id;

        const sampleReadings = [
            ["2026-11-24", "Morning (fasting)", 105],
            ["2026-11-24", "After breakfast", 145],
            ["2026-11-24", "After lunch", 158],
            ["2026-11-24", "After dinner", 132],

            ["2026-11-25", "Morning (fasting)", 98],
            ["2026-11-25", "After breakfast", 138],
            ["2026-11-25", "After lunch", 150],
            ["2026-11-25", "After dinner", 128],

            ["2026-11-26", "Morning (fasting)", 110],
            ["2026-11-26", "After breakfast", 142],
            ["2026-11-26", "After lunch", 155],
            ["2026-11-26", "After dinner", 125],

            ["2026-11-27", "Morning (fasting)", 102],
            ["2026-11-27", "After breakfast", 135],
            ["2026-11-27", "After lunch", 148],
            ["2026-11-27", "After dinner", 130],

            ["2026-11-28", "Morning (fasting)", 100],
            ["2026-11-28", "After breakfast", 140],
            ["2026-11-28", "After lunch", 152],
            ["2026-11-28", "After dinner", 126]
        ];

        for (const reading of sampleReadings) {
            await pool.query(
                `INSERT INTO readings
                 (user_id, reading_date, time_slot, value)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (user_id, reading_date, time_slot)
                 DO NOTHING`,
                [userId, ...reading]
            );
        }

        console.log("Demo data inserted successfully!");
        console.log("Demo Email: demo@sweety.com");
        console.log("Demo Password: Demo@123");

    } catch (error) {
        console.error("Seed error:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

seedDatabase();