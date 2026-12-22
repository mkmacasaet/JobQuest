import { useMemo, useState } from "react";
import { Plus, ExternalLink, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { JOB_STATUSES, STATUS_STYLES } from "../utils/gamification";
import SearchFilterBar from "../components/SearchFilterBar";

const FIT_STYLES = {
  High: "bg-emerald-50 text-emerald-700",
  Med: "bg-amber-50 text-amber-800",
  Low: "bg-slate-100 text-slate-600",
};

const FIT_RANK = { High: 3, Med: 2, Low: 1 };

const COLUMNS = [
  { key: "role", label: "Role & Company" },
  { key: "fit", label: "Fit" },
  { key: "xpAwarded", label: "XP" },
  { key: "status", label: "Status" },
  { key: "salaryRange", label: "Salary Range" },
  { key: "location", label: "Location" },
  { key: "appliedDate", label: "Date Applied" },
];

function parseSalaryValue(salary) {
  if (!salary) return null;
  const match = String(salary).replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*(k)?/i);
  if (!match) return null;
  const num = parseFloat(match[1]);
  return match[2] ? num * 1000 : num;
}

function compareValues(a, b, key, direction) {
  const dir = direction === "asc" ? 1 : -1;

  if (key === "xpAwarded") {
    return ((Number(a.xpAwarded) || 0) - (Number(b.xpAwarded) || 0)) * dir;
  }

  if (key === "fit") {
    const ra = FIT_RANK[a.fit] || 0;
    const rb = FIT_RANK[b.fit] || 0;
    if (ra === 0 && rb === 0) return 0;
    if (ra === 0) return 1;
    if (rb === 0) return -1;
    return (ra - rb) * dir;
  }

  if (key === "status") {
    const ia = JOB_STATUSES.indexOf(a.status);
    const ib = JOB_STATUSES.indexOf(b.status);
    const va = ia === -1 ? Number.MAX_SAFE_INTEGER : ia;
    const vb = ib === -1 ? Number.MAX_SAFE_INTEGER : ib;
    return (va - vb) * dir;
  }

  if (key === "salaryRange") {
    const sa = parseSalaryValue(a.salaryRange);
    const sb = parseSalaryValue(b.salaryRange);
    if (sa === null && sb === null) return 0;
    if (sa === null) return 1;
    if (sb === null) return -1;
    return (sa - sb) * dir;
  }

  if (key === "role") {
    const roleCmp = (a.role || "").localeCompare(b.role || "", undefined, { sensitivity: "base" });
    if (roleCmp !== 0) return roleCmp * dir;
    return (a.company || "").localeCompare(b.company || "", undefined, { sensitivity: "base" }) * dir;
  }

  const va = (a[key] || "").trim();
  const vb = (b[key] || "").trim();
  if (!va && !vb) return 0;
  if (!va) return 1;
  if (!vb) return -1;
  return va.localeCompare(vb, undefined, { sensitivity: "base" }) * dir;
}

export default function Jobs({ jobs, onAddJob, onSelectJob, onAdvanceJob }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, direction: "asc" };
      if (prev.direction === "asc") return { key, direction: "desc" };
      return { key: null, direction: null };
    });
  };

  const filtered = useMemo(() => {
    const matching = jobs.filter((j) => {
      const matchesStatus = statusFilter === "All" || j.status === statusFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        (j.company || "").toLowerCase().includes(q) ||
        (j.role || "").toLowerCase().includes(q) ||
        (j.location || "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });

    if (!sortConfig.key || !sortConfig.direction) return matching;
    return [...matching].sort((a, b) => compareValues(a, b, sortConfig.key, sortConfig.direction));
  }, [jobs, query, statusFilter, sortConfig]);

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
                {COLUMNS.map(({ key, label }) => {
                  const isSorted = sortConfig.key === key;
                  const ariaSort = isSorted
                    ? sortConfig.direction === "asc"
                      ? "ascending"
                      : "descending"
                    : "none";

                  return (
                    <th
                      key={key}
                      aria-sort={ariaSort}
                      className={`py-3 px-4 ${
                        key === "role"
                          ? "whitespace-nowrap"
                          : key === "salaryRange"
                          ? "w-[160px] min-w-[160px] max-w-[160px] whitespace-nowrap"
                          : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSort(key)}
                        className={`inline-flex items-center gap-1.5 cursor-pointer select-none transition-colors hover:text-slate-900 ${
                          isSorted ? "text-blue-600" : "text-slate-500"
                        }`}
                      >
                        <span>{label}</span>
                        {isSorted ? (
                          sortConfig.direction === "asc" ? (
                            <ArrowUp className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 shrink-0" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3.5 h-3.5 shrink-0 opacity-50" />
                        )}
                      </button>
                    </th>
                  );
                })}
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
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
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
                        <div className="text-xs text-slate-500 mt-0.5">{job.company}</div>
                        {(job.resumeUrl || job.coverLetterUrl || job.jdUrl || job.driveFolderUrl) && (
                          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                            {job.resumeUrl && (
                              <a
                                href={job.resumeUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100"
                              >
                                Resume
                              </a>
                            )}
                            {job.coverLetterUrl && (
                              <a
                                href={job.coverLetterUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              >
                                CL
                              </a>
                            )}
                            {job.jdUrl && (
                              <a
                                href={job.jdUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200"
                              >
                                JD
                              </a>
                            )}
                            {job.driveFolderUrl && (
                              <a
                                href={job.driveFolderUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100"
                              >
                                Folder
                              </a>
                            )}
                          </div>
                        )}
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
                        <select
                          value={job.status}
                          onChange={(e) => onAdvanceJob(job, e.target.value)}
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 ${STATUS_STYLES[job.status]}`}
                        >
                          {JOB_STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-white text-slate-900">
                              {s}
                            </option>
                          ))}
                        </select>
                        {job.stageState && (
                          <div className="text-[11px] text-slate-500 mt-1 pl-1">{job.stageState}</div>
                        )}
                      </td>

                      <td
                        className="py-3.5 px-4 w-[160px] min-w-[160px] max-w-[160px] text-xs text-slate-600 tabular-nums truncate"
                        title={job.salaryRange || ""}
                      >
                        {job.salaryRange || "—"}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {job.location || "—"}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {job.appliedDate || "—"}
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
