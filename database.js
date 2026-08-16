const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const db = new Database("accidents.db");

// Get all accident news
app.get("/api/accidents", (req, res) => {
    try {
        const accidents = db.prepare(`
            SELECT
                id,
                date,
                time,
                location,
                description,
                vehicle_details,
                police_station,
                verification_status,
                source_name,
                source_url,
                created_at
            FROM accidents
            ORDER BY id DESC
        `).all();

        res.json({
            success: true,
            count: accidents.length,
            accidents: accidents
        });

    } catch (error) {
        console.error("Database error:", error);

        res.status(500).json({
            success: false,
            error: "Database error"
        });
    }
});

// Single accident
app.get("/api/accidents/:id", (req, res) => {
    try {
        const accident = db.prepare(`
            SELECT
                id,
                date,
                time,
                location,
                description,
                vehicle_details,
                police_station,
                verification_status,
                source_name,
                source_url,
                created_at
            FROM accidents
            WHERE id = ?
        `).get(req.params.id);

        if (!accident) {
            return res.status(404).json({
                success: false,
                error: "Accident not found"
            });
        }

        res.json({
            success: true,
            accident: accident
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            error: "Database error"
        });
    }
});

// Home / API status
app.get("/", (req, res) => {
    res.json({
        name: "Kovai Accident Alert",
        status: "Backend is running",
        api: "/api/accidents"
    });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});