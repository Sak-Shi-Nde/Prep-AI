const dns = require("node:dns");
try {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch (e) {
    // If setting custom DNS fails, fallback to system DNS
}

const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
require("dotenv").config(); // fallback

const app = require("./src/app");
const connectToDB = require("./src/config/database");

const PORT = process.env.PORT || 5000;

connectToDB();

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
