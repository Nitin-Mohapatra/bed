const Bed = require("../models/Bed");

// 🔹 Admin → Add Bed
exports.addBed = async (req, res) => {
  try {
    const { bedId, building, floor, room } = req.body;

    const existing = await Bed.findOne({ bedId });
    if (existing) {
      return res.status(400).json({ message: "Bed already exists" });
    }

    const bed = await Bed.create({
      bedId,
      building,
      floor,
      room,
    });

    res.status(201).json(bed);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// 🔹 Get All Beds (All roles can see)
exports.getAllBeds = async (req, res) => {
  try {
    const beds = await Bed.find().populate("building");
    res.json(beds);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



// 🔹 Operator → Assign Bed
exports.assignBed = async (req, res) => {
  try {
    const { bedId, patientName } = req.body;

    const bed = await Bed.findOne({ bedId });

    if (!bed || bed.status !== "available") {
      return res.status(400).json({ message: "Bed not available" });
    }

    bed.status = "occupied";
    bed.patientName = patientName;
    bed.occupiedAt = new Date();

    await bed.save();

    // 🔌 Emit socket event
    const io = req.app.get("io");
    io.emit("bedUpdated", bed);

    res.json({ message: "Bed assigned", bed });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// 🔹 Operator → Release Bed
exports.releaseBed = async (req, res) => {
  try {
    const { bedId } = req.body;

    const bed = await Bed.findOne({ bedId });

    if (!bed || bed.status !== "occupied") {
      return res.status(400).json({ message: "Bed not occupied" });
    }

    bed.status = "cleaning";
    bed.patientName = null;
    bed.occupiedAt = null;

    await bed.save();

    const io = req.app.get("io");
    io.emit("bedUpdated", bed);

    res.json({ message: "Bed moved to cleaning", bed });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// 🔹 Maintenance → Mark Cleaned
exports.markCleaned = async (req, res) => {
  try {
    const { bedId } = req.body;

    const bed = await Bed.findOne({ bedId });

    if (!bed || bed.status !== "cleaning") {
      return res.status(400).json({ message: "Bed not in cleaning state" });
    }

    bed.status = "available";

    await bed.save();

    const io = req.app.get("io");
    io.emit("bedUpdated", bed);

    res.json({ message: "Bed is now available", bed });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 🔹 Operator → Reserve Bed
exports.reserveBed = async (req, res) => {
  try {
    const { bedId, patientName, buildingId } = req.body;

    const bed = await Bed.findOne({ bedId });

    if (!bed) {
      return res.status(404).json({ message: "Bed not found" });
    }

    // Ensure bed belongs to given building
    if (buildingId && bed.building.toString() !== buildingId) {
      return res.status(400).json({ message: "Bed does not belong to this building" });
    }

    if (bed.status !== "available") {
      return res.status(400).json({ message: "Bed not available for reservation" });
    }

    bed.status = "reserved";
    bed.patientName = patientName;
    bed.reservedAt = new Date();

    await bed.save();

    const io = req.app.get("io");
    io.emit("bedUpdated", bed);

    res.json({ message: "Bed reserved successfully", bed });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 🔹 Operator → Transfer Bed
exports.transferBed = async (req, res) => {
  try {
    const { fromBedId, toBedId } = req.body;

    const fromBed = await Bed.findOne({ bedId: fromBedId });
    const toBed = await Bed.findOne({ bedId: toBedId });

    if (!fromBed || !toBed) {
      return res.status(404).json({ message: "One or both beds not found" });
    }

    if (fromBed.status !== "occupied") {
      return res.status(400).json({ message: "Source bed is not occupied" });
    }

    if (toBed.status !== "available") {
      return res.status(400).json({ message: "Target bed is not available" });
    }

    // Transfer patient
    toBed.status = "occupied";
    toBed.patientName = fromBed.patientName;
    toBed.occupiedAt = new Date();

    // Clear old bed
    fromBed.status = "cleaning";
    fromBed.patientName = null;
    fromBed.occupiedAt = null;

    await fromBed.save();
    await toBed.save();

    const io = req.app.get("io");

    io.emit("bedUpdated", fromBed);
    io.emit("bedUpdated", toBed);

    res.json({
      message: "Transfer successful",
      fromBuilding: fromBed.building,
      toBuilding: toBed.building,
      fromBed,
      toBed,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

