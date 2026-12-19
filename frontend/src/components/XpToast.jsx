export default function XpToast({ toast }) {
  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 bg-blue-950 text-white rounded-xl px-5 py-3.5 shadow-xl max-w-sm">
      <div className="text-sm font-bold">{toast.title}</div>
      {toast.subtitle && <div className="text-xs text-blue-200 mt-0.5">{toast.subtitle}</div>}
    </div>
  );
}
