const express = require("express");
const router = express.Router();
const {
  addBuilding,
  getBuildings,
} = require("../controllers/buildingController");

const { verifyToken } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

// Admin only
router.post("/", verifyToken, allowRoles("admin"), addBuilding);

// All roles can view
router.get("/", verifyToken, getBuildings);

module.exports = router;
