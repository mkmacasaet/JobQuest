/**
 * JobQuest — Headless Google Apps Script JSON API
 *
 * Deployed as a Web App (Execute as: Me, Who has access: Anyone).
 * All browser requests should be proxied via Cloudflare Pages (/api/gas)
 * so the script.google.com URL is never exposed and no Google banner appears.
 */

const SHEET_TABS = {
  PROFILE: "Profile",
  JOBS: "Jobs",
  QUESTS: "Quests",
  ACHIEVEMENTS: "Achievements",
};

const JOB_HEADERS = [
  "id", "company", "role", "status", "salaryRange", "jobUrl",
  "location", "appliedDate", "interviewDate", "calendarEventId",
  "notes", "xpAwarded", "createdAt", "updatedAt"
];

const QUEST_HEADERS = [
  "id", "title", "category", "completed", "xpReward",
  "dueDate", "completedAt", "createdAt"
];

const ACHIEVEMENT_HEADERS = [
  "id", "key", "title", "description", "icon", "unlockedAt"
];

const STAGE_BASE_XP = {
  Saved: 10,
  Applied: 50,
  Screening: 75,
  Interview: 150,
  Offer: 500,
  Rejected: 0,
};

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
      return jsonResponse_({ ok: true, data: { status: "healthy", timestamp: new Date().toISOString() } });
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
      case "createQuest":
        return jsonResponse_({ ok: true, data: createQuest_(payload) });
      case "updateQuest":
        return jsonResponse_({ ok: true, data: updateQuest_(payload) });
      case "toggleQuest":
        return jsonResponse_({ ok: true, data: toggleQuest_(payload.id) });
      case "deleteQuest":
        return jsonResponse_({ ok: true, data: deleteQuest_(payload.id) });
      case "n8nAddJob":
        return jsonResponse_({ ok: true, data: handleN8nIncomingJob_(body) });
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

/**
 * Run manually once or automatically on first API call to initialize all 4 tabs.
 */
function setupDatabase() {
  ensureSheetsExist_();
}

function ensureSheetsExist_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  if (!ss.getSheetByName(SHEET_TABS.PROFILE)) {
    const profileSheet = ss.insertSheet(SHEET_TABS.PROFILE);
    profileSheet.appendRow(["key", "value"]);
    const defaults = [
      ["name", "Player One"],
      ["title", "Novice Scout"],
      ["xp", 0],
      ["level", 1],
      ["streak", 0],
      ["combo", 1.0],
      ["lastActiveDate", ""],
      ["targetRoles", "Software Engineer, Automation Specialist"],
      ["resumeUrl", ""],
      ["portfolioUrl", ""],
      ["bio", "Leveling up my career one quest at a time."],
    ];
    profileSheet.getRange(2, 1, defaults.length, 2).setValues(defaults);
  }

  ensureTab_(ss, SHEET_TABS.JOBS, JOB_HEADERS);
  ensureTab_(ss, SHEET_TABS.QUESTS, QUEST_HEADERS);
  ensureTab_(ss, SHEET_TABS.ACHIEVEMENTS, ACHIEVEMENT_HEADERS);
}

function ensureTab_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
  }
  return sheet;
}

function getBootstrapData_() {
  return {
    profile: getProfile_(),
    jobs: readTable_(SHEET_TABS.JOBS, JOB_HEADERS),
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
    if (key === "xp" || key === "level" || key === "streak") val = Number(val) || 0;
    if (key === "combo") val = Number(val) || 1.0;
    profile[key] = val;
  }
  return profile;
}

