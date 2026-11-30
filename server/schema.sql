-- =====================================
-- SWEETY BLOOD GLUCOSE TRACKER
-- DATABASE SCHEMA
-- =====================================

-- 1. USERS TABLE

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- 2. READINGS TABLE

CREATE TABLE IF NOT EXISTS readings (
    id SERIAL PRIMARY KEY,

    user_id INTEGER NOT NULL,

    reading_date DATE NOT NULL,

    time_slot VARCHAR(30) NOT NULL,

    value INTEGER NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT valid_glucose_value
        CHECK (value BETWEEN 40 AND 600),

    CONSTRAINT valid_time_slot
        CHECK (
            time_slot IN (
                'Morning (fasting)',
                'After breakfast',
                'After lunch',
                'After dinner'
            )
        ),

    CONSTRAINT unique_daily_slot
        UNIQUE (user_id, reading_date, time_slot)
);


-- 3. INDEX FOR FASTER REPORT QUERIES

CREATE INDEX IF NOT EXISTS idx_readings_user_date
ON readings(user_id, reading_date);


-- =====================================
-- SCHEMA CREATION COMPLETED
-- =====================================