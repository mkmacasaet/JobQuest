/**
 * JobQuest — Headless Google Apps Script JSON API
 *
 * Deployed as a Web App (Execute as: Me, Who has access: Anyone).
 * All browser requests should be proxied via Cloudflare Pages (/api/gas)
 * so the script.google.com URL is never exposed and no Google banner appears.
 */

const SHEET_TABS = {
  PROFILE: "Profile",
  JOBS: "Applications",
  LEADS: "Leads",
  QUESTS: "Quests",
  ACHIEVEMENTS: "Achievements",
};

const JOB_HEADERS = [
  "id", "company", "role", "status", "dateFound", "appliedDate",
  "targetTrack", "resumeVersion", "source", "location", "salaryRange",
  "jobUrl", "contact", "nextFollowUpDate", "interviewDate", "notes",
  "fit", "followUpEventId", "calendarEventId", "xpAwarded", "createdAt", "updatedAt", "stageState",
  "resumeUrl", "coverLetterUrl", "jdUrl", "driveFolderUrl"
];

const LEAD_HEADERS = [
  "id", "feed", "dateFound", "postedDate", "area", "company", "role",
  "category", "location", "level", "source", "matchPct", "pick",
  "matchingDuties", "gaps", "summary", "jobUrl", "status", "notes"
];

const QUEST_HEADERS = [
  "id", "title", "category", "completed", "xpReward",
  "dueDate", "completedAt", "createdAt"
];

const ACHIEVEMENT_HEADERS = [
  "id", "key", "title", "description", "icon", "unlockedAt"
];

