import { ArrowRight } from "lucide-react";
import { getPhTodayIso } from "../utils/date";
import { INTERVIEW_STAGES, JOB_STATUSES, STATUS_STYLES, getLevelProgress } from "../utils/gamification";

export default function Dashboard({ data, onNavigate, onToggleQuest }) {
  const { profile, jobs, quests, achievements } = data;
  const { level, title, currentLevelMinXp, nextLevelMinXp, progressPct } = getLevelProgress(profile.xp);

  const today = getPhTodayIso();
  const dailyGoal = Number(profile.dailyGoal) || 10;
  const appliedToday = jobs.filter((j) => j.appliedDate === today).length;
  const appliedCount = jobs.filter((j) => j.status !== "Researching").length;
  const interviewCount = jobs.filter(
    (j) => INTERVIEW_STAGES.includes(j.status) || j.status === "Offer" || j.status === "Accepted"
  ).length;
  const completedQuests = quests.filter((q) => q.completed).length;

  const upcomingInterviews = jobs
    .filter(
      (j) =>
        j.interviewDate &&
        INTERVIEW_STAGES.includes(j.status) &&
        j.stageState !== "Completed (Waiting)"
    )
    .sort((a, b) => a.interviewDate.localeCompare(b.interviewDate));

  const activeQuests = quests.filter((q) => !q.completed).slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Flat Deep Navy Player Hero */}
      <div className="rounded-xl bg-blue-950 text-white p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-sky-300">
            Level {level} • {title}
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white">
            Welcome back, {profile.name}
          </h1>
          <p className="text-sm text-blue-200 max-w-xl">{profile.bio}</p>
        </div>

        <div className="bg-blue-900 rounded-xl p-5 min-w-[280px] space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-blue-200">
            <span>Experience</span>
            <span className="tabular-nums text-white font-bold">
              {profile.xp} / {nextLevelMinXp} XP
            </span>
          </div>
          <div className="h-2.5 bg-blue-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-400 transition-[width] duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-blue-200 tabular-nums">
            <span>{nextLevelMinXp - profile.xp} XP to Level {level + 1}</span>
            <span>Base {currentLevelMinXp} XP</span>
          </div>
        </div>
      </div>

      {/* Editorial Metric Strip (no icon boxes) */}
      <div className="bg-white rounded-xl p-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
        <StatBlock label="Applied Today" value={`${appliedToday}/${dailyGoal}`} detail={`${Math.max(0, dailyGoal - appliedToday)} left for daily goal`} />
        <StatBlock label="Total Applied" value={appliedCount} detail={`${jobs.length} total logged`} />
        <StatBlock label="Interviews Active" value={interviewCount} detail={`${completedQuests}/${quests.length} quests done`} />
        <StatBlock label="Active Streak" value={`${profile.streak}d`} detail={`${profile.combo}x Combo • ${achievements.length} Badges`} />
      </div>

      {/* Main Grid: Pipeline + Quests + Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Funnel */}
        <div className="bg-white rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-slate-900">Application Pipeline</h2>
            <button
              onClick={() => onNavigate("jobs")}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {JOB_STATUSES.map((status) => {
              const count = jobs.filter((j) => j.status === status).length;
              const pct = jobs.length > 0 ? Math.round((count / jobs.length) * 100) : 0;
              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`px-2.5 py-0.5 rounded-full font-semibold ${STATUS_STYLES[status]}`}>
                      {status}
                    </span>
                    <span className="font-bold text-slate-800 tabular-nums">{count}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full transition-[width] duration-300" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Quests */}
        <div className="bg-white rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-slate-900">Active Quests</h2>
            <button
              onClick={() => onNavigate("quests")}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
            >
              Quest Board <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {activeQuests.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">All quests cleared! Add more on the Quest Board.</p>
          ) : (
            <div className="space-y-2.5">
              {activeQuests.map((q) => (
                <button
                  key={q.id}
                  onClick={() => onToggleQuest(q.id)}
                  className="w-full text-left p-3.5 rounded-lg bg-slate-50 hover:bg-blue-50 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-4 h-4 rounded border border-blue-500 bg-white shrink-0" />
                    <span className="text-sm font-medium text-slate-900 truncate">{q.title}</span>
                  </div>
                  <span className="text-xs font-bold text-blue-600 tabular-nums shrink-0">
                    +{q.xpReward} XP
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Interviews */}
        <div className="bg-blue-50 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-slate-900">Upcoming Interviews</h2>
            <span className="text-xs font-semibold text-blue-700">Google Calendar</span>
          </div>
          {upcomingInterviews.length === 0 ? (
            <p className="text-sm text-slate-600 py-8 text-center">
              No interviews scheduled yet. Move a job to Interview to sync.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingInterviews.map((job) => (
                <div key={job.id} className="p-4 rounded-lg bg-white space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">{job.company}</span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${STATUS_STYLES[job.status]}`}>
                      {job.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600">{job.role}</div>
                  <div className="text-xs font-semibold text-blue-700 pt-1 tabular-nums">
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

function StatBlock({ label, value, detail }) {
  return (
    <div className="space-y-1">
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div className="font-display text-4xl font-extrabold text-slate-900 tabular-nums">{value}</div>
      <div className="text-xs text-slate-500">{detail}</div>
    </div>
  );
}
