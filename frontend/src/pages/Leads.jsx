import { useMemo, useState } from "react";
import { Search, ExternalLink, ArrowRightCircle, XCircle } from "lucide-react";

export default function Leads({ leads = [], onSelectLead, onPromoteLead, onSkipLead }) {
  const [feedFilter, setFeedFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("To review");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      const matchFeed = feedFilter === "All" || l.feed === feedFilter;
      const matchStatus = statusFilter === "All" || l.status === statusFilter;
      const matchQuery =
        !q ||
        (l.company || "").toLowerCase().includes(q) ||
        (l.role || "").toLowerCase().includes(q) ||
        (l.category || "").toLowerCase().includes(q) ||
        (l.area || "").toLowerCase().includes(q);
      return matchFeed && matchStatus && matchQuery;
    });
  }, [leads, feedFilter, statusFilter, query]);

  const toReviewCount = leads.filter((l) => l.status === "To review").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Job Leads</h1>
          <p className="text-sm text-slate-500">
            Merged Remote Leads &amp; Metro Manila Openings ({toReviewCount} to review). Promote a lead to move it into Applications.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search company, role, category, area..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {["All", "Remote", "Metro Manila"].map((feed) => (
              <button
                key={feed}
                onClick={() => setFeedFilter(feed)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  feedFilter === feed ? "bg-white text-blue-700" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {feed}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {["To review", "Promoted", "Skipped", "All"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === st ? "bg-blue-600 text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Leads List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl p-10 text-center text-sm text-slate-500">
            No matching leads in this view.
          </div>
        ) : (
          filtered.slice(0, 100).map((lead) => (
            <div
              key={lead.id}
              onClick={() => onSelectLead(lead)}
              className="bg-white rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-blue-50/30 transition-colors cursor-pointer"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      lead.feed === "Remote" ? "bg-blue-50 text-blue-700" : "bg-sky-50 text-sky-800"
                    }`}
                  >
                    {lead.feed}
                  </span>
                  {lead.matchPct && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 tabular-nums">
                      {lead.matchPct} Match
                    </span>
                  )}
                  {lead.pick && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800">
                      {lead.pick}
                    </span>
                  )}
                  <span className="text-xs text-slate-400">
                    {lead.category || lead.source} • {lead.location || lead.area}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <h2 className="font-display text-lg font-extrabold text-slate-900">
                    {lead.role}
                  </h2>
                  {lead.jobUrl && (
                    <a
                      href={lead.jobUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-blue-600 hover:text-blue-700"
                      title="Open Posting"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>

                <div className="text-sm font-semibold text-slate-700">{lead.company}</div>

                {(lead.summary || lead.matchingDuties) && (
                  <p className="text-xs text-slate-600 max-w-3xl">
                    {lead.summary || lead.matchingDuties}
                  </p>
                )}
                {lead.gaps && (
                  <p className="text-xs text-amber-700 max-w-3xl">
                    Gaps: {lead.gaps}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                {lead.status === "To review" ? (
                  <>
                    <button
                      onClick={() => onSkipLead(lead.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Skip
                    </button>
                    <button
                      onClick={() => onPromoteLead(lead.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                    >
                      <ArrowRightCircle className="w-3.5 h-3.5" />
                      Promote (+10 XP)
                    </button>
                  </>
                ) : (
                  <span className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600">
                    {lead.status}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
