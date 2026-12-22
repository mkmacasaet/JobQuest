import { useCallback, useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import TopPlayerBar from "./components/TopPlayerBar";
import PinModal from "./components/PinModal";
import XpToast from "./components/XpToast";
import JobModal from "./components/JobModal";
import RecordModal from "./components/RecordModal";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import Leads from "./pages/Leads";
import Quests from "./pages/Quests";
import Profile from "./pages/Profile";
import {
  api,
  getSavedMode,
  getSavedPin,
  resetDemoStore,
  setSavedMode,
  setSavedPin,
} from "./services/api";

const VALID_PAGES = ["dashboard", "jobs", "leads", "quests", "profile"];
const SHOW_LANDING_KEY = "jobquest_show_landing";
const ACTIVE_PAGE_KEY = "jobquest_active_page";

export default function App() {
  const [mode, setMode] = useState(getSavedMode);
  const [showLanding, setShowLanding] = useState(() => {
    const saved = sessionStorage.getItem(SHOW_LANDING_KEY);
    if (saved !== null) return saved === "true";
    return !(getSavedMode() === "live" && Boolean(getSavedPin()));
  });
  const [activePage, setActivePage] = useState(() => {
    const saved = sessionStorage.getItem(ACTIVE_PAGE_KEY);
    return VALID_PAGES.includes(saved) ? saved : "dashboard";
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem("jobquest_sidebar_collapsed") === "true"
  );
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState(null);

  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinError, setPinError] = useState("");
  const [pinLoading, setPinLoading] = useState(false);

  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const showToast = useCallback((title, subtitle = "", badge = false) => {
    setToast({ title, subtitle, badge });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const loadData = useCallback(async (targetMode) => {
    setLoading(true);
    try {
      const res = await api.bootstrap(targetMode);
      setData(res);
    } catch (err) {
      if (err.message === "UNAUTHORIZED_PIN") {
        setSavedMode("demo");
        setSavedPin("");
        setMode("demo");
        const demo = await api.bootstrap("demo");
        setData(demo);
        setPinError("Invalid PIN. Returned to Demo Mode.");
        setPinModalOpen(true);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(mode);
  }, [mode, loadData]);

  useEffect(() => {
    sessionStorage.setItem(SHOW_LANDING_KEY, String(showLanding));
  }, [showLanding]);

  useEffect(() => {
    sessionStorage.setItem(ACTIVE_PAGE_KEY, activePage);
  }, [activePage]);

  const handleSync = useCallback(async () => {
    if (syncing) return;
    if (mode !== "live") {
      setPinError("Unlock Live Mode to sync from your Google Sheet.");
      setPinModalOpen(true);
      return;
    }
    setSyncing(true);
    try {
      const res = await api.bootstrap("live");
      setData(res);
      showToast("Synced", "All data refreshed from spreadsheet");
    } catch (err) {
      if (err.message === "UNAUTHORIZED_PIN") {
        setSavedMode("demo");
        setSavedPin("");
        setMode("demo");
        const demo = await api.bootstrap("demo");
        setData(demo);
        setPinError("Invalid PIN. Returned to Demo Mode.");
        setPinModalOpen(true);
      } else {
        showToast("Sync Failed", err.message || "Could not sync from spreadsheet");
      }
    } finally {
      setSyncing(false);
    }
  }, [mode, syncing, showToast]);

  const handleRewardFeedback = (result, label) => {
    if (result.unlockedBadges && result.unlockedBadges.length > 0) {
      showToast(`Badge Unlocked: ${result.unlockedBadges[0].title}!`, result.unlockedBadges[0].description, true);
    } else if (result.xpGained > 0) {
      showToast(`+${result.xpGained} XP`, label);
    }
  };

  const handleSaveJob = async (form) => {
    if (editingJob) {
      const res = await api.updateJob(mode, { ...form, id: editingJob.id });
      setData((prev) => ({
        ...prev,
        profile: res.profile,
        jobs: prev.jobs.map((j) => (j.id === res.job.id ? res.job : j)),
        achievements: res.unlockedBadges?.length ? [...prev.achievements, ...res.unlockedBadges] : prev.achievements,
      }));
      handleRewardFeedback(res, `${res.job.company} updated`);
    } else {
      const res = await api.createJob(mode, form);
      setData((prev) => ({
        ...prev,
        profile: res.profile,
        jobs: [res.job, ...prev.jobs],
        achievements: res.unlockedBadges?.length ? [...prev.achievements, ...res.unlockedBadges] : prev.achievements,
      }));
      handleRewardFeedback(res, `${res.job.company} added`);
    }
    setJobModalOpen(false);
    setEditingJob(null);
  };

  const handleAdvanceJob = async (job, nextStatus) => {
    const res = await api.updateJob(mode, { id: job.id, status: nextStatus });
    setData((prev) => ({
      ...prev,
      profile: res.profile,
      jobs: prev.jobs.map((j) => (j.id === res.job.id ? res.job : j)),
      achievements: res.unlockedBadges?.length ? [...prev.achievements, ...res.unlockedBadges] : prev.achievements,
    }));
    handleRewardFeedback(res, `${job.company} → ${nextStatus}`);
  };

  const handleDeleteJob = async (id) => {
    await api.deleteJob(mode, id);
    setData((prev) => ({ ...prev, jobs: prev.jobs.filter((j) => j.id !== id) }));
  };

  const handlePromoteLead = async (id) => {
    const res = await api.promoteLead(mode, id);
    setData((prev) => ({
      ...prev,
      profile: res.profile,
      jobs: [res.job, ...prev.jobs],
      leads: (prev.leads || []).map((l) => (l.id === id ? res.lead : l)),
      achievements: res.unlockedBadges?.length ? [...prev.achievements, ...res.unlockedBadges] : prev.achievements,
    }));
    handleRewardFeedback(res, `${res.job.company} moved to Applications`);
  };

  const handleSkipLead = async (id) => {
    const res = await api.skipLead(mode, id);
    setData((prev) => ({
      ...prev,
      leads: (prev.leads || []).map((l) => (l.id === id ? res.lead : l)),
    }));
  };

  const handleCreateQuest = async (payload) => {
    const res = await api.createQuest(mode, payload);
    setData((prev) => ({ ...prev, quests: [res.quest, ...prev.quests] }));
    showToast("Quest Added", res.quest.title);
  };

  const handleToggleQuest = async (id) => {
    const res = await api.toggleQuest(mode, id);
    setData((prev) => ({
      ...prev,
      profile: res.profile,
      quests: prev.quests.map((q) => (q.id === res.quest.id ? res.quest : q)),
      achievements: res.unlockedBadges?.length ? [...prev.achievements, ...res.unlockedBadges] : prev.achievements,
    }));
    handleRewardFeedback(res, res.quest.title);
  };

  const handleDeleteQuest = async (id) => {
    await api.deleteQuest(mode, id);
    setData((prev) => ({ ...prev, quests: prev.quests.filter((q) => q.id !== id) }));
  };

  const handleSaveProfile = async (updates) => {
    const updated = await api.saveProfile(mode, updates);
    setData((prev) => ({ ...prev, profile: updated }));
  };

  const handleSaveRecord = async (type, draft) => {
    if (type === "application") {
      const res = await api.updateJob(mode, draft);
      setData((prev) => ({
        ...prev,
        profile: res.profile,
        jobs: prev.jobs.map((j) => (j.id === res.job.id ? res.job : j)),
        achievements: res.unlockedBadges?.length ? [...prev.achievements, ...res.unlockedBadges] : prev.achievements,
      }));
      setSelectedRecord({ type: "application", data: res.job });
      handleRewardFeedback(res, `${res.job.company} updated`);
    } else if (type === "lead") {
      const res = await api.updateLead(mode, draft);
      setData((prev) => ({
        ...prev,
        leads: (prev.leads || []).map((l) => (l.id === res.lead.id ? res.lead : l)),
      }));
      setSelectedRecord({ type: "lead", data: res.lead });
      showToast("Lead Updated", `${res.lead.role}`);
    } else if (type === "quest") {
      const res = await api.updateQuest(mode, draft);
      setData((prev) => ({
        ...prev,
        quests: prev.quests.map((q) => (q.id === res.quest.id ? res.quest : q)),
      }));
      setSelectedRecord({ type: "quest", data: res.quest });
      showToast("Quest Updated", res.quest.title);
    }
  };

  const handleDeleteRecord = async (type, id) => {
    if (type === "application") {
      await handleDeleteJob(id);
    } else if (type === "quest") {
      await handleDeleteQuest(id);
    }
    setSelectedRecord(null);
  };

  const handleUnlockLive = async (pin) => {
    setPinLoading(true);
    setPinError("");
    setSavedPin(pin);
    try {
      const liveData = await api.bootstrap("live");
      setSavedMode("live");
      setMode("live");
      setShowLanding(false);
      setData(liveData);
      setPinModalOpen(false);
      showToast("Live Mode Unlocked", "Connected to your Google Sheet & Calendar");
    } catch (err) {
      setSavedPin("");
      setPinError(err.message === "UNAUTHORIZED_PIN" ? "Incorrect PIN. Please try again." : err.message);
    } finally {
      setPinLoading(false);
    }
  };

  const handleSwitchToDemo = () => {
    setSavedMode("demo");
    setSavedPin("");
    setMode("demo");
  };

  const handleResetDemo = () => {
    const fresh = resetDemoStore();
    setData(fresh);
    showToast("Demo Reset", "Sample data restored");
  };

  const handleEnterDemo = async (customName) => {
    setSavedMode("demo");
    setSavedPin("");
    setMode("demo");
    if (customName) {
      const updated = await api.saveProfile("demo", { name: customName });
      setData((prev) => (prev ? { ...prev, profile: updated } : prev));
    }
    setShowLanding(false);
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-sm font-semibold text-blue-600 animate-pulse">Loading JobQuest...</div>
      </div>
    );
  }

  if (showLanding) {
    return (
      <>
        <Landing
          onEnterDemo={handleEnterDemo}
          onOpenPinModal={() => {
            setPinError("");
            setPinModalOpen(true);
          }}
        />
        <PinModal
          isOpen={pinModalOpen}
          onClose={() => setPinModalOpen(false)}
          onSubmit={handleUnlockLive}
          error={pinError}
          loading={pinLoading}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        onBackToLanding={() => setShowLanding(true)}
        mode={mode}
        onResetDemo={handleResetDemo}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => {
          setSidebarCollapsed((prev) => {
            const next = !prev;
            localStorage.setItem("jobquest_sidebar_collapsed", String(next));
            return next;
          });
        }}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopPlayerBar
          profile={data.profile}
          mode={mode}
          onSwitchToDemo={handleSwitchToDemo}
          onOpenPinModal={() => {
            setPinError("");
            setPinModalOpen(true);
          }}
          onSync={handleSync}
          syncing={syncing}
        />

        <main className="flex-1 p-6 w-full">
          {activePage === "dashboard" && (
            <Dashboard data={data} onNavigate={setActivePage} onToggleQuest={handleToggleQuest} />
          )}
          {activePage === "jobs" && (
            <Jobs
              jobs={data.jobs}
              onAddJob={() => {
                setEditingJob(null);
                setJobModalOpen(true);
              }}
              onSelectJob={(job) => setSelectedRecord({ type: "application", data: job })}
              onEditJob={(job) => {
                setEditingJob(job);
                setJobModalOpen(true);
              }}
              onAdvanceJob={handleAdvanceJob}
              onDeleteJob={handleDeleteJob}
            />
          )}
          {activePage === "leads" && (
            <Leads
              leads={data.leads || []}
              onSelectLead={(lead) => setSelectedRecord({ type: "lead", data: lead })}
              onPromoteLead={handlePromoteLead}
              onSkipLead={handleSkipLead}
            />
          )}
          {activePage === "quests" && (
            <Quests
              quests={data.quests}
              onSelectQuest={(quest) => setSelectedRecord({ type: "quest", data: quest })}
              onCreateQuest={handleCreateQuest}
              onToggleQuest={handleToggleQuest}
              onDeleteQuest={handleDeleteQuest}
            />
          )}
          {activePage === "profile" && (
            <Profile
              profile={data.profile}
              achievements={data.achievements}
              onSaveProfile={handleSaveProfile}
            />
          )}
        </main>
      </div>

      <RecordModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
        onSave={handleSaveRecord}
        onDelete={handleDeleteRecord}
        onPromoteLead={async (id) => {
          await handlePromoteLead(id);
          setSelectedRecord(null);
        }}
        onSkipLead={async (id) => {
          await handleSkipLead(id);
          setSelectedRecord(null);
        }}
        onToggleQuest={async (id) => {
          await handleToggleQuest(id);
          setSelectedRecord(null);
        }}
      />

      <JobModal
        isOpen={jobModalOpen}
        initialJob={editingJob}
        onClose={() => {
          setJobModalOpen(false);
          setEditingJob(null);
        }}
        onSave={handleSaveJob}
      />

      <PinModal
        isOpen={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        onSubmit={handleUnlockLive}
        error={pinError}
        loading={pinLoading}
      />

      <XpToast toast={toast} />
    </div>
  );
}
