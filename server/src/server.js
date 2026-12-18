import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "./models/User.js";
import { Equipment } from "./models/Equipment.js";
import { BorrowRequest } from "./models/BorrowRequest.js";
import { DamageReport } from "./models/DamageReport.js";
import { MaintenanceLog } from "./models/MaintenanceLog.js";
import { AuditLog } from "./models/AuditLog.js";
import { requireAuth } from "./middleware/auth.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ?? "http://localhost:3000" }));
app.use(express.json({ limit: "3mb" }));

function signToken(user) {
  return jwt.sign({ role: user.role }, process.env.JWT_SECRET, {
    subject: user.id,
    expiresIn: "7d",
  });
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
}

function requireStaff(req, res) {
  if (req.user.role !== "admin" && req.user.role !== "staff") {
    res.status(403).json({ message: "Staff access required" });
    return false;
  }
  return true;
}

async function writeAudit(req, action, entityType, entityId, details = {}) {
  await AuditLog.create({
    user: req.user?._id,
    action,
    entityType,
    entityId,
    details,
    ipAddress: req.ip,
    userAgent: req.get("user-agent") ?? "",
  });
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/auth/register", async (req, res, next) => {
  try {
    const { name, fullName, email, phone, password } = req.body;
    const displayName = String(name ?? fullName ?? "").trim();
    const normalizedEmail = String(email ?? "")
      .trim()
      .toLowerCase();
    if (
      !displayName ||
      !normalizedEmail ||
      !password ||
      String(password).length < 8
    ) {
      return res
        .status(400)
        .json({ message: "Please provide valid registration details" });
    }
    if (await User.exists({ email: normalizedEmail })) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists" });
    }
    const user = await User.create({
      name: displayName,
      email: normalizedEmail,
      phone: String(phone ?? "").trim(),
      passwordHash: await bcrypt.hash(password, 12),
    });
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const email = String(req.body.email ?? "")
      .trim()
      .toLowerCase();
    const password = String(req.body.password ?? "");
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      await AuditLog.create({
        action: "FAILED_LOGIN",
        details: { email },
        ipAddress: req.ip,
        userAgent: req.get("user-agent") ?? "",
      });
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (user.isActive === false) {
      return res.status(403).json({ message: "This account is inactive" });
    }
    user.lastLoginAt = new Date();
    await user.save();
    await AuditLog.create({
      user: user._id,
      action: "LOGIN",
      details: { role: user.role },
      ipAddress: req.ip,
      userAgent: req.get("user-agent") ?? "",
    });
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

app.patch("/api/users/me", requireAuth, async (req, res, next) => {
  try {
    const name = String(req.body.name ?? "").trim();
    const phone = String(req.body.phone ?? "").trim();
    if (!name) return res.status(400).json({ message: "Name is required" });
    req.user.name = name;
    req.user.phone = phone;
    await req.user.save();
    res.json({ user: publicUser(req.user) });
  } catch (error) {
    next(error);
  }
});

app.get("/api/users", requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== "admin" && req.user.role !== "staff") {
      return res.status(403).json({ message: "Staff access required" });
    }
    const query =
      req.user.role === "admin" && req.query.all === "true"
        ? {}
        : { role: "borrower" };
    res.json(
      await User.find(query)
        .select("name email phone role createdAt")
        .sort({ name: 1 }),
    );
  } catch (error) {
    next(error);
  }
});

