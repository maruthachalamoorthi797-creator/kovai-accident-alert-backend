const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const db = new Database("accidents.db");

app.get("/api/accidents", (req, res) => {
    try {
        const accidents = db.prepare(
            "SELECT id, title, date, source, link FROM accidents ORDER BY date DESC, id DESC"
        ).all();

        res.json({
            accidents: accidents
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Database error"
        });
    }
});

app.get("/", (req, res) => {
    res.send("Coimbatore Accident Backend is Running!");
});

app.listen(PORT, () => {
    console.log("Server running at http://localhost:3000");
});