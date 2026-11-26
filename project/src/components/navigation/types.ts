import type React from "react";
import type { TabId, Role } from "@/types";

export interface NavItemConfig {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  category: string;
  badgeType?: "deficit" | "approvals" | "leaves" | "exams" | "tickets" | "active" | "pro" | "custom";
  customBadge?: string;
  badgeColor?: "emerald" | "amber" | "rose" | "cyan" | "purple";
  shortcut?: string;
  requiredRole?: Role[];
}

export interface NavCategoryConfig {
  id: string;
  name: string;
  icon?: React.ComponentType<{ className?: string }>;
  description?: string;
  items: NavItemConfig[];
}

export const DEFAULT_SIDEBAR_WIDTH = 260;
export const MIN_SIDEBAR_WIDTH = 200;
export const MAX_SIDEBAR_WIDTH = 380;
export const COLLAPSED_SIDEBAR_WIDTH = 76;

export interface UserNavPreferences {
  density: "comfortable" | "compact" | "dense";
  isCollapsed: boolean;
  sidebarWidth: number;
  favorites: TabId[];
  recentlyVisited: TabId[];
  expandedCategories: string[];
  showFavorites: boolean;
  showRecent: boolean;
  reducedMotion: boolean;
}

export interface BreadcrumbItem {
  label: string;
  tabId?: TabId;
  isCategory?: boolean;
}

export interface SmartNotification {
  id: string;
  title: string;
  message: string;
  category: "academic" | "workflow" | "deficit" | "general";
  timestamp: string;
  isRead: boolean;
  targetTab?: TabId;
  priority: "low" | "medium" | "high" | "urgent";
}