app.patch("/api/users/:id/role", requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Admin access required" });
    const role = String(req.body.role ?? "");
    if (!["borrower", "staff", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.role = role;
    await user.save();
    await writeAudit(req, "UPDATE_ROLE", "user", user._id, { role });
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.get("/api/damage-reports", requireAuth, async (req, res, next) => {
  try {
    if (!requireStaff(req, res)) return;
    res.json(
      await DamageReport.find()
        .populate("equipment", "name assetTag")
        .populate("reportedBy", "name email")
        .sort({ createdAt: -1 }),
    );
  } catch (error) {
    next(error);
  }
});

app.post("/api/damage-reports", requireAuth, async (req, res, next) => {
  try {
    if (!requireStaff(req, res)) return;
    const { equipmentId, borrowRequestId, description, severity } = req.body;
    if (!equipmentId || !description || !severity) {
      return res
        .status(400)
        .json({ message: "Equipment, description, and severity are required" });
    }
    const report = await DamageReport.create({
      equipment: equipmentId,
      borrowRequest: borrowRequestId || undefined,
      reportedBy: req.user._id,
      description: String(description).trim(),
      severity,
      status: "reported",
    });
    await Equipment.findByIdAndUpdate(equipmentId, { status: "Maintenance" });
    await writeAudit(req, "CREATE_DAMAGE_REPORT", "damagereport", report._id, {
      severity,
    });
    res.status(201).json(
      await report.populate([
        { path: "equipment", select: "name assetTag" },
        { path: "reportedBy", select: "name email" },
      ]),
    );
  } catch (error) {
    next(error);
  }
});

app.patch("/api/damage-reports/:id", requireAuth, async (req, res, next) => {
  try {
    if (!requireStaff(req, res)) return;
    const report = await DamageReport.findById(req.params.id);
    if (!report)
      return res.status(404).json({ message: "Damage report not found" });
    if (req.body.status !== undefined) report.status = req.body.status;
    if (req.body.description !== undefined)
      report.description = req.body.description;
    if (req.body.severity !== undefined) report.severity = req.body.severity;
    if (report.status === "resolved") {
      report.resolvedAt = new Date();
      await Equipment.findByIdAndUpdate(report.equipment, {
        status: "Available",
      });
    }
    await report.save();
    await writeAudit(req, "UPDATE_DAMAGE_REPORT", "damagereport", report._id, {
      status: report.status,
    });
    res.json(report);
  } catch (error) {
    next(error);
  }
});

app.get("/api/maintenance-logs", requireAuth, async (req, res, next) => {
  try {
    if (!requireStaff(req, res)) return;
    res.json(
      await MaintenanceLog.find()
        .populate("equipment", "name assetTag")
        .populate("damageReport")
        .populate("handledBy", "name email")
        .sort({ createdAt: -1 }),
    );
  } catch (error) {
    next(error);
  }
});

app.post("/api/maintenance-logs", requireAuth, async (req, res, next) => {
  try {
    if (!requireStaff(req, res)) return;
    const {
      equipmentId,
      damageReportId,
      issue,
      actionTaken,
      cost,
      dateSent,
      dateResolved,
    } = req.body;
    if (!equipmentId || !issue) {
      return res
        .status(400)
        .json({ message: "Equipment and issue are required" });
    }
    const log = await MaintenanceLog.create({
      equipment: equipmentId,
      damageReport: damageReportId || undefined,
      issue: String(issue).trim(),
      actionTaken: String(actionTaken ?? "").trim(),
      cost: Math.max(0, Number(cost ?? 0)),
      dateSent: dateSent ? new Date(dateSent) : undefined,
      dateResolved: dateResolved ? new Date(dateResolved) : undefined,
      handledBy: req.user._id,
    });
    await Equipment.findByIdAndUpdate(equipmentId, { status: "Maintenance" });
    await writeAudit(req, "CREATE_MAINTENANCE_LOG", "maintenancelog", log._id, {
      issue,
    });
    res.status(201).json(
      await log.populate([
        { path: "equipment", select: "name assetTag" },
        { path: "handledBy", select: "name email" },
      ]),
    );
  } catch (error) {
    next(error);
  }
});

app.get("/api/audit-logs", requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== "admin" && req.user.role !== "staff") {
      return res.status(403).json({ message: "Staff access required" });
    }
    res.json(
      await AuditLog.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(500),
    );
  } catch (error) {
    next(error);
  }
});

app.get("/api/equipment", async (_req, res, next) => {
  try {
    res.json(await Equipment.find().sort({ createdAt: 1 }));
  } catch (error) {
    next(error);
  }
});

app.post("/api/equipment", requireAuth, async (req, res, next) => {
  try {
    if (!requireStaff(req, res)) return;
    const {
      name,
      brand,
      model,
      assetTag,
      category,
      status,
      condition,
      description,
      photoUrl,
    } = req.body;
    if (!name || !assetTag || !category) {
      return res
        .status(400)
        .json({ message: "Name, asset tag, and category are required" });
    }
    const item = await Equipment.create({
      name: String(name).trim(),
      brand: String(brand ?? "").trim(),
      model: String(model ?? "").trim(),
      assetTag: String(assetTag).trim(),
      category,
      status: status ?? "Available",
      condition: condition ?? "Good",
      description: String(description ?? "").trim(),
      photoUrl: String(photoUrl ?? "").trim(),
      bookedDates: [],
    });
    await writeAudit(req, "CREATE_EQUIPMENT", "equipment", item._id, {
      name: item.name,
      assetTag: item.assetTag,
    });
    res.status(201).json(item);
  } catch (error) {
    if (error?.code === 11000)
      return res.status(409).json({
        message: "An equipment item with this asset tag already exists",
      });
    next(error);
  }
});

