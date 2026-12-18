import "dotenv/config"
import mongoose from "mongoose"
import bcrypt from "bcryptjs"
import { Equipment } from "./models/Equipment.js"
import { User } from "./models/User.js"

await mongoose.connect(process.env.MONGODB_URI)

const inventory = [
  ["lens-001", "FE 24-70mm f/2.8 GM II", "Sony", "SEL2470GM2", "LEN-001", "Lenses", "Available", "Mint", "A versatile standard zoom lens for portraits, events, and everyday shooting.", [4,14,20]],
  ["camera-002", "Sony Alpha 7 IV Body", "Sony", "ILCE-7M4", "CAM-002", "Camera", "Reserved", "Excellent", "Full-frame mirrorless camera body with a high-resolution sensor.", [2,3,14,21]],
  ["lens-003", "Canon RF 70-200mm f/2.8L", "Canon", "RF70200F28L", "LEN-003", "Lenses", "Available", "Good", "Telephoto zoom lens suitable for portraits, sports, and distant subjects.", [8,9,18]],
  ["camera-004", "Canon EOS R6 Mark II Body", "Canon", "EOS-R6-MKII", "CAM-004", "Camera", "Available", "Mint", "Full-frame mirrorless camera body for fast stills and video capture.", [5,6,19,20]],
  ["light-005", "Godox AD600Pro Flash Kit", "Godox", "AD600PRO", "LGT-005", "Lighting", "Checked Out", "Good", "Portable battery-powered flash kit for studio and location lighting.", [1,2,10,11,12,13]],
  ["support-006", "Manfrotto Befree Advanced Tripod", "Manfrotto", "MKBFRLA4BK", "SUP-006", "Support", "Available", "Excellent", "Lightweight travel tripod with a compact folding design.", [7,16,24]],
  ["lens-007", "Sigma 35mm f/1.4 DG DN Art", "Sigma", "3514-DGDN-A", "LEN-007", "Lenses", "Available", "Mint", "Fast prime lens for low-light scenes, portraits, and documentary work.", [11,12,25]],
  ["light-008", "Aputure Amaran 200d S", "Aputure", "AMARAN-200D-S", "LGT-008", "Lighting", "Reserved", "Fair", "Daylight-balanced LED fixture for interviews and small studio setups.", [3,4,15,16,17]],
  ["camera-009", "Sony Alpha 6400 Body", "Sony", "ILCE-6400", "CAM-009", "Camera", "Available", "Good", "Compact APS-C mirrorless camera body for photography and video.", [9,22,23]],
]

await Equipment.deleteMany({})
await Equipment.insertMany(
  inventory.map(([legacyId, name, brand, model, assetTag, category, status, condition, description, bookedDates]) => ({
    name, brand, model, assetTag, category, status, condition, description, bookedDates,
  }))
)

await User.updateOne(
  { email: "staff@example.com" },
  {
    $set: {
      name: "System Staff",
      phone: "",
      passwordHash: await bcrypt.hash("Staff123!", 12),
      role: "staff",
    },
  },
  { upsert: true }
)

await User.updateOne(
  { email: "admin@example.com" },
  {
    $set: {
      name: "System Administrator",
      phone: "",
      passwordHash: await bcrypt.hash("Admin123!", 12),
      role: "admin",
    },
  },
  { upsert: true }
)

console.log(`Seeded ${inventory.length} equipment items`)
await mongoose.disconnect()
