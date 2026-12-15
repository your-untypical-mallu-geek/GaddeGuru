import mongoose from "mongoose";

const potholeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    imageUrl: { type: String, default: "" },
    upvotes: { type: Number, default: 1 },
    // GeoJSON format: [longitude, latitude] (Longitude ALWAYS comes first!)
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
  },
  { timestamps: true }
);

// Enables MongoDB's 30-meter geospatial duplicate check
potholeSchema.index({ location: "2dsphere" });

export default mongoose.model("Pothole", potholeSchema);