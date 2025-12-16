const express = require("express");
const dotenv = require("dotenv");
const apiRoutes = require("./src/routes/api");

dotenv.config();
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Middelware Routes
app.use(apiRoutes);

const PORT = 3000 || process.env.PORT
app.listen(PORT, () => {
    console.log(`Server running on PORT ${PORT}`)
})
