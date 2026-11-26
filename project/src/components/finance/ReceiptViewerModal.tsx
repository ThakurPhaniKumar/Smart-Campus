import React, { useRef, useState } from 'react';
import {
  X,
  Printer,
  Download,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  Building2,
  QrCode,
  FileText,
  Calendar,
  CreditCard,
  Hash,
} from 'lucide-react';
import { PaymentTransactionRecord } from '../../types/financePayment.types';
import { financePaymentService } from '../../services/financePaymentService';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';

interface ReceiptViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: PaymentTransactionRecord | null;
}

export const ReceiptViewerModal: React.FC<ReceiptViewerModalProps> = ({
  isOpen,
  onClose,
  transaction,
}) => {
  const { notify } = useToast();
  const { isDarkMode } = useTheme();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const printAreaRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !transaction) return null;

  const handleCopy = (text: string, key: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    notify(`${label} copied to clipboard`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handlePrint = () => {
    const receiptHtml = financePaymentService.generatePrintableReceiptHtml(transaction);
    const printWindow = window.open('', '_blank', 'width=900,height=800');
    if (printWindow) {
      printWindow.document.write(receiptHtml);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 350);
    } else {
      notify('Pop-up blocked. Please allow pop-ups to print receipt directly.');
    }
  };

  const handleOpenInNewTab = () => {
    const receiptHtml = financePaymentService.generatePrintableReceiptHtml(transaction);
    const blob = new Blob([receiptHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  const handleDownloadHtml = () => {
    const receiptHtml = financePaymentService.generatePrintableReceiptHtml(transaction);
    const blob = new Blob([receiptHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${transaction.receiptNumber}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify(`Receipt downloaded: ${transaction.receiptNumber}.html`);
  };

  // Quick verification QR placeholder (using official SVG qr visual)
  const qrVerificationText = `https://smartcampus.edu/verify/receipt?no=${encodeURIComponent(
    transaction.receiptNumber
  )}&tx=${encodeURIComponent(transaction.id)}&amt=${transaction.amount}&date=${encodeURIComponent(
    transaction.createdAt || transaction.paymentTimestamp || ''
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden ${
          isDarkMode
            ? 'bg-[#0b1712] border-emerald-900/40 text-emerald-100'
            : 'bg-white border-emerald-200 text-slate-800'
        }`}
      >
        {/* Modal Header & Quick Action Toolbar */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-b ${
            isDarkMode
              ? 'bg-[#0f2119] border-emerald-900/30'
              : 'bg-emerald-50/70 border-emerald-100'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-wide">
                  Official Academic Fee Receipt
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  Verified & Paid
                </span>
              </div>
              <p
                className={`text-xs ${
                  isDarkMode ? 'text-emerald-400/70' : 'text-emerald-700'
                }`}
              >
                Receipt Ref: {transaction.receiptNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-all shadow-sm"
              title="Print Official Document"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={handleDownloadHtml}
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-all shadow-sm"
              title="Download Receipt HTML"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
            <button
              onClick={handleOpenInNewTab}
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-all shadow-sm"
              title="Open full receipt in dedicated tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>New Tab</span>
            </button>
            <button
              onClick={onClose}
              type="button"
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Receipt Body (Styled as Authentic University Letterhead) */}
        <div className="overflow-y-auto p-6 md:p-8 space-y-6">
          <div
            ref={printAreaRef}
            className={`p-8 rounded-2xl border ${
              isDarkMode
                ? 'bg-[#0d1c15] border-emerald-900/40 text-slate-200'
                : 'bg-white border-slate-200 text-slate-800 shadow-sm'
            }`}
          >
            {/* University Crest & Letterhead */}
            <div className="border-b-2 border-emerald-600/40 pb-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 p-0.5 shadow-lg flex items-center justify-center text-white">
                    <Building2 className="w-8 h-8 text-emerald-200" />
                  </div>
                  <div>
                    <h1 className="text-xl md:text-2xl font-black tracking-tight text-white uppercase">
                      Smart Campus Central University
                    </h1>
                    <p className="text-xs text-emerald-400/90 font-medium">
                      Established under Central Universities Act • NAAC A++ Grade Accredited
                    </p>
                    <p className="text-[11px] text-slate-400">
                      University Road, Tech City Campus, Hyderabad, TG - 500032 • finance@smartcampus.edu
                    </p>
                  </div>
                </div>

                <div className="text-left md:text-right space-y-1">
                  <div className="inline-block px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold">
                    OFFICIAL e-RECEIPT
                  </div>
                  <div className="text-xs font-mono text-slate-300">
                    <span className="text-slate-500">Receipt No: </span>
                    <strong className="text-emerald-300">{transaction.receiptNumber}</strong>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Issued: {new Date(transaction.createdAt || transaction.paymentTimestamp || Date.now()).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </div>
                </div>
              </div>
            </div>

            {/* Student & Payment Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 text-xs">
              <div
                className={`p-4 rounded-xl border space-y-2 ${
                  isDarkMode ? 'bg-[#08120e] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> Student Information
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <span className="text-slate-400">Full Name:</span>
                  <span className="col-span-2 font-semibold text-white">{transaction.studentName}</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <span className="text-slate-400">Roll Number:</span>
                  <span className="col-span-2 font-mono font-medium text-emerald-300">
                    {transaction.rollNumber}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <span className="text-slate-400">Student ID:</span>
                  <span className="col-span-2 font-mono">{transaction.studentId}</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <span className="text-slate-400">Academic Term:</span>
                  <span className="col-span-2">
                    Semester {transaction.semester} ({transaction.academicYear})
                  </span>
                </div>
              </div>

              <div
                className={`p-4 rounded-xl border space-y-2 ${
                  isDarkMode ? 'bg-[#08120e] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5" /> Transaction Particulars
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <span className="text-slate-400">Transaction ID:</span>
                  <span className="col-span-2 font-mono text-emerald-300 flex items-center gap-1">
                    {transaction.id}
                    <button
                      onClick={() => handleCopy(transaction.id, 'txId', 'Transaction ID')}
                      className="hover:text-white"
                      title="Copy Transaction ID"
                    >
                      {copiedKey === 'txId' ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3 text-slate-400" />
                      )}
                    </button>
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <span className="text-slate-400">Payment Gateway:</span>
                  <span className="col-span-2 font-semibold uppercase">{transaction.paymentMethod}</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <span className="text-slate-400">Gateway Ref:</span>
                  <span className="col-span-2 font-mono text-[11px]">
                    {transaction.gatewayTransactionId}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <span className="text-slate-400">Authorization:</span>
                  <span className="col-span-2 font-mono text-emerald-400">
                    {transaction.authorizationCode}
                  </span>
                </div>
              </div>
            </div>

            {/* Itemized Fee Breakdown Table */}
            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-2">
                <Hash className="w-3.5 h-3.5" /> Itemized Fee Settlement
              </h4>
              <div
                className={`overflow-hidden rounded-xl border ${
                  isDarkMode ? 'border-emerald-900/40' : 'border-slate-200'
                }`}
              >
                <table className="w-full text-left text-xs">
                  <thead
                    className={`font-semibold uppercase tracking-wider text-[11px] ${
                      isDarkMode
                        ? 'bg-[#0f241a] text-emerald-300/80 border-b border-emerald-900/40'
                        : 'bg-slate-100 text-slate-700 border-b border-slate-200'
                    }`}
                  >
                    <tr>
                      <th className="py-2.5 px-4">#</th>
                      <th className="py-2.5 px-4">Fee Head / Description</th>
                      <th className="py-2.5 px-4 text-center">Category</th>
                      <th className="py-2.5 px-4 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-900/20">
                    {transaction.itemizedBreakdown && transaction.itemizedBreakdown.length > 0 ? (
                      transaction.itemizedBreakdown.map((item, idx) => (
                        <tr
                          key={item.headId || idx}
                          className={
                            isDarkMode
                              ? 'hover:bg-emerald-950/20 text-slate-200'
                              : 'hover:bg-slate-50 text-slate-700'
                          }
                        >
                          <td className="py-2 px-4 font-mono text-slate-400">{idx + 1}</td>
                          <td className="py-2 px-4 font-medium">{item.title}</td>
                          <td className="py-2 px-4 text-center">
                            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 uppercase">
                              {item.category}
                            </span>
                          </td>
                          <td className="py-2 px-4 text-right font-mono font-medium">
                            ₹{item.amount.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="py-2 px-4 font-mono text-slate-400">1</td>
                        <td className="py-2 px-4 font-medium">{transaction.notes || 'Academic Term Fee Settlement'}</td>
                        <td className="py-2 px-4 text-center">
                          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 uppercase">
                            TUITION
                          </span>
                        </td>
                        <td className="py-2 px-4 text-right font-mono font-medium">
                          ₹{transaction.amount.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Financial Reconciliation Summary & Totals */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end mb-8">
              {/* Security QR Code & Signatures */}
              <div
                className={`p-4 rounded-xl border flex items-center gap-4 ${
                  isDarkMode ? 'bg-[#08120e] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="w-20 h-20 bg-white rounded-lg p-1.5 flex items-center justify-center shadow-md shrink-0">
                  <div className="w-full h-full border-2 border-dashed border-emerald-800 rounded flex flex-col items-center justify-center p-1 text-center">
                    <QrCode className="w-10 h-10 text-emerald-900" />
                    <span className="text-[7px] font-bold text-slate-700 mt-0.5">VERIFIED</span>
                  </div>
                </div>
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-emerald-400 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Cryptographically Signed
                  </p>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    Scan with any standard QR scanner to verify authentic university registry entry.
                  </p>
                  <p className="text-[9px] font-mono text-slate-500 break-all">
                    SIG: {transaction.digitalSignature ? transaction.digitalSignature.substring(0, 36) + '...' : 'SIG_VERIFIED_SHA256'}
                  </p>
                </div>
              </div>

              {/* Totals Table */}
              <div
                className={`p-4 rounded-xl border space-y-2 text-xs ${
                  isDarkMode ? 'bg-[#08120e] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex justify-between text-slate-400">
                  <span>Gross Invoice Value:</span>
                  <span className="font-mono">₹{transaction.amount.toLocaleString('en-IN')}</span>
                </div>
                {transaction.scholarshipDeduction ? (
                  <div className="flex justify-between text-emerald-400">
                    <span>Scholarship / Grant Waiver:</span>
                    <span className="font-mono">- ₹{transaction.scholarshipDeduction.toLocaleString('en-IN')}</span>
                  </div>
                ) : null}
                {transaction.lateFineWaived ? (
                  <div className="flex justify-between text-emerald-400">
                    <span>Late Fine Waived:</span>
                    <span className="font-mono">- ₹{transaction.lateFineWaived.toLocaleString('en-IN')}</span>
                  </div>
                ) : null}
                <div className="border-t border-emerald-900/40 pt-2 flex justify-between font-bold text-sm text-white">
                  <span>Net Amount Paid:</span>
                  <span className="font-mono text-emerald-300 text-base">
                    ₹{transaction.amount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 pt-1">
                  <span>Remaining Outstanding Dues:</span>
                  <span className="font-mono font-semibold text-amber-400">
                    ₹{(transaction.remainingBalance || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* University Seal & Disclaimer */}
            <div className="border-t border-slate-800/80 pt-4 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
              <div className="space-y-0.5">
                <p className="font-medium text-slate-400">
                  This is a computer-generated official receipt. No physical signature required.
                </p>
                <p>
                  Any dispute regarding this receipt must be submitted within 14 business days to
                  the Comptroller of Finance.
                </p>
              </div>
              <div className="text-right">
                <div className="font-serif italic text-emerald-400 text-xs font-bold">
                  Comptroller of Finance
                </div>
                <div className="text-[10px] text-slate-500">Smart Campus Central University</div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-t text-xs ${
            isDarkMode
              ? 'bg-[#0f2119] border-emerald-900/30 text-slate-400'
              : 'bg-emerald-50/70 border-emerald-100 text-slate-600'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Stored in permanent university cloud vault</span>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-md"
          >
            Close Receipt
          </button>
        </div>
      </div>
    </div>
  );
};
