import { useFeatureControls } from "@/context/FeatureControlsContext";
import {
  ClipboardList,
  BookOpen,
  MessageSquare,
  Upload,
  Briefcase,
  ToggleLeft,
  ToggleRight,
  ShieldAlert,
} from "lucide-react";

const CONTROLS = [
  {
    key: "attendanceEnabled" as const,
    label: "Student Attendance",
    desc: "Allow students to view their attendance records",
    icon: ClipboardList,
    color: "cyan",
  },
  {
    key: "assignmentSubmissionEnabled" as const,
    label: "Assignment Submission",
    desc: "Allow students to submit assignment files",
    icon: BookOpen,
    color: "indigo",
  },
  {
    key: "feedbackEnabled" as const,
    label: "Faculty Feedback",
    desc: "Show faculty feedback and grades to students",
    icon: MessageSquare,
    color: "emerald",
  },
  {
    key: "materialsUploadEnabled" as const,
    label: "Study Materials Upload",
    desc: "Allow faculty to upload new study materials",
    icon: Upload,
    color: "amber",
  },
  {
    key: "placementsEnabled" as const,
    label: "Placement Portal",
    desc: "Allow students to view and apply for placement drives",
    icon: Briefcase,
    color: "purple",
  },
];

export function FacultyPortalControls() {
  const { controls, toggleControl } = useFeatureControls();

  const activeCount = Object.values(controls).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-100">Portal Feature Controls</h3>
          <p className="text-xs text-slate-400 mt-1">
            Toggle student-facing features on or off. Changes apply instantly — students will see or lose access in real time.
          </p>
        </div>
        <div className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-slate-300">
            {activeCount}/{CONTROLS.length} Active
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CONTROLS.map(({ key, label, desc, icon: Icon, color }) => {
          const enabled = controls[key];
          return (
            <div
              key={key}
              className={`p-5 rounded-2xl border transition-all ${
                enabled
                  ? "border-slate-700 bg-slate-900/60"
                  : "border-rose-500/30 bg-rose-950/20"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      enabled ? `bg-${color}-500/15` : "bg-slate-800"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 ${
                        enabled ? `text-${color}-400` : "text-slate-500"
                      }`}
                    />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-200">{label}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{desc}</div>
                  </div>
                </div>
                <button
                  onClick={() => toggleControl(key)}
                  className="flex-shrink-0 mt-0.5"
                  title={enabled ? "Click to disable" : "Click to enable"}
                >
                  {enabled ? (
                    <ToggleRight className="w-8 h-8 text-emerald-400" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-slate-500" />
                  )}
                </button>
              </div>
              <div
                className={`mt-3 text-[11px] font-semibold px-2 py-1 rounded-lg inline-block ${
                  enabled
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-rose-500/10 text-rose-400"
                }`}
              >
                {enabled ? "● Enabled — Visible to students" : "○ Disabled — Hidden from students"}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700 text-xs text-slate-400 space-y-1">
        <div className="font-semibold text-slate-300 mb-2">ℹ How controls work</div>
        <div>• Toggle any feature off — students will immediately see a "Not available" notice instead of the content.</div>
        <div>• Toggles are saved in the browser and persist across page refreshes.</div>
        <div>• For multi-device control, store toggle state in Supabase (see settings docs).</div>
      </div>
    </div>
  );
}
