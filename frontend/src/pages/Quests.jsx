import { useState } from "react";
import { Plus, Trash2, Check } from "lucide-react";

const CATEGORIES = [
  { id: "daily", label: "Daily Quests", xp: 25, surface: "bg-white", countTone: "bg-blue-50 text-blue-700" },
  { id: "boss", label: "Weekly Boss Goals", xp: 200, surface: "bg-blue-50", countTone: "bg-blue-600 text-white" },
  { id: "todo", label: "General To-Dos", xp: 25, surface: "bg-white", countTone: "bg-slate-100 text-slate-700" },
];

export default function Quests({ quests, onSelectQuest, onCreateQuest, onToggleQuest, onDeleteQuest }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("daily");
  const [adding, setAdding] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || adding) return;
    const cat = CATEGORIES.find((c) => c.id === category);
    setAdding(true);
    try {
      await onCreateQuest({ title: title.trim(), category, xpReward: cat ? cat.xp : 25 });
      setTitle("");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Quest Board</h1>
        <p className="text-sm text-slate-500">Complete daily quests and weekly boss goals to build your streak and earn XP.</p>
      </div>

      {/* Add Quest Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl p-4 flex flex-col sm:flex-row gap-3"
      >
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new quest (e.g. Apply to 3 remote roles, Tailor resume)..."
          className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label} (+{c.xp} XP)
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={adding}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {adding ? "Adding..." : "Add Quest"}
        </button>
      </form>

      {/* Quest Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {CATEGORIES.map(({ id, label, surface, countTone }) => {
          const items = quests.filter((q) => q.category === id);
          return (
            <div key={id} className={`${surface} rounded-xl p-6 space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-extrabold text-slate-900">{label}</h2>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums ${countTone}`}>
                  {items.length}
                </span>
              </div>

              {items.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">No quests in this category yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {items.map((q) => (
                    <div
                      key={q.id}
                      onClick={() => onSelectQuest(q)}
                      className={`p-3.5 rounded-lg transition-colors flex items-start justify-between gap-2.5 cursor-pointer ${
                        q.completed
                          ? "bg-slate-100/70 opacity-70"
                          : id === "boss"
                          ? "bg-white hover:bg-blue-100/60"
                          : "bg-slate-50 hover:bg-blue-50"
                      }`}
                    >
                      <div className="flex items-start gap-2.5 text-left flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleQuest(q.id);
                          }}
                          className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 border cursor-pointer ${
                            q.completed
                              ? "bg-emerald-500 border-emerald-500 text-white"
                              : "border-blue-500 bg-white"
                          }`}
                        >
                          {q.completed && <Check className="w-3 h-3" />}
                        </button>
                        <div className="min-w-0">
                          <div className={`text-sm font-medium ${q.completed ? "line-through text-slate-400" : "text-slate-900"}`}>
                            {q.title}
                          </div>
                          <div className="text-xs font-bold text-blue-600 mt-0.5 tabular-nums">
                            +{q.xpReward} XP
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteQuest(q.id);
                        }}
                        className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete Quest"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
