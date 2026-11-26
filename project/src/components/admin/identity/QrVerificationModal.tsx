import React, { useState, useEffect, useCallback } from "react";
import {
  X,
  QrCode,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Search,
  Building2,
  Calendar,
  User,
  ShieldAlert,
} from "lucide-react";
import { identityRegistryService } from "@/services/identityRegistryService";
import type { IdCardVerificationToken } from "@/types/identityRegistry.types";
import { useToast } from "@/context/ToastContext";

interface QrVerificationModalProps {
  initialToken?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function QrVerificationModal({ initialToken = "", isOpen, onClose }: QrVerificationModalProps) {
  const { notify } = useToast();
  const [tokenInput, setTokenInput] = useState(initialToken);
  const [verificationResult, setVerificationResult] = useState<IdCardVerificationToken | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleVerify = useCallback((tokenToVerify?: string) => {
    const query = (tokenToVerify || tokenInput).trim();
    if (!query) {
      notify("Please enter a valid Identity Verification Token or ID Number");
      return;
    }

    const result = identityRegistryService.verifyIdentityCard(query);
    setVerificationResult(result);
    setHasSearched(true);
  }, [tokenInput, notify]);

  useEffect(() => {
    if (initialToken) {
      setTokenInput(initialToken);
      handleVerify(initialToken);
    }
  }, [initialToken, handleVerify]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-lg rounded-2xl border shadow-2xl relative flex flex-col overflow-hidden"
        style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "var(--theme-border)" }}>
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center text-white font-black shadow-md">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">Official QR Identity Verification System</h3>
              <p className="text-xs text-slate-400">Validate digital credential authenticity from university registry</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search / Token Bar */}
        <div className="p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Enter QR Verification Token or ID Number</label>
            <div className="flex space-x-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="e.g. SC20260001 or SC-SEC-SC20260001-..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border bg-slate-900/60 border-slate-700 text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
                  onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                />
              </div>
              <button
                onClick={() => handleVerify()}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md transition"
              >
                Verify
              </button>
            </div>
            <p className="text-[10px] text-slate-400">
              Scanned QR codes automatically resolve to encrypted cryptographic tokens ensuring zero tampering.
            </p>
          </div>

          {/* Results Area */}
          {hasSearched && (
            <div className="animate-fade-in">
              {verificationResult ? (
                <div
                  className={`p-4 rounded-xl border space-y-4 ${
                    verificationResult.isValid
                      ? "bg-emerald-950/30 border-emerald-500/40"
                      : "bg-rose-950/30 border-rose-500/40"
                  }`}
                >
                  <div className="flex items-center justify-between border-b pb-3 border-emerald-500/20">
                    <div className="flex items-center space-x-2">
                      {verificationResult.isValid ? (
                        <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                      ) : (
                        <div className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold">
                          <ShieldAlert className="w-4 h-4" />
                        </div>
                      )}
                      <div>
                        <h4 className="text-xs font-bold text-white">
                          {verificationResult.isValid ? "Identity Authenticated Successfully" : "Identity Invalid / Revoked"}
                        </h4>
                        <span className="text-[10px] font-mono text-slate-400">REGISTRY STATUS: {verificationResult.status.toUpperCase()}</span>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold border ${
                        verificationResult.isValid
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                          : "bg-rose-500/20 text-rose-300 border-rose-500/40"
                      }`}
                    >
                      {verificationResult.entityType.toUpperCase()} PASS
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 text-[10px] block">Full Name</span>
                      <span className="font-bold text-white">{verificationResult.fullName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">Institution ID</span>
                      <span className="font-bold text-cyan-300 font-mono">{verificationResult.entityId}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">Department</span>
                      <span className="font-medium text-slate-200">{verificationResult.department}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">Validity Expiry</span>
                      <span className="font-medium text-emerald-300 font-mono">{verificationResult.expiryDate}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-emerald-500/20 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span className="truncate max-w-[280px]">Token: {verificationResult.token}</span>
                    <span className="text-emerald-400 font-bold">SMART CAMPUS AUTH</span>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center space-y-2 rounded-xl border border-rose-500/30 bg-rose-950/20 text-slate-300">
                  <AlertTriangle className="w-6 h-6 text-rose-400 mx-auto" />
                  <h4 className="text-xs font-bold text-white">No Matching Identity Record Found</h4>
                  <p className="text-xs text-slate-400">
                    The token or ID entered does not match any registered student or faculty identity in the university registry.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
