import { INITIAL_DEMO_DATA } from "../data/demoData";
import { BADGE_CATALOG, INTERVIEW_STAGES, STAGE_BASE_XP, getRankTitle } from "../utils/gamification";

const DEMO_STORAGE_KEY = "jobquest_demo_store_v2";
const PIN_STORAGE_KEY = "jobquest_live_pin";
const MODE_STORAGE_KEY = "jobquest_mode";

export function getSavedMode() {
  return sessionStorage.getItem(MODE_STORAGE_KEY) || "demo";
}

export function setSavedMode(mode) {
  sessionStorage.setItem(MODE_STORAGE_KEY, mode);
}

export function getSavedPin() {
  return sessionStorage.getItem(PIN_STORAGE_KEY) || "";
}

export function setSavedPin(pin) {
  if (pin) {
    sessionStorage.setItem(PIN_STORAGE_KEY, pin);
  } else {
    sessionStorage.removeItem(PIN_STORAGE_KEY);
  }
}

function loadDemoStore() {
  const raw = localStorage.getItem(DEMO_STORAGE_KEY);
  if (!raw) {
    const fresh = structuredClone(INITIAL_DEMO_DATA);
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  }
  return JSON.parse(raw);
}

function saveDemoStore(store) {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(store));
}

export function resetDemoStore() {
  const fresh = structuredClone(INITIAL_DEMO_DATA);
  saveDemoStore(fresh);
  return fresh;
}

function applyDemoProgress(store, baseXp) {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  let streak = Number(store.profile.streak) || 0;
  if (store.profile.lastActiveDate !== today) {
    streak = store.profile.lastActiveDate === yesterday ? streak + 1 : 1;
  }
  const combo = streak >= 14 ? 2.0 : streak >= 7 ? 1.5 : streak >= 3 ? 1.25 : 1.0;
  const xpGained = Math.round(baseXp * combo);
  const newXp = (Number(store.profile.xp) || 0) + xpGained;
  const newLevel = Math.floor(Math.sqrt(newXp / 100)) + 1;

  store.profile = {
    ...store.profile,
    xp: newXp,
    level: newLevel,
    title: getRankTitle(newLevel),
    streak,
    combo,
    lastActiveDate: today,
  };
  return xpGained;
}

function evaluateDemoBadges(store) {
  const unlockedKeys = new Set(store.achievements.map((a) => a.key));
  const appliedCount = store.jobs.filter((j) => j.status !== "Researching").length;
  const hasInterview = store.jobs.some(
    (j) => INTERVIEW_STAGES.includes(j.status) || j.status === "Offer" || j.status === "Accepted"
  );
  const hasOffer = store.jobs.some((j) => j.status === "Offer" || j.status === "Accepted");
  const hasBossDone = store.quests.some((q) => q.category === "boss" && q.completed);

  const checks = [
    { key: "first_blood", pass: appliedCount >= 1 },
    { key: "double_digits", pass: appliedCount >= 10 },
    { key: "on_fire", pass: store.profile.streak >= 7 },
    { key: "calendar_booked", pass: hasInterview },
    { key: "boss_slayer", pass: hasBossDone },
    { key: "golden_ticket", pass: hasOffer },
  ];

  const newlyUnlocked = [];
  checks.forEach(({ key, pass }) => {
    if (pass && !unlockedKeys.has(key)) {
      const def = BADGE_CATALOG.find((b) => b.key === key);
      if (def) {
        const badge = {
          id: crypto.randomUUID(),
          ...def,
          unlockedAt: new Date().toISOString().slice(0, 10),
        };
        store.achievements.push(badge);
        newlyUnlocked.push(badge);
      }
    }
  });
  return newlyUnlocked;
}

async function callLiveApi(method, action, payload = null) {
  const pin = getSavedPin();
  const url = method === "GET" ? `/api/gas?action=${encodeURIComponent(action)}` : "/api/gas";
  const init = {
    method,
    headers: { "X-App-Pin": pin },
  };
  if (method === "POST") {
    init.headers["Content-Type"] = "application/json";
    init.body = JSON.stringify({ action, payload });
  }
  const res = await fetch(url, init);
  if (res.status === 401) throw new Error("UNAUTHORIZED_PIN");
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || "API request failed");
  return json.data;
}

