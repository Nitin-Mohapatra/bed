const mongoose = require("mongoose");

const bedSchema = new mongoose.Schema(
  {
    bedId: {
      type: String,
      required: true,
      unique: true,
    },

    building: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Building",
      required: true,
    },

    floor: {
      type: String,
      required: true,
    },

    room: {
      type: String,
    },

    status: {
      type: String,
      enum: ["available", "occupied", "reserved", "cleaning", "maintenance"],
      default: "available",
    },

    patientName: {
      type: String,
      default: null,
    },

    occupiedAt: Date,
    reservedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bed", bedSchema);
