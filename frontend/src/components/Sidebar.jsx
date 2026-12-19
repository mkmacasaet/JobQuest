import { LayoutDashboard, Briefcase, Inbox, CheckSquare, User, RotateCcw } from "lucide-react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "jobs", label: "Applications", icon: Briefcase },
  { id: "leads", label: "Job Leads", icon: Inbox },
  { id: "quests", label: "Quest Board", icon: CheckSquare },
  { id: "profile", label: "Hunter Profile", icon: User },
];

export default function Sidebar({ activePage, onNavigate, onBackToLanding, mode, onResetDemo }) {
  return (
    <aside className="w-60 shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between min-h-screen sticky top-0">
      <div>
        <button
          onClick={onBackToLanding}
          className="w-full h-16 px-6 flex items-center justify-between border-b border-slate-200 hover:bg-slate-50 transition-colors text-left cursor-pointer"
          title="Back to Landing Page"
        >
          <span className="font-display text-xl font-extrabold tracking-tight text-slate-900">
            JobQuest
          </span>
          <span className="text-xs font-semibold text-blue-600">Home</span>
        </button>

        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-white" : "text-slate-400"}`} />
                {label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200 space-y-2">
        {mode === "demo" && (
          <button
            onClick={onResetDemo}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        )}
      </div>
    </aside>
  );
}
