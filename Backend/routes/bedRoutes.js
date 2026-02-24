const express = require("express");
const router = express.Router();
const {
  addBed,
  getAllBeds,
  assignBed,
  releaseBed,
  markCleaned,
  reserveBed,
  transferBed,
} = require("../controllers/bedController");

const { verifyToken } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");


// Admin only
router.post("/add", verifyToken, allowRoles("admin"), addBed);

// Operator only
router.post("/assign", verifyToken, allowRoles("operator"), assignBed);
router.post("/release", verifyToken, allowRoles("operator"), releaseBed);

// Maintenance only
router.post("/clean", verifyToken, allowRoles("maintenance"), markCleaned);

// Operator only
router.post("/reserve", verifyToken, allowRoles("operator"), reserveBed);
router.post("/transfer", verifyToken, allowRoles("operator"), transferBed);


// All roles
router.get("/", verifyToken, getAllBeds);

module.exports = router;
