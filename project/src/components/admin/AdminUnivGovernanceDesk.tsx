import React, { useState } from "react";
import {
  Award,
  BookOpen,
  Users,
  FileText,
  ShieldAlert,
  Briefcase,
  GraduationCap,
  CheckCircle,
  Clock,
  Search,
  Filter,
  Download,
  Plus,
  ExternalLink,
  QrCode,
  AlertTriangle,
  Calendar,
  Building,
} from "lucide-react";
import { adminAdvancedErpService } from "@/services/adminAdvancedErpService";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";

export function AdminUnivGovernanceDesk() {
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  const [activeTab, setActiveTab] = useState<
    "accreditation" | "policies" | "committees" | "certificates" | "disciplinary" | "alumni" | "research" | "scholarships" | "placements"
  >("accreditation");

  const [searchQuery, setSearchQuery] = useState("");
  const [accreditationMetrics, setAccreditationMetrics] = useState(() => adminAdvancedErpService.getAccreditationMetrics());
  const [policies, setPolicies] = useState(() => adminAdvancedErpService.getPolicies());
  const [committees, setCommittees] = useState(() => adminAdvancedErpService.getCommittees());
  const [committeeMeetings, setCommitteeMeetings] = useState(() => adminAdvancedErpService.getCommitteeMeetings());
  const [certificates, setCertificates] = useState(() => adminAdvancedErpService.getCertificates());
  const [disciplinaryCases, setDisciplinaryCases] = useState(() => adminAdvancedErpService.getDisciplinaryCases());
  const [alumniList, setAlumniList] = useState(() => adminAdvancedErpService.getAlumni());
  const [researchPapers, setResearchPapers] = useState(() => adminAdvancedErpService.getResearchPublications());
  const [scholarships, setScholarships] = useState(() => adminAdvancedErpService.getScholarships());
  const [placements, setPlacements] = useState(() => adminAdvancedErpService.getPlacementDrives());

  // Verification tool state
  const [verifyHashInput, setVerifyHashInput] = useState("");
  const [verifiedCertResult, setVerifiedCertResult] = useState<any | null>(null);
  const [verifyChecked, setVerifyChecked] = useState(false);

  // Generate certificate modal state
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [certStudentName, setCertStudentName] = useState("");
  const [certRollNumber, setCertRollNumber] = useState("");
  const [certType, setCertType] = useState<any>("Bonafide");
  const [certSignatory, setCertSignatory] = useState("Dr. Sunita Varma (Dean Academics)");

  const handleVerifyCert = () => {
    if (!verifyHashInput.trim()) return;
    const res = adminAdvancedErpService.verifyCertificateByHash(verifyHashInput);
    setVerifiedCertResult(res);
    setVerifyChecked(true);
  };

  const handleGenerateCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certStudentName || !certRollNumber) {
      notify("Please fill all required certificate fields");
      return;
    }
    const newCert = adminAdvancedErpService.generateCertificate(certStudentName, certRollNumber, certType, certSignatory);
    setCertificates(adminAdvancedErpService.getCertificates());
    setIsCertModalOpen(false);
    setCertStudentName("");
    setCertRollNumber("");
    notify(`Certificate generated successfully: ${newCert.certificateNumber}`);
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b pb-3" style={{ borderColor: "var(--theme-border)" }}>
        {[
          { id: "accreditation", label: "Accreditation & NAAC/NIRF", icon: Award },
          { id: "policies", label: "Policies & Bylaws", icon: FileText },
          { id: "committees", label: "Committees & Minutes", icon: Users },
          { id: "certificates", label: "Certificate Master & Verifier", icon: CheckCircle },
          { id: "disciplinary", label: "Disciplinary Inquiries", icon: ShieldAlert },
          { id: "alumni", label: "Alumni Network", icon: GraduationCap },
          { id: "research", label: "Research & Grants", icon: BookOpen },
          { id: "scholarships", label: "Scholarships", icon: Award },
          { id: "placements", label: "Placement Drives", icon: Briefcase },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setSearchQuery("");
              }}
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

      {/* 1. ACCREDITATION & NAAC/NIRF */}
      {activeTab === "accreditation" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
                <span>Institutional Accreditation & Quality Assurance (NAAC / NBA / NIRF)</span>
              </h2>
              <p className="text-xs text-slate-400">
                Continuous Criterion compliance, self-study report (SSR) metrics, and evidentiary documents repository
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                NAAC Cycle-3: A++ Standing (CGPA: 3.76)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {accreditationMetrics.map((crit) => (
              <div
                key={crit.id}
                className="p-5 rounded-xl border backdrop-blur-md transition-all hover:border-cyan-500/40"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    {crit.agency} &bull; {crit.criterionCode}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      crit.status === "Compliant"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : crit.status === "In Review"
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    }`}
                  >
                    {crit.status}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-100 mb-2 leading-snug">{crit.criterionTitle}</h4>
                <div className="space-y-1.5 text-xs text-slate-400 mb-4">
                  <div className="flex justify-between">
                    <span>Target Score:</span>
                    <span className="font-mono text-slate-200">{crit.targetScore}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Achieved Benchmark:</span>
                    <span className="font-mono font-bold text-cyan-400">{crit.achievedScore}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Evidentiary Documents:</span>
                    <span className="font-mono text-slate-200">{crit.evidenceDocsCount} files</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Faculty Coordinator:</span>
                    <span className="text-slate-300">{crit.coordinator}</span>
                  </div>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full"
                    style={{ width: `${Math.min(100, (crit.achievedScore / crit.targetScore) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. POLICIES & GOVERNANCE */}
      {activeTab === "policies" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">University Policies & Statutory Bylaws</h2>
              <p className="text-xs text-slate-400">Institutional governing frameworks, codes of conduct, and revision history</p>
            </div>
          </div>

          <div
            className="rounded-xl border overflow-hidden shadow-sm"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Policy Number</th>
                    <th className="px-4 py-3">Policy Title</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Approval Authority</th>
                    <th className="px-4 py-3">Effective Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Document</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {policies.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono text-cyan-400 font-semibold">{p.policyNumber}</td>
                      <td className="px-4 py-3 font-medium text-slate-100">{p.title}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">{p.category}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-400">{p.approvalAuthority}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">{p.effectiveDate}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => notify(`Downloading ${p.policyNumber} PDF (${p.fileSize})...`)}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] transition-colors"
                        >
                          <Download className="w-3 h-3 text-cyan-400" />
                          <span>PDF ({p.fileSize})</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. COMMITTEES & MINUTES */}
      {activeTab === "committees" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Statutory Committees & Meeting Proceedings</h2>
              <p className="text-xs text-slate-400">Institutional governance committees, executive conveners, and recorded action items</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {committees.map((com) => (
              <div
                key={com.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    {com.code}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">{com.meetingFrequency}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-100 mb-2">{com.name}</h3>
                <div className="space-y-1 text-xs text-slate-400 mb-3">
                  <div>
                    <span className="text-slate-500">Chairperson:</span> <span className="text-slate-300">{com.chairperson}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Convener:</span> <span className="text-slate-300">{com.convener}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Members:</span>{" "}
                    <span className="text-slate-300 font-mono">{com.membersCount} Senior Faculty</span>
                  </div>
                </div>
                <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                  Last Convened: <span className="font-mono text-cyan-400">{com.lastMeetingDate}</span>
                </div>
              </div>
            ))}
          </div>

          <div
            className="p-5 rounded-xl border"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <h3 className="text-sm font-bold text-slate-100 mb-3 flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-cyan-400" />
              <span>Recent Committee Proceedings & Action Minutes</span>
            </h3>
            <div className="space-y-3">
              {committeeMeetings.map((mtg) => (
                <div key={mtg.id} className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-cyan-300">{mtg.committeeName}</span>
                    <span className="text-[11px] font-mono text-slate-400">{mtg.meetingDate}</span>
                  </div>
                  <p className="text-xs text-slate-300 mb-2">{mtg.agenda}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      Venue: <span className="text-slate-200">{mtg.venue}</span> ({mtg.attendeesCount} Present)
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Minutes: {mtg.minutesStatus} &bull; {mtg.actionItemsCount} Action Items
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. CERTIFICATES & VERIFIER */}
      {activeTab === "certificates" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Official Certificate Issuance & Verification Portal</h2>
              <p className="text-xs text-slate-400">Tamper-evident Bonafide, Degree, and Conduct certificates with cryptographic hash validation</p>
            </div>
            <button
              onClick={() => setIsCertModalOpen(true)}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Issue New Certificate</span>
            </button>
          </div>

          {/* Verification Bar */}
          <div
            className="p-4 rounded-xl border flex flex-col sm:flex-row items-center gap-3"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="flex-1 w-full relative">
              <QrCode className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Enter 16-character cryptographic verification hash or Certificate Number..."
                value={verifyHashInput}
                onChange={(e) => setVerifyHashInput(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900/60 border border-slate-700 text-xs text-slate-100 font-mono placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <button
              onClick={handleVerifyCert}
              className="w-full sm:w-auto px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors flex items-center justify-center space-x-1.5"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Verify Authenticity</span>
            </button>
          </div>

          {verifyChecked && (
            <div
              className={`p-4 rounded-xl border ${
                verifiedCertResult
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-rose-500/10 border-rose-500/30 text-rose-300"
              }`}
            >
              {verifiedCertResult ? (
                <div className="space-y-1 text-xs">
                  <div className="font-bold flex items-center space-x-1 text-emerald-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>AUTHENTIC INSTITUTIONAL CERTIFICATE VERIFIED</span>
                  </div>
                  <div>
                    Student: <span className="font-semibold text-slate-100">{verifiedCertResult.studentName}</span> (Roll:{" "}
                    {verifiedCertResult.rollNumber})
                  </div>
                  <div>
                    Certificate Type: <span className="font-semibold text-slate-100">{verifiedCertResult.certificateType}</span> &bull; Number:{" "}
                    <span className="font-mono text-cyan-300">{verifiedCertResult.certificateNumber}</span>
                  </div>
                  <div>
                    Issue Date: {verifiedCertResult.issueDate} &bull; Signatory: {verifiedCertResult.authorizedSignatory}
                  </div>
                </div>
              ) : (
                <div className="text-xs font-semibold flex items-center space-x-1 text-rose-400">
                  <AlertTriangle className="w-4 h-4" />
                  <span>INVALID OR UNRECOGNIZED CERTIFICATE HASH. No matching university record located.</span>
                </div>
              )}
            </div>
          )}

          {/* Certificate Records Table */}
          <div
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Certificate Number</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Roll Number</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Issue Date</th>
                    <th className="px-4 py-3">Verification Hash</th>
                    <th className="px-4 py-3">Signatory</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {certificates.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-cyan-400">{c.certificateNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-100">{c.studentName}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">{c.rollNumber}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold text-[10px]">
                          {c.certificateType}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-400">{c.issueDate}</td>
                      <td className="px-4 py-3 font-mono text-[10px] text-emerald-400">{c.verificationHash}</td>
                      <td className="px-4 py-3 text-slate-400">{c.authorizedSignatory}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => notify(`Generating PDF Print copy for ${c.certificateNumber}...`)}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px]"
                        >
                          Print Copy
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. DISCIPLINARY MANAGEMENT */}
      {activeTab === "disciplinary" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Disciplinary Inquiries & Campus Standing</h2>
              <p className="text-xs text-slate-400">Formal committee hearings, student incident reports, and corrective verdicts</p>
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
                    <th className="px-4 py-3">Case ID</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Roll Number</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Offense Category</th>
                    <th className="px-4 py-3">Hearing Date</th>
                    <th className="px-4 py-3">Verdict</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {disciplinaryCases.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-rose-400">{d.caseNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-100">{d.studentName}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">{d.rollNumber}</td>
                      <td className="px-4 py-3 text-slate-400">{d.department}</td>
                      <td className="px-4 py-3 text-slate-300">{d.offenseCategory}</td>
                      <td className="px-4 py-3 font-mono text-slate-400">{d.hearingDate}</td>
                      <td className="px-4 py-3 font-medium text-amber-300">{d.verdict}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            d.status === "Resolved"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                          }`}
                        >
                          {d.status}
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

      {/* 6. ALUMNI MANAGEMENT */}
      {activeTab === "alumni" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Alumni Directory & Mentorship Network</h2>
              <p className="text-xs text-slate-400">Graduates directory, corporate affiliations, endowment contributions, and mentorship</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alumniList.map((alm) => (
              <div
                key={alm.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-slate-100">{alm.fullName}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    {alm.graduationBatch}
                  </span>
                </div>
                <div className="text-xs text-slate-300 mb-1">
                  {alm.currentDesignation} at <span className="font-semibold text-cyan-300">{alm.currentCompany}</span>
                </div>
                <div className="text-[11px] text-slate-400 mb-3">
                  {alm.degree} &bull; {alm.location}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px]">
                  <span className="text-emerald-400 font-semibold">
                    {alm.willingToMentor ? "Available for Mentoring" : "General Network"}
                  </span>
                  <span className="font-mono text-slate-300">Donations: {alm.totalDonationFormatted || "N/A"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. RESEARCH & GRANTS */}
      {activeTab === "research" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Faculty Research Publications & Funded Grants</h2>
              <p className="text-xs text-slate-400">Scopus/Web of Science indexed papers, government research sponsorships, and citations</p>
            </div>
          </div>

          <div className="space-y-3">
            {researchPapers.map((paper) => (
              <div
                key={paper.id}
                className="p-4 rounded-xl border transition-all hover:border-cyan-500/40"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {paper.indexing} &bull; {paper.publicationYear}
                  </span>
                  <span className="text-xs font-mono font-bold text-cyan-400">{paper.citations} Citations</span>
                </div>
                <h3 className="text-sm font-bold text-slate-100 mb-1">{paper.paperTitle}</h3>
                <div className="text-xs text-slate-400 mb-2">
                  Primary Investigator: <span className="text-slate-200">{paper.primaryAuthor}</span> ({paper.department}) &bull; Published
                  in <span className="italic text-slate-300">{paper.journalOrConference}</span>
                </div>
                {paper.fundingAgency && (
                  <div className="flex items-center space-x-2 text-[11px] text-emerald-400 font-mono">
                    <span>Grant: {paper.grantAmountFormatted}</span>
                    <span>&bull;</span>
                    <span>Agency: {paper.fundingAgency}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. SCHOLARSHIPS */}
      {activeTab === "scholarships" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Scholarship Management & Financial Aids</h2>
              <p className="text-xs text-slate-400">Government fee reimbursement, endowment fellowships, and merit aid disbursements</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scholarships.map((sch) => (
              <div
                key={sch.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    {sch.code}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {sch.status}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-100 mb-2">{sch.title}</h3>
                <div className="space-y-1 text-xs text-slate-400 mb-3">
                  <div>
                    Category: <span className="text-slate-200 font-semibold">{sch.category}</span>
                  </div>
                  <div>
                    Disbursement Amount: <span className="font-mono text-emerald-400 font-bold">{sch.disbursementAmountFormatted}</span>
                  </div>
                  <div>
                    Eligible CGPA Cutoff: <span className="font-mono text-cyan-400 font-bold">&ge; {sch.minCgpa}</span>
                  </div>
                  <div>
                    Total Active Beneficiaries: <span className="font-mono text-slate-200">{sch.totalBeneficiaries} Students</span>
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-800">
                  Application Deadline: <span className="font-mono text-slate-300">{sch.applicationDeadline}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. PLACEMENT DRIVES MASTER */}
      {activeTab === "placements" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Campus Placement & Internship Drives Master</h2>
              <p className="text-xs text-slate-400">Institutional recruitment schedules, corporate packages, and offer tracking</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {placements.map((plc) => (
              <div
                key={plc.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-base font-bold text-slate-100">{plc.companyName}</span>
                  <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {plc.ctcLpaFormatted}
                  </span>
                </div>
                <div className="text-xs text-cyan-300 font-medium mb-3">{plc.roleTitle}</div>
                <div className="space-y-1.5 text-xs text-slate-400 mb-4">
                  <div className="flex justify-between">
                    <span>Eligible Branches:</span>
                    <span className="text-slate-200">{plc.eligibleDepartments.join(", ")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Drive Schedule Date:</span>
                    <span className="font-mono text-slate-200">{plc.driveDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Registered Students:</span>
                    <span className="font-mono text-slate-200">{plc.registeredCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Offers Released:</span>
                    <span className="font-mono text-emerald-400 font-bold">{plc.offersReleased}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px]">
                  <span className="text-slate-400 font-mono">Code: {plc.driveCode}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    {plc.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GENERATE CERTIFICATE MODAL */}
      {isCertModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-md p-6 rounded-2xl border shadow-2xl relative"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-cyan-400" />
              <span>Issue Official Student Certificate</span>
            </h3>

            <form onSubmit={handleGenerateCert} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Student Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aditya Verma"
                  value={certStudentName}
                  onChange={(e) => setCertStudentName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Roll Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2103A51001"
                  value={certRollNumber}
                  onChange={(e) => setCertRollNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Certificate Type</label>
                <select
                  value={certType}
                  onChange={(e) => setCertType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Bonafide">Bonafide Student Certificate</option>
                  <option value="Course Completion">Course Completion Certificate</option>
                  <option value="Transfer">Transfer Certificate (TC)</option>
                  <option value="Degree">Provisional Degree Certificate</option>
                  <option value="Character & Conduct">Character & Conduct Certificate</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Authorized Signatory</label>
                <input
                  type="text"
                  value={certSignatory}
                  onChange={(e) => setCertSignatory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCertModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-colors"
                >
                  Generate & Authenticate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
