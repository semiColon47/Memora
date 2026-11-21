// Load environment variables first
require("dotenv").config();

// Import Express application
const app = require("./src/app");

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