function saveProfile_(updates) {
  const allowed = ["name", "targetRoles", "resumeUrl", "portfolioUrl", "bio", "xp", "level", "streak", "combo", "title", "lastActiveDate"];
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
// Jobs CRUD + Calendar Sync
// ---------------------------------------------------------------------------

function createJob_(payload) {
  const now = new Date().toISOString();
  const status = payload.status || "Saved";
  const baseXp = STAGE_BASE_XP[status] || 0;

  let profile = getProfile_();
  let xpGained = 0;
  if (baseXp > 0) {
    const progress = applyActivityProgress_(profile, baseXp);
    profile = progress.profile;
    xpGained = progress.xpGained;
  }

  const job = {
    id: Utilities.getUuid(),
    company: payload.company || "",
    role: payload.role || "",
    status: status,
    salaryRange: payload.salaryRange || "",
    jobUrl: payload.jobUrl || "",
    location: payload.location || "",
    appliedDate: payload.appliedDate || (status === "Applied" ? todayIso_() : ""),
    interviewDate: payload.interviewDate || "",
    calendarEventId: "",
    notes: payload.notes || "",
    xpAwarded: baseXp,
    createdAt: now,
    updatedAt: now,
  };

  if (job.status === "Interview" && job.interviewDate) {
    job.calendarEventId = syncInterviewCalendarEvent_(job);
  }

  appendRowObj_(SHEET_TABS.JOBS, JOB_HEADERS, job);

  const unlocked = evaluateBadges_(profile);
  if (status === "Applied" || status === "Interview" || status === "Offer") {
    notifyN8n_("job_updated", { job: job, xpGained: xpGained, level: profile.level });
  }

  return { job: job, profile: profile, xpGained: xpGained, unlockedBadges: unlocked };
}

function updateJob_(payload) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_TABS.JOBS);
  const rows = readTable_(SHEET_TABS.JOBS, JOB_HEADERS);
  const idx = rows.findIndex((r) => r.id === payload.id);
  if (idx === -1) throw new Error("Job not found: " + payload.id);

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
    updatedAt: new Date().toISOString(),
  });

  if (updated.status === "Applied" && !updated.appliedDate) {
    updated.appliedDate = todayIso_();
  }
  if (updated.status === "Interview" && updated.interviewDate) {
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
    const start = new Date(job.interviewDate);
    if (isNaN(start.getTime())) return job.calendarEventId || "";
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const title = "Interview: " + job.role + " @ " + job.company;
    const desc = "JobQuest Interview\nURL: " + (job.jobUrl || "N/A") + "\nNotes: " + (job.notes || "");

    if (job.calendarEventId) {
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
    createdAt: new Date().toISOString(),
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
    completedAt: nowCompleted ? (existing.completedAt || new Date().toISOString()) : "",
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

  const appliedCount = jobs.filter((j) => j.status !== "Saved").length;
  const hasInterview = jobs.some((j) => j.status === "Interview" || j.status === "Offer");
  const hasOffer = jobs.some((j) => j.status === "Offer");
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
        unlockedAt: new Date().toISOString(),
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
      payload: JSON.stringify({ event: eventName, timestamp: new Date().toISOString(), data: data }),
      muteHttpExceptions: true,
    });
  } catch (err) {
    // Non-blocking: never fail user CRUD if n8n is unreachable
  }
}

function handleN8nIncomingJob_(body) {
  const expectedKey = PropertiesService.getScriptProperties().getProperty("N8N_API_KEY");
  if (!expectedKey || body.apiKey !== expectedKey) {
    throw new Error("Unauthorized n8n webhook call");
  }
  const payload = Object.assign({}, body.payload || {}, { status: "Saved" });
  return createJob_(payload);
}

// ---------------------------------------------------------------------------
// Sheet & Date Utilities
// ---------------------------------------------------------------------------

function readTable_(tabName, headers) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(tabName);
  const values = sheet.getDataRange().getValues();
  const rows = [];
  for (let i = 1; i < values.length; i++) {
    const obj = {};
    headers.forEach((h, colIdx) => {
      obj[h] = values[i][colIdx];
    });
    rows.push(obj);
  }
  return rows;
}

function appendRowObj_(tabName, headers, obj) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(tabName);
  sheet.appendRow(headers.map((h) => (obj[h] !== undefined ? obj[h] : "")));
}

function updateRowObj_(sheet, rowNumber, headers, obj) {
  const values = headers.map((h) => (obj[h] !== undefined ? obj[h] : ""));
  sheet.getRange(rowNumber, 1, 1, headers.length).setValues([values]);
}

function deleteRowById_(tabName, headers, id) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(tabName);
  const rows = readTable_(tabName, headers);
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error("Record not found: " + id);
  sheet.deleteRow(idx + 2);
  return { deletedId: id };
}

function todayIso_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
}

function yesterdayIso_() {
  const d = new Date(Date.now() - 86400000);
  return Utilities.formatDate(d, Session.getScriptTimeZone(), "yyyy-MM-dd");
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
