import React, { useState } from "react";
import {
  X,
  Printer,
  Download,
  RotateCw,
  ShieldCheck,
  QrCode,
  Sparkles,
  Calendar,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Building2,
  Phone,
  Mail,
  Award,
} from "lucide-react";
import type { StudentMasterRecord, FacultyMasterRecord } from "@/types/identityRegistry.types";
import { identityRegistryService } from "@/services/identityRegistryService";
import { useToast } from "@/context/ToastContext";

interface DigitalIdCardModalProps {
  student?: StudentMasterRecord;
  faculty?: FacultyMasterRecord;
  isOpen: boolean;
  onClose: () => void;
  onOpenVerifier?: (token: string) => void;
}

export function DigitalIdCardModal({
  student,
  faculty,
  isOpen,
  onClose,
  onOpenVerifier,
}: DigitalIdCardModalProps) {
  const { notify } = useToast();
  const [isFlipped, setIsFlipped] = useState(false);
  const [isRenewing, setIsRenewing] = useState(false);
  const [isReplacing, setIsReplacing] = useState(false);

  if (!isOpen || (!student && !faculty)) return null;

  const isStudent = !!student;
  const entityId = isStudent ? student!.id : faculty!.id;
  const fullName = isStudent ? student!.fullName : faculty!.fullName;
  const avatarUrl = isStudent ? student!.avatarUrl : faculty!.avatarUrl;
  const department = isStudent ? student!.department : faculty!.department;
  const roleSubtitle = isStudent
    ? `${student!.course} · Sem ${student!.semester} · Sec ${student!.section}`
    : `${faculty!.designation} (${faculty!.facultyType})`;

  const idNumber = isStudent ? student!.id : faculty!.id;
  const secondaryNumber = isStudent ? `Roll No: ${student!.rollNumber}` : `Emp ID: ${faculty!.employeeNumber}`;
  const bloodGroup = isStudent ? student!.bloodGroup : "B+VE";
  const emergencyPhone = isStudent ? (student?.parentDetails?.fatherPhone || "+91 98480 12345") : (faculty?.phone || "+91 94401 00000");
  const issueDate = isStudent ? student!.admissionDate : faculty!.joiningDate;
  const expiryDate = "30-JUN-2027";
  const verificationToken = `${isStudent ? "SC" : "FAC"}-SEC-${entityId}-${isStudent ? student!.rollNumber : faculty!.employeeNumber}`;

  // Card Renewal Handler
  const handleRenewCard = () => {
    identityRegistryService.renewIdentityCard(entityId);
    notify(`Identity Card for ${fullName} successfully renewed through 2028.`);
    setIsRenewing(false);
  };

  // Lost Card Replacement Handler
  const handleReplaceCard = () => {
    identityRegistryService.replaceLostCard(entityId);
    notify(`Previous card revoked. New digital identity card re-issued for ${fullName}.`);
    setIsReplacing(false);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-xl rounded-2xl border shadow-2xl relative flex flex-col overflow-hidden"
        style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "var(--theme-border)" }}>
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-cyan-600 flex items-center justify-center text-white font-black shadow-md">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                <span>Smart Campus Official Digital ID Card</span>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  VERIFIED
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                {isStudent ? "Student Smart Identity Pass" : "Faculty Executive Credential Pass"} · 3D Interactive Card
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / 3D Card Area */}
        <div className="p-6 flex flex-col items-center justify-center space-y-6">
          {/* Card Container */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full max-w-md h-64 rounded-2xl p-5 relative select-none cursor-pointer shadow-2xl transition-all duration-500 border border-emerald-500/30 flex flex-col justify-between overflow-hidden group"
            style={{
              background: isFlipped
                ? "linear-gradient(135deg, #022c22 0%, #064e3b 50%, #042f2e 100%)"
                : "linear-gradient(135deg, #04100c 0%, #064e3b 60%, #0f172a 100%)",
            }}
          >
            {/* Holographic Security Stripe */}
            <div className="absolute top-0 right-0 w-36 h-full bg-gradient-to-l from-emerald-400/10 via-cyan-400/5 to-transparent pointer-events-none" />
            <div className="absolute top-2 right-4 flex items-center space-x-1 text-[9.5px] font-mono text-emerald-300 font-bold opacity-80">
              <Sparkles className="w-3 h-3 text-emerald-400 animate-pulse" />
              <span>RFID RFID-CHIP-ENABLED</span>
            </div>

            {!isFlipped ? (
              /* FRONT VIEW */
              <>
                {/* University Brand Header */}
                <div className="flex items-center space-x-3 border-b border-emerald-500/20 pb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center font-black text-white text-base shadow-lg border border-emerald-400/40">
                    SC
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-black tracking-wider uppercase text-white">
                      SMART CAMPUS UNIVERSITY
                    </h4>
                    <p className="text-[10px] text-emerald-300 font-mono tracking-tight font-medium">
                      AUTONOMOUS INSTITUTION · NAAC 'A++' GRADE
                    </p>
                  </div>
                </div>

                {/* Body: Photo & Identity Specs */}
                <div className="flex items-center space-x-4 my-auto">
                  <div className="relative shrink-0">
                    <img
                      src={avatarUrl}
                      alt={fullName}
                      className="w-20 h-20 rounded-xl border-2 border-emerald-400/60 object-cover shadow-md bg-slate-900/60"
                    />
                    <div className="absolute -bottom-1 -right-1 p-0.5 rounded-full bg-emerald-500 text-white shadow">
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <h5 className="text-sm font-extrabold text-white truncate">{fullName}</h5>
                    <div className="text-[11px] font-bold text-emerald-300 truncate">{department}</div>
                    <div className="text-[10px] text-slate-300 truncate">{roleSubtitle}</div>
                    <div className="flex items-center space-x-3 pt-1 text-[10px] font-mono">
                      <span className="font-extrabold text-cyan-300">{idNumber}</span>
                      <span className="text-slate-400">|</span>
                      <span className="text-slate-300">{secondaryNumber}</span>
                    </div>
                  </div>
                </div>

                {/* Footer: Validity & Tap Prompt */}
                <div className="flex items-center justify-between border-t border-emerald-500/20 pt-2 text-[10px] font-mono text-slate-400">
                  <div>
                    <span className="text-slate-500">VALID THRU: </span>
                    <span className="font-bold text-emerald-300">{expiryDate}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-emerald-400 font-semibold group-hover:underline">
                    <RotateCw className="w-3 h-3" />
                    <span>Flip Card</span>
                  </div>
                </div>
              </>
            ) : (
              /* BACK VIEW */
              <>
                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
                  <span className="text-[11px] font-bold text-emerald-300 font-mono uppercase">
                    SECURITY VERIFICATION & REGISTRATION
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">ISO/IEC 27001 SECURE</span>
                </div>

                <div className="grid grid-cols-2 gap-3 my-auto text-[10.5px]">
                  <div className="space-y-1">
                    <span className="text-slate-400 block text-[9.5px]">Blood Group</span>
                    <span className="font-bold text-white bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">
                      {bloodGroup}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 block text-[9.5px]">Emergency Contact</span>
                    <span className="font-bold text-white font-mono">{emergencyPhone}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 block text-[9.5px]">Issue Date</span>
                    <span className="font-medium text-slate-200 font-mono">{issueDate}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 block text-[9.5px]">Campus Security Line</span>
                    <span className="font-medium text-emerald-400 font-mono">+91 0870 2456789</span>
                  </div>
                </div>

                {/* QR Code & Barcode */}
                <div className="flex items-center justify-between border-t border-emerald-500/20 pt-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-12 h-12 bg-white p-1 rounded-lg shadow shrink-0">
                      <QrCode className="w-full h-full text-slate-900" />
                    </div>
                    <div className="text-[9.5px] font-mono text-slate-400 space-y-0.5">
                      <span className="block text-emerald-300 font-bold">DIGITAL VERIFIED</span>
                      <span className="block truncate max-w-[170px] text-slate-500">{verificationToken}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] text-slate-400">REGISTRAR SEAL</div>
                    <div className="text-[10px] font-serif italic text-emerald-300">Prof. K. R. Sharma</div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Quick Flip Hint */}
          <div className="text-xs text-slate-400 flex items-center space-x-1.5">
            <RotateCw className="w-3.5 h-3.5 text-emerald-400" />
            <span>Click the card anytime to flip between Front and Back views</span>
          </div>

          {/* Actions Bar */}
          <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t" style={{ borderColor: "var(--theme-border)" }}>
            <button
              onClick={handlePrint}
              className="flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
              title="Print ID Card"
            >
              <Printer className="w-3.5 h-3.5 text-cyan-400" />
              <span>Print Card</span>
            </button>

            <button
              onClick={() => {
                if (onOpenVerifier) {
                  onClose();
                  onOpenVerifier(verificationToken);
                } else {
                  notify(`Verification Token: ${verificationToken}`);
                }
              }}
              className="flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
              title="Verify QR Code"
            >
              <QrCode className="w-3.5 h-3.5 text-emerald-400" />
              <span>Verify QR</span>
            </button>

            <button
              onClick={() => setIsRenewing(true)}
              className="flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition"
              title="Renew Validity"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Renew Card</span>
            </button>

            <button
              onClick={() => setIsReplacing(true)}
              className="flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 transition"
              title="Report Lost Card & Replace"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Lost Replace</span>
            </button>
          </div>

          {/* Confirmation Drawers for Renewal / Replacement */}
          {isRenewing && (
            <div className="w-full p-4 rounded-xl border border-emerald-500/40 bg-emerald-950/40 text-xs text-slate-200 space-y-2 animate-fade-in">
              <h5 className="font-bold text-emerald-300 flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm Card Validity Renewal</span>
              </h5>
              <p className="text-slate-300 leading-relaxed">
                Renew digital card credentials for <strong>{fullName}</strong> ({idNumber}) for the upcoming academic session through 30-Jun-2028?
              </p>
              <div className="flex justify-end space-x-2 pt-1">
                <button
                  onClick={() => setIsRenewing(false)}
                  className="px-3 py-1 rounded-lg border border-slate-700 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRenewCard}
                  className="px-3 py-1 rounded-lg font-bold bg-emerald-500 hover:bg-emerald-600 text-slate-950"
                >
                  Confirm Renewal
                </button>
              </div>
            </div>
          )}

          {isReplacing && (
            <div className="w-full p-4 rounded-xl border border-rose-500/40 bg-rose-950/40 text-xs text-slate-200 space-y-2 animate-fade-in">
              <h5 className="font-bold text-rose-300 flex items-center space-x-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Report Lost Card & Issue Replacement</span>
              </h5>
              <p className="text-slate-300 leading-relaxed">
                This will immediately invalidate the existing RFID pass and generate a brand-new cryptographically verified token for <strong>{fullName}</strong>.
              </p>
              <div className="flex justify-end space-x-2 pt-1">
                <button
                  onClick={() => setIsReplacing(false)}
                  className="px-3 py-1 rounded-lg border border-slate-700 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReplaceCard}
                  className="px-3 py-1 rounded-lg font-bold bg-rose-500 hover:bg-rose-600 text-white"
                >
                  Revoke & Replace
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
