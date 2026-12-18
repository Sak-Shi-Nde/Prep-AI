const mongoose = require("mongoose");

async function connectToDB() {
    if (!process.env.MONGO_URI) {
        console.error("Warning: MONGO_URI is not set in environment variables!");
        return;
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to Database successfully");
    } catch (err) {
        console.error("Database connection error:", err.message);
    }
}

module.exports = connectToDB;
