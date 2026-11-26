import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  ArrowRight,
  Sparkles,
  Command,
  CornerDownLeft,
  Clock,
  Zap,
  Moon,
  Sun,
  Shield,
  Bot,
  RefreshCw,
  X,
  Users,
  UserCheck,
  Building2,
  Calendar,
  FileText,
  QrCode,
  GraduationCap,
  Award,
} from "lucide-react";
import type { TabId, Role } from "@/types";
import type { NavItemConfig } from "./types";
import { getAllNavItemsForRole } from "./navConfig";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { identityRegistryService } from "@/services/identityRegistryService";
import { academicCalendarService } from "@/services/academicCalendarService";
import type { StudentMasterRecord, FacultyMasterRecord, DepartmentMasterRecord } from "@/types/identityRegistry.types";
import type { AcademicCalendarEvent } from "@/types/academicCalendar.types";

interface CommandPaletteProps {
  role: Role;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tabId: TabId) => void;
  recentTabs?: TabId[];
}

type PaletteCategory = "all" | "students" | "faculty" | "calendar" | "departments" | "modules" | "actions";

export function CommandPalette({ role, isOpen, onClose, onNavigate, recentTabs = [] }: CommandPaletteProps) {
  const { isDarkMode, setTheme } = useTheme();
  const { notify } = useToast();

  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<PaletteCategory>("all");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allNavItems = getAllNavItemsForRole(role);

  // Global keyboard shortcut listener for Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          window.dispatchEvent(new Event("smartcampus_open_command_palette"));
        }
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setActiveCategory("all");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const cleanQ = query.trim().toLowerCase();

  // 1. Quick Administrative Actions
  const quickActions = [
    {
      id: "action_ai",
      label: "Ask AI Campus Assistant",
      category: "AI & Intelligence",
      icon: Sparkles,
      action: () => {
        window.dispatchEvent(new Event("unipulse_open_ai_chat"));
        onClose();
      },
    },
    {
      id: "action_verify_qr",
      label: "Open QR Identity Card Verifier",
      category: "Identity & Security",
      icon: QrCode,
      action: () => {
        onNavigate("admin_students");
        notify("Launching QR Security Verifier Console");
        onClose();
      },
    },
    {
      id: "action_new_student",
      label: "Enrol New Student Master Record",
      category: "University Management",
      icon: Users,
      action: () => {
        onNavigate("admin_students");
        notify("Redirecting to Student Master Enrolment desk");
        onClose();
      },
    },
    {
      id: "action_academic_calendar",
      label: "Open Master Academic Calendar (2026–2027)",
      category: "Academic Operations",
      icon: Calendar,
      action: () => {
        onNavigate("admin_calendar");
        onClose();
      },
    },
    {
      id: "action_theme_nature",
      label: "Switch Theme: Nature Dark (Forest Emerald)",
      category: "Personalization",
      icon: Moon,
      action: () => {
        setTheme("nature-dark");
        notify("Switched to Nature Campus Emerald Theme");
        onClose();
      },
    },
    {
      id: "action_theme_cyber",
      label: "Switch Theme: Cyber Midnight (Slate Dark)",
      category: "Personalization",
      icon: Moon,
      action: () => {
        setTheme("cyber-dark");
        notify("Switched to Cyber Midnight Theme");
        onClose();
      },
    },
    {
      id: "action_theme_tech",
      label: "Switch Theme: Tech Network (Daylight White)",
      category: "Personalization",
      icon: Sun,
      action: () => {
        setTheme("tech-light");
        notify("Switched to Tech Network Light Theme");
        onClose();
      },
    },
    {
      id: "action_sync",
      label: "Synchronize Cloud ERP Telemetry",
      category: "System",
      icon: RefreshCw,
      action: () => {
        notify("University ERP Telemetry fully synchronized");
        onClose();
      },
    },
  ];

  // 2. Query Live Identity Registry (Students, Faculty, Departments, Calendar)
  let foundStudents: StudentMasterRecord[] = [];
  let foundFaculty: FacultyMasterRecord[] = [];
  let foundDepts: DepartmentMasterRecord[] = [];
  let foundEvents: AcademicCalendarEvent[] = [];

  if (cleanQ.length >= 2 || activeCategory !== "all") {
    if (activeCategory === "all" || activeCategory === "students") {
      foundStudents = identityRegistryService.getStudents({ search: cleanQ, pageSize: 6 }).records;
    }
    if (activeCategory === "all" || activeCategory === "faculty") {
      foundFaculty = identityRegistryService.getFaculty({ search: cleanQ, pageSize: 6 }).records;
    }
    if (activeCategory === "all" || activeCategory === "departments") {
      foundDepts = identityRegistryService
        .getDepartments()
        .filter((d) => d.name.toLowerCase().includes(cleanQ) || d.code.toLowerCase().includes(cleanQ))
        .slice(0, 5);
    }
    if (activeCategory === "all" || activeCategory === "calendar") {
      foundEvents = academicCalendarService.getEvents({ search: cleanQ }).slice(0, 5);
    }
  }

  // 3. Navigation items
  const filteredNav =
    activeCategory === "all" || activeCategory === "modules"
      ? allNavItems
          .filter(
            (item) =>
              item.label.toLowerCase().includes(cleanQ) ||
              item.category.toLowerCase().includes(cleanQ) ||
              item.description?.toLowerCase().includes(cleanQ)
          )
          .slice(0, 8)
      : [];

  const filteredActions =
    activeCategory === "all" || activeCategory === "actions"
      ? quickActions.filter(
          (a) => a.label.toLowerCase().includes(cleanQ) || a.category.toLowerCase().includes(cleanQ)
        )
      : [];

  // Unified Result Object
  type OmniResult =
    | { type: "nav"; data: NavItemConfig }
    | { type: "action"; data: (typeof quickActions)[0] }
    | { type: "student"; data: StudentMasterRecord }
    | { type: "faculty"; data: FacultyMasterRecord }
    | { type: "department"; data: DepartmentMasterRecord }
    | { type: "event"; data: AcademicCalendarEvent };

  const combinedResults: OmniResult[] = [
    ...foundStudents.map((s) => ({ type: "student" as const, data: s })),
    ...foundFaculty.map((f) => ({ type: "faculty" as const, data: f })),
    ...foundEvents.map((e) => ({ type: "event" as const, data: e })),
    ...foundDepts.map((d) => ({ type: "department" as const, data: d })),
    ...filteredNav.map((item) => ({ type: "nav" as const, data: item })),
    ...filteredActions.map((act) => ({ type: "action" as const, data: act })),
  ];

  const handleSelect = (result: OmniResult) => {
    switch (result.type) {
      case "nav":
        onNavigate(result.data.id);
        onClose();
        break;
      case "action":
        result.data.action();
        break;
      case "student":
        onNavigate("admin_students");
        notify(`Opening student file for ${result.data.fullName} (${result.data.id})`);
        onClose();
        break;
      case "faculty":
        onNavigate("admin_faculty");
        notify(`Opening faculty credentials for ${result.data.fullName} (${result.data.id})`);
        onClose();
        break;
      case "department":
        onNavigate("admin_academics");
        notify(`Viewing Department of ${result.data.name}`);
        onClose();
        break;
      case "event":
        onNavigate("admin_calendar");
        notify(`Milestone: ${result.data.title}`);
        onClose();
        break;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (combinedResults.length || 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + combinedResults.length) % (combinedResults.length || 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (combinedResults[selectedIndex]) {
        handleSelect(combinedResults[selectedIndex]);
      }
    }
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.substring(0, idx)}
        <span className="text-cyan-400 font-bold bg-cyan-500/20 px-0.5 rounded">
          {text.substring(idx, idx + query.length)}
        </span>
        {text.substring(idx + query.length)}
      </>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:pt-16 bg-black/70 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-3xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b flex items-center space-x-3 bg-slate-950/60" style={{ borderColor: "var(--theme-border)" }}>
          <Search className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search 1,500 students, 1,000 faculty, 12 departments, calendar events, or commands..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <div className="flex items-center space-x-1.5 shrink-0">
            <kbd className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-mono font-bold text-slate-400 border border-slate-700">
              ESC
            </kbd>
            <button onClick={onClose} className="p-1 rounded text-slate-400 hover:text-slate-200">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-4 py-2 border-b flex items-center space-x-1.5 text-xs overflow-x-auto bg-slate-900/30" style={{ borderColor: "var(--theme-border)" }}>
          {[
            { id: "all", label: "All Items" },
            { id: "students", label: "Students (1.5k)" },
            { id: "faculty", label: "Faculty (1.0k)" },
            { id: "departments", label: "Departments (12)" },
            { id: "calendar", label: "Academic Calendar" },
            { id: "modules", label: "Modules" },
            { id: "actions", label: "Quick Actions" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id as PaletteCategory);
                setSelectedIndex(0);
              }}
              className={`px-3 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap transition ${
                activeCategory === cat.id
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results Container */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 min-h-[280px]">
          {combinedResults.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-xs space-y-2">
              <Command className="w-8 h-8 mx-auto text-slate-600 opacity-60" />
              <div>No results found for "{query}".</div>
              <div className="text-[11px] text-slate-600">
                Try searching by student name, roll number (e.g. 26CS001), faculty name, or department.
              </div>
            </div>
          ) : (
            combinedResults.map((result, idx) => {
              const isSelected = selectedIndex === idx;

              // 1. STUDENT RESULT
              if (result.type === "student") {
                const s = result.data;
                return (
                  <div
                    key={`std-${s.id}`}
                    onClick={() => handleSelect(result)}
                    className={`px-3.5 py-2.5 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${
                      isSelected
                        ? "bg-cyan-500/15 text-slate-100 border border-cyan-500/40 shadow-sm"
                        : "text-slate-300 hover:bg-slate-800/40 border border-transparent"
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <img
                        src={s.avatarUrl}
                        alt={s.fullName}
                        className="w-8 h-8 rounded-xl object-cover border border-cyan-500/30 shrink-0 bg-slate-800"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-black text-white truncate">
                            {highlightMatch(s.fullName, cleanQ)}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                            {highlightMatch(s.id, cleanQ)}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            Roll: {highlightMatch(s.rollNumber, cleanQ)}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {s.department} &bull; {s.course} (Sem {s.semester}-{s.section}) &bull; CGPA: {s.cgpa.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-emerald-400 border border-emerald-500/30">
                        {s.status}
                      </span>
                      {isSelected && <CornerDownLeft className="w-4 h-4 text-cyan-400" />}
                    </div>
                  </div>
                );
              }

              // 2. FACULTY RESULT
              if (result.type === "faculty") {
                const f = result.data;
                return (
                  <div
                    key={`fac-${f.id}`}
                    onClick={() => handleSelect(result)}
                    className={`px-3.5 py-2.5 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${
                      isSelected
                        ? "bg-indigo-500/15 text-slate-100 border border-indigo-500/40 shadow-sm"
                        : "text-slate-300 hover:bg-slate-800/40 border border-transparent"
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <img
                        src={f.avatarUrl}
                        alt={f.fullName}
                        className="w-8 h-8 rounded-xl object-cover border border-indigo-500/30 shrink-0 bg-slate-800"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-black text-white truncate">
                            {highlightMatch(f.fullName, cleanQ)}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
                            {f.id}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {f.designation} &bull; {f.department} &bull; Cabin: {f.cabin} &bull; {f.weeklyWorkloadHours}h/wk
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                        FACULTY
                      </span>
                      {isSelected && <CornerDownLeft className="w-4 h-4 text-indigo-400" />}
                    </div>
                  </div>
                );
              }

              // 3. DEPARTMENT RESULT
              if (result.type === "department") {
                const d = result.data;
                return (
                  <div
                    key={`dept-${d.id}`}
                    onClick={() => handleSelect(result)}
                    className={`px-3.5 py-2.5 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${
                      isSelected
                        ? "bg-emerald-500/15 text-slate-100 border border-emerald-500/40 shadow-sm"
                        : "text-slate-300 hover:bg-slate-800/40 border border-transparent"
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-black text-white truncate">
                            Department of {highlightMatch(d.name, cleanQ)}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                            {d.code}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          HOD: {d.hodName} &bull; {d.totalStudents} Students &bull; {d.totalFaculty} Faculty (Ratio: {(d.totalStudents / (d.totalFaculty || 1)).toFixed(1)}:1)
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        DEPT
                      </span>
                      {isSelected && <CornerDownLeft className="w-4 h-4 text-emerald-400" />}
                    </div>
                  </div>
                );
              }

              // 4. CALENDAR EVENT RESULT
              if (result.type === "event") {
                const ev = result.data;
                return (
                  <div
                    key={`ev-${ev.id}`}
                    onClick={() => handleSelect(result)}
                    className={`px-3.5 py-2.5 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${
                      isSelected
                        ? "bg-purple-500/15 text-slate-100 border border-purple-500/40 shadow-sm"
                        : "text-slate-300 hover:bg-slate-800/40 border border-transparent"
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0 border border-purple-500/30">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-black text-white truncate">
                            {highlightMatch(ev.title, cleanQ)}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
                            {ev.category}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {ev.startDate} to {ev.endDate} &bull; Venue: {ev.location} &bull; Target: {ev.targetAudience}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                        CALENDAR
                      </span>
                      {isSelected && <CornerDownLeft className="w-4 h-4 text-purple-400" />}
                    </div>
                  </div>
                );
              }

              // 5. NAV ITEM RESULT
              if (result.type === "nav") {
                const item = result.data;
                const Icon = item.icon;
                return (
                  <div
                    key={`nav-${item.id}`}
                    onClick={() => handleSelect(result)}
                    className={`px-3.5 py-2.5 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${
                      isSelected
                        ? "bg-cyan-500/15 text-slate-100 border border-cyan-500/40 shadow-sm"
                        : "text-slate-300 hover:bg-slate-800/40 border border-transparent"
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-slate-800 text-cyan-400 flex items-center justify-center shrink-0 border border-slate-700">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-200 truncate">
                          {highlightMatch(item.label, cleanQ)}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">{item.description}</div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800/80 text-slate-400">
                        {item.category}
                      </span>
                      {isSelected && <CornerDownLeft className="w-4 h-4 text-cyan-400" />}
                    </div>
                  </div>
                );
              }

              // 6. ACTION RESULT
              const act = result.data;
              const Icon = act.icon;
              return (
                <div
                  key={`act-${act.id}`}
                  onClick={() => handleSelect(result)}
                  className={`px-3.5 py-2.5 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${
                    isSelected
                      ? "bg-cyan-500/15 text-slate-100 border border-cyan-500/40 shadow-sm"
                      : "text-slate-300 hover:bg-slate-800/40 border border-transparent"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0 border border-cyan-500/30">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-slate-200">{highlightMatch(act.label, cleanQ)}</div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                      {act.category}
                    </span>
                    {isSelected && <CornerDownLeft className="w-4 h-4 text-cyan-400" />}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div
          className="p-3 border-t text-[11px] text-slate-500 flex items-center justify-between font-mono bg-slate-950/80"
          style={{ borderColor: "var(--theme-border)" }}
        >
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400">↓</kbd>
              <span>to navigate</span>
            </span>
            <span className="flex items-center space-x-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400">↵</kbd>
              <span>to select</span>
            </span>
          </div>
          <div>Smart Campus ERP &bull; Universal Omni-Search</div>
        </div>
      </div>
    </div>
  );
}