const STAGE_BASE_XP = {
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

const INTERVIEW_STAGES = [
  "HR Screening",
  "Hiring Manager Interview",
  "Technical / Team Interview",
  "Final / Executive Interview",
];

const BADGE_CATALOG = {
  first_blood: { title: "First Blood", description: "Submit your 1st job application", icon: "Sword" },
  double_digits: { title: "Double Digits", description: "Submit 10 job applications", icon: "Target" },
  on_fire: { title: "On Fire", description: "Reach a 7-day active streak", icon: "Flame" },
  calendar_booked: { title: "Calendar Booked", description: "Reach Interview stage on any job", icon: "Calendar" },
  boss_slayer: { title: "Boss Slayer", description: "Complete your 1st Weekly Boss Goal", icon: "Trophy" },
  golden_ticket: { title: "Golden Ticket", description: "Receive your 1st job Offer", icon: "Award" },
};

// ---------------------------------------------------------------------------
// HTTP Entry Points
// ---------------------------------------------------------------------------

function doGet(e) {
  try {
    ensureSheetsExist_();
    const action = (e && e.parameter && e.parameter.action) || "ping";

    if (action === "ping") {
      return jsonResponse_({ ok: true, data: { status: "healthy", timestamp: nowPhIso_() } });
    }
    if (action === "bootstrap") {
      return jsonResponse_({ ok: true, data: getBootstrapData_() });
    }

    throw new Error("Unsupported GET action: " + action);
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

function doPost(e) {
  try {
    ensureSheetsExist_();
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const body = JSON.parse(raw);
    const action = body.action || "";
    const payload = body.payload || {};

    switch (action) {
      case "saveProfile":
        return jsonResponse_({ ok: true, data: saveProfile_(payload) });
      case "createJob":
        return jsonResponse_({ ok: true, data: createJob_(payload) });
      case "updateJob":
        return jsonResponse_({ ok: true, data: updateJob_(payload) });
      case "deleteJob":
        return jsonResponse_({ ok: true, data: deleteJob_(payload.id) });
      case "promoteLead":
        return jsonResponse_({ ok: true, data: promoteLead_(payload.id) });
      case "updateLead":
        return jsonResponse_({ ok: true, data: updateLead_(payload) });
      case "skipLead":
        return jsonResponse_({ ok: true, data: skipLead_(payload.id) });
      case "createQuest":
        return jsonResponse_({ ok: true, data: createQuest_(payload) });
      case "updateQuest":
        return jsonResponse_({ ok: true, data: updateQuest_(payload) });
      case "toggleQuest":
        return jsonResponse_({ ok: true, data: toggleQuest_(payload.id) });
      case "deleteQuest":
        return jsonResponse_({ ok: true, data: deleteQuest_(payload.id) });
      case "n8nAddJob":
        return jsonResponse_({ ok: true, data: handleN8nIncomingLead_(body) });
      case "n8nUpsertJob":
        return jsonResponse_({ ok: true, data: handleN8nUpsertJob_(body) });
      default:
        throw new Error("Unsupported POST action: " + action);
    }
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

// ---------------------------------------------------------------------------
// Database Setup & Bootstrap
// ---------------------------------------------------------------------------

function setupDatabase() {
  ensureSheetsExist_();
}

function ensureSheetsExist_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  if (!ss.getSheetByName(SHEET_TABS.PROFILE)) {
    const profileSheet = ss.insertSheet(SHEET_TABS.PROFILE);
    profileSheet.appendRow(["key", "value"]);
    const defaults = [
      ["name", "Marc Kim Macasaet"],
      ["title", "Novice Scout"],
      ["xp", 0],
      ["level", 1],
      ["streak", 0],
      ["combo", 1.0],
      ["dailyGoal", 10],
      ["lastActiveDate", ""],
      ["targetRoles", "Ops / Coordinator, LMS / L&D / EdTech, Customer Success / Admin"],
      ["resumeUrl", ""],
      ["portfolioUrl", "https://github.com/mkmacasaet"],
      ["bio", "Turning the job hunt into daily XP quests."],
    ];
    profileSheet.getRange(2, 1, defaults.length, 2).setValues(defaults);
  }

  ensureTab_(ss, SHEET_TABS.JOBS, JOB_HEADERS);
  ensureTab_(ss, SHEET_TABS.LEADS, LEAD_HEADERS);
  ensureTab_(ss, SHEET_TABS.QUESTS, QUEST_HEADERS);
  ensureTab_(ss, SHEET_TABS.ACHIEVEMENTS, ACHIEVEMENT_HEADERS);
}

function ensureTab_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    return sheet;
  }
  const lastCol = sheet.getLastColumn();
  if (lastCol === 0) {
    sheet.appendRow(headers);
    return sheet;
  }
  const existingHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
  const missing = headers.filter((h) => existingHeaders.indexOf(h) === -1);
  if (missing.length > 0) {
    sheet.getRange(1, lastCol + 1, 1, missing.length).setValues([missing]);
  }
  return sheet;
}

function getBootstrapData_() {
  return {
    profile: getProfile_(),
    jobs: readTable_(SHEET_TABS.JOBS, JOB_HEADERS),
    leads: readTable_(SHEET_TABS.LEADS, LEAD_HEADERS),
    quests: readTable_(SHEET_TABS.QUESTS, QUEST_HEADERS),
    achievements: readTable_(SHEET_TABS.ACHIEVEMENTS, ACHIEVEMENT_HEADERS),
  };
}

// ---------------------------------------------------------------------------
// Profile Handlers
// ---------------------------------------------------------------------------

function getProfile_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_TABS.PROFILE);
  const rows = sheet.getDataRange().getValues();
  const profile = {};
  for (let i = 1; i < rows.length; i++) {
    const key = String(rows[i][0]);
    let val = rows[i][1];
    if (key === "xp" || key === "level" || key === "streak" || key === "dailyGoal") val = Number(val) || 0;
    if (key === "combo") val = Number(val) || 1.0;
    profile[key] = val;
  }
  if (!profile.dailyGoal) profile.dailyGoal = 10;
  return profile;
}

function saveProfile_(updates) {
  const allowed = [
    "name", "targetRoles", "resumeUrl", "portfolioUrl", "bio",
    "xp", "level", "streak", "combo", "dailyGoal", "title", "lastActiveDate"
  ];
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_TABS.PROFILE);
  const rows = sheet.getDataRange().getValues();
  const rowMap = {};
  for (let i = 1; i < rows.length; i++) {
    rowMap[String(rows[i][0])] = i + 1;
  }

  Object.keys(updates).forEach((key) => {
    if (allowed.indexOf(key) === -1) return;
    if (rowMap[key]) {
      sheet.getRange(rowMap[key], 2).setValue(updates[key]);
    } else {
      sheet.appendRow([key, updates[key]]);
    }
  });

  return getProfile_();
}

