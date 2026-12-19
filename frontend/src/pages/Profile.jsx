import { useEffect, useState } from "react";
import { Award, Calendar, Flame, Save, Sword, Target, Trophy, ExternalLink } from "lucide-react";
import { BADGE_CATALOG, getLevelProgress } from "../utils/gamification";

const ICON_MAP = { Sword, Target, Flame, Calendar, Trophy, Award };

export default function Profile({ profile, achievements, onSaveProfile }) {
  const [form, setForm] = useState(profile);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const { level, title } = getLevelProgress(profile.xp);
  const unlockedMap = new Map(achievements.map((a) => [a.key, a]));

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSaveProfile({
      name: form.name,
      targetRoles: form.targetRoles,
      resumeUrl: form.resumeUrl,
      portfolioUrl: form.portfolioUrl,
      bio: form.bio,
    });
    setSavedMsg("Profile saved!");
    setTimeout(() => setSavedMsg(""), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Hunter Profile</h1>
        <p className="text-sm text-slate-500">Your career details, target roles, and unlocked RPG badges.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Editable Profile Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Profile Details</h2>
              <p className="text-xs text-slate-500">Level {level} • {title} • {profile.xp} XP</p>
            </div>
            {savedMsg && (
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                {savedMsg}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Display Name</label>
              <input
                value={form.name || ""}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Roles</label>
              <input
                value={form.targetRoles || ""}
                onChange={(e) => setForm({ ...form, targetRoles: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Resume URL</label>
              <div className="flex gap-2">
                <input
                  value={form.resumeUrl || ""}
                  onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
                  placeholder="https://..."
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {form.resumeUrl && (
                  <a
                    href={form.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg border border-slate-200 text-blue-600 hover:bg-blue-50"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Portfolio / GitHub URL</label>
              <div className="flex gap-2">
                <input
                  value={form.portfolioUrl || ""}
                  onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                  placeholder="https://github.com/..."
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {form.portfolioUrl && (
                  <a
                    href={form.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg border border-slate-200 text-blue-600 hover:bg-blue-50"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Hunter Bio</label>
            <textarea
              rows={3}
              value={form.bio || ""}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Profile
            </button>
          </div>
        </form>

        {/* Achievements Gallery */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Achievements</h2>
            <span className="font-mono text-xs font-semibold text-blue-600">
              {achievements.length} / {BADGE_CATALOG.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {BADGE_CATALOG.map((badge) => {
              const unlocked = unlockedMap.get(badge.key);
              const Icon = ICON_MAP[badge.icon] || Award;
              return (
                <div
                  key={badge.key}
                  className={`p-3 rounded-lg border flex items-center gap-3 ${
                    unlocked
                      ? "bg-blue-50/70 border-blue-200"
                      : "bg-slate-50 border-slate-200 opacity-60"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      unlocked ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-400"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900">{badge.title}</div>
                    <div className="text-xs text-slate-500">{badge.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
