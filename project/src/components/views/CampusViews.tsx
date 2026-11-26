import { useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  Library,
  Megaphone,
  Wifi,
  Bus,
  Utensils,
  ShieldCheck,
  Smartphone,
  Building2,
  ReceiptText,
  WalletCards,
  QrCode,
  Copy,
  CheckCircle,
  MapPin,
  Download,
  Users,
  Compass,
  type LucideIcon,
} from "lucide-react";
import type { Profile, TimetableSlot } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { INITIAL_MULTI_CLASSES, FACULTY_MASTER_TIMETABLE } from "@/context/DataContext";
import { StudentAttendance } from "./StudentAttendance";
import { FeesPaymentSystem } from "./FeesPaymentSystem";
import { LibraryView } from "./LibraryView";
import { AnnouncementsView } from "./AnnouncementsView";
import { NotificationsView } from "./NotificationsView";
import { CoursesView } from "./CoursesView";
import { AcademicTimetablePro } from "../timetable/AcademicTimetablePro";
import { AssignmentManagement } from "../assignments/AssignmentManagement";
import { InteractiveAcademicCalendar } from "@/components/calendar/InteractiveAcademicCalendar";

const schedule = [
  { time: "09:00 AM", title: "CS601: Distributed & Cloud Computing", room: "LH-201 · Dr. Arvind Swaminathan", tone: "blue" },
  { time: "10:00 AM", title: "CS602: Transformer Neural Networks", room: "LH-201 · Prof. Meenakshi Sundaram", tone: "amber" },
  { time: "11:15 AM", title: "CS605L: DevOps & Cloud Clusters Lab", room: "Systems Lab 3 · Prof. Vikram Das", tone: "green" },
];

const quickCampus = [
  { icon: Library, title: "Central Library", detail: "Open 8 AM – 8 PM · 2 books due this week", tone: "cyan" },
  { icon: Wifi, title: "Campus Wi‑Fi", detail: "Student network active in all academic blocks", tone: "blue" },
  { icon: Bus, title: "Transport", detail: "Evening shuttle starts 5:15 PM from Block C", tone: "emerald" },
  { icon: Utensils, title: "Cafeteria", detail: "Lunch service: 12:30 PM – 2:30 PM", tone: "amber" },
];

const sectionData: Record<string, { icon: LucideIcon; eyebrow: string; title: string; description: string; items: { title: string; detail: string; status?: string }[] }> = {
  timetable: { icon: CalendarDays, eyebrow: "TODAY'S PLAN", title: "Your timetable at a glance", description: "Classes, rooms, and faculty timings in a simple day plan.", items: schedule.map(({ time, title, room }) => ({ title: `${time} · ${title}`, detail: room, status: "Scheduled" })) },
  notifications: { icon: Bell, eyebrow: "3 UNREAD", title: "Important alerts", description: "Academic reminders, library updates, and campus notices.", items: [{ title: "Mid-semester feedback window opens", detail: "Student services · Today, 10:30 AM", status: "New" }, { title: "Library books due next week", detail: "Central Library · Sep 03", status: "Action" }, { title: "Placement readiness workshop", detail: "Career cell · Sep 02", status: "New" }] },
  announcements: { icon: Megaphone, eyebrow: "CAMPUS BULLETIN", title: "Campus announcements", description: "News from academics, events, and student services.", items: [{ title: "Annual innovation showcase registrations", detail: "Apply before September 05", status: "Open" }, { title: "Revised shuttle timings for Block C", detail: "Effective from Monday", status: "Update" }, { title: "Alumni mentorship week", detail: "40+ industry mentors available", status: "Featured" }] },
  fees: { icon: CreditCard, eyebrow: "FINANCE DESK", title: "Fees and payments", description: "Balances, deadlines, receipts, and payment status.", items: [{ title: "Semester 6 tuition fee", detail: "Due Sep 15, 2026", status: "₹42,500 due" }, { title: "Hostel and services", detail: "Paid on Aug 04, 2026", status: "Paid" }, { title: "Payment receipt #SC-260804", detail: "Latest receipt available", status: "Download" }] },
  library: { icon: Library, eyebrow: "LIBRARY SERVICES", title: "Library information", description: "Borrowed books, renewals, reading room timings, and digital resources.", items: [{ title: "Books issued", detail: "2 active loans · Return before Sep 03", status: "Renew" }, { title: "Digital library", detail: "IEEE, Springer, NPTEL and e-journals available", status: "Open" }, { title: "Reading room", detail: "Ground floor · 8 AM – 8 PM · 120 seats", status: "Available" }] },
  courses: { icon: BookOpen, eyebrow: "SEMESTER 06 · 20 CREDITS", title: "Course information", description: "Current semester subjects, faculty, credits, and learning resources.", items: [{ title: "CS601 · Distributed & Cloud Computing", detail: "4 credits · Dr. Arvind Swaminathan", status: "Active" }, { title: "CS602 · Transformer Neural Networks", detail: "4 credits · Prof. Meenakshi Sundaram", status: "Active" }, { title: "CS603 · High-Performance Computing", detail: "3 credits · Dr. Mahesh Natarajan", status: "Active" }, { title: "CS604 · Compiler Design", detail: "3 credits · Dr. Shailaja Kulkarni", status: "Active" }, { title: "CS605L · DevOps & Cloud Clusters Lab", detail: "2 credits · Prof. Vikram Das", status: "Active" }] },
};