// ---------------------------------------------------------------------------
// Applications (Jobs) CRUD + Calendar Sync
// ---------------------------------------------------------------------------

function createJob_(payload) {
  const now = nowPhIso_();
  const today = todayIso_();
  const status = payload.status || "Researching";
  const baseXp = STAGE_BASE_XP[status] || 0;

  let profile = getProfile_();
  let xpGained = 0;
  if (baseXp > 0) {
    const progress = applyActivityProgress_(profile, baseXp);
    profile = progress.profile;
    xpGained = progress.xpGained;
  }

  const appliedDate = payload.appliedDate || (status === "Applied" ? today : "");
  const nextFollowUpDate = payload.nextFollowUpDate || (status === "Applied" ? addDaysIso_(7) : "");

  const job = {
    id: Utilities.getUuid(),
    company: payload.company || "",
    role: payload.role || "",
    status: status,
    dateFound: payload.dateFound || today,
    appliedDate: appliedDate,
    targetTrack: payload.targetTrack || "",
    resumeVersion: payload.resumeVersion || "",
    source: payload.source || "",
    location: payload.location || "",
    salaryRange: payload.salaryRange || "",
    jobUrl: payload.jobUrl || "",
    contact: payload.contact || "",
    nextFollowUpDate: nextFollowUpDate,
    interviewDate: payload.interviewDate || "",
    notes: payload.notes || "",
    fit: payload.fit || "",
    followUpEventId: "",
    calendarEventId: "",
    xpAwarded: baseXp,
    createdAt: now,
    updatedAt: now,
    stageState: payload.stageState || (payload.interviewDate ? "Scheduled" : "To Schedule"),
    resumeUrl: payload.resumeUrl || "",
    coverLetterUrl: payload.coverLetterUrl || "",
    jdUrl: payload.jdUrl || "",
    driveFolderUrl: payload.driveFolderUrl || "",
  };

  if (INTERVIEW_STAGES.indexOf(job.status) !== -1 && job.interviewDate) {
    job.calendarEventId = syncInterviewCalendarEvent_(job);
  }

  appendRowObj_(SHEET_TABS.JOBS, JOB_HEADERS, job);

  const unlocked = evaluateBadges_(profile);
  if (status !== "Researching") {
    notifyN8n_("job_updated", { job: job, xpGained: xpGained, level: profile.level });
  }

  return { job: job, profile: profile, xpGained: xpGained, unlockedBadges: unlocked };
}

function updateJob_(payload) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_TABS.JOBS);
  const rows = readTable_(SHEET_TABS.JOBS, JOB_HEADERS);
  const idx = rows.findIndex((r) => r.id === payload.id);
  if (idx === -1) throw new Error("Application not found: " + payload.id);

  const existing = rows[idx];
  const newStatus = payload.status || existing.status;
  const previousMaxBase = Number(existing.xpAwarded) || 0;
  const targetBase = STAGE_BASE_XP[newStatus] || 0;
  const deltaBase = Math.max(0, targetBase - previousMaxBase);

  let profile = getProfile_();
  let xpGained = 0;
  if (deltaBase > 0) {
    const progress = applyActivityProgress_(profile, deltaBase);
    profile = progress.profile;
    xpGained = progress.xpGained;
  }

  const updated = Object.assign({}, existing, payload, {
    status: newStatus,
    xpAwarded: Math.max(previousMaxBase, targetBase),
    updatedAt: nowPhIso_(),
    stageState: payload.stageState !== undefined ? payload.stageState : (existing.stageState || (payload.interviewDate ? "Scheduled" : "To Schedule")),
  });

  if (updated.status === "Applied" && !updated.appliedDate) {
    updated.appliedDate = todayIso_();
    if (!updated.nextFollowUpDate) {
      updated.nextFollowUpDate = addDaysIso_(7);
    }
  }
  if (INTERVIEW_STAGES.indexOf(updated.status) !== -1 && updated.interviewDate) {
    updated.calendarEventId = syncInterviewCalendarEvent_(updated);
  }

  updateRowObj_(sheet, idx + 2, JOB_HEADERS, updated);
  const unlocked = evaluateBadges_(profile);

  if (deltaBase > 0) {
    notifyN8n_("job_updated", { job: updated, xpGained: xpGained, level: profile.level });
  }

  return { job: updated, profile: profile, xpGained: xpGained, unlockedBadges: unlocked };
}

