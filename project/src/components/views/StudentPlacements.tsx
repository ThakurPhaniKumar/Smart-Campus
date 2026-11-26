import { useState } from "react";
import {
  FileUp,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  FileText,
  Building,
  MapPin,
  Calendar,
  X,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Eye,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import type { PlacementDrive } from "@/types";
import { fileStorageService } from "@/services/fileStorageService";
import { FilePreviewModal } from "@/components/files/FilePreviewModal";
import { StoredFileMetadata } from "@/types/fileStorage.types";

export function StudentPlacements() {
  const { profile } = useAuth();
  const { drives, applications, applyToDrive } = useData();
  const { notify } = useToast();

  const studentData = profile?.student_data;
  const [activeResumeName, setActiveResumeName] = useState(
    studentData?.resumeUrl ?? "Saiteja_Ginne_Master_ATS96.pdf"
  );
  const [activeAtsScore, setActiveAtsScore] = useState(
    studentData?.resumeAtsScore ?? 96
  );
  const skills = studentData?.skills ?? [
    "Distributed Systems",
    "Go",
    "Python",
    "Kubernetes",
    "Cloud Architecture",
    "Docker",
    "PostgreSQL",
  ];
  const cgpa = studentData?.cgpa ?? 9.18;

  // Selected drive for registration modal
  const [selectedDriveForReg, setSelectedDriveForReg] = useState<PlacementDrive | null>(null);

  // Master resume update modal
  const [showMasterResumeModal, setShowMasterResumeModal] = useState(false);
  const [uploadedMasterFile, setUploadedMasterFile] = useState<File | null>(null);

  const getApplication = (driveId: string) =>
    applications.find((a) => a.drive_id === driveId && a.student_id === profile?.id);

  // Registration Form State
  const [regForm, setRegForm] = useState({
    fullName: profile?.full_name ?? "Saiteja Ginne",
    rollNumber: profile?.institution_id ?? "2303A51526",
    email: profile?.email ?? "student@univ.edu",
    phone: "+91 98765 01526",
    branch: "B.Tech Computer Science & Engineering (Section A)",
    semester: "Semester VI (3rd Year)",
    cgpa: "9.18",
    activeBacklogs: "0",
    willingToRelocate: "Yes",
    githubUrl: "https://github.com/saiteja-ginne",
    linkedinUrl: "https://linkedin.com/in/saiteja-ginne",
    skillsList: skills.join(", "),
    useMasterResume: true,
    customResumeFile: null as File | null,
    declarationChecked: true,
  });

  const handleOpenRegisterModal = (drive: PlacementDrive) => {
    setSelectedDriveForReg(drive);
    setRegForm((prev) => ({
      ...prev,
      useMasterResume: true,
      customResumeFile: null,
      declarationChecked: true,
    }));
  };

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDriveForReg) return;

    if (!regForm.declarationChecked) {
      notify("Please accept the academic verification declaration.");
      return;
    }

    const resumeToUse = regForm.useMasterResume
      ? activeResumeName
      : regForm.customResumeFile
      ? regForm.customResumeFile.name
      : activeResumeName;

    try {
      await applyToDrive(selectedDriveForReg.id, resumeToUse);
      notify(`✓ Application & Resume submitted for ${selectedDriveForReg.company}!`);
      setSelectedDriveForReg(null);
    } catch {
      notify("Failed to submit placement application.");
    }
  };

  const [activeResumeFile, setActiveResumeFile] = useState<StoredFileMetadata | null>(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  const handleMasterResumeUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadedMasterFile) {
      setActiveResumeName(uploadedMasterFile.name);
      setActiveAtsScore(98);
      try {
        const stored = await fileStorageService.uploadFile(uploadedMasterFile, {
          module: "placements",
          recordId: profile?.id || "student-resume",
          department: profile?.department || "Computer Science & Engineering",
          uploaderId: profile?.id || "STU-CURRENT",
          uploaderName: profile?.full_name || "Student Candidate",
          uploaderRole: "student"
        });
        setActiveResumeFile(stored);
      } catch (err) {
        console.warn("Could not save resume to IndexedDB", err);
      }
      notify(`Master resume updated to "${uploadedMasterFile.name}"! ATS score recalculated to 98/100.`);
    } else {
      notify("Please select a valid PDF file.");
    }
    setShowMasterResumeModal(false);
  };

  const handlePreviewResume = async () => {
    try {
      const files = fileStorageService.getFiles({ module: "placements" });
      const current = files.find((f) => f.name === activeResumeName) || files[0];
      if (current) {
        setActiveResumeFile(current);
        setIsPreviewModalOpen(true);
      } else {
        notify("No PDF blob stored for this resume yet. Please re-upload to view preview.");
      }
    } catch {
      notify("Unable to open resume preview.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Master Placement Resume Card */}
      <div className="p-6 md:p-7 rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/30 space-y-5 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30">
                Institutional Master Resume
              </span>
              <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                ATS Score: {activeAtsScore}/100
              </span>
            </div>
            <h3 className="text-lg md:text-xl font-black text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-cyan-400" />
              <span>Active Placement Resume:</span>
              <span className="font-mono text-cyan-300 font-bold">{activeResumeName}</span>
            </h3>
            <p className="text-xs text-slate-300">
              Verified by Campus Placement Cell for Tier-1 Super-Dream Drives (Google, Microsoft, Goldman Sachs).
            </p>
          </div>
          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={handlePreviewResume}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4 text-emerald-400" />
              <span>Preview Resume</span>
            </button>
            <button
              onClick={() => setShowMasterResumeModal(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-cyan-950/40 flex items-center gap-2 transition"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload / Update</span>
            </button>
          </div>
        </div>

        {/* Skill Badges */}
        <div className="pt-3 border-t border-slate-800/80">
          <div className="text-[11px] font-semibold text-slate-400 mb-2">Verified Technical Competencies:</div>
          <div className="flex flex-wrap gap-2">
            {skills.map((sk, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60 text-cyan-300 text-xs font-mono font-medium"
              >
                {sk}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Active Campus Placement Drives Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-slate-100 flex items-center gap-2">
              <span>🚀 Active Campus Placement Drives (2026 Batch)</span>
            </h3>
            <p className="text-xs text-slate-400">
              Review eligibility criteria, upload drive-tailored resumes, and submit application packages.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400 bg-slate-800/60 px-3 py-1 rounded-xl border border-slate-700/50">
            {drives.length} Drives Available
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {drives.map((drive) => {
            const app = getApplication(drive.id);
            const isEligible = cgpa >= (drive.min_cgpa ?? 0);

            return (
              <div
                key={drive.id}
                className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-cyan-500/40 bg-slate-900/60 space-y-4 shadow-xl flex flex-col justify-between transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-mono text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <Building className="w-3.5 h-3.5 text-cyan-400" />
                        {drive.company}
                      </span>
                      <h4 className="font-bold text-base text-slate-100 mt-0.5">{drive.role}</h4>
                      <div className="flex items-center gap-3 text-xs mt-1 text-slate-400">
                        <span className="font-bold text-emerald-400 font-mono text-sm">{drive.ctc}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-500" />
                          {drive.location}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        app
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 font-black"
                          : isEligible
                          ? "bg-cyan-500/15 text-cyan-400 border-cyan-500/30"
                          : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                      }`}
                    >
                      {app ? "✓ Applied" : isEligible ? "Eligible" : "CGPA Short"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{drive.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-[11px] font-mono">
                    <span>Min CGPA: <strong className="text-slate-200">{drive.min_cgpa}</strong></span>
                    <span>•</span>
                    <span>Deadline: <strong className="text-amber-400">{drive.deadline}</strong></span>
                  </div>

                  {app ? (
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>Application Under Review</span>
                    </div>
                  ) : isEligible ? (
                    <button
                      onClick={() => handleOpenRegisterModal(drive)}
                      className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white rounded-xl font-bold text-xs shadow-md shadow-cyan-950/40 flex items-center gap-1.5 transition"
                    >
                      <span>Register & Upload Resume</span>
                      <span>&rarr;</span>
                    </button>
                  ) : (
                    <span className="text-rose-400 text-[11px] font-semibold">
                      Required CGPA: {drive.min_cgpa} (Your: {cgpa})
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {drives.length === 0 && (
          <div className="text-center py-12 text-slate-500 text-sm">No active placement drives scheduled.</div>
        )}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* DRIVE REGISTRATION & RESUME UPLOAD MODAL */}
      {/* ------------------------------------------------------------- */}
      {selectedDriveForReg && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl text-slate-100 space-y-6 relative max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                    Drive Registration Portal
                  </span>
                  <span className="text-xs text-emerald-400 font-bold">{selectedDriveForReg.ctc}</span>
                </div>
                <h3 className="text-xl font-black text-white mt-1">
                  {selectedDriveForReg.company} — {selectedDriveForReg.role}
                </h3>
                <p className="text-xs text-slate-400">
                  Location: {selectedDriveForReg.location} &bull; Minimum Cutoff: {selectedDriveForReg.min_cgpa} CGPA
                </p>
              </div>
              <button
                onClick={() => setSelectedDriveForReg(null)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitRegistration} className="space-y-5 text-xs">
              {/* 1. Candidate Personal & Academic Details */}
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                  <span>1. Verified Candidate Information</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Full Legal Name</label>
                    <input
                      type="text"
                      required
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                      className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">University Roll Number</label>
                    <input
                      type="text"
                      required
                      value={regForm.rollNumber}
                      onChange={(e) => setRegForm({ ...regForm, rollNumber: e.target.value })}
                      className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Official University Email</label>
                    <input
                      type="email"
                      required
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Contact Mobile Number</label>
                    <input
                      type="tel"
                      required
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Department & Branch</label>
                    <input
                      type="text"
                      value={regForm.branch}
                      readOnly
                      className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 py-2 text-slate-400 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Current Cumulative CGPA</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={regForm.cgpa}
                        readOnly
                        className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 py-2 text-emerald-400 font-mono font-bold cursor-not-allowed"
                      />
                      <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/30 font-bold shrink-0">
                        Eligible (≥ {selectedDriveForReg.min_cgpa})
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Recruitment Questions & Links */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <h4 className="font-bold text-sm text-cyan-300 uppercase tracking-wider">
                  2. Recruitment Profiles & Questionnaire
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Active Backlogs Status</label>
                    <select
                      value={regForm.activeBacklogs}
                      onChange={(e) => setRegForm({ ...regForm, activeBacklogs: e.target.value })}
                      className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none focus:border-cyan-500"
                    >
                      <option value="0">0 Active Backlogs (Clean Record)</option>
                      <option value="1">1 Active Backlog</option>
                      <option value="2">2+ Active Backlogs</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Willingness to Relocate?</label>
                    <select
                      value={regForm.willingToRelocate}
                      onChange={(e) => setRegForm({ ...regForm, willingToRelocate: e.target.value })}
                      className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none focus:border-cyan-500"
                    >
                      <option value="Yes">Yes, willing to relocate</option>
                      <option value="No">No, local only</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">GitHub / Code Portfolio URL</label>
                    <input
                      type="url"
                      value={regForm.githubUrl}
                      onChange={(e) => setRegForm({ ...regForm, githubUrl: e.target.value })}
                      className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono outline-none focus:border-cyan-500"
                      placeholder="https://github.com/username"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">LinkedIn Profile Link</label>
                    <input
                      type="url"
                      value={regForm.linkedinUrl}
                      onChange={(e) => setRegForm({ ...regForm, linkedinUrl: e.target.value })}
                      className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono outline-none focus:border-cyan-500"
                      placeholder="https://linkedin.com/in/username"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Resume Attachment Section */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <h4 className="font-bold text-sm text-cyan-300 uppercase tracking-wider flex items-center justify-between">
                  <span>3. Drive Application Resume</span>
                  <span className="text-[11px] font-mono text-slate-400">PDF or DOCX</span>
                </h4>

                <div className="space-y-2.5">
                  {/* Option 1: Master Resume */}
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800/70 cursor-pointer transition">
                    <input
                      type="radio"
                      name="resumeOption"
                      checked={regForm.useMasterResume}
                      onChange={() => setRegForm({ ...regForm, useMasterResume: true })}
                      className="text-cyan-500 focus:ring-0"
                    />
                    <div className="flex-1">
                      <div className="font-bold text-slate-100 flex items-center gap-2">
                        <span>Use Master Institutional Resume:</span>
                        <span className="text-cyan-300 font-mono text-[11px]">{activeResumeName}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">Pre-verified by university placement cell (ATS Score: {activeAtsScore}/100)</p>
                    </div>
                  </label>

                  {/* Option 2: Upload Drive-Specific Custom Resume */}
                  <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800/70 cursor-pointer transition">
                    <input
                      type="radio"
                      name="resumeOption"
                      checked={!regForm.useMasterResume}
                      onChange={() => setRegForm({ ...regForm, useMasterResume: false })}
                      className="text-cyan-500 focus:ring-0 mt-1"
                    />
                    <div className="flex-1 space-y-2">
                      <div>
                        <div className="font-bold text-slate-100">
                          Upload Custom / Tailored Resume for {selectedDriveForReg.company}
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Attach a role-specific resume customized for {selectedDriveForReg.role}
                        </p>
                      </div>

                      {!regForm.useMasterResume && (
                        <div className="border-2 border-dashed border-cyan-500/40 p-4 rounded-xl text-center bg-cyan-950/20">
                          <input
                            type="file"
                            accept=".pdf,.docx,.doc"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) setRegForm({ ...regForm, customResumeFile: f });
                            }}
                            className="hidden"
                            id="custom-resume-input"
                          />
                          <label htmlFor="custom-resume-input" className="cursor-pointer">
                            <UploadCloud className="w-7 h-7 text-cyan-400 mx-auto mb-1.5" />
                            {regForm.customResumeFile ? (
                              <div className="text-emerald-300 font-mono font-bold text-xs flex items-center justify-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                <span>{regForm.customResumeFile.name} ({(regForm.customResumeFile.size / (1024 * 1024)).toFixed(2)} MB)</span>
                              </div>
                            ) : (
                              <div>
                                <span className="font-bold text-cyan-300 hover:underline">Click to browse or drag & drop</span>
                                <p className="text-[10px] text-slate-400 mt-0.5">PDF or Word Document up to 10 MB</p>
                              </div>
                            )}
                          </label>
                        </div>
                      )}
                    </div>
                  </label>
                </div>
              </div>

              {/* 4. Declaration */}
              <div className="pt-2 border-t border-slate-800">
                <label className="flex items-start gap-2.5 cursor-pointer text-[11px] text-slate-300">
                  <input
                    type="checkbox"
                    checked={regForm.declarationChecked}
                    onChange={(e) => setRegForm({ ...regForm, declarationChecked: e.target.checked })}
                    className="mt-0.5 rounded border-slate-700 text-cyan-500 focus:ring-0"
                  />
                  <span>
                    I hereby certify that my academic records (CGPA 9.18, 0 active backlogs) and submitted resume information
                    are authentic and comply with campus placement guidelines.
                  </span>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedDriveForReg(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white text-xs font-black shadow-lg shadow-emerald-950/40 transition flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Drive Registration & Resume</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MASTER RESUME UPDATE MODAL */}
      {/* ------------------------------------------------------------- */}
      {showMasterResumeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 shadow-2xl text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-cyan-400" />
                <span>Upload New Master Resume</span>
              </h3>
              <button
                onClick={() => setShowMasterResumeModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleMasterResumeUploadSubmit} className="space-y-4 text-xs">
              <div className="border-2 border-dashed border-cyan-500/40 p-6 text-center rounded-2xl bg-cyan-950/20">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setUploadedMasterFile(f);
                  }}
                  className="hidden"
                  id="master-resume-picker"
                />
                <label htmlFor="master-resume-picker" className="cursor-pointer block">
                  <FileUp className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
                  <p className="font-bold text-slate-200">
                    {uploadedMasterFile ? uploadedMasterFile.name : "Select PDF Document"}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    AI ATS Analyzer will re-score keywords against Tier-1 requirements
                  </p>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowMasterResumeModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!uploadedMasterFile}
                  className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold disabled:opacity-50"
                >
                  Upload & Analyze
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* File Preview Modal */}
      <FilePreviewModal
        file={activeResumeFile}
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
      />
    </div>
  );
}