export function CampusOverview({ profile }: { profile: Profile }) {
  const { isNatureDark } = useTheme();
  const roleLabel = profile.role === "admin" ? "Administrator" : profile.role === "faculty" ? "Faculty member" : "Student portal";
  return (
    <div className="space-y-7">
      <section className={`relative overflow-hidden rounded-[2rem] border p-7 shadow-2xl transition-all duration-300 ${
        isNatureDark
          ? "border-slate-800 bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E293B] shadow-cyan-950/20"
          : "border-[#BFDBFE] bg-gradient-to-br from-[#EEF4FF] via-white to-[#DBEAFE]/40 shadow-blue-900/5"
      }`}>
        <div className={`absolute right-8 top-8 h-32 w-32 rounded-full blur-3xl ${
          isNatureDark ? "bg-cyan-400/10" : "bg-blue-400/10"
        }`} />
        <div className="relative grid gap-6 lg:grid-cols-[1.15fr_.85fr] lg:items-center">
          <div className="space-y-4">
            <p className={`text-[11px] font-black tracking-[0.24em] ${
              isNatureDark ? "text-cyan-400" : "text-blue-600"
            }`}>SMART CAMPUS · {roleLabel.toUpperCase()}</p>
            <h2 className={`max-w-2xl text-3xl font-black leading-tight md:text-4xl ${
              isNatureDark ? "text-white" : "text-[#172554]"
            }`}>Good morning, {profile.full_name.split(" ")[0]}. Your campus dashboard is ready.</h2>
            <p className={`max-w-xl text-sm leading-6 ${
              isNatureDark ? "text-slate-300" : "text-[#64748B]"
            }`}>Track attendance, assignments, library, timetable, fees, and academic alerts from one unique student workspace.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <MiniStat label="Overall attendance" value="81.7%" note="Safe above 75%" />
            <MiniStat label="Assignments" value="2" note="Due this week" />
            <MiniStat label="Library" value="2" note="Books issued" />
            <MiniStat label="CGPA" value="9.18" note="Current record" />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Metric icon={Clock3} label="Attendance" value="81.7%" note="CS601 & CS603 in good standing" tone="blue" />
        <Metric icon={CheckCircle2} label="Tasks to finish" value="02" note="Next due in 2 days" tone="amber" />
        <Metric icon={ShieldCheck} label="Student services" value="Active" note="Library, fees, transport open" tone="green" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_.9fr] gap-5">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div><p className="text-[11px] font-bold tracking-widest text-cyan-400">BASIC CAMPUS INFORMATION</p><h3 className="text-base font-black text-slate-100">Student essentials</h3></div>
            <Library className="h-5 w-5 text-cyan-300" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {quickCampus.map((item) => <CampusInfo key={item.title} {...item} />)}
          </div>
        </div>
        <TimetableSchedule />
      </div>
    </div>
  );
}

