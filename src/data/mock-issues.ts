import type { CivicIssue } from "@/types/issue";

export const mockIssues: CivicIssue[] = [
  {
    id: "CP-1048",
    title: "Large pothole blocking the school bus lane",
    category: "Pothole",
    status: "validated",
    priority: "critical",
    location: "Sector 21 Market Road",
    ward: "Ward 12",
    reportedAt: "Today, 8:15 AM",
    ageHours: 5,
    confirmations: 42,
    duplicateCount: 8,
    severity: 92,
    urgency: 88,
    confidence: 94,
    department: "Roads & Public Works",
    nextAction: "Dispatch emergency inspection and temporary barricade.",
    summary:
      "AI detected a high-risk pothole on a high-traffic road near a school commute lane. Community validation indicates recurring vehicle swerving.",
    image: "/assets/civic-ops-hero.png",
    coordinates: { lat: 28.6139, lng: 77.209 },
    agentInsights: [
      { label: "Vision Agent", value: "Pothole detected", confidence: 94 },
      { label: "Validation Agent", value: "Image and description match" },
      { label: "Duplicate Agent", value: "8 nearby reports merged" },
      { label: "Priority Agent", value: "Critical" }
    ]
  },
  {
    id: "CP-1042",
    title: "Continuous water leakage near metro entrance",
    category: "Water Leakage",
    status: "assigned",
    priority: "high",
    location: "Central Metro Gate 3",
    ward: "Ward 09",
    reportedAt: "Yesterday, 6:40 PM",
    ageHours: 22,
    confirmations: 29,
    duplicateCount: 4,
    severity: 81,
    urgency: 84,
    confidence: 89,
    department: "Water Supply Board",
    nextAction: "Assign valve maintenance crew and notify traffic control.",
    summary:
      "Water pooling is affecting pedestrian access and may worsen road surface damage if left unresolved.",
    image: "/assets/civic-ops-hero.png",
    coordinates: { lat: 28.62, lng: 77.214 },
    agentInsights: [
      { label: "Vision Agent", value: "Water leakage detected", confidence: 89 },
      { label: "Validation Agent", value: "Likely match" },
      { label: "Duplicate Agent", value: "4 nearby reports" },
      { label: "Resolution Agent", value: "Water Supply Board" }
    ]
  },
  {
    id: "CP-1039",
    title: "Streetlight outage on residential crossing",
    category: "Broken Streetlight",
    status: "in-progress",
    priority: "medium",
    location: "Lakeview Colony Crossing",
    ward: "Ward 18",
    reportedAt: "2 days ago",
    ageHours: 49,
    confirmations: 17,
    duplicateCount: 2,
    severity: 62,
    urgency: 69,
    confidence: 86,
    department: "Electricity & Street Lighting",
    nextAction: "Replace failed lamp assembly and verify night visibility.",
    summary:
      "Night-time safety concern at a pedestrian crossing. Priority rises due to school and senior citizen foot traffic.",
    image: "/assets/civic-ops-hero.png",
    coordinates: { lat: 28.606, lng: 77.231 },
    agentInsights: [
      { label: "Vision Agent", value: "Low-light pole area", confidence: 86 },
      { label: "Priority Agent", value: "Medium" },
      { label: "Resolution Agent", value: "Lighting crew" }
    ]
  },
  {
    id: "CP-1034",
    title: "Garbage overflow beside community park",
    category: "Garbage",
    status: "new",
    priority: "high",
    location: "Green Park North Gate",
    ward: "Ward 07",
    reportedAt: "Today, 10:05 AM",
    ageHours: 3,
    confirmations: 24,
    duplicateCount: 5,
    severity: 78,
    urgency: 75,
    confidence: 91,
    department: "Sanitation",
    nextAction: "Schedule same-day pickup and inspect bin capacity.",
    summary:
      "Overflowing waste near a public park is attracting complaints and needs rapid sanitation response.",
    image: "/assets/civic-ops-hero.png",
    coordinates: { lat: 28.599, lng: 77.201 },
    agentInsights: [
      { label: "Vision Agent", value: "Garbage overflow", confidence: 91 },
      { label: "Duplicate Agent", value: "5 similar reports" },
      { label: "Priority Agent", value: "High" }
    ]
  }
];

export const categoryBreakdown = [
  { name: "Roads", value: 38 },
  { name: "Water", value: 22 },
  { name: "Lighting", value: 18 },
  { name: "Sanitation", value: 15 },
  { name: "Safety", value: 7 }
];

export const weeklyResolution = [
  { day: "Mon", reported: 18, resolved: 11 },
  { day: "Tue", reported: 24, resolved: 16 },
  { day: "Wed", reported: 21, resolved: 18 },
  { day: "Thu", reported: 32, resolved: 21 },
  { day: "Fri", reported: 28, resolved: 25 },
  { day: "Sat", reported: 19, resolved: 14 },
  { day: "Sun", reported: 15, resolved: 13 }
];
