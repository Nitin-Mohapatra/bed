const express = require("express");
const app = express();
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const bedRoutes = require("./routes/bedRoutes");
const buildingRoutes = require("./routes/buildingRoutes");

// middlewares
app.use(cors());
app.use(express.json());

// auth routes
app.use("/api/auth", authRoutes);

// buildingRoutes
app.use("/api/buildings", buildingRoutes);

// bed routes
app.use("/api/beds", bedRoutes);

app.get("/", (req, res) => {
    res.send("🚀 BedSync API Running");
  });

module.exports = app;