function TimetableSchedule() {
  const weeklySchedule = [
    { day: "Mon", first: "CS601 Cloud", second: "CS602 LLMs", third: "CS605L Lab", tone: "cyan" },
    { day: "Tue", first: "CS604 Compilers", second: "CS601 Cloud", third: "CS602 LLMs", tone: "blue" },
    { day: "Wed", first: "CS601L Lab", second: "CS603 HPC", third: "CS601 Cloud", tone: "emerald" },
    { day: "Thu", first: "CS603 HPC", second: "CS604 Compilers", third: "Tutorial", tone: "amber" },
    { day: "Fri", first: "CS601 Cloud", second: "CS603 HPC", third: "Colloquium", tone: "indigo" },
  ];

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-widest text-indigo-400">TIMETABLE AT A GLANCE</p>
          <h3 className="text-base font-black text-slate-100">Weekly class schedule</h3>
          <p className="mt-1 text-xs text-slate-400">Quick dashboard view for classes, lab work, and study slots.</p>
        </div>
        <CalendarDays className="h-5 w-5 text-indigo-300" />
      </div>

      <div className="mb-4 space-y-3">
        {schedule.map((item) => (
          <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/40 p-3" key={item.time}>
            <span className="font-mono text-xs text-cyan-300">{item.time}</span>
            <span className={`h-2.5 w-2.5 rounded-full ${item.tone === "blue" ? "bg-cyan-400" : item.tone === "amber" ? "bg-amber-400" : "bg-emerald-400"}`} />
            <div className="flex-1"><strong className="text-xs text-slate-100">{item.title}</strong><p className="text-[11px] text-slate-400">{item.room}</p></div>
            <ArrowUpRight className="h-4 w-4 text-slate-500" />
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-800">
        <div className="grid grid-cols-4 bg-slate-950/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <div className="p-2">Day</div><div className="p-2">9–10 AM</div><div className="p-2">10–11 AM</div><div className="p-2">11–1 PM</div>
        </div>
        {weeklySchedule.map((row) => (
          <div key={row.day} className="grid grid-cols-4 border-t border-slate-800 text-[11px] text-slate-300">
            <div className={`p-2 font-black ${row.tone === "cyan" ? "text-cyan-300" : row.tone === "blue" ? "text-blue-300" : row.tone === "emerald" ? "text-emerald-300" : row.tone === "amber" ? "text-amber-300" : "text-indigo-300"}`}>{row.day}</div>
            <div className="p-2">{row.first}</div>
            <div className="p-2">{row.second}</div>
            <div className="p-2">{row.third}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MiniStat({ label, value, note }: { label: string; value: string; note: string }) { return <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"><p className="text-[11px] text-slate-400">{label}</p><strong className="mt-1 block text-2xl font-black text-white">{value}</strong><small className="text-[11px] text-cyan-200">{note}</small></div>; }
function Metric({ icon: Icon, label, value, note, tone }: { icon: LucideIcon; label: string; value: string; note: string; tone: string }) { return <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-5"><div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl ${tone === "blue" ? "bg-cyan-500/15 text-cyan-300" : tone === "amber" ? "bg-amber-500/15 text-amber-300" : "bg-emerald-500/15 text-emerald-300"}`}><Icon size={18} /></div><p className="text-xs text-slate-400">{label}</p><strong className="block text-2xl font-black text-slate-100">{value}</strong><small className="text-[11px] text-slate-400">{note}</small></div>; }
function CampusInfo({ icon: Icon, title, detail, tone }: { icon: LucideIcon; title: string; detail: string; tone: string }) { return <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4"><Icon className={`mb-3 h-5 w-5 ${tone === "cyan" ? "text-cyan-300" : tone === "blue" ? "text-blue-300" : tone === "emerald" ? "text-emerald-300" : "text-amber-300"}`} /><strong className="text-sm text-slate-100">{title}</strong><p className="mt-1 text-xs leading-5 text-slate-400">{detail}</p></div>; }

export function FullTimetableSystem() {
  const { profile } = useAuth();
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;

  const todayIndex = new Date().getDay();
  const initialDay = todayIndex >= 1 && todayIndex <= 5 ? days[todayIndex - 1] : "Monday";

  const [selectedDay, setSelectedDay] = useState<string>(initialDay);
  const [viewMode, setViewMode] = useState<"student_class" | "faculty_schedule">(
    profile?.role === "faculty" ? "faculty_schedule" : "student_class"
  );
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const studentSchedule: TimetableSlot[] =
    INITIAL_MULTI_CLASSES[0]?.timetable?.[selectedDay] || [];

  const facultySchedule: TimetableSlot[] =
    FACULTY_MASTER_TIMETABLE[selectedDay] || [];

  const currentSlots = viewMode === "faculty_schedule" ? facultySchedule : studentSchedule;

  const handleExport = () => {
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] border border-cyan-500/20 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/40 p-6 md:p-8 shadow-2xl">
        <div className="absolute right-8 top-8 h-32 w-32 rounded-full bg-cyan-400/10 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-cyan-300">
                Spring 2026 Academic Term
              </span>
              <span className="text-xs text-slate-400 font-medium">B.Tech CSE · Sem VI</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white">
              {viewMode === "faculty_schedule" ? "Faculty Master Schedule" : "Class Timetable — CSE-6A"}
            </h2>
            <p className="max-w-2xl text-xs md:text-sm text-slate-300">
              {viewMode === "faculty_schedule"
                ? "Dr. Arvind Swaminathan · Teaching slots, office consultation hours, DC-2 practical blocks, and research seminars."
                : "Continuous 5-period timetable with real-time room allotments, laboratory blocks, and faculty coordinators."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {profile?.role === "faculty" && (
              <div className="flex rounded-xl bg-slate-950/70 p-1 border border-slate-800">
                <button
                  onClick={() => setViewMode("faculty_schedule")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    viewMode === "faculty_schedule"
                      ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  My Schedule
                </button>
                <button
                  onClick={() => setViewMode("student_class")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    viewMode === "student_class"
                      ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  CSE-6A Timetable
                </button>
              </div>
            )}

            <button
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/20 transition-all"
            >
              <Download size={14} />
              {downloadSuccess ? "Timetable Exported!" : "Export Calendar (.ics)"}
            </button>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {days.map((day) => {
          const isSelected = selectedDay === day;
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`flex min-w-[110px] flex-col items-center justify-center rounded-2xl border px-4 py-3 transition-all ${
                isSelected
                  ? "border-cyan-400 bg-cyan-500/15 text-white shadow-lg shadow-cyan-950/40"
                  : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Day</span>
              <strong className={`mt-0.5 text-sm font-black ${isSelected ? "text-cyan-300" : "text-slate-200"}`}>
                {day}
              </strong>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Periods</span>
          <p className="mt-1 text-2xl font-black text-slate-100">{currentSlots.length} Slots</p>
          <span className="text-[11px] text-cyan-400">9:00 AM – 4:00 PM</span>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Current Day</span>
          <p className="mt-1 text-2xl font-black text-cyan-300">{selectedDay}</p>
          <span className="text-[11px] text-slate-400">Lecture Block 4 · LH-201</span>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Practical Labs</span>
          <p className="mt-1 text-2xl font-black text-emerald-400">
            {currentSlots.filter((s) => s.type === "Practical").length > 0 ? "Hands-on Lab" : "Theory Sessions"}
          </p>
          <span className="text-[11px] text-slate-400">Systems Lab 3 / DC-2</span>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active View</span>
          <p className="mt-1 text-xl font-black text-indigo-300">
            {viewMode === "faculty_schedule" ? "Faculty Roster" : "Class CSE-6A"}
          </p>
          <span className="text-[11px] text-slate-400">Biometric Synchronized</span>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-5 md:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-black text-slate-100">
              {selectedDay} Schedule Timeline
            </h3>
            <p className="text-xs text-slate-400">All lectures, lab sessions, and faculty consult periods</p>
          </div>
          <span className="rounded-full bg-slate-800/80 px-3 py-1 text-xs font-semibold text-slate-300">
            {currentSlots.length} sessions
          </span>
        </div>

        {currentSlots.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">
            No scheduled classes for {selectedDay}.
          </div>
        ) : (
          <div className="space-y-3">
            {currentSlots.map((slot, idx) => {
              const isLab = slot.type === "Practical";
              const isOffice = slot.type === "Office Hours" || slot.type === "Mentorship";
              const isReview = slot.type === "Review" || slot.type === "Meeting";

              const badgeColor = isLab
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                : isOffice
                ? "bg-purple-500/10 text-purple-300 border-purple-500/20"
                : isReview
                ? "bg-amber-500/10 text-amber-300 border-amber-500/20"
                : "bg-cyan-500/10 text-cyan-300 border-cyan-500/20";

              return (
                <div
                  key={`${slot.time}-${slot.code}-${idx}`}
                  className="group flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-slate-800/80 bg-slate-950/50 p-4 transition-all hover:border-cyan-500/30 hover:bg-slate-900/70"
                >
                  <div className="flex items-start md:items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-800/60 font-mono text-xs font-black text-cyan-300">
                      P{idx + 1}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-400">{slot.time}</span>
                        <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-300">
                          {slot.code}
                        </span>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badgeColor}`}>
                          {slot.type}
                        </span>
                      </div>
                      <h4 className="text-sm md:text-base font-bold text-white group-hover:text-cyan-200 transition-colors">
                        {slot.name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <MapPin size={13} className="text-cyan-400" />
                          {slot.venue}
                        </span>
                        {slot.faculty && (
                          <span className="flex items-center gap-1.5">
                            <Users size={13} className="text-slate-400" />
                            Instructor: <strong className="text-slate-200">{slot.faculty}</strong>
                          </span>
                        )}
                        {slot.role && (
                          <span className="flex items-center gap-1.5">
                            <Compass size={13} className="text-slate-400" />
                            Role: <strong className="text-slate-200">{slot.role}</strong>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 md:self-center">
                    <span className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-slate-300">
                      LH-201 Block
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function CampusSection({ tab }: { tab: string }) {
  if (tab === "attendance") return <StudentAttendance />;
  if (tab === "fees") return <FeesPaymentSystem />;
  if (tab === "timetable" || tab === "faculty_timetable" || tab === "admin_timetable") return <AcademicTimetablePro />;
  if (tab === "assignments" || tab === "faculty_assignments" || tab === "admin_assignments" || tab === "assignment_management") {
    return <AssignmentManagement initialTab={tab === "faculty_assignments" ? "evaluation" : "assignments"} />;
  }
  if (tab === "library") return <LibraryView />;
  if (tab === "announcements" || tab === "admin_announcements") return <AnnouncementsView />;
  if (tab === "notifications") return <NotificationsView />;
  if (tab === "courses" || tab === "admin_courses") return <CoursesView />;
  if (tab === "calendar" || tab === "student_calendar" || tab === "academic_calendar" || tab === "faculty_calendar") {
    return <InteractiveAcademicCalendar role="student" />;
  }

  const data = sectionData[tab];
  if (!data) return null;
  const Icon = data.icon;

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-2xl bg-cyan-500/15 p-3 text-cyan-300"><Icon size={22} /></div>
          <div>
            <p className="text-[11px] font-bold tracking-widest text-cyan-400">{data.eyebrow}</p>
            <h2 className="text-2xl font-black text-slate-100">{data.title}</h2>
            <p className="mt-1 text-sm text-slate-400">{data.description}</p>
          </div>
        </div>
      </section>
      <div className="rounded-3xl border border-slate-800 bg-slate-900/50">
        <div className="divide-y divide-slate-800/80">
          {data.items.map((item) => (
            <div className="flex items-center gap-3 p-4 hover:bg-slate-800/30" key={item.title}>
              <div className="rounded-xl bg-slate-800 p-2 text-cyan-300"><FileText size={17} /></div>
              <div className="flex-1">
                <strong className="text-sm text-slate-100">{item.title}</strong>
                <p className="text-xs text-slate-400">{item.detail}</p>
              </div>
              {item.status && <span className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-bold text-cyan-300">{item.status}</span>}
              <ArrowUpRight className="text-slate-500" size={17} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}



