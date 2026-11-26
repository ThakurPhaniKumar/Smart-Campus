import { TrendingUp, Users, Target, Award } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export function FacultyPerformanceAnalytics() {
  const { isNatureDark } = useTheme();
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-slate-100">Performance Analytics & Insights</h2>
        <p className="text-xs text-slate-400 mt-1">Track teaching effectiveness, student performance, and engagement metrics</p>
      </div>

      {/* Performance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          icon={TrendingUp}
          label="Teaching Effectiveness"
          value="8.6/10"
          subtitle="Based on student feedback"
          trend="+0.2"
          color="cyan"
        />
        <MetricCard 
          icon={Users}
          label="Average Class Attendance"
          value="91.3%"
          subtitle="Across all courses"
          trend="+2.1%"
          color="emerald"
        />
        <MetricCard 
          icon={Award}
          label="Student Avg CGPA"
          value="8.24"
          subtitle="All students taught"
          trend="+0.15"
          color="violet"
        />
        <MetricCard 
          icon={Target}
          label="Assignment Submit Rate"
          value="94.2%"
          subtitle="On-time submissions"
          trend="+3.2%"
          color="blue"
        />
      </div>

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Student Performance Distribution */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <h3 className="text-sm font-bold text-slate-100 mb-4">Student Performance Distribution</h3>
          <div className="space-y-4">
            <PerformanceBar label="A+ (90-100)" percentage={28} color="emerald" />
            <PerformanceBar label="A (80-89)" percentage={35} color="cyan" />
            <PerformanceBar label="B (70-79)" percentage={25} color="blue" />
            <PerformanceBar label="C (60-69)" percentage={10} color="amber" />
            <PerformanceBar label="D (<60)" percentage={2} color="rose" />
          </div>
        </div>

        {/* Course-wise Performance */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <h3 className="text-sm font-bold text-slate-100 mb-4">Course-wise Performance</h3>
          <div className="space-y-3">
            {[
              { course: "CS601 (Distributed Systems)", avg: 8.8, students: 40 },
              { course: "CS602 (Transformers & LLMs)", avg: 8.5, students: 42 },
              { course: "CS603 (High-Perf Computing)", avg: 8.3, students: 38 },
            ].map((c, i) => (
              <div key={i} className="p-3 rounded-lg bg-slate-800/30 border border-slate-700/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-200">{c.course} ({c.students} students)</span>
                  <span className="text-xs font-bold text-cyan-400">{c.avg}</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      isNatureDark
                        ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                        : "bg-gradient-to-r from-blue-600 to-cyan-500"
                    }`}
                    style={{ width: `${(c.avg / 10) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Teaching Hours & Engagement */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Teaching Hours */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <h3 className="text-sm font-bold text-slate-100 mb-4">Teaching Hours This Week</h3>
          <div className="flex items-end gap-2 h-32 px-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, i) => {
              const height = [4, 5, 3, 6, 4][i];
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className={`w-full rounded-t transition-all ${
                      isNatureDark
                        ? "bg-gradient-to-t from-emerald-600 to-teal-400"
                        : "bg-gradient-to-t from-blue-600 to-cyan-400"
                    }`}
                    style={{ height: `${height * 20}px` }}
                  />
                  <span className="text-[10px] text-slate-400">{day}</span>
                  <span className="text-xs font-semibold text-slate-300">{height}</span>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-slate-400 mt-4">Total: 22 hours this week</p>
        </div>

        {/* Student Engagement */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <h3 className="text-sm font-bold text-slate-100 mb-4">Student Engagement Metrics</h3>
          <div className="space-y-3">
            <EngagementItem label="Class Participation" value={78} icon="💬" />
            <EngagementItem label="Material Downloads" value={92} icon="📥" />
            <EngagementItem label="Forum Activity" value={65} icon="💭" />
            <EngagementItem label="Quiz Completion" value={88} icon="✅" />
          </div>
        </div>
      </div>

      {/* Improvement Areas */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <h3 className="text-sm font-bold text-slate-100 mb-4">Suggestions for Improvement</h3>
        <div className="space-y-3">
          <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
            <p className="text-xs font-semibold text-amber-400 mb-1">📌 Increase Interactive Sessions</p>
            <p className="text-xs text-amber-300/80">Student feedback indicates preference for more interactive classroom activities</p>
          </div>
          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
            <p className="text-xs font-semibold text-blue-400 mb-1">📌 Add More Case Studies</p>
            <p className="text-xs text-blue-300/80">Real-world examples improve conceptual understanding by 23%</p>
          </div>
          <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
            <p className="text-xs font-semibold text-emerald-400 mb-1">📌 Enhance Lab Sessions</p>
            <p className="text-xs text-emerald-300/80">Extend lab hours to improve practical skill development</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, subtitle, trend, color }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; subtitle: string; trend: string; color: string }) {
  const colorMap: Record<string, string> = {
    cyan: "border-cyan-500/30 bg-cyan-500/10 text-cyan-400",
    emerald: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
    violet: "border-violet-500/30 bg-violet-500/10 text-violet-400",
    blue: "border-blue-500/30 bg-blue-500/10 text-blue-400",
  };
  return (
    <div className={`glass-panel rounded-2xl p-4 border ${colorMap[color]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-400">{label}</p>
          <p className="text-2xl font-bold mt-2">{value}</p>
          <p className="text-[10px] text-slate-400 mt-1">{subtitle}</p>
        </div>
        <Icon className="w-6 h-6 opacity-30" />
      </div>
      <p className="text-xs font-semibold text-emerald-400 mt-3">↑ {trend}</p>
    </div>
  );
}

function PerformanceBar({ label, percentage, color }: { label: string; percentage: number; color: string }) {
  const colorMap: Record<string, string> = {
    emerald: "bg-emerald-500",
    cyan: "bg-cyan-500",
    blue: "bg-blue-500",
    amber: "bg-amber-500",
    rose: "bg-rose-500",
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-slate-400">{label}</span>
        <span className="text-xs font-bold text-slate-300">{percentage}%</span>
      </div>
      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${colorMap[color]}`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}

function EngagementItem({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 border border-slate-700/50">
      <div className="flex items-center gap-2">
        <span className="text-lg">{icon}</span>
        <span className="text-xs text-slate-300">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full" style={{ width: `${value}%` }} />
        </div>
        <span className="text-xs font-bold text-slate-200 w-8 text-right">{value}%</span>
      </div>
    </div>
  );
}
