import {
  LayoutDashboard,
  Briefcase,
  Inbox,
  CheckSquare,
  User,
  RotateCcw,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "jobs", label: "Applications", icon: Briefcase },
  { id: "leads", label: "Job Leads", icon: Inbox },
  { id: "quests", label: "Quest Board", icon: CheckSquare },
  { id: "profile", label: "Hunter Profile", icon: User },
];

export default function Sidebar({
  activePage,
  onNavigate,
  onBackToLanding,
  mode,
  onResetDemo,
  collapsed,
  onToggleCollapse,
}) {
  return (
    <aside
      className={`${
        collapsed ? "w-16" : "w-60"
      } shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between min-h-screen sticky top-0 transition-[width] duration-200`}
    >
      <div>
        <div className="h-16 px-3 flex items-center justify-between border-b border-slate-200">
          {!collapsed && (
            <button
              onClick={onBackToLanding}
              className="px-2 py-1 rounded-lg hover:bg-slate-50 transition-colors text-left cursor-pointer flex items-baseline gap-2"
              title="Back to Landing Page"
            >
              <span className="font-display text-xl font-extrabold tracking-tight text-slate-900">
                JobQuest
              </span>
              <span className="text-xs font-semibold text-blue-600">Home</span>
            </button>
          )}
          <button
            onClick={onToggleCollapse}
            className={`p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer ${
              collapsed ? "mx-auto" : ""
            }`}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="p-2.5 space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                title={collapsed ? label : undefined}
                className={`w-full flex items-center ${
                  collapsed ? "justify-center px-2" : "gap-3 px-3.5"
                } py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? "text-white" : "text-slate-400"}`} />
                {!collapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-2.5 border-t border-slate-200">
        {mode === "demo" && (
          <button
            onClick={onResetDemo}
            title={collapsed ? "Reset Demo Data" : undefined}
            className={`w-full flex items-center justify-center ${
              collapsed ? "px-2" : "gap-2 px-3"
            } py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer`}
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            {!collapsed && <span>Reset Demo Data</span>}
          </button>
        )}
      </div>
    </aside>
  );
}
