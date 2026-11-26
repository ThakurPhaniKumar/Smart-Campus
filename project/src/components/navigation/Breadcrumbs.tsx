import React from "react";
import { ChevronRight, Home } from "lucide-react";
import type { TabId, Role } from "@/types";
import { getBreadcrumbTrail } from "./navConfig";

interface BreadcrumbsProps {
  activeTab: TabId;
  role: Role;
  onNavigateTab: (tabId: TabId) => void;
}

export function Breadcrumbs({ activeTab, role, onNavigateTab }: BreadcrumbsProps) {
  const trail = getBreadcrumbTrail(activeTab, role);

  return (
    <nav className="flex items-center space-x-1.5 text-xs text-slate-400 font-medium overflow-x-auto py-0.5 no-scrollbar">
      <div className="flex items-center space-x-1.5 shrink-0">
        <Home className="w-3.5 h-3.5 text-slate-500" />
        <span className="text-slate-400 hover:text-slate-200 cursor-default">{trail[0]?.label}</span>
      </div>

      {trail.slice(1).map((crumb, idx) => {
        const isLast = idx === trail.length - 2;
        return (
          <React.Fragment key={`${crumb.label}-${idx}`}>
            <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />
            {isLast && crumb.tabId ? (
              <span className="font-bold text-slate-100 shrink-0">{crumb.label}</span>
            ) : (
              <span
                onClick={() => {
                  if (crumb.tabId) onNavigateTab(crumb.tabId);
                }}
                className={`shrink-0 ${
                  crumb.tabId
                    ? "cursor-pointer hover:text-cyan-400 transition-colors"
                    : "cursor-default text-slate-400"
                }`}
              >
                {crumb.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
