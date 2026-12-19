import { useEffect, useRef, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

/**
 * Unified Search & Filter toolbar shared across Applications and Job Leads.
 * - Compact search input that smoothly expands on focus/click
 * - Filter icon button that opens a clean popover panel
 */
export default function SearchFilterBar({
  query,
  onQueryChange,
  placeholder = "Search...",
  activeFilterCount = 0,
  onClearFilters,
  children,
}) {
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setFiltersOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <div ref={wrapperRef} className="bg-white rounded-xl p-4 flex items-center justify-between gap-3 relative">
      {/* Expanding Search */}
      <div
        className={`relative transition-[width] duration-200 ease-out ${
          searchExpanded || query ? "w-full sm:w-96" : "w-64"
        }`}
      >
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          value={query}
          onFocus={() => setSearchExpanded(true)}
          onBlur={() => setSearchExpanded(false)}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            title="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Filter Icon Trigger + Popover */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setFiltersOpen((prev) => !prev)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
            filtersOpen || activeFilterCount > 0
              ? "bg-blue-50 text-blue-700 border-blue-200"
              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
          }`}
          title="Filters"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-bold leading-none tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>

        {filtersOpen && (
          <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-2xl p-4 z-30 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase">Filter Options</span>
              {activeFilterCount > 0 && onClearFilters && (
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