function deleteJob_(id) {
  return deleteRowById_(SHEET_TABS.JOBS, JOB_HEADERS, id);
}

function syncInterviewCalendarEvent_(job) {
  try {
    const cal = CalendarApp.getDefaultCalendar();
    const start = parsePhDateTime_(job.interviewDate);
    if (isNaN(start.getTime())) return job.calendarEventId || "";
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const title = "Interview: " + job.role + " @ " + job.company;
    const desc = "JobQuest Interview\nURL: " + (job.jobUrl || "N/A") + "\nNotes: " + (job.notes || "");

    if (job.calendarEventId && String(job.calendarEventId).indexOf("|") === -1) {
      const existing = cal.getEventById(job.calendarEventId);
      if (existing) {
        existing.setTitle(title);
        existing.setTime(start, end);
        existing.setDescription(desc);
        return existing.getId();
      }
    }

    const created = cal.createEvent(title, start, end, { description: desc });
    return created.getId();
  } catch (err) {
    return job.calendarEventId || "";
  }
}

// ---------------------------------------------------------------------------
// Leads (Merged Remote Leads + Metro Manila Openings)
// ---------------------------------------------------------------------------

function promoteLead_(id) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_TABS.LEADS);
  const rows = readTable_(SHEET_TABS.LEADS, LEAD_HEADERS);
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error("Lead not found: " + id);

  const lead = rows[idx];
  const created = createJob_({
    company: lead.company,
    role: lead.role,
    status: "Researching",
    dateFound: lead.dateFound || todayIso_(),
    targetTrack: lead.category || "",
    source: lead.source || lead.feed,
    location: lead.location || lead.area || "",
    jobUrl: lead.jobUrl || "",
    notes: [lead.summary, lead.matchingDuties, lead.notes].filter(Boolean).join("\n"),
    fit: lead.pick === "Top pick" ? "High" : "",
  });

  const updatedLead = Object.assign({}, lead, { status: "Promoted" });
  updateRowObj_(sheet, idx + 2, LEAD_HEADERS, updatedLead);

  return Object.assign({}, created, { lead: updatedLead });
}

function skipLead_(id) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_TABS.LEADS);
  const rows = readTable_(SHEET_TABS.LEADS, LEAD_HEADERS);
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error("Lead not found: " + id);

  const updatedLead = Object.assign({}, rows[idx], { status: "Skipped" });
  updateRowObj_(sheet, idx + 2, LEAD_HEADERS, updatedLead);
  return { lead: updatedLead };
}

function updateLead_(payload) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_TABS.LEADS);
  const rows = readTable_(SHEET_TABS.LEADS, LEAD_HEADERS);
  const idx = rows.findIndex((r) => r.id === payload.id);
  if (idx === -1) throw new Error("Lead not found: " + payload.id);

  const updatedLead = Object.assign({}, rows[idx], payload);
  updateRowObj_(sheet, idx + 2, LEAD_HEADERS, updatedLead);
  return { lead: updatedLead };
}

// ---------------------------------------------------------------------------
// Quests (To-Do List) CRUD
// ---------------------------------------------------------------------------

function createQuest_(payload) {
  const category = payload.category || "daily";
  const defaultXp = category === "boss" ? 200 : 25;
  const quest = {
    id: Utilities.getUuid(),
    title: payload.title || "Untitled Quest",
    category: category,
    completed: false,
    xpReward: Number(payload.xpReward) || defaultXp,
    dueDate: payload.dueDate || todayIso_(),
    completedAt: "",
    createdAt: nowPhIso_(),
  };
  appendRowObj_(SHEET_TABS.QUESTS, QUEST_HEADERS, quest);
  return { quest: quest };
}

