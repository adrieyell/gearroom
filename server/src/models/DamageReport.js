import mongoose from "mongoose";

const damageReportSchema = new mongoose.Schema(
  {
    equipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Equipment",
      required: true,
    },
    borrowRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BorrowRequest",
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    description: { type: String, required: true, trim: true },
    severity: {
      type: String,
      enum: ["minor", "moderate", "severe"],
      required: true,
    },
    photoUrls: [{ type: String }],
    status: {
      type: String,
      enum: ["reported", "in_repair", "resolved"],
      default: "reported",
    },
    resolvedAt: { type: Date },
  },
  { timestamps: true },
);

export const DamageReport = mongoose.model("DamageReport", damageReportSchema);
