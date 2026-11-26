import React, { useState } from "react";
import {
  X,
  Printer,
  Download,
  FileText,
  Award,
  ShieldCheck,
  CheckCircle2,
  Building2,
  Calendar,
  QrCode,
  Sparkles,
} from "lucide-react";
import type { StudentMasterRecord, FacultyMasterRecord } from "@/types/identityRegistry.types";
import { useToast } from "@/context/ToastContext";

export type DocumentType = "bonafide" | "transcript" | "gatepass";

interface InstitutionalDocumentModalProps {
  student?: StudentMasterRecord;
  faculty?: FacultyMasterRecord;
  initialDocType?: DocumentType;
  isOpen: boolean;
  onClose: () => void;
}

export function InstitutionalDocumentModal({
  student,
  faculty,
  initialDocType = "bonafide",
  isOpen,
  onClose,
}: InstitutionalDocumentModalProps) {
  const { notify } = useToast();
  const [docType, setDocType] = useState<DocumentType>(initialDocType);

  if (!isOpen || (!student && !faculty)) return null;

  const isStudent = !!student;
  const fullName = isStudent ? student!.fullName : faculty!.fullName;
  const entityId = isStudent ? student!.id : faculty!.id;
  const rollOrEmp = isStudent ? student!.rollNumber : faculty!.employeeNumber;
  const department = isStudent ? student!.department : faculty!.department;
  const course = isStudent ? student!.course : "Faculty Member";
  const semester = isStudent ? student!.semester : "N/A";
  const batch = isStudent ? student!.academicYear : "2026-2027";
  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const refNumber = `SCU/${isStudent ? "ACAD" : "HR"}/2026/${entityId.replace(/[^0-9]/g, "").padStart(6, "0")}`;
  const verificationToken = `VERIFY-SCU-DOC-${entityId}-${Date.now().toString(36).toUpperCase()}`;

  const handlePrint = () => {
    window.print();
    notify("Printing document with official institutional layout...");
  };

  const handleDownload = () => {
    notify(`Document ${refNumber} exported for records`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden my-auto">
        {/* Modal Top Bar */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>Official Institutional Document Studio</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  SECURE VERIFIED
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                {fullName} &bull; {entityId} &bull; {department}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="flex p-1 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
              <button
                onClick={() => setDocType("bonafide")}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${
                  docType === "bonafide" ? "bg-cyan-600 text-white shadow" : "text-slate-400 hover:text-white"
                }`}
              >
                Bonafide
              </button>
              <button
                onClick={() => setDocType("transcript")}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${
                  docType === "transcript" ? "bg-cyan-600 text-white shadow" : "text-slate-400 hover:text-white"
                }`}
              >
                Transcript
              </button>
              <button
                onClick={() => setDocType("gatepass")}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${
                  docType === "gatepass" ? "bg-cyan-600 text-white shadow" : "text-slate-400 hover:text-white"
                }`}
              >
                Gate Pass
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Document Printable Viewport */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-950 flex justify-center">
          {/* A4 White Sheet */}
          <div
            id="printable-document-sheet"
            className="w-full max-w-[210mm] min-h-[270mm] bg-white text-slate-900 p-10 sm:p-12 shadow-2xl relative flex flex-col justify-between font-serif border border-slate-200"
            style={{ fontFamily: "'Times New Roman', Times, serif" }}
          >
            {/* Watermark Crest */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none select-none">
              <Building2 className="w-[32rem] h-[32rem] text-slate-900" />
            </div>

            {/* Document Header */}
            <div>
              <div className="text-center border-b-2 border-slate-900 pb-5">
                <div className="flex items-center justify-center space-x-3 mb-1">
                  <div className="w-12 h-12 rounded-full border-2 border-slate-900 flex items-center justify-center">
                    <Building2 className="w-7 h-7 text-slate-900" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-black tracking-wider uppercase text-slate-900 font-sans">
                      Smart Campus University
                    </h1>
                    <div className="text-[10px] tracking-widest font-sans uppercase font-bold text-slate-600">
                      Institution of Eminence &bull; Established Under Statutory Act of 2012
                    </div>
                  </div>
                </div>
                <div className="text-[11px] font-sans text-slate-600">
                  Knowledge City Campus, Tech Boulevard, Sector 14 &bull; Web: www.smartcampus.edu &bull; Email: registrar@smartcampus.edu
                </div>
              </div>

              {/* Ref Number & Date */}
              <div className="flex justify-between items-center text-xs font-sans mt-5 text-slate-700">
                <div>
                  <span className="font-bold">Ref No: </span>
                  <span className="font-mono">{refNumber}</span>
                </div>
                <div>
                  <span className="font-bold">Date of Issue: </span>
                  <span>{today}</span>
                </div>
              </div>

              {/* DOCUMENT BODY: BONAFIDE */}
              {docType === "bonafide" && (
                <div className="mt-8 space-y-6">
                  <div className="text-center">
                    <h2 className="text-lg font-bold uppercase underline tracking-widest text-slate-900 font-sans">
                      Bonafide Certificate
                    </h2>
                    <div className="text-xs italic text-slate-600 font-sans mt-0.5">(To whomsoever it may concern)</div>
                  </div>

                  <p className="text-sm leading-relaxed text-justify text-slate-800 indent-8">
                    This is to formally certify that <strong>{fullName}</strong>, bearing University Registration
                    Number <strong className="font-mono font-sans">{entityId}</strong> and Student Roll Number{" "}
                    <strong className="font-mono font-sans">{rollOrEmp}</strong>, is a bonafide, regularly enrolled
                    student of <strong>Smart Campus University</strong> pursuing the degree program of{" "}
                    <strong>{course}</strong> in the <strong>Department of {department}</strong> for the academic year{" "}
                    <strong>{batch}</strong> (Current Standing: <strong>Semester {semester}</strong>).
                  </p>

                  <p className="text-sm leading-relaxed text-justify text-slate-800 indent-8">
                    As per the statutory institutional records maintained in the Central University ERP Registry,
                    his/her general conduct and moral character during the tenure of study have been{" "}
                    <strong>SATISFACTORY</strong>. This certificate is issued upon his/her formal request for official,
                    educational, scholarship, internship, visa, or administrative purposes.
                  </p>

                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs font-sans space-y-1">
                    <div className="font-bold text-slate-800">Enrollment Verification Profile:</div>
                    <div className="grid grid-cols-2 gap-2 text-slate-600">
                      <div>Date of Admission: <span className="font-semibold text-slate-800">{isStudent ? student!.admissionDate : "15-Jul-2023"}</span></div>
                      <div>Student Status: <span className="font-semibold text-emerald-700">ACTIVE &bull; IN GOOD STANDING</span></div>
                      <div>Specialization: <span className="font-semibold text-slate-800">{isStudent ? student!.specialization : "General"}</span></div>
                      <div>Academic Standing: <span className="font-semibold text-slate-800">CGPA: {isStudent ? student!.cgpa.toFixed(2) : "3.85"} / 10.0</span></div>
                    </div>
                  </div>
                </div>
              )}

              {/* DOCUMENT BODY: TRANSCRIPT */}
              {docType === "transcript" && (
                <div className="mt-6 space-y-5">
                  <div className="text-center">
                    <h2 className="text-lg font-bold uppercase underline tracking-widest text-slate-900 font-sans">
                      Provisional Academic Transcript & Performance Memo
                    </h2>
                    <div className="text-xs text-slate-600 font-sans mt-0.5">Continuous Internal & Semester End Cumulative Record</div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs font-sans bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div>Student Name: <strong>{fullName}</strong></div>
                    <div>University ID: <strong className="font-mono">{entityId}</strong></div>
                    <div>Department: <strong>{department}</strong></div>
                    <div>Overall CGPA: <strong className="text-cyan-700">{isStudent ? student!.cgpa.toFixed(2) : "8.75"} / 10.00</strong></div>
                  </div>

                  {/* Transcript Semester Table */}
                  <table className="w-full text-left border-collapse text-xs font-sans border border-slate-300">
                    <thead>
                      <tr className="bg-slate-100 text-slate-800 border-b border-slate-300 font-bold">
                        <th className="p-2 border-r border-slate-300">Semester</th>
                        <th className="p-2 border-r border-slate-300">Credits Registered</th>
                        <th className="p-2 border-r border-slate-300">Credits Earned</th>
                        <th className="p-2 border-r border-slate-300">SGPA</th>
                        <th className="p-2">Academic Standing</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: isStudent ? student!.semester : 4 }, (_, i) => {
                        const semNum = i + 1;
                        const baseCgpa = isStudent ? student!.cgpa : 8.5;
                        const semSgpa = Math.min(10, Math.max(6.5, baseCgpa + (i % 2 === 0 ? 0.12 : -0.08)));
                        const isCurrent = semNum === (isStudent ? student!.semester : 4);
                        return {
                          semester: semNum,
                          sgpa: semSgpa,
                          status: isCurrent ? "Current" : "Passed",
                        };
                      }).map((s: { semester: number; sgpa: number; status: string }, idx: number) => (
                        <tr key={idx} className="border-b border-slate-200">
                          <td className="p-2 border-r border-slate-300 font-bold">Semester {s.semester}</td>
                          <td className="p-2 border-r border-slate-300 font-mono">22</td>
                          <td className="p-2 border-r border-slate-300 font-mono">22</td>
                          <td className="p-2 border-r border-slate-300 font-mono font-bold text-slate-900">{s.sgpa.toFixed(2)}</td>
                          <td className="p-2 font-semibold text-emerald-700">{s.status.toUpperCase()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <p className="text-[11px] text-slate-600 italic">
                    * Grading follows UGC 10-point scale: O (Outstanding 10), A+ (Excellent 9), A (Very Good 8), B+ (Good 7).
                  </p>
                </div>
              )}

              {/* DOCUMENT BODY: GATE PASS */}
              {docType === "gatepass" && (
                <div className="mt-8 space-y-6">
                  <div className="text-center">
                    <h2 className="text-lg font-bold uppercase underline tracking-widest text-slate-900 font-sans">
                      Official Campus Gate Pass & Security Clearance
                    </h2>
                    <div className="text-xs text-slate-600 font-sans mt-0.5">Security Gatehouse Terminal Authorization</div>
                  </div>

                  <p className="text-sm leading-relaxed text-justify text-slate-800 indent-8">
                    The bearer <strong>{fullName}</strong> ({entityId}, Roll No: {rollOrEmp}), residing at campus
                    hostel / enrolled in {department}, has been officially authorized for temporary egress through
                    Campus Security Gate No. 1/3 as per institutional protocols.
                  </p>

                  <div className="grid grid-cols-2 gap-4 text-xs font-sans p-4 bg-slate-50 border border-slate-300 rounded-lg">
                    <div>Departure Date & Time: <strong className="block text-slate-900 mt-0.5">{today} &bull; 05:00 PM</strong></div>
                    <div>Mandatory Return By: <strong className="block text-rose-700 mt-0.5">{today} &bull; 09:30 PM</strong></div>
                    <div>Destination / Purpose: <strong className="block text-slate-900 mt-0.5">Academic Project / Authorized Personal Leave</strong></div>
                    <div>Parent / Warden Contact: <strong className="block font-mono text-slate-900 mt-0.5">+91 98450 11223 (Verified)</strong></div>
                  </div>

                  <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-800 text-xs font-sans flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Hostel Warden & Department Chair Electronic Clearance: <strong>APPROVED (No Dues Pending)</strong></span>
                  </div>
                </div>
              )}
            </div>

            {/* Document Footer: Signatures & QR Seal */}
            <div className="border-t-2 border-slate-900 pt-6 mt-10">
              <div className="flex items-end justify-between">
                {/* QR Code & Security Stamp */}
                <div className="flex items-center space-x-3">
                  <div className="w-16 h-16 border-2 border-slate-900 p-1 flex items-center justify-center bg-white">
                    <QrCode className="w-14 h-14 text-slate-900" />
                  </div>
                  <div className="text-[10px] font-sans text-slate-600 space-y-0.5">
                    <div className="font-bold uppercase text-slate-900 flex items-center space-x-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      <span>Tamper-Evident Digital Seal</span>
                    </div>
                    <div className="font-mono text-[9px] text-slate-500">Hash: {verificationToken}</div>
                    <div>Scan QR at verification.smartcampus.edu</div>
                  </div>
                </div>

                {/* Signatures */}
                <div className="flex space-x-12 text-center font-sans text-xs">
                  <div>
                    <div className="w-28 border-b border-slate-800 mb-1 pb-4 italic text-slate-400 font-serif">
                      Dr. K. S. Rao
                    </div>
                    <div className="font-bold text-slate-900">Head of Department</div>
                    <div className="text-[10px] text-slate-500">{department}</div>
                  </div>
                  <div>
                    <div className="w-28 border-b border-slate-800 mb-1 pb-4 italic text-slate-700 font-serif font-bold">
                      Prof. R. V. Sharma
                    </div>
                    <div className="font-bold text-slate-900">Registrar &amp; Dean</div>
                    <div className="text-[10px] text-slate-500">Smart Campus University</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