app.patch("/api/equipment/:id", requireAuth, async (req, res, next) => {
  try {
    if (!requireStaff(req, res)) return;
    const item = await Equipment.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Equipment not found" });
    for (const field of [
      "name",
      "brand",
      "model",
      "assetTag",
      "category",
      "status",
      "condition",
      "description",
      "photoUrl",
    ]) {
      if (req.body[field] !== undefined) item[field] = req.body[field];
    }
    await item.save();
    await writeAudit(req, "UPDATE_EQUIPMENT", "equipment", item._id, {
      name: item.name,
      status: item.status,
    });
    res.json(item);
  } catch (error) {
    if (error?.code === 11000)
      return res.status(409).json({
        message: "An equipment item with this asset tag already exists",
      });
    next(error);
  }
});

app.delete("/api/equipment/:id", requireAuth, async (req, res, next) => {
  try {
    if (!requireStaff(req, res)) return;
    const item = await Equipment.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Equipment not found" });
    const activeRequest = await BorrowRequest.exists({
      equipment: item._id,
      status: { $in: ["Pending", "Approved", "Released", "Overdue"] },
    });
    if (activeRequest) {
      return res.status(409).json({
        message: "Cannot delete equipment with an active borrow request",
      });
    }
    await Equipment.findByIdAndDelete(req.params.id);
    await writeAudit(req, "DELETE_EQUIPMENT", "equipment", item._id, {
      name: item.name,
      assetTag: item.assetTag,
    });
    res.json({ deleted: true });
  } catch (error) {
    next(error);
  }
});

app.post("/api/requests", requireAuth, async (req, res, next) => {
  try {
    const { equipmentId, startDate, endDate, purpose } = req.body;
    if (!equipmentId || !startDate || !endDate) {
      return res
        .status(400)
        .json({ message: "Equipment and date range are required" });
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end < start
    ) {
      return res.status(400).json({ message: "Invalid borrowing date range" });
    }
    const equipment = await Equipment.findById(equipmentId);
    if (!equipment)
      return res.status(404).json({ message: "Equipment not found" });
    const requestPurpose = String(purpose ?? "").trim();
    if (requestPurpose.length < 10) {
      return res
        .status(400)
        .json({ message: "Purpose must be at least 10 characters" });
    }

    const conflict = await BorrowRequest.exists({
      equipment: equipment._id,
      status: { $in: ["Pending", "Approved", "Released", "Overdue"] },
      startDate: { $lte: end },
      endDate: { $gte: start },
    });
    if (conflict)
      return res
        .status(409)
        .json({ message: "Equipment is unavailable for these dates" });

    const request = await BorrowRequest.create({
      user: req.user._id,
      equipment: equipment._id,
      startDate: start,
      endDate: end,
      purpose: requestPurpose,
    });
    res.status(201).json(await request.populate("equipment"));
  } catch (error) {
    next(error);
  }
});

app.get("/api/requests", requireAuth, async (req, res, next) => {
  try {
    const query =
      req.user.role === "admin" || req.user.role === "staff"
        ? {}
        : { user: req.user._id };
    const requests = await BorrowRequest.find(query)
      .populate("equipment")
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    next(error);
  }
});

app.patch("/api/requests/:id/status", requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== "admin" && req.user.role !== "staff") {
      return res.status(403).json({ message: "Staff access required" });
    }

    const status = String(req.body.status ?? "");
    const allowedStatuses = [
      "Pending",
      "Approved",
      "Released",
      "Returned",
      "Rejected",
      "Overdue",
    ];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid request status" });
    }

    const request = await BorrowRequest.findById(req.params.id)
      .populate("equipment")
      .populate("user", "name email phone");
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.status = status;
    await request.save();
    if (
      status === "Released" ||
      status === "Returned" ||
      status === "Rejected"
    ) {
      if (request.equipment) {
        await Equipment.findByIdAndUpdate(request.equipment._id, {
          status: status === "Released" ? "Checked Out" : "Available",
        });
      }
    }
    await writeAudit(
      req,
      `UPDATE_REQUEST_${status.toUpperCase()}`,
      "borrowrequest",
      request._id,
      {
        requestId: request._id,
        status,
      },
    );
    res.json(request);
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res
    .status(error.status ?? 500)
    .json({ message: error.message || "Server error" });
});

const port = Number(process.env.PORT ?? 5000);
await mongoose.connect(process.env.MONGODB_URI);
console.log("MongoDB connected");
app.listen(port, () =>
  console.log(`API listening on http://localhost:${port}`),
);
