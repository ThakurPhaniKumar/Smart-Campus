import React from "react";
import { SlidersHorizontal, RotateCcw, X, MoveHorizontal } from "lucide-react";
import type { Role } from "@/types";
import { DEFAULT_SIDEBAR_WIDTH, MIN_SIDEBAR_WIDTH, MAX_SIDEBAR_WIDTH } from "./types";
import type { UserNavPreferences } from "./types";
import { navPreferencesService } from "./navPreferencesService";
import { useToast } from "@/context/ToastContext";

interface NavPreferencesModalProps {
  role: Role;
  userId?: string;
  preferences: UserNavPreferences;
  onUpdatePreferences: (newPrefs: UserNavPreferences) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function NavPreferencesModal({
  role,
  userId = "default",
  preferences,
  onUpdatePreferences,
  isOpen,
  onClose,
}: NavPreferencesModalProps) {
  const { notify } = useToast();

  if (!isOpen) return null;

  const handleToggle = <K extends keyof UserNavPreferences>(key: K, val: UserNavPreferences[K]) => {
    const updated = { ...preferences, [key]: val };
    navPreferencesService.savePreferences(role, userId, updated);
    onUpdatePreferences(updated);
  };

  const handleClearHistory = () => {
    navPreferencesService.clearRecentlyVisited(role, userId);
    const updated = { ...preferences, recentlyVisited: [] };
    onUpdatePreferences(updated);
    notify("Recently visited history cleared");
  };

  const handleResetWidth = () => {
    const updated = { ...preferences, sidebarWidth: DEFAULT_SIDEBAR_WIDTH };
    navPreferencesService.savePreferences(role, userId, updated);
    onUpdatePreferences(updated);
    notify(`Sidebar width reset to default (${DEFAULT_SIDEBAR_WIDTH}px)`);
  };

  const handleResetDefaults = () => {
    const defaults = navPreferencesService.resetDefaults(role, userId);
    onUpdatePreferences(defaults);
    notify("Navigation layout restored to system defaults");
  };

  const currentWidth = preferences.sidebarWidth || DEFAULT_SIDEBAR_WIDTH;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-md p-6 rounded-2xl border shadow-2xl relative flex flex-col max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
      >
        <div className="flex items-center justify-between pb-3 border-b mb-4" style={{ borderColor: "var(--theme-border)" }}>
          <div className="flex items-center space-x-2">
            <SlidersHorizontal className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-slate-100">Navigation Preferences</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded text-slate-400 hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          {/* Sidebar Width & Drag Resizer Setting */}
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-200 flex items-center space-x-1.5">
                  <MoveHorizontal className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Draggable Sidebar Width</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Range: {MIN_SIDEBAR_WIDTH}px – {MAX_SIDEBAR_WIDTH}px · Drag right edge or adjust below
                </div>
              </div>
              <span className="font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                {currentWidth}px
              </span>
            </div>

            <div className="flex items-center space-x-3 pt-1">
              <input
                type="range"
                min={MIN_SIDEBAR_WIDTH}
                max={MAX_SIDEBAR_WIDTH}
                value={currentWidth}
                onChange={(e) => handleToggle("sidebarWidth", Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
              <button
                onClick={handleResetWidth}
                className="px-2.5 py-1 text-[10.5px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold shrink-0 border border-slate-700"
                title="Reset to 260px"
              >
                Reset (260px)
              </button>
            </div>
          </div>

          {/* Density - Comfortable, Compact, Dense */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <div>
              <div className="font-semibold text-slate-200">Menu Spacing & Density</div>
              <div className="text-[11px] text-slate-400">Controls vertical padding, item height and spacing</div>
            </div>
            <div className="flex items-center space-x-1 bg-slate-800/90 p-1 rounded-lg border border-slate-700/60">
              <button
                onClick={() => handleToggle("density", "comfortable")}
                className={`px-2 py-1 rounded text-[10.5px] font-semibold transition-all ${
                  preferences.density === "comfortable"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title="Comfortable spacing with relaxed padding"
              >
                Comfort
              </button>
              <button
                onClick={() => handleToggle("density", "compact")}
                className={`px-2 py-1 rounded text-[10.5px] font-semibold transition-all ${
                  preferences.density === "compact"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title="Compact layout with medium padding"
              >
                Compact
              </button>
              <button
                onClick={() => handleToggle("density", "dense")}
                className={`px-2 py-1 rounded text-[10.5px] font-semibold transition-all ${
                  preferences.density === "dense"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title="Dense spacing for maximum visible items"
              >
                Dense
              </button>
            </div>
          </div>

          {/* Sidebar Mode - Expanded vs Collapsed */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <div>
              <div className="font-semibold text-slate-200">Sidebar Presentation Mode</div>
              <div className="text-[11px] text-slate-400">Switch between full view and icon-only mode</div>
            </div>
            <div className="flex items-center space-x-1 bg-slate-800/90 p-1 rounded-lg border border-slate-700/60">
              <button
                onClick={() => handleToggle("isCollapsed", false)}
                className={`px-2.5 py-1 rounded text-[10.5px] font-semibold transition-all ${
                  !preferences.isCollapsed
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Expanded
              </button>
              <button
                onClick={() => handleToggle("isCollapsed", true)}
                className={`px-2.5 py-1 rounded text-[10.5px] font-semibold transition-all ${
                  preferences.isCollapsed
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Icon-Only
              </button>
            </div>
          </div>

          {/* Show Favorites */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <div>
              <div className="font-semibold text-slate-200">Personal Favorites Section</div>
              <div className="text-[11px] text-slate-400">Display pinned favorite modules at top</div>
            </div>
            <button
              onClick={() => handleToggle("showFavorites", !preferences.showFavorites)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                preferences.showFavorites ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-400"
              }`}
            >
              {preferences.showFavorites ? "Shown" : "Hidden"}
            </button>
          </div>

          {/* Show Recently Visited */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <div>
              <div className="font-semibold text-slate-200">Recently Visited Trail</div>
              <div className="text-[11px] text-slate-400">Track and display your last 5 visited modules</div>
            </div>
            <button
              onClick={() => handleToggle("showRecent", !preferences.showRecent)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                preferences.showRecent ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-400"
              }`}
            >
              {preferences.showRecent ? "Shown" : "Hidden"}
            </button>
          </div>

          {/* Clear Recent History */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <div>
              <div className="font-semibold text-slate-200">Clear Visited History</div>
              <div className="text-[11px] text-slate-400">Remove all stored recent navigation order</div>
            </div>
            <button
              onClick={handleClearHistory}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-colors"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="mt-5 pt-3 border-t flex items-center justify-between" style={{ borderColor: "var(--theme-border)" }}>
          <button
            onClick={handleResetDefaults}
            className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 flex items-center space-x-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Defaults</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
