import mongoose from "mongoose";

const equipmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: { type: String, default: "" },
    model: { type: String, default: "" },
    assetTag: { type: String, required: true, unique: true },
    category: {
      type: String,
      enum: ["Camera", "Lenses", "Lighting", "Support"],
      required: true,
    },
    status: {
      type: String,
      enum: ["Available", "Reserved", "Checked Out", "Maintenance"],
      default: "Available",
    },
    condition: {
      type: String,
      enum: ["Mint", "Excellent", "Good", "Fair"],
      required: true,
    },
    description: { type: String, default: "" },
    photoUrl: { type: String, default: "" },
    bookedDates: [{ type: Number }],
  },
  { timestamps: true },
);

export const Equipment = mongoose.model("Equipment", equipmentSchema);