function updateQuest_(payload) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_TABS.QUESTS);
  const rows = readTable_(SHEET_TABS.QUESTS, QUEST_HEADERS);
  const idx = rows.findIndex((r) => r.id === payload.id);
  if (idx === -1) throw new Error("Quest not found: " + payload.id);

  const updated = Object.assign({}, rows[idx], payload);
  updateRowObj_(sheet, idx + 2, QUEST_HEADERS, updated);
  return { quest: updated };
}

function toggleQuest_(id) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_TABS.QUESTS);
  const rows = readTable_(SHEET_TABS.QUESTS, QUEST_HEADERS);
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error("Quest not found: " + id);

  const existing = rows[idx];
  const wasCompleted = existing.completed === true || existing.completed === "TRUE";
  const nowCompleted = !wasCompleted;

  let profile = getProfile_();
  let xpGained = 0;

  if (nowCompleted && !existing.completedAt) {
    const progress = applyActivityProgress_(profile, Number(existing.xpReward) || 25);
    profile = progress.profile;
    xpGained = progress.xpGained;
  }

  const updated = Object.assign({}, existing, {
    completed: nowCompleted,
    completedAt: nowCompleted ? (existing.completedAt || nowPhIso_()) : "",
  });

  updateRowObj_(sheet, idx + 2, QUEST_HEADERS, updated);
  const unlocked = evaluateBadges_(profile);

  return { quest: updated, profile: profile, xpGained: xpGained, unlockedBadges: unlocked };
}

function deleteQuest_(id) {
  return deleteRowById_(SHEET_TABS.QUESTS, QUEST_HEADERS, id);
}

// ---------------------------------------------------------------------------
// Gamification Engine (XP, Level, Streak, Combo, Badges)
// ---------------------------------------------------------------------------

function applyActivityProgress_(profile, baseXp) {
  const today = todayIso_();
  const yesterday = yesterdayIso_();
  let streak = Number(profile.streak) || 0;

  if (profile.lastActiveDate !== today) {
    streak = profile.lastActiveDate === yesterday ? streak + 1 : 1;
  }

  const combo = streak >= 14 ? 2.0 : streak >= 7 ? 1.5 : streak >= 3 ? 1.25 : 1.0;
  const xpGained = Math.round(baseXp * combo);
  const newXp = (Number(profile.xp) || 0) + xpGained;
  const newLevel = Math.floor(Math.sqrt(newXp / 100)) + 1;
  const newTitle = getRankTitle_(newLevel);

  const prevLevel = Number(profile.level) || 1;
  const updatedProfile = saveProfile_({
    xp: newXp,
    level: newLevel,
    title: newTitle,
    streak: streak,
    combo: combo,
    lastActiveDate: today,
  });

  if (newLevel > prevLevel) {
    notifyN8n_("level_up", { level: newLevel, title: newTitle, xp: newXp });
  }

  return { profile: updatedProfile, xpGained: xpGained };
}

function getRankTitle_(level) {
  if (level >= 10) return "Offer Legend";
  if (level >= 6) return "Interview Knight";
  if (level >= 3) return "Pipeline Ranger";
  return "Novice Scout";
}

