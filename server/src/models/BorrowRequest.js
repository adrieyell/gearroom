import mongoose from "mongoose";

const borrowRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    equipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Equipment",
      required: true,
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    purpose: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: [
        "Pending",
        "Approved",
        "Released",
        "Returned",
        "Rejected",
        "Overdue",
      ],
      default: "Pending",
    },
  },
  { timestamps: true },
);

export const BorrowRequest = mongoose.model(
  "BorrowRequest",
  borrowRequestSchema,
);
