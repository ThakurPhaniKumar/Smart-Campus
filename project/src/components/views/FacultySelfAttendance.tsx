import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

export function FacultySelfAttendance() {
  const { profile } = useAuth();
  const { notify } = useToast();
  const fData = profile?.faculty_data;
  const logs = fData?.facultyAttendance ?? [];
  const monthlyRate = fData?.monthlyRate ?? 0;
  const casualLeave = fData?.casualLeave ?? 0;
  const odDays = fData?.odDays ?? 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl glass-card">
          <div className="text-xs text-slate-400">Daily Punch Status</div>
          <div className="text-2xl font-bold text-emerald-400 mt-2">Punched In (08:42 AM)</div>
          <div className="text-[11px] text-slate-400 mt-1">Biometric RFID Verified</div>
        </div>
        <div className="p-5 rounded-2xl glass-card">
          <div className="text-xs text-slate-400">Monthly Attendance Rate</div>
          <div className="text-3xl font-extrabold text-cyan-400 mt-2">{monthlyRate}%</div>
          <div className="text-[11px] text-emerald-400 mt-1">Full Attendance Incentive Eligible</div>
        </div>
        <div className="p-5 rounded-2xl glass-card">
          <div className="text-xs text-slate-400">Casual Leave Balance</div>
          <div className="text-3xl font-extrabold text-slate-100 mt-2">{casualLeave} Days</div>
          <div className="text-[11px] text-slate-400 mt-1">Out of 12 Annual CLs</div>
        </div>
        <div className="p-5 rounded-2xl glass-card">
          <div className="text-xs text-slate-400">On-Duty (OD) Approved</div>
          <div className="text-3xl font-extrabold text-indigo-400 mt-2">{odDays} Days</div>
          <div className="text-[11px] text-slate-400 mt-1">Research Conferences & FDP</div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 overflow-hidden">
        <div className="p-4 border-b border-slate-800 font-bold text-sm text-slate-100 flex items-center justify-between">
          <span>Faculty Punch-in & Attendance Logs</span>
          <button
            onClick={() => notify("Duty Leave application submitted to HOD")}
            className="px-3 py-1.5 bg-slate-800 text-cyan-400 border border-cyan-500/30 rounded-xl text-xs font-semibold"
          >
            Apply for OD / Leave
          </button>
        </div>
        <div className="divide-y divide-slate-800 text-xs">
          {logs.map((f, i) => (
            <div key={i} className="p-4 flex items-center justify-between flex-wrap gap-2">
              <div><strong>{f.date}</strong> • {f.mode}</div>
              <div>
                Check-in: {f.inTime} | Check-out: {f.outTime}
                <span className={`ml-2 px-2 py-0.5 rounded font-bold ${
                  f.status === "Present" ? "text-emerald-400 bg-emerald-500/20" : "text-indigo-400 bg-indigo-500/20"
                }`}>{f.status}</span>
              </div>
            </div>
          ))}
          {logs.length === 0 && <div className="p-8 text-center text-slate-500 text-sm">No attendance logs recorded.</div>}
        </div>
      </div>
    </div>
  );
}
