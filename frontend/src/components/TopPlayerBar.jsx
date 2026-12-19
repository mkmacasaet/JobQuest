import { Flame, Lock, Plus, Zap, Globe } from "lucide-react";
import { getLevelProgress } from "../utils/gamification";

export default function TopPlayerBar({ profile, mode, onSwitchToDemo, onOpenPinModal, onQuickAddJob }) {
  const { level, title, nextLevelMinXp, progressPct } = getLevelProgress(profile.xp);

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-1 rounded-md bg-blue-600 text-white font-mono text-xs font-bold">
            LV {level}
          </span>
          <span className="text-sm font-semibold text-slate-900">{title}</span>
        </div>

        <div className="hidden md:flex items-center gap-2.5 w-64">
          <div className="flex-1 h-2.5 bg-blue-50 rounded-full overflow-hidden border border-blue-100">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
            {profile.xp} / {nextLevelMinXp} XP
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 tabular-nums">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            {profile.streak}d Streak
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-mono tabular-nums">
            <Zap className="w-3.5 h-3.5 text-blue-600" />
            {profile.combo}x
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {mode === "demo" ? (
          <button
            onClick={onOpenPinModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-blue-600" />
            Demo Mode • Unlock Live
          </button>
        ) : (
          <button
            onClick={onSwitchToDemo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            Live Mode • Switch Demo
          </button>
        )}

        <button
          onClick={onQuickAddJob}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Job
        </button>
      </div>
    </header>
  );
}
