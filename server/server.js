
require("dotenv").config();

const app = require("./src/app");
const redisClient = require("./config/redis");

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        // Establish connection with Upstash Redis
        await redisClient.connect();

        console.log("Connected to Upstash Redis!");

        // Test Redis communication
        const response = await redisClient.ping();

        console.log("Redis response:", response);

        // Start Express only after Redis is ready
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

startServer();
