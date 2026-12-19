import { useState } from "react";
import { Plus, Trash2, Check, Swords, Shield, ListTodo } from "lucide-react";

const CATEGORIES = [
  { id: "daily", label: "Daily Quests", xp: 25, icon: Swords, badge: "bg-blue-50 text-blue-700 border-blue-200" },
  { id: "boss", label: "Weekly Boss Goals", xp: 200, icon: Shield, badge: "bg-amber-50 text-amber-700 border-amber-200" },
  { id: "todo", label: "General To-Dos", xp: 25, icon: ListTodo, badge: "bg-slate-100 text-slate-700 border-slate-200" },
];

export default function Quests({ quests, onCreateQuest, onToggleQuest, onDeleteQuest }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("daily");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const cat = CATEGORIES.find((c) => c.id === category);
    onCreateQuest({ title: title.trim(), category, xpReward: cat ? cat.xp : 25 });
    setTitle("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Quest Board</h1>
        <p className="text-sm text-slate-500">Complete daily quests and weekly boss goals to build your streak and earn XP.</p>
      </div>

      {/* Add Quest Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new quest (e.g. Apply to 3 remote roles, Tailor resume)..."
          className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label} (+{c.xp} XP)
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Quest
        </button>
      </form>

      {/* Quest Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {CATEGORIES.map(({ id, label, icon: Icon, badge }) => {
          const items = quests.filter((q) => q.category === id);
          return (
            <div key={id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-blue-600" />
                  <h2 className="text-base font-semibold text-slate-900">{label}</h2>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${badge}`}>
                  {items.length}
                </span>
              </div>

              {items.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No quests in this category yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {items.map((q) => (
                    <div
                      key={q.id}
                      className={`p-3 rounded-lg border transition-colors flex items-start justify-between gap-2.5 ${
                        q.completed
                          ? "bg-slate-50 border-slate-200 opacity-75"
                          : "bg-white border-slate-200 hover:border-blue-300"
                      }`}
                    >
                      <button
                        onClick={() => onToggleQuest(q.id)}
                        className="flex items-start gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                            q.completed
                              ? "bg-emerald-500 border-emerald-500 text-white"
                              : "border-blue-400 bg-white"
                          }`}
                        >
                          {q.completed && <Check className="w-3 h-3" />}
                        </span>
                        <div className="min-w-0">
                          <div className={`text-sm font-medium ${q.completed ? "line-through text-slate-400" : "text-slate-800"}`}>
                            {q.title}
                          </div>
                          <div className="text-[11px] font-mono text-blue-600 mt-0.5">
                            +{q.xpReward} XP
                          </div>
                        </div>
                      </button>

                      <button
                        onClick={() => onDeleteQuest(q.id)}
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
