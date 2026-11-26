import React, { useState, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Filter,
  Download,
  Printer,
  Clock,
  MapPin,
  Users,
  Building2,
  AlertTriangle,
  X,
  CheckCircle2,
  List,
  Grid3X3,
  Columns,
  CalendarDays,
  Sparkles,
  Eye,
  Edit3,
  Trash2,
} from "lucide-react";
import {
  academicCalendarService,
  CATEGORY_META,
} from "@/services/academicCalendarService";
import type {
  AcademicCalendarEvent,
  CalendarEventCategory,
  EventTargetAudience,
  EventStatus,
} from "@/types/academicCalendar.types";
import { useToast } from "@/context/ToastContext";
import { AcademicYearConfigModal } from "./AcademicYearConfigModal";

interface InteractiveAcademicCalendarProps {
  role?: "admin" | "faculty" | "student";
  initialView?: "month" | "week" | "day" | "year" | "agenda";
}

export function InteractiveAcademicCalendar({
  role = "admin",
  initialView = "month",
}: InteractiveAcademicCalendarProps) {
  const { notify } = useToast();

  const [currentDate, setCurrentDate] = useState(new Date(2027, 2, 1)); // March 2027 by default to show rich active semester
  const [calendarView, setCalendarView] = useState<"month" | "week" | "day" | "year" | "agenda">(initialView);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<CalendarEventCategory | "ALL">("ALL");
  const [selectedAudience, setSelectedAudience] = useState<EventTargetAudience | "ALL">("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  // Modals
  const [selectedEvent, setSelectedEvent] = useState<AcademicCalendarEvent | null>(null);
  const [isEventDetailsOpen, setIsEventDetailsOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isYearConfigOpen, setIsYearConfigOpen] = useState(false);
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);

  // Create / Edit form
  const [formData, setFormData] = useState<Partial<AcademicCalendarEvent>>({
    title: "",
    description: "",
    category: "Academic Activities",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    startTime: "09:30",
    endTime: "16:30",
    location: "Main Auditorium",
    organizer: "Academic Affairs",
    targetAudience: "Entire University",
    department: "All",
    notificationSettings: {
      remind1DayBefore: true,
      remind3DaysBefore: true,
      remind7DaysBefore: false,
    },
    eventStatus: "Scheduled",
    isPublished: true,
  });

  // Current year & month
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  // Load events
  const allEvents = useMemo(() => {
    return academicCalendarService.getEvents({
      category: selectedCategory,
      targetAudience: selectedAudience,
      search: searchTerm,
      role,
    });
  }, [selectedCategory, selectedAudience, searchTerm, role]);

  // Month navigation helpers
  const handlePrev = () => {
    if (calendarView === "month") {
      setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    } else if (calendarView === "week") {
      const d = new Date(currentDate);
      d.setDate(d.getDate() - 7);
      setCurrentDate(d);
    } else if (calendarView === "day") {
      const d = new Date(currentDate);
      d.setDate(d.getDate() - 1);
      setCurrentDate(d);
    } else if (calendarView === "year") {
      setCurrentDate(new Date(currentYear - 1, 0, 1));
    }
  };

  const handleNext = () => {
    if (calendarView === "month") {
      setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
    } else if (calendarView === "week") {
      const d = new Date(currentDate);
      d.setDate(d.getDate() + 7);
      setCurrentDate(d);
    } else if (calendarView === "day") {
      const d = new Date(currentDate);
      d.setDate(d.getDate() + 1);
      setCurrentDate(d);
    } else if (calendarView === "year") {
      setCurrentDate(new Date(currentYear + 1, 0, 1));
    }
  };

  const handleToday = () => {
    setCurrentDate(new Date(2027, 2, 1));
  };

  // Month Grid Calculation
  const monthDays = useMemo(() => {
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sunday
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const days: Array<{ date: Date; dateStr: string; isCurrentMonth: boolean }> = [];

    // Prev month padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - 1, daysInPrevMonth - i);
      days.push({
        date: d,
        dateStr: d.toISOString().split("T")[0],
        isCurrentMonth: false,
      });
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(currentYear, currentMonth, day);
      days.push({
        date: d,
        dateStr: d.toISOString().split("T")[0],
        isCurrentMonth: true,
      });
    }

    // Next month padding to fill 35 or 42 cells
    const remaining = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(currentYear, currentMonth + 1, i);
      days.push({
        date: d,
        dateStr: d.toISOString().split("T")[0],
        isCurrentMonth: false,
      });
    }

    return days;
  }, [currentYear, currentMonth]);

  // Create Event Handler
  const handleSaveEvent = () => {
    if (!formData.title || !formData.startDate) {
      notify("Please provide event title and start date.");
      return;
    }

    const { event, conflictWarning } = academicCalendarService.createEvent(formData as any);
    if (conflictWarning) {
      setConflictWarning(conflictWarning);
      notify(`Event created with scheduling alert: ${conflictWarning}`);
    } else {
      notify(`Event '${event.title}' successfully scheduled.`);
      setIsCreateModalOpen(false);
    }
  };

  // Delete Event Handler
  const handleDeleteEvent = (id: string) => {
    academicCalendarService.deleteEvent(id);
    notify("Event deleted from Academic Calendar.");
    setIsEventDetailsOpen(false);
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ["Event ID", "Title", "Category", "Start Date", "End Date", "Location", "Audience", "Status"];
    const rows = allEvents.map((e) => [
      e.id,
      `"${e.title.replace(/"/g, '""')}"`,
      e.category,
      e.startDate,
      e.endDate,
      `"${e.location.replace(/"/g, '""')}"`,
      e.targetAudience,
      e.eventStatus,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SmartCampus_Academic_Calendar_${currentYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify("Academic Calendar exported to CSV successfully.");
  };

  // Export to iCalendar standard RFC 5545 (.ics)
  const handleExportICS = () => {
    const formatDate = (dStr: string) => dStr.replace(/-/g, "");
    const nowStr = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    let ics = "BEGIN:VCALENDAR\r\n";
    ics += "VERSION:2.0\r\n";
    ics += "PRODID:-//Smart Campus University//Academic Calendar 2026-2027//EN\r\n";
    ics += "CALSCALE:GREGORIAN\r\n";
    ics += "METHOD:PUBLISH\r\n";
    ics += "X-WR-CALNAME:Smart Campus Academic Calendar 2026-2027\r\n";
    ics += "X-WR-TIMEZONE:Asia/Kolkata\r\n";

    allEvents.forEach((ev) => {
      ics += "BEGIN:VEVENT\r\n";
      ics += `UID:${ev.id}@smartcampus.edu\r\n`;
      ics += `DTSTAMP:${nowStr}\r\n`;
      ics += `DTSTART;VALUE=DATE:${formatDate(ev.startDate)}\r\n`;
      ics += `DTEND;VALUE=DATE:${formatDate(ev.endDate)}\r\n`;
      ics += `SUMMARY:${ev.title.replace(/[,;]/g, " ")}\r\n`;
      ics += `DESCRIPTION:${(ev.description || ev.category).replace(/[,;]/g, " ")}\r\n`;
      ics += `LOCATION:${(ev.location || "Smart Campus").replace(/[,;]/g, " ")}\r\n`;
      ics += `CATEGORIES:${ev.category}\r\n`;
      ics += `STATUS:${ev.eventStatus === "Cancelled" ? "CANCELLED" : "CONFIRMED"}\r\n`;
      ics += "END:VEVENT\r\n";
    });

    ics += "END:VCALENDAR\r\n";

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `smart_campus_academic_calendar_${currentYear}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify("Academic Calendar (.ics) exported! Ready to sync with Google, Apple, or Outlook Calendar.");
  };

  const monthName = currentDate.toLocaleString("default", { month: "long" });

  // Upcoming countdown milestones (next 3 major events)
  const upcomingMilestones = [...allEvents]
    .filter((e) => e.eventStatus !== "Cancelled")
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Live Upcoming Institutional Countdown Ticker */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {upcomingMilestones.map((ev) => {
          const catMeta = CATEGORY_META[ev.category];
          const daysLeft = Math.ceil(
            (new Date(ev.startDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
          );
          const badgeText =
            daysLeft < 0 ? "Past Milestone" : daysLeft === 0 ? "Starts Today" : `Starts in ${daysLeft}d`;

          return (
            <div
              key={ev.id}
              onClick={() => {
                setSelectedEvent(ev);
                setIsEventDetailsOpen(true);
              }}
              className="p-3 rounded-2xl border border-slate-800 bg-slate-900/60 hover:border-slate-700 transition cursor-pointer flex items-center justify-between space-x-3"
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <div
                  className="w-2 h-8 rounded-full shrink-0"
                  style={{ backgroundColor: catMeta?.badgeBg || "#10B981" }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{ev.title}</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">
                    {ev.startDate} &bull; {ev.location}
                  </div>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 ${
                  daysLeft <= 3 && daysLeft >= 0
                    ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse"
                    : "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                }`}
              >
                {badgeText}
              </span>
            </div>
          );
        })}
      </div>

      {/* Top Controls Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-800 bg-slate-900/50">
        {/* Navigation & Month Title */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1">
            <button
              onClick={handlePrev}
              className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
              title="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
              title="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={handleToday}
              className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-300 transition"
            >
              Today
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <CalendarIcon className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-extrabold text-white tracking-tight">
              {calendarView === "year" ? currentYear : `${monthName} ${currentYear}`}
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              ACADEMIC YEAR 2026–2027
            </span>
          </div>
        </div>

        {/* View Switchers & Admin Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* View Toggle */}
          <div className="flex items-center p-1 rounded-xl border border-slate-800 bg-slate-950/60 text-xs">
            {(["month", "week", "day", "year", "agenda"] as const).map((view) => (
              <button
                key={view}
                onClick={() => setCalendarView(view)}
                className={`px-2.5 py-1 rounded-lg capitalize font-medium transition ${
                  calendarView === view
                    ? "bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {view}
              </button>
            ))}
          </div>

          {/* Export & Print */}
          <button
            onClick={handleExportICS}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white transition"
            title="Sync with Google Calendar, Apple Calendar or Outlook (.ics)"
          >
            <CalendarIcon className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Export iCal (.ics)</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="p-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:text-white transition"
            title="Export Calendar CSV"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={() => window.print()}
            className="p-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:text-white transition"
            title="Print Calendar"
          >
            <Printer className="w-4 h-4" />
          </button>

          {/* Academic Year Settings (Admin only) */}
          {role === "admin" && (
            <button
              onClick={() => setIsYearConfigOpen(true)}
              className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white transition"
            >
              Academic Year Config
            </button>
          )}

          {/* Add Event (Admin & Faculty) */}
          {(role === "admin" || role === "faculty") && (
            <button
              onClick={() => {
                setFormData({
                  title: "",
                  description: "",
                  category: "Academic Activities",
                  startDate: new Date().toISOString().split("T")[0],
                  endDate: new Date().toISOString().split("T")[0],
                  startTime: "09:30",
                  endTime: "16:30",
                  location: "Central Examination Hall",
                  organizer: "Dean Academic Affairs",
                  targetAudience: "Entire University",
                  department: "All",
                  notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: false },
                  eventStatus: "Scheduled",
                  isPublished: true,
                });
                setConflictWarning(null);
                setIsCreateModalOpen(true);
              }}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Event</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar (Category pills & search) */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 p-3 rounded-2xl border border-slate-800 bg-slate-900/30">
        {/* Category Pills (Horizontal scrolling) */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto custom-scrollbar pb-1 md:pb-0">
          <button
            onClick={() => setSelectedCategory("ALL")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              selectedCategory === "ALL"
                ? "bg-slate-700 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            All Categories ({allEvents.length})
          </button>
          {Object.keys(CATEGORY_META).map((catName) => {
            const cat = catName as CalendarEventCategory;
            const meta = CATEGORY_META[cat];
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(isSelected ? "ALL" : cat)}
                className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs whitespace-nowrap transition ${
                  isSelected
                    ? `${meta.badgeBg} ${meta.badgeText} border ${meta.borderClass} font-bold`
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${meta.accentDot}`} />
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Search & Audience Filter */}
        <div className="flex items-center space-x-2 shrink-0 w-full md:w-auto">
          <div className="relative flex-1 md:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search events..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border bg-slate-900 border-slate-800 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <select
            value={selectedAudience}
            onChange={(e) => setSelectedAudience(e.target.value as any)}
            className="px-2.5 py-1.5 text-xs rounded-xl border bg-slate-900 border-slate-800 text-slate-300 focus:outline-none"
          >
            <option value="ALL">All Audiences</option>
            <option value="Entire University">Entire University</option>
            <option value="All Students">All Students</option>
            <option value="All Faculty">All Faculty</option>
          </select>
        </div>
      </div>

      {/* CALENDAR VIEWS */}

      {/* 1. MONTH VIEW */}
      {calendarView === "month" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden shadow-xl">
          {/* Days of Week Header */}
          <div className="grid grid-cols-7 border-b border-slate-800 text-center py-2.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-950/60">
            <div>Sunday</div>
            <div>Monday</div>
            <div>Tuesday</div>
            <div>Wednesday</div>
            <div>Thursday</div>
            <div>Friday</div>
            <div>Saturday</div>
          </div>

          {/* Date Grid */}
          <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-800/60 text-xs">
            {monthDays.map((dayItem, idx) => {
              const dayEvents = allEvents.filter((e) => {
                const s = new Date(e.startDate);
                const end = new Date(e.endDate);
                const d = dayItem.date;
                return d >= new Date(s.getFullYear(), s.getMonth(), s.getDate()) &&
                       d <= new Date(end.getFullYear(), end.getMonth(), end.getDate());
              });

              const isToday =
                dayItem.date.getDate() === 1 &&
                dayItem.date.getMonth() === 2 &&
                dayItem.date.getFullYear() === 2027;

              return (
                <div
                  key={idx}
                  onClick={() => {
                    if (role === "admin" || role === "faculty") {
                      setFormData({
                        ...formData,
                        startDate: dayItem.dateStr,
                        endDate: dayItem.dateStr,
                      });
                      setIsCreateModalOpen(true);
                    }
                  }}
                  className={`min-h-[110px] p-2 flex flex-col justify-between transition-colors cursor-pointer group ${
                    dayItem.isCurrentMonth
                      ? "bg-slate-900/30 hover:bg-slate-800/40"
                      : "bg-slate-950/40 opacity-40 hover:opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-mono font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                        isToday
                          ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30"
                          : dayItem.isCurrentMonth
                          ? "text-slate-200"
                          : "text-slate-500"
                      }`}
                    >
                      {dayItem.date.getDate()}
                    </span>
                    {dayEvents.length > 0 && (
                      <span className="text-[10px] font-mono text-slate-500">{dayEvents.length}</span>
                    )}
                  </div>

                  {/* Event Badges List */}
                  <div className="space-y-1 my-1 overflow-hidden">
                    {dayEvents.slice(0, 2).map((evt) => {
                      const meta = CATEGORY_META[evt.category] || CATEGORY_META["Academic Activities"];
                      return (
                        <div
                          key={evt.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEvent(evt);
                            setIsEventDetailsOpen(true);
                          }}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold truncate border transition ${meta.badgeBg} ${meta.badgeText} ${meta.borderClass} hover:brightness-125`}
                          title={`${evt.title} (${evt.category})`}
                        >
                          {evt.title}
                        </div>
                      );
                    })}
                    {dayEvents.length > 2 && (
                      <span className="text-[9.5px] text-cyan-400 font-mono pl-1 block">
                        +{dayEvents.length - 2} more...
                      </span>
                    )}
                  </div>

                  <div className="h-1" />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. AGENDA / LIST VIEW */}
      {calendarView === "agenda" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden divide-y divide-slate-800 shadow-xl">
          {allEvents.length === 0 ? (
            <div className="p-12 text-center text-slate-500 space-y-2">
              <CalendarIcon className="w-8 h-8 mx-auto text-slate-600" />
              <p>No academic events found matching the active filters.</p>
            </div>
          ) : (
            allEvents.map((evt) => {
              const meta = CATEGORY_META[evt.category] || CATEGORY_META["Academic Activities"];
              return (
                <div
                  key={evt.id}
                  onClick={() => {
                    setSelectedEvent(evt);
                    setIsEventDetailsOpen(true);
                  }}
                  className="p-4 hover:bg-slate-800/40 transition flex items-start justify-between cursor-pointer group"
                >
                  <div className="flex items-start space-x-3.5">
                    <div className="text-center shrink-0 w-14 p-2 rounded-xl border border-slate-800 bg-slate-950/60 font-mono">
                      <span className="text-[10px] uppercase text-slate-500 block">
                        {new Date(evt.startDate).toLocaleString("default", { month: "short" })}
                      </span>
                      <span className="text-lg font-black text-white block">
                        {new Date(evt.startDate).getDate()}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${meta.badgeBg} ${meta.badgeText} ${meta.borderClass}`}>
                          {evt.category}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">{evt.startDate} to {evt.endDate}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition">
                        {evt.title}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-1">{evt.description}</p>
                      <div className="flex items-center space-x-4 text-[11px] text-slate-400 pt-1 font-medium">
                        <span className="flex items-center space-x-1">
                          <Clock className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{evt.startTime} - {evt.endTime}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{evt.location}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Users className="w-3.5 h-3.5 text-purple-400" />
                          <span>{evt.targetAudience}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <span className="text-[10px] px-2 py-1 rounded font-mono font-bold bg-slate-800 text-slate-300">
                      {evt.eventStatus}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 3. YEARLY OVERVIEW */}
      {calendarView === "year" && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((mIdx) => {
            const mDate = new Date(currentYear, mIdx, 1);
            const mName = mDate.toLocaleString("default", { month: "short" });
            const mEvents = allEvents.filter((e) => {
              const s = new Date(e.startDate);
              return s.getMonth() === mIdx && s.getFullYear() === currentYear;
            });

            return (
              <div
                key={mIdx}
                onClick={() => {
                  setCurrentDate(new Date(currentYear, mIdx, 1));
                  setCalendarView("month");
                }}
                className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 hover:border-emerald-500/40 hover:bg-slate-900/70 transition cursor-pointer space-y-2 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white">{mName} {currentYear}</h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-bold">
                    {mEvents.length} events
                  </span>
                </div>

                <div className="space-y-1 overflow-hidden max-h-24">
                  {mEvents.slice(0, 3).map((e) => (
                    <div key={e.id} className="text-[10.5px] truncate text-slate-300">
                      • {e.title}
                    </div>
                  ))}
                  {mEvents.length > 3 && (
                    <span className="text-[10px] text-emerald-400 font-semibold block">
                      +{mEvents.length - 3} more...
                    </span>
                  )}
                </div>

                <span className="text-[10px] text-slate-500 hover:text-emerald-300">Click to open month grid →</span>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. WEEK & DAY VIEWS */}
      {(calendarView === "week" || calendarView === "day") && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white">
              {calendarView === "week" ? "Weekly Schedule Matrix" : `Daily Schedule for ${currentDate.toLocaleDateString()}`}
            </h3>
            <span className="text-xs text-slate-400 font-mono">08:00 AM – 06:00 PM Active Instructional Band</span>
          </div>

          <div className="space-y-3">
            {allEvents.slice(0, 5).map((evt) => {
              const meta = CATEGORY_META[evt.category] || CATEGORY_META["Academic Activities"];
              return (
                <div key={evt.id} className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between text-xs">
                  <div className="space-y-1">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${meta.badgeBg} ${meta.badgeText} ${meta.borderClass}`}>
                      {evt.category}
                    </span>
                    <h5 className="font-bold text-white text-sm">{evt.title}</h5>
                    <div className="text-slate-400 flex items-center space-x-3">
                      <span>{evt.startTime} - {evt.endTime}</span>
                      <span>•</span>
                      <span>{evt.location}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedEvent(evt);
                      setIsEventDetailsOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white"
                  >
                    Details
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Event Details Modal */}
      {isEventDetailsOpen && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-lg p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <span
                  className={`px-2.5 py-0.5 rounded text-[10px] font-bold border ${
                    CATEGORY_META[selectedEvent.category]?.badgeBg
                  } ${CATEGORY_META[selectedEvent.category]?.badgeText} ${
                    CATEGORY_META[selectedEvent.category]?.borderClass
                  }`}
                >
                  {selectedEvent.category}
                </span>
                <h3 className="text-base font-bold text-white mt-1.5">{selectedEvent.title}</h3>
              </div>
              <button onClick={() => setIsEventDetailsOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{selectedEvent.description}</p>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950/40 p-3.5 rounded-xl border border-slate-800/80">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Timeline</span>
                <span className="font-mono text-cyan-300 font-semibold">{selectedEvent.startDate} to {selectedEvent.endDate}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Time Slot</span>
                <span className="font-mono text-slate-200">{selectedEvent.startTime} - {selectedEvent.endTime}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Location / Venue</span>
                <span className="font-semibold text-emerald-300">{selectedEvent.location}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Target Audience</span>
                <span className="font-semibold text-purple-300">{selectedEvent.targetAudience}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Organizer</span>
                <span className="text-slate-300">{selectedEvent.organizer}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Status</span>
                <span className="font-mono font-bold text-white">{selectedEvent.eventStatus}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
              {(role === "admin" || role === "faculty") ? (
                <button
                  onClick={() => handleDeleteEvent(selectedEvent.id)}
                  className="flex items-center space-x-1 text-rose-400 hover:text-rose-300 font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Event</span>
                </button>
              ) : <div />}

              <button
                onClick={() => setIsEventDetailsOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Event Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-lg p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Schedule New Academic Calendar Event</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {conflictWarning && (
              <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-950/30 text-amber-300 text-xs flex items-start space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{conflictWarning}</span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400">Event Title</label>
                <input
                  type="text"
                  placeholder="e.g. Mid-Semester CIE 1 Examination"
                  value={formData.title || ""}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                  >
                    {Object.keys(CATEGORY_META).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400">Target Audience</label>
                  <select
                    value={formData.targetAudience}
                    onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value as any })}
                    className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                  >
                    <option value="Entire University">Entire University</option>
                    <option value="All Students">All Students</option>
                    <option value="All Faculty">All Faculty</option>
                    <option value="Specific Department">Specific Department</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400">Start Date</label>
                  <input
                    type="date"
                    value={formData.startDate || ""}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400">End Date</label>
                  <input
                    type="date"
                    value={formData.endDate || ""}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400">Start Time</label>
                  <input
                    type="time"
                    value={formData.startTime || "09:30"}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400">End Time</label>
                  <input
                    type="time"
                    value={formData.endTime || "16:30"}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400">Location / Venue</label>
                <input
                  type="text"
                  placeholder="e.g. Central Examination Hall"
                  value={formData.location || ""}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400">Description</label>
                <textarea
                  rows={3}
                  placeholder="Full event details and instructions..."
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800 text-xs">
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="px-3 py-1.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEvent}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md"
              >
                Publish Event
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Academic Year Configuration Modal */}
      <AcademicYearConfigModal
        isOpen={isYearConfigOpen}
        onClose={() => setIsYearConfigOpen(false)}
      />
    </div>
  );
}
