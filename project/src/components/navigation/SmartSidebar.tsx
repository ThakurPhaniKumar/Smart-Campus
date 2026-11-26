import React, { useState, useEffect, useRef } from "react";
import {
  ChevronRight,
  Search,
  Star,
  Clock,
  HelpCircle,
  LogOut,
  RefreshCw,
  MoreVertical,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  ExternalLink,
  SlidersHorizontal,
  FolderOpen,
  GripVertical,
} from "lucide-react";
import type { TabId } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import {
  getNavCategoriesForRole,
  getAllNavItemsForRole,
  getDynamicBadgeValue,
} from "./navConfig";
import { navPreferencesService } from "./navPreferencesService";
import {
  DEFAULT_SIDEBAR_WIDTH,
  MIN_SIDEBAR_WIDTH,
  MAX_SIDEBAR_WIDTH,
  COLLAPSED_SIDEBAR_WIDTH,
} from "./types";
import type { UserNavPreferences, NavItemConfig } from "./types";
import { ContextualHelpModal } from "./ContextualHelpModal";
import { NavPreferencesModal } from "./NavPreferencesModal";
import { CommandPalette } from "./CommandPalette";
import { useSmartContextMenu } from "../contextmenu/SmartContextMenu";

interface SmartSidebarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function SmartSidebar({
  activeTab,
  onTabChange,
  mobileOpen = false,
  onMobileClose,
}: SmartSidebarProps) {
  const { profile, signOut } = useAuth();
  const { notify } = useToast();
  const { isDarkMode } = useTheme();
  const { openContextMenu } = useSmartContextMenu();

  const handleOpenInNewTab = (tabId: TabId) => {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tabId);
    window.open(url.toString(), "_blank");
  };

  const handleOpenInNewWindow = (tabId: TabId) => {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tabId);
    window.open(
      url.toString(),
      `tab_${tabId}`,
      "width=1280,height=800,menubar=no,toolbar=no,location=no,status=no"
    );
  };

  const role = profile?.role || "student";
  const userId = profile?.id || "default";

  // Preferences State
  const [prefs, setPrefs] = useState<UserNavPreferences>(() =>
    navPreferencesService.getPreferences(role, userId)
  );

  // Draggable Sidebar State
  const [sidebarWidth, setSidebarWidth] = useState<number>(
    () => prefs.sidebarWidth || DEFAULT_SIDEBAR_WIDTH
  );
  const [isDragging, setIsDragging] = useState(false);

  // Sync width if preferences change externally
  useEffect(() => {
    if (prefs.sidebarWidth) {
      setSidebarWidth(prefs.sidebarWidth);
    }
  }, [prefs.sidebarWidth]);

  // Search State
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Action Dropdown State
  const [actionMenuTab, setActionMenuTab] = useState<TabId | null>(null);

  // Floating Tooltip for Collapsed Mode
  const [collapsedTooltip, setCollapsedTooltip] = useState<{
    label: string;
    category: string;
    shortcut?: string;
    badge?: string;
    top: number;
  } | null>(null);

  // Modals
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isPrefsOpen, setIsPrefsOpen] = useState(false);
  const [isCmdOpen, setIsCmdOpen] = useState(false);

  // Categories & Items
  const categories = getNavCategoriesForRole(role);
  const allItems = getAllNavItemsForRole(role);

  // Track activeTab in recently visited and auto-expand category
  useEffect(() => {
    if (!activeTab) return;
    const updatedRecent = navPreferencesService.recordVisitedTab(role, userId, activeTab);

    setPrefs((prev) => {
      let updatedExpanded = prev.expandedCategories;
      for (const cat of categories) {
        if (cat.items.some((i) => i.id === activeTab)) {
          if (!prev.expandedCategories.includes(cat.id)) {
            updatedExpanded = [...prev.expandedCategories, cat.id];
            navPreferencesService.savePreferences(role, userId, {
              ...prev,
              expandedCategories: updatedExpanded,
              recentlyVisited: updatedRecent,
            });
          }
          break;
        }
      }
      return { ...prev, recentlyVisited: updatedRecent, expandedCategories: updatedExpanded };
    });
  }, [activeTab, categories, role, userId]);

  // Global keyboard shortcut for Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Listen to custom event to open preferences
  useEffect(() => {
    const handleOpenPrefs = () => setIsPrefsOpen(true);
    const handleOpenHelp = () => setIsHelpOpen(true);
    const handleOpenCmd = () => setIsCmdOpen(true);

    window.addEventListener("smart_campus_open_nav_prefs", handleOpenPrefs);
    window.addEventListener("smart_campus_open_help", handleOpenHelp);
    window.addEventListener("smart_campus_open_cmd", handleOpenCmd);

    return () => {
      window.removeEventListener("smart_campus_open_nav_prefs", handleOpenPrefs);
      window.removeEventListener("smart_campus_open_help", handleOpenHelp);
      window.removeEventListener("smart_campus_open_cmd", handleOpenCmd);
    };
  }, []);

  // Toggle category expansion
  const toggleCategory = (categoryId: string) => {
    const isExpanded = prefs.expandedCategories.includes(categoryId);
    const updated = isExpanded
      ? prefs.expandedCategories.filter((id) => id !== categoryId)
      : [...prefs.expandedCategories, categoryId];

    const newPrefs = { ...prefs, expandedCategories: updated };
    setPrefs(newPrefs);
    navPreferencesService.savePreferences(role, userId, newPrefs);
  };

  // Toggle favorite tab
  const handleToggleFavorite = (tabId: TabId, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const updatedFavs = navPreferencesService.toggleFavorite(role, userId, tabId);
    setPrefs((prev) => ({ ...prev, favorites: updatedFavs }));
    const isNowFav = updatedFavs.includes(tabId);
    notify(isNowFav ? "Pinned to Quick Favorites" : "Removed from Favorites");
    setActionMenuTab(null);
  };

  // Clear recently visited
  const handleClearRecent = () => {
    navPreferencesService.clearRecentlyVisited(role, userId);
    setPrefs((prev) => ({ ...prev, recentlyVisited: [] }));
    notify("Recent navigation history cleared");
  };

  // Toggle collapsed sidebar
  const handleToggleCollapse = () => {
    const updatedCollapsed = !prefs.isCollapsed;
    const newPrefs = { ...prefs, isCollapsed: updatedCollapsed };
    setPrefs(newPrefs);
    navPreferencesService.savePreferences(role, userId, newPrefs);
  };

  // Keyboard shortcut for Ctrl+B / Cmd+B (Toggle Sidebar Collapse)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setPrefs((prev) => {
          const updated = !prev.isCollapsed;
          const newPrefs = { ...prev, isCollapsed: updated };
          navPreferencesService.savePreferences(role, userId, newPrefs);
          return newPrefs;
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [role, userId]);

  // Pointer drag resizing handlers (Phase 2)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return; // Only primary left mouse click
    if (prefs.isCollapsed && !mobileOpen) return;

    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startWidth = sidebarWidth;
    setIsDragging(true);

    document.body.style.userSelect = "none";
    document.body.style.cursor = "col-resize";

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - startX;
      let newWidth = Math.round(startWidth + deltaX);
      if (newWidth < MIN_SIDEBAR_WIDTH) newWidth = MIN_SIDEBAR_WIDTH;
      if (newWidth > MAX_SIDEBAR_WIDTH) newWidth = MAX_SIDEBAR_WIDTH;

      setSidebarWidth(newWidth);
    };

    const handlePointerUp = (upEvent: PointerEvent) => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);

      document.body.style.userSelect = "";
      document.body.style.cursor = "";
      setIsDragging(false);

      const finalDelta = upEvent.clientX - startX;
      let finalWidth = Math.round(startWidth + finalDelta);
      if (finalWidth < MIN_SIDEBAR_WIDTH) finalWidth = MIN_SIDEBAR_WIDTH;
      if (finalWidth > MAX_SIDEBAR_WIDTH) finalWidth = MAX_SIDEBAR_WIDTH;

      setSidebarWidth(finalWidth);
      const newPrefs = { ...prefs, sidebarWidth: finalWidth };
      setPrefs(newPrefs);
      navPreferencesService.savePreferences(role, userId, newPrefs);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
  };

  const handleResetWidth = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSidebarWidth(DEFAULT_SIDEBAR_WIDTH);
    const newPrefs = { ...prefs, sidebarWidth: DEFAULT_SIDEBAR_WIDTH };
    setPrefs(newPrefs);
    navPreferencesService.savePreferences(role, userId, newPrefs);
    notify(`Sidebar width reset to default (${DEFAULT_SIDEBAR_WIDTH}px)`);
  };

  // User Profile metadata
  const initials = (profile?.full_name || "SC")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isStudent = role === "student";
  const isAdmin = role === "admin";

  const subtitle = isStudent
    ? `${profile?.institution_id || "Student"} · Sem ${profile?.student_data?.semester || "6"}`
    : isAdmin
    ? "Executive Admin"
    : `${profile?.department || "Faculty"} · ${profile?.faculty_data?.designation || "Professor"}`;

  const handleProfileClick = () => {
    if (isStudent) {
      onTabChange("profile");
    } else if (isAdmin) {
      onTabChange("admin_profile");
    } else {
      onTabChange("faculty_profile");
    }
    if (mobileOpen && onMobileClose) onMobileClose();
  };

  // Filter items if searching
  const isSearching = searchQuery.trim().length > 0;
  const filteredCategories = isSearching
    ? categories
        .map((cat) => ({
          ...cat,
          items: cat.items.filter(
            (item) =>
              item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
              item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
              item.description.toLowerCase().includes(searchQuery.toLowerCase())
          ),
        }))
        .filter((cat) => cat.items.length > 0)
    : categories;

  // Tooltip handler for collapsed state
  const handleMouseEnterItem = (e: React.MouseEvent<HTMLElement>, item: NavItemConfig) => {
    if (prefs.isCollapsed && !mobileOpen) {
      const rect = e.currentTarget.getBoundingClientRect();
      const dynamicBadge = getDynamicBadgeValue(item, role);
      setCollapsedTooltip({
        label: item.label,
        category: item.category,
        shortcut: item.shortcut,
        badge: dynamicBadge?.label,
        top: rect.top,
      });
    }
  };

  const handleMouseLeaveItem = () => {
    setCollapsedTooltip(null);
  };

  // Highlight matching text in search
  const highlightMatch = (text: string, query: string) => {
    if (!query) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + query.length);
    const after = text.slice(idx + query.length);
    return (
      <>
        {before}
        <span className="bg-emerald-500/30 text-emerald-300 font-black rounded px-0.5">{match}</span>
        {after}
      </>
    );
  };

  // Layout Density & Spacing Variables
  const isDense = prefs.density === "dense";
  const isCompact = prefs.density === "compact";

  const effectiveWidth = prefs.isCollapsed && !mobileOpen ? COLLAPSED_SIDEBAR_WIDTH : sidebarWidth;

  const sidebarPaddingClass = prefs.isCollapsed && !mobileOpen
    ? "p-2"
    : isDense
    ? "p-2.5"
    : isCompact
    ? "p-3"
    : "p-3.5";

  const itemPaddingClass = isDense
    ? "px-2 py-1 text-[11px]"
    : isCompact
    ? "px-2.5 py-1.5 text-[11.5px]"
    : "px-3 py-2 text-xs";

  const itemIconClass = isDense || isCompact ? "w-3.5 h-3.5" : "w-4 h-4";
  const itemGapClass = isDense ? "space-x-2" : "space-x-2.5";
  const itemSpacingClass = isDense ? "space-y-0.5" : isCompact ? "space-y-0.5" : "space-y-1";
  const categoryHeaderClass = isDense
    ? "px-2 py-0.5 text-[10px]"
    : isCompact
    ? "px-2.5 py-1 text-[10.5px]"
    : "px-2.5 py-1 text-[11px]";

  if (!profile) return null;

  const sidebarContent = (
    <aside
      className={`h-full border-r backdrop-blur-2xl flex flex-col justify-between select-none shadow-2xl relative z-30 shrink-0 overflow-hidden ${
        isDragging
          ? "transition-none select-none cursor-col-resize"
          : "transition-[width,min-width,max-width,padding] duration-200 ease-out"
      } ${sidebarPaddingClass}`}
      style={{
        width: mobileOpen ? undefined : `${effectiveWidth}px`,
        minWidth: mobileOpen ? undefined : `${effectiveWidth}px`,
        maxWidth: mobileOpen ? undefined : `${effectiveWidth}px`,
        backgroundColor: "var(--theme-sidebar-bg)",
        borderColor: "var(--theme-border)",
      }}
    >
      {/* Top Header & Logo */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between px-1.5 py-1">
          <div
            onClick={() => onTabChange(isAdmin ? "admin_dashboard" : isStudent ? "overview" : "faculty_dashboard")}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-white shadow-lg bg-gradient-to-tr from-emerald-600 via-teal-600 to-cyan-600 shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-200">
              SC
            </div>
            {(!prefs.isCollapsed || mobileOpen) && (
              <div className="min-w-0">
                <span className={`text-base font-bold tracking-tight block ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  Smart Campus
                </span>
                <span
                  className={`text-[9.5px] font-mono tracking-wider uppercase font-semibold ${
                    isStudent ? "text-cyan-400" : isAdmin ? "text-purple-400" : "text-emerald-400"
                  }`}
                >
                  {isStudent ? "STUDENT PORTAL" : isAdmin ? "ADMINISTRATION" : "FACULTY / MENTOR ERP"}
                </span>
              </div>
            )}
          </div>

          {/* Mobile close button */}
          {mobileOpen && (
            <button
              onClick={onMobileClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          {/* Desktop collapse toggle */}
          {!mobileOpen && (
            <button
              onClick={handleToggleCollapse}
              className={`p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors hidden lg:block ${
                prefs.isCollapsed ? "mx-auto mt-2" : ""
              }`}
              title={prefs.isCollapsed ? "Expand sidebar (Ctrl + B)" : "Collapse sidebar"}
            >
              {prefs.isCollapsed ? (
                <PanelLeftOpen className="w-4 h-4 text-emerald-400" />
              ) : (
                <PanelLeftClose className="w-4 h-4 text-slate-400 hover:text-white" />
              )}
            </button>
          )}
        </div>

        {/* Search Bar / Quick Command Palette Trigger */}
        {(!prefs.isCollapsed || mobileOpen) ? (
          <div className="relative px-1">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter navigation..."
                className={`w-full pl-8 pr-14 py-1.5 text-xs rounded-xl border placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all ${
                  isDarkMode
                    ? "bg-[#172438] text-slate-200 border-[#29394F] focus:border-emerald-500/40"
                    : "bg-slate-100 text-slate-800 border-slate-200 focus:border-emerald-500/40"
                }`}
              />
              {searchQuery ? (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 p-0.5 text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={() => setIsCmdOpen(true)}
                  className="absolute right-2 px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-400 border border-slate-700/60 bg-slate-800/60 hover:text-white"
                  title="Command Palette (Ctrl + K)"
                >
                  ⌘K
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex justify-center px-1">
            <button
              onClick={() => setIsCmdOpen(true)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 border border-slate-800 transition-colors"
              title="Quick Search (Ctrl + K)"
            >
              <Search className="w-4 h-4 text-emerald-400" />
            </button>
          </div>
        )}

        {/* Scrollable Navigation Items */}
        <div className="overflow-y-auto overflow-x-hidden max-h-[calc(100vh-270px)] pr-1 space-y-4 custom-scrollbar">
          {/* FAVORITES & QUICK ACCESS SECTION */}
          {prefs.showFavorites && prefs.favorites.length > 0 && !isSearching && (
            <div className="space-y-1">
              {(!prefs.isCollapsed || mobileOpen) && (
                <div className="flex items-center justify-between px-2.5 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
                  <div className="flex items-center space-x-1.5 text-amber-400">
                    <Star className="w-3 h-3 fill-amber-400/30" />
                    <span>Quick Access</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">{prefs.favorites.length}</span>
                </div>
              )}

              <div className={itemSpacingClass}>
                {prefs.favorites.map((favId) => {
                  const item = allItems.find((i) => i.id === favId);
                  if (!item) return null;
                  const isActive = activeTab === item.id;
                  const Icon = item.icon;
                  const dynamicBadge = getDynamicBadgeValue(item, role);

                  return (
                    <div
                      key={`fav-${item.id}`}
                      className="group relative flex items-center"
                      onMouseEnter={(e) => handleMouseEnterItem(e, item)}
                      onMouseLeave={handleMouseLeaveItem}
                    >
                      <button
                        onClick={() => {
                          onTabChange(item.id);
                          if (mobileOpen && onMobileClose) onMobileClose();
                        }}
                        onContextMenu={(e) =>
                          openContextMenu(e, {
                            type: "sidebar",
                            tabId: item.id,
                            tabLabel: item.label,
                          })
                        }
                        className={`w-full flex items-center justify-between rounded-xl font-semibold transition-all duration-150 text-left relative ${itemPaddingClass} ${
                          isActive
                            ? isDarkMode
                              ? "bg-gradient-to-r from-emerald-500/20 via-emerald-500/10 to-transparent text-emerald-300 font-bold border border-emerald-500/35 shadow-[0_0_14px_rgba(16,185,129,0.18)]"
                              : "bg-emerald-50 text-emerald-800 font-bold border border-emerald-300 shadow-sm"
                            : isDarkMode
                            ? "text-slate-300 hover:bg-emerald-950/20 hover:text-emerald-200 hover:border-emerald-500/20 border border-transparent"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent"
                        } ${prefs.isCollapsed && !mobileOpen ? "justify-center px-0 py-2.5" : ""}`}
                      >
                        {/* Active emerald left accent bar */}
                        {isActive && (
                          <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.85)]" />
                        )}

                        <div className={`flex items-center ${itemGapClass} min-w-0`}>
                          <Icon
                            className={`shrink-0 transition-transform duration-200 group-hover:scale-110 ${itemIconClass} ${
                              isActive ? "text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.6)]" : "text-slate-400 group-hover:text-emerald-400"
                            }`}
                          />
                          {(!prefs.isCollapsed || mobileOpen) && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </div>

                        {(!prefs.isCollapsed || mobileOpen) && (
                          <div className="flex items-center space-x-1.5 shrink-0 ml-1">
                            {dynamicBadge && (
                              <span
                                className={`text-[9.5px] px-1.5 py-0.5 rounded font-mono font-bold border ${
                                  dynamicBadge.color === "rose"
                                    ? isDarkMode
                                      ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                                      : "bg-rose-100 text-rose-700 border-rose-300"
                                    : dynamicBadge.color === "amber"
                                    ? isDarkMode
                                      ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                                      : "bg-amber-100 text-amber-700 border-amber-300"
                                    : isDarkMode
                                    ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                    : "bg-emerald-100 text-emerald-700 border-emerald-300"
                                }`}
                              >
                                {dynamicBadge.label}
                              </span>
                            )}
                            <button
                              onClick={(e) => handleToggleFavorite(item.id, e)}
                              className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-amber-400 transition-opacity"
                              title="Unpin Favorite"
                            >
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            </button>
                          </div>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* RECENTLY VISITED MODULES SECTION */}
          {prefs.showRecent && prefs.recentlyVisited.length > 0 && !isSearching && (!prefs.isCollapsed || mobileOpen) && (
            <div className="space-y-1">
              <div className="flex items-center justify-between px-2.5 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
                <div className="flex items-center space-x-1.5 text-cyan-400">
                  <Clock className="w-3 h-3" />
                  <span>Recently Visited</span>
                </div>
                <button
                  onClick={handleClearRecent}
                  className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
                  title="Clear history"
                >
                  Clear
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 px-2">
                {prefs.recentlyVisited.slice(0, 4).map((recId) => {
                  const item = allItems.find((i) => i.id === recId);
                  if (!item) return null;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={`recent-${item.id}`}
                      onClick={() => {
                        onTabChange(item.id);
                        if (mobileOpen && onMobileClose) onMobileClose();
                      }}
                      onContextMenu={(e) =>
                        openContextMenu(e, {
                          type: "sidebar",
                          tabId: item.id,
                          tabLabel: item.label,
                        })
                      }
                      className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition-all max-w-[130px] inline-flex items-center gap-1 min-w-0 ${
                        isActive
                          ? isDarkMode
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-semibold shadow-sm"
                            : "bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold shadow-sm"
                          : isDarkMode
                          ? "bg-[#172438] text-slate-300 hover:text-white border-[#29394F] hover:border-emerald-500/30"
                          : "bg-slate-100 text-slate-700 hover:text-slate-900 border-slate-200 hover:border-slate-300"
                      }`}
                      title={item.label}
                    >
                      <span className="truncate block">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* CATEGORIZED NAVIGATION ACCORDION */}
          {filteredCategories.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500 space-y-2">
              <Search className="w-5 h-5 mx-auto text-slate-600" />
              <p>No modules match "{searchQuery}"</p>
              <button
                onClick={() => setSearchQuery("")}
                className="text-emerald-400 hover:underline font-semibold"
              >
                Clear Search Filter
              </button>
            </div>
          ) : (
            filteredCategories.map((category) => {
              const isExpanded = prefs.expandedCategories.includes(category.id) || isSearching;

              return (
                <div key={category.id} className="space-y-1">
                  {/* Category Header */}
                  {(!prefs.isCollapsed || mobileOpen) ? (
                    <button
                      onClick={() => toggleCategory(category.id)}
                      className={`w-full flex items-center justify-between font-bold text-slate-400 hover:text-slate-200 transition-colors group ${categoryHeaderClass}`}
                    >
                      <div className="flex items-center space-x-1.5 uppercase tracking-wider">
                        <span>{category.name}</span>
                        <span className="text-[9.5px] font-mono text-slate-500 font-normal">
                          ({category.items.length})
                        </span>
                      </div>
                      <ChevronRight
                        className={`w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 transition-transform duration-200 ${
                          isExpanded ? "rotate-90 text-emerald-400" : ""
                        }`}
                      />
                    </button>
                  ) : (
                    /* Divider line when collapsed */
                    <div className="w-full border-t border-slate-800/80 my-2" />
                  )}

                  {/* Category Items */}
                  {(isExpanded || prefs.isCollapsed) && (
                    <div className={itemSpacingClass}>
                      {category.items.map((item) => {
                        const isActive = activeTab === item.id;
                        const Icon = item.icon;
                        const dynamicBadge = getDynamicBadgeValue(item, role);
                        const isFav = prefs.favorites.includes(item.id);

                        return (
                          <div
                            key={item.id}
                            className="group relative flex items-center"
                            onMouseEnter={(e) => handleMouseEnterItem(e, item)}
                            onMouseLeave={handleMouseLeaveItem}
                          >
                            <button
                              onClick={() => {
                                onTabChange(item.id);
                                if (mobileOpen && onMobileClose) onMobileClose();
                              }}
                              onContextMenu={(e) =>
                                openContextMenu(e, {
                                  type: "sidebar",
                                  tabId: item.id,
                                  tabLabel: item.label,
                                })
                              }
                              className={`w-full flex items-center justify-between rounded-xl font-semibold transition-all duration-150 text-left relative ${itemPaddingClass} ${
                                isActive
                                  ? isDarkMode
                                    ? "bg-gradient-to-r from-emerald-500/20 via-emerald-500/10 to-transparent text-emerald-300 font-bold border border-emerald-500/35 shadow-[0_0_14px_rgba(16,185,129,0.18)]"
                                    : "bg-emerald-50 text-emerald-800 font-bold border border-emerald-300 shadow-sm"
                                  : isDarkMode
                                  ? "text-slate-300 hover:bg-emerald-950/20 hover:text-emerald-200 hover:border-emerald-500/20 border border-transparent"
                                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent"
                              } ${prefs.isCollapsed && !mobileOpen ? "justify-center px-0 py-2.5" : ""}`}
                            >
                              {/* Active emerald left accent bar */}
                              {isActive && (
                                <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.85)]" />
                              )}

                              <div className={`flex items-center ${itemGapClass} min-w-0`}>
                                <Icon
                                  className={`shrink-0 transition-transform duration-200 group-hover:scale-110 ${itemIconClass} ${
                                    isActive ? "text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.6)]" : "text-slate-400 group-hover:text-emerald-400"
                                  }`}
                                />
                                {(!prefs.isCollapsed || mobileOpen) && (
                                  <span className="truncate">
                                    {isSearching ? highlightMatch(item.label, searchQuery) : item.label}
                                  </span>
                                )}
                              </div>

                              {(!prefs.isCollapsed || mobileOpen) && (
                                <div className="flex items-center space-x-1.5 shrink-0 ml-1">
                                  {dynamicBadge && (
                                    <span
                                      className={`text-[9.5px] px-1.5 py-0.5 rounded font-mono font-bold border ${
                                        dynamicBadge.color === "rose"
                                          ? isDarkMode
                                            ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                                            : "bg-rose-100 text-rose-700 border-rose-300"
                                          : dynamicBadge.color === "amber"
                                          ? isDarkMode
                                            ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                                            : "bg-amber-100 text-amber-700 border-amber-300"
                                          : dynamicBadge.color === "purple"
                                          ? isDarkMode
                                            ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                                            : "bg-purple-100 text-purple-700 border-purple-300"
                                          : isDarkMode
                                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                          : "bg-emerald-100 text-emerald-700 border-emerald-300"
                                      }`}
                                    >
                                      {dynamicBadge.label}
                                    </span>
                                  )}

                                  {/* 3-dot Action Menu Trigger */}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActionMenuTab(actionMenuTab === item.id ? null : item.id);
                                    }}
                                    className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-white transition-opacity"
                                    title="Options"
                                  >
                                    <MoreVertical className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </button>

                            {/* 3-DOT QUICK ACTION POPUP */}
                            {actionMenuTab === item.id && (
                              <div
                                className="absolute right-2 top-8 z-50 w-44 p-1.5 rounded-xl border bg-slate-900/95 backdrop-blur-xl shadow-2xl border-slate-700 text-xs text-slate-200 animate-fade-in"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  onClick={(e) => handleToggleFavorite(item.id, e)}
                                  className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-800 text-left"
                                >
                                  <Star
                                    className={`w-3.5 h-3.5 ${
                                      isFav ? "fill-amber-400 text-amber-400" : "text-slate-400"
                                    }`}
                                  />
                                  <span>{isFav ? "Remove Favorite" : "Pin to Favorites"}</span>
                                </button>
                                <button
                                  onClick={() => {
                                    setActionMenuTab(null);
                                    setIsHelpOpen(true);
                                  }}
                                  className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-800 text-left"
                                >
                                  <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
                                  <span>View Module Info</span>
                                </button>
                                <button
                                  onClick={() => {
                                    handleOpenInNewTab(item.id);
                                    setActionMenuTab(null);
                                  }}
                                  className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-800 text-left"
                                >
                                  <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Open in New Tab</span>
                                </button>
                                <button
                                  onClick={() => {
                                    handleOpenInNewWindow(item.id);
                                    setActionMenuTab(null);
                                  }}
                                  className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-800 text-left"
                                >
                                  <FolderOpen className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Open in New Window</span>
                                </button>
                                <button
                                  onClick={() => {
                                    onTabChange(item.id);
                                    setActionMenuTab(null);
                                    if (mobileOpen && onMobileClose) onMobileClose();
                                  }}
                                  className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-800 text-left"
                                >
                                  <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Open Module</span>
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Profile Card & Bottom Utilities */}
      <div className="border-t pt-3 space-y-2.5" style={{ borderColor: "var(--theme-border)" }}>
        {(!prefs.isCollapsed || mobileOpen) ? (
          <>
            <div
              onClick={handleProfileClick}
              className={`flex items-center space-x-3 p-2 rounded-xl border cursor-pointer transition-all ${
                isDarkMode
                  ? "bg-slate-900/70 hover:bg-slate-800/80 border-slate-800"
                  : "bg-slate-50 hover:bg-white border-slate-200"
              }`}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shadow bg-gradient-to-tr from-emerald-600 to-cyan-600">
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`text-xs font-bold truncate ${isDarkMode ? "text-slate-100" : "text-slate-900"}`}>
                  {profile.full_name}
                </div>
                <div className={`text-[10px] truncate ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  {subtitle}
                </div>
              </div>
              <ChevronRight className={`w-3.5 h-3.5 ${isDarkMode ? "text-slate-500" : "text-slate-400"}`} />
            </div>

            <div className="flex items-center justify-between px-1">
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => notify("Synchronized with Campus ERP Cloud")}
                  className={`p-1.5 rounded-lg border transition-all ${
                    isDarkMode
                      ? "bg-slate-900/80 text-slate-300 hover:text-white border-slate-800"
                      : "bg-slate-100 text-slate-600 hover:text-slate-900 border-slate-200"
                  }`}
                  title="Sync Cloud"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsPrefsOpen(true)}
                  className={`p-1.5 rounded-lg border transition-all ${
                    isDarkMode
                      ? "bg-slate-900/80 text-slate-300 hover:text-white border-slate-800"
                      : "bg-slate-100 text-slate-600 hover:text-slate-900 border-slate-200"
                  }`}
                  title="Navigation Customization"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsHelpOpen(true)}
                  className={`p-1.5 rounded-lg border transition-all ${
                    isDarkMode
                      ? "bg-slate-900/80 text-slate-300 hover:text-white border-slate-800"
                      : "bg-slate-100 text-slate-600 hover:text-slate-900 border-slate-200"
                  }`}
                  title="Contextual Help"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={() => signOut().then(() => notify("Logged out from ERP"))}
                className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-semibold border border-rose-500/20 transition-all"
                title="Sign Out"
              >
                <LogOut className="w-3 h-3" />
                <span>Logout</span>
              </button>
            </div>
          </>
        ) : (
          /* Collapsed Bottom Icons */
          <div className="space-y-2 flex flex-col items-center">
            <div
              onClick={handleProfileClick}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white shadow cursor-pointer bg-gradient-to-tr from-emerald-600 to-cyan-600"
              title={`${profile.full_name} (${subtitle})`}
            >
              {initials}
            </div>
            <button
              onClick={() => setIsPrefsOpen(true)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80"
              title="Navigation Preferences"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            <button
              onClick={() => signOut().then(() => notify("Logged out from ERP"))}
              className="p-2 rounded-xl text-rose-400 hover:bg-rose-500/20"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Draggable Sidebar Resizer Handle (Phase 2) */}
      {!mobileOpen && !prefs.isCollapsed && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sidebar width"
          aria-valuenow={sidebarWidth}
          aria-valuemin={MIN_SIDEBAR_WIDTH}
          aria-valuemax={MAX_SIDEBAR_WIDTH}
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onDoubleClick={handleResetWidth}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              const w = Math.max(MIN_SIDEBAR_WIDTH, sidebarWidth - 10);
              setSidebarWidth(w);
              navPreferencesService.savePreferences(role, userId, { ...prefs, sidebarWidth: w });
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              const w = Math.min(MAX_SIDEBAR_WIDTH, sidebarWidth + 10);
              setSidebarWidth(w);
              navPreferencesService.savePreferences(role, userId, { ...prefs, sidebarWidth: w });
            } else if (e.key === "Home") {
              e.preventDefault();
              setSidebarWidth(MIN_SIDEBAR_WIDTH);
              navPreferencesService.savePreferences(role, userId, { ...prefs, sidebarWidth: MIN_SIDEBAR_WIDTH });
            } else if (e.key === "End") {
              e.preventDefault();
              setSidebarWidth(MAX_SIDEBAR_WIDTH);
              navPreferencesService.savePreferences(role, userId, { ...prefs, sidebarWidth: MAX_SIDEBAR_WIDTH });
            }
          }}
          title={`Drag to resize sidebar (${sidebarWidth}px) · Double-click to reset (${DEFAULT_SIDEBAR_WIDTH}px)`}
          className="absolute top-0 -right-2 bottom-0 w-4 cursor-col-resize z-40 flex items-center justify-center group touch-none select-none"
        >
          {/* Visual Boundary Line with Emerald Glow */}
          <div
            className={`w-1 h-full transition-all duration-150 rounded-full ${
              isDragging
                ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)] w-1.5"
                : "bg-transparent group-hover:bg-emerald-500/50 group-hover:shadow-[0_0_8px_rgba(16,185,129,0.5)]"
            }`}
          />

          {/* Gripper Indicator Pill */}
          <div
            className={`absolute top-1/2 -translate-y-1/2 w-4 h-9 rounded-full border flex items-center justify-center transition-all duration-150 opacity-0 group-hover:opacity-100 ${
              isDragging
                ? "!opacity-100 bg-emerald-500 text-black border-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.8)] scale-110"
                : "bg-slate-900/90 text-slate-400 border-emerald-500/40 hover:text-emerald-300 shadow-md"
            }`}
          >
            <GripVertical className="w-3 h-3" />
          </div>

          {/* Live Width Badge during Drag */}
          {isDragging && (
            <div className="absolute top-6 left-3 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-600 text-white shadow-lg pointer-events-none whitespace-nowrap z-50 animate-fade-in border border-emerald-400">
              {sidebarWidth}px
            </div>
          )}
        </div>
      )}

      {/* FLOATING HOVER TOOLTIP (FOR COLLAPSED MODE) */}
      {collapsedTooltip && (
        <div
          className="fixed left-[84px] z-50 px-3 py-2 rounded-xl border bg-slate-900/95 backdrop-blur-xl text-white shadow-2xl border-emerald-500/40 pointer-events-none animate-fade-in flex flex-col space-y-1 min-w-[140px]"
          style={{ top: `${collapsedTooltip.top}px` }}
        >
          <div className="flex items-center justify-between space-x-2">
            <span className="text-xs font-bold text-emerald-300 truncate">{collapsedTooltip.label}</span>
            {collapsedTooltip.badge && (
              <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {collapsedTooltip.badge}
              </span>
            )}
          </div>
          <div className="text-[10px] text-slate-400 flex items-center justify-between space-x-3">
            <span>{collapsedTooltip.category}</span>
            {collapsedTooltip.shortcut && (
              <span className="font-mono text-cyan-400">{collapsedTooltip.shortcut}</span>
            )}
          </div>
        </div>
      )}

      {/* Global Modals */}
      <CommandPalette
        role={role}
        isOpen={isCmdOpen}
        onClose={() => setIsCmdOpen(false)}
        onNavigate={(tab) => {
          onTabChange(tab);
          if (mobileOpen && onMobileClose) onMobileClose();
        }}
        recentTabs={prefs.recentlyVisited}
      />

      <ContextualHelpModal
        tabId={activeTab}
        role={role}
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        onNavigateTab={(tab) => {
          onTabChange(tab);
          if (mobileOpen && onMobileClose) onMobileClose();
        }}
      />

      <NavPreferencesModal
        role={role}
        userId={userId}
        preferences={prefs}
        isOpen={isPrefsOpen}
        onClose={() => setIsPrefsOpen(false)}
        onUpdatePreferences={(newPrefs) => setPrefs(newPrefs)}
      />
    </aside>
  );

  // If mobile drawer is active, wrap in fixed drawer with backdrop
  if (mobileOpen) {
    return (
      <div className="fixed inset-0 z-50 flex lg:hidden animate-fade-in">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
          onClick={onMobileClose}
        />
        {/* Sliding drawer */}
        <div className="relative z-10 h-full w-72 sm:w-80">
          {sidebarContent}
        </div>
      </div>
    );
  }

  return sidebarContent;
}
