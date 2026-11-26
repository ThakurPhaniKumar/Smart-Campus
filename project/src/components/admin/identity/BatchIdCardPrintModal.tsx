import React, { useState } from "react";
import {
  X,
  Printer,
  Download,
  Users,
  Grid3X3,
  Building2,
  CheckCircle2,
  QrCode,
  ShieldCheck,
  Filter,
} from "lucide-react";
import type { StudentMasterRecord } from "@/types/identityRegistry.types";
import { useToast } from "@/context/ToastContext";

interface BatchIdCardPrintModalProps {
  students: StudentMasterRecord[];
  isOpen: boolean;
  onClose: () => void;
}

export function BatchIdCardPrintModal({
  students,
  isOpen,
  onClose,
}: BatchIdCardPrintModalProps) {
  const { notify } = useToast();
  const [layoutMode, setLayoutMode] = useState<"front" | "back">("front");
  const [page, setPage] = useState(1);
  const cardsPerPage = 6;

  if (!isOpen) return null;

  const totalPages = Math.ceil(students.length / cardsPerPage) || 1;
  const currentBatch = students.slice((page - 1) * cardsPerPage, page * cardsPerPage);

  const handlePrint = () => {
    window.print();
    notify(`Printing batch of ${students.length} identity cards`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-5xl max-h-[94vh] flex flex-col rounded-3xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center border border-purple-500/30">
              <Grid3X3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>Batch ID Card Printing Studio</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {students.length} Cards Selected
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                A4 Standard Laser Printing Sheet &bull; 6 Cards Per Page with Cutting Guides
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* View Mode */}
            <div className="flex p-1 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
              <button
                onClick={() => setLayoutMode("front")}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${
                  layoutMode === "front" ? "bg-purple-600 text-white shadow" : "text-slate-400 hover:text-white"
                }`}
              >
                Front Side
              </button>
              <button
                onClick={() => setLayoutMode("back")}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${
                  layoutMode === "back" ? "bg-purple-600 text-white shadow" : "text-slate-400 hover:text-white"
                }`}
              >
                Reverse Side
              </button>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center space-x-2 text-xs font-mono text-slate-300">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-800 disabled:opacity-30"
                >
                  Prev
                </button>
                <span>
                  Page {page} of {totalPages}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-800 disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            )}

            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20"
            >
              <Printer className="w-4 h-4" />
              <span>Print A4 Batch</span>
            </button>

            <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable A4 Preview Sheet */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-950 flex justify-center">
          <div
            id="batch-printable-sheet"
            className="w-full max-w-[210mm] min-h-[297mm] bg-white text-slate-900 p-8 shadow-2xl relative border border-slate-200"
          >
            {/* Sheet Header (Non-card header) */}
            <div className="flex justify-between items-center border-b border-slate-300 pb-2 mb-4 text-[10px] font-mono text-slate-500">
              <span>SMART CAMPUS UNIVERSITY &bull; BATCH ID CARD PRINT RUN</span>
              <span>BATCH REF: SCU-IDB-{Date.now().toString(36).toUpperCase()} &bull; PAGE {page}/{totalPages}</span>
            </div>

            {/* 6 ID Cards Grid (2 columns x 3 rows) */}
            <div className="grid grid-cols-2 gap-4">
              {currentBatch.map((s) => (
                <div
                  key={s.id}
                  className="relative h-[230px] rounded-2xl overflow-hidden border-2 border-dashed border-slate-300 p-1 bg-slate-50 flex flex-col justify-between"
                >
                  {/* Cutting Corner Crop Marks */}
                  <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-slate-900" />
                  <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-slate-900" />
                  <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-slate-900" />
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-slate-900" />

                  {/* Inside Card Body */}
                  {layoutMode === "front" ? (
                    <div className="w-full h-full rounded-xl p-3 bg-gradient-to-br from-[#04140F] via-[#08211A] to-[#0A2E24] text-emerald-100 flex flex-col justify-between border border-emerald-800/80">
                      {/* Card Top */}
                      <div className="flex items-center justify-between border-b border-emerald-700/40 pb-1.5">
                        <div className="flex items-center space-x-1.5">
                          <Building2 className="w-4 h-4 text-emerald-400" />
                          <span className="text-[10px] font-black uppercase tracking-wider text-white">Smart Campus University</span>
                        </div>
                        <span className="px-1.5 py-0.2 rounded text-[8px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          STUDENT PASS
                        </span>
                      </div>

                      {/* Card Middle: Photo & Details */}
                      <div className="flex items-center space-x-3 my-1">
                        <img
                          src={s.avatarUrl}
                          alt={s.fullName}
                          className="w-14 h-14 rounded-xl object-cover border-2 border-emerald-400 shrink-0 bg-slate-800 shadow"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white truncate">{s.fullName}</div>
                          <div className="text-[10px] text-emerald-300 font-mono font-bold">{s.id}</div>
                          <div className="text-[9px] text-slate-300 truncate">{s.department}</div>
                          <div className="text-[9px] text-slate-400">{s.course} &bull; Sem {s.semester} &bull; Sec {s.section}</div>
                        </div>
                      </div>

                      {/* Card Bottom: Hologram & Validity */}
                      <div className="pt-1 border-t border-emerald-700/40 flex items-center justify-between text-[8px] font-mono">
                        <div>
                          <span className="text-slate-400">ROLL: </span>
                          <span className="font-bold text-white">{s.rollNumber}</span>
                        </div>
                        <div className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                          VALID THRU 2027
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full rounded-xl p-3 bg-gradient-to-br from-[#0B1120] to-[#040814] text-slate-200 flex flex-col justify-between border border-slate-700">
                      {/* Back Card Header */}
                      <div className="text-[9px] font-bold text-slate-300 border-b border-slate-800 pb-1 flex justify-between">
                        <span>EMERGENCY DIRECTORY &bull; BLOOD: {s.bloodGroup}</span>
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      </div>

                      {/* QR and Emergency Details */}
                      <div className="flex items-center space-x-3 my-1">
                        <div className="w-14 h-14 p-1 bg-white rounded-lg flex items-center justify-center shrink-0">
                          <QrCode className="w-12 h-12 text-slate-900" />
                        </div>
                        <div className="text-[8px] text-slate-400 space-y-0.5">
                          <div>Parent Contact: <span className="font-mono text-slate-200">{s.parentDetails.fatherPhone}</span></div>
                          <div>Address: <span className="text-slate-300 truncate block">{s.address.city}, {s.address.state}</span></div>
                          <div>Institutional Hotline: <span className="font-mono text-cyan-400">+91 94401 22334</span></div>
                        </div>
                      </div>

                      {/* Authorized Footer */}
                      <div className="text-[8px] border-t border-slate-800 pt-1 flex justify-between text-slate-500 font-mono">
                        <span>AUTHORIZED SIGNATORY</span>
                        <span>SC-VERIFIED-{s.id}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Sheet Footer */}
            <div className="mt-6 pt-3 border-t border-slate-200 flex justify-between items-center text-[9px] font-mono text-slate-500">
              <span>Smart Campus ERP Institutional Badge Printer &bull; Cut along dashed borders</span>
              <span>Total Records: {students.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
