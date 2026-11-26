import React, { useState, useEffect } from "react";
import {
  Clock,
  Sparkles,
  Bell,
  Menu,
  SlidersHorizontal,
  HelpCircle,
  Search,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { Breadcrumbs } from "./Breadcrumbs";
import { NotificationCenter } from "./NotificationCenter";
import type { TabId } from "@/types";
import { adminErpService } from "@/services/adminErpService";
import { adminAdvancedErpService } from "@/services/adminAdvancedErpService";

interface SmartHeaderProps {
  title: string;
  subtitle: string;
  activeTab?: TabId;
  onTabChange?: (tab: TabId) => void;
  onToggleMobileSidebar?: () => void;
}

export function SmartHeader({
  title,
  subtitle,
  activeTab,
  onTabChange,
  onToggleMobileSidebar,
}: SmartHeaderProps) {
  const { profile, isDemoMode } = useAuth();
  const { isDarkMode } = useTheme();

  const role = profile?.role || "student";
  const defaultTab: TabId = role === "admin" ? "admin_dashboard" : role === "faculty" ? "faculty_dashboard" : "attendance";
  const currentTab = activeTab || defaultTab;

  const handleNavigate = (tab: TabId) => {
    if (onTabChange) {
      onTabChange(tab);
    } else {
      // Dispatch custom event if no direct handler provided
      window.dispatchEvent(new CustomEvent("smart_campus_navigate_tab", { detail: tab }));
    }
  };

  const [clock, setClock] = useState("");
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Live clock
  useEffect(() => {
    const update = () => {
      setClock(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  // Compute live unread alerts count
  useEffect(() => {
    if (!profile) return;
    let count = 0;
    if (profile.role === "admin") {
      const deficits = adminErpService.getAttendanceDeficitStudents();
      const workflows = adminAdvancedErpService.getWorkflowItems().filter((w) => w.status === "Pending");
      const leaves = adminErpService.getLeaves().filter((l) => l.status === "Pending");
      count = (deficits.length > 0 ? 1 : 0) + (workflows.length > 0 ? 1 : 0) + (leaves.length > 0 ? 1 : 0) + 1; // plus system notice
    } else if (profile.role === "faculty") {
      count = 2; // e.g. Timetable update & CIE evaluation deadline
    } else {
      count = 3; // e.g. Attendance alert, EduAssign assignment due, Library pass
    }
    setUnreadCount(count);
  }, [profile, currentTab]);

  return (
    <>
      <header
        className="h-16 border-b flex items-center justify-between px-4 sm:px-6 lg:px-8 backdrop-blur-xl sticky top-0 z-20 flex-shrink-0 shadow-sm transition-all duration-300 gap-3"
        style={{
          backgroundColor: "var(--theme-header-bg)",
          borderColor: "var(--theme-border)",
        }}
      >
        {/* Left Side: Mobile Menu Button & Breadcrumbs / Title */}
        <div className="flex items-center space-x-3 min-w-0">
          {onToggleMobileSidebar && (
            <button
              onClick={onToggleMobileSidebar}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 border border-slate-800 lg:hidden shrink-0"
              title="Open Navigation"
            >
              <Menu className="w-5 h-5 text-emerald-400" />
            </button>
          )}

          <div className="min-w-0 space-y-0.5">
            {/* Dynamic Breadcrumbs */}
            <div className="hidden sm:block">
              <Breadcrumbs
                activeTab={currentTab}
                role={role}
                onNavigateTab={handleNavigate}
              />
            </div>

            {/* Title & Subtitle */}
            <div className="flex items-baseline space-x-2">
              <h1
                className={`text-sm sm:text-base font-bold capitalize truncate ${
                  isDarkMode ? "text-slate-100" : "text-slate-900"
                }`}
              >
                {title}
              </h1>
              <p
                className={`hidden md:inline-block text-xs truncate max-w-md ${
                  isDarkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                — {subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
          {/* Global Command Palette Trigger Button */}
          <button
            onClick={() => window.dispatchEvent(new Event("smart_campus_open_cmd"))}
            className={`hidden md:flex items-center space-x-2 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-all ${
              isDarkMode
                ? "bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700"
                : "bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900"
            }`}
            title="Command Palette (Ctrl + K)"
          >
            <Search className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px]">Quick Jump</span>
            <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono border border-slate-700/60 bg-slate-800/60 text-slate-400">
              Ctrl K
            </kbd>
          </button>

          {/* Prominent Theme Switcher */}
          <ThemeSwitcher compact={true} />

          {/* AI Copilot Trigger */}
          <button
            onClick={() => window.dispatchEvent(new Event("unipulse_open_ai_chat"))}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition shadow-sm bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-500/30 text-cyan-400"
            title="Ask UniPulse AI Copilot"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">AI Copilot</span>
          </button>

          {/* Notification Center Trigger */}
          <button
            onClick={() => setIsNotifOpen(true)}
            className={`relative p-2 rounded-xl border transition-all ${
              isDarkMode
                ? "bg-slate-900/80 text-slate-300 hover:text-white border-slate-800"
                : "bg-slate-100 text-slate-600 hover:text-slate-900 border-slate-200"
            }`}
            title="Notification Center"
          >
            <Bell className="w-4 h-4 text-slate-300" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-lg shadow-rose-500/40 animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Navigation Preferences Trigger */}
          <button
            onClick={() => window.dispatchEvent(new Event("smart_campus_open_nav_prefs"))}
            className={`hidden sm:flex p-2 rounded-xl border transition-all ${
              isDarkMode
                ? "bg-slate-900/80 text-slate-300 hover:text-white border-slate-800"
                : "bg-slate-100 text-slate-600 hover:text-slate-900 border-slate-200"
            }`}
            title="Customize Navigation"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 hover:text-white" />
          </button>

          {/* Contextual Help Trigger */}
          <button
            onClick={() => window.dispatchEvent(new Event("smart_campus_open_help"))}
            className={`hidden sm:flex p-2 rounded-xl border transition-all ${
              isDarkMode
                ? "bg-slate-900/80 text-slate-300 hover:text-white border-slate-800"
                : "bg-slate-100 text-slate-600 hover:text-slate-900 border-slate-200"
            }`}
            title="Module Help & Shortcuts"
          >
            <HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-white" />
          </button>

          {/* Cloud Active / Demo Status */}
          {isDemoMode ? (
            <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-500 text-xs font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span>Demo</span>
            </div>
          ) : (
            <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Cloud</span>
            </div>
          )}

          {/* Live Clock */}
          <div
            className={`hidden xl:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-mono ${
              isDarkMode
                ? "bg-slate-900/80 border-slate-800 text-slate-300"
                : "bg-slate-100 border-slate-200 text-slate-600"
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>{clock}</span>
          </div>
        </div>
      </header>

      {/* Slide-over Notification Center */}
      <NotificationCenter
        role={role}
        isOpen={isNotifOpen}
        onClose={() => setIsNotifOpen(false)}
        onNavigate={(tab) => {
          handleNavigate(tab);
          setIsNotifOpen(false);
        }}
      />
    </>
  );
}
