export const INITIAL_EMPLOYEES = [
  {
    id: "EMP-1092",
    name: "Kanishka R",
    role: "Senior Software Engineer",
    department: "Engineering",
    email: "kanishkaramesh257@gmail.com",
    tenureYears: 3.5,
    workMode: "Hybrid",
    ptoBalance: {
      annualTotal: 22,
      used: 6,
      remaining: 16,
      carriedOver: 2,
      sickRemaining: 8
    },
    learningStipend: {
      allocated: 1500,
      spent: 450,
      remaining: 1050
    },
    wellnessStipend: {
      quarterlyLimit: 300,
      spentCurrentQuarter: 120
    },
    tickets: [
      { id: "TICK-8041", subject: "USB-C Dual Dock Request", status: "Resolved", date: "2026-01-20" }
    ],
    leaveHistory: [
      { id: "LV-901", type: "PTO", startDate: "2026-01-12", endDate: "2026-01-16", days: 5, status: "Approved" }
    ]
  },
  {
    id: "EMP-2048",
    name: "Nivedhitha",
    role: "Product Marketing Manager",
    department: "Marketing",
    email: "nivedhitha739@gmail.com",
    tenureYears: 1.2,
    workMode: "Fully Remote",
    ptoBalance: {
      annualTotal: 22,
      used: 12,
      remaining: 10,
      carriedOver: 0,
      sickRemaining: 5
    },
    learningStipend: {
      allocated: 1500,
      spent: 1200,
      remaining: 300
    },
    wellnessStipend: {
      quarterlyLimit: 300,
      spentCurrentQuarter: 300
    },
    tickets: [],
    leaveHistory: [
      { id: "LV-904", type: "PTO", startDate: "2026-02-02", endDate: "2026-02-06", days: 5, status: "Approved" }
    ]
  },
  {
    id: "EMP-3011",
    name: "Kiruthik",
    role: "Lead Financial Analyst",
    department: "Finance",
    email: "kiruthikm2537@gmail.com",
    tenureYears: 5.0,
    workMode: "Office-Based",
    ptoBalance: {
      annualTotal: 22,
      used: 3,
      remaining: 19,
      carriedOver: 5,
      sickRemaining: 10
    },
    learningStipend: {
      allocated: 1500,
      spent: 0,
      remaining: 1500
    },
    wellnessStipend: {
      quarterlyLimit: 300,
      spentCurrentQuarter: 0
    },
    tickets: [],
    leaveHistory: []
  }
];
