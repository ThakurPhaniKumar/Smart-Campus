import React, { useState } from "react";
import {
  Users,
  AlertTriangle,
  MessageSquare,
  Calendar,
  CheckCircle,
  FileCheck,
  Send,
  Plus,
  Search,
  Sparkles,
  Phone,
  Mail,
  GraduationCap,
  Clock,
} from "lucide-react";
import { adminAdvancedErpService } from "@/services/adminAdvancedErpService";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import { AdminMentorAllocationDesk } from "./AdminMentorAllocationDesk";

export function AdminStudentLifecycleDesk() {
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  const [activeTab, setActiveTab] = useState<
    "lifecycle_stages" | "risk_monitoring" | "parent_comms" | "counseling" | "no_dues"
  >("lifecycle_stages");

  const [lifecycleStages, setLifecycleStages] = useState(() => adminAdvancedErpService.getStudentLifecycleStages());
  const [riskAlerts, setRiskAlerts] = useState(() => adminAdvancedErpService.getAcademicRiskAlerts());
  const [parentLogs, setParentLogs] = useState(() => adminAdvancedErpService.getParentNotificationLogs());
  const [counselingAppts, setCounselingAppts] = useState(() => adminAdvancedErpService.getCounselingAppointments());
  const [noDuesList, setNoDuesList] = useState(() => adminAdvancedErpService.getNoDuesClearances());

  // Parent alert modal
  const [isParentModalOpen, setIsParentModalOpen] = useState(false);
  const [pStudentName, setPStudentName] = useState("");
  const [pRoll, setPRoll] = useState("");
  const [pParentName, setPParentName] = useState("");
  const [pChannel, setPChannel] = useState<any>("WhatsApp");
  const [pCategory, setPCategory] = useState<any>("Attendance Deficit");

  // Counseling modal
  const [isCounselingModalOpen, setIsCounselingModalOpen] = useState(false);
  const [cStudentName, setCStudentName] = useState("");
  const [cRoll, setCRoll] = useState("");
  const [cMentor, setCMentor] = useState("Dr. Sunita Varma");
  const [cDate, setCDate] = useState("2026-02-18");
  const [cSlot, setCSlot] = useState("03:30 PM - 04:15 PM");
  const [cFocus, setCFocus] = useState<any>("Academic Progression");
  const [cNotes, setCNotes] = useState("");

  const handleSendParentNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pStudentName || !pRoll || !pParentName) {
      notify("Please fill all student and parent details");
      return;
    }
    const newLog = adminAdvancedErpService.sendParentNotification({
      studentName: pStudentName,
      rollNumber: pRoll,
      parentName: pParentName,
      channel: pChannel,
      messageCategory: pCategory,
    });
    setParentLogs(adminAdvancedErpService.getParentNotificationLogs());
    setIsParentModalOpen(false);
    setPStudentName("");
    setPRoll("");
    setPParentName("");
    notify(`Notification dispatched to ${newLog.parentName} via ${newLog.channel}`);
  };

  const handleScheduleCounseling = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cStudentName || !cRoll) {
      notify("Please provide student details");
      return;
    }
    const newAppt = adminAdvancedErpService.scheduleCounselingAppointment({
      studentName: cStudentName,
      rollNumber: cRoll,
      mentorName: cMentor,
      appointmentDate: cDate,
      timeSlot: cSlot,
      focusArea: cFocus,
      notes: cNotes || "Review semester progress and attendance compliance.",
    });
    setCounselingAppts(adminAdvancedErpService.getCounselingAppointments());
    setIsCounselingModalOpen(false);
    setCStudentName("");
    setCRoll("");
    setCNotes("");
    notify(`Counseling appointment confirmed with ${newAppt.mentorName}`);
  };

  const handleToggleNoDues = (
    id: string,
    field: "libraryCleared" | "labCleared" | "hostelCleared" | "accountsCleared" | "sportsCleared",
    currentVal: boolean
  ) => {
    adminAdvancedErpService.updateNoDuesClearance(id, field, !currentVal);
    setNoDuesList(adminAdvancedErpService.getNoDuesClearances());
    notify("Department clearance status updated");
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b pb-3" style={{ borderColor: "var(--theme-border)" }}>
        {[
          { id: "lifecycle_stages", label: "Lifecycle Stages", icon: Users },
          { id: "risk_monitoring", label: "Early Warning & Risk Alerts", icon: AlertTriangle },
          { id: "parent_comms", label: "Parent Communications Desk", icon: MessageSquare },
          { id: "counseling", label: "Mentorship & Counseling", icon: Calendar },
          { id: "no_dues", label: "Graduation No-Dues Console", icon: FileCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-sm"
                  : isDarkMode
                  ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. LIFECYCLE STAGES */}
      {activeTab === "lifecycle_stages" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Student 360° Academic Lifecycle Stages</h2>
              <p className="text-xs text-slate-400">Tracking candidate evolution from Induction to Graduation & Alumni Transition</p>
            </div>
          </div>

          <div
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Roll Number</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Semester</th>
                    <th className="px-4 py-3">Lifecycle Phase</th>
                    <th className="px-4 py-3">Academic Standing</th>
                    <th className="px-4 py-3">Faculty Mentor</th>
                    <th className="px-4 py-3 text-right">Placement Readiness</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {lifecycleStages.map((stg) => (
                    <tr key={stg.rollNumber} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-cyan-400">{stg.rollNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-100">{stg.studentName}</td>
                      <td className="px-4 py-3 text-slate-400">{stg.department}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">Sem {stg.semester}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {stg.stage}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            stg.academicStanding === "Good Standing"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                          }`}
                        >
                          {stg.academicStanding}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-300">{stg.facultyMentor}</td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-cyan-400">{stg.placementReadinessScore}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. ACADEMIC RISK EARLY WARNING */}
      {activeTab === "risk_monitoring" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Academic Risk Early Warning System (EWS)</h2>
              <p className="text-xs text-slate-400">Algorithmic alerts triggered by critical attendance shortages (&lt;65%) and CIE failures</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {riskAlerts.map((alert) => (
              <div
                key={alert.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-slate-100">{alert.studentName}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      alert.severity === "Critical"
                        ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                        : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                    }`}
                  >
                    {alert.severity} Risk
                  </span>
                </div>
                <div className="text-xs text-rose-300 font-semibold mb-2">Factor: {alert.riskFactor}</div>
                <div className="space-y-1 text-xs text-slate-400 mb-3">
                  <div>
                    Roll Number: <span className="font-mono text-slate-300">{alert.rollNumber}</span> ({alert.department})
                  </div>
                  <div>Assigned Mentor: {alert.mentorName}</div>
                  <div>Parent Alerted: {alert.parentContacted ? "Yes (via SMS/WhatsApp)" : "Pending"}</div>
                </div>
                <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 text-xs text-slate-300 mb-3">
                  <span className="font-semibold text-slate-200">Intervention Plan:</span> {alert.actionPlan}
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                  <span>Status: {alert.status}</span>
                  <button
                    onClick={() => {
                      adminAdvancedErpService.resolveRiskAlert(alert.id, "Remedial program completed; student attendance verified.");
                      setRiskAlerts(adminAdvancedErpService.getAcademicRiskAlerts());
                      notify("Risk alert closed successfully");
                    }}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                  >
                    Close Alert
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. PARENT COMMUNICATIONS DESK */}
      {activeTab === "parent_comms" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Parent Communication & Notification Dispatch Desk</h2>
              <p className="text-xs text-slate-400">Multi-channel broadcast logs for attendance deficits, exam results, and bursar reminders</p>
            </div>
            <button
              onClick={() => setIsParentModalOpen(true)}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Parent Notification</span>
            </button>
          </div>

          <div
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Roll Number</th>
                    <th className="px-4 py-3">Parent Name</th>
                    <th className="px-4 py-3">Channel</th>
                    <th className="px-4 py-3">Message Category</th>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3 text-right">Delivery Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {parentLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-100">{log.studentName}</td>
                      <td className="px-4 py-3 font-mono text-cyan-400">{log.rollNumber}</td>
                      <td className="px-4 py-3 text-slate-300">{log.parentName}</td>
                      <td className="px-4 py-3 font-semibold text-indigo-300">{log.channel}</td>
                      <td className="px-4 py-3 text-slate-200">{log.messageCategory}</td>
                      <td className="px-4 py-3 font-mono text-slate-400">{log.timestamp}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {log.deliveryStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. MENTORSHIP & COUNSELING */}
      {activeTab === "counseling" && (
        <div className="space-y-6">
          <AdminMentorAllocationDesk />

          <div className="pt-6 border-t border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-100">Mentorship Sessions & Scheduled Counseling Logs</h2>
                <p className="text-xs text-slate-400">1-on-1 student academic mentoring logs, career guidance plans, and counseling consultations</p>
              </div>
              <button
                onClick={() => setIsCounselingModalOpen(true)}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Schedule Mentoring Session</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {counselingAppts.map((cns) => (
                <div
                  key={cns.id}
                  className="p-5 rounded-xl border backdrop-blur-md"
                  style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-slate-100">{cns.studentName}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        cns.status === "Completed"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                      }`}
                    >
                      {cns.status}
                    </span>
                  </div>
                  <div className="text-xs text-cyan-300 font-semibold mb-2">Focus: {cns.focusArea}</div>
                  <div className="space-y-1 text-xs text-slate-400 mb-3">
                    <div>
                      Roll: <span className="font-mono text-slate-300">{cns.rollNumber}</span> &bull; Mentor: {cns.mentorName}
                    </div>
                    <div>
                      Slot: {cns.appointmentDate} at {cns.timeSlot}
                    </div>
                  </div>
                  <p className="p-2.5 rounded bg-slate-900/60 border border-slate-800 text-xs text-slate-300 italic">{cns.notes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. GRADUATION NO-DUES CONSOLE */}
      {activeTab === "no_dues" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Graduation Multi-Department No-Dues Console</h2>
              <p className="text-xs text-slate-400">Institutional clearance across Central Library, Laboratories, Hostels, Accounts & Sports</p>
            </div>
          </div>

          <div
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Roll Number</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3 text-center">Library</th>
                    <th className="px-4 py-3 text-center">Laboratories</th>
                    <th className="px-4 py-3 text-center">Hostels</th>
                    <th className="px-4 py-3 text-center">Bursar Accounts</th>
                    <th className="px-4 py-3 text-center">Sports Board</th>
                    <th className="px-4 py-3 text-right">Degree Clearance Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {noDuesList.map((nd) => (
                    <tr key={nd.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-cyan-400">{nd.rollNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-100">{nd.studentName}</td>
                      <td className="px-4 py-3 text-slate-400">{nd.department}</td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleToggleNoDues(nd.id, "libraryCleared", nd.libraryCleared)}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            nd.libraryCleared ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                          }`}
                        >
                          {nd.libraryCleared ? "Cleared" : "Due"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleToggleNoDues(nd.id, "labCleared", nd.labCleared)}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            nd.labCleared ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                          }`}
                        >
                          {nd.labCleared ? "Cleared" : "Due"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleToggleNoDues(nd.id, "hostelCleared", nd.hostelCleared)}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            nd.hostelCleared ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                          }`}
                        >
                          {nd.hostelCleared ? "Cleared" : "Due"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleToggleNoDues(nd.id, "accountsCleared", nd.accountsCleared)}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            nd.accountsCleared ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                          }`}
                        >
                          {nd.accountsCleared ? "Cleared" : "Due"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleToggleNoDues(nd.id, "sportsCleared", nd.sportsCleared)}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            nd.sportsCleared ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                          }`}
                        >
                          {nd.sportsCleared ? "Cleared" : "Due"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            nd.overallStatus === "Approved For Degree"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}
                        >
                          {nd.overallStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PARENT ALERT MODAL */}
      {isParentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-md p-6 rounded-2xl border shadow-2xl relative"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center space-x-2">
              <Send className="w-5 h-5 text-cyan-400" />
              <span>Dispatch Parent Notification</span>
            </h3>

            <form onSubmit={handleSendParentNotification} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Student Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={pStudentName}
                  onChange={(e) => setPStudentName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Roll Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 2103A51003"
                    value={pRoll}
                    onChange={(e) => setPRoll(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Parent Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mr. Arvind Sharma"
                    value={pParentName}
                    onChange={(e) => setPParentName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Delivery Channel</label>
                  <select
                    value={pChannel}
                    onChange={(e) => setPChannel(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="WhatsApp">WhatsApp Gateway</option>
                    <option value="SMS">Direct SMS Gateway</option>
                    <option value="Email">Official Email</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Attendance Deficit">Attendance Deficit Warning</option>
                    <option value="Midterm Results">Midterm CIE Results</option>
                    <option value="Fee Reminder">Tuition Fee Due Notice</option>
                    <option value="General Circular">Institutional Circular</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsParentModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold">
                  Send Notification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COUNSELING MODAL */}
      {isCounselingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-md p-6 rounded-2xl border shadow-2xl relative"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-cyan-400" />
              <span>Schedule Mentoring Session</span>
            </h3>

            <form onSubmit={handleScheduleCounseling} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Student Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sneha Reddy"
                  value={cStudentName}
                  onChange={(e) => setCStudentName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Roll Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 2103A51002"
                    value={cRoll}
                    onChange={(e) => setCRoll(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Mentor Name</label>
                  <input
                    type="text"
                    value={cMentor}
                    onChange={(e) => setCMentor(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Date</label>
                  <input
                    type="date"
                    value={cDate}
                    onChange={(e) => setCDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Focus Area</label>
                  <select
                    value={cFocus}
                    onChange={(e) => setCFocus(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Academic Progression">Academic Progression</option>
                    <option value="Career & Placement">Career & Placement</option>
                    <option value="Personal Counseling">Personal Counseling</option>
                    <option value="Attendance Recovery">Attendance Recovery</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Initial Discussion Notes</label>
                <textarea
                  rows={2}
                  placeholder="Notes for discussion..."
                  value={cNotes}
                  onChange={(e) => setCNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCounselingModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold">
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
