import mongoose from "mongoose";

const maintenanceLogSchema = new mongoose.Schema(
  {
    equipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Equipment",
      required: true,
    },
    damageReport: { type: mongoose.Schema.Types.ObjectId, ref: "DamageReport" },
    issue: { type: String, required: true, trim: true },
    actionTaken: { type: String, default: "", trim: true },
    cost: { type: Number, min: 0, default: 0 },
    dateSent: { type: Date },
    dateResolved: { type: Date },
    handledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

export const MaintenanceLog = mongoose.model(
  "MaintenanceLog",
  maintenanceLogSchema,
);
