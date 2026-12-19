import { LayoutDashboard, Briefcase, CheckSquare, User, Sparkles, RotateCcw } from "lucide-react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "jobs", label: "Job Listing", icon: Briefcase },
  { id: "quests", label: "Quest Board", icon: CheckSquare },
  { id: "profile", label: "Hunter Profile", icon: User },
];

export default function Sidebar({ activePage, onNavigate, onBackToLanding, mode, onResetDemo }) {
  return (
    <aside className="w-60 shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between min-h-screen sticky top-0">
      <div>
        <button
          onClick={onBackToLanding}
          className="w-full h-16 px-5 flex items-center gap-2.5 border-b border-slate-200 hover:bg-slate-50 transition-colors text-left cursor-pointer"
          title="Back to Landing Page"
        >
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-slate-900 leading-tight tracking-tight">JobQuest</div>
            <div className="text-[11px] font-medium text-blue-600">Career RPG Tracker</div>
          </div>
        </button>

        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-blue-50 text-blue-700 border border-blue-200"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-blue-600" : "text-slate-400"}`} />
                {label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200 space-y-2.5">
        {mode === "demo" && (
          <button
            onClick={onResetDemo}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        )}
        <div className="text-[11px] text-slate-400 text-center">
          Blue &amp; White Design System
        </div>
      </div>
    </aside>
  );
}
