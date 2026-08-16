const https = require("https");
const { XMLParser } = require("fast-xml-parser");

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

            // Accident-related keywords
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

            // Coimbatore area keywords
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

            // Filter real accident news related to Coimbatore
            const filteredArticles = articles.filter((article) => {

                const title = String(
                    article.title || ""
                ).toLowerCase();

                const isCoimbatore = coimbatoreKeywords.some(
                    (keyword) => title.includes(keyword)
                );

                const isAccident = accidentKeywords.some(
                    (keyword) => title.includes(keyword)
                );

                return isCoimbatore && isAccident;
            });

            console.log("\n======================================");
            console.log("   COIMBATORE REAL ACCIDENT NEWS");
            console.log("======================================\n");

            if (filteredArticles.length === 0) {

                console.log("No accident news found.");

            } else {

                filteredArticles
                    .slice(0, 20)
                    .forEach((article, index) => {

                        console.log(`--- NEWS ${index + 1} ---`);

                        console.log(
                            "Title:",
                            article.title || "Unknown"
                        );

                        console.log(
                            "Date:",
                            article.pubDate || "Unknown"
                        );

                        console.log(
                            "Source:",
                            article.source?.["#text"] ||
                            article.source ||
                            "Unknown"
                        );

                        console.log(
                            "Link:",
                            article.link || "No link"
                        );

                        console.log();
                    });
            }

            console.log(
                "Total Coimbatore accident articles:",
                filteredArticles.length
            );

        } catch (error) {

            console.error(
                "RSS parsing error:",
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