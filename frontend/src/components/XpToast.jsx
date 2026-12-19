import { Sparkles, Award } from "lucide-react";

export default function XpToast({ toast }) {
  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 bg-white border border-blue-200 border-l-4 border-l-blue-600 rounded-xl shadow-lg px-4 py-3 flex items-center gap-3 max-w-sm animate-bounce">
      <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
        {toast.badge ? <Award className="w-5 h-5 text-amber-500" /> : <Sparkles className="w-5 h-5" />}
      </div>
      <div>
        <div className="text-sm font-bold text-slate-900">{toast.title}</div>
        {toast.subtitle && <div className="text-xs text-slate-600">{toast.subtitle}</div>}
      </div>
    </div>
  );
}
