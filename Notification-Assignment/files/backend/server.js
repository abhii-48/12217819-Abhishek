const express = require("express");
const cors = require("cors");

const requestLogger = require("./middleware/requestLogger");

const app = express();

app.use(cors());
app.use(express.json());


// Logging Middleware
app.use(requestLogger);


// Sample API Route
app.get("/notifications", (req, res) => {
  res.json({
    success: true,
    message: "Notifications fetched successfully",
  });
});


const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});