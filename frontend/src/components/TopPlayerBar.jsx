import { RefreshCw } from "lucide-react";
import { getLevelProgress } from "../utils/gamification";

export default function TopPlayerBar({ profile, mode, onSwitchToDemo, onOpenPinModal, onSync, syncing }) {
  const { level, title, nextLevelMinXp, progressPct } = getLevelProgress(profile.xp);

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-6">
        <div className="flex items-baseline gap-2.5">
          <span className="text-sm font-extrabold text-blue-600 tabular-nums">
            Level {level}
          </span>
          <span className="text-sm font-semibold text-slate-900">{title}</span>
        </div>

        <div className="hidden md:flex items-center gap-3 w-64">
          <div className="flex-1 h-2 bg-blue-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-[width] duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-slate-600 tabular-nums whitespace-nowrap">
            {profile.xp} / {nextLevelMinXp} XP
          </span>
        </div>

        <div className="hidden lg:flex items-center gap-4 text-xs font-semibold text-slate-600 tabular-nums">
          <span>{profile.streak}d Streak</span>
          <span className="text-blue-600">{profile.combo}x Combo</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {mode === "demo" ? (
          <button
            onClick={onOpenPinModal}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Demo Mode • Unlock Live
          </button>
        ) : (
          <button
            onClick={onSwitchToDemo}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
          >
            Live Mode • Switch Demo
          </button>
        )}

        <button
          onClick={onSync}
          disabled={syncing}
          title={mode === "live" ? "Sync all data from spreadsheet" : "Unlock Live Mode to sync from spreadsheet"}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
          {syncing ? "Syncing..." : "Sync"}
        </button>
      </div>
    </header>
  );
}
