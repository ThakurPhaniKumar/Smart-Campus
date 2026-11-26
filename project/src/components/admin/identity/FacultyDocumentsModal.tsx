import React, { useState, useEffect } from "react";
import {
  X,
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  Trash2,
  Download,
  Eye,
  ShieldCheck,
  Award,
  GraduationCap,
  Briefcase,
  FileCheck,
  Plus,
} from "lucide-react";
import type { FacultyMasterRecord, FacultyDocumentRecord } from "@/types/identityRegistry.types";
import { identityRegistryService } from "@/services/identityRegistryService";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";

interface FacultyDocumentsModalProps {
  faculty: FacultyMasterRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onDocumentsUpdated?: () => void;
}

export function FacultyDocumentsModal({
  faculty,
  isOpen,
  onClose,
  onDocumentsUpdated,
}: FacultyDocumentsModalProps) {
  const { notify } = useToast();
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";

  const [documents, setDocuments] = useState<FacultyDocumentRecord[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [previewDoc, setPreviewDoc] = useState<FacultyDocumentRecord | null>(null);

  // New document form state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [docTitle, setDocTitle] = useState("");
  const [docCategory, setDocCategory] = useState<FacultyDocumentRecord["category"]>("Certification");
  const [docType, setDocType] = useState("Certificate PDF");
  const [simulatedFileName, setSimulatedFileName] = useState("");

  useEffect(() => {
    if (faculty) {
      setDocuments(
        faculty.documents && faculty.documents.length > 0
          ? [...faculty.documents]
          : [
              {
                id: `DOC-${faculty.id}-01`,
                name: `${faculty.qualification} Degree Certificate`,
                type: "Degree Certificate",
                category: "Degree",
                verified: true,
                uploadedDate: "2024-06-15",
                fileUrl: `/certificates/${faculty.id.toLowerCase()}_degree.pdf`,
                sizeFormatted: "2.4 MB",
              },
              {
                id: `DOC-${faculty.id}-02`,
                name: "Institutional Appointment & Joining Order",
                type: "Appointment Order",
                category: "Appointment",
                verified: true,
                uploadedDate: faculty.joiningDate || "2023-01-10",
                fileUrl: `/contracts/${faculty.id.toLowerCase()}_appointment.pdf`,
                sizeFormatted: "1.1 MB",
              },
            ]
      );
    }
  }, [faculty]);

  if (!isOpen || !faculty) return null;

  const verifiedCount = documents.filter((d) => d.verified).length;
  const pendingCount = documents.length - verifiedCount;

  const filteredDocs =
    activeCategory === "ALL"
      ? documents
      : documents.filter((d) => d.category === activeCategory);

  const handleToggleVerification = (docId: string, currentStatus: boolean) => {
    if (!isAdmin) return;
    const updatedDoc = identityRegistryService.updateFacultyDocument(faculty.id, docId, {
      verified: !currentStatus,
    });
    if (updatedDoc) {
      setDocuments((prev) =>
        prev.map((d) => (d.id === docId ? { ...d, verified: !currentStatus } : d))
      );
      notify(
        !currentStatus
          ? `Document verified successfully.`
          : `Document marked unverified.`
      );
      if (onDocumentsUpdated) onDocumentsUpdated();
    }
  };

  const handleDeleteDocument = (docId: string) => {
    if (!isAdmin) return;
    const ok = identityRegistryService.deleteFacultyDocument(faculty.id, docId);
    if (ok) {
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      notify("Document removed from faculty archive.");
      if (onDocumentsUpdated) onDocumentsUpdated();
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim()) {
      notify("Please enter a document title.");
      return;
    }

    const newDoc = identityRegistryService.addFacultyDocument(faculty.id, {
      name: docTitle.trim(),
      type: docType,
      category: docCategory,
      verified: true, // auto-verified by admin
      uploadedDate: new Date().toISOString().split("T")[0],
      fileUrl: simulatedFileName ? `/documents/${faculty.id.toLowerCase()}_${simulatedFileName}` : `/documents/${faculty.id.toLowerCase()}_${Date.now()}.pdf`,
      sizeFormatted: "1.5 MB",
    });

    if (newDoc) {
      setDocuments([newDoc, ...documents]);
      setDocTitle("");
      setSimulatedFileName("");
      setIsUploadOpen(false);
      notify(`Uploaded and verified "${newDoc.name}" for ${faculty.fullName}`);
      if (onDocumentsUpdated) onDocumentsUpdated();
    }
  };

  const handleDownloadSimulation = (doc: FacultyDocumentRecord) => {
    notify(`Downloading "${doc.name}" (${doc.sizeFormatted || "1.2 MB"})...`);
    // Create simulated text download
    const element = document.createElement("a");
    const file = new Blob(
      [
        `SMART CAMPUS UNIVERSITY DOCUMENT REPOSITORY\n\nFaculty Name: ${faculty.fullName}\nFaculty ID: ${faculty.id}\nDepartment: ${faculty.department}\nDocument Title: ${doc.name}\nCategory: ${doc.category}\nVerification Status: ${doc.verified ? "VERIFIED" : "PENDING"}\nUpload Date: ${doc.uploadedDate}\nSecurity Checksum: SHA256-SC-${faculty.id}-${doc.id}`,
      ],
      { type: "text/plain" }
    );
    element.href = URL.createObjectURL(file);
    element.download = `${doc.name.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden text-slate-100">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-purple-900/30">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-extrabold text-white">Faculty Credentials & Documents</h3>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
                  {faculty.id}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {faculty.fullName} • {faculty.qualification} • {faculty.department}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {isAdmin && !isUploadOpen && (
              <button
                onClick={() => setIsUploadOpen(true)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-md shadow-purple-900/30 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Upload Document</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Status Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/50 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block">Total Documents</span>
                <span className="text-xl font-extrabold text-white">{documents.length}</span>
              </div>
              <FileText className="w-6 h-6 text-slate-600" />
            </div>

            <div className="p-3.5 rounded-xl border border-emerald-900/40 bg-emerald-950/20 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-emerald-300 block">Verified Credentials</span>
                <span className="text-xl font-extrabold text-emerald-400">{verifiedCount}</span>
              </div>
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            </div>

            <div className="p-3.5 rounded-xl border border-amber-900/40 bg-amber-950/20 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-amber-300 block">Pending Review</span>
                <span className="text-xl font-extrabold text-amber-400">{pendingCount}</span>
              </div>
              <Clock className="w-6 h-6 text-amber-500" />
            </div>
          </div>

          {/* Upload Form (Expandable) */}
          {isUploadOpen && (
            <form
              onSubmit={handleUploadSubmit}
              className="p-4 rounded-xl border border-purple-500/40 bg-purple-950/20 space-y-4 animate-fade-in"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center space-x-1.5">
                  <Upload className="w-4 h-4" />
                  <span>Upload Faculty Qualification / Certificate</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Document Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="e.g. Ph.D Convocation Degree Certificate"
                    className="w-full px-3 py-2 rounded-xl border border-slate-700 bg-slate-900 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Credential Category
                  </label>
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value as FacultyDocumentRecord["category"])}
                    className="w-full px-3 py-2 rounded-xl border border-slate-700 bg-slate-900 text-slate-100 focus:outline-none focus:border-purple-500"
                  >
                    <option value="Degree">Degree / Academic Qualification</option>
                    <option value="Certification">Professional Certification</option>
                    <option value="Appointment">Appointment / Joining Order</option>
                    <option value="Research">Research / Publication Award</option>
                    <option value="Identity">National Identity / Passport</option>
                    <option value="Other">Other Institutional Document</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Document Format / Type
                  </label>
                  <input
                    type="text"
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    placeholder="e.g. Official Transcripts (PDF)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-700 bg-slate-900 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Select File (PDF, PNG, JPG)
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        setSimulatedFileName(e.target.files[0].name);
                        if (!docTitle) {
                          setDocTitle(e.target.files[0].name.replace(/\.[^/.]+$/, ""));
                        }
                      }
                    }}
                    className="w-full text-xs text-slate-400 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-purple-600/30 file:text-purple-300 hover:file:bg-purple-600/50"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white transition flex items-center space-x-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verify & Archive</span>
                </button>
              </div>
            </form>
          )}

          {/* Filter Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-xs">
            {["ALL", "Degree", "Certification", "Appointment", "Research", "Identity"].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded-xl font-medium transition shrink-0 ${
                  activeCategory === cat
                    ? "bg-purple-600/30 text-purple-300 border border-purple-500/40"
                    : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {cat === "ALL" ? "All Documents" : cat}
              </button>
            ))}
          </div>

          {/* Document Cards List */}
          <div className="space-y-3">
            {filteredDocs.length === 0 ? (
              <div className="p-8 text-center rounded-xl border border-dashed border-slate-800 text-slate-500 text-xs">
                No documents found in this category.
              </div>
            ) : (
              filteredDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-700 transition"
                >
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                      {doc.category === "Degree" ? (
                        <GraduationCap className="w-5 h-5 text-cyan-400" />
                      ) : doc.category === "Appointment" ? (
                        <Briefcase className="w-5 h-5 text-indigo-400" />
                      ) : doc.category === "Research" ? (
                        <Award className="w-5 h-5 text-amber-400" />
                      ) : (
                        <FileText className="w-5 h-5 text-purple-400" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2 flex-wrap">
                        <span className="text-xs font-bold text-white">{doc.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-slate-900 border border-slate-800 text-slate-400">
                          {doc.category}
                        </span>
                        {doc.verified ? (
                          <span className="inline-flex items-center space-x-1 text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            <ShieldCheck className="w-3 h-3 text-emerald-400" />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            <Clock className="w-3 h-3 text-amber-400" />
                            <span>Pending Review</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-3 text-[11px] text-slate-500 mt-1">
                        <span>Format: {doc.type}</span>
                        <span>•</span>
                        <span>Uploaded: {doc.uploadedDate}</span>
                        <span>•</span>
                        <span>Size: {doc.sizeFormatted || "1.2 MB"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 self-end sm:self-center">
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800 transition"
                      title="Preview Document"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleDownloadSimulation(doc)}
                      className="p-2 rounded-xl text-slate-400 hover:text-cyan-300 hover:bg-cyan-500/10 border border-slate-800 transition"
                      title="Download Document"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                    {isAdmin && (
                      <button
                        onClick={() => handleToggleVerification(doc.id, doc.verified)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                          doc.verified
                            ? "border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
                            : "border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10"
                        }`}
                        title={doc.verified ? "Revoke Verification" : "Mark as Verified"}
                      >
                        {doc.verified ? "Unverify" : "Verify"}
                      </button>
                    )}

                    {isAdmin && (
                      <button
                        onClick={() => handleDeleteDocument(doc.id)}
                        className="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 border border-slate-800 transition"
                        title="Delete Document"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between text-xs text-slate-400">
          <span>All credentials stored in accordance with University Compliance Standard 2026.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl font-semibold bg-slate-800 hover:bg-slate-700 text-white transition"
          >
            Close
          </button>
        </div>

        {/* Document Preview Overlay Modal */}
        {previewDoc && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-purple-400" />
                  <h4 className="text-sm font-bold text-white">{previewDoc.name}</h4>
                </div>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Document Certificate Sheet Simulation */}
              <div className="p-6 rounded-xl border-2 border-slate-700 bg-slate-950 text-slate-200 space-y-4 text-xs font-serif leading-relaxed">
                <div className="text-center border-b border-slate-800 pb-3">
                  <h5 className="font-sans font-black text-sm tracking-wider uppercase text-emerald-400">
                    Smart Campus University
                  </h5>
                  <p className="text-[10px] text-slate-400 font-sans">
                    Office of Academic Affairs • Faculty Credentials Verification Registry
                  </p>
                </div>

                <div className="space-y-2">
                  <p>
                    <strong className="text-white">This document certifies that:</strong>
                  </p>
                  <div className="p-3 bg-slate-900 rounded-lg font-sans text-xs">
                    <span className="font-bold text-white text-sm">{faculty.fullName}</span>
                    <span className="text-slate-400 block mt-0.5">
                      Faculty ID: {faculty.id} | Department: {faculty.department}
                    </span>
                  </div>
                  <p>
                    Has officially archived and verified credential document:{" "}
                    <span className="text-cyan-300 font-semibold">{previewDoc.name}</span> under category{" "}
                    <span className="text-purple-300 font-semibold">{previewDoc.category}</span>.
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Verification Status:{" "}
                    <span className={previewDoc.verified ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                      {previewDoc.verified ? "OFFICIALLY VERIFIED" : "PENDING INSTITUTIONAL REVIEW"}
                    </span>
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800 flex justify-between items-end font-sans text-[10px] text-slate-500">
                  <div>
                    <span>Archived on: {previewDoc.uploadedDate}</span>
                    <br />
                    <span>Digital Hash: SHA-256-{previewDoc.id}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-300">Dean of Faculty Affairs</span>
                    <br />
                    <span>Smart Campus ERP Seal</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  onClick={() => handleDownloadSimulation(previewDoc)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white transition flex items-center space-x-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download File</span>
                </button>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white transition"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
