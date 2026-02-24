const Building = require("../models/Building");

// Admin → Add Building
exports.addBuilding = async (req, res) => {
  try {
    const { name, type, location } = req.body;

    const building = await Building.create({
      name,
      type,
      location,
    });

    res.status(201).json(building);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get All Buildings
exports.getBuildings = async (req, res) => {
  try {
    const buildings = await Building.find();
    res.json(buildings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
