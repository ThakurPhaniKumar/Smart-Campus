import React from "react";
import { HelpCircle, Sparkles, BookOpen, ExternalLink, X, CheckCircle, ArrowRight } from "lucide-react";
import type { TabId, Role } from "@/types";
import { getAllNavItemsForRole, getBreadcrumbTrail } from "./navConfig";

interface ContextualHelpModalProps {
  tabId: TabId;
  role: Role;
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tabId: TabId) => void;
}

export function ContextualHelpModal({ tabId, role, isOpen, onClose, onNavigateTab }: ContextualHelpModalProps) {
  if (!isOpen) return null;

  const allItems = getAllNavItemsForRole(role);
  const activeItem = allItems.find((i) => i.id === tabId);
  const breadcrumbs = getBreadcrumbTrail(tabId, role);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-lg p-6 rounded-2xl border shadow-2xl relative flex flex-col max-h-[85vh] overflow-y-auto"
        style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
      >
        <div className="flex items-center justify-between pb-3 border-b mb-4" style={{ borderColor: "var(--theme-border)" }}>
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center font-bold">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">{activeItem?.label || "Campus Portal Help"}</h3>
              <p className="text-xs text-slate-400">
                {breadcrumbs.map((b) => b.label).join(" › ")}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded text-slate-400 hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4 text-xs">
          <div>
            <h4 className="font-bold text-slate-200 text-sm mb-1">Module Purpose & Overview</h4>
            <p className="text-slate-300 leading-relaxed">
              {activeItem?.description || "Access centralized campus functionality with persistent record synchronization."}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <h4 className="font-bold text-cyan-300 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>What's New in This Release</span>
            </h4>
            <ul className="space-y-1.5 text-slate-300">
              <li className="flex items-start space-x-2">
                <span className="text-emerald-400 font-bold">&bull;</span>
                <span>Expanded multi-category navigation accordion with real dynamic badge telemetry.</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-emerald-400 font-bold">&bull;</span>
                <span>Command Palette (Ctrl + K) instant search across all modules, theme switches & actions.</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-emerald-400 font-bold">&bull;</span>
                <span>Favorites pinning and customizable sidebar layout with localStorage persistence.</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-200 mb-2">Key Navigation Shortcuts</h4>
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="p-2 rounded bg-slate-900/40 border border-slate-800 flex justify-between">
                <span>Ctrl + K</span>
                <span className="text-cyan-400">Command Palette</span>
              </div>
              <div className="p-2 rounded bg-slate-900/40 border border-slate-800 flex justify-between">
                <span>ESC</span>
                <span className="text-cyan-400">Close Modals</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-200 mb-2">Assistance & Support Center</h4>
            <p className="text-slate-400">
              For technical queries or role permission changes, contact the University IT Helpdesk at{" "}
              <span className="text-cyan-400 font-mono">support@smartcampus.edu</span>.
            </p>
          </div>
        </div>

        <div className="mt-5 pt-3 border-t flex justify-end" style={{ borderColor: "var(--theme-border)" }}>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