function evaluateBadges_(profile) {
  const jobs = readTable_(SHEET_TABS.JOBS, JOB_HEADERS);
  const quests = readTable_(SHEET_TABS.QUESTS, QUEST_HEADERS);
  const existingBadges = readTable_(SHEET_TABS.ACHIEVEMENTS, ACHIEVEMENT_HEADERS);
  const unlockedKeys = new Set(existingBadges.map((b) => b.key));

  const appliedCount = jobs.filter((j) => j.status !== "Researching").length;
  const hasInterview = jobs.some((j) =>
    INTERVIEW_STAGES.indexOf(j.status) !== -1 || j.status === "Offer" || j.status === "Accepted"
  );
  const hasOffer = jobs.some((j) => j.status === "Offer" || j.status === "Accepted");
  const hasBossDone = quests.some((q) => q.category === "boss" && (q.completed === true || q.completed === "TRUE"));

  const checks = [
    { key: "first_blood", pass: appliedCount >= 1 },
    { key: "double_digits", pass: appliedCount >= 10 },
    { key: "on_fire", pass: (Number(profile.streak) || 0) >= 7 },
    { key: "calendar_booked", pass: hasInterview },
    { key: "boss_slayer", pass: hasBossDone },
    { key: "golden_ticket", pass: hasOffer },
  ];

  const newlyUnlocked = [];
  checks.forEach((c) => {
    if (c.pass && !unlockedKeys.has(c.key)) {
      const def = BADGE_CATALOG[c.key];
      const badge = {
        id: Utilities.getUuid(),
        key: c.key,
        title: def.title,
        description: def.description,
        icon: def.icon,
        unlockedAt: nowPhIso_(),
      };
      appendRowObj_(SHEET_TABS.ACHIEVEMENTS, ACHIEVEMENT_HEADERS, badge);
      newlyUnlocked.push(badge);
    }
  });

  return newlyUnlocked;
}

// ---------------------------------------------------------------------------
// n8n Webhooks (Outgoing & Incoming)
// ---------------------------------------------------------------------------

function notifyN8n_(eventName, data) {
  try {
    const url = PropertiesService.getScriptProperties().getProperty("N8N_WEBHOOK_URL");
    if (!url) return;
    UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify({ event: eventName, timestamp: nowPhIso_(), data: data }),
      muteHttpExceptions: true,
    });
  } catch (err) {
    // Non-blocking
  }
}

function handleN8nIncomingLead_(body) {
  const expectedKey = PropertiesService.getScriptProperties().getProperty("N8N_API_KEY");
  if (!expectedKey || body.apiKey !== expectedKey) {
    throw new Error("Unauthorized n8n webhook call");
  }
  const p = body.payload || {};
  const lead = {
    id: Utilities.getUuid(),
    feed: p.feed || "Remote",
    dateFound: todayIso_(),
    postedDate: p.postedDate || todayIso_(),
    area: p.area || "Remote",
    company: p.company || "",
    role: p.role || "",
    category: p.category || p.targetTrack || "",
    location: p.location || "Remote",
    level: p.level || "",
    source: p.source || "n8n",
    matchPct: p.matchPct || "",
    pick: p.pick || "",
    matchingDuties: p.matchingDuties || "",
    gaps: p.gaps || "",
    summary: p.summary || "",
    jobUrl: p.jobUrl || "",
    status: "To review",
    notes: p.notes || "Pushed from n8n",
  };
  appendRowObj_(SHEET_TABS.LEADS, LEAD_HEADERS, lead);
  return { lead: lead };
}

