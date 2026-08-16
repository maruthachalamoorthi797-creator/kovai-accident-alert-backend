const https = require("https");
const Database = require("better-sqlite3");
const { XMLParser } = require("fast-xml-parser");

// Database
const db = new Database("accidents.db");

// Create table if it does not exist
db.exec(`
    CREATE TABLE IF NOT EXISTS accidents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        date TEXT,
        source TEXT,
        link TEXT UNIQUE
    )
`);

const url =
    "https://news.google.com/rss/search?q=Coimbatore+accident&hl=en-IN&gl=IN&ceid=IN:en";

https.get(url, (response) => {

    let data = "";

    response.on("data", (chunk) => {
        data += chunk;
    });

    response.on("end", () => {

        try {

            const parser = new XMLParser({
                ignoreAttributes: false
            });

            const result = parser.parse(data);

            const items = result?.rss?.channel?.item || [];

            const articles = Array.isArray(items)
                ? items
                : [items];

            const accidentKeywords = [
                "accident",
                "crash",
                "collision",
                "road accident",
                "vehicle crash",
                "road crash",
                "killed",
                "injured",
                "dies",
                "died"
            ];

            const coimbatoreKeywords = [
                "coimbatore",
                "kovai",
                "coimbatore district",
                "annur",
                "mettupalayam",
                "pollachi",
                "sulur",
                "madukkarai",
                "kinathukadavu",
                "perur",
                "neelambur",
                "karumathampatti"
            ];

            const filteredArticles = articles.filter((article) => {

                const title = String(
                    article.title || ""
                ).toLowerCase();

                const isCoimbatore =
                    coimbatoreKeywords.some((keyword) =>
                        title.includes(keyword)
                    );

                const isAccident =
                    accidentKeywords.some((keyword) =>
                        title.includes(keyword)
                    );

                return isCoimbatore && isAccident;
            });

            const insert = db.prepare(`
                INSERT OR IGNORE INTO accidents
                (title, date, source, link)
                VALUES (?, ?, ?, ?)
            `);

            let saved = 0;

            const saveMany = db.transaction((newsList) => {

                for (const article of newsList) {

                    const title = article.title || "Unknown";

                    const date = article.pubDate || "";

                    const source =
                        article.source?.["#text"] ||
                        article.source ||
                        "Unknown";

                    const link = article.link || "";

                    const result = insert.run(
                        title,
                        date,
                        source,
                        link
                    );

                    if (result.changes > 0) {
                        saved++;
                    }
                }

            });

            saveMany(filteredArticles);

            console.log("\n================================");
            console.log(" REAL ACCIDENT NEWS SAVED");
            console.log("================================");

            console.log(
                "News found:",
                filteredArticles.length
            );

            console.log(
                "New news saved:",
                saved
            );

            console.log(
                "Database: accidents.db"
            );

        } catch (error) {

            console.error(
                "Error:",
                error.message
            );

        }

    });

}).on("error", (error) => {

    console.error(
        "News feed error:",
        error.message
    );

});