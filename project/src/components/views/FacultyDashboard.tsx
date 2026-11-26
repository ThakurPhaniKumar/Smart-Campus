import {
  BarChart3,
  Users,
  BookOpen,
  Clock,
  TrendingUp,
  MessageSquare,
  FileText,
  Calendar,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import type { Profile, TabId } from "@/types";

interface StatCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  subtitle?: string;
  color: "cyan" | "blue" | "emerald" | "violet" | "rose";
}

export function FacultyDashboard({
  profile,
  onSelectTab,
}: {
  profile: Profile;
  onSelectTab?: (tab: TabId) => void;
}) {
  const { isNatureDark } = useTheme();

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className={`glass-panel rounded-2xl p-6 sm:p-8 border shadow-xl transition-all duration-300 ${
        isNatureDark
          ? "border-slate-800 bg-gradient-to-r from-[#0B1120] via-[#0F172A] to-[#1E293B]"
          : "border-[#BFDBFE] bg-gradient-to-r from-[#EEF4FF] via-white to-[#DBEAFE]/40"
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" /> UniPulse Cloud ERP &bull; Faculty Command Center
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-100">
              Welcome back, {profile.full_name}
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Designation:{" "}
              <span className="font-semibold text-slate-200">
                {profile.faculty_data?.designation || "Associate Professor & Head of CS"}
              </span>
              {" • "} Dept:{" "}
              <span className="font-semibold text-slate-200">
                {profile.department || "Computer Science & Engineering"}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-4 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
            <div className="text-right">
              <div className="text-3xl font-black text-cyan-400">
                {profile.faculty_data?.totalMentees || 24}
              </div>
              <p className="text-slate-400 text-xs">Assigned Mentees</p>
            </div>
            <button
              onClick={() => onSelectTab?.("faculty_mentorship")}
              className="p-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 transition"
              title="View Mentees Roster"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Overall Dept Attendance"
          value="89.4%"
          subtitle="142 Students Present Today"
          color="emerald"
        />
        <StatCard
          icon={AlertTriangle}
          label="Attendance Defaulters (<75%)"
          value="12 Students"
          subtitle="Automatic notices generated"
          color="rose"
        />
        <StatCard
          icon={Clock}
          label="Faculty Attendance Rate"
          value="98.4%"
          subtitle="Biometric Turnstile Verified"
          color="cyan"
        />
        <StatCard
          icon={TrendingUp}
          label="Batch Avg CGPA"
          value="8.42"
          subtitle="CSE 3rd Year (Sem VI)"
          color="violet"
        />
      </div>

      {/* Quick Actions & Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Quick Actions Hub</h3>
              <p className="text-xs text-slate-400 mt-0.5">Click any action below to navigate directly to that portal task</p>
            </div>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
              Direct Shortcuts
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <QuickActionButton
              icon={Clock}
              label="Mark Attendance"
              subtitle="Roll calls & register lock"
              color="cyan"
              onClick={() => onSelectTab?.("faculty_mark_attendance")}
            />
            <QuickActionButton
              icon={BarChart3}
              label="Enter CIE Marks"
              subtitle="Midterms & Assignment scores"
              color="amber"
              onClick={() => onSelectTab?.("faculty_grades")}
            />
            <QuickActionButton
              icon={FileText}
              label="Create Assignment"
              subtitle="Publish tasks & deadlines"
              color="blue"
              onClick={() => onSelectTab?.("faculty_assignments")}
            />
            <QuickActionButton
              icon={BookOpen}
              label="Upload Material"
              subtitle="Notes, syllabus & PDFs"
              color="violet"
              onClick={() => onSelectTab?.("faculty_study_materials")}
            />
            <QuickActionButton
              icon={Calendar}
              label="Weekly Timetable"
              subtitle="Periods 1 to 7 schedule (Pro)"
              color="emerald"
              onClick={() => onSelectTab?.("faculty_timetable")}
            />
            <QuickActionButton
              icon={MessageSquare}
              label="Mentee Counseling"
              subtitle="1-on-1 counseling logs"
              color="indigo"
              onClick={() => onSelectTab?.("faculty_mentorship")}
            />
          </div>
        </div>

        {/* Today's Master Schedule */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100">Today's Schedule</h3>
              <button
                onClick={() => onSelectTab?.("faculty_timetable")}
                className="text-xs text-cyan-400 hover:underline font-mono"
              >
                View Full &rarr;
              </button>
            </div>
            <div className="space-y-2.5">
              <ScheduleItem
                time="09:00 - 10:00"
                title="CS601 Distributed Systems"
                section="CSE-6A • LH-201"
                onClick={() => onSelectTab?.("faculty_mark_attendance")}
              />
              <ScheduleItem
                time="10:00 - 11:00"
                title="Office Hours & Mentorship"
                section="Faculty Cabin 412"
                onClick={() => onSelectTab?.("faculty_mentorship")}
              />
              <ScheduleItem
                time="11:15 - 01:15"
                title="CS601L Cloud Hardware Lab"
                section="Data Center 2"
                onClick={() => onSelectTab?.("faculty_mark_attendance")}
              />
              <ScheduleItem
                time="02:00 - 03:00"
                title="Distributed Systems Sync"
                section="AI Block Conf Room B"
              />
            </div>
          </div>
          <button
            onClick={() => onSelectTab?.("faculty_mark_attendance")}
            className="w-full mt-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-cyan-500/20"
          >
            Open Attendance Register &rarr;
          </button>
        </div>
      </div>

      {/* Recent Activity & Important Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-slate-100">Recent Portal Activity</h3>
            <span className="text-[10px] text-slate-400 font-mono">Live Sync</span>
          </div>
          <div className="space-y-3">
            <ActivityItem
              text="Attendance submitted & closed for CSE-6A (CS601)"
              time="10 mins ago"
              onClick={() => onSelectTab?.("faculty_mark_attendance")}
            />
            <ActivityItem
              text="3 new submissions received for Raft Consensus Lab"
              time="2 hours ago"
              onClick={() => onSelectTab?.("faculty_assignments")}
            />
            <ActivityItem
              text="Updated Mid-1 & Mid-2 marks for Section A students"
              time="4 hours ago"
              onClick={() => onSelectTab?.("faculty_grades")}
            />
            <ActivityItem
              text="Scheduled placement mentorship with Saiteja Ginne"
              time="Yesterday"
              onClick={() => onSelectTab?.("faculty_mentorship")}
            />
          </div>
        </div>

        {/* Department Announcements & Deadlines */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-slate-100">Important Dates & Milestones</h3>
            <span className="text-[10px] text-amber-400 font-mono">Academic Calendar</span>
          </div>
          <div className="space-y-3">
            <DateItem date="Oct 15" title="Google India R&D Systems Drive Deadline" status="Urgent" />
            <DateItem date="Oct 20" title="Mid-Semester Exam Mark Lock Deadline" status="Upcoming" />
            <DateItem date="Oct 28" title="Raft Consensus Lab Assignment Due" status="Upcoming" />
            <DateItem date="Nov 05" title="End-Semester Examination Registration" status="Scheduled" />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subtitle, color }: StatCardProps) {
  const colorMap: Record<string, string> = {
    cyan: "from-cyan-500/20 to-cyan-500/5 border-cyan-500/30 text-cyan-400",
    blue: "from-blue-500/20 to-blue-500/5 border-blue-500/30 text-blue-400",
    emerald: "from-emerald-500/20 to-emerald-500/5 border-emerald-500/30 text-emerald-400",
    violet: "from-violet-500/20 to-violet-500/5 border-violet-500/30 text-violet-400",
    rose: "from-rose-500/20 to-rose-500/5 border-rose-500/30 text-rose-400",
  };
  return (
    <div className={`glass-card rounded-2xl p-4 border bg-gradient-to-br ${colorMap[color]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400 text-xs font-medium">{label}</p>
          <p className="text-2xl font-black text-slate-100 mt-1">{value}</p>
          {subtitle && <p className="text-[10px] text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        <Icon className="w-9 h-9 opacity-30" />
      </div>
    </div>
  );
}

interface QuickActionButtonProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  subtitle?: string;
  color: "cyan" | "blue" | "amber" | "indigo" | "emerald" | "violet";
  onClick?: () => void;
}

function QuickActionButton({
  icon: Icon,
  label,
  subtitle,
  color,
  onClick,
}: QuickActionButtonProps) {
  const colorMap: Record<string, string> = {
    cyan: "hover:bg-cyan-500/20 text-cyan-400 border-cyan-500/30 hover:border-cyan-400",
    blue: "hover:bg-blue-500/20 text-blue-400 border-blue-500/30 hover:border-blue-400",
    amber: "hover:bg-amber-500/20 text-amber-400 border-amber-500/30 hover:border-amber-400",
    indigo: "hover:bg-indigo-500/20 text-indigo-400 border-indigo-500/30 hover:border-indigo-400",
    emerald: "hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:border-emerald-400",
    violet: "hover:bg-violet-500/20 text-violet-400 border-violet-500/30 hover:border-violet-400",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className={`p-3.5 rounded-2xl border transition-all text-left flex flex-col justify-between bg-slate-900/60 group hover:scale-[1.02] shadow-sm ${colorMap[color]}`}
    >
      <div className="flex items-center justify-between w-full mb-2">
        <div className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/50">
          <Icon className="w-4 h-4" />
        </div>
        <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <div>
        <span className="text-xs font-bold text-slate-100 block leading-tight">{label}</span>
        {subtitle && <span className="text-[10px] text-slate-400 block mt-0.5">{subtitle}</span>}
      </div>
    </button>
  );
}

interface ScheduleItemProps {
  time: string;
  title: string;
  section: string;
  onClick?: () => void;
}

function ScheduleItem({ time, title, section, onClick }: ScheduleItemProps) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/50 transition-all ${
        onClick ? "cursor-pointer hover:bg-slate-800/70 hover:border-cyan-500/40" : ""
      }`}
    >
      <div className="text-[11px] font-mono font-bold text-cyan-400 w-24 flex-shrink-0">{time}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-slate-200 truncate">{title}</p>
        <p className="text-[10px] text-slate-400">{section}</p>
      </div>
      {onClick && <ArrowRight className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />}
    </div>
  );
}

function ActivityItem({ text, time, onClick }: { text: string; time: string; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center justify-between p-2.5 rounded-xl bg-slate-800/20 border border-slate-700/40 text-xs transition-all ${
        onClick ? "cursor-pointer hover:bg-slate-800/50 hover:border-cyan-500/40" : ""
      }`}
    >
      <span className="text-slate-300 pr-2">{text}</span>
      <span className="text-[10px] font-mono text-slate-500 whitespace-nowrap">{time}</span>
    </div>
  );
}

function DateItem({ date, title, status }: { date: string; title: string; status: "Urgent" | "Upcoming" | "Scheduled" }) {
  return (
    <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/20 border border-slate-700/40 text-xs">
      <div>
        <p className="font-semibold text-slate-200">{title}</p>
        <p className="text-[10px] text-cyan-400 font-mono mt-0.5">{date}</p>
      </div>
      <span
        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
          status === "Urgent"
            ? "bg-rose-500/20 text-rose-400 border-rose-500/30"
            : status === "Upcoming"
            ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
            : "bg-blue-500/20 text-blue-400 border-blue-500/30"
        }`}
      >
        {status}
      </span>
    </div>
  );
}