export const api = {
  async bootstrap(mode) {
    if (mode === "demo") return loadDemoStore();
    return callLiveApi("GET", "bootstrap");
  },

  async saveProfile(mode, updates) {
    if (mode === "demo") {
      const store = loadDemoStore();
      store.profile = { ...store.profile, ...updates };
      saveDemoStore(store);
      return store.profile;
    }
    return callLiveApi("POST", "saveProfile", updates);
  },

  async createJob(mode, payload) {
    if (mode === "demo") {
      const store = loadDemoStore();
      const now = new Date().toISOString().slice(0, 10);
      const inSevenDays = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      const status = payload.status || "Researching";
      const baseXp = STAGE_BASE_XP[status] || 0;
      const xpGained = baseXp > 0 ? applyDemoProgress(store, baseXp) : 0;
      const job = {
        id: crypto.randomUUID(),
        company: payload.company || "",
        role: payload.role || "",
        status,
        dateFound: payload.dateFound || now,
        appliedDate: payload.appliedDate || (status === "Applied" ? now : ""),
        targetTrack: payload.targetTrack || "",
        resumeVersion: payload.resumeVersion || "",
        source: payload.source || "",
        location: payload.location || "",
        salaryRange: payload.salaryRange || "",
        jobUrl: payload.jobUrl || "",
        contact: payload.contact || "",
        nextFollowUpDate: payload.nextFollowUpDate || (status === "Applied" ? inSevenDays : ""),
        interviewDate: payload.interviewDate || "",
        notes: payload.notes || "",
        fit: payload.fit || "",
        followUpEventId: "",
        calendarEventId: "",
        xpAwarded: baseXp,
        stageState: payload.stageState || (payload.interviewDate ? "Scheduled" : "To Schedule"),
        createdAt: now,
        updatedAt: now,
      };
      store.jobs.unshift(job);
      const unlockedBadges = evaluateDemoBadges(store);
      saveDemoStore(store);
      return { job, profile: store.profile, xpGained, unlockedBadges };
    }
    return callLiveApi("POST", "createJob", payload);
  },

  async updateJob(mode, payload) {
    if (mode === "demo") {
      const store = loadDemoStore();
      const idx = store.jobs.findIndex((j) => j.id === payload.id);
      if (idx === -1) throw new Error("Application not found");
      const existing = store.jobs[idx];
      const newStatus = payload.status || existing.status;
      const prevBase = Number(existing.xpAwarded) || 0;
      const targetBase = STAGE_BASE_XP[newStatus] || 0;
      const delta = Math.max(0, targetBase - prevBase);
      const xpGained = delta > 0 ? applyDemoProgress(store, delta) : 0;
      const now = new Date().toISOString().slice(0, 10);
      const inSevenDays = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

      const updated = {
        ...existing,
        ...payload,
        status: newStatus,
        appliedDate: payload.appliedDate || existing.appliedDate || (newStatus === "Applied" ? now : ""),
        nextFollowUpDate:
          payload.nextFollowUpDate || existing.nextFollowUpDate || (newStatus === "Applied" ? inSevenDays : ""),
        xpAwarded: Math.max(prevBase, targetBase),
        stageState: payload.stageState ?? existing.stageState ?? (payload.interviewDate ? "Scheduled" : "To Schedule"),
        updatedAt: now,
      };
      store.jobs[idx] = updated;
      const unlockedBadges = evaluateDemoBadges(store);
      saveDemoStore(store);
      return { job: updated, profile: store.profile, xpGained, unlockedBadges };
    }
    return callLiveApi("POST", "updateJob", payload);
  },

  async deleteJob(mode, id) {
    if (mode === "demo") {
      const store = loadDemoStore();
      store.jobs = store.jobs.filter((j) => j.id !== id);
      saveDemoStore(store);
      return { deletedId: id };
    }
    return callLiveApi("POST", "deleteJob", { id });
  },

  async promoteLead(mode, id) {
    if (mode === "demo") {
      const store = loadDemoStore();
      const idx = store.leads.findIndex((l) => l.id === id);
      if (idx === -1) throw new Error("Lead not found");
      const lead = store.leads[idx];
      const res = await this.createJob("demo", {
        company: lead.company,
        role: lead.role,
        status: "Researching",
        dateFound: lead.dateFound,
        targetTrack: lead.category || "",
        source: lead.source || lead.feed,
        location: lead.location || lead.area || "",
        jobUrl: lead.jobUrl || "",
        notes: [lead.summary, lead.matchingDuties, lead.notes].filter(Boolean).join("\n"),
        fit: lead.pick === "Top pick" ? "High" : "",
      });
      const updatedStore = loadDemoStore();
      updatedStore.leads[idx] = { ...lead, status: "Promoted" };
      saveDemoStore(updatedStore);
      return { ...res, lead: updatedStore.leads[idx] };
    }
    return callLiveApi("POST", "promoteLead", { id });
  },

  async skipLead(mode, id) {
    if (mode === "demo") {
      const store = loadDemoStore();
      const idx = store.leads.findIndex((l) => l.id === id);
      if (idx === -1) throw new Error("Lead not found");
      store.leads[idx] = { ...store.leads[idx], status: "Skipped" };
      saveDemoStore(store);
      return { lead: store.leads[idx] };
    }
    return callLiveApi("POST", "skipLead", { id });
  },

  async updateLead(mode, payload) {
    if (mode === "demo") {
      const store = loadDemoStore();
      const idx = store.leads.findIndex((l) => l.id === payload.id);
      if (idx === -1) throw new Error("Lead not found");
      store.leads[idx] = { ...store.leads[idx], ...payload };
      saveDemoStore(store);
      return { lead: store.leads[idx] };
    }
    return callLiveApi("POST", "updateLead", payload);
  },

  async createQuest(mode, payload) {
    if (mode === "demo") {
      const store = loadDemoStore();
      const category = payload.category || "daily";
      const quest = {
        id: crypto.randomUUID(),
        title: payload.title || "Untitled Quest",
        category,
        completed: false,
        xpReward: Number(payload.xpReward) || (category === "boss" ? 200 : 25),
        dueDate: payload.dueDate || new Date().toISOString().slice(0, 10),
        completedAt: "",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      store.quests.unshift(quest);
      saveDemoStore(store);
      return { quest };
    }
    return callLiveApi("POST", "createQuest", payload);
  },

  async updateQuest(mode, payload) {
    if (mode === "demo") {
      const store = loadDemoStore();
      const idx = store.quests.findIndex((q) => q.id === payload.id);
      if (idx === -1) throw new Error("Quest not found");
      store.quests[idx] = { ...store.quests[idx], ...payload };
      saveDemoStore(store);
      return { quest: store.quests[idx] };
    }
    return callLiveApi("POST", "updateQuest", payload);
  },

  async toggleQuest(mode, id) {
    if (mode === "demo") {
      const store = loadDemoStore();
      const idx = store.quests.findIndex((q) => q.id === id);
      if (idx === -1) throw new Error("Quest not found");
      const existing = store.quests[idx];
      const nowCompleted = !existing.completed;
      let xpGained = 0;
      if (nowCompleted && !existing.completedAt) {
        xpGained = applyDemoProgress(store, Number(existing.xpReward) || 25);
      }
      const updated = {
        ...existing,
        completed: nowCompleted,
        completedAt: nowCompleted ? (existing.completedAt || new Date().toISOString().slice(0, 10)) : "",
      };
      store.quests[idx] = updated;
      const unlockedBadges = evaluateDemoBadges(store);
      saveDemoStore(store);
      return { quest: updated, profile: store.profile, xpGained, unlockedBadges };
    }
    return callLiveApi("POST", "toggleQuest", { id });
  },

  async deleteQuest(mode, id) {
    if (mode === "demo") {
      const store = loadDemoStore();
      store.quests = store.quests.filter((q) => q.id !== id);
      saveDemoStore(store);
      return { deletedId: id };
    }
    return callLiveApi("POST", "deleteQuest", { id });
  },
};