function handleN8nUpsertJob_(body) {
  const expectedKey = PropertiesService.getScriptProperties().getProperty("N8N_API_KEY");
  if (!expectedKey || body.apiKey !== expectedKey) {
    throw new Error("Unauthorized n8n webhook call");
  }
  const p = body.payload || {};
  const rows = readTable_(SHEET_TABS.JOBS, JOB_HEADERS);

  const norm = (v) => String(v || "").trim().toLowerCase();
  const normUrl = (v) => norm(v).split("?")[0].replace(/\/+$/, "");
  const cleanText = (v) => norm(v)
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const targetUrl = normUrl(p.jobUrl);
  const pCompany = cleanText(p.company);
  const pRole = cleanText(p.role);
  const folderHint = norm(p.folderName || (p.company && p.role ? p.company + " - " + p.role : ""));

  let existing = null;
  if (p.id) {
    existing = rows.find((r) => r.id === p.id) || null;
  }
  if (!existing && targetUrl) {
    existing = rows.find((r) => normUrl(r.jobUrl) === targetUrl) || null;
  }
  if (!existing && norm(p.company) && norm(p.role)) {
    const targetKey = norm(p.company) + "|" + norm(p.role);
    existing = rows.find((r) => norm(r.company) + "|" + norm(r.role) === targetKey) || null;
  }
  if (!existing && pCompany && pRole) {
    existing = rows.find((r) => {
      const rCompany = cleanText(r.company);
      const rRole = cleanText(r.role);
      const companyMatch = rCompany && (rCompany === pCompany || rCompany.indexOf(pCompany) !== -1 || pCompany.indexOf(rCompany) !== -1);
      const roleMatch = rRole && (rRole === pRole || rRole.indexOf(pRole) !== -1 || pRole.indexOf(rRole) !== -1);
      return companyMatch && roleMatch;
    }) || null;
  }
  if (!existing && folderHint) {
    existing = rows.find((r) => norm(r.notes).indexOf(folderHint) !== -1) || null;
  }

  if (existing) {
    const merged = { id: existing.id };
    const preserveIfPresent = ["company", "role", "jobUrl"];
    Object.keys(p).forEach((k) => {
      if (k === "folderName") return;
      if (p[k] === undefined || p[k] === null || p[k] === "") return;
      if (preserveIfPresent.indexOf(k) !== -1 && existing[k]) return;
      if (k === "status" && existing.status && existing.status !== "Researching") return;
      merged[k] = p[k];
    });
    const res = updateJob_(merged);
    return Object.assign({ action: "updated" }, res);
  }

  const createPayload = Object.assign({}, p);
  delete createPayload.folderName;
  const res = createJob_(createPayload);
  return Object.assign({ action: "created" }, res);
}

// ---------------------------------------------------------------------------
// Sheet & Date Utilities
// ---------------------------------------------------------------------------

function getSheetHeaders_(sheet, fallbackHeaders) {
  const lastCol = sheet.getLastColumn();
  if (lastCol === 0) return fallbackHeaders;
  return sheet.getRange(1, 1, 1, lastCol).getValues()[0].map((h) => String(h || "").trim());
}

function readTable_(tabName, headers) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(tabName);
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  const headerIndex = {};
  values[0].forEach((cell, idx) => {
    const key = String(cell || "").trim();
    if (key && headerIndex[key] === undefined) headerIndex[key] = idx;
  });
  const rows = [];
  for (let i = 1; i < values.length; i++) {
    const obj = {};
    headers.forEach((h) => {
      const colIdx = headerIndex[h];
      let val = colIdx !== undefined ? values[i][colIdx] : "";
      if (val instanceof Date) {
        val = Utilities.formatDate(val, PH_TIMEZONE, "yyyy-MM-dd");
      }
      obj[h] = val;
    });
    rows.push(obj);
  }
  return rows;
}

function appendRowObj_(tabName, headers, obj) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(tabName);
  const actualHeaders = getSheetHeaders_(sheet, headers);
  sheet.appendRow(actualHeaders.map((h) => (h && obj[h] !== undefined ? obj[h] : "")));
}

function updateRowObj_(sheet, rowNumber, headers, obj) {
  const actualHeaders = getSheetHeaders_(sheet, headers);
  const values = actualHeaders.map((h) => (h && obj[h] !== undefined ? obj[h] : ""));
  sheet.getRange(rowNumber, 1, 1, actualHeaders.length).setValues([values]);
}

function deleteRowById_(tabName, headers, id) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(tabName);
  const rows = readTable_(tabName, headers);
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error("Record not found: " + id);
  sheet.deleteRow(idx + 2);
  return { deletedId: id };
}

const PH_TIMEZONE = "Asia/Manila";

function nowPhIso_() {
  return Utilities.formatDate(new Date(), PH_TIMEZONE, "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function parsePhDateTime_(value) {
  const str = String(value || "").trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(str)) {
    return new Date(str + "+08:00");
  }
  return new Date(str);
}

function todayIso_() {
  return Utilities.formatDate(new Date(), PH_TIMEZONE, "yyyy-MM-dd");
}

function yesterdayIso_() {
  return addDaysIso_(-1);
}

function addDaysIso_(days) {
  const d = new Date(Date.now() + days * 86400000);
  return Utilities.formatDate(d, PH_TIMEZONE, "yyyy-MM-dd");
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
