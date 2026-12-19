import { useMemo, useState } from "react";
import { Search, Plus, ExternalLink, Pencil, Trash2, ArrowUpRight } from "lucide-react";
import { JOB_STATUSES, STATUS_STYLES } from "../utils/gamification";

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

export default function Jobs({ jobs, onAddJob, onSelectJob, onEditJob, onAdvanceJob, onDeleteJob }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = useMemo(() => {
    return jobs.filter((j) => {
      const matchesStatus = statusFilter === "All" || j.status === statusFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        j.company.toLowerCase().includes(q) ||
        j.role.toLowerCase().includes(q) ||
        (j.location || "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [jobs, query, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Job Listing</h1>
          <p className="text-sm text-slate-500">Manage applications and earn XP as you advance stages.</p>
        </div>
        <button
          onClick={onAddJob}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Application
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search company, role, or location..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {["All", ...JOB_STATUSES].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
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

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-3 px-4">Company &amp; Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Location / Salary</th>
                <th className="py-3 px-4">XP</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No matching jobs found. Click <strong>New Application</strong> to start a quest.
                  </td>
                </tr>
              ) : (
                filtered.map((job) => {
                  const next = NEXT_STATUS[job.status];
                  return (
                    <tr
                      key={job.id}
                      onClick={() => onSelectJob(job)}
                      className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          {job.company}
                          {job.jobUrl && (
                            <a
                              href={job.jobUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-blue-600 hover:text-blue-700"
                              title="Open Job Posting"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">{job.role}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLES[job.status]}`}>
                          {job.status}
                        </span>
                        {job.stageState && (
                          <div className="text-[11px] text-slate-500 mt-1">{job.stageState}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        <div>{job.location || "—"}</div>
                        <div className="text-slate-400 tabular-nums">{job.salaryRange || ""}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-bold text-blue-600 tabular-nums">
                        +{job.xpAwarded || 0} XP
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
                            onClick={() => onEditJob(job)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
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
