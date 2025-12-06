const express = require("express");
const Room = require("../models/RoomModel");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");

// Create a new room with a random ID
router.post("/create", async (req, res) => {
  try {
    const roomId = uuidv4();
    const room = await Room.create({ roomId, language: "javascript" }); // Default language
    res.status(201).json({ roomId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check if room exists and get details
router.get("/:roomId", async (req, res) => {
  try {
    const { roomId } = req.params;
    const room = await Room.findOne({ roomId });
    if (!room) return res.status(404).json({ message: "Room not found" });
    res.json(room);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
