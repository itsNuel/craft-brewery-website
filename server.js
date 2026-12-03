const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Send the files in "public" to the browser
app.use(express.static(path.join(__dirname, "public")));

// Temporary route for testing a server error
app.get("/test-error", (req, res) => {
  throw new Error("Test error");
});

// No file or route matched: send the 404 page
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, "public", "404.html"));
});

// Something broke on the server
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Something went wrong. Please try again later.");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});