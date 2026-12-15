import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import Pothole from "./models/Pothole.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB Atlas
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ Connected to MongoDB Atlas"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// GET all potholes
app.get("/api/potholes", async (req, res) => {
  try {
    const potholes = await Pothole.find().sort({ createdAt: -1 });
    res.json(potholes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST a pothole (with 30-meter duplicate check)
app.post("/api/potholes", async (req, res) => {
  try {
    const { title, description, severity, lat, lng, imageUrl } = req.body;

    if (lat == null || lng == null) {
      return res.status(400).json({ error: "Latitude and longitude are required." });
    }

    // Check if an existing pothole is within 30 meters
    const existingPothole = await Pothole.findOne({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(lng), parseFloat(lat)], // [lng, lat]
          },
          $maxDistance: 30, // meters
        },
      },
    });

    if (existingPothole) {
      existingPothole.upvotes += 1;
      await existingPothole.save();
      return res.status(200).json({
        duplicate: true,
        message: "Pothole already reported within 30m! Upvoted existing report.",
        pothole: existingPothole,
      });
    }

    // Create a new pothole if none is within 30m
    const newPothole = await Pothole.create({
      title,
      description,
      severity,
      imageUrl,
      location: {
        type: "Point",
        coordinates: [parseFloat(lng), parseFloat(lat)],
      },
    });

    res.status(201).json({
      duplicate: false,
      message: "New pothole reported!",
      pothole: newPothole,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
const path = require('path');

const distPath = path.join(__dirname, '../client/dist');
app.use(express.static(distPath));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
