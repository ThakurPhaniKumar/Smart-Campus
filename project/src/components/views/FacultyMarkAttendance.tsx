import { useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useData } from "@/context/DataContext";
import { api } from "@/lib/api";
import { CheckCircle2, Lock, Unlock, Calendar, Clock, Users, ShieldAlert, Sparkles, UserCheck } from "lucide-react";

export function FacultyMarkAttendance() {
  const { profile } = useAuth();
  const { notify } = useToast();
  const { classes, recordClassAttendance } = useData();

  const [selectedClassId, setSelectedClassId] = useState("CLASS_CSE_A");
  const [attendanceDate, setAttendanceDate] = useState("2026-10-02");
  const [selectedSlot, setSelectedSlot] = useState("09:00 - 10:00 AM (Period 1)");
  const [saving, setSaving] = useState(false);

  // Key for submission status
  const sessionKey = `${selectedClassId}_${attendanceDate}_${selectedSlot}`;
  const [submittedSessions, setSubmittedSessions] = useState<Record<string, boolean>>({
    "CLASS_CSE_A_2026-10-02_09:00 - 10:00 AM (Period 1)": true,
  });

  const currentClass = useMemo(() => {
    return classes.find((c) => c.id === selectedClassId) || classes[0];
  }, [classes, selectedClassId]);

  // Attendance status per student roll: "P" | "A" | "L" | "OD"
  const [rosterStatus, setRosterStatus] = useState<Record<string, string>>(() => {
    return Object.fromEntries(
      (classes.find((c) => c.id === "CLASS_CSE_A") || classes[0]).students.map((s) => [s.roll, s.status || "P"])
    );
  });

  const isSessionSubmitted = !!submittedSessions[sessionKey];

  // Real-time roster breakdown
  const stats = useMemo(() => {
    if (!currentClass) return { present: 0, absent: 0, late: 0, od: 0, total: 0 };
    let p = 0, a = 0, l = 0, od = 0;
    currentClass.students.forEach((s) => {
      const st = rosterStatus[s.roll] || s.status || "P";
      if (st === "P") p++;
      else if (st === "A") a++;
      else if (st === "L") l++;
      else if (st === "OD") od++;
    });
    return { present: p, absent: a, late: l, od, total: currentClass.students.length };
  }, [currentClass, rosterStatus]);

  const handleClassChange = (newClassId: string) => {
    setSelectedClassId(newClassId);
    const cls = classes.find((c) => c.id === newClassId);
    if (cls) {
      setRosterStatus(Object.fromEntries(cls.students.map((s) => [s.roll, s.status || "P"])));
    }
  };

  const handleStatusChange = (roll: string, newStatus: string) => {
    setRosterStatus((prev) => ({ ...prev, [roll]: newStatus }));
    if (roll === "2303A51526") {
      const label = newStatus === "P" ? "Present" : newStatus === "A" ? "Absent" : newStatus === "L" ? "Late" : "On-Duty";
      notify(`Selected Saiteja Ginne as ${label}. Click "Submit Attendance" to sync.`);
    }
  };

  const handleBulkMark = (statusVal: string) => {
    if (!currentClass) return;
    const next = Object.fromEntries(currentClass.students.map((s) => [s.roll, statusVal]));
    setRosterStatus(next);
    const label = statusVal === "P" ? "Present" : statusVal === "A" ? "Absent" : statusVal === "L" ? "Late" : "On-Duty";
    notify(`Marked all ${currentClass.students.length} students as ${label}`);
  };

  const handleSubmitAttendance = async () => {
    if (!currentClass) return;
    setSaving(true);
    try {
      const rosterList = currentClass.students.map((s) => ({
        roll: s.roll,
        status: rosterStatus[s.roll] || "P",
      }));

      await recordClassAttendance(currentClass.id, attendanceDate, selectedSlot, rosterList);
      setSubmittedSessions((prev) => ({ ...prev, [sessionKey]: true }));

      // Sync with dedicated Express ERP server
      try {
        const statusMap: Record<string, "Present" | "Absent" | "Late" | "On-Duty"> = {
          P: "Present",
          A: "Absent",
          L: "Late",
          OD: "On-Duty",
        };
        await api.attendance.markSession({
          courseCode: currentClass.primaryCourse || "CS601",
          date: attendanceDate,
          slot: selectedSlot,
          topic: "Classroom Lecture Session",
          venue: currentClass.venue || "LH-201",
          records: currentClass.students.map((s) => ({
            studentId: s.id && s.id.length === 36 ? s.id : "a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead",
            status: statusMap[rosterStatus[s.roll] || s.status || "P"] || "Present",
          })),
        });
      } catch (apiErr) {
        console.warn("Backend attendance sync notice:", apiErr);
      }

      // Explicitly broadcast to student session
      const saitejaStatus = rosterStatus["2303A51526"] || "P";
      localStorage.setItem("unipulse_student_today_status", saitejaStatus);
      window.dispatchEvent(new Event("unipulse_attendance_updated"));

      const saitejaLabel = saitejaStatus === "P" ? "Present" : saitejaStatus === "A" ? "Absent" : saitejaStatus === "L" ? "Late" : "On-Duty";
      notify(`✓ Attendance locked! Saiteja Ginne synced as ${saitejaLabel} in Student Portal.`);
    } catch {
      notify("Failed to record attendance session.");
    } finally {
      setSaving(false);
    }
  };

  const handleReopenRegister = () => {
    setSubmittedSessions((prev) => ({ ...prev, [sessionKey]: false }));
    notify(`Register reopened for ${currentClass.name}. You may adjust student attendance.`);
  };

  return (
    <div className="space-y-6">
      {/* Top Filter & Control Panel */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-black text-slate-100 flex items-center gap-2">
              <span>📋 Class Roll Call & Attendance Register</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                Live Student Portal Sync
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Select class section, date, and lecture slot. Mark students as <strong>Present</strong>, <strong>Absent</strong>, or <strong>Late</strong>.
              Submitting updates Saiteja Ginne's student dashboard in real time!
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!isSessionSubmitted ? (
              <button
                type="button"
                onClick={handleSubmitAttendance}
                disabled={saving}
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-emerald-950/40 flex items-center gap-2 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{saving ? "Saving & Syncing..." : "Submit Attendance & Lock"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReopenRegister}
                className="px-4 py-2.5 bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/40 text-amber-300 rounded-xl text-xs font-bold transition flex items-center gap-2"
              >
                <Unlock className="w-4 h-4" />
                <span>Re-open Register</span>
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 font-semibold mb-1.5 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              <span>Assigned Section / Class</span>
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => handleClassChange(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 font-semibold outline-none focus:border-cyan-500"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} ({cls.code}) • {cls.venue}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>Lecture Date</span>
            </label>
            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Timetable Slot (Periods 1 to 5)</span>
            </label>
            <select
              value={selectedSlot}
              onChange={(e) => setSelectedSlot(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 font-semibold outline-none focus:border-cyan-500"
            >
              <option>09:00 - 10:00 AM (Period 1)</option>
              <option>10:00 - 11:00 AM (Period 2)</option>
              <option>11:15 - 01:15 PM (Block Lab)</option>
              <option>02:00 - 03:00 PM (Period 4)</option>
              <option>03:00 - 04:00 PM (Period 5)</option>
            </select>
          </div>
        </div>

        {/* Real-time Roster Statistics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Present (P)</span>
              <p className="text-xl font-black text-emerald-300">{stats.present}</p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-400">
              {stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0}%
            </span>
          </div>
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">Absent (A)</span>
              <p className="text-xl font-black text-rose-300">{stats.absent}</p>
            </div>
            <span className="text-xs font-mono font-bold text-rose-400">
              {stats.total > 0 ? Math.round((stats.absent / stats.total) * 100) : 0}%
            </span>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Late (L)</span>
              <p className="text-xl font-black text-amber-300">{stats.late}</p>
            </div>
            <span className="text-xs font-mono font-bold text-amber-400">
              {stats.total > 0 ? Math.round((stats.late / stats.total) * 100) : 0}%
            </span>
          </div>
          <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">On-Duty (OD)</span>
              <p className="text-xl font-black text-blue-300">{stats.od}</p>
            </div>
            <span className="text-xs font-mono font-bold text-blue-400">
              {stats.total > 0 ? Math.round((stats.od / stats.total) * 100) : 0}%
            </span>
          </div>
        </div>
      </div>

      {/* Lock Notice */}
      {isSessionSubmitted && (
        <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>
              <strong>Register Closed & Locked:</strong> Attendance for <strong>{currentClass.name}</strong> on{" "}
              <strong>{attendanceDate}</strong> ({selectedSlot}) is locked and synchronized to student dashboards.
            </span>
          </div>
          <span className="font-mono bg-emerald-500/20 px-2.5 py-1 rounded text-[11px] font-bold">
            Locked
          </span>
        </div>
      )}

      {/* Student Roster Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 bg-slate-900/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-300">
            Active Roster: <strong className="text-cyan-400 font-mono">{currentClass.name}</strong> &bull;{" "}
            <span>{currentClass.students.length} Students Enrolled</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] text-slate-400 font-semibold">Bulk Actions:</span>
            <button
              type="button"
              disabled={isSessionSubmitted}
              onClick={() => handleBulkMark("P")}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs font-bold disabled:opacity-50 transition"
            >
              All Present (P)
            </button>
            <button
              type="button"
              disabled={isSessionSubmitted}
              onClick={() => handleBulkMark("A")}
              className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-bold disabled:opacity-50 transition"
            >
              All Absent (A)
            </button>
            <button
              type="button"
              disabled={isSessionSubmitted}
              onClick={() => handleBulkMark("L")}
              className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 text-xs font-bold disabled:opacity-50 transition"
            >
              All Late (L)
            </button>
            <button
              type="button"
              disabled={isSessionSubmitted}
              onClick={() => handleBulkMark("OD")}
              className="px-3 py-1.5 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 border border-blue-500/30 text-xs font-bold disabled:opacity-50 transition"
            >
              All On-Duty (OD)
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/70 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-4">Roll Number</th>
                <th className="py-3.5 px-4">Student Particulars</th>
                <th className="py-3.5 px-4">Cumulative Standing</th>
                <th className="py-3.5 px-4 text-center">Session Mark (Click to Set Status)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {currentClass.students.map((st) => {
                const currentStatus = rosterStatus[st.roll] || "P";
                const isShortage = (st.attended / st.total) * 100 < 75;
                const isDemoStudent = st.roll === "2303A51526";

                return (
                  <tr
                    key={st.id}
                    className={`transition ${
                      isDemoStudent
                        ? "bg-cyan-950/20 hover:bg-cyan-950/30 border-l-4 border-l-cyan-400"
                        : "hover:bg-slate-800/30"
                    }`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-cyan-400">
                      <div className="flex items-center gap-1.5">
                        <span>{st.roll}</span>
                        {isDemoStudent && (
                          <span className="rounded bg-cyan-400/20 border border-cyan-400/40 px-1.5 py-0.5 text-[9px] font-bold text-cyan-300">
                            DEMO
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <strong className="text-slate-100">{st.name}</strong>
                        {isDemoStudent && (
                          <span className="text-[10px] text-cyan-400 font-semibold flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-cyan-300" />
                            <span>Linked to Student Portal</span>
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">{st.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-300">
                          {st.attended}/{st.total} hrs
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            isShortage
                              ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
                              : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                          }`}
                        >
                          {Math.round((st.attended / st.total) * 100)}%
                        </span>
                      </div>
                    </td>

                    {/* Direct Clickable Status Pills */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-950/70 p-1 border border-slate-800">
                        {/* Present Button */}
                        <button
                          type="button"
                          disabled={isSessionSubmitted}
                          onClick={() => handleStatusChange(st.roll, "P")}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                            currentStatus === "P"
                              ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30 ring-2 ring-emerald-400 scale-105 font-black"
                              : "text-slate-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                          } disabled:opacity-50`}
                          title="Mark Present"
                        >
                          <span>🟢</span>
                          <span>Present</span>
                        </button>

                        {/* Absent Button */}
                        <button
                          type="button"
                          disabled={isSessionSubmitted}
                          onClick={() => handleStatusChange(st.roll, "A")}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                            currentStatus === "A"
                              ? "bg-rose-500 text-white shadow-md shadow-rose-500/30 ring-2 ring-rose-400 scale-105 font-black"
                              : "text-slate-400 hover:text-rose-300 hover:bg-rose-500/10"
                          } disabled:opacity-50`}
                          title="Mark Absent"
                        >
                          <span>🔴</span>
                          <span>Absent</span>
                        </button>

                        {/* Late Button */}
                        <button
                          type="button"
                          disabled={isSessionSubmitted}
                          onClick={() => handleStatusChange(st.roll, "L")}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                            currentStatus === "L"
                              ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30 ring-2 ring-amber-400 scale-105 font-black"
                              : "text-slate-400 hover:text-amber-300 hover:bg-amber-500/10"
                          } disabled:opacity-50`}
                          title="Mark Late"
                        >
                          <span>🟡</span>
                          <span>Late</span>
                        </button>

                        {/* On-Duty Button */}
                        <button
                          type="button"
                          disabled={isSessionSubmitted}
                          onClick={() => handleStatusChange(st.roll, "OD")}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                            currentStatus === "OD"
                              ? "bg-blue-500 text-white shadow-md shadow-blue-500/30 ring-2 ring-blue-400 scale-105 font-black"
                              : "text-slate-400 hover:text-blue-300 hover:bg-blue-500/10"
                          } disabled:opacity-50`}
                          title="Mark On-Duty"
                        >
                          <span>🔵</span>
                          <span>OD</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-slate-950/70 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <UserCheck className="w-4 h-4 text-cyan-400" />
            <span>
              Directly clicking <strong>Present</strong>, <strong>Absent</strong>, or <strong>Late</strong> sets student status. Click <strong>Submit Attendance & Lock</strong> to commit to student records.
            </span>
          </div>
          {!isSessionSubmitted && (
            <button
              type="button"
              onClick={handleSubmitAttendance}
              disabled={saving}
              className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-emerald-950/40"
            >
              {saving ? "Saving..." : "✓ Submit Attendance & Lock Register"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
