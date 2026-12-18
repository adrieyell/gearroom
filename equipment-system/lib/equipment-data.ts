export const equipmentCategories = [
  "Camera",
  "Lenses",
  "Lighting",
  "Support",
] as const

export const equipmentStatuses = [
  "Available",
  "Reserved",
  "Checked Out",
  "Maintenance",
] as const

export const equipmentConditions = [
  "Mint",
  "Excellent",
  "Good",
  "Fair",
] as const

export type EquipmentCategory = (typeof equipmentCategories)[number]
export type EquipmentStatus = (typeof equipmentStatuses)[number]
export type EquipmentCondition = (typeof equipmentConditions)[number]

export type EquipmentItem = {
  id: string
  name: string
  brand: string
  model: string
  assetTag: string
  category: EquipmentCategory
  status: EquipmentStatus
  condition: EquipmentCondition
  description: string
  bookedDates: number[]
  photoUrl?: string
}

export const equipmentInventory: EquipmentItem[] = [
  {
    id: "lens-001",
    name: "FE 24-70mm f/2.8 GM II",
    brand: "Sony",
    model: "SEL2470GM2",
    assetTag: "LEN-001",
    category: "Lenses",
    status: "Available",
    condition: "Mint",
    description:
      "A versatile standard zoom lens for portraits, events, and everyday shooting.",
    bookedDates: [4, 14, 20],
  },
  {
    id: "camera-002",
    name: "Sony Alpha 7 IV Body",
    brand: "Sony",
    model: "ILCE-7M4",
    assetTag: "CAM-002",
    category: "Camera",
    status: "Reserved",
    condition: "Excellent",
    description:
      "Full-frame mirrorless camera body with a high-resolution sensor.",
    bookedDates: [2, 3, 14, 21],
  },
  {
    id: "lens-003",
    name: "Canon RF 70-200mm f/2.8L",
    brand: "Canon",
    model: "RF70200F28L",
    assetTag: "LEN-003",
    category: "Lenses",
    status: "Available",
    condition: "Good",
    description:
      "Telephoto zoom lens suitable for portraits, sports, and distant subjects.",
    bookedDates: [8, 9, 18],
  },
  {
    id: "camera-004",
    name: "Canon EOS R6 Mark II Body",
    brand: "Canon",
    model: "EOS-R6-MKII",
    assetTag: "CAM-004",
    category: "Camera",
    status: "Available",
    condition: "Mint",
    description:
      "Full-frame mirrorless camera body for fast stills and video capture.",
    bookedDates: [5, 6, 19, 20],
  },
  {
    id: "light-005",
    name: "Godox AD600Pro Flash Kit",
    brand: "Godox",
    model: "AD600PRO",
    assetTag: "LGT-005",
    category: "Lighting",
    status: "Checked Out",
    condition: "Good",
    description:
      "Portable battery-powered flash kit for studio and location lighting.",
    bookedDates: [1, 2, 10, 11, 12, 13],
  },
  {
    id: "support-006",
    name: "Manfrotto Befree Advanced Tripod",
    brand: "Manfrotto",
    model: "MKBFRLA4BK",
    assetTag: "SUP-006",
    category: "Support",
    status: "Available",
    condition: "Excellent",
    description:
      "Lightweight travel tripod with a compact folding design.",
    bookedDates: [7, 16, 24],
  },
  {
    id: "lens-007",
    name: "Sigma 35mm f/1.4 DG DN Art",
    brand: "Sigma",
    model: "3514-DGDN-A",
    assetTag: "LEN-007",
    category: "Lenses",
    status: "Available",
    condition: "Mint",
    description:
      "Fast prime lens for low-light scenes, portraits, and documentary work.",
    bookedDates: [11, 12, 25],
  },
  {
    id: "light-008",
    name: "Aputure Amaran 200d S",
    brand: "Aputure",
    model: "AMARAN-200D-S",
    assetTag: "LGT-008",
    category: "Lighting",
    status: "Reserved",
    condition: "Fair",
    description:
      "Daylight-balanced LED fixture for interviews and small studio setups.",
    bookedDates: [3, 4, 15, 16, 17],
  },
  {
    id: "camera-009",
    name: "Sony Alpha 6400 Body",
    brand: "Sony",
    model: "ILCE-6400",
    assetTag: "CAM-009",
    category: "Camera",
    status: "Available",
    condition: "Good",
    description:
      "Compact APS-C mirrorless camera body for photography and video.",
    bookedDates: [9, 22, 23],
  },
]
