import { useEffect, useState } from "react";
import { ExternalLink, FileText, Pencil, Trash2, X } from "lucide-react";
import { addDaysPhIso } from "../utils/date";
import { INTERVIEW_STAGES, JOB_SOURCES, JOB_STATUSES, STAGE_STATES, STATUS_STYLES, TARGET_TRACKS } from "../utils/gamification";

const PREVIEW_TABS = [
  { key: "jdUrl", label: "JD" },
  { key: "resumeUrl", label: "Resume" },
  { key: "coverLetterUrl", label: "Cover Letter" },
];

function toPreviewUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  const driveFileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveFileMatch) {
    return `https://drive.google.com/file/d/${driveFileMatch[1]}/preview`;
  }

  const driveOpenMatch = trimmed.match(/drive\.google\.com\/open\?id=([^&]+)/);
  if (driveOpenMatch) {
    return `https://drive.google.com/file/d/${driveOpenMatch[1]}/preview`;
  }

  const docsMatch = trimmed.match(/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([^/]+)/);
  if (docsMatch) {
    return `https://docs.google.com/${docsMatch[1]}/d/${docsMatch[2]}/preview`;
  }

  return trimmed;
}

const SCHEMAS = {
  application: [
    { key: "company", label: "Company", type: "text", required: true },
    { key: "role", label: "Position", type: "text", required: true },
    { key: "status", label: "Status", type: "select", options: JOB_STATUSES },
    { key: "stageState", label: "Stage State", type: "select", options: ["", ...STAGE_STATES] },
    { key: "targetTrack", label: "Target Track", type: "select", options: ["", ...TARGET_TRACKS] },
    { key: "source", label: "Source / Platform", type: "select", options: ["", ...JOB_SOURCES] },
    { key: "fit", label: "Fit", type: "select", options: ["", "High", "Med", "Low"] },
    { key: "location", label: "Location / Remote", type: "text" },
    { key: "salaryRange", label: "Salary Range", type: "text" },
    { key: "dateFound", label: "Date Found", type: "date" },
    { key: "appliedDate", label: "Date Applied", type: "date" },
    { key: "nextFollowUpDate", label: "Next Follow-up", type: "date" },
    { key: "interviewDate", label: "Interview Date", type: "datetime-local" },
    { key: "resumeVersion", label: "Resume Version", type: "text" },
    { key: "contact", label: "Contact / Recruiter", type: "text" },
    { key: "jobUrl", label: "Job Link / URL", type: "url" },
    { key: "resumeUrl", label: "Resume PDF (Drive URL)", type: "url" },
    { key: "coverLetterUrl", label: "Cover Letter PDF (Drive URL)", type: "url" },
    { key: "jdUrl", label: "JD Markdown (Drive URL)", type: "url" },
    { key: "driveFolderUrl", label: "Drive Folder URL", type: "url" },
    { key: "notes", label: "Notes", type: "textarea" },
    { key: "xpAwarded", label: "XP Awarded", type: "readonly" },
  ],
  lead: [
    { key: "feed", label: "Feed", type: "select", options: ["Remote", "Metro Manila"] },
    { key: "status", label: "Lead Status", type: "select", options: ["To review", "Promoted", "Skipped"] },
    { key: "company", label: "Company", type: "text", required: true },
    { key: "role", label: "Role", type: "text", required: true },
    { key: "category", label: "Category", type: "text" },
    { key: "area", label: "Area", type: "text" },
    { key: "location", label: "Location", type: "text" },
    { key: "level", label: "Level", type: "text" },
    { key: "source", label: "Source", type: "text" },
    { key: "matchPct", label: "Match %", type: "text" },
    { key: "pick", label: "Pick", type: "text" },
    { key: "dateFound", label: "Date Found", type: "date" },
    { key: "postedDate", label: "Posted Date", type: "date" },
    { key: "jobUrl", label: "Job Link / URL", type: "url" },
    { key: "resumeUrl", label: "Resume PDF (Drive URL)", type: "url" },
    { key: "coverLetterUrl", label: "Cover Letter PDF (Drive URL)", type: "url" },
    { key: "jdUrl", label: "JD Markdown (Drive URL)", type: "url" },
    { key: "driveFolderUrl", label: "Drive Folder URL", type: "url" },
    { key: "summary", label: "Summary", type: "textarea" },
    { key: "matchingDuties", label: "Matching Duties", type: "textarea" },
    { key: "gaps", label: "Gaps / Blockers", type: "textarea" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  quest: [
    { key: "title", label: "Quest Title", type: "text", required: true },
    { key: "category", label: "Category", type: "select", options: ["daily", "boss", "todo"] },
    { key: "xpReward", label: "XP Reward", type: "number" },
    { key: "dueDate", label: "Due Date", type: "date" },
    { key: "completed", label: "Completed", type: "readonly" },
    { key: "completedAt", label: "Completed At", type: "readonly" },
  ],
};

export default function RecordModal({
  record,
  onClose,
  onSave,
  onDelete,
  onPromoteLead,
  onSkipLead,
  onToggleQuest,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);
  const [activePreviewTab, setActivePreviewTab] = useState("jdUrl");

  useEffect(() => {
    if (record?.data) {
      setDraft({ ...record.data });
      setIsEditing(false);
      const firstPopulated = PREVIEW_TABS.find((t) => Boolean(record.data[t.key]));
      setActivePreviewTab(firstPopulated ? firstPopulated.key : "jdUrl");
    }
  }, [record]);

  if (!record || !record.data) return null;

  const { type, data } = record;
  const fields = SCHEMAS[type] || [];

  const title =
    type === "quest"
      ? data.title
      : `${data.role || "Untitled"}${data.company ? ` @ ${data.company}` : ""}`;

  const statusLabel = type === "quest" ? (data.completed ? "Completed" : "Active") : data.status;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(type, draft);
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const renderReadValue = (field, value) => {
    if (value === undefined || value === null || value === "") {
      return <span className="text-slate-400">—</span>;
    }
    if (field.key === "status" && STATUS_STYLES[value]) {
      return (
        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLES[value]}`}>
          {value}
        </span>
      );
    }
    if (field.key === "xpAwarded" || field.key === "xpReward") {
      return <span className="font-bold text-blue-600 tabular-nums">+{value} XP</span>;
    }
    if (field.key === "completed") {
      return <span className="font-semibold">{value ? "Yes" : "No"}</span>;
    }
    if (field.type === "url") {
      return (
        <a
          href={String(value)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-blue-600 hover:underline break-all"
        >
          {String(value)}
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </a>
      );
    }
    return <span className="whitespace-pre-wrap break-words">{String(value)}</span>;
  };

  const renderEditControl = (field) => {
    const val = draft[field.key] ?? "";
    const baseClass =
      "w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600";

    if (field.type === "readonly") {
      return renderReadValue(field, val);
    }
    if (field.type === "select") {
      return (
        <select
          value={val}
          onChange={(e) => setDraft((p) => ({ ...p, [field.key]: e.target.value }))}
          className={baseClass}
        >
          {field.options.map((opt) => (
            <option key={opt || "__empty"} value={opt}>
              {opt || "— Select —"}
            </option>
          ))}
        </select>
      );
    }
    if (field.type === "textarea") {
      return (
        <textarea
          rows={3}
          value={val}
          onChange={(e) => setDraft((p) => ({ ...p, [field.key]: e.target.value }))}
          className={baseClass}
        />
      );
    }
    return (
      <input
        type={field.type}
        required={field.required}
        value={val}
        onChange={(e) =>
          setDraft((p) => ({
            ...p,
            [field.key]: field.type === "number" ? Number(e.target.value) : e.target.value,
          }))
        }
        className={baseClass}
      />
    );
  };

  const isApplication = type === "application";
  const sourceRecord = isEditing ? draft : data;
  const activeTabMeta = PREVIEW_TABS.find((t) => t.key === activePreviewTab) || PREVIEW_TABS[0];
  const activeRawUrl = sourceRecord[activeTabMeta.key] || "";
  const activePreviewUrl = toPreviewUrl(activeRawUrl);
  const driveFolderUrl = sourceRecord.driveFolderUrl || "";

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`bg-white rounded-xl shadow-2xl w-full flex flex-col overflow-hidden ${
          isApplication ? "max-w-6xl h-[90vh]" : "max-w-2xl max-h-[90vh]"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-blue-600 uppercase">
                {type === "application" ? "Application" : type === "lead" ? "Job Lead" : "Quest"}
              </span>
              {statusLabel && (
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    STATUS_STYLES[statusLabel] || "bg-slate-100 text-slate-700"
                  }`}
                >
                  {statusLabel}
                </span>
              )}
            </div>
            <h2 className="font-display text-xl font-extrabold text-slate-900 truncate">{title}</h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body: 2-Column Split for Applications, Single-Column for Leads/Quests */}
        <div className={`flex-1 min-h-0 flex ${isApplication ? "flex-col lg:flex-row" : "flex-col"} overflow-hidden`}>
          <form
            id="record-modal-form"
            onSubmit={handleSave}
            className={`overflow-y-auto px-6 py-4 divide-y divide-slate-100 ${
              isApplication ? "w-full lg:w-[44%] xl:w-[42%] shrink-0" : "flex-1"
            }`}
          >
            {fields.map((field) => (
              <div
                key={field.key}
                className="py-3 grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-2 sm:gap-4 items-start"
              >
                <div className="text-xs font-semibold text-slate-500 pt-1">{field.label}</div>
                <div className="text-sm text-slate-900 min-w-0">
                  {isEditing ? renderEditControl(field) : renderReadValue(field, data[field.key])}
                </div>
              </div>
            ))}
          </form>

          {isApplication && (
            <div className="flex-1 min-h-[360px] lg:min-h-0 flex flex-col border-t lg:border-t-0 lg:border-l border-slate-200 bg-slate-50">
              {/* Preview Tab Bar */}
              <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-1.5">
                  {PREVIEW_TABS.map((tab) => {
                    const hasUrl = Boolean(sourceRecord[tab.key]);
                    const isActive = activeTabMeta.key === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActivePreviewTab(tab.key)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            hasUrl
                              ? isActive
                                ? "bg-emerald-300"
                                : "bg-emerald-500"
                              : isActive
                                ? "bg-blue-300"
                                : "bg-slate-300"
                          }`}
                        />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 text-xs font-semibold">
                  {driveFolderUrl && (
                    <a
                      href={driveFolderUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-blue-600"
                    >
                      Drive Folder
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {activeRawUrl && (
                    <a
                      href={activeRawUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                    >
                      Open
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Preview Content */}
              {activePreviewUrl ? (
                <iframe
                  key={activePreviewUrl}
                  src={activePreviewUrl}
                  title={`${activeTabMeta.label} Preview`}
                  className="w-full flex-1 border-0 bg-white"
                  allow="autoplay"
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500">
                  <FileText className="w-10 h-10 text-slate-300 mb-3" />
                  <p className="text-sm font-semibold text-slate-700">
                    No {activeTabMeta.label} URL attached
                  </p>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs">
                    Add a Google Drive or document link to preview it here.
                  </p>
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="mt-4 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      Add URL
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          {isEditing ? (
            <>
              <div />
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setDraft({ ...data });
                    setIsEditing(false);
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="record-modal-form"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div>
                {(type === "application" || type === "quest") && onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(type, data.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {type === "application" &&
                  (INTERVIEW_STAGES.includes(data.status) || data.status === "Assessment / Test") &&
                  data.stageState !== "Completed (Waiting)" && (
                    <button
                      type="button"
                      onClick={() => {
                        const followUp = addDaysPhIso(5);
                        onSave("application", {
                          ...data,
                          stageState: "Completed (Waiting)",
                          nextFollowUpDate: data.nextFollowUpDate || followUp,
                        });
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                    >
                      Round Done (Waiting)
                    </button>
                  )}
                {type === "lead" && data.status === "To review" && (
                  <>
                    <button
                      type="button"
                      onClick={() => onSkipLead(data.id)}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
                    >
                      Skip
                    </button>
                    <button
                      type="button"
                      onClick={() => onPromoteLead(data.id)}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                    >
                      Promote (+10 XP)
                    </button>
                  </>
                )}
                {type === "quest" && (
                  <button
                    type="button"
                    onClick={() => onToggleQuest(data.id)}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                  >
                    {data.completed ? "Mark Incomplete" : "Mark Complete"}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
