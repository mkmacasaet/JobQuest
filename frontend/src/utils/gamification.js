export const JOB_STATUSES = [
  "Saved",
  "Applied",
  "Screening",
  "Interview",
  "Offer",
  "Rejected",
];

export const STAGE_BASE_XP = {
  Saved: 10,
  Applied: 50,
  Screening: 75,
  Interview: 150,
  Offer: 500,
  Rejected: 0,
};

export const BADGE_CATALOG = [
  { key: "first_blood", title: "First Blood", description: "Submit your 1st job application", icon: "Sword" },
  { key: "double_digits", title: "Double Digits", description: "Submit 10 job applications", icon: "Target" },
  { key: "on_fire", title: "On Fire", description: "Reach a 7-day active streak", icon: "Flame" },
  { key: "calendar_booked", title: "Calendar Booked", description: "Reach Interview stage on any job", icon: "Calendar" },
  { key: "boss_slayer", title: "Boss Slayer", description: "Complete your 1st Weekly Boss Goal", icon: "Trophy" },
  { key: "golden_ticket", title: "Golden Ticket", description: "Receive your 1st job Offer", icon: "Award" },
];

export const STATUS_STYLES = {
  Saved: "bg-slate-100 text-slate-700 border border-slate-200",
  Applied: "bg-blue-50 text-blue-700 border border-blue-200",
  Screening: "bg-sky-50 text-sky-700 border border-sky-200",
  Interview: "bg-amber-50 text-amber-700 border border-amber-200",
  Offer: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  Rejected: "bg-red-50 text-red-700 border border-red-200",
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
