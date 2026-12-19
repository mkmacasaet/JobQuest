export const JOB_STATUSES = [
  "Researching",
  "Applied",
  "HR Screening",
  "Assessment / Test",
  "Hiring Manager Interview",
  "Technical / Team Interview",
  "Final / Executive Interview",
  "Reference / Background",
  "Offer",
  "Accepted",
  "Rejected",
  "Withdrawn",
  "Ghosted (No Response)",
];

export const STAGE_BASE_XP = {
  Researching: 10,
  Applied: 50,
  "HR Screening": 75,
  "Assessment / Test": 100,
  "Hiring Manager Interview": 150,
  "Technical / Team Interview": 200,
  "Final / Executive Interview": 275,
  "Reference / Background": 350,
  Offer: 500,
  Accepted: 1000,
  Rejected: 0,
  Withdrawn: 0,
  "Ghosted (No Response)": 0,
};

export const INTERVIEW_STAGES = [
  "HR Screening",
  "Hiring Manager Interview",
  "Technical / Team Interview",
  "Final / Executive Interview",
];

export const STAGE_STATES = [
  "To Schedule",
  "Scheduled",
  "Completed (Waiting)",
];

export const TARGET_TRACKS = [
  "Ops / Coordinator",
  "LMS / L&D / EdTech",
  "Customer Success / Admin",
  "Helpdesk / IT Support",
  "Digital Marketing / Social",
  "Email / Marketing Automation",
  "Media / Creative",
  "General / Other",
];

export const JOB_SOURCES = [
  "LinkedIn",
  "JobStreet",
  "Indeed",
  "Kalibrr",
  "OnlineJobs.ph",
  "Bossjob",
  "Himalayas",
  "Upwork",
  "Company Website",
  "Referral",
  "Facebook Group",
  "Other",
];

export const BADGE_CATALOG = [
  { key: "first_blood", title: "First Blood", description: "Submit your 1st job application", icon: "Sword" },
  { key: "double_digits", title: "Double Digits", description: "Submit 10 job applications", icon: "Target" },
  { key: "on_fire", title: "On Fire", description: "Reach a 7-day active streak", icon: "Flame" },
  { key: "calendar_booked", title: "Calendar Booked", description: "Reach Interview stage on any job", icon: "Calendar" },
  { key: "boss_slayer", title: "Boss Slayer", description: "Complete your 1st Weekly Boss Goal", icon: "Trophy" },
  { key: "golden_ticket", title: "Golden Ticket", description: "Receive your 1st job Offer", icon: "Award" },
];

export const STATUS_STYLES = {
  Researching: "bg-slate-100 text-slate-700",
  Applied: "bg-blue-50 text-blue-700",
  "HR Screening": "bg-sky-50 text-sky-700",
  "Assessment / Test": "bg-sky-100 text-sky-800",
  "Hiring Manager Interview": "bg-amber-50 text-amber-800",
  "Technical / Team Interview": "bg-amber-100 text-amber-900",
  "Final / Executive Interview": "bg-amber-200 text-amber-950",
  "Reference / Background": "bg-blue-100 text-blue-900",
  Offer: "bg-emerald-50 text-emerald-700",
  Accepted: "bg-emerald-600 text-white",
  Rejected: "bg-red-50 text-red-700",
  Withdrawn: "bg-slate-100 text-slate-500",
  "Ghosted (No Response)": "bg-slate-100 text-slate-500",
};

export function getLevelProgress(xp = 0) {
  const level = Math.floor(Math.sqrt(xp / 100)) + 1;
  const currentLevelMinXp = Math.pow(level - 1, 2) * 100;
  const nextLevelMinXp = Math.pow(level, 2) * 100;
  const span = nextLevelMinXp - currentLevelMinXp;
  const progressPct = span > 0 ? Math.min(100, Math.round(((xp - currentLevelMinXp) / span) * 100)) : 0;
  return {
    level,
    title: getRankTitle(level),
    currentLevelMinXp,
    nextLevelMinXp,
    progressPct,
  };
}

export function getRankTitle(level) {
  if (level >= 10) return "Offer Legend";
  if (level >= 6) return "Interview Knight";
  if (level >= 3) return "Pipeline Ranger";
  return "Novice Scout";
}
