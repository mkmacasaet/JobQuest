import { useMemo, useState } from "react";
import { Plus, ExternalLink, Trash2, ArrowUpRight } from "lucide-react";
import { JOB_STATUSES, STATUS_STYLES } from "../utils/gamification";
import SearchFilterBar from "../components/SearchFilterBar";

const NEXT_STATUS = {
  Researching: "Applied",
  Applied: "HR Screening",
  "HR Screening": "Assessment / Test",
  "Assessment / Test": "Hiring Manager Interview",
  "Hiring Manager Interview": "Technical / Team Interview",
  "Technical / Team Interview": "Final / Executive Interview",
  "Final / Executive Interview": "Reference / Background",
  "Reference / Background": "Offer",
  Offer: "Accepted",
};

const FIT_STYLES = {
  High: "bg-emerald-50 text-emerald-700",
  Med: "bg-amber-50 text-amber-800",
  Low: "bg-slate-100 text-slate-600",
};

export default function Jobs({ jobs, onAddJob, onSelectJob, onAdvanceJob, onDeleteJob }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = useMemo(() => {
    return jobs.filter((j) => {
      const matchesStatus = statusFilter === "All" || j.status === statusFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        (j.company || "").toLowerCase().includes(q) ||
        (j.role || "").toLowerCase().includes(q) ||
        (j.location || "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [jobs, query, statusFilter]);

  const activeFilterCount = statusFilter !== "All" ? 1 : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Applications</h1>
          <p className="text-sm text-slate-500">Click any row to view or edit details, and level up each role.</p>
        </div>
        <button
          onClick={onAddJob}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Application
        </button>
      </div>

      {/* Unified Search & Filter Bar */}
      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder="Search position, company, or location..."
        activeFilterCount={activeFilterCount}
        onClearFilters={() => setStatusFilter("All")}
      >
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-500">Pipeline Status</div>
          <div className="flex flex-wrap gap-1.5">
            {["All", ...JOB_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === status
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </SearchFilterBar>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-3 px-4">Position</th>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Salary Range</th>
                <th className="py-3 px-4">Fit</th>
                <th className="py-3 px-4">XP Progress</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No matching applications found. Click <strong>New Application</strong> to start a quest.
                  </td>
                </tr>
              ) : (
                filtered.map((job) => {
                  const next = NEXT_STATUS[job.status];
                  const xp = Number(job.xpAwarded) || 0;
                  const pct = Math.min(100, Math.max(xp > 0 ? 4 : 0, Math.round((xp / 1000) * 100)));
                  const barColor =
                    job.status === "Rejected"
                      ? "bg-red-400"
                      : job.status === "Offer" || job.status === "Accepted"
                      ? "bg-emerald-500"
                      : "bg-blue-600";

                  return (
                    <tr
                      key={job.id}
                      onClick={() => onSelectJob(job)}
                      className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        <div className="flex items-center gap-1.5">
                          <span>{job.role}</span>
                          {job.jobUrl && (
                            <a
                              href={job.jobUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-blue-600 hover:text-blue-700 shrink-0"
                              title="Open Job Posting"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-700 font-medium">{job.company}</td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLES[job.status]}`}>
                          {job.status}
                        </span>
                        {job.stageState && (
                          <div className="text-[11px] text-slate-500 mt-1">{job.stageState}</div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600 tabular-nums">
                        {job.salaryRange || "—"}
                      </td>

                      <td className="py-3.5 px-4">
                        {job.fit ? (
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${FIT_STYLES[job.fit] || "bg-slate-100 text-slate-600"}`}>
                            {job.fit}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 min-w-[160px]">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 tabular-nums mb-1">
                          <span className="text-blue-600">+{xp} XP</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${barColor} rounded-full transition-[width] duration-300`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>

                      <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {next && (
                            <button
                              onClick={() => onAdvanceJob(job, next)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
                              title={`Advance to ${next}`}
                            >
                              {next} <ArrowUpRight className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            onClick={() => onDeleteJob(job.id)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
