const express = require("express");

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.static("public"));

app.get("/health", (req, res) => {
  res.json({
    service: "nisbuy-web",
    status: "running"
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Nisbuy Web running on port ${PORT}`);
});
