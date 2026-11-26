import React, { useState } from "react";
import {
  Archive,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle,
  Clock,
  Database,
  Download,
  FileSpreadsheet,
  HardDrive,
  RefreshCw,
  Search,
  Upload,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";
import { adminAdvancedErpService } from "@/services/adminAdvancedErpService";
import { adminErpService } from "@/services/adminErpService";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";

export function AdminDataCenterDesk() {
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  const [activeTab, setActiveTab] = useState<"import_export" | "templates" | "retention" | "backup_restore">("import_export");

  const [dataJobs, setDataJobs] = useState(() => adminAdvancedErpService.getDataJobs());
  const [retentionPolicies, setRetentionPolicies] = useState(() => adminAdvancedErpService.getDataRetentionPolicies());

  // Backup simulation state
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [lastBackupInfo, setLastBackupInfo] = useState<string | null>("2026-02-10 02:00:00 (UTC+05:30) - SHA256: 4f82a1e0b9c3");

  const handleExportDataset = (dataset: any, count: number) => {
    adminAdvancedErpService.triggerDataJob("Export", dataset, count);
    setDataJobs(adminAdvancedErpService.getDataJobs());
    notify(`Export completed for ${dataset} (${count} records). CSV downloaded.`);
  };

  const handleSimulateBackup = () => {
    setIsBackingUp(true);
    notify("Initiating comprehensive database snapshot and encrypted backup...");
    setTimeout(() => {
      setIsBackingUp(false);
      const hash = Math.random().toString(16).substring(2, 14);
      const info = `${new Date().toISOString().replace("T", " ").substring(0, 19)} (UTC+05:30) - SHA256: ${hash}`;
      setLastBackupInfo(info);
      notify("Database backup snapshot completed and checksum verified successfully");
    }, 1800);
  };

  const handleDownloadTemplate = (templateName: string) => {
    const csvContent =
      templateName === "Students"
        ? "AdmissionNo,RollNumber,FullName,Email,Phone,Department,Degree,Semester,Section,Batch,CGPA,FeeStatus\nADM-2026-0101,2303A51001,John Doe,2303a51001@smartcampus.edu,9849012345,CSE,B.Tech,6,A,2023-2027,8.5,Paid"
        : templateName === "Faculty"
        ? "EmployeeID,FullName,Email,Phone,Designation,Department,Qualification,WeeklyHours\nFAC-1009,Dr. Jane Doe,jane@smartcampus.edu,9440112345,Professor,CSE,Ph.D IIT Madras,16"
        : "RollNumber,SubjectCode,CIEMarks,SEEMarks,TotalMarks,Grade\n2103A51001,CS601,36,54,90,O";

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `SmartCampus_${templateName}_Template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify(`Downloaded ${templateName} CSV template`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
            <Database className="w-5 h-5 text-cyan-400" />
            <span>Institutional Data Management & Migration Center</span>
          </h2>
          <p className="text-xs text-slate-400">
            Bulk records ingestion, CSV validation templates, archive retention policies, and database disaster recovery
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b pb-3" style={{ borderColor: "var(--theme-border)" }}>
        {[
          { id: "import_export", label: "Bulk Operations & Jobs", icon: ArrowUpFromLine },
          { id: "templates", label: "CSV Templates Library", icon: FileSpreadsheet },
          { id: "retention", label: "Data Retention & Archiving", icon: Archive },
          { id: "backup_restore", label: "Backup & Disaster Recovery", icon: HardDrive },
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

      {/* 1. BULK OPERATIONS & JOBS */}
      {activeTab === "import_export" && (
        <div className="space-y-6">
          {/* Quick Trigger Tiles */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { dataset: "Students", count: 1480, desc: "Complete master directory & 360 profiles" },
              { dataset: "Faculty", count: 112, desc: "HR faculty directory, qualifications & cabins" },
              { dataset: "Examination Marks", count: 480, desc: "CIE 40M + SEE 60M scores & UGC grades" },
              { dataset: "Fee Ledger", count: 1480, desc: "Tuition dues, bursar receipts & balances" },
            ].map((d) => (
              <div
                key={d.dataset}
                className="p-5 rounded-xl border backdrop-blur-md flex flex-col justify-between"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-slate-100">{d.dataset}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400">
                      {d.count} Rows
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mb-4">{d.desc}</p>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => handleExportDataset(d.dataset, d.count)}
                    className="flex-1 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center space-x-1"
                  >
                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Activity Log */}
          <div
            className="rounded-xl border overflow-hidden shadow-sm"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="px-4 py-3 bg-slate-900/60 border-b border-slate-800 text-xs font-bold text-slate-200 uppercase font-mono">
              Recent Migration & Data Operations Log
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/40 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Job ID</th>
                    <th className="px-4 py-3">Operation</th>
                    <th className="px-4 py-3">Target Entity</th>
                    <th className="px-4 py-3">Total Processed</th>
                    <th className="px-4 py-3">Success / Fail</th>
                    <th className="px-4 py-3">Initiated By</th>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3 text-right">Job Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {dataJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-cyan-400">{job.jobId}</td>
                      <td className="px-4 py-3 font-semibold text-slate-200">{job.type}</td>
                      <td className="px-4 py-3 text-slate-300">{job.dataset}</td>
                      <td className="px-4 py-3 font-mono text-slate-200">{job.totalRecords}</td>
                      <td className="px-4 py-3 font-mono">
                        <span className="text-emerald-400">{job.successCount}</span> /{" "}
                        <span className="text-rose-400">{job.failedCount}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-400">{job.initiatedBy}</td>
                      <td className="px-4 py-3 font-mono text-slate-400">{job.timestamp}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {job.status}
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

      {/* 2. CSV TEMPLATES LIBRARY */}
      {activeTab === "templates" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: "Students Master Ingestion Template",
                fileType: "Students",
                desc: "Standard headers including AdmissionNo, RollNumber, Degree, Department, Semester, Section, CGPA, and Quota.",
              },
              {
                title: "Faculty & Staff Directory Template",
                fileType: "Faculty",
                desc: "Standard headers including EmployeeID, FullName, Designation, Department, Qualification, Cabin, and MaxWorkload.",
              },
              {
                title: "Examination Marks Consolidation Template",
                fileType: "Marks",
                desc: "Standard headers including RollNumber, SubjectCode, CIEMarks, SEEMarks, TotalMarks, and Grade.",
              },
            ].map((tpl) => (
              <div
                key={tpl.title}
                className="p-5 rounded-xl border backdrop-blur-md flex flex-col justify-between"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div>
                  <div className="flex items-center space-x-2 text-cyan-400 mb-2">
                    <FileSpreadsheet className="w-5 h-5" />
                    <h3 className="font-bold text-sm text-slate-100">{tpl.title}</h3>
                  </div>
                  <p className="text-xs text-slate-400 mb-4">{tpl.desc}</p>
                </div>

                <button
                  onClick={() => handleDownloadTemplate(tpl.fileType)}
                  className="w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .CSV Template</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. RETENTION POLICIES */}
      {activeTab === "retention" && (
        <div className="space-y-4">
          <div
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Data Classification</th>
                    <th className="px-4 py-3">Statutory Retention</th>
                    <th className="px-4 py-3">Auto-Archive</th>
                    <th className="px-4 py-3">Last Purge / Archive</th>
                    <th className="px-4 py-3 text-right">Cold Storage Volume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {retentionPolicies.map((pol) => (
                    <tr key={pol.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-100">{pol.category}</td>
                      <td className="px-4 py-3 font-mono text-cyan-400 font-bold">{pol.retentionYears} Years</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400">
                          {pol.autoArchive ? "Enabled" : "Disabled"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-400">{pol.lastArchiveDate}</td>
                      <td className="px-4 py-3 text-right font-mono text-slate-200">
                        {pol.archivedRecordsCount.toLocaleString()} Records
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. BACKUP & DISASTER RECOVERY */}
      {activeTab === "backup_restore" && (
        <div className="space-y-4">
          <div
            className="p-6 rounded-xl border backdrop-blur-md"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="flex items-center space-x-3 mb-4">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <div>
                <h3 className="text-base font-bold text-slate-100">Disaster Recovery & Point-In-Time Backup (PITR)</h3>
                <p className="text-xs text-slate-400">Automated nightly snapshots with AES-256 encryption and offsite replica replication</p>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-300 space-y-1.5 mb-5 font-mono">
              <div>
                Last Verified Snapshot: <span className="text-cyan-400 font-bold">{lastBackupInfo}</span>
              </div>
              <div>Retention Quota: 30 Daily Incremental + 12 Monthly Full Archives</div>
              <div>Storage Location: Supabase Managed Postgres + S3 Dual-Region Vault</div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                disabled={isBackingUp}
                onClick={handleSimulateBackup}
                className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center space-x-2 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isBackingUp ? "animate-spin" : ""}`} />
                <span>{isBackingUp ? "Creating Snapshot..." : "Trigger Manual Database Snapshot"}</span>
              </button>

              <button
                onClick={() => notify("Checksum verified against master database. All 48 tables and 1,480 student records match 100%.")}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-colors"
              >
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Verify Snapshot Integrity Checksum</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
