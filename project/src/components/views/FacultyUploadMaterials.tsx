import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import { SmartFileUploader } from "@/components/files/SmartFileUploader";
import { BookOpen, Sparkles } from "lucide-react";
import { StoredFileMetadata } from "@/types/fileStorage.types";

export function FacultyUploadMaterials() {
  const { profile } = useAuth();
  const { studyMaterials, addStudyMaterial, removeStudyMaterial } = useData();
  const { notify } = useToast();

  const [subjectCode, setSubjectCode] = useState("CS601");
  const [unit, setUnit] = useState("Unit I");
  const [title, setTitle] = useState("");
  const [refLink, setRefLink] = useState("");

  const handleManualPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await addStudyMaterial({
        subject_code: subjectCode,
        unit,
        title,
        uploader_id: profile?.id || "FAC-SYS",
        uploader_name: profile?.full_name || "Faculty Member",
        file_size: "3.8 MB",
        format: "PDF",
        ref_link: refLink || null,
      });
      notify(`Material "${title}" published!`);
      setTitle("");
      setRefLink("");
    } catch {
      notify("Failed to upload material");
    }
  };

  const handleFileUploaded = async (file: StoredFileMetadata) => {
    try {
      await addStudyMaterial({
        subject_code: subjectCode,
        unit,
        title: file.name.replace(/\.[^/.]+$/, ""),
        uploader_id: profile?.id || "FAC-SYS",
        uploader_name: profile?.full_name || "Faculty Member",
        file_size: file.sizeFormatted,
        format: file.extension.toUpperCase(),
        ref_link: refLink || null,
      });
      notify(`File "${file.name}" stored in IndexedDB and linked to ${subjectCode}!`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemove = async (id: string, matTitle: string) => {
    try {
      await removeStudyMaterial(id);
      notify(`Deleted material: ${matTitle}`);
    } catch {
      notify("Failed to delete material");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <BookOpen className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
              <span>Course Materials & Syllabus Desk</span>
              <span className="px-2 py-0.5 text-xs font-mono rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                IndexedDB Persistent Engine
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Publish lecture slides, unit notes, reference manuals, and question banks with version tracking.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form: Metadata & Direct Upload */}
        <div className="p-6 rounded-3xl border border-slate-800 bg-slate-900/60 space-y-4 lg:col-span-1 shadow-lg">
          <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Target Course Assignment</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-300 mb-1 font-medium">Select Subject</label>
              <select
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none focus:border-emerald-500"
              >
                <option value="CS601">CS601 — Distributed & Cloud Computing</option>
                <option value="CS602">CS602 — Transformer Neural Networks & LLMs</option>
                <option value="CS603">CS603 — High-Performance Computing (SIMD)</option>
                <option value="CS604">CS604 — Compiler Design & Vectorization</option>
                <option value="CS605L">CS605L — DevOps & Cloud Clusters Lab</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-medium">Target Unit</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none focus:border-emerald-500"
              >
                <option value="Unit I">Unit I — Foundations & Architecture</option>
                <option value="Unit II">Unit II — Synchronization & Consensus</option>
                <option value="Unit III">Unit III — Distributed Storage & File Systems</option>
                <option value="Unit IV">Unit IV — Virtualization & Container Engines</option>
                <option value="Unit V">Unit V — Serverless, Microservices & Edge</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-medium">Reference Web Link (Optional)</label>
              <input
                type="url"
                value={refLink}
                onChange={(e) => setRefLink(e.target.value)}
                placeholder="https://arxiv.org/abs/..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <h4 className="text-xs font-semibold text-slate-300 mb-2">Publish Manual Notice/Record</h4>
            <form onSubmit={handleManualPublish} className="space-y-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. CUDA Memory Hierarchy Note"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={!title.trim()}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs rounded-xl font-medium transition-colors"
              >
                Publish Text Record
              </button>
            </form>
          </div>
        </div>

        {/* Right Area: Smart File Uploader with Persistent File Display */}
        <div className="lg:col-span-2 rounded-3xl border border-slate-800 bg-slate-900/40 p-6 space-y-6 shadow-lg">
          <div>
            <h3 className="text-base font-bold text-slate-100">
              Interactive File Uploader & Repository
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Files uploaded here are stored in browser IndexedDB blobs and are instantly accessible with preview, download, and context menu.
            </p>
          </div>

          {/* Integrated SmartFileUploader */}
          <SmartFileUploader
            module="study_materials"
            recordId={subjectCode}
            department={profile?.department || "Computer Science & Engineering"}
            uploadedBy={{
              id: profile?.id || "FAC-CURRENT",
              name: profile?.full_name || "Faculty Member",
              role: "faculty",
              department: profile?.department || "Computer Science & Engineering"
            }}
            title={`Upload Materials for ${subjectCode} (${unit})`}
            subtitle="Drag & drop lecture PDFs, slides (.pptx), sample codes (.py, .cpp), or ZIP archives"
            onFileUploaded={handleFileUploaded}
          />

          {/* Course Curriculum Overview & Legacy List */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Enrolled Course Materials ({studyMaterials.length} items published)
            </h4>
            <div className="divide-y divide-slate-800/80 text-xs max-h-60 overflow-y-auto">
              {studyMaterials.map((mat) => (
                <div key={mat.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <span className="font-mono text-emerald-400">[{mat.subject_code}]</span>
                    <strong className="text-slate-200 ml-1.5">{mat.title}</strong>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {mat.unit} • {mat.format} ({mat.file_size})
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemove(mat.id, mat.title)}
                    className="text-rose-400 hover:text-rose-300 hover:underline text-[11px]"
                  >
                    Remove
                  </button>
                </div>
              ))}
              {studyMaterials.length === 0 && (
                <div className="py-6 text-center text-slate-500 text-xs">
                  No syllabus materials published yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
