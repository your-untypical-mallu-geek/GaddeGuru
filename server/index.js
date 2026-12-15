import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import Pothole from "./models/Pothole.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ Connected to MongoDB Atlas"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

app.get("/api/potholes", async (req, res) => {
  try {
    const potholes = await Pothole.find().sort({ createdAt: -1 });
    res.json(potholes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/potholes", async (req, res) => {
  try {
    const { title, description, severity, lat, lng, imageUrl } = req.body;

    if (lat == null || lng == null) {
      return res.status(400).json({ error: "Latitude and longitude are required." });
    }

    const existingPothole = await Pothole.findOne({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: 30,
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

app.use(express.static(path.resolve(__dirname, "../client/dist")));
app.get("*", (req, res) => {
  res.sendFile(path.resolve(__dirname, "../client/dist/index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
```[cite: 1, 2]

Push that file to `main` and redeploy on Render, and paste the exact Render error log here if it still fails.
