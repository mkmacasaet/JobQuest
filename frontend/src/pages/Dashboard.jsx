import { Briefcase, Calendar, CheckCircle2, Flame, ArrowRight, Trophy } from "lucide-react";
import { JOB_STATUSES, STATUS_STYLES, getLevelProgress } from "../utils/gamification";

export default function Dashboard({ data, onNavigate, onToggleQuest }) {
  const { profile, jobs, quests, achievements } = data;
  const { level, title, currentLevelMinXp, nextLevelMinXp, progressPct } = getLevelProgress(profile.xp);

  const appliedCount = jobs.filter((j) => j.status !== "Saved").length;
  const interviewCount = jobs.filter((j) => j.status === "Interview" || j.status === "Offer").length;
  const completedQuests = quests.filter((q) => q.completed).length;

  const upcomingInterviews = jobs
    .filter((j) => j.interviewDate && (j.status === "Interview" || j.status === "Screening"))
    .sort((a, b) => a.interviewDate.localeCompare(b.interviewDate));

  const activeQuests = quests.filter((q) => !q.completed).slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Player Hero Card */}
      <div className="rounded-xl bg-gradient-to-r from-blue-900 via-blue-800 to-blue-600 text-white p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/15 text-blue-50 text-xs font-semibold">
            <Trophy className="w-3.5 h-3.5 text-sky-300" />
            Level {level} • {title}
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back, {profile.name}</h1>
          <p className="text-sm text-blue-100 max-w-xl">{profile.bio}</p>
        </div>

        <div className="bg-white/10 backdrop-blur-xs border border-white/20 rounded-xl p-4 min-w-[280px] space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-blue-100">
            <span>XP Progress</span>
            <span className="font-mono tabular-nums text-white">
              {profile.xp} / {nextLevelMinXp} XP
            </span>
          </div>
          <div className="h-2.5 bg-blue-950/50 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-300 to-white transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-blue-100">
            <span>{nextLevelMinXp - profile.xp} XP to Level {level + 1}</span>
            <span className="font-mono">Base {currentLevelMinXp} XP</span>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Applications Sent"
          value={appliedCount}
          sub={`${jobs.length} total tracked`}
          icon={Briefcase}
          accent="text-blue-600 bg-blue-50"
        />
        <KpiCard
          label="Interviews Active"
          value={interviewCount}
          sub="Synced to Calendar"
          icon={Calendar}
          accent="text-amber-600 bg-amber-50"
        />
        <KpiCard
          label="Quests Completed"
          value={`${completedQuests}/${quests.length}`}
          sub="Daily & Boss goals"
          icon={CheckCircle2}
          accent="text-emerald-600 bg-emerald-50"
        />
        <KpiCard
          label="Active Streak"
          value={`${profile.streak}d`}
          sub={`${profile.combo}x XP Combo • ${achievements.length} Badges`}
          icon={Flame}
          accent="text-blue-600 bg-blue-50"
        />
      </div>

      {/* Main Grid: Pipeline + Quests + Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Funnel */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Application Pipeline</h2>
            <button
              onClick={() => onNavigate("jobs")}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {JOB_STATUSES.map((status) => {
              const count = jobs.filter((j) => j.status === status).length;
              const pct = jobs.length > 0 ? Math.round((count / jobs.length) * 100) : 0;
              return (
                <div key={status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[status]}`}>
                      {status}
                    </span>
                    <span className="font-mono font-semibold text-slate-700 tabular-nums">{count}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Today's Quests */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Active Quests</h2>
            <button
              onClick={() => onNavigate("quests")}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
            >
              Quest Board <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {activeQuests.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">All quests cleared! Add more on the Quest Board.</p>
          ) : (
            <div className="space-y-2.5">
              {activeQuests.map((q) => (
                <button
                  key={q.id}
                  onClick={() => onToggleQuest(q.id)}
                  className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-4 h-4 rounded border border-blue-400 shrink-0" />
                    <span className="text-sm font-medium text-slate-800 truncate">{q.title}</span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-blue-600 shrink-0">
                    +{q.xpReward} XP
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Interviews */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Upcoming Interviews</h2>
            <span className="text-[11px] font-medium text-slate-400">Google Calendar</span>
          </div>
          {upcomingInterviews.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No interviews scheduled yet. Move a job to Interview to sync!
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingInterviews.map((job) => (
                <div key={job.id} className="p-3 rounded-lg bg-blue-50/60 border border-blue-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">{job.company}</span>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[job.status]}`}>
                      {job.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600">{job.role}</div>
                  <div className="text-xs font-mono text-blue-700 pt-1">
                    {job.interviewDate.replace("T", " • ")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, sub, icon: Icon, accent }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-start justify-between">
      <div>
        <div className="text-xs font-medium text-slate-500">{label}</div>
        <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{value}</div>
        <div className="text-xs text-slate-400 mt-1">{sub}</div>
      </div>
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${accent}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}